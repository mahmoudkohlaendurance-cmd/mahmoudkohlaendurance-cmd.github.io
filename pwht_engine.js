/**
 * Local PWHT & Thermal Gradient Calculator (Standard Library / Pure JS).
 *
 * Exact 1-to-1 JavaScript port of local_pwht.py.
 * Follows the 3-Tier Code Hierarchy + Field Practice (Clad CTE Mismatch Control).
 * Usable in both Browser (window.PwhtEngine) and Node.js (module.exports).
 *
 * EDUCATIONAL TOOL. Does not replace a qualified welding engineer, an authorized
 * API 510/570 inspector, a governing WPS/PWHT procedure, or current code editions.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.PwhtEngine = factory();
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MM_PER_IN = 25.4;
  const SB_HALF_CAP_MM = 50.8; // 2.0 in.
  const CONTROLLED_CUTOFF_UCS56_C = 425.0; // ASME VIII Div. 1 UCS-56(d) ~800 F
  const NBIC_GRADIENT_THRESHOLD_C = 427.0; // NB-23 Sec. 2.5.2.c.4 / AWS D10.10 Sec. 6.4
  const FIELD_COOL_CUTOFF_C = 150.0; // Controlled cool-down target (300 F)
  const INSULATION_SWITCH_C = 649.0; // AWS D10.10-2021 Sec. 9.2 (1,200 F)

  const GCB_R_VALUE_SI = [0.35, 0.70]; // C*m^2/W
  const GCB_R_VALUE_USC = [2.0, 4.0];  // F*ft^2*hr/BTU

  const CLAD_FIELD_RAMP_MIN_C_HR = 50.0;
  const CLAD_FIELD_RAMP_MAX_C_HR = 60.0;
  const CLAD_FIELD_RAMP_DEFAULT_C_HR = 55.0;
  const BARE_FIELD_HEAT_C_HR = 150.0;
  const BARE_FIELD_COOL_C_HR = 100.0;

  const SERVICE_SPECS = {
    wet_h2s_sour: {
      label: "Wet H2S / Sour Service (NACE SP0472)",
      tier: "Tier 1 (NACE SP0472-2020 Para. 2.3.5.1.2, Para. 2.2.1, Para. 2.3.5.3.5)",
      min_temp_c: 620.0,
      max_temp_c: 650.0,
      default_temp_c: 625.0,
      min_hold_hr: 1.0,
      weld_hbw_max: 200.0,
      haz_hv10_max: 248.0,
      note:
        "NACE SP0472-2020 Para. 2.3.5.1.2 mandates >= 620 C (1,150 F) for 1.0 hr minimum regardless of thickness, with weld deposit <= 200 HBW (Para. 2.2.1) and HAZ <= 248 HV10 (Para. 2.3.5.3.5).",
    },
    amine: {
      label: "Amine Service (API RP 945)",
      tier: "Tier 1 (API RP 945-2022 Para. 5.2.3.1) + NACE SP0472 hardness",
      min_temp_c: 593.0,
      max_temp_c: 649.0,
      default_temp_c: 620.0,
      min_hold_hr: 1.0,
      weld_hbw_max: 200.0,
      haz_hv10_max: 248.0,
      note:
        "API RP 945-2022 Para. 5.2.3.1 requires 593 C to 649 C (1,100 F to 1,200 F) at 1 hr per 25 mm (1 in.), 1.0 hr minimum; PWHT below 593 C is ineffective for amine cracking.",
    },
    general_cs_p1: {
      label: "General Carbon Steel P-No. 1 (ASME VIII Div. 1 UCS-56-1)",
      tier: "Tier 3 (ASME VIII Div. 1 Table UCS-56-1)",
      min_temp_c: 595.0,
      max_temp_c: 650.0,
      default_temp_c: 610.0,
      min_hold_hr: 0.25,
      weld_hbw_max: null,
      haz_hv10_max: null,
      note:
        "ASME VIII Div. 1 Table UCS-56-1: >= 595 C (1,100 F), 1 hr per 25.4 mm (1 in.) up to 50.8 mm (2 in.), then 2 hr + 15 min per additional 25.4 mm (1 in.), 15 min (0.25 hr) minimum.",
    },
    clad_cs_316l: {
      label: "Internally 316L-Clad Carbon Steel (Amine / Sour)",
      tier: "Tier 1 (API RP 934-H-2022 Para. 8.2, NACE SP0472, API RP 945, API RP 582)",
      min_temp_c: 620.0,
      max_temp_c: 640.0,
      default_temp_c: 630.0,
      min_hold_hr: 1.0,
      weld_hbw_max: 200.0,
      haz_hv10_max: 248.0,
      note:
        "Controlled 620 C to 640 C window balances ferritic HAZ softening against 316L carbide sensitization and sigma-phase embrittlement; protect cladding with a 5 mm ceramic fiber barrier and complete FN 3 to 10, PMI, Copper Sulfate, and pickling and passivation gates.",
    },
  };

  function roundN(val, dec) {
    if (!Number.isFinite(val)) return val;
    const p = Math.pow(10, dec);
    return Math.round(val * p) / p;
  }

  function cToF(tempC) {
    return (tempC * 9.0) / 5.0 + 32.0;
  }

  function fToC(tempF) {
    return ((tempF - 32.0) * 5.0) / 9.0;
  }

  function validateUnits(units) {
    const u = String(units || "SI").toUpperCase();
    if (u !== "SI" && u !== "USC") {
      throw new Error("units must be 'SI' or 'USC'.");
    }
    return u;
  }

  function toMm(val, u) {
    return u === "SI" ? val : val * MM_PER_IN;
  }

  function toIn(val, u) {
    return u === "SI" ? val / MM_PER_IN : val;
  }

  function toC(temp, u) {
    return u === "SI" ? temp : fToC(temp);
  }

  function ucs56HoldHours(tIn) {
    if (tIn <= 2.0 + 1e-9) {
      return Math.max(0.25, tIn);
    }
    return 2.0 + 0.25 * (tIn - 2.0);
  }

  /**
   * Module 1: Evaluate Service-Driven vs. Code-Minimum PWHT temperature,
   * hold duration, hardness acceptance, and 316L-clad QA gates.
   */
  function computePwhtParameters(opts) {
    const o = opts || {};
    const u = validateUnits(o.units != null ? o.units : "SI");
    const wallThickness = Number(o.wall_thickness);
    const serviceType = o.service_type != null ? String(o.service_type) : "wet_h2s_sour";

    if (!Number.isFinite(wallThickness) || wallThickness <= 0) {
      throw new Error("wall_thickness must be positive.");
    }
    if (!Object.prototype.hasOwnProperty.call(SERVICE_SPECS, serviceType)) {
      throw new Error("Unknown service_type '" + serviceType + "'.");
    }

    const spec = SERVICE_SPECS[serviceType];
    const tMm = toMm(wallThickness, u);
    const tIn = toIn(wallThickness, u);

    const ucs56Hold = ucs56HoldHours(tIn);
    const reqHoldHr = serviceType === "general_cs_p1" ? ucs56Hold : Math.max(1.0, ucs56Hold);

    const tempC = o.soak_temp != null ? toC(Number(o.soak_temp), u) : spec.default_temp_c;
    const actualHold = o.hold_hours != null ? Number(o.hold_hours) : reqHoldHr;
    if (!Number.isFinite(actualHold) || actualHold <= 0) {
      throw new Error("hold_hours must be positive.");
    }

    let verdict = "PASS";
    const findings = [];

    if (tempC < spec.min_temp_c - 1e-6) {
      verdict = "FAIL";
      if (serviceType === "amine") {
        findings.push(
          "CRITICAL (API RP 945-2022 Para. 5.2.3.1): Soak temperature " +
            tempC.toFixed(1) + " C (" + cToF(tempC).toFixed(1) +
            " F) is below 593 C (1,100 F) and is INEFFECTIVE for amine stress-corrosion cracking mitigation."
        );
      } else if (serviceType === "wet_h2s_sour" || serviceType === "clad_cs_316l") {
        findings.push(
          "CRITICAL (NACE SP0472-2020 Para. 2.3.5.1.2): Soak temperature " +
            tempC.toFixed(1) + " C (" + cToF(tempC).toFixed(1) +
            " F) is below the 620 C (1,150 F) sour-service minimum."
        );
      } else {
        findings.push(
          "CRITICAL (ASME VIII Div. 1 Table UCS-56-1): Soak temperature " +
            tempC.toFixed(1) + " C (" + cToF(tempC).toFixed(1) +
            " F) is below the 595 C (1,100 F) P-No. 1 code minimum."
        );
      }
    }

    if (tempC > spec.max_temp_c + 1e-6) {
      if (verdict === "PASS") verdict = "WARN";
      if (serviceType === "clad_cs_316l") {
        findings.push(
          "Cladding upper window caution: " + tempC.toFixed(1) + " C (" + cToF(tempC).toFixed(1) +
            " F) exceeds 640 C (1,184 F) controlled clad limit; risk of accelerated 316L carbide sensitization and sigma-phase embrittlement."
        );
      } else {
        findings.push(
          "Upper soak temperature caution: " + tempC.toFixed(1) + " C (" + cToF(tempC).toFixed(1) +
            " F) exceeds " + spec.max_temp_c.toFixed(0) + " C (" + cToF(spec.max_temp_c).toFixed(0) +
            " F) target ceiling; verify tensile/impact margins and lower-critical Ac1."
        );
      }
    }

    if (actualHold < reqHoldHr - 1e-6) {
      verdict = "FAIL";
      findings.push(
        "CRITICAL: Specified hold time " + actualHold.toFixed(2) +
          " hr is below governing minimum " + reqHoldHr.toFixed(2) +
          " hr (" + (actualHold * 60.0).toFixed(0) + " min vs " + (reqHoldHr * 60.0).toFixed(0) + " min)."
      );
    }

    const weldHbw = o.weld_hardness_hbw != null ? Number(o.weld_hardness_hbw) : null;
    if (weldHbw !== null) {
      if (!Number.isFinite(weldHbw) || weldHbw <= 0) {
        throw new Error("weld_hardness_hbw must be positive.");
      }
      if (spec.weld_hbw_max !== null && weldHbw > spec.weld_hbw_max + 1e-6) {
        verdict = "FAIL";
        findings.push(
          "CRITICAL (NACE SP0472-2020 Para. 2.2.1): Weld deposit hardness " +
            weldHbw.toFixed(0) + " HBW exceeds 200 HBW sour-service limit."
        );
      } else {
        findings.push("Weld deposit hardness " + weldHbw.toFixed(0) + " HBW satisfies limit.");
      }
    }

    const hazHv10 = o.haz_hardness_hv10 != null ? Number(o.haz_hardness_hv10) : null;
    if (hazHv10 !== null) {
      if (!Number.isFinite(hazHv10) || hazHv10 <= 0) {
        throw new Error("haz_hardness_hv10 must be positive.");
      }
      if (spec.haz_hv10_max !== null && hazHv10 > spec.haz_hv10_max + 1e-6) {
        verdict = "FAIL";
        findings.push(
          "CRITICAL (NACE SP0472-2020 Para. 2.3.5.3.5): HAZ hardness " +
            hazHv10.toFixed(0) + " HV10 exceeds 248 HV10 sour-service limit."
        );
      } else {
        findings.push("HAZ hardness " + hazHv10.toFixed(0) + " HV10 satisfies limit.");
      }
    }

    let cladQaGates = {};
    if (serviceType === "clad_cs_316l") {
      const ferriteNumber = o.ferrite_number != null ? Number(o.ferrite_number) : null;
      const pmiVerified = o.pmi_verified !== undefined ? Boolean(o.pmi_verified) : true;
      const copperSulfatePass = o.copper_sulfate_pass !== undefined ? Boolean(o.copper_sulfate_pass) : true;
      const picklingPlanned =
        o.pickling_passivation_planned !== undefined ? Boolean(o.pickling_passivation_planned) : true;

      let fnOk = true;
      if (ferriteNumber !== null) {
        if (!Number.isFinite(ferriteNumber) || ferriteNumber < 0) {
          throw new Error("ferrite_number cannot be negative.");
        }
        fnOk = ferriteNumber >= 3.0 && ferriteNumber <= 10.0;
        if (!fnOk) {
          verdict = "FAIL";
          findings.push(
            "CRITICAL (WRC-1992 / API RP 582): 316L Ferrite Number FN " +
              ferriteNumber.toFixed(1) +
              " is outside 3 to 10 (FN < 3 risks hot cracking; FN > 10 accelerates sigma-phase embrittlement during PWHT)."
          );
        }
      }
      if (!pmiVerified) {
        verdict = "FAIL";
        findings.push(
          "CRITICAL (API RP 578 / API RP 582): 100% PMI verification of 309LMo/316L overlay is mandatory before PWHT."
        );
      }
      if (!copperSulfatePass) {
        verdict = "FAIL";
        findings.push(
          "CRITICAL (ASTM A380): Copper Sulfate free-iron contamination check must pass prior to PWHT and startup."
        );
      }
      if (!picklingPlanned) {
        if (verdict === "PASS") verdict = "WARN";
        findings.push(
          "Post-PWHT action required (ASTM A380): schedule mechanical heat-tint removal plus chemical pickling and passivation to restore the passive chromium oxide film."
        );
      }

      cladQaGates = {
        ceramic_fiber_barrier_mm: 5.0,
        ferrite_number_range: [3.0, 10.0],
        ferrite_number_input: ferriteNumber,
        ferrite_number_ok: fnOk,
        pmi_verified: pmiVerified,
        copper_sulfate_pass: copperSulfatePass,
        pickling_passivation_planned: picklingPlanned,
      };
      findings.push(
        "316L cladding thermal shield: place a 5 mm ceramic fiber barrier between FCP heating pads and the internal 316L overlay to prevent radiant hotspots."
      );
      findings.push(
        "316L post-PWHT QA gates: complete 100% VT + PT, FN 3 to 10, 100% PMI, Copper Sulfate free-iron test, and ASTM A380 pickling and passivation."
      );
    }

    findings.push(
      "Delayed final NDE (ASME PCC-2-2022 Art. 210-5.2): perform final volumetric/surface NDE 24 hr to 72 hr after completion of PWHT where hydrogen-delayed cracking risk exists."
    );

    return {
      module: "pwht_parameters",
      code_hierarchy: {
        tier_1_service: "NACE SP0472-2020, NACE SP0296-2016, API RP 945-2022, API RP 934-H-2022, API RP 582, API 571-2020",
        tier_2_geometry: "AWS D10.10-2021, WRC Bulletin 452",
        tier_3_framework: "NBIC Part 3 (NB-23), ASME VIII Div. 1 Table UCS-56-1, ASME PCC-2-2022, API 510, API 570",
      },
      governing_tier: spec.tier,
      service_type: serviceType,
      service_label: spec.label,
      units: u,
      wall_thickness_mm: roundN(tMm, 2),
      wall_thickness_in: roundN(tIn, 3),
      soak_temp_c: roundN(tempC, 1),
      soak_temp_f: roundN(cToF(tempC), 1),
      allowed_temp_min_c: spec.min_temp_c,
      allowed_temp_max_c: spec.max_temp_c,
      allowed_temp_min_f: roundN(cToF(spec.min_temp_c), 1),
      allowed_temp_max_f: roundN(cToF(spec.max_temp_c), 1),
      required_hold_hr: roundN(reqHoldHr, 2),
      required_hold_min: roundN(reqHoldHr * 60.0, 0),
      specified_hold_hr: roundN(actualHold, 2),
      ucs56_reference_hold_hr: roundN(ucs56Hold, 2),
      weld_hbw_limit: spec.weld_hbw_max,
      haz_hv10_limit: spec.haz_hv10_max,
      clad_qa_gates: cladQaGates,
      verdict: verdict,
      findings: findings,
      notes: [spec.note],
    };
  }

  /**
   * Module 2: AWS D10.10-2021 / WRC 452 / NBIC Part 3 (NB-23 Sec. 2.5.2.c)
   * Local PWHT band geometry, mandatory axial gradient check, insulation & TCs.
   */
  function computeLocalPwhtBands(opts) {
    const o = opts || {};
    const u = validateUnits(o.units != null ? o.units : "SI");
    const radius = Number(o.radius);
    const wallThickness = Number(o.wall_thickness);
    const weldWidth = o.weld_width != null ? Number(o.weld_width) : 25.4;
    const hiFactor = o.hi_factor != null ? Number(o.hi_factor) : 5.0;
    const soakTemp = o.soak_temp != null ? Number(o.soak_temp) : 620.0;
    const zoneType = o.zone_type != null ? String(o.zone_type) : "circumferential_band";

    if (!Number.isFinite(radius) || radius <= 0 || !Number.isFinite(wallThickness) || wallThickness <= 0) {
      throw new Error("radius and wall_thickness must be positive.");
    }
    if (!Number.isFinite(weldWidth) || weldWidth < 0) {
      throw new Error("weld_width cannot be negative.");
    }
    if (hiFactor !== 3 && hiFactor !== 5) {
      throw new Error("hi_factor must be 3 or 5.");
    }
    if (zoneType !== "circumferential_band" && zoneType !== "local_patch") {
      throw new Error("zone_type must be 'circumferential_band' or 'local_patch'.");
    }

    const rMm = toMm(radius, u);
    const tMm = toMm(wallThickness, u);
    const wMm = toMm(weldWidth, u);
    const soakC = toC(soakTemp, u);
    const sbEdgeC = o.sb_edge_temp != null ? toC(Number(o.sb_edge_temp), u) : soakC;
    const hbEdgeC = o.hb_edge_temp != null ? toC(Number(o.hb_edge_temp), u) : 0.5 * sbEdgeC;

    const sqrtRtMm = Math.sqrt(rMm * tMm);
    const sbSideMm = Math.min(tMm, SB_HALF_CAP_MM);
    const sbMm = wMm + 2.0 * sbSideMm;
    const hbMm = sbMm + hiFactor * sqrtRtMm;
    const gcbWrcMm = hbMm + 4.0 * sqrtRtMm;
    const awsGcbSideMm = Math.max(3.0 * tMm, u === "USC" ? 76.2 : 75.0);
    const gcbAwsMm = hbMm + 2.0 * awsGcbSideMm;
    const gcbGovMm = Math.max(gcbWrcMm, gcbAwsMm);

    const beta18Mm = 1.8 * sqrtRtMm;
    const beta25Mm = 2.5 * sqrtRtMm;

    const hbEdgeMinReqC = 0.5 * sbEdgeC;
    const gradientApplies = soakC > NBIC_GRADIENT_THRESHOLD_C - 1e-6;
    const gradientOk = gradientApplies ? hbEdgeC >= hbEdgeMinReqC - 1e-6 : true;

    let insulMm, insulIn, insulRule;
    if (soakC > INSULATION_SWITCH_C + 1e-6) {
      insulMm = 50.0;
      insulIn = 2.0;
      insulRule = "Above 649 C (1,200 F): 50 mm (2.0 in.) minimum insulation thickness (AWS D10.10-2021 Sec. 9.2)";
    } else {
      insulMm = 25.0;
      insulIn = 1.0;
      insulRule = "Up to 649 C (1,200 F): 25 mm (1.0 in.) minimum insulation thickness (AWS D10.10-2021 Sec. 9.2)";
    }

    const odMm = 2.0 * (rMm + tMm);
    const circMm = Math.PI * odMm;
    let minSbTcs, minHbTcs, clockPositions;
    if (zoneType === "local_patch") {
      minSbTcs = 4;
      minHbTcs = 2;
      clockPositions = "4 SB quadrant edges (12, 3, 6, 9 o'clock) + 2 HB axial edges";
    } else {
      const bySpacing = Math.ceil(circMm / 900.0);
      minSbTcs = Math.max(4, bySpacing % 2 === 0 ? bySpacing : bySpacing + 1);
      minHbTcs = minSbTcs >= 8 ? 4 : 2;
      clockPositions = minSbTcs + " SB TCs around circumference (min 12, 3, 6, 9 o'clock) + " + minHbTcs + " HB edge TCs";
    }

    const verdict = gradientOk ? "PASS" : "FAIL";
    const notes = [];
    if (!gradientOk) {
      notes.push(
        "CRITICAL (NB-23 Sec. 2.5.2.c.4 / AWS D10.10-2021 Sec. 6.4): HB edge temperature " +
          hbEdgeC.toFixed(1) + " C (" + cToF(hbEdgeC).toFixed(1) +
          " F) is below 0.5 x SB edge = " + hbEdgeMinReqC.toFixed(1) + " C (" + cToF(hbEdgeMinReqC).toFixed(1) +
          " F); axial thermal bending stress exceeds allowable."
      );
    } else {
      notes.push(
        "Mandatory PWHT axial gradient satisfied (NB-23 Sec. 2.5.2.c.4 / AWS D10.10-2021 Sec. 6.4): maintain HB edge >= 0.5 x SB edge = " +
          hbEdgeMinReqC.toFixed(1) + " C (" + cToF(hbEdgeMinReqC).toFixed(1) + " F) above 427 C (800 F)."
      );
    }
    notes.push(
      "GCB insulation (AWS D10.10-2021 Sec. 6.3 / Sec. 9.2): R-value = 2 to 4 F*ft^2*hr/BTU [0.35 to 0.70 C*m^2/W]; " +
        insulRule + "."
    );
    notes.push(
      "Attenuation & restraint screen: check rigid nozzles, clips, or stiffeners within 2.5 x sqrt(Rt) = " +
        beta25Mm.toFixed(1) + " mm (" + (beta25Mm / MM_PER_IN).toFixed(2) + " in.) of the heated edge."
    );

    return {
      module: "local_pwht_bands",
      clause: "AWS D10.10-2021 Sec. 6.3, Sec. 6.4, Sec. 9.2, WRC 452, NBIC Part 3 (NB-23 Sec. 2.5.2.c.4)",
      units: u,
      zone_type: zoneType,
      radius_mm: roundN(rMm, 2),
      radius_in: roundN(rMm / MM_PER_IN, 3),
      wall_thickness_mm: roundN(tMm, 2),
      wall_thickness_in: roundN(tMm / MM_PER_IN, 3),
      weld_width_mm: roundN(wMm, 2),
      weld_width_in: roundN(wMm / MM_PER_IN, 3),
      hi_factor: Math.round(hiFactor),
      sqrt_rt_mm: roundN(sqrtRtMm, 2),
      sqrt_rt_in: roundN(sqrtRtMm / MM_PER_IN, 3),
      sb_side_mm: roundN(sbSideMm, 2),
      soak_band_mm: roundN(sbMm, 2),
      soak_band_in: roundN(sbMm / MM_PER_IN, 3),
      heated_band_mm: roundN(hbMm, 2),
      heated_band_in: roundN(hbMm / MM_PER_IN, 3),
      gcb_wrc_mm: roundN(gcbWrcMm, 2),
      gcb_aws_mm: roundN(gcbAwsMm, 2),
      gradient_control_band_mm: roundN(gcbGovMm, 2),
      gradient_control_band_in: roundN(gcbGovMm / MM_PER_IN, 3),
      beta_18_mm: roundN(beta18Mm, 2),
      beta_25_mm: roundN(beta25Mm, 2),
      beta_25_in: roundN(beta25Mm / MM_PER_IN, 3),
      soak_temp_c: roundN(soakC, 1),
      sb_edge_temp_c: roundN(sbEdgeC, 1),
      hb_edge_temp_c: roundN(hbEdgeC, 1),
      hb_edge_min_required_c: roundN(hbEdgeMinReqC, 1),
      hb_edge_min_required_f: roundN(cToF(hbEdgeMinReqC), 1),
      axial_gradient_required: true,
      axial_gradient_ok: gradientOk,
      insulation_r_value_si: GCB_R_VALUE_SI,
      insulation_r_value_usc: GCB_R_VALUE_USC,
      insulation_thickness_mm: insulMm,
      insulation_thickness_in: insulIn,
      min_sb_tcs: minSbTcs,
      min_hb_tcs: minHbTcs,
      total_min_tcs: minSbTcs + minHbTcs,
      clock_positions: clockPositions,
      verdict: verdict,
      notes: notes,
    };
  }

  /**
   * Module 3: Heating & cooling rates (ASME VIII Div. 1 UCS-56(d) vs. Field Practice
   * 50 to 60 C/hr for 316L-clad CTE mismatch), ID/OD & zone gradient checks, and
   * controlled cooling cutoff down to 425 C (800 F) and 150 C (300 F).
   */
  function computePwhtThermalCycle(opts) {
    const o = opts || {};
    const u = validateUnits(o.units != null ? o.units : "SI");
    const wallThickness = Number(o.wall_thickness);
    const serviceType = o.service_type != null ? String(o.service_type) : "wet_h2s_sour";

    if (!Number.isFinite(wallThickness) || wallThickness <= 0) {
      throw new Error("wall_thickness must be positive.");
    }
    if (!Object.prototype.hasOwnProperty.call(SERVICE_SPECS, serviceType)) {
      throw new Error("Unknown service_type '" + serviceType + "'.");
    }

    const spec = SERVICE_SPECS[serviceType];
    const tMm = toMm(wallThickness, u);
    const tIn = toIn(wallThickness, u);

    const soakC = o.soak_temp != null ? toC(Number(o.soak_temp), u) : spec.default_temp_c;
    const ambC = o.ambient_temp != null ? toC(Number(o.ambient_temp), u) : 20.0;
    if (soakC <= CONTROLLED_CUTOFF_UCS56_C) {
      throw new Error("soak_temp must exceed 425 C (800 F) controlled PWHT threshold.");
    }
    if (soakC <= ambC) {
      throw new Error("soak_temp must exceed ambient_temp.");
    }

    const ucs56Hold = ucs56HoldHours(tIn);
    const reqHold = serviceType === "general_cs_p1" ? ucs56Hold : Math.max(1.0, ucs56Hold);
    const soakHr = o.hold_hours != null ? Number(o.hold_hours) : reqHold;
    if (!Number.isFinite(soakHr) || soakHr <= 0) {
      throw new Error("hold_hours must be positive.");
    }

    const ucs56MaxCHr = Math.max(55.0, Math.min(222.0, 222.0 / tIn));
    const ucs56MaxFHr = Math.max(100.0, Math.min(400.0, 400.0 / tIn));

    const isClad = serviceType === "clad_cs_316l";
    let maxHeatC, maxCoolC, defaultHeatC, defaultCoolC, rateBasis;
    if (isClad) {
      maxHeatC = Math.min(CLAD_FIELD_RAMP_MAX_C_HR, ucs56MaxCHr);
      maxCoolC = Math.min(CLAD_FIELD_RAMP_MAX_C_HR, ucs56MaxCHr);
      defaultHeatC = Math.min(CLAD_FIELD_RAMP_DEFAULT_C_HR, maxHeatC);
      defaultCoolC = Math.min(CLAD_FIELD_RAMP_DEFAULT_C_HR, maxCoolC);
      rateBasis =
        "Field Practice (Clad CTE Mismatch Control): 50 to 60 C/hr (90 to 108 F/hr) alongside API RP 934-H-2022 Para. 8.2";
    } else {
      maxHeatC = Math.min(BARE_FIELD_HEAT_C_HR, ucs56MaxCHr);
      maxCoolC = Math.min(BARE_FIELD_COOL_C_HR, ucs56MaxCHr);
      defaultHeatC = maxHeatC;
      defaultCoolC = maxCoolC;
      rateBasis =
        "ASME VIII Div. 1 UCS-56(d) cap = " + ucs56MaxCHr.toFixed(1) + " C/hr (" + ucs56MaxFHr.toFixed(1) +
        " F/hr); conservative field rate " + BARE_FIELD_HEAT_C_HR.toFixed(0) + "/" + BARE_FIELD_COOL_C_HR.toFixed(0) + " C/hr";
    }

    const hRateC = o.heating_rate != null
      ? (u === "SI" ? Number(o.heating_rate) : Number(o.heating_rate) / 1.8)
      : defaultHeatC;
    const cRateC = o.cooling_rate != null
      ? (u === "SI" ? Number(o.cooling_rate) : Number(o.cooling_rate) / 1.8)
      : defaultCoolC;

    if (!Number.isFinite(hRateC) || hRateC <= 0 || !Number.isFinite(cRateC) || cRateC <= 0) {
      throw new Error("heating_rate and cooling_rate must be positive.");
    }

    const ctrlHeatHr = Math.max(0.0, soakC - CONTROLLED_CUTOFF_UCS56_C) / hRateC;
    const fullHeatHr = (soakC - ambC) / hRateC;
    const ctrlCool425Hr = Math.max(0.0, soakC - CONTROLLED_CUTOFF_UCS56_C) / cRateC;
    const ctrlCool150Hr = Math.max(0.0, soakC - FIELD_COOL_CUTOFF_C) / cRateC;
    const totalTo150Hr = fullHeatHr + soakHr + ctrlCool150Hr;

    let verdict = "PASS";
    const warnings = [];

    if (hRateC > ucs56MaxCHr + 1e-6) {
      verdict = "FAIL";
      warnings.push(
        "CRITICAL (ASME VIII Div. 1 UCS-56(d)): Heating rate " +
          hRateC.toFixed(1) + " C/hr (" + (hRateC * 1.8).toFixed(1) +
          " F/hr) exceeds code ceiling " + ucs56MaxCHr.toFixed(1) + " C/hr (" + ucs56MaxFHr.toFixed(1) + " F/hr)."
      );
    } else if (hRateC > maxHeatC + 1e-6) {
      if (verdict === "PASS") verdict = "WARN";
      warnings.push(
        "Heating rate " + hRateC.toFixed(1) + " C/hr exceeds " +
          (isClad ? "Field Practice (Clad CTE Mismatch Control) 50 to 60 C/hr limit" : "conservative 150 C/hr field rate") + "."
      );
    }

    if (cRateC > ucs56MaxCHr + 1e-6) {
      verdict = "FAIL";
      warnings.push(
        "CRITICAL (ASME VIII Div. 1 UCS-56(d)): Cooling rate " +
          cRateC.toFixed(1) + " C/hr (" + (cRateC * 1.8).toFixed(1) +
          " F/hr) exceeds code ceiling " + ucs56MaxCHr.toFixed(1) + " C/hr (" + ucs56MaxFHr.toFixed(1) + " F/hr)."
      );
    } else if (cRateC > maxCoolC + 1e-6) {
      if (verdict === "PASS") verdict = "WARN";
      warnings.push(
        "Cooling rate " + cRateC.toFixed(1) + " C/hr exceeds " +
          (isClad ? "Field Practice (Clad CTE Mismatch Control) 50 to 60 C/hr limit" : "conservative 100 C/hr field rate") + "."
      );
    }

    const idOdDeltaC = o.id_od_delta_temp != null
      ? (u === "SI" ? Number(o.id_od_delta_temp) : Number(o.id_od_delta_temp) / 1.8)
      : null;
    const zoneVarC = o.zone_variation_temp != null
      ? (u === "SI" ? Number(o.zone_variation_temp) : Number(o.zone_variation_temp) / 1.8)
      : null;

    if (idOdDeltaC !== null) {
      if (!Number.isFinite(idOdDeltaC) || idOdDeltaC < 0) {
        throw new Error("id_od_delta_temp cannot be negative.");
      }
      if (idOdDeltaC > 10.0 + 1e-6) {
        verdict = isClad ? "FAIL" : (verdict === "PASS" ? "WARN" : verdict);
        warnings.push(
          "ID/OD differential " + idOdDeltaC.toFixed(1) + " C (" + (idOdDeltaC * 1.8).toFixed(1) +
            " F) exceeds 10 C (18 F) through-wall limit."
        );
      }
    }

    if (zoneVarC !== null) {
      if (!Number.isFinite(zoneVarC) || zoneVarC < 0) {
        throw new Error("zone_variation_temp cannot be negative.");
      }
      if (zoneVarC >= 15.0 - 1e-6) {
        verdict = isClad ? "FAIL" : (verdict === "PASS" ? "WARN" : verdict);
        warnings.push(
          "Zone-to-zone variation " + zoneVarC.toFixed(1) + " C (" + (zoneVarC * 1.8).toFixed(1) +
            " F) violates < 15 C (27 F) soak-band uniformity."
        );
      }
    }

    if (isClad) {
      warnings.push(
        "Field Practice (Clad CTE Mismatch Control) alongside API RP 934-H-2022 Para. 8.2: maintain 50 to 60 C/hr (90 to 108 F/hr) ramp rate, ID/OD <= 10 C (18 F), zone variation < 15 C (27 F), and controlled cooling down to 150 C (300 F)."
      );
    } else {
      warnings.push(
        "Controlled cooling cutoff: enforce controlled rate above 425 C (800 F) per ASME VIII Div. 1 UCS-56(d), and continue controlled cool-down to 150 C (300 F) in field practice before removing insulation."
      );
    }

    warnings.push(
      "Post-PWHT delayed NDE (ASME PCC-2-2022 Art. 210-5.2): perform final NDE 24 hr to 72 hr after completion of PWHT."
    );

    return {
      module: "pwht_thermal_cycle",
      clause: "ASME VIII Div. 1 UCS-56(d), API RP 934-H-2022 Para. 8.2, ASME PCC-2-2022 Art. 210-5.2",
      rate_basis: rateBasis,
      units: u,
      service_type: serviceType,
      wall_thickness_mm: roundN(tMm, 2),
      wall_thickness_in: roundN(tIn, 3),
      soak_temp_c: roundN(soakC, 1),
      soak_temp_f: roundN(cToF(soakC), 1),
      ucs56_max_rate_c_hr: roundN(ucs56MaxCHr, 1),
      ucs56_max_rate_f_hr: roundN(ucs56MaxFHr, 1),
      field_heat_limit_c_hr: roundN(maxHeatC, 1),
      field_cool_limit_c_hr: roundN(maxCoolC, 1),
      clad_field_ramp_range_c_hr: isClad ? [CLAD_FIELD_RAMP_MIN_C_HR, CLAD_FIELD_RAMP_MAX_C_HR] : null,
      heating_rate_c_hr: roundN(hRateC, 1),
      heating_rate_f_hr: roundN(hRateC * 1.8, 1),
      cooling_rate_c_hr: roundN(cRateC, 1),
      cooling_rate_f_hr: roundN(cRateC * 1.8, 1),
      controlled_cutoff_ucs56_c: CONTROLLED_CUTOFF_UCS56_C,
      controlled_cutoff_field_c: FIELD_COOL_CUTOFF_C,
      controlled_heat_above_425_hr: roundN(ctrlHeatHr, 2),
      full_heat_from_ambient_hr: roundN(fullHeatHr, 2),
      soak_hr: roundN(soakHr, 2),
      controlled_cool_to_425_hr: roundN(ctrlCool425Hr, 2),
      controlled_cool_to_150_hr: roundN(ctrlCool150Hr, 2),
      total_cycle_to_150_hr: roundN(totalTo150Hr, 2),
      id_od_limit_c: 10.0,
      zone_variation_limit_c: 15.0,
      verdict: verdict,
      warnings: warnings,
    };
  }

  return {
    MM_PER_IN: MM_PER_IN,
    SB_HALF_CAP_MM: SB_HALF_CAP_MM,
    CONTROLLED_CUTOFF_UCS56_C: CONTROLLED_CUTOFF_UCS56_C,
    NBIC_GRADIENT_THRESHOLD_C: NBIC_GRADIENT_THRESHOLD_C,
    FIELD_COOL_CUTOFF_C: FIELD_COOL_CUTOFF_C,
    INSULATION_SWITCH_C: INSULATION_SWITCH_C,
    GCB_R_VALUE_SI: GCB_R_VALUE_SI,
    GCB_R_VALUE_USC: GCB_R_VALUE_USC,
    CLAD_FIELD_RAMP_MIN_C_HR: CLAD_FIELD_RAMP_MIN_C_HR,
    CLAD_FIELD_RAMP_MAX_C_HR: CLAD_FIELD_RAMP_MAX_C_HR,
    CLAD_FIELD_RAMP_DEFAULT_C_HR: CLAD_FIELD_RAMP_DEFAULT_C_HR,
    BARE_FIELD_HEAT_C_HR: BARE_FIELD_HEAT_C_HR,
    BARE_FIELD_COOL_C_HR: BARE_FIELD_COOL_C_HR,
    SERVICE_SPECS: SERVICE_SPECS,
    cToF: cToF,
    c_to_f: cToF,
    fToC: fToC,
    f_to_c: fToC,
    computePwhtParameters: computePwhtParameters,
    compute_pwht_parameters: computePwhtParameters,
    computeLocalPwhtBands: computeLocalPwhtBands,
    compute_local_pwht_bands: computeLocalPwhtBands,
    computePwhtThermalCycle: computePwhtThermalCycle,
    compute_pwht_thermal_cycle: computePwhtThermalCycle,
  };
}));
