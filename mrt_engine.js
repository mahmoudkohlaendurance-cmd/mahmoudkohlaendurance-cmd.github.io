/**
 * Tank Bottom MRT Calculator (API 653, 4.4.5.1 / Table 4.4 / 4.4.5.4 / 4.4.6).
 *
 * Exact 1-to-1 JavaScript port of tank_bottom_mrt.py.
 * Usable in both Browser (window.MrtEngine) and Node.js (module.exports).
 *
 * EDUCATIONAL TOOL. Does not replace a qualified API 653 inspector or the code.
 * Verify every result against the current edition.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.MrtEngine = factory();
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const NOTICE =
    "Educational tool. Does not replace a qualified API 653 inspector or " +
    "the code. Verify every result against the current edition.";

  const IN = 25.4; // mm per in.

  // Table 4.5a (SI), product SG < 1.0, thickness in mm.
  const T45_T_BOUNDS = [19.0, 25.0, 32.0, 38.0];
  const T45_S_BOUNDS = [168.0, 186.0, 205.0, 223.0];
  const T45_MM = [
    [4.32, 5.08, 5.84, 7.62],
    [4.32, 5.59, 7.88, 9.65],
    [4.32, 6.60, 9.65, 12.19],
    [5.59, 8.64, 11.94, 14.99],
    [6.86, 10.16, 13.46, 17.27],
  ];

  // Table 4.5b (USC), in.
  const T45_IN = [
    [0.17, 0.20, 0.23, 0.30],
    [0.17, 0.22, 0.31, 0.38],
    [0.17, 0.26, 0.38, 0.48],
    [0.22, 0.34, 0.47, 0.59],
    [0.27, 0.40, 0.53, 0.68],
  ];

  const PSI_TO_MPA = 0.00689476;

  const T44_NONE = "none";
  const T44_DETECT = "detect";
  const T44_LINING = "lining";
  const T44_LABELS = {
    "No detection/containment": T44_NONE,
    "With detection/containment": T44_DETECT,
    "Reinforced lining (API 652)": T44_LINING,
  };
  const T44_LIMIT_MM = {
    [T44_NONE]: 2.54,
    [T44_DETECT]: 1.27,
    [T44_LINING]: 1.27,
  };
  const CZ_FLOOR_MM = 2.5; // 4.4.5.4 "not less than 2.5 mm (0.10 in.)"
  const TYPES = ["Bottom plate", "Critical zone", "Annular plate"];

  const CHECKLIST =
    "Not calculated here: settlement (Annex B), critical-zone patch limits (9.11.1.1 / 9.11.1.2), " +
    "leak detection verification, CP survey.";

  function _yes(v) {
    if (typeof v === "string") {
      const s = v.trim().toLowerCase();
      return s === "yes" || s === "y" || s === "true" || s === "1";
    }
    return Boolean(v);
  }

  function _blank(v) {
    return v === null || v === undefined || v === "" || (typeof v === "number" && Number.isNaN(v));
  }

  /**
   * Table 4.5 annular plate thickness (mm). Returns null if stress is above the table.
   */
  function table45Mm(tShellMm, stressMpa, interpolate) {
    const interp = Boolean(interpolate);
    let row = 0;
    for (let i = 0; i < T45_T_BOUNDS.length; i++) {
      if (tShellMm > T45_T_BOUNDS[i]) row++;
    }
    // Table headings are strict "<". Equality belongs in the next column, and
    // stress at the top bound is outside the table.
    if (stressMpa >= T45_S_BOUNDS[T45_S_BOUNDS.length - 1]) {
      return null;
    }
    let col = 0;
    for (let i = 0; i < T45_S_BOUNDS.length - 1; i++) {
      if (stressMpa >= T45_S_BOUNDS[i]) col++;
    }
    const vHi = T45_MM[row][col];
    if (!interp || col === 0) {
      return vHi;
    }
    const vLo = T45_MM[row][col - 1];
    const sLo = T45_S_BOUNDS[col - 1];
    const sHi = T45_S_BOUNDS[col];
    return vLo + (vHi - vLo) * (stressMpa - sLo) / (sHi - sLo);
  }

  /**
   * Note b of Table 4.5: 2.34*D*(H-1)/t, D and H in ft, t in in., result psi -> MPa.
   */
  function shellStressMpa(dM, hM, tShellMm) {
    const dFt = dM / 0.3048;
    const hFt = hM / 0.3048;
    const tIn = tShellMm / IN;
    return 2.34 * dFt * (hFt - 1.0) / tIn * PSI_TO_MPA;
  }

  /**
   * Evaluate one zone. Thickness inputs and rates in `units` ('mm' or 'in'),
   * D and H in m (units='mm') or ft (units='in'). Returns result object (mm and in. values).
   */
  function computeZone(opts) {
    const cfg = Object.assign(
      {
        units: "mm",
        edition: "2023",
        age: null,
        Or: null,
        table44: "No detection/containment",
        cp: false,
        mfl_scanned: false,
        mfl: null,
        zone_type: "Bottom plate",
        name: "",
        t0: null,
        RTip: null,
        RTbc: null,
        coating_life: 0.0,
        repaired: false,
        patch: 0.0,
        repaired_rate: null,
        isolated_ok: false,
        D: null,
        H: null,
        t_shell: null,
        tmin_shell: null,
        sg: null,
        ca_orig: 0.0,
        t650: 6.0,
        ca_annular: 0.0,
        t51: null,
        interpolate: false,
        rpb: false,
        interval_type: "Subsequent",
      },
      opts || {}
    );

    const units = cfg.units;
    if (units !== "mm" && units !== "in") {
      throw new Error("units must be 'mm' or 'in'");
    }
    const edition = String(cfg.edition);
    if (edition !== "2023" && edition !== "2018") {
      throw new Error("edition must be '2023' or '2018'");
    }
    const zoneType = cfg.zone_type;
    if (TYPES.indexOf(zoneType) === -1) {
      throw new Error("zone_type must be one of " + TYPES.join(", "));
    }
    const t44 = Object.prototype.hasOwnProperty.call(T44_LABELS, cfg.table44)
      ? T44_LABELS[cfg.table44]
      : cfg.table44;
    if (!Object.prototype.hasOwnProperty.call(T44_LIMIT_MM, t44)) {
      throw new Error("table44 not recognised: " + String(cfg.table44));
    }

    const f = units === "in" ? IN : 1.0;
    const g = units === "in" ? 0.3048 : 1.0;
    const cp = _yes(cfg.cp);
    const mflScanned = _yes(cfg.mfl_scanned);
    const repaired = _yes(cfg.repaired);
    const isolatedOk = _yes(cfg.isolated_ok);
    const interpolate = _yes(cfg.interpolate);
    const rpb = _yes(cfg.rpb);

    const mm = function (v) {
      return _blank(v) ? null : Number(v) * f;
    };

    const t0m = mm(cfg.t0);
    const ripm = mm(cfg.RTip);
    const rbcm = mm(cfg.RTbc);
    const mflm = mm(cfg.mfl);
    const patchm = _blank(cfg.patch) ? 0.0 : Number(cfg.patch) * f;
    const ratem = mm(cfg.repaired_rate);
    const ca0m = _blank(cfg.ca_orig) ? 0.0 : Number(cfg.ca_orig) * f;
    const t650m = mm(cfg.t650);
    const cam = _blank(cfg.ca_annular) ? 0.0 : Number(cfg.ca_annular) * f;
    const tshm = mm(cfg.t_shell);
    const tminshm = mm(cfg.tmin_shell);
    const t51m = mm(cfg.t51);
    const Dm = _blank(cfg.D) ? null : Number(cfg.D) * g;
    const Hm = _blank(cfg.H) ? null : Number(cfg.H) * g;
    const life = _blank(cfg.coating_life) ? 0.0 : Number(cfg.coating_life);

    // ---- missing inputs ------------------------------------------------
    const miss = [];
    const chk = [
      ["age", cfg.age],
      ["Or", cfg.Or],
      ["t0", cfg.t0],
      ["RTip", cfg.RTip],
      ["RTbc", cfg.RTbc],
    ];
    if (zoneType !== "Bottom plate") {
      chk.push(["tmin_shell", cfg.tmin_shell]);
      if (edition === "2023") {
        chk.push(["t650", cfg.t650]);
      }
    }
    if (zoneType === "Annular plate") {
      if (_blank(cfg.sg)) {
        miss.push("sg");
      } else if (Number(cfg.sg) < 1.0) {
        chk.push(["D", cfg.D], ["H", cfg.H], ["t_shell", cfg.t_shell]);
      } else {
        chk.push(["t51", cfg.t51]);
      }
    }
    if (repaired && _blank(cfg.repaired_rate)) {
      chk.push(["repaired_rate", cfg.repaired_rate]);
    }
    for (let i = 0; i < chk.length; i++) {
      if (_blank(chk[i][1])) {
        miss.push(chk[i][0]);
      }
    }

    const res = { name: cfg.name, zone_type: zoneType, edition: edition };
    if (miss.length > 0) {
      res.verdict = "INPUT NEEDED";
      res.missing = miss.join(" ");
      return res;
    }

    const age = Number(cfg.age);
    const Or = Number(cfg.Or);
    if (age <= 0 || Or <= 0) {
      throw new Error("age and Or must be > 0");
    }

    // ---- rates (4.4.5.1) -----------------------------------------------
    const coated = life >= Or;
    const stpr = coated ? 0.0 : Math.max(0.0, t0m - ripm) / age;
    let upr;
    let uprBasis;
    if (cp) {
      upr = 0.0;
      uprBasis = "effective CP, UPr = 0";
    } else if (repaired) {
      upr = ratem;
      uprBasis = "repaired-area rate";
    } else {
      let basis;
      if (mflScanned && mflm !== null) {
        basis = Math.min(mflm, rbcm);
        uprBasis = "MFL Note 1: lesser of MFL threshold or min unrepaired";
      } else {
        basis = rbcm;
        uprBasis = "minimum unrepaired thickness";
      }
      upr = Math.max(0.0, t0m - basis) / age;
    }
    const base = Math.min(ripm, rbcm) + (repaired ? patchm : 0.0);
    const rate = stpr + upr;
    const mrt = base - Or * rate;

    // ---- limits --------------------------------------------------------
    const t44lim = T44_LIMIT_MM[t44];
    const limits = [[t44lim, "Table 4.4"]];
    const notes = [];
    let czlim = null;

    if (zoneType === "Critical zone" || zoneType === "Annular plate") {
      const halfShell = 0.5 * tminshm;
      // 4.4.5.4 prints 2.5 mm and 0.10 in. Use one unit system (1.1.3).
      const czFloor = units === "in" ? 0.10 * IN : CZ_FLOOR_MM;
      let lbl;
      if (edition === "2018") {
        czlim = Math.max(czFloor, Math.min(0.5 * (t0m - ca0m), halfShell));
        lbl = "4.4.5.4 (2018: 1/2 original, 50% tmin shell, floor 2.5 mm or 0.10 in.)";
      } else {
        czlim = Math.max(czFloor, Math.min(0.5 * t650m, halfShell));
        lbl = "4.4.5.4 (2023: 1/2 API 650 thk, 50% tmin shell, floor 2.5 mm or 0.10 in.)";
      }
      if (zoneType === "Critical zone" && isolatedOk && edition === "2023") {
        notes.push(
          "Isolated pitting judged not to affect integrity: Table 4.4 used (4.4.5.4, 2023)"
        );
      } else {
        limits.push([czlim, lbl]);
      }
      notes.push(
        "Critical zone: averaging of bottom thickness is not permitted; " +
          "isolated pitting evaluation is for the storage tank engineer (4.4.5.4)"
      );
    }

    let annreq = null;
    if (zoneType === "Annular plate") {
      if (Number(cfg.sg) < 1.0) {
        const stress = shellStressMpa(Dm, Hm, tshm);
        const t45 = table45Mm(tshm, stress, interpolate);
        res.shell_stress_mpa = stress;
        if (t45 === null) {
          res.verdict = "NOT COVERED";
          res.note =
            "Shell stress above Table 4.5 range; stress analysis needed (4.4.6.1)";
          res.mrt_mm = mrt;
          return res;
        }
        annreq = t45 + cam;
        limits.push([annreq, "4.4.6.2 Table 4.5 + CA"]);
      } else {
        annreq = t51m + cam;
        limits.push([annreq, "4.4.6.3 API 650 Table 5.1 (input) + CA"]);
      }
      notes.push(
        "Annular plate: seismic evaluation is not covered (4.4.6.4); foundation settlement is not covered (Table 4.5 note and Annex B)."
      );
    }

    let lim = limits[0][0];
    let basisTxt = limits[0][1];
    for (let i = 1; i < limits.length; i++) {
      if (limits[i][0] > lim) {
        lim = limits[i][0];
        basisTxt = limits[i][1];
      }
    }

    const margin = mrt - lim;
    const lifeMax = rate <= 0 ? null : Math.max(0.0, (base - lim) / rate);

    // ---- interval (6.4.2) ----------------------------------------------
    const cap = rpb ? 30.0 : 20.0;
    const intervalType = String(cfg.interval_type || "Subsequent");
    let interval;
    if (Or > cap) {
      interval = "EXCEEDS 6.4.2 maximum (" + cap + " y)";
    } else if (intervalType.toLowerCase().indexOf("init") === 0 && Or > 10) {
      interval = "WARNING: initial interval above 10 y needs Table 6.1 credits (6.4.2.1.1)";
    } else {
      interval = "Within " + cap + " y cap (6.4.2)";
    }

    Object.assign(res, {
      verdict: mrt >= lim ? "PASS" : "FAIL",
      stpr_mm: stpr,
      upr_mm: upr,
      upr_basis: uprBasis,
      coated: coated,
      base_mm: base,
      base_in: base / IN,
      mrt_mm: mrt,
      mrt_in: mrt / IN,
      limit_mm: lim,
      limit_in: lim / IN,
      governing: basisTxt,
      margin_mm: margin,
      margin_in: margin / IN,
      life_max: lifeMax,
      interval: interval,
      table44_mm: t44lim,
      cz_limit_mm: czlim,
      annular_req_mm: annreq,
      notes: notes,
      missing: "",
    });
    return res;
  }

  function computeZones(common, zones) {
    const base = common || {};
    return (zones || []).map(function (z) {
      return computeZone(Object.assign({}, base, z));
    });
  }

  const EXAMPLE_COMMON = {
    units: "mm",
    edition: "2018",
    age: 20,
    Or: 10,
    table44: "No detection/containment",
    cp: false,
    mfl_scanned: true,
    mfl: 4.8,
    D: 30,
    H: 12,
    t_shell: 16,
    tmin_shell: 12,
    sg: 0.85,
    ca_orig: 0,
    t650: 6.0,
    ca_annular: 0,
    t51: null,
    interpolate: false,
    rpb: false,
    interval_type: "Subsequent",
  };

  const EXAMPLE_ZONES = [
    { name: "1 General, unrepaired", zone_type: "Bottom plate", t0: 8.0, RTip: 6.0, RTbc: 4.0, coating_life: 0 },
    { name: "2 Repaired (patch)", zone_type: "Bottom plate", t0: 8.0, RTip: 8.0, RTbc: 4.0, coating_life: 15, repaired: true, patch: 6.0, repaired_rate: 0.20 },
    { name: "3 MFL threshold (Note 1)", zone_type: "Bottom plate", t0: 8.0, RTip: 8.0, RTbc: 5.2, coating_life: 15 },
    { name: "4 Critical zone, 2018 text", zone_type: "Critical zone", t0: 8.0, RTip: 8.0, RTbc: 5.2, coating_life: 15 },
    { name: "5 Annular plate", zone_type: "Annular plate", t0: 8.0, RTip: 8.0, RTbc: 5.2, coating_life: 15 },
  ];

  return {
    NOTICE,
    IN,
    T45_T_BOUNDS,
    T45_S_BOUNDS,
    T45_MM,
    T45_IN,
    PSI_TO_MPA,
    T44_NONE,
    T44_DETECT,
    T44_LINING,
    T44_LABELS,
    T44_LIMIT_MM,
    CZ_FLOOR_MM,
    TYPES,
    CHECKLIST,
    EXAMPLE_COMMON,
    EXAMPLE_ZONES,
    table45Mm,
    shellStressMpa,
    computeZone,
    computeZones,
    // Python-compatible aliases
    table45_mm: table45Mm,
    shell_stress_mpa: shellStressMpa,
    compute_zone: computeZone,
    compute_zones: computeZones,
  };
}));
