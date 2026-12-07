/**
 * API 579-1/ASME FFS-1 (2021) Nozzle L_msd & Annex 2C Area Replacement Engine.
 *
 * Exact 1-to-1 JavaScript port of api579_nozzle_area.py.
 * Usable in both Browser (window.NozzleEngine) and Node.js (module.exports).
 *
 * EDUCATIONAL TOOL. Does not replace a qualified FFS engineer, an authorized
 * API 510/570 inspector, or the current edition of API 579-1/ASME FFS-1.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.NozzleEngine = factory();
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const IN_TO_MM = 25.4;
  const PSI_PER_MPA = 145.03773773;
  const MPA_PER_KSI = 6.89475729;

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
    const us = String(unitSystem || "SI").toUpperCase();
    if (us === "SI") {
      return { system: "SI", len: "mm", area: "mm^2", stress: "MPa" };
    }
    if (us === "USC") {
      return { system: "USC", len: "in.", area: "in.^2", stress: "ksi" };
    }
    throw new Error("unit_system must be 'SI' or 'USC' (got " + unitSystem + ")");
  }

  /**
   * Module 1: Classify near-nozzle metal loss per API 579-1 Para. 5.4.2.2, 4.3.3.4, and 4.4.3.3.
   */
  function classifyNozzleProximity(opts) {
    const o = opts || {};
    const unitSystem = o.unit_system != null ? o.unit_system : "SI";
    const ul = unitLabels(unitSystem);

    const dShell = Number(o.d_shell);
    const tNom = Number(o.t_nom);
    const loss = o.loss != null ? Number(o.loss) : 0.0;
    const fca = o.fca != null ? Number(o.fca) : 0.0;
    const nozzleOd = Number(o.nozzle_od);
    let nozzleId = o.nozzle_id != null ? Number(o.nozzle_id) : null;
    let tN = o.t_n != null ? Number(o.t_n) : null;
    const tE = o.t_e != null ? Number(o.t_e) : 0.0;
    const dWeld = Number(o.d_weld);
    const inZoneOpt = o.in_reinforcement_zone !== undefined ? o.in_reinforcement_zone : null;
    const flawDistCl = o.flaw_distance_from_cl != null ? Number(o.flaw_distance_from_cl) : null;
    const flawVertOff = o.flaw_vertical_offset_nozzle != null ? Number(o.flaw_vertical_offset_nozzle) : null;
    const flawInsideShell = Boolean(o.flaw_inside_shell);

    validatePositive("d_shell", dShell);
    validatePositive("t_nom", tNom);
    validateNonNegative("loss", loss);
    validateNonNegative("fca", fca);
    const tC = tNom - loss - fca;
    validatePositive("t_c (t_nom - loss - fca)", tC);
    validatePositive("nozzle_od", nozzleOd);
    validateNonNegative("t_e", tE);
    validateNonNegative("d_weld", dWeld);

    if (nozzleId === null && tN === null) {
      throw new Error("Provide at least one of nozzle_id or t_n");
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

    const lMsd = 1.8 * Math.sqrt(dShell * tC);
    const lV = Math.max(nozzleId, 0.5 * nozzleId + tN + tC);
    const dR = 2.0 * lV;
    const lNo = Math.min(2.5 * tC, 2.5 * tN + tE);
    const lNi = Math.min(2.5 * tC, 2.5 * tN);

    const isRemote = dWeld >= lMsd;
    let inBox;
    if (isRemote) {
      inBox = false;
    } else if (inZoneOpt !== null) {
      inBox = Boolean(inZoneOpt);
    } else {
      let inShellSpan;
      if (flawDistCl !== null) {
        validateNonNegative("flaw_distance_from_cl", flawDistCl);
        inShellSpan = flawDistCl <= lV;
      } else {
        const shellExt = Math.max(0.0, lV - 0.5 * nozzleOd);
        inShellSpan = dWeld <= shellExt;
      }
      if (flawVertOff !== null) {
        validateNonNegative("flaw_vertical_offset_nozzle", flawVertOff);
        const vLim = flawInsideShell ? lNi : lNo;
        inBox = inShellSpan && flawVertOff <= vLim;
      } else {
        inBox = inShellSpan;
      }
    }

    const repadReminder =
      "CRITICAL CHECK: Both Para. 4.4.3.3(a)(1) and Para. 4.4.3.3(a)(2) depend strictly on the " +
      "Figure 4.13 L_v / L_no / L_ni geometric box, regardless of whether the metal loss sits " +
      "under a physical reinforcing pad or not.";

    let path;
    let clauses;
    let ctpNote;
    let summary;

    if (isRemote) {
      path = "REMOTE_PART_4";
      clauses = "API 579-1 (2021) Para. 5.4.2.2 Eq. (5.10); Part 4 Level 1 or Level 2";
      ctpNote = "Standard Part 4 averaging length L per Eq. (4.7); no nozzle interaction.";
      summary =
        "d_weld (" + dWeld.toFixed(2) + " " + ul.len + ") >= L_msd (" + lMsd.toFixed(2) + " " + ul.len + "). " +
        "Treat as remote shell metal loss under standard Part 4 Level 1 or Level 2.";
    } else if (inBox) {
      path = "PARA_4_4_3_3_A_1_ANNEX_2C";
      clauses =
        "API 579-1 (2021) Para. 4.3.3.4(a), Figure 4.13, Para. 4.4.3.3(a)(1), " +
        "Annex 2C Para. 2C.3.4 / Para. 2C.5.7, Figure 2C.6";
      ctpNote =
        "Do not rely on Part 4 CTP averaging alone. Evaluate average thickness inside the " +
        "Figure 4.13 reinforcement zone via Annex 2C area replacement and weld load-path check.";
      summary =
        "d_weld (" + dWeld.toFixed(2) + " " + ul.len + ") < L_msd (" + lMsd.toFixed(2) + " " + ul.len +
        ") AND flaw lies inside L_v / L_no / L_ni reinforcement box (L_v = " + lV.toFixed(2) + " " + ul.len +
        "). Run Annex 2C area replacement plus Figure 2C.6 weld load-path check.";
    } else {
      path = "PARA_4_4_3_3_A_2_CTP_AVERAGING";
      clauses = "API 579-1 (2021) Para. 5.4.2.2, Para. 4.3.3.4, Para. 4.4.3.3(a)(2)";
      ctpNote =
        "Construct Critical Thickness Profiles (CTPs) with averaging length = min[L, L_v] " +
        "(L_v = " + lV.toFixed(2) + " " + ul.len + "), position t_mm per Para. 4.4.3.3(a)(2), compute t_am, " +
        "and apply Part 4 Level 1 or Level 2 acceptance.";
      summary =
        "d_weld (" + dWeld.toFixed(2) + " " + ul.len + ") < L_msd (" + lMsd.toFixed(2) + " " + ul.len +
        ") AND flaw lies outside the reinforcement box. Apply Para. 4.4.3.3(a)(2) CTP averaging clamped to min[L, L_v].";
    }

    return {
      unit_system: ul.system,
      length_unit: ul.len,
      d_shell: round4(dShell),
      t_nom: round4(tNom),
      loss: round4(loss),
      fca: round4(fca),
      t_c: round4(tC),
      nozzle_od: round4(nozzleOd),
      nozzle_id: round4(nozzleId),
      t_n: round4(tN),
      t_e: round4(tE),
      d_weld: round4(dWeld),
      l_msd: round4(lMsd),
      l_v: round4(lV),
      d_r: round4(dR),
      l_no: round4(lNo),
      l_ni: round4(lNi),
      is_remote: isRemote,
      in_reinforcement_zone: inBox,
      governing_path: path,
      governing_clauses: clauses,
      ctp_averaging_note: ctpNote,
      repad_reminder: repadReminder,
      action_summary: summary,
    };
  }

  /**
   * Evaluate nozzle weld strength paths per API 579-1 (2021) Para. 2C.3.4.3(b) & (c).
   */
  function evaluateNozzleWeldStrength(opts) {
    const o = opts || {};
    const nt = String(o.nozzle_type || "set_in").toLowerCase().trim();
    if (nt !== "set_in" && nt !== "set_on") {
      throw new Error("nozzle_type must be 'set_in' or 'set_on' (got " + o.nozzle_type + ")");
    }
    const hasPad = Boolean(o.has_pad);
    const aR = Number(o.a_r);
    const a1 = Number(o.a1);
    const a2 = Number(o.a2);
    const a3 = Number(o.a3);
    const a41 = Number(o.a41);
    const a42 = Number(o.a42);
    const a43 = Number(o.a43);
    const a5 = Number(o.a5);
    const t = Number(o.t);
    const tR = Number(o.t_r);
    const tN = Number(o.t_n);
    const tE = Number(o.t_e);
    const dC = Number(o.d_c);
    const dP = Number(o.d_p);

    const dOEff = o.d_o != null ? Number(o.d_o) : dC + 2.0 * tN;
    const dMEff = o.d_m != null ? Number(o.d_m) : dC + tN;
    const wN = o.w_n != null ? Number(o.w_n) : 0.0;
    const wP = o.w_p != null ? Number(o.w_p) : 0.0;
    const wH = o.w_h != null ? Number(o.w_h) : 0.0;
    const wNgEff = o.w_ng != null ? Number(o.w_ng) : (nt === "set_in" ? t : tN);
    const wPgEff = o.w_pg != null ? Number(o.w_pg) : (hasPad ? tE : 0.0);

    const fFactor = o.f_factor != null ? Number(o.f_factor) : 1.0;
    const e1 = o.e_1 != null ? Number(o.e_1) : 1.0;
    const fR1 = o.f_r1 != null ? Number(o.f_r1) : 1.0;
    const sV = o.s_v != null ? Number(o.s_v) : 138.0;
    const sN = o.s_n != null ? Number(o.s_n) : 138.0;
    const sPEff = o.s_p != null ? Number(o.s_p) : sV;

    const sWpEff = o.s_wp != null ? Number(o.s_wp) : Math.min(sV, sPEff);
    const sWnEff = o.s_wn != null ? Number(o.s_wn) : (hasPad ? Math.min(sV, sN, sPEff) : Math.min(sV, sN));
    const sWpgEff = o.s_wpg != null ? Number(o.s_wpg) : (hasPad ? Math.min(sV, sN, sPEff) : Math.min(sV, sN));
    const sWngEff = o.s_wng != null ? Number(o.s_wng) : Math.min(sV, sN);
    const sWhEff = o.s_wh != null ? Number(o.s_wh) : Math.min(sV, sN);

    const halfPi = Math.PI / 2.0;

    let wReq, w11Req, w22Req, w33Req;
    let w11C, w22C, w33C, wC;
    let passOverall, passW11, passW22, passW33, allOk, clauses;

    if (nt === "set_in") {
      wReq = (aR - a1 + 2.0 * tN * fR1 * (e1 * t - fFactor * tR)) * sV;
      w11Req = (a2 + a41 + a42 + a5) * sV;
      w22Req = (a2 + a3 + a41 + a43 + 2.0 * tN * t * fR1) * sV;
      w33Req = (a2 + a3 + a5 + a41 + a42 + a43 + 2.0 * tN * t * fR1) * sV;

      if (hasPad) {
        w11C =
          halfPi * dP * wP * (0.49 * sWpEff) +
          halfPi * dMEff * tN * (0.70 * sN);
        w22C =
          halfPi * dOEff * wN * (0.49 * sWnEff) +
          halfPi * dOEff * wPgEff * (0.74 * sWpgEff) +
          halfPi * dOEff * wNgEff * (0.74 * sWngEff) +
          halfPi * dOEff * wH * (0.49 * sWhEff);
        w33C =
          halfPi * dP * wP * (0.49 * sWpEff) +
          halfPi * dOEff * wNgEff * (0.74 * sWngEff) +
          halfPi * dOEff * wH * (0.49 * sWhEff);
        wC = Math.min(w11C, w22C, w33C);
        passW33 = w33C >= Math.min(w33Req, wReq);
        clauses = "API 579-1 (2021) Para. 2C.3.4.3(b), Fig. 2C.6, Eqs. (2C.111)-(2C.118), (2C.123)-(2C.126)";
      } else {
        w11C =
          halfPi * dOEff * wN * (0.49 * sWnEff) +
          halfPi * dMEff * tN * (0.70 * sN);
        w22C =
          halfPi * dOEff * wN * (0.49 * sWnEff) +
          halfPi * dOEff * wNgEff * (0.74 * sWngEff) +
          halfPi * dOEff * wH * (0.49 * sWhEff);
        w33C = 0.0;
        wC = Math.min(w11C, w22C);
        passW33 = true;
        clauses = "API 579-1 (2021) Para. 2C.3.4.3(b), Fig. 2C.6, Eqs. (2C.111)-(2C.114), (2C.119)-(2C.125)";
      }

      passOverall = wC >= wReq;
      passW11 = w11C >= Math.min(w11Req, wReq);
      passW22 = w22C >= Math.min(w22Req, wReq);
      allOk = passOverall && passW11 && passW22 && passW33;
    } else {
      wReq = (aR - a1) * sV;
      w11Req = (a2 + a5 + a41 + a42) * sV;
      w22Req = (a2 + a41) * sV;
      w33Req = 0.0;
      w33C = 0.0;
      passW33 = true;

      if (hasPad) {
        w11C =
          halfPi * dP * wP * (0.49 * sWpEff) +
          halfPi * dMEff * wNgEff * (0.60 * sWngEff);
        w22C =
          halfPi * dOEff * wN * (0.49 * sWnEff) +
          halfPi * dMEff * wNgEff * (0.60 * sWngEff);
        wC = Math.min(w11C, w22C);
        passW22 = w22C >= Math.min(w22Req, wReq);
        clauses = "API 579-1 (2021) Para. 2C.3.4.3(c), Fig. 2C.7, Eqs. (2C.127)-(2C.132), (2C.136)-(2C.138)";
      } else {
        w11C =
          halfPi * dOEff * wN * (0.49 * sWnEff) +
          halfPi * dMEff * wNgEff * (0.60 * sWngEff);
        w22C = 0.0;
        wC = w11C;
        passW22 = true;
        clauses = "API 579-1 (2021) Para. 2C.3.4.3(c), Fig. 2C.7, Eqs. (2C.127)-(2C.129), (2C.133)-(2C.137)";
      }

      passOverall = wC >= wReq;
      passW11 = w11C >= Math.min(w11Req, wReq);
      allOk = passOverall && passW11 && passW22;
    }

    return {
      nozzle_type: nt,
      has_pad: hasPad,
      w_req: round4(wReq),
      w11_req: round4(w11Req),
      w22_req: round4(w22Req),
      w33_req: round4(w33Req),
      w11_comp: round4(w11C),
      w22_comp: round4(w22C),
      w33_comp: round4(w33C),
      w_comp: round4(wC),
      pass_overall: passOverall,
      pass_w11: passW11,
      pass_w22: passW22,
      pass_w33: passW33,
      verdict: allOk ? "PASS" : "FAIL",
      governing_clauses: clauses,
    };
  }

  function checkCylindricalOpeningLimit(dShell, dC, unitSystem) {
    const threshold = unitSystem === "SI" ? 1524.0 : 60.0;
    const capSmall = unitSystem === "SI" ? 508.0 : 20.0;
    const capLarge = unitSystem === "SI" ? 1016.0 : 40.0;
    const unitLbl = unitSystem === "SI" ? "mm" : "in.";

    const dMax = dShell <= threshold
      ? Math.min(dShell / 2.0, capSmall)
      : Math.min(dShell / 3.0, capLarge);

    const ok = dC <= dMax;
    const note =
      "Para. 2C.3.4.2(a)(2) opening limit: d_c = " + dC.toFixed(2) + " " + unitLbl +
      (ok ? " <= " : " > ") +
      "max allowed " + dMax.toFixed(2) + " " + unitLbl +
      (ok ? "" : " (Recommend VIII-2 Part 4.5 or DBA Part 5)");
    return { dMax, ok, note };
  }

  /**
   * Module 2A: Evaluate vessel nozzle area replacement & weld load paths per API 579-1 Para. 2C.3.4.
   */
  function evaluateVesselNozzleArea(opts) {
    const o = opts || {};
    const unitSystem = o.unit_system != null ? o.unit_system : "SI";
    const ul = unitLabels(unitSystem);

    const dC = Number(o.d_c);
    const t = Number(o.t);
    const tR = Number(o.t_r);
    const tN = Number(o.t_n);
    const tRn = Number(o.t_rn);
    const dShell = o.d_shell != null ? Number(o.d_shell) : null;
    const st = String(o.shell_type || "cylindrical").toLowerCase().trim();
    const tIEff = o.t_i != null ? Number(o.t_i) : tN;
    const h = o.h != null ? Number(o.h) : 0.0;
    const tE = o.t_e != null ? Number(o.t_e) : 0.0;
    const dP = o.d_p != null ? Number(o.d_p) : 0.0;
    const wN = o.w_n != null ? Number(o.w_n) : 0.0;
    const wP = o.w_p != null ? Number(o.w_p) : 0.0;
    const wH = o.w_h != null ? Number(o.w_h) : 0.0;
    const fFactor = o.f_factor != null ? Number(o.f_factor) : 1.0;
    const e1 = o.e_1 != null ? Number(o.e_1) : 1.0;
    const jR = o.j_r != null ? Number(o.j_r) : 1.0;
    const sV = o.s_v != null ? Number(o.s_v) : 138.0;
    const sN = o.s_n != null ? Number(o.s_n) : 138.0;
    const sP = o.s_p != null ? Number(o.s_p) : 138.0;
    const nt = String(o.nozzle_type || "set_in").toLowerCase().trim();
    const includeWeldStrength = o.include_weld_strength !== undefined ? Boolean(o.include_weld_strength) : true;

    validatePositive("d_c", dC);
    validatePositive("t", t);
    validatePositive("t_r", tR);
    validatePositive("t_n", tN);
    validateNonNegative("t_rn", tRn);
    validateNonNegative("t_i", tIEff);
    validateNonNegative("h", h);
    validateNonNegative("t_e", tE);
    validateNonNegative("d_p", dP);
    validateNonNegative("w_n", wN);
    validateNonNegative("w_p", wP);
    validateNonNegative("w_h", wH);
    validatePositive("f_factor", fFactor);
    validatePositive("e_1", e1);
    validatePositive("j_r", jR);
    validatePositive("s_v", sV);
    validatePositive("s_n", sN);
    validatePositive("s_p", sP);

    if (nt !== "set_in" && nt !== "set_on") {
      throw new Error("nozzle_type must be 'set_in' or 'set_on' (got " + o.nozzle_type + ")");
    }
    if (st !== "cylindrical" && st !== "spherical") {
      throw new Error("shell_type must be 'cylindrical' or 'spherical' (got " + o.shell_type + ")");
    }

    let openingLimitMax = null;
    let openingLimitOk = null;
    let openingLimitNote = null;
    if (dShell !== null) {
      validatePositive("d_shell", dShell);
      if (st === "cylindrical") {
        const lim = checkCylindricalOpeningLimit(dShell, dC, ul.system);
        openingLimitMax = lim.dMax;
        openingLimitOk = lim.ok;
        openingLimitNote = lim.note;
      } else {
        openingLimitOk = true;
        openingLimitNote = "Para. 2C.3.4.2(a)(3): Spherical shell / formed head has no size limit.";
      }
    }

    const hasPad = tE > 0.0 && dP > dC + 2.0 * tN;

    const fR1 = nt === "set_in" ? Math.min(sN / sV, 1.0) : 1.0;
    const fR2 = Math.min(sN / sV, 1.0);
    const fR3 = Math.min(Math.min(sN, sP) / sV, 1.0);
    const fR4 = Math.min(sP / sV, 1.0);

    const aReqBase = dC * tR * fFactor + 2.0 * tN * tR * fFactor * (1.0 - fR1);
    const aReq = jR * aReqBase;

    const bFactor = 2.0 * tN * (e1 * t - fFactor * tR) * (1.0 - fR1);
    const a1Raw = Math.max(
      dC * (e1 * t - fFactor * tR) - bFactor,
      2.0 * (t + tN) * (e1 * t - fFactor * tR) - bFactor
    );
    let shellDeficitWarning = null;
    if (a1Raw < 0.0) {
      shellDeficitWarning =
        "A1_raw < 0.0 (Eq. 2C.104 condition): corroded shell thickness is below F*t_r. " +
        "A1 contribution is clamped to 0.0; verify local shell thickness and MAWP.";
    }
    const a1 = Math.max(0.0, a1Raw);

    const a3 =
      h > 0.0 && tIEff > 0.0
        ? Math.min(
            5.0 * t * tIEff * fR2,
            5.0 * tIEff * tIEff * fR2,
            2.0 * h * tIEff * fR2
          )
        : 0.0;
    const a43 = wH * wH * fR2;

    let a2, a41, a42, a5, aAvail, clauses;
    if (!hasPad) {
      const a2Raw = Math.min(
        5.0 * (tN - tRn) * fR2 * t,
        5.0 * (tN - tRn) * fR2 * tN
      );
      a2 = Math.max(0.0, a2Raw);
      a41 = wN * wN * fR2;
      a42 = 0.0;
      a5 = 0.0;
      aAvail = a1 + a2 + a3 + a41 + a43;
      clauses = "API 579-1 (2021) Annex 2C Para. 2C.3.4.2(b)(1)-(2), Eqs. (2C.91)-(2C.98)";
    } else {
      const a2Raw = Math.min(
        5.0 * (tN - tRn) * fR2 * t,
        2.0 * (tN - tRn) * (2.5 * tN + tE) * fR2
      );
      a2 = Math.max(0.0, a2Raw);
      a41 = wN * wN * fR3;
      a42 = wP * wP * fR4;
      a5 = Math.max(0.0, (dP - dC - 2.0 * tN) * tE * fR4);
      aAvail = a1 + a2 + a3 + a41 + a42 + a43 + a5;
      clauses = "API 579-1 (2021) Annex 2C Para. 2C.3.4.2(b)(1),(3), Eqs. (2C.91)-(2C.95), (2C.99)-(2C.110)";
    }

    const rf = aReq > 0.0 ? aAvail / aReq : Infinity;
    const areaVerdict = aAvail >= aReq ? "PASS" : "FAIL";

    let weldRes = null;
    if (includeWeldStrength) {
      weldRes = evaluateNozzleWeldStrength({
        nozzle_type: nt,
        has_pad: hasPad,
        a_r: aReqBase,
        a1: a1,
        a2: a2,
        a3: a3,
        a41: a41,
        a42: a42,
        a43: a43,
        a5: a5,
        t: t,
        t_r: tR,
        t_n: tN,
        t_e: tE,
        d_c: dC,
        d_p: dP,
        d_o: o.d_o,
        d_m: o.d_m,
        w_n: wN,
        w_p: wP,
        w_h: wH,
        w_ng: o.w_ng,
        w_pg: o.w_pg,
        f_factor: fFactor,
        e_1: e1,
        f_r1: fR1,
        s_v: sV,
        s_n: sN,
        s_p: sP,
        s_wp: o.s_wp,
        s_wn: o.s_wn,
        s_wpg: o.s_wpg,
        s_wng: o.s_wng,
        s_wh: o.s_wh,
      });
      clauses = clauses + "; " + weldRes.governing_clauses;
    }

    let overallVerdict = areaVerdict;
    if (weldRes !== null && (hasPad || areaVerdict === "FAIL")) {
      if (areaVerdict === "PASS" && weldRes.verdict === "PASS") {
        overallVerdict = "PASS";
      } else if (hasPad) {
        overallVerdict = "FAIL";
      }
    }

    const weldNote = hasPad
      ? "MANDATORY WELD LOAD-PATH CHECK (Para. 2C.3.4.3 & Figure 2C.6 / Figure 2C.7): " +
        "Nozzles with a reinforcing pad require full weld strength verification across paths 1-1, 2-2, 3-3."
      : "WELD LOAD-PATH CHECK (Para. 2C.3.4.3 & Figure 2C.6 / Figure 2C.7): " +
        "Unpadded integrally reinforced nozzles are exempt per VIII-1 UW-15(b)(1) ONLY if welds are uncorroded; " +
        "weld path capacities are computed for corroded screening.";

    return {
      unit_system: ul.system,
      length_unit: ul.len,
      area_unit: ul.area,
      stress_unit: ul.stress,
      nozzle_type: nt,
      has_pad: hasPad,
      opening_limit_max: openingLimitMax !== null ? round4(openingLimitMax) : null,
      opening_limit_ok: openingLimitOk,
      opening_limit_note: openingLimitNote,
      f_r1: round4(fR1),
      f_r2: round4(fR2),
      f_r3: round4(fR3),
      f_r4: round4(fR4),
      b_factor: round4(bFactor),
      a_req_base: round4(aReqBase),
      a_req: round4(aReq),
      a1: round4(a1),
      a1_raw: round4(a1Raw),
      a2: round4(a2),
      a3: round4(a3),
      a41: round4(a41),
      a42: round4(a42),
      a43: round4(a43),
      a5: round4(a5),
      a_avail: round4(aAvail),
      reserve_factor: round4(rf),
      area_verdict: areaVerdict,
      weld_strength: weldRes,
      verdict: overallVerdict,
      shell_deficit_warning: shellDeficitWarning,
      weld_load_path_note: weldNote,
      governing_clauses: clauses,
    };
  }

  function ug27RequiredThickness(pressure, radius, allowableStress, shellType) {
    const denom = shellType === "cylindrical"
      ? allowableStress - 0.6 * pressure
      : 2.0 * allowableStress - 0.2 * pressure;
    if (denom <= 0.0) return Infinity;
    return (pressure * radius) / denom;
  }

  /**
   * Solve iterative Nozzle MAWP per API 579-1 (2021) Para. 2C.3.4.3(d).
   */
  function solveNozzleMawp(opts) {
    const o = opts || {};
    const unitSystem = o.unit_system != null ? o.unit_system : "SI";
    const ul = unitLabels(unitSystem);

    const dShell = Number(o.d_shell);
    const dC = Number(o.d_c);
    const t = Number(o.t);
    const tN = Number(o.t_n);
    const st = String(o.shell_type || "cylindrical").toLowerCase().trim();
    const sV = o.s_v != null ? Number(o.s_v) : 138.0;
    const sN = o.s_n != null ? Number(o.s_n) : 138.0;
    const sP = o.s_p != null ? Number(o.s_p) : 138.0;
    const requireWeldStrength = o.require_weld_strength !== undefined ? Boolean(o.require_weld_strength) : true;

    validatePositive("d_shell", dShell);
    validatePositive("d_c", dC);
    validatePositive("t", t);
    validatePositive("t_n", tN);
    validatePositive("s_v", sV);
    validatePositive("s_n", sN);

    if (st !== "cylindrical" && st !== "spherical") {
      throw new Error("shell_type must be 'cylindrical' or 'spherical' (got " + o.shell_type + ")");
    }

    const rShell = 0.5 * dShell;
    const rNoz = 0.5 * dC;

    function evalAtP(pVal, checkWeld) {
      const trP = Math.max(1e-9, ug27RequiredThickness(pVal, rShell, sV, st));
      const trnP = Math.max(1e-9, ug27RequiredThickness(pVal, rNoz, sN, "cylindrical"));
      const resP = evaluateVesselNozzleArea({
        d_c: dC,
        t: t,
        t_r: trP,
        t_n: tN,
        t_rn: trnP,
        d_shell: dShell,
        shell_type: st,
        t_i: o.t_i,
        h: o.h != null ? Number(o.h) : 0.0,
        t_e: o.t_e != null ? Number(o.t_e) : 0.0,
        d_p: o.d_p != null ? Number(o.d_p) : 0.0,
        d_o: o.d_o,
        d_m: o.d_m,
        w_n: o.w_n != null ? Number(o.w_n) : 0.0,
        w_p: o.w_p != null ? Number(o.w_p) : 0.0,
        w_h: o.w_h != null ? Number(o.w_h) : 0.0,
        w_ng: o.w_ng,
        w_pg: o.w_pg,
        f_factor: o.f_factor != null ? Number(o.f_factor) : 1.0,
        e_1: o.e_1 != null ? Number(o.e_1) : 1.0,
        j_r: o.j_r != null ? Number(o.j_r) : 1.0,
        s_v: sV,
        s_n: sN,
        s_p: sP,
        s_wp: o.s_wp,
        s_wn: o.s_wn,
        s_wpg: o.s_wpg,
        s_wng: o.s_wng,
        s_wh: o.s_wh,
        nozzle_type: o.nozzle_type || "set_in",
        include_weld_strength: true,
        unit_system: ul.system,
      });
      const okArea = resP.area_verdict === "PASS";
      const okWeld = (!checkWeld || resP.weld_strength === null) ? true : resP.weld_strength.verdict === "PASS";
      return { ok: okArea && okWeld, res: resP };
    }

    const pShellCap = st === "cylindrical"
      ? (sV * t) / (rShell + 0.6 * t)
      : (2.0 * sV * t) / (rShell + 0.2 * t);
    const pUpperHard = Math.min(
      st === "cylindrical" ? sV / 0.61 : (2.0 * sV) / 0.21,
      5.0 * pShellCap
    );

    function bisect(checkWeld) {
      let lo = 0.0;
      let hi = Math.min(Math.max(pShellCap, 1e-3), pUpperHard);
      for (let i = 0; i < 25; i++) {
        const probe = evalAtP(hi, checkWeld);
        if (!probe.ok || hi >= pUpperHard * 0.999) break;
        hi = Math.min(hi * 1.5, pUpperHard);
      }
      let iters = 0;
      for (let it = 1; it <= 60; it++) {
        iters = it;
        const mid = 0.5 * (lo + hi);
        const probe = evalAtP(mid, checkWeld);
        if (probe.ok) {
          lo = mid;
        } else {
          hi = mid;
        }
        if (hi - lo <= Math.max(1e-7, 1e-6 * Math.max(lo, 1.0))) {
          break;
        }
      }
      const fin = evalAtP(Math.max(lo, 1e-9), checkWeld);
      return { mawp: lo, iters: iters, res: fin.res };
    }

    const areaOnly = bisect(false);
    const gov = bisect(requireWeldStrength);

    const trFinal = ug27RequiredThickness(Math.max(gov.mawp, 1e-9), rShell, sV, st);
    const trnFinal = ug27RequiredThickness(Math.max(gov.mawp, 1e-9), rNoz, sN, "cylindrical");

    let criterion;
    if (gov.mawp <= 1e-7) {
      criterion = "ZERO_PRESSURE_FAIL";
    } else if (requireWeldStrength && gov.mawp < areaOnly.mawp * 0.999) {
      criterion = "WELD_LOAD_PATH";
    } else {
      criterion = "AREA_REPLACEMENT";
    }

    const weldVerdict = gov.res.weld_strength !== null ? gov.res.weld_strength.verdict : "N/A";

    return {
      unit_system: ul.system,
      length_unit: ul.len,
      stress_unit: ul.stress,
      shell_type: st,
      nozzle_type: gov.res.nozzle_type,
      has_pad: gov.res.has_pad,
      mawp_area_only: round4(areaOnly.mawp),
      mawp_nozzle: round4(gov.mawp),
      governing_criterion: criterion,
      t_r_at_mawp: round4(trFinal),
      t_rn_at_mawp: round4(trnFinal),
      area_reserve_factor: gov.res.reserve_factor,
      weld_verdict: weldVerdict,
      iterations: gov.iters,
      governing_clauses: "API 579-1 (2021) Annex 2C Para. 2C.3.4.2, Para. 2C.3.4.3(b)-(d), Para. 2C.3.3.1",
    };
  }

  /**
   * Module 2B: Evaluate piping branch connection area replacement per API 579-1 (2021) Para. 2C.5.7.
   */
  function evaluatePipingBranchArea(opts) {
    const o = opts || {};
    const unitSystem = o.unit_system != null ? o.unit_system : "SI";
    const ul = unitLabels(unitSystem);

    const d1 = Number(o.d_1);
    const tHCorr = Number(o.t_h_corr);
    const tHReq = Number(o.t_h_req);
    const tBCorr = Number(o.t_b_corr);
    const tBReq = Number(o.t_b_req);
    const dB = Number(o.d_b);
    const tRPad = o.t_r_pad != null ? Number(o.t_r_pad) : 0.0;
    const dP = o.d_p != null ? Number(o.d_p) : 0.0;
    const wN = o.w_n != null ? Number(o.w_n) : 0.0;
    const wP = o.w_p != null ? Number(o.w_p) : 0.0;
    const betaDeg = o.beta_deg != null ? Number(o.beta_deg) : 90.0;
    const sPipe = o.s_pipe != null ? Number(o.s_pipe) : 138.0;
    const sW = o.s_w != null ? Number(o.s_w) : 138.0;
    const sR = o.s_r != null ? Number(o.s_r) : 138.0;

    validatePositive("d_1", d1);
    validatePositive("t_h_corr (T_h)", tHCorr);
    validatePositive("t_h_req (t_h)", tHReq);
    validatePositive("t_b_corr (T_b)", tBCorr);
    validateNonNegative("t_b_req (t_b)", tBReq);
    validatePositive("d_b", dB);
    validateNonNegative("t_r_pad (T_r)", tRPad);
    validateNonNegative("d_p", dP);
    validateNonNegative("w_n", wN);
    validateNonNegative("w_p", wP);
    validatePositive("s_pipe (S)", sPipe);
    validatePositive("s_w (S_w)", sW);
    validatePositive("s_r (S_r)", sR);
    if (!Number.isFinite(betaDeg) || betaDeg < 45.0 || betaDeg > 90.0) {
      throw new Error("beta_deg must be between 45 and 90 degrees (got " + betaDeg + ")");
    }

    const sinB = Math.sin((betaDeg * Math.PI) / 180.0);

    const d2 = Math.max(d1, tBCorr + tHCorr + 0.5 * d1);
    const l4 = Math.min(2.5 * tHCorr, 2.5 * tBCorr + tRPad);
    const fW = Math.min(sW / sPipe, 1.0);
    const fR = Math.min(sR / sPipe, 1.0);

    const aR = tHReq * d1 * (2.0 - sinB);
    const a2 = Math.max(0.0, (2.0 * d2 - d1) * (tHCorr - tHReq));
    const a3 = Math.max(0.0, (2.0 * l4 * (tBCorr - tBReq)) / sinB);
    const a41 = wN * wN * fW;

    const hasPad = tRPad > 0.0 && dP > dB / sinB;
    let a42 = 0.0;
    let a43 = 0.0;
    if (hasPad) {
      a42 = wP * wP * fW;
      a43 = Math.max(0.0, (dP - dB / sinB) * tRPad * fR);
    }

    const a4 = a41 + a42 + a43;
    const aAvail = a2 + a3 + a4;
    const rf = aR > 0.0 ? aAvail / aR : Infinity;
    const verdict = aAvail >= aR ? "PASS" : "FAIL";

    return {
      unit_system: ul.system,
      length_unit: ul.len,
      area_unit: ul.area,
      stress_unit: ul.stress,
      has_pad: hasPad,
      beta_deg: round4(betaDeg),
      d_2: round4(d2),
      l_4: round4(l4),
      f_w: round4(fW),
      f_r: round4(fR),
      a_r: round4(aR),
      a2: round4(a2),
      a3: round4(a3),
      a41: round4(a41),
      a42: round4(a42),
      a43: round4(a43),
      a4: round4(a4),
      a_avail: round4(aAvail),
      reserve_factor: round4(rf),
      verdict: verdict,
      governing_clauses: "API 579-1 (2021) Annex 2C Para. 2C.5.7, Eqs. (2C.158)-(2C.169)",
    };
  }

  return {
    IN_TO_MM: IN_TO_MM,
    PSI_PER_MPA: PSI_PER_MPA,
    MPA_PER_KSI: MPA_PER_KSI,
    classifyNozzleProximity: classifyNozzleProximity,
    classify_nozzle_proximity: classifyNozzleProximity,
    evaluateNozzleWeldStrength: evaluateNozzleWeldStrength,
    evaluate_nozzle_weld_strength: evaluateNozzleWeldStrength,
    evaluateVesselNozzleArea: evaluateVesselNozzleArea,
    evaluate_vessel_nozzle_area: evaluateVesselNozzleArea,
    solveNozzleMawp: solveNozzleMawp,
    solve_nozzle_mawp: solveNozzleMawp,
    evaluatePipingBranchArea: evaluatePipingBranchArea,
    evaluate_piping_branch_area: evaluatePipingBranchArea,
  };
}));
