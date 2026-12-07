/**
 * API 579-1/ASME FFS-1 (2021) General Discontinuity Spacing (L_msd) & Nozzle Figure 4.13 Flowchart Engine.
 *
 * Exact 1-to-1 JavaScript port of lmsd_flowchart.py.
 * Usable in both Browser (window.LmsdEngine) and Node.js (module.exports).
 *
 * EDUCATIONAL TOOL. Does not replace a qualified FFS engineer, an authorized
 * API 510/570 inspector, or API 579-1/ASME FFS-1.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LmsdEngine = factory();
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const IN_TO_MM = 25.4;

  const COMPONENT_SPECS = {
    cylinder: {
      label: "Cylindrical Shell",
      d_basis: "D_eff = D (corroded inside shell diameter: D_i + 2*(LOSS + FCA) or entered corroded D)",
      clauses: "Part 5 Nomenclature D; Para. 5.4.2.2 Eq. (5.3) & Eq. (5.10); Fig. 4.7; Fig. 5.5",
    },
    cone: {
      label: "Conical Shell",
      d_basis: "D_eff = D / cos(alpha) (inside cone diameter at flaw/discontinuity divided by cos(alpha))",
      clauses: "Part 5 Nomenclature D & alpha; Annex 2C Para. 2C.3.3.5; Para. 5.4.2.2 Eq. (5.10)",
    },
    sphere: {
      label: "Spherical Shell / Hemispherical Head",
      d_basis: "D_eff = D (= 2 * R, corroded inside spherical diameter)",
      clauses: "Part 5 Nomenclature D; Para. 5.4.2.2 Eq. (5.10); Fig. 4.7 Note 3; Fig. 5.5 Note 2",
    },
    formed_head: {
      label: "Ellipsoidal / Torispherical Head",
      d_basis: "D_eff = D (inside diameter at straight flange/seam, or center-section 2*L_crown / K_c*D_c)",
      clauses: "Part 5 Nomenclature D; Annex 2C Para. 2C.2.6 / 2C.3.3.3; Para. 5.3.2(d)",
    },
    piping: {
      label: "Piping (Elbow, Tee, Reducer, Flange)",
      d_basis: "D_eff = D (corroded inside pipe diameter)",
      clauses: "Part 5 Nomenclature D; Para. 5.4.2.2 Eq. (5.10); Para. 4.4.3.3(a)(3); Para. 5.4.2.3(b)",
    },
  };

  const DISCONTINUITY_SPECS = {
    head_to_shell: {
      label: "Head-to-Shell Seam",
      within_action:
        "Flaw is within L_msd of the head-to-shell seam. Check Fig. 4.7 / Fig. 5.5 spacing and " +
        "Para. 5.3.2(d): if inside the knuckle region of an elliptical head (outside 0.8*D) or " +
        "torispherical/toriconical head, standard Part 5 Level 1/2 LTA equations do not apply; " +
        "perform Annex 2C or Part 5 Level 3 FEA.",
      clauses: "Para. 5.3.2(d), Fig. 4.7, Fig. 5.5, Annex 2C Para. 2C.3.3.3 / 2C.3.3.4",
    },
    cone_to_cylinder: {
      label: "Cone-to-Cylinder Junction",
      within_action:
        "Flaw is within L_msd of the cone-to-cylinder junction. Apply Para. 4.3.3.4(b) & Para. 4.4.3.3(a)(2)(i) " +
        "Figure 4.14 thickness-averaging zones (Lv = 0.78*sqrt(Rs*ts) or 0.78*sqrt(Rs*tco) at small end; " +
        "Lv = 1.0*sqrt(RL*tco) or 1.0*sqrt(RL*tL) at large end), clamp CTP averaging to min[L, Lv], " +
        "and check junction reinforcement per Annex 2C Para. 2C.3.5 or Level 3 FEA.",
      clauses: "Para. 4.3.3.4(b), Fig. 4.14, Para. 4.4.3.3(a)(2)(i), Annex 2C Para. 2C.3.5",
    },
    stiffening_ring: {
      label: "Stiffening Ring",
      within_action:
        "Flaw is within L_msd of a stiffening or insulation support ring. Verify whether the ring acts " +
        "as a structural discontinuity per Fig. 4.18 Note 1, apply Para. 4.3.3.4(f) & Para. 4.4.3.3(a)(2)(v) " +
        "Figure 4.18 clamped CTP zone Lv = min[L, Lv], and check external pressure/buckling capacity.",
      clauses: "Para. 4.3.3.4(f), Fig. 4.18, Para. 4.4.3.3(a)(2)(v), Fig. 5.5 Note 2",
    },
    support: {
      label: "Saddle / Skirt / Leg Support",
      within_action:
        "Flaw is within L_msd of a saddle, skirt, or leg support (Fig. 4.7 Note 3 / Fig. 5.5 Note 2). " +
        "Local support bending, shear, and reaction loads interact with the metal loss; evaluate " +
        "supplemental loads per Part 4 Para. 4.4.4.4 / Part 5 Level 3 FEA or local load analysis.",
      clauses: "Fig. 4.7 Note 3, Fig. 5.5 Note 2, Para. 4.4.4.4, Part 5 Level 3 FEA",
    },
    flange_tubesheet: {
      label: "Flange / Tubesheet",
      within_action:
        "Flaw is within L_msd of a flange, flat head, or integral tubesheet. Apply Para. 4.3.3.4(c)-(e) & " +
        "Para. 4.4.3.3(a)(2)(ii)-(iv): Fig. 4.15 Flange (Lvh, Lvf), Fig. 4.16 Flat Head (Lv = 1.0*sqrt(R*tv)), " +
        "or Fig. 4.17 Tubesheet (Lv = 2.5*sqrt(R*tv)), with clamped CTP averaging min[L, Lv].",
      clauses: "Para. 4.3.3.4(c)-(e), Figs. 4.15-4.17, Para. 4.4.3.3(a)(2)(ii)-(iv)",
    },
    piping_fitting: {
      label: "Pipe Elbow / Tee / Reducer",
      within_action:
        "Flaw is within L_msd of a pipe elbow, tee, reducer, or branch connection. Per Para. 4.4.4.4 & " +
        "Para. 5.4.2.3(b), account for altered flexibility/SIF in piping stress analysis (Para. 4.4.3.3(a)(3)), " +
        "Annex 2C Para. 2C.5.7 for branch tees, or Part 5 Level 3 FEA.",
      clauses: "Para. 4.4.3.3(a)(3), Para. 4.4.4.4, Para. 5.4.2.3(b), Annex 2C Para. 2C.5.7",
    },
    nozzle: {
      label: "Nozzle / Opening",
      within_action:
        "Flaw is within L_msd of a nozzle or branch connection. Proceed to Mode B (Nozzle L_msd & Figure 4.13 " +
        "2-Gate Decision Flowchart) to check whether the flaw sits inside the Figure 4.13 reinforcement box " +
        "(Annex 2C Para. 2C.3.4 / 2C.5.7) or outside it (Para. 4.4.3.3(a)(2) clamped CTP min[L, Lv]).",
      clauses: "Para. 4.3.3.4(a), Fig. 4.13, Para. 4.4.3.3(a)(1)-(2), Annex 2C Para. 2C.3.4 / 2C.5.7",
    },
  };

  function round4(val) {
    if (!Number.isFinite(val)) return val;
    return Math.round(val * 10000) / 10000;
  }

  function validatePositive(name, val) {
    if (!Number.isFinite(val) || val <= 0.0) {
      throw new Error(name + " must be > 0 (got " + val + ")");
    }
  }

  function validateNonNegative(name, val) {
    if (!Number.isFinite(val) || val < 0.0) {
      throw new Error(name + " must be >= 0 (got " + val + ")");
    }
  }

  function unitLabels(unitSystem) {
    const us = String(unitSystem || "SI").toUpperCase().trim();
    if (us === "SI") return { system: "SI", len: "mm" };
    if (us === "USC") return { system: "USC", len: "in." };
    throw new Error("unit_system must be 'SI' or 'USC' (got " + unitSystem + ")");
  }

  /**
   * Evaluate API 579-1 (2021) General L_msd spacing across all vessel/piping components & discontinuities.
   */
  function evaluateGeneralLmsd(opts) {
    const o = opts || {};
    const ul = unitLabels(o.unit_system != null ? o.unit_system : "SI");
    const comp = String(o.component_type != null ? o.component_type : "cylinder").toLowerCase().trim();
    if (!Object.prototype.hasOwnProperty.call(COMPONENT_SPECS, comp)) {
      throw new Error("Invalid component_type: " + o.component_type);
    }
    const disc = String(o.discontinuity_type != null ? o.discontinuity_type : "head_to_shell").toLowerCase().trim();
    if (!Object.prototype.hasOwnProperty.call(DISCONTINUITY_SPECS, disc)) {
      throw new Error("Invalid discontinuity_type: " + o.discontinuity_type);
    }

    const dInside = Number(o.d_inside);
    const tNom = Number(o.t_nom);
    const loss = o.loss != null ? Number(o.loss) : 0.0;
    const fca = o.fca != null ? Number(o.fca) : 0.0;
    const sDist = Number(o.s_distance);
    const alphaDeg = o.alpha_deg != null ? Number(o.alpha_deg) : 0.0;

    validatePositive("d_inside", dInside);
    validatePositive("t_nom", tNom);
    validateNonNegative("loss", loss);
    validateNonNegative("fca", fca);
    const tC = tNom - loss - fca;
    validatePositive("t_c (t_nom - loss - fca)", tC);
    validateNonNegative("s_distance", sDist);

    let dEff;
    let alphaOut;
    if (comp === "cone") {
      if (!Number.isFinite(alphaDeg) || alphaDeg < 0.0 || alphaDeg >= 90.0) {
        throw new Error("alpha_deg must be in [0, 90) degrees for conical shell (got " + alphaDeg + ")");
      }
      dEff = dInside / Math.cos((alphaDeg * Math.PI) / 180.0);
      alphaOut = alphaDeg;
    } else {
      dEff = dInside;
      alphaOut = 0.0;
    }

    const lMsd = 1.8 * Math.sqrt(dEff * tC);
    const sOverLmsd = sDist / lMsd;
    const isRemote = sDist >= lMsd;

    const compSpec = COMPONENT_SPECS[comp];
    const discSpec = DISCONTINUITY_SPECS[disc];
    const uLen = ul.len;

    let verdictCode, verdictTitle, action, clauses;
    if (isRemote) {
      verdictCode = "REMOTE_STANDARD_PART4_PART5";
      verdictTitle = "Remote from Discontinuity (s >= L_msd): Standard Part 4 / Part 5 Level 1 or Level 2";
      action =
        "Remote from " + discSpec.label + ": s (" + sDist.toFixed(2) + " " + uLen +
        ") >= L_msd (" + lMsd.toFixed(2) + " " + uLen + ") (s / L_msd = " + sOverLmsd.toFixed(2) +
        "x). Structural discontinuity interaction is negligible; proceed with standard API 579-1 Part 4 " +
        "(General Metal Loss) or Part 5 (LTA) Level 1 or Level 2 assessment.";
      clauses = "API 579-1 (2021) Para. 5.4.2.2 Eq. (5.3) & Eq. (5.10); " + compSpec.clauses;
    } else {
      verdictCode = "WITHIN_DISCONTINUITY_ZONE";
      verdictTitle = "Within Discontinuity Zone (s < L_msd): " + discSpec.label + " Action Required";
      action =
        "Within Discontinuity Zone: s (" + sDist.toFixed(2) + " " + uLen +
        ") < L_msd (" + lMsd.toFixed(2) + " " + uLen + ") (s / L_msd = " + sOverLmsd.toFixed(2) +
        "x). " + discSpec.within_action;
      clauses = "API 579-1 (2021) Para. 5.4.2.2 Eq. (5.3) & Eq. (5.10); " + discSpec.clauses;
    }

    return {
      unit_system: ul.system,
      length_unit: uLen,
      component_type: comp,
      component_label: compSpec.label,
      discontinuity_type: disc,
      discontinuity_label: discSpec.label,
      d_inside: round4(dInside),
      alpha_deg: round4(alphaOut),
      d_eff: round4(dEff),
      t_nom: round4(tNom),
      loss: round4(loss),
      fca: round4(fca),
      t_c: round4(tC),
      s_distance: round4(sDist),
      l_msd: round4(lMsd),
      s_over_lmsd: round4(sOverLmsd),
      is_remote: isRemote,
      verdict_code: verdictCode,
      verdict_title: verdictTitle,
      d_basis_note: compSpec.d_basis,
      governing_clauses: clauses,
      recommended_action: action,
      switch_to_nozzle_mode: !isRemote && disc === "nozzle",
    };
  }

  /**
   * Evaluate the API 579-1 (2021) L_msd & Figure 4.13 2-Gate Decision Flowchart.
   */
  function evaluateLmsdFlowchart(opts) {
    const o = opts || {};
    const ul = unitLabels(o.unit_system != null ? o.unit_system : "SI");

    const dShell = Number(o.d_shell);
    const tNom = Number(o.t_nom);
    const loss = o.loss != null ? Number(o.loss) : 0.0;
    const fca = o.fca != null ? Number(o.fca) : 0.0;
    const nozzleOd = Number(o.nozzle_od);
    let nozzleId = o.nozzle_id != null ? Number(o.nozzle_id) : null;
    let tN = o.t_n != null ? Number(o.t_n) : null;
    const tE = o.t_e != null ? Number(o.t_e) : 0.0;
    const sDist = Number(o.s_distance);
    const mode = String(o.zone_mode != null ? o.zone_mode : "auto").toLowerCase().trim();
    const flawDistCl = o.flaw_distance_from_cl != null ? Number(o.flaw_distance_from_cl) : null;
    const flawVertOff = o.flaw_vertical_offset != null ? Number(o.flaw_vertical_offset) : null;
    const flawInsideShell = Boolean(o.flaw_inside_shell);
    const lPart4 = o.l_part4 != null ? Number(o.l_part4) : null;

    validatePositive("d_shell", dShell);
    validatePositive("t_nom", tNom);
    validateNonNegative("loss", loss);
    validateNonNegative("fca", fca);
    const tC = tNom - loss - fca;
    validatePositive("t_c (t_nom - loss - fca)", tC);
    validatePositive("nozzle_od", nozzleOd);
    validateNonNegative("t_e", tE);
    validateNonNegative("s_distance", sDist);

    if (nozzleId === null && tN === null) {
      throw new Error("Provide at least one of nozzle_id (d_i) or t_n");
    }
    if (nozzleId === null) {
      validatePositive("t_n", tN);
      nozzleId = nozzleOd - 2.0 * tN;
    } else if (tN === null) {
      validatePositive("nozzle_id", nozzleId);
      tN = (nozzleOd - nozzleId) / 2.0;
    }

    validatePositive("nozzle_id", nozzleId);
    validatePositive("t_n", tN);
    if (nozzleId + 2.0 * tN > nozzleOd * 1.0001) {
      throw new Error("nozzle_id + 2 * t_n cannot exceed nozzle_od");
    }

    if (lPart4 !== null) {
      validatePositive("l_part4", lPart4);
    }

    if (mode !== "auto" && mode !== "inside" && mode !== "outside") {
      throw new Error("zone_mode must be 'auto', 'inside', or 'outside' (got " + o.zone_mode + ")");
    }

    const lMsd = 1.8 * Math.sqrt(dShell * tC);
    const lV = Math.max(nozzleId, 0.5 * nozzleId + tN + tC);
    const dR = 2.0 * lV;
    const lNo = Math.min(2.5 * tC, 2.5 * tN + tE);
    const lNi = Math.min(2.5 * tC, 2.5 * tN);
    const shellBoxExt = Math.max(0.0, lV - 0.5 * nozzleOd);

    const lAvgH = lPart4 !== null ? Math.min(lPart4, lV) : null;
    const lVno = lPart4 !== null ? Math.min(lPart4, lNo) : null;
    const lVni = lPart4 !== null ? Math.min(lPart4, lNi) : null;

    const gate1Remote = sDist >= lMsd;
    let gate2InBox;
    if (gate1Remote) {
      gate2InBox = false;
    } else if (mode === "inside") {
      gate2InBox = true;
    } else if (mode === "outside") {
      gate2InBox = false;
    } else {
      let inRadial;
      if (flawDistCl !== null) {
        validateNonNegative("flaw_distance_from_cl", flawDistCl);
        inRadial = flawDistCl <= lV;
      } else {
        inRadial = sDist <= shellBoxExt;
      }
      if (flawVertOff !== null) {
        validateNonNegative("flaw_vertical_offset", flawVertOff);
        const vLim = flawInsideShell ? lNi : lNo;
        gate2InBox = inRadial && flawVertOff <= vLim;
      } else {
        gate2InBox = inRadial;
      }
    }

    const repadReminder =
      "CRITICAL CHECK: Both Para. 4.4.3.3(a)(1) and Para. 4.4.3.3(a)(2) depend strictly on the " +
      "Figure 4.13 L_v / L_no / L_ni geometric box, regardless of whether the metal loss sits " +
      "under a physical reinforcing pad or not.";

    const uLen = ul.len;
    const boxEdgeNote =
      "Box-edge datum: shell_box_ext is measured from the nozzle OD while L_v uses the corroded bore " +
      "(shell_box_ext = " + shellBoxExt.toFixed(2) + " " + uLen +
      ", L_v = " + lV.toFixed(2) + " " + uLen + ", nozzle_id = " + nozzleId.toFixed(2) + " " + uLen + ").";
    let code, title, clauses, ctpNote, summary, req2c;
    if (gate1Remote) {
      code = "OUTCOME_A_REMOTE_PART4";
      title = "Remote Shell Metal Loss (Part 4 Level 1 or Level 2)";
      clauses = "API 579-1 (2021) Para. 5.4.2.2 Eq. (5.3), Eq. (5.10); Part 4 Level 1 or Level 2";
      ctpNote =
        "Standard Part 4 averaging length L applies" +
        (lPart4 !== null ? " (L = " + lPart4.toFixed(2) + " " + uLen + ")" : "") +
        "; no nozzle structural interaction.";
      summary =
        "Gate 1 PASS (Remote): s (" + sDist.toFixed(2) + " " + uLen + ") >= L_msd (" + lMsd.toFixed(2) + " " + uLen +
        "). Evaluate as remote shell metal loss under standard Part 4 Level 1 or Level 2.";
      req2c = false;
    } else if (gate2InBox) {
      code = "OUTCOME_B_ANNEX_2C";
      title = "Inside Fig. 4.13 Box: Annex 2C & Weld Load Path Required";
      clauses =
        "API 579-1 (2021) Para. 4.3.3.4(a), Figure 4.13, Para. 4.4.3.3(a)(1), " +
        "Annex 2C Para. 2C.3.4 / Para. 2C.5.7, Figure 2C.6 / Figure 2C.7";
      ctpNote =
        "Do not rely on Part 4 thickness averaging alone. Evaluate average thickness inside " +
        "Figure 4.13 and run Annex 2C area replacement + Para. 2C.3.4.3 weld load-path check.";
      summary =
        "Gate 1 < L_msd (" + sDist.toFixed(2) + " < " + lMsd.toFixed(2) + " " + uLen +
        ") AND Gate 2 INSIDE Figure 4.13 box (L_v = " + lV.toFixed(2) + " " + uLen +
        ", L_no = " + lNo.toFixed(2) + " " + uLen + ", L_ni = " + lNi.toFixed(2) + " " + uLen +
        "). Run Annex 2C area replacement and weld load-path check.";
      req2c = true;
    } else {
      code = "OUTCOME_C_CLAMPED_CTP";
      title = "Outside Fig. 4.13 Box (< L_msd): Clamped CTP Averaging min[L, L_v]";
      clauses = "API 579-1 (2021) Para. 5.4.2.2 Eq. (5.10), Para. 4.3.3.4(a), Figure 4.13, Para. 4.4.3.3(a)(2)";
      const avgStr = lAvgH !== null
        ? "min[L, L_v] = " + lAvgH.toFixed(2) + " " + uLen
        : "min[L, L_v] (L_v = " + lV.toFixed(2) + " " + uLen + ")";
      ctpNote =
        "Construct Critical Thickness Profiles (CTPs) with averaging length = " + avgStr +
        ". Center L at t_mm, or position t_mm entirely inside L when t_mm is within L/2 of the zone edge " +
        "per Para. 4.4.3.3(a)(2), compute t_am, and apply Part 4 Level 1 or Level 2 acceptance.";
      summary =
        "Gate 1 < L_msd (" + sDist.toFixed(2) + " < " + lMsd.toFixed(2) + " " + uLen +
        ") AND Gate 2 OUTSIDE Figure 4.13 box. Apply Para. 4.4.3.3(a)(2) clamped CTP averaging using " + avgStr + ".";
      req2c = false;
    }

    ctpNote = ctpNote + " " + boxEdgeNote;

    return {
      unit_system: ul.system,
      length_unit: uLen,
      d_shell: round4(dShell),
      t_nom: round4(tNom),
      loss: round4(loss),
      fca: round4(fca),
      t_c: round4(tC),
      nozzle_od: round4(nozzleOd),
      nozzle_id: round4(nozzleId),
      t_n: round4(tN),
      t_e: round4(tE),
      s_distance: round4(sDist),
      l_msd: round4(lMsd),
      l_v: round4(lV),
      d_r: round4(dR),
      l_no: round4(lNo),
      l_ni: round4(lNi),
      shell_box_ext: round4(shellBoxExt),
      box_edge_note: boxEdgeNote,
      l_part4: lPart4 !== null ? round4(lPart4) : null,
      l_avg_horizontal: lAvgH !== null ? round4(lAvgH) : null,
      l_vno: lVno !== null ? round4(lVno) : null,
      l_vni: lVni !== null ? round4(lVni) : null,
      gate_1_remote: gate1Remote,
      gate_2_in_box: gate2InBox,
      evaluation_mode: mode,
      outcome_code: code,
      outcome_title: title,
      governing_clauses: clauses,
      ctp_averaging_note: ctpNote,
      repad_reminder: repadReminder,
      action_summary: summary,
      requires_annex_2c: req2c,
    };
  }

  return {
    IN_TO_MM: IN_TO_MM,
    COMPONENT_SPECS: COMPONENT_SPECS,
    DISCONTINUITY_SPECS: DISCONTINUITY_SPECS,
    evaluateGeneralLmsd: evaluateGeneralLmsd,
    evaluate_general_lmsd: evaluateGeneralLmsd,
    evaluateLmsdFlowchart: evaluateLmsdFlowchart,
    evaluate_lmsd_flowchart: evaluateLmsdFlowchart,
  };
}));
