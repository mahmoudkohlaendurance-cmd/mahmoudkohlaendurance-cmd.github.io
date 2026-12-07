/**
 * Hydrogen Bake-Out & Local Heating Calculator v2 (Standard Library / Pure JS).
 *
 * Exact 1-to-1 JavaScript port of hydrogen_bakeout.py.
 * Usable in both Browser (window.BakeoutEngine) and Node.js (module.exports).
 *
 * EDUCATIONAL TOOL. Does not replace a qualified welding engineer, an authorized
 * API 510/570 inspector, a governing WPS, or the current edition of applicable codes.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BakeoutEngine = factory();
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const NOTICE =
    "Educational and engineering screening tool only. Does not replace a qualified " +
    "welding engineer, an authorized API 510/570 inspector, a governing WPS, or the " +
    "current edition of the applicable codes and standards.";

  const MM_PER_IN = 25.4;
  const MIN_SB_MARGIN_MM = 50.8;

  const DEFAULT_BAKEOUT_TEMP_C = 315.0;
  const FIELD_SETUP_RANGE_C = [315.0, 320.0];
  const RECOMMENDED_FIELD_WINDOW_C = [315.0, 350.0];
  const REVERSE_H2_CHARGING_LIMIT_C = 400.0;
  const DEFAULT_HOLD_HOURS = 6.0;
  const DEFAULT_MAX_HEAT_RATE_C_HR = 150.0;
  const DEFAULT_MAX_COOL_RATE_C_HR = 100.0;
  const CLAD_MAX_RAMP_RATE_C_HR = 60.0; // Field Practice 50 to 60 C/hr (108 F/hr) for austenitic clad CTE mismatch
  const DEFAULT_PREHEAT_C = 150.0;
  const HB_EDGE_MIN_C = 150.0;
  const GCB_R_VALUE_SI = [0.35, 0.70]; // C*m^2/W
  const GCB_R_VALUE_USC = [2.0, 4.0];  // F*ft^2*hr/BTU

  const MATERIAL_PROFILES = {
    carbon_steel: {
      label: "Carbon Steel (P-No. 1)",
      min_temp_c: 205.0,
      target_c: 315.0,
      hard_cap_c: 395.0,
      max_heat_rate_c_hr: DEFAULT_MAX_HEAT_RATE_C_HR,
      max_cool_rate_c_hr: DEFAULT_MAX_COOL_RATE_C_HR,
    },
    cr_mo: {
      label: "Low-Alloy Cr-Mo Steel (P-No. 3/4/5A)",
      min_temp_c: 205.0,
      target_c: 315.0,
      hard_cap_c: 370.0,
      max_heat_rate_c_hr: DEFAULT_MAX_HEAT_RATE_C_HR,
      max_cool_rate_c_hr: DEFAULT_MAX_COOL_RATE_C_HR,
    },
    clad_cs: {
      label: "Austenitic SS Clad / Overlay Carbon Steel",
      min_temp_c: 205.0,
      target_c: 315.0,
      hard_cap_c: 395.0,
      max_heat_rate_c_hr: CLAD_MAX_RAMP_RATE_C_HR,
      max_cool_rate_c_hr: CLAD_MAX_RAMP_RATE_C_HR,
    },
  };

  const SERVICE_PROFILES = {
    amine: {
      label: "Amine Service (Rich / Lean Amine)",
      clause: "API RP 945-2022 Sec. 6.4.3 / Sec. 5.2.3.3, NACE SP0296-2016 Para. 4.3",
      note: "API 945: specifies 232 to 316 C (450 to 600 F) for 2 to 4 hr. NACE SP0296-2016 Para. 4.3 prints 6 hr at 315 C (600 F) as the 25 mm (1 in.) plate example when steel H2 is unmeasured; the standard gives no thickness-independent hold time. PWHT below 593 C (1100 F) is ineffective for amine cracking.",
    },
    wet_h2s: {
      label: "Wet H2S (HIC / SOHIC / SSC)",
      clause: "NACE SP0472 Sec. 3.5, NACE SP0296-2016 Para. 4.3, API 571-2020 Art. 3.40.6 d,e",
      note: "API 571-2020 Art. 3.40.6 d,e (>= 205 C / 400 F, typically 315 C to 350 C). NACE SP0296-2016 Para. 4.3 prints 6 hr at 315 C (600 F) as the 25 mm (1 in.) plate example when steel H2 is unmeasured; the standard gives no thickness-independent hold time.",
    },
    high_temp_h2: {
      label: "High-Temperature Hydrogen (Hydroprocessing)",
      clause: "API 571-2020 Sec. 3.3.6 / Art. 3.40.6, API 582, NACE SP0296-2016 Para. 4.3",
      note: "API 571 / API 582: bake out dissolved atomic hydrogen below 400 C prior to weld repair and verify against prior PWHT history.",
    },
    sour_water: {
      label: "Sour Water / NH4HS / Aqueous H2S",
      clause: "NACE SP0472 Sec. 3.5, API 571-2020 Art. 3.40.6, API 582",
      note: "NACE SP0472 / API 571: apply 315 C (600 F) x 6.0 hr conservative bake-out where aqueous H2S charging or blistering is present.",
    },
  };

  const EQUIPMENT_PROFILES = {
    general_vessel: {
      label: "General Pressure Vessel / Piping",
      risk: "STANDARD",
      note: "Evaluate bake-out by service damage mechanism and hardness/charging history.",
    },
    crmo_reactor: {
      label: "Cr-Mo Hydroprocessing Reactor (> 235 HB)",
      risk: "HIGH",
      note: "High H2 susceptibility (> 235 HB): bake-out mandatory; keep strictly < 370 C to avoid temper embrittlement.",
    },
    wet_h2s_cs: {
      label: "Wet H2S Carbon Steel (> 200 HB)",
      risk: "HIGH",
      note: "High H2 cracking risk (> 200 HB): specify bake-out min temp and soak time in repair WPS (ASME PCC-2).",
    },
    rich_amine: {
      label: "Rich Amine Vessel / Contactor",
      risk: "HIGH",
      note: "High-risk rich amine service (API 945): bake-out required before welding; PWHT 593 to 649 C (API 945 Sec. 5.2.3.1; < 593 C ineffective) or >= 620 C / 1,150 F min 1 hr (NACE SP0472-2020 Para. 2.3.5.1.2).",
    },
    high_strength_sphere: {
      label: "High-Strength Sphere (> 90 ksi)",
      risk: "HIGH",
      note: "High-strength steel (> 90 ksi): elevated HAC susceptibility; enforce bake-out, preheat, and 24 hr to 72 hr delayed NDE (ASME PCC-2-2022 Art. 210-5.2).",
    },
    sa516_plate_pipe: {
      label: "Welded SA-516 Plate Piping",
      risk: "HIGH",
      note: "Welded SA-516 plate piping in sour/H2 service retains higher H2 risk than thin seamless pipe; include bake-out in repair WPS.",
    },
    a106_seamless_pipe: {
      label: "Seamless ASTM A-106 Pipe",
      risk: "SCREEN_THICKNESS",
      note: "Seamless ASTM A-106 pipe < 12.7 mm (1/2 in.) rarely accumulates sufficient H2 to require bake-out unless severe local charging is confirmed.",
    },
  };

  function _round(val, digits) {
    const p = Math.pow(10, digits);
    return Math.round((val + Number.EPSILON) * p) / p;
  }

  function cToF(tempC) {
    return tempC * 9.0 / 5.0 + 32.0;
  }

  function fToC(tempF) {
    return (tempF - 32.0) * 5.0 / 9.0;
  }

  function _validateUnits(units) {
    const u = String(units || "SI").toUpperCase();
    if (u !== "SI" && u !== "USC") {
      throw new Error("units must be 'SI' or 'USC'.");
    }
    return u;
  }

  function _toMm(val, u) {
    return u === "SI" ? val : val * MM_PER_IN;
  }

  function _toIn(val, u) {
    return u === "SI" ? val / MM_PER_IN : val;
  }

  function _toC(temp, u) {
    return u === "SI" ? temp : fToC(temp);
  }

  function computeBakeoutParameters(opts) {
    const cfg = Object.assign(
      {
        wall_thickness: null,
        material_group: "carbon_steel",
        service_mechanism: "wet_h2s",
        units: "SI",
        hold_hours: DEFAULT_HOLD_HOURS,
        target_temp: null,
        h2_concentration_measured: false,
        tempering_or_pwht_temp: null,
        equipment_type: "general_vessel",
        lining_present: false,
        severe_charging_or_gouging: true,
      },
      opts || {}
    );

    const u = _validateUnits(cfg.units);
    const wallThickness = Number(cfg.wall_thickness);
    const holdHours = Number(cfg.hold_hours);
    if (!Number.isFinite(wallThickness) || wallThickness <= 0) {
      throw new Error("wall_thickness must be positive.");
    }
    if (!Number.isFinite(holdHours) || holdHours <= 0) {
      throw new Error("hold_hours must be positive.");
    }
    if (!Object.prototype.hasOwnProperty.call(MATERIAL_PROFILES, cfg.material_group)) {
      throw new Error("Unknown material_group '" + cfg.material_group + "'.");
    }
    if (!Object.prototype.hasOwnProperty.call(SERVICE_PROFILES, cfg.service_mechanism)) {
      throw new Error("Unknown service_mechanism '" + cfg.service_mechanism + "'.");
    }
    if (!Object.prototype.hasOwnProperty.call(EQUIPMENT_PROFILES, cfg.equipment_type)) {
      throw new Error("Unknown equipment_type '" + cfg.equipment_type + "'.");
    }

    const mat = MATERIAL_PROFILES[cfg.material_group];
    const srv = SERVICE_PROFILES[cfg.service_mechanism];
    const eq = EQUIPMENT_PROFILES[cfg.equipment_type];
    const tMm = _toMm(wallThickness, u);
    const tIn = _toIn(wallThickness, u);

    const hasTarget = cfg.target_temp !== null && cfg.target_temp !== undefined && cfg.target_temp !== "";
    const targetC = hasTarget ? _toC(Number(cfg.target_temp), u) : mat.target_c;
    if (!Number.isFinite(targetC)) {
      throw new Error("target_temp must be numeric.");
    }
    let hardCapC = mat.hard_cap_c;

    const guardrails = [];
    const guardrailCodes = [];
    let verdict = "PASS";

    if (targetC >= REVERSE_H2_CHARGING_LIMIT_C - 1e-6) {
      verdict = "FAIL";
      guardrails.push(
        "CRITICAL (< 400 C limit violated): Target temperature " + targetC.toFixed(1) + " C (" + cToF(targetC).toFixed(1) +
        " F) reaches or exceeds 400 C (752 F). Keep bake-out within 315 C to 350 C and strictly below 400 C to prevent thermal distortion, blister rupture, and reverse hydrogen charging."
      );
      guardrailCodes.push({ code: "over_400", tc: targetC.toFixed(1), tf: cToF(targetC).toFixed(1) });
    } else if (targetC > hardCapC + 1e-6) {
      verdict = "FAIL";
      guardrails.push(
        "CRITICAL: Target temperature " + targetC.toFixed(1) + " C (" + cToF(targetC).toFixed(1) +
        " F) exceeds " + mat.label + " screening cap of " + hardCapC.toFixed(0) + " C (" + cToF(hardCapC).toFixed(0) + " F)."
      );
      guardrailCodes.push({ code: "over_mat_cap", tc: targetC.toFixed(1), tf: cToF(targetC).toFixed(1), capC: hardCapC.toFixed(0), capF: cToF(hardCapC).toFixed(0) });
    }

    if (targetC < mat.min_temp_c - 1e-6) {
      verdict = "FAIL";
      guardrails.push(
        "CRITICAL: Target temperature " + targetC.toFixed(1) + " C (" + cToF(targetC).toFixed(1) +
        " F) is below minimum effective bake-out temperature " + mat.min_temp_c.toFixed(0) + " C (" + cToF(mat.min_temp_c).toFixed(0) + " F)."
      );
      guardrailCodes.push({ code: "below_min", tc: targetC.toFixed(1), tf: cToF(targetC).toFixed(1), minC: mat.min_temp_c.toFixed(0), minF: cToF(mat.min_temp_c).toFixed(0) });
    }

    const hasCap = cfg.tempering_or_pwht_temp !== null && cfg.tempering_or_pwht_temp !== undefined && cfg.tempering_or_pwht_temp !== "";
    if (hasCap) {
      const capC = _toC(Number(cfg.tempering_or_pwht_temp), u);
      if (!Number.isFinite(capC)) {
        throw new Error("tempering_or_pwht_temp must be numeric.");
      }
      if (capC <= mat.min_temp_c) {
        verdict = "FAIL";
        guardrails.push(
          "CRITICAL: Supplied prior tempering/PWHT cap (" + capC.toFixed(0) + " C) is at or below minimum effective bake-out threshold (" + mat.min_temp_c.toFixed(0) + " C)."
        );
        guardrailCodes.push({ code: "pwht_cap_fail", capC: capC.toFixed(0), minC: mat.min_temp_c.toFixed(0) });
      } else if (targetC > capC - 25.0) {
        if (verdict === "PASS") verdict = "WARN";
        guardrails.push(
          "Target temperature (" + targetC.toFixed(1) + " C) is within 25 C of supplied prior tempering/PWHT cap (" + capC.toFixed(0) + " C); lower target to <= " + (capC - 25.0).toFixed(0) + " C."
        );
        guardrailCodes.push({ code: "pwht_cap_warn", tc: targetC.toFixed(1), capC: capC.toFixed(0), limC: (capC - 25.0).toFixed(0) });
      }
      hardCapC = Math.min(hardCapC, capC - 25.0);
    }

    const h2Measured = Boolean(cfg.h2_concentration_measured);
    if (!h2Measured && holdHours < DEFAULT_HOLD_HOURS - 1e-6) {
      if (verdict === "PASS") verdict = "WARN";
      guardrails.push(
        "Short hold caution (NACE SP0296-2016 Para. 4.3 / API 945 Sec. 6.4.3): specified " + holdHours.toFixed(1) +
        " hr is below 6.0 hr (360 min). Para. 4.3 prints 6 hr at 315 C (600 F) as the 25 mm (1 in.) plate example; the standard gives no thickness-independent hold time, and thicker plate may need a longer hold."
      );
      guardrailCodes.push({ code: "short_hold", hr: holdHours.toFixed(1) });
    }

    if (cfg.material_group === "cr_mo") {
      guardrails.push(
        "Cr-Mo guardrail: stay strictly below 370 C (700 F) to avoid temper-embrittlement range and keep clear of prior tempering/PWHT temperature."
      );
      guardrailCodes.push({ code: "crmo_guard" });
    } else if (cfg.material_group === "clad_cs") {
      guardrails.push(
        "Clad CS execution (API RP 934-A/B/C & API RP 582): keep bake-out strictly < 400 C (750 F), limit heating/cooling to 50 to 60 C/hr (Field Practice: 60 C/hr [108 F/hr] max) for austenitic clad CTE mismatch, perform bake-out AFTER cutting/opening the cladding at the repair zone, and heat from the opposite (non-clad / OD) side so atomic H2 escapes freely."
      );
      guardrailCodes.push({ code: "clad_guard" });
    }

    const liningPresent = Boolean(cfg.lining_present);
    if (liningPresent || cfg.material_group === "clad_cs") {
      guardrails.push(
        "Lining/cladding diffusion trap: if internal lining/cladding holds higher H2 concentration than the base metal, bake-out can drive H2 into the base metal; open cladding at the repair zone (or remove lining >= 150 mm [6 in.] each side) and heat from the opposite (non-clad / OD) side."
      );
      guardrailCodes.push({ code: "lining_trap" });
    }

    const severePrep = Boolean(cfg.severe_charging_or_gouging);
    let jointPrepTiming;
    if (severePrep) {
      jointPrepTiming = "BEFORE_JOINT_PREP";
      guardrails.push(
        "Conservative timing rule: perform bake-out BEFORE joint prep / aggressive grinding so metal removal does not initiate cracking in charged steel (on clad vessels, open cladding at the repair zone first and heat from the opposite/non-clad side)."
      );
      guardrailCodes.push({ code: "timing_before" });
    } else {
      jointPrepTiming = "AFTER_JOINT_PREP";
      guardrails.push(
        "Timing vs. joint prep: bake-out AFTER joint prep shortens the diffusion path only where charging is mild and non-aggressive grinding is confirmed; default conservative practice is BEFORE joint prep."
      );
      guardrailCodes.push({ code: "timing_after" });
    }

    let bakeoutRequiredScreening = true;
    if (cfg.equipment_type === "a106_seamless_pipe" && tMm < 12.7 - 1e-6) {
      bakeoutRequiredScreening = false;
      guardrails.push(
        "Equipment screening note: seamless ASTM A-106 pipe < 12.7 mm (1/2 in.) rarely accumulates enough H2 to require bake-out unless specific service damage evidence dictates otherwise."
      );
      guardrailCodes.push({ code: "eq_a106_thin" });
    } else if (cfg.equipment_type !== "general_vessel") {
      guardrails.push("Equipment screening (" + eq.label + "): " + eq.note);
      guardrailCodes.push({ code: "eq_screen", eq: cfg.equipment_type });
    }

    guardrails.push("WPS essential variable (ASME PCC-2): specify minimum bake-out temperature and soak time in the repair WPS.");
    guardrailCodes.push({ code: "wps_var" });

    if (cfg.service_mechanism === "amine") {
      guardrails.push(
        "API 945 & NACE SP0472-2020 PWHT/hardness reference: API 945 specifies 232 to 316 C (450 to 600 F) for 2 to 4 hr bake-out. NACE SP0296-2016 Para. 4.3 prints 6 hr at 315 C (600 F) as the 25 mm (1 in.) plate example when steel H2 is unmeasured; the standard gives no thickness-independent hold time. API 945 also specifies 593 to 649 C PWHT (Sec. 5.2.3.1; < 593 C ineffective); NACE SP0472-2020 specifies >= 620 C (1,150 F) min PWHT for 1 hr min (Para. 2.3.5.1.2), <= 200 HBW weld deposit (Para. 2.2.1), and <= 248 HV10 HAZ hardness (Para. 2.3.5.3.5)."
      );
      guardrailCodes.push({ code: "pwht_amine" });
    } else {
      guardrails.push(
        "NACE SP0472-2020 PWHT & hardness reference (where PWHT is required): >= 620 C (1,150 F) min PWHT for 1 hr min (Para. 2.3.5.1.2), <= 200 HBW weld deposit hardness (Para. 2.2.1), and <= 248 HV10 HAZ hardness (Para. 2.3.5.3.5)."
      );
      guardrailCodes.push({ code: "pwht_general" });
    }

    guardrails.push(
      "AWS D10.10-2021 Sec. 3 & Sec. 5.1 / NACE SP0296-2016 Para. 4.3 basis: AWS D10.10 defines bake-out < 427 C (800 F), lists 7 quantitative parameters rarely applied in field practice, and warns against HTHA and temper embrittlement. NACE SP0296-2016 Para. 4.3 prints 6 hr at 315 C (600 F) as the 25 mm (1 in.) plate example and gives no thickness-independent hold time. The same paragraph notes that no standard Fickian calculation determines bake-out efficacy without measuring steel H2 concentration."
    );
    guardrailCodes.push({ code: "fick_basis" });

    guardrails.push(
      "Molecular H2 blister note (NACE SP0296-2016 Para. 4.3): molecular hydrogen inside existing blisters does not diffuse out below PWHT temperatures and can rupture blisters; run post-bakeout UT and WFMT/PT to verify zero blister growth before welding."
    );
    guardrailCodes.push({ code: "blister_note" });

    const notes = [
      srv.note,
      "Field Method Statement baseline (API RP 945-2022 Sec. 6.4.3 / API 571-2020 Art. 3.40.6 d,e / NACE SP0296-2016 Para. 4.3): 315 C to 350 C (< 400 C guardrail; typical setup 315 to 320 C). The 6.0 hr (360 min) figure in NACE SP0296-2016 Para. 4.3 is the printed 25 mm (1 in.) plate example at 315 C (600 F); the standard gives no thickness-independent hold time. Record the hold continuously on calibrated charts.",
    ];

    return {
      module: "hydrogen_bakeout_v2",
      clause: srv.clause + ", AWS D10.10-2021 Sec. 3 & Sec. 5.1, NACE SP0472-2020 Para. 2.2.1 / Para. 2.3.5.1.2 / Para. 2.3.5.3.5, API RP 934-A/B/C, ASME PCC-2-2022, API 510 Sec. 8.5.2 / Sec. 8.6.2.2, API 570, API 582, NBIC Part 3",
      units: u,
      basis_type: "service_driven_method_statement",
      material_group: cfg.material_group,
      material_label: mat.label,
      service_mechanism: cfg.service_mechanism,
      service_label: srv.label,
      equipment_type: cfg.equipment_type,
      equipment_label: eq.label,
      bakeout_required_screening: bakeoutRequiredScreening,
      joint_prep_timing: jointPrepTiming,
      lining_strip_min_mm: (liningPresent || cfg.material_group === "clad_cs") ? 150.0 : 0.0,
      wall_thickness_mm: _round(tMm, 2),
      wall_thickness_in: _round(tIn, 3),
      target_temp_c: _round(targetC, 1),
      target_temp_f: _round(cToF(targetC), 1),
      field_setup_range_c: FIELD_SETUP_RANGE_C.slice(),
      field_setup_range_f: FIELD_SETUP_RANGE_C.map((x) => _round(cToF(x), 1)),
      recommended_field_window_c: RECOMMENDED_FIELD_WINDOW_C.slice(),
      reverse_h2_charging_ceiling_c: REVERSE_H2_CHARGING_LIMIT_C,
      reverse_h2_charging_ceiling_f: _round(cToF(REVERSE_H2_CHARGING_LIMIT_C), 1),
      hard_cap_c: _round(hardCapC, 1),
      hard_cap_f: _round(cToF(hardCapC), 1),
      hold_hours: _round(holdHours, 2),
      hold_minutes: _round(holdHours * 60.0, 0),
      recommended_conservative_hold_hr: DEFAULT_HOLD_HOURS,
      h2_concentration_measured: h2Measured,
      verdict: verdict,
      guardrails: guardrails,
      guardrail_codes: guardrailCodes,
      notes: notes,
    };
  }

  function computeLocalHeatingBands(opts) {
    const cfg = Object.assign(
      {
        radius: null,
        wall_thickness: null,
        weld_width: 25.4,
        hi_factor: 5.0,
        zone_type: "circumferential_band",
        units: "SI",
        repair_depth: null,
      },
      opts || {}
    );

    const u = _validateUnits(cfg.units);
    const radius = Number(cfg.radius);
    const wallThickness = Number(cfg.wall_thickness);
    const weldWidth = Number(cfg.weld_width);
    const hiFactor = Number(cfg.hi_factor);
    if (!Number.isFinite(radius) || radius <= 0 || !Number.isFinite(wallThickness) || wallThickness <= 0) {
      throw new Error("radius and wall_thickness must be positive.");
    }
    if (!Number.isFinite(weldWidth) || weldWidth < 0) {
      throw new Error("weld_width cannot be negative.");
    }
    if (hiFactor !== 3.0 && hiFactor !== 5.0) {
      throw new Error("hi_factor must be 3 or 5.");
    }
    if (cfg.zone_type !== "circumferential_band" && cfg.zone_type !== "local_patch") {
      throw new Error("zone_type must be 'circumferential_band' or 'local_patch'.");
    }

    const rMm = _toMm(radius, u);
    const tMm = _toMm(wallThickness, u);
    const wMm = _toMm(weldWidth, u);

    const rtSqrtMm = Math.sqrt(rMm * tMm);
    const sbSideMarginMm = Math.max(tMm, MIN_SB_MARGIN_MM);
    const sbMm = wMm + 2.0 * sbSideMarginMm;
    const hbMm = sbMm + hiFactor * rtSqrtMm;
    const gcbMm = hbMm + 4.0 * rtSqrtMm;
    const beta18Mm = 1.8 * rtSqrtMm;
    const beta25Mm = 2.5 * rtSqrtMm;

    const hasDepth = cfg.repair_depth !== null && cfg.repair_depth !== undefined && cfg.repair_depth !== "";
    const depthMm = hasDepth ? _toMm(Number(cfg.repair_depth), u) : tMm;
    if (!Number.isFinite(depthMm) || depthMm < 0) {
      throw new Error("repair_depth cannot be negative.");
    }
    const api510BakeoutSideMm = u === "USC" ? 152.4 : 150.0;
    const api510PreheatSideMm = Math.max(u === "USC" ? 101.6 : 100.0, 4.0 * depthMm);

    const odMm = 2.0 * (rMm + tMm);
    const odIn = odMm / MM_PER_IN;
    const circMm = Math.PI * odMm;

    let minSbTcs;
    const minHbTcs = 2;
    let tcGuide;
    if (cfg.zone_type === "local_patch") {
      minSbTcs = 4;
      tcGuide =
        "Local repair zone (WRC 452 Sec. 5.3 / NB-23 Para. 2.5.2.c): place minimum 4 TCs at SB edges (hold 315 to 320 C for 6.0 hr) + minimum 2 TCs at HB edges (maintain >= 150 C for 6.0 hr), continuously recorded on temperature charts.";
    } else {
      const bySpacing = Math.ceil(circMm / 900.0);
      minSbTcs = Math.max(4, bySpacing % 2 === 0 ? bySpacing : bySpacing + 1);
      tcGuide =
        "Circumferential band (OD ~ " + odMm.toFixed(0) + " mm / " + odIn.toFixed(1) + " in.): minimum " +
        minSbTcs + " TCs at SB edges (4 TCs min; 315 to 320 C) + minimum " + minHbTcs +
        " TCs at HB edges (>= 150 C), continuously recorded on temperature charts.";
    }

    const notes = [
      "AWS D10.10-2021 Sec. 6.1.3 / Table 6.5 wider soak-band rule: the Soak Band for hydrogen bake-out must be LARGER than for preheat or PWHT so residual hydrogen does not diffuse back into the weld area during welding.",
      "API 510 band benchmarks: bake-out band >= 150 mm (6 in.) each side (total >= " + (wMm + 2 * api510BakeoutSideMm).toFixed(1) + " mm); preheat band >= max(100 mm [4 in.], 4x repair depth) = " + api510PreheatSideMm.toFixed(1) + " mm (" + (api510PreheatSideMm / MM_PER_IN).toFixed(2) + " in.) each side.",
      "Bake-out temperature gradient rule (WRC 452 Sec. 5.2, AWS D10.10 Sec. 6.5): axial/radial temperature gradient is NOT required for hydrogen bake-out (unlike PWHT, where HB edge >= 0.5 x SB edge per NB-23 Para. 2.5.2.c.4).",
      "Heated Band edge criterion: maintain HB edges >= " + HB_EDGE_MIN_C.toFixed(0) + " C (" + cToF(HB_EDGE_MIN_C).toFixed(0) + " F) throughout the bake-out hold.",
      "GCB thermal insulation requirement: R-value = 2 to 4 F*ft^2*hr/BTU [0.35 to 0.70 C*m^2/W].",
      "Screen rigid nozzles or attachments within 2.5 x sqrt(Rt) = " + beta25Mm.toFixed(1) + " mm (" + (beta25Mm / MM_PER_IN).toFixed(2) + " in.) of the heated edge.",
    ];

    return {
      module: "local_heating_bands_v2",
      clause: "AWS D10.10-2021 Sec. 6.1.3 / Sec. 6.5 / Table 6.5, WRC 452 Sec. 5.1 / Sec. 5.2 / Sec. 5.3, NBIC Part 3 (NB-23 Para. 2.5.2.c)",
      units: u,
      zone_type: cfg.zone_type,
      radius_mm: _round(rMm, 2),
      radius_in: _round(rMm / MM_PER_IN, 3),
      wall_thickness_mm: _round(tMm, 2),
      wall_thickness_in: _round(tMm / MM_PER_IN, 3),
      weld_width_mm: _round(wMm, 2),
      weld_width_in: _round(wMm / MM_PER_IN, 3),
      hi_factor: Math.trunc(hiFactor),
      sqrt_rt_mm: _round(rtSqrtMm, 2),
      sqrt_rt_in: _round(rtSqrtMm / MM_PER_IN, 3),
      sb_side_margin_mm: _round(sbSideMarginMm, 2),
      sb_side_margin_in: _round(sbSideMarginMm / MM_PER_IN, 3),
      soak_band_mm: _round(sbMm, 2),
      soak_band_in: _round(sbMm / MM_PER_IN, 3),
      api510_bakeout_side_mm: _round(api510BakeoutSideMm, 1),
      api510_preheat_side_mm: _round(api510PreheatSideMm, 1),
      api510_preheat_side_in: _round(api510PreheatSideMm / MM_PER_IN, 2),
      heated_band_mm: _round(hbMm, 2),
      heated_band_in: _round(hbMm / MM_PER_IN, 3),
      gradient_control_band_mm: _round(gcbMm, 2),
      gradient_control_band_in: _round(gcbMm / MM_PER_IN, 3),
      beta_18_mm: _round(beta18Mm, 2),
      beta_18_in: _round(beta18Mm / MM_PER_IN, 3),
      beta_25_mm: _round(beta25Mm, 2),
      beta_25_in: _round(beta25Mm / MM_PER_IN, 3),
      hb_edge_min_c: HB_EDGE_MIN_C,
      hb_edge_min_f: _round(cToF(HB_EDGE_MIN_C), 1),
      gcb_insulation_r_value_si: GCB_R_VALUE_SI.slice(),
      gcb_insulation_r_value_usc: GCB_R_VALUE_USC.slice(),
      axial_gradient_required: false,
      min_sb_tcs: minSbTcs,
      min_hb_tcs: minHbTcs,
      total_min_tcs: minSbTcs + minHbTcs,
      tc_placement_guide: tcGuide,
      notes: notes,
    };
  }

  function computeThermalCycleLimits(opts) {
    const cfg = Object.assign(
      {
        target_temp: DEFAULT_BAKEOUT_TEMP_C,
        soak_hours: DEFAULT_HOLD_HOURS,
        material_group: "carbon_steel",
        heating_rate: null,
        cooling_rate: null,
        ambient_temp: null,
        preheat_temp: null,
        units: "SI",
      },
      opts || {}
    );

    const u = _validateUnits(cfg.units);
    const soakHours = Number(cfg.soak_hours);
    if (!Number.isFinite(soakHours) || soakHours <= 0) {
      throw new Error("soak_hours must be positive.");
    }
    if (!Object.prototype.hasOwnProperty.call(MATERIAL_PROFILES, cfg.material_group)) {
      throw new Error("Unknown material_group '" + cfg.material_group + "'.");
    }

    const mat = MATERIAL_PROFILES[cfg.material_group];
    const maxHeatLimitC = mat.max_heat_rate_c_hr;
    const maxCoolLimitC = mat.max_cool_rate_c_hr;
    const targetC = _toC(Number(cfg.target_temp), u);
    const hasAmb = cfg.ambient_temp !== null && cfg.ambient_temp !== undefined && cfg.ambient_temp !== "";
    const ambC = hasAmb ? _toC(Number(cfg.ambient_temp), u) : 20.0;
    const hasPre = cfg.preheat_temp !== null && cfg.preheat_temp !== undefined && cfg.preheat_temp !== "";
    const preheatC = hasPre ? _toC(Number(cfg.preheat_temp), u) : DEFAULT_PREHEAT_C;

    if (!Number.isFinite(targetC) || !Number.isFinite(ambC) || !Number.isFinite(preheatC)) {
      throw new Error("Temperatures must be numeric.");
    }
    if (targetC <= ambC) {
      throw new Error("target_temp must exceed ambient_temp.");
    }

    const hasHRate = cfg.heating_rate !== null && cfg.heating_rate !== undefined && cfg.heating_rate !== "";
    const hasCRate = cfg.cooling_rate !== null && cfg.cooling_rate !== undefined && cfg.cooling_rate !== "";
    const heatRateCHr = hasHRate
      ? (u === "SI" ? Number(cfg.heating_rate) : Number(cfg.heating_rate) / 1.8)
      : maxHeatLimitC;
    const coolRateCHr = hasCRate
      ? (u === "SI" ? Number(cfg.cooling_rate) : Number(cfg.cooling_rate) / 1.8)
      : maxCoolLimitC;
    if (!Number.isFinite(heatRateCHr) || !Number.isFinite(coolRateCHr) || heatRateCHr <= 0 || coolRateCHr <= 0) {
      throw new Error("heating_rate and cooling_rate must be positive.");
    }

    const heatUpHr = (targetC - ambC) / heatRateCHr;
    const coolToPreheatHr = Math.max(0.0, targetC - preheatC) / coolRateCHr;
    const coolToAmbientHr = (targetC - ambC) / coolRateCHr;

    const totalToWeldHr = heatUpHr + soakHours + coolToPreheatHr;
    const totalToAmbientHr = heatUpHr + soakHours + coolToAmbientHr;

    const warnings = [];
    let verdict = "PASS";

    if (targetC >= REVERSE_H2_CHARGING_LIMIT_C - 1e-6) {
      verdict = "FAIL";
      warnings.push(
        "Target temperature " + targetC.toFixed(1) + " C (" + cToF(targetC).toFixed(1) +
        " F) reaches or exceeds 400 C (752 F): risk of thermal distortion, HTHA/temper embrittlement, and reverse hydrogen charging."
      );
    } else if (targetC > mat.hard_cap_c + 1e-6) {
      verdict = "FAIL";
      warnings.push(
        "Target temperature " + targetC.toFixed(1) + " C (" + cToF(targetC).toFixed(1) +
        " F) exceeds " + mat.label + " cap (" + mat.hard_cap_c.toFixed(0) + " C)."
      );
    }
    if (targetC < mat.min_temp_c - 1e-6) {
      verdict = "FAIL";
      warnings.push(
        "Target temperature " + targetC.toFixed(1) + " C (" + cToF(targetC).toFixed(1) +
        " F) is below minimum 205 C (400 F) bake-out threshold."
      );
    }

    const cteNote = cfg.material_group === "clad_cs"
      ? " (Field Practice: 50 to 60 C/hr [max 60 C/hr / 108 F/hr] for austenitic-clad differential thermal expansion / CTE mismatch)"
      : "";
    if (heatRateCHr > maxHeatLimitC + 1e-6) {
      if (verdict === "PASS") verdict = "WARN";
      warnings.push(
        "Heating rate " + heatRateCHr.toFixed(1) + " C/hr exceeds " + mat.label +
        " field limit of " + maxHeatLimitC.toFixed(0) + " C/hr (" + (maxHeatLimitC * 1.8).toFixed(0) + " F/hr)" + cteNote + "."
      );
    }
    if (coolRateCHr > maxCoolLimitC + 1e-6) {
      if (verdict === "PASS") verdict = "WARN";
      warnings.push(
        "Cooling rate " + coolRateCHr.toFixed(1) + " C/hr exceeds " + mat.label +
        " field limit of " + maxCoolLimitC.toFixed(0) + " C/hr (" + (maxCoolLimitC * 1.8).toFixed(0) + " F/hr)" + cteNote + "."
      );
    }

    if (cfg.material_group === "clad_cs") {
      warnings.push(
        "Clad CTE mismatch control (Field Practice): 50 to 60 C/hr (max 60 C/hr [108 F/hr]) heating and cooling limits thermal shear stress across the austenitic stainless cladding to carbon steel interface."
      );
    }

    warnings.push(
      "Post-bakeout / pre-weld sequence (API 510 Sec. 8.5.2.c / Sec. 8.6.2.2, NACE SP0296-2016 Para. 4.3): clean repair area, verify zero blister extension via UT/WFMT/PT (molecular H2 in existing blisters does not diffuse out), and maintain " +
      preheatC.toFixed(0) + " C (" + cToF(preheatC).toFixed(0) + " F) preheat into welding."
    );
    warnings.push(
      "Delayed NDE & critical-joint check (ASME PCC-2-2022 Art. 210-5.2): perform delayed final NDE 24 hr to 72 hr after welding; for critical joints where schedule permits, deposit a single WPS test bead (>= 150 mm / 6 in.), wait 6 hr min (24 hr preferred), and run WFMT for delayed cracking."
    );

    return {
      module: "thermal_cycle_limits_v2",
      clause: "API RP 945-2022 Sec. 6.4.3, NACE SP0296-2016 Para. 4.3, NACE SP0472 Sec. 3.5, AWS D10.10-2021 Sec. 3 & Sec. 5.1, ASME PCC-2-2022 Art. 210-5.2, API 571, API 510 Sec. 8.5.2.c",
      units: u,
      material_group: cfg.material_group,
      target_temp_c: _round(targetC, 1),
      target_temp_f: _round(cToF(targetC), 1),
      ambient_temp_c: _round(ambC, 1),
      ambient_temp_f: _round(cToF(ambC), 1),
      preheat_temp_c: _round(preheatC, 1),
      preheat_temp_f: _round(cToF(preheatC), 1),
      heating_rate_c_hr: _round(heatRateCHr, 1),
      heating_rate_f_hr: _round(heatRateCHr * 1.8, 1),
      cooling_rate_c_hr: _round(coolRateCHr, 1),
      cooling_rate_f_hr: _round(coolRateCHr * 1.8, 1),
      max_field_heating_rate_c_hr: maxHeatLimitC,
      max_field_cooling_rate_c_hr: maxCoolLimitC,
      heat_up_hr: _round(heatUpHr, 2),
      soak_hr: _round(soakHours, 2),
      cool_to_preheat_hr: _round(coolToPreheatHr, 2),
      cool_to_ambient_hr: _round(coolToAmbientHr, 2),
      total_cycle_to_weld_hr: _round(totalToWeldHr, 2),
      total_cycle_to_ambient_hr: _round(totalToAmbientHr, 2),
      verdict: verdict,
      warnings: warnings,
    };
  }

  function runExamples() {
    return {
      bakeout_cs_amine_example: computeBakeoutParameters({
        wall_thickness: 38.0,
        material_group: "carbon_steel",
        service_mechanism: "amine",
        units: "SI",
      }),
      bakeout_clad_weth2s_example: computeBakeoutParameters({
        wall_thickness: 40.0,
        material_group: "clad_cs",
        service_mechanism: "wet_h2s",
        units: "SI",
      }),
      aws_d1010_bands_example: computeLocalHeatingBands({
        radius: 900.0,
        wall_thickness: 38.0,
        weld_width: 25.0,
        hi_factor: 5,
        zone_type: "local_patch",
        units: "SI",
      }),
      thermal_cycle_example: computeThermalCycleLimits({
        target_temp: 315.0,
        soak_hours: 6.0,
        material_group: "carbon_steel",
        ambient_temp: 20.0,
        preheat_temp: 150.0,
        units: "SI",
      }),
    };
  }

  return {
    NOTICE,
    MM_PER_IN,
    MIN_SB_MARGIN_MM,
    DEFAULT_BAKEOUT_TEMP_C,
    FIELD_SETUP_RANGE_C,
    RECOMMENDED_FIELD_WINDOW_C,
    REVERSE_H2_CHARGING_LIMIT_C,
    DEFAULT_HOLD_HOURS,
    DEFAULT_MAX_HEAT_RATE_C_HR,
    DEFAULT_MAX_COOL_RATE_C_HR,
    CLAD_MAX_RAMP_RATE_C_HR,
    DEFAULT_PREHEAT_C,
    HB_EDGE_MIN_C,
    GCB_R_VALUE_SI,
    GCB_R_VALUE_USC,
    MATERIAL_PROFILES,
    SERVICE_PROFILES,
    EQUIPMENT_PROFILES,
    cToF,
    fToC,
    computeBakeoutParameters,
    computeLocalHeatingBands,
    computeThermalCycleLimits,
    runExamples,
    // Python-compatible aliases
    c_to_f: cToF,
    f_to_c: fToC,
    compute_bakeout_parameters: computeBakeoutParameters,
    compute_local_heating_bands: computeLocalHeatingBands,
    compute_thermal_cycle_limits: computeThermalCycleLimits,
    run_examples: runExamples,
  };
}));
