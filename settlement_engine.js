/**
 * API 653 Annex B Tank Settlement Calculator (B.2.1, B.2.2.4, B.3.2.1, B.3.3, B.3.4, 9.11.1.1 d)).
 *
 * Exact 1-to-1 JavaScript port of tank_bottom_settlement.py.
 * Usable in both Browser (window.SettlementEngine) and Node.js (module.exports).
 *
 * EDUCATIONAL TOOL. Does not replace a qualified API 653 inspector, a storage tank
 * engineer, or the current edition of API 653.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.SettlementEngine = factory();
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const NOTICE =
    "Educational and screening tool. Does not replace a qualified API 653 inspector, " +
    "a storage tank engineer, or the current edition of API 653.";

  const MM_PER_IN = 25.4;
  const M_PER_FT = 0.3048;
  const MM_PER_FT = 304.8;
  const MPA_PER_PSI = 0.006894757293168;

  function _round(val, digits) {
    const p = Math.pow(10, digits);
    return Math.round((val + Number.EPSILON) * p) / p;
  }

  function _solve3x3(A, b) {
    const M = A.map((row, idx) => row.slice().concat([b[idx]]));
    for (let col = 0; col < 3; col++) {
      let piv = col;
      for (let r = col + 1; r < 3; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) {
          piv = r;
        }
      }
      if (Math.abs(M[piv][col]) < 1e-14) {
        throw new Error("Singular matrix in cosine least-squares fit.");
      }
      const tmp = M[col];
      M[col] = M[piv];
      M[piv] = tmp;
      for (let r = col + 1; r < 3; r++) {
        const factor = M[r][col] / M[col][col];
        for (let c = col; c < 4; c++) {
          M[r][c] -= factor * M[col][c];
        }
      }
    }
    const x = [0.0, 0.0, 0.0];
    for (let r = 2; r >= 0; r--) {
      let s = M[r][3];
      for (let c = r + 1; c < 3; c++) {
        s -= M[r][c] * x[c];
      }
      x[r] = s / M[r][r];
    }
    return x;
  }

  function _normUnits(units) {
    const u = String(units || "SI").toUpperCase();
    if (u !== "SI" && u !== "USC") {
      throw new Error("units must be 'SI' or 'USC'.");
    }
    return u;
  }

  /**
   * Check API 653 B.2.1 / Figure B.1 / Figure B.2 settlement survey layout rules.
   */
  function checkSurveyLayout(opts) {
    const cfg = Object.assign(
      {
        diameter: null,
        num_shell_points: null,
        units: "SI",
        internal_spacing: null,
        num_diameters: null,
      },
      opts || {}
    );

    const diameter = Number(cfg.diameter);
    const numShellPoints = Number(cfg.num_shell_points);
    if (!Number.isFinite(diameter) || diameter <= 0) {
      throw new Error("Tank diameter must be positive.");
    }
    if (!Number.isFinite(numShellPoints) || numShellPoints <= 0 || !Number.isInteger(numShellPoints)) {
      throw new Error("Number of shell points must be a positive integer.");
    }
    const u = _normUnits(cfg.units);

    const circumference = Math.PI * diameter;
    const arcLength = circumference / numShellPoints;
    const maxShellSpacing = u === "SI" ? 10.0 : 32.0;
    const maxInternalSpacing = u === "SI" ? 3.0 : 10.0;
    const lenUnit = u === "SI" ? "m" : "ft";

    const minPointsReq = Math.max(8, Math.ceil(circumference / maxShellSpacing));
    const minPointsEven = minPointsReq % 2 === 0 ? minPointsReq : minPointsReq + 1;

    const issues = [];
    const issueCodes = [];
    if (numShellPoints < 8) {
      issues.push("Fewer than 8 shell measurement points (B.2.1 minimum is 8).");
      issueCodes.push({ code: "min_shell_pts" });
    }
    if (arcLength > maxShellSpacing + 1e-9) {
      issues.push(
        "Shell arc spacing " + arcLength.toFixed(2) + " " + lenUnit +
        " exceeds " + maxShellSpacing.toFixed(0) + " " + lenUnit + " limit (B.2.1 / Figure B.1)."
      );
      issueCodes.push({
        code: "shell_spacing",
        arc: arcLength.toFixed(2),
        max: maxShellSpacing.toFixed(0),
        unit: lenUnit,
      });
    }
    if (numShellPoints % 2 !== 0) {
      issues.push("Odd number of shell points; an even number is recommended for opposite-diameter checks.");
      issueCodes.push({ code: "odd_pts" });
    }

    if (cfg.internal_spacing !== null && cfg.internal_spacing !== undefined && cfg.internal_spacing !== "") {
      const intSp = Number(cfg.internal_spacing);
      if (!Number.isFinite(intSp) || intSp <= 0) {
        throw new Error("internal_spacing must be positive.");
      }
      if (intSp > maxInternalSpacing + 1e-9) {
        issues.push(
          "Internal bottom spacing " + intSp.toFixed(2) + " " + lenUnit +
          " exceeds " + maxInternalSpacing.toFixed(0) + " " + lenUnit + " limit (B.2.1)."
        );
        issueCodes.push({
          code: "int_spacing",
          val: intSp.toFixed(2),
          max: maxInternalSpacing.toFixed(0),
          unit: lenUnit,
        });
      }
    }

    if (cfg.num_diameters !== null && cfg.num_diameters !== undefined && cfg.num_diameters !== "") {
      const nDia = Number(cfg.num_diameters);
      if (!Number.isFinite(nDia) || !Number.isInteger(nDia) || nDia < 0) {
        throw new Error("num_diameters must be a non-negative integer.");
      }
      if (nDia < 4) {
        issues.push(
          "Only " + nDia + " internal diameter lines provided (B.2.1 requires at least 4)."
        );
        issueCodes.push({ code: "min_diameters", val: nDia });
      }
    }

    const hasFail = issues.some(
      (s) => s.indexOf("exceeds") !== -1 || s.indexOf("Fewer") !== -1 || s.indexOf("requires") !== -1
    );
    const verdict = hasFail ? "FAIL" : "PASS";

    return {
      module: "survey_layout",
      clause: "API 653 B.2.1, Figures B.1 and B.2",
      units: u,
      diameter: _round(diameter, 3),
      circumference: _round(circumference, 3),
      num_shell_points: numShellPoints,
      arc_length: _round(arcLength, 3),
      arc_length_unit: lenUnit,
      max_shell_spacing: maxShellSpacing,
      max_internal_spacing: maxInternalSpacing,
      min_points_required: minPointsReq,
      recommended_even_points: minPointsEven,
      verdict: verdict,
      notes: issues.length
        ? issues
        : ["Survey layout satisfies API 653 B.2.1 spacing and point-count limits."],
      note_codes: issueCodes.length ? issueCodes : [{ code: "survey_ok" }],
    };
  }

  /**
   * Evaluate localized internal bottom bulge or depression per API 653 B.3.3
   * and weld-patch eligibility per API 653 9.11.1.1 d).
   */
  function computeLocalBulgeDepression(opts) {
    const cfg = Object.assign(
      {
        measured_depth: null,
        inscribed_radius: null,
        units: "SI",
        location: "remote",
        single_pass_lap_weld: true,
      },
      opts || {}
    );

    const measuredDepth = Number(cfg.measured_depth);
    const inscribedRadius = Number(cfg.inscribed_radius);
    if (!Number.isFinite(measuredDepth) || measuredDepth < 0) {
      throw new Error("measured_depth cannot be negative.");
    }
    if (!Number.isFinite(inscribedRadius) || inscribedRadius <= 0) {
      throw new Error("inscribed_radius must be positive.");
    }
    const u = _normUnits(cfg.units);

    let allowableMm, measuredMm, allowableIn, measuredIn, allowableNative, depthUnit, radiusUnit;
    if (u === "SI") {
      allowableMm = 0.031 * inscribedRadius;
      measuredMm = measuredDepth;
      allowableIn = allowableMm / MM_PER_IN;
      measuredIn = measuredMm / MM_PER_IN;
      allowableNative = allowableMm;
      depthUnit = "mm";
      radiusUnit = "mm";
    } else {
      allowableIn = 0.37 * inscribedRadius;
      measuredIn = measuredDepth;
      allowableMm = allowableIn * MM_PER_IN;
      measuredMm = measuredIn * MM_PER_IN;
      allowableNative = allowableIn;
      depthUnit = "in.";
      radiusUnit = "ft";
    }

    const ratio = allowableMm > 0 ? measuredMm / allowableMm : Infinity;
    const passed = measuredMm <= allowableMm + 1e-9;
    const verdict = passed ? "PASS" : "FAIL";

    const notes = [];
    const noteCodes = [];
    let patchStatus, patchCode;
    if (!passed) {
      patchStatus = "PROHIBITED (API 653 9.11.1.1 d))";
      patchCode = "prohibited";
      notes.push("Exceeds B.3.3 limit: repair or perform rigorous engineering assessment.");
      notes.push("Welded-on patch plates are prohibited over this settled area per 9.11.1.1 d).");
      noteCodes.push({ code: "bulge_exceeds" }, { code: "patch_prohibited" });
    } else {
      patchStatus = "ELIGIBLE IF NOT ACTIVELY SETTLING (9.11.1.1 d) Note)";
      patchCode = "eligible";
      if (ratio >= 0.85) {
        notes.push(
          "Thin margin (" + (ratio * 100).toFixed(1) + "% of B.3.3 limit): re-measure the exact same baseline points at the next internal inspection."
        );
        noteCodes.push({ code: "bulge_thin", pct: (ratio * 100).toFixed(1) });
      } else {
        notes.push("Within B.3.3 limit.");
        noteCodes.push({ code: "bulge_ok" });
      }
    }

    const loc = String(cfg.location || "remote").toLowerCase();
    if (loc === "remote" && !cfg.single_pass_lap_weld) {
      notes.push("Caution (B.2.5.2): B.3.3 limits remote from the shell apply to single-pass lap-welded bottoms.");
      noteCodes.push({ code: "b252_caution" });
    }

    return {
      module: "local_bulge_depression",
      clause: "API 653 B.3.3 and 9.11.1.1 d)",
      units: u,
      measured_native: _round(measuredDepth, 3),
      allowable_native: _round(allowableNative, 3),
      depth_unit: depthUnit,
      radius_native: _round(inscribedRadius, 3),
      radius_unit: radiusUnit,
      measured_mm: _round(measuredMm, 2),
      allowable_mm: _round(allowableMm, 2),
      measured_in: _round(measuredIn, 3),
      allowable_in: _round(allowableIn, 3),
      ratio: _round(ratio, 3),
      thin_margin: passed && ratio >= 0.85,
      verdict: verdict,
      welded_patch_eligibility: patchStatus,
      patch_code: patchCode,
      notes: notes,
      note_codes: noteCodes,
    };
  }

  /**
   * Evaluate out-of-plane shell settlement using the API 653 B.2.2.4 optimal
   * cosine curve fit and B.3.2.1 permissible deflection:
   *   S_max = (11 * L^2 * Y) / (2 * E * H)
   */
  function computeOutOfPlaneCosine(opts) {
    const cfg = Object.assign(
      {
        elevations: [],
        diameter: null,
        height: null,
        yield_strength: null,
        youngs_modulus: null,
        units: "SI",
      },
      opts || {}
    );

    const elevations = (cfg.elevations || []).map(Number);
    const n = elevations.length;
    if (n < 8 || elevations.some((v) => !Number.isFinite(v))) {
      throw new Error("At least 8 equally spaced numeric elevation readings are required (API 653 B.2.1).");
    }
    const diameter = Number(cfg.diameter);
    const height = Number(cfg.height);
    const yieldStrength = Number(cfg.yield_strength);
    if (!Number.isFinite(diameter) || diameter <= 0 || !Number.isFinite(height) || height <= 0 || !Number.isFinite(yieldStrength) || yieldStrength <= 0) {
      throw new Error("diameter, height, and yield_strength must be positive.");
    }
    const u = _normUnits(cfg.units);
    const E = (cfg.youngs_modulus !== null && cfg.youngs_modulus !== undefined && cfg.youngs_modulus !== "")
      ? Number(cfg.youngs_modulus)
      : (u === "SI" ? 200000.0 : 29000000.0);
    if (!Number.isFinite(E) || E <= 0) {
      throw new Error("youngs_modulus must be positive.");
    }

    const thetas = [];
    for (let i = 0; i < n; i++) {
      thetas.push((2.0 * Math.PI * i) / n);
    }

    let s1 = n, sC = 0, sS = 0, sCC = 0, sSS = 0, sCS = 0, sY = 0, sYC = 0, sYS = 0;
    for (let i = 0; i < n; i++) {
      const c = Math.cos(thetas[i]);
      const s = Math.sin(thetas[i]);
      const y = elevations[i];
      sC += c;
      sS += s;
      sCC += c * c;
      sSS += s * s;
      sCS += c * s;
      sY += y;
      sYC += y * c;
      sYS += y * s;
    }

    const abc = _solve3x3(
      [
        [s1, sC, sS],
        [sC, sCC, sCS],
        [sS, sCS, sSS],
      ],
      [sY, sYC, sYS]
    );
    const a = abc[0], b = abc[1], c = abc[2];

    const fitted = [];
    const residuals = [];
    for (let i = 0; i < n; i++) {
      const f = a + b * Math.cos(thetas[i]) + c * Math.sin(thetas[i]);
      fitted.push(f);
      residuals.push(elevations[i] - f);
    }

    const meanY = sY / n;
    let ssTot = 0, ssRes = 0;
    for (let i = 0; i < n; i++) {
      ssTot += Math.pow(elevations[i] - meanY, 2);
      ssRes += Math.pow(residuals[i], 2);
    }
    const rSquared = ssTot < 1e-14 ? 1.0 : Math.max(0.0, 1.0 - ssRes / ssTot);

    const sVals = [];
    for (let i = 0; i < n; i++) {
      const prev = residuals[(i - 1 + n) % n];
      const next = residuals[(i + 1) % n];
      sVals.push(residuals[i] - 0.5 * (prev + next));
    }

    let maxIdx = 0;
    for (let i = 1; i < n; i++) {
      if (Math.abs(sVals[i]) > Math.abs(sVals[maxIdx])) {
        maxIdx = i;
      }
    }
    const sMaxMeasNative = Math.abs(sVals[maxIdx]);

    const L = (Math.PI * diameter) / n;
    const sMaxAllowLen = (11.0 * L * L * yieldStrength) / (2.0 * E * height);
    let sAllowMm, sAllowIn, sMeasMm, sMeasIn, sAllowNative, elevUnit, lenUnit;
    if (u === "SI") {
      sAllowMm = sMaxAllowLen * 1000.0;
      sAllowIn = sAllowMm / MM_PER_IN;
      sMeasMm = sMaxMeasNative;
      sMeasIn = sMeasMm / MM_PER_IN;
      sAllowNative = sAllowMm;
      elevUnit = "mm";
      lenUnit = "m";
    } else {
      sAllowIn = sMaxAllowLen * 12.0;
      sAllowMm = sAllowIn * MM_PER_IN;
      sMeasIn = sMaxMeasNative;
      sMeasMm = sMeasIn * MM_PER_IN;
      sAllowNative = sAllowIn;
      elevUnit = "in.";
      lenUnit = "ft";
    }

    const ratio = sAllowMm > 0 ? sMeasMm / sAllowMm : Infinity;
    const passed = sMeasMm <= sAllowMm + 1e-9;

    const notes = [];
    const noteCodes = [];
    if (rSquared < 0.90) {
      notes.push(
        "R^2 = " + rSquared.toFixed(3) +
        " < 0.90 (B.2.2.4 e)): cosine least-squares fit may underpredict local out-of-plane settlement; verify using B.2.2.5 or a rigorous method."
      );
      noteCodes.push({ code: "cosine_r2_low", r2: rSquared.toFixed(3) });
    }
    const maxSpacing = u === "SI" ? 10.0 : 32.0;
    if (L > maxSpacing + 1e-9) {
      notes.push(
        "Arc length L = " + L.toFixed(2) + " " + lenUnit +
        " exceeds " + maxSpacing.toFixed(0) + " " + lenUnit + " maximum spacing (B.2.1)."
      );
      noteCodes.push({
        code: "cosine_spacing_exceeds",
        L: L.toFixed(2),
        max: maxSpacing.toFixed(0),
        unit: lenUnit,
      });
    }
    if (!passed) {
      notes.push("Exceeds B.3.2.1 permissible out-of-plane deflection: further engineering assessment or repair required (B.3.2.4).");
      noteCodes.push({ code: "cosine_fail" });
    } else if (notes.length === 0) {
      notes.push("Out-of-plane shell settlement is within API 653 B.3.2.1 limits.");
      noteCodes.push({ code: "cosine_ok" });
    }

    return {
      module: "out_of_plane_cosine",
      clause: "API 653 B.2.2.4 and B.3.2.1",
      units: u,
      num_points: n,
      arc_length: _round(L, 3),
      arc_length_unit: lenUnit,
      cosine_coeffs: { a: _round(a, 4), b: _round(b, 4), c: _round(c, 4) },
      r_squared: _round(rSquared, 4),
      r_squared_ok: rSquared >= 0.90,
      governing_station_index: maxIdx + 1,
      max_Si_native: _round(sMaxMeasNative, 3),
      allowable_Smax_native: _round(sAllowNative, 3),
      elev_unit: elevUnit,
      max_Si_mm: _round(sMeasMm, 2),
      allowable_Smax_mm: _round(sAllowMm, 2),
      max_Si_in: _round(sMeasIn, 3),
      allowable_Smax_in: _round(sAllowIn, 3),
      ratio: _round(ratio, 3),
      verdict: passed ? "PASS" : "FAIL",
      station_Si: sVals.map((v) => _round(v, 3)),
      station_fitted: fitted.map((v) => _round(v, 3)),
      station_elev: elevations.map((v) => _round(v, 3)),
      notes: notes,
      note_codes: noteCodes,
    };
  }

  /**
   * Evaluate edge settlement per API 653 B.3.4, B.3.4.4, B.3.4.7, and Figures B.11/B.12.
   */
  function computeEdgeSettlement(opts) {
    const cfg = Object.assign(
      {
        measured_B: null,
        Bew: null,
        Be: null,
        weld_angle_deg: null,
        units: "SI",
      },
      opts || {}
    );

    const measuredB = Number(cfg.measured_B);
    const Bew = Number(cfg.Bew);
    if (!Number.isFinite(measuredB) || measuredB < 0) {
      throw new Error("measured_B cannot be negative.");
    }
    if (!Number.isFinite(Bew) || Bew <= 0) {
      throw new Error("Bew must be positive.");
    }
    const u = _normUnits(cfg.units);

    const hasBe = cfg.Be !== null && cfg.Be !== undefined && cfg.Be !== "";
    const Be = hasBe ? Number(cfg.Be) : null;
    const hasAlpha = cfg.weld_angle_deg !== null && cfg.weld_angle_deg !== undefined && cfg.weld_angle_deg !== "";
    const alpha = hasAlpha ? Number(cfg.weld_angle_deg) : null;

    let allowable, basis, basisCode;
    if (Be !== null) {
      if (!Number.isFinite(Be) || Be < Bew) {
        throw new Error("Be (Figure B.12) should be greater than or equal to Bew (Figure B.11).");
      }
      if (alpha !== null) {
        if (!Number.isFinite(alpha) || alpha < 0.0 || alpha > 90.0) {
          throw new Error("weld_angle_deg must be between 0 and 90 degrees.");
        }
        allowable = Be - (Be - Bew) * Math.sin((alpha * Math.PI) / 180.0);
        basis = "B_alpha interpolated at alpha = " + alpha.toFixed(1) + " deg (B.3.4.4)";
        basisCode = { code: "b_alpha", alpha: alpha.toFixed(1) };
      } else {
        allowable = Be;
        basis = "Be from Figure B.12 (B.3.4.3)";
        basisCode = { code: "be" };
      }
    } else {
      allowable = Bew;
      basis = "Bew from Figure B.11 (B.3.4.1 conservative screening)";
      basisCode = { code: "bew" };
    }

    const measMm = u === "SI" ? measuredB : measuredB * MM_PER_IN;
    const allowMm = u === "SI" ? allowable : allowable * MM_PER_IN;
    const beRefMm = (Be !== null ? Be : allowable) * (u === "SI" ? 1.0 : MM_PER_IN);
    const ratio = allowMm > 0 ? measMm / allowMm : Infinity;

    const notes = [];
    const noteCodes = [];
    let verdict, ndtAction, ndtCode;
    if (measMm > allowMm + 1e-9) {
      verdict = "FAIL";
      ndtAction = "REPAIR OR DETAILED ANALYSIS REQUIRED; WELDED PATCH PROHIBITED (9.11.1.1 d))";
      ndtCode = "fail";
      notes.push("Measured edge settlement exceeds allowable limit (Figures B.11/B.12).");
      noteCodes.push({ code: "edge_fail" });
    } else if (ratio >= 0.75 - 1e-9) {
      verdict = "PASS_WITH_NDT";
      if (measMm > 50.0) {
        ndtAction = "MANDATORY VT + MT/PT ON SHELL-TO-BOTTOM & BOTTOM WELDS + VT WITHIN 300 mm (12 in.) OF BREAKOVER (B.3.4.1 to B.3.4.3, Fig. B.11/B.12)";
        ndtCode = "ndt_gt50";
      } else {
        ndtAction = "VT + MT/PT RECOMMENDED PER B.3.4.1 to B.3.4.3 TEXT (NOTE: <= 50 mm / 2 in. FIGURE NOTE THRESHOLD)";
        ndtCode = "ndt_le50";
      }
      notes.push("Measured settlement is >= 75% of allowable limit: perform weld examination before returning to service.");
      noteCodes.push({ code: "edge_ndt" });
    } else {
      verdict = "PASS";
      ndtAction = "RETURN TO SERVICE PERMITTED (< 75% OF ALLOWABLE LIMIT)";
      ndtCode = "pass";
      notes.push("Edge settlement is below 75% of allowable limit.");
      noteCodes.push({ code: "edge_ok" });
    }

    const hydrotestWaiverFlag = measMm > 0.5 * beRefMm + 1e-9;
    if (hydrotestWaiverFlag) {
      notes.push(
        "Hydrotest waiver caution (B.3.4.7): settlement exceeds 0.5 x Be; if shell-to-bottom weld repairs are made, an experienced settlement engineer should evaluate stresses before waiving hydrotest per 12.3."
      );
      noteCodes.push({ code: "hydrotest_waiver" });
    }

    return {
      module: "edge_settlement",
      clause: "API 653 B.3.4, B.3.4.4, B.3.4.7, Figures B.11 and B.12",
      units: u,
      basis: basis,
      basis_code: basisCode,
      measured_native: _round(measuredB, 3),
      allowable_native: _round(allowable, 3),
      depth_unit: u === "SI" ? "mm" : "in.",
      measured_mm: _round(measMm, 2),
      allowable_mm: _round(allowMm, 2),
      measured_in: _round(measMm / MM_PER_IN, 3),
      allowable_in: _round(allowMm / MM_PER_IN, 3),
      ratio: _round(ratio, 3),
      percent_of_limit: _round(ratio * 100.0, 1),
      verdict: verdict,
      ndt_action: ndtAction,
      ndt_code: ndtCode,
      hydrotest_waiver_caution: hydrotestWaiverFlag,
      notes: notes,
      note_codes: noteCodes,
    };
  }

  function runExamples() {
    return {
      survey_example: checkSurveyLayout({
        diameter: 36.0,
        num_shell_points: 12,
        units: "SI",
        internal_spacing: 3.0,
        num_diameters: 4,
      }),
      bulge_pass_example: computeLocalBulgeDepression({
        measured_depth: 25.0,
        inscribed_radius: 1000.0,
        units: "SI",
      }),
      bulge_fail_example: computeLocalBulgeDepression({
        measured_depth: 45.0,
        inscribed_radius: 800.0,
        units: "SI",
      }),
      edge_ndt_example: computeEdgeSettlement({
        measured_B: 68.0,
        Bew: 80.0,
        Be: 120.0,
        weld_angle_deg: 90.0,
        units: "SI",
      }),
      cosine_example: computeOutOfPlaneCosine({
        elevations: [0.0, 4.0, 10.0, 14.0, 16.0, 14.0, 10.0, 4.0],
        diameter: 24.0,
        height: 12.0,
        yield_strength: 250.0,
        units: "SI",
      }),
    };
  }

  return {
    NOTICE,
    MM_PER_IN,
    M_PER_FT,
    MM_PER_FT,
    MPA_PER_PSI,
    checkSurveyLayout,
    computeLocalBulgeDepression,
    computeOutOfPlaneCosine,
    computeEdgeSettlement,
    runExamples,
    // Python-compatible aliases
    check_survey_layout: checkSurveyLayout,
    compute_local_bulge_depression: computeLocalBulgeDepression,
    compute_out_of_plane_cosine: computeOutOfPlaneCosine,
    compute_edge_settlement: computeEdgeSettlement,
    run_examples: runExamples,
  };
}));
