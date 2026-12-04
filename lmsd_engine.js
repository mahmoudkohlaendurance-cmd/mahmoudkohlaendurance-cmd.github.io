/**
 * API 579-1/ASME FFS-1 (2021) Nozzle Discontinuity Spacing (L_msd) & Figure 4.13 Decision Flowchart Engine.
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
    evaluateLmsdFlowchart: evaluateLmsdFlowchart,
    evaluate_lmsd_flowchart: evaluateLmsdFlowchart,
  };
}));
