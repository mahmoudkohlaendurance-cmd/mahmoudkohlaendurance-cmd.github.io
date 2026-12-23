(function () {
  "use strict";

  const Engine = window.LmsdEngine;
  const Portal = window.MKPortal;
  if (!Engine || !Portal) return;

  const $ = (id) => document.getElementById(id);
  const t = (key) => Portal.t(key);

  let currentMod = "general";
  let currentUnits = "SI";
  let lastGeneralResult = null;
  let lastNozzleResult = null;

  const COMP_AR = {
    cylinder: "غلاف أسطواني (Cylindrical Shell)",
    cone: "غلاف مخروطي (Conical Shell)",
    sphere: "غلاف كروي / رأس نصف كروي",
    formed_head: "رأس إهليلجي / توريسفيري",
    piping: "أنابيب (كوع / تفرع / مخفض / فلنجة)",
  };

  const DISC_AR = {
    head_to_shell: "لحام الرأس مع الغلاف (Head-to-Shell Seam)",
    cone_to_cylinder: "وصلة المخروط بالأسطوانة (Cone-to-Cylinder)",
    stiffening_ring: "حلقة التقوية (Stiffening Ring)",
    support: "ركيزة / تنورة / أرجل تثبيت (Support)",
    flange_tubesheet: "فلنجة / لوح أنابيب (Flange / Tubesheet)",
    piping_fitting: "كوع / تفرع / مخفض أنابيب",
    nozzle: "فوهة / فتحة (Nozzle / Opening)",
  };

  const HINT_KEYS = {
    cylinder: "lm_gen_hint_cyl",
    cone: "lm_gen_hint_cone",
    sphere: "lm_gen_hint_sph",
    formed_head: "lm_gen_hint_head",
    piping: "lm_gen_hint_pipe",
  };

  function numVal(id) {
    const el = $(id);
    if (!el || el.value.trim() === "") return null;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : null;
  }

  function unitLen() {
    return currentUnits === "SI" ? "mm" : "in.";
  }

  function fmtLen(val, dec) {
    const d = dec != null ? dec : (currentUnits === "SI" ? 2 : 3);
    return val.toFixed(d) + " " + unitLen();
  }

  function updateUnitLabels() {
    const u = "(" + unitLen() + ")";
    document.querySelectorAll(".unit-lm-len").forEach((el) => (el.textContent = u));
    document.querySelectorAll(".seg-btn[data-lmunit]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lmunit") === currentUnits);
    });
  }

  function scaleField(id, factor) {
    const el = $(id);
    if (!el || el.value.trim() === "") return;
    const v = Number(el.value);
    if (Number.isFinite(v)) {
      el.value = (v * factor).toFixed(3).replace(/\.?0+$/, "");
    }
  }

  function convertInputsForUnitSwitch(newUnit) {
    if (newUnit === currentUnits) return;
    const factor = newUnit === "USC" ? 1.0 / Engine.IN_TO_MM : Engine.IN_TO_MM;
    [
      "lm_gen_d", "lm_gen_tnom", "lm_gen_loss", "lm_gen_fca", "lm_gen_s",
      "lm_d_shell", "lm_t_nom", "lm_loss", "lm_fca", "lm_od", "lm_tn",
      "lm_te", "lm_s", "lm_l_part4", "lm_radial", "lm_vert",
    ].forEach((id) => scaleField(id, factor));
    currentUnits = newUnit;
    updateUnitLabels();
    recalculate();
  }

  function showError(msg) {
    const alert = $("lmMissingAlert");
    alert.textContent = msg;
    alert.classList.remove("hidden");
    $("lmResultsBody").classList.add("hidden");
    const badge = $("lmVerdictBadge");
    badge.className = "badge badge-warn";
    badge.textContent = t("s_verdict_err");
  }

  function clearError() {
    $("lmMissingAlert").classList.add("hidden");
    $("lmResultsBody").classList.remove("hidden");
  }

  function setKpi(idx, label, value, sub) {
    $("lmKpi" + idx + "Lbl").textContent = label;
    $("lmKpi" + idx + "Val").textContent = value;
    $("lmKpi" + idx + "Sub").textContent = sub;
  }

  function renderDetails(rows) {
    const list = $("lmDetailList");
    list.innerHTML = "";
    rows.forEach(([k, v, cls]) => {
      const item = document.createElement("div");
      item.className = "detail-row" + (cls ? " " + cls : "");
      item.innerHTML =
        '<span class="detail-k"></span>' +
        '<span class="detail-v" dir="ltr"></span>';
      item.querySelector(".detail-k").textContent = k;
      item.querySelector(".detail-v").textContent = v;
      if (String(v).charAt(0) === "\u200f") item.querySelector(".detail-v").dir = "rtl";
      list.appendChild(item);
    });
  }

  function renderNotes(notes) {
    const list = $("lmResNotesList");
    list.innerHTML = "";
    notes.forEach((n) => {
      const li = document.createElement("li");
      li.textContent = n;
      list.appendChild(li);
    });
  }

  function updateGeneralComponentUi() {
    const comp = $("lm_gen_comp").value;
    $("lmGenAlphaField").classList.toggle("hidden", comp !== "cone");
    const hintKey = HINT_KEYS[comp] || "lm_gen_hint_cyl";
    $("lmGenHintBox").setAttribute("data-i18n", hintKey);
    $("lmGenHintBox").textContent = t(hintKey);
  }

  function switchMode(mod) {
    currentMod = mod === "nozzle" ? "nozzle" : "general";
    document.querySelectorAll("#lmsdToolPanel .sub-tab[data-lmmod]").forEach((btn) => {
      const active = btn.getAttribute("data-lmmod") === currentMod;
      btn.classList.toggle("active", active);
    });
    $("lmModGeneralInputs").classList.toggle("hidden", currentMod !== "general");
    $("lmModNozzleInputs").classList.toggle("hidden", currentMod !== "nozzle");
    $("lmGenSvgBox").classList.toggle("hidden", currentMod !== "general");
    $("lmNozSvgBox").classList.toggle("hidden", currentMod !== "nozzle");
    $("lmNotesHdr").textContent = currentMod === "general" ? t("lm_gen_notes_hdr") : t("lm_notes_hdr");
    recalculate();
  }

  function renderGeneralSvg(r) {
    const svg = $("lmGenSvg");
    const ar = Portal.getLang() === "ar";
    const u = r.length_unit;

    const xDisc = 135;
    const xLmsd = 465;
    const xEnd = 820;
    const spanLmsd = xLmsd - xDisc;

    const ratio = r.l_msd > 0 ? r.s_distance / r.l_msd : 0;
    const clampedRatio = Math.max(0.05, Math.min(ratio, 1.95));
    const xFlaw = Math.round(xDisc + clampedRatio * spanLmsd);

    const flawColor = r.is_remote ? "#166534" : "#b91c1c";
    const flawFill = r.is_remote ? "#dcfce7" : "#fee2e2";
    const zoneFill = r.is_remote ? "#fef3c7" : "#fee2e2";
    const zoneStroke = r.is_remote ? "#d97706" : "#dc2626";

    const discLbl = ar ? (DISC_AR[r.discontinuity_type] || r.discontinuity_label) : r.discontinuity_label;
    const compLbl = ar ? (COMP_AR[r.component_type] || r.component_label) : r.component_label;
    const lblZone = ar ? "منطقة تأثير الانقطاع (< L_msd)" : "Discontinuity Zone (s < L_msd)";
    const lblRemote = ar ? "منطقة بعيدة (>= L_msd): Part 4/5" : "Remote Zone (s >= L_msd): Part 4 / 5";
    const lblFlaw = ar ? "حافة العيب" : "Flaw Edge";
    const lblDist = "s = " + r.s_distance.toFixed(1) + " " + u + " (" + r.s_over_lmsd.toFixed(2) + "x)";
    const lblLmsd = "L_msd = " + r.l_msd.toFixed(1) + " " + u;

    svg.innerHTML =
      '<rect x="0" y="0" width="860" height="280" fill="#ffffff"/>' +
      '<defs>' +
      '<marker id="lmGenArrDark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2744"/></marker>' +
      '<marker id="lmGenArrFlaw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="' + flawColor + '"/></marker>' +
      '</defs>' +

      // Header bar
      '<rect x="20" y="12" width="820" height="34" rx="6" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2"/>' +
      '<text x="430" y="34" text-anchor="middle" font-size="12" font-weight="700" fill="#0f2744">' +
      compLbl + '  |  D_eff = ' + r.d_eff.toFixed(1) + ' ' + u +
      (r.component_type === "cone" ? ' (alpha = ' + r.alpha_deg.toFixed(1) + ' deg)' : '') +
      '  |  t_c = ' + r.t_c.toFixed(2) + ' ' + u +
      '</text>' +

      // Zone bands
      '<rect x="' + xDisc + '" y="68" width="' + spanLmsd + '" height="118" fill="' + zoneFill + '" fill-opacity="0.45"/>' +
      '<rect x="' + xLmsd + '" y="68" width="' + (xEnd - xLmsd) + '" height="118" fill="#dcfce7" fill-opacity="0.4"/>' +
      '<text x="' + Math.round((xDisc + xLmsd) / 2) + '" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="' + zoneStroke + '">' + lblZone + '</text>' +
      '<text x="' + Math.round((xLmsd + xEnd) / 2) + '" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="#166534">' + lblRemote + '</text>' +

      // Shell wall schematic
      '<rect x="65" y="138" width="' + (xEnd - 65) + '" height="24" fill="#cbd5e1" stroke="#334155" stroke-width="1.6"/>' +
      // Discontinuity rib / weld
      '<polygon points="' + (xDisc - 12) + ',138 ' + xDisc + ',102 ' + (xDisc + 12) + ',138" fill="#0f2744"/>' +
      '<line x1="' + xDisc + '" y1="62" x2="' + xDisc + '" y2="236" stroke="#0f2744" stroke-width="2"/>' +
      '<text x="' + (xDisc - 5) + '" y="273" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f2744">' + discLbl + '</text>' +

      // L_msd boundary
      '<line x1="' + xLmsd + '" y1="62" x2="' + xLmsd + '" y2="236" stroke="#0f2744" stroke-width="2" stroke-dasharray="6,4"/>' +

      // Flaw pit on shell wall
      '<rect x="' + xFlaw + '" y="138" width="44" height="11" rx="2" fill="' + flawFill + '" stroke="' + flawColor + '" stroke-width="2"/>' +
      '<circle cx="' + xFlaw + '" cy="138" r="4.5" fill="' + flawColor + '"/>' +
      '<text x="' + xFlaw + '" y="126" text-anchor="middle" font-size="11" font-weight="700" fill="' + flawColor + '">' + lblFlaw + '</text>' +

      // Dimension arrow s
      '<line x1="' + xDisc + '" y1="205" x2="' + xFlaw + '" y2="205" stroke="' + flawColor + '" stroke-width="2.4" marker-start="url(#lmGenArrFlaw)" marker-end="url(#lmGenArrFlaw)"/>' +
      '<text x="' + Math.round((xDisc + xFlaw) / 2) + '" y="199" text-anchor="middle" font-size="11" font-weight="700" fill="' + flawColor + '">' + lblDist + '</text>' +

      // Dimension arrow L_msd
      '<line x1="' + xDisc + '" y1="234" x2="' + xLmsd + '" y2="234" stroke="#0f2744" stroke-width="2" marker-start="url(#lmGenArrDark)" marker-end="url(#lmGenArrDark)"/>' +
      '<text x="' + Math.round((xDisc + xLmsd) / 2) + '" y="254" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f2744">' + lblLmsd + ' = 1.8 sqrt(D_eff * t_c)</text>';
  }

  function renderFlowchartSvg(r) {
    const svg = $("lmFlowSvg");
    const ar = Portal.getLang() === "ar";
    const u = r.length_unit;

    const isA = r.outcome_code === "OUTCOME_A_SPACING_MET";
    const isB = r.outcome_code === "OUTCOME_B_ANNEX_2C";
    const isC = !isA && !isB;
    const off = { s: "#cbd5e1", f: "#f8fafc", t: "#64748b" };
    const a = isA ? { s: "#166534", f: "#dcfce7", t: "#166534" } : off;
    const b = isB ? { s: "#b91c1c", f: "#fee2e2", t: "#b91c1c" } : off;
    const c = isC ? { s: "#b45309", f: "#fef3c7", t: "#b45309" } : off;
    const q = isB ? off : { s: "#0f2744", f: "#eff6ff", t: "#0f2744" };
    const w = (on) => (on ? "3" : "1.6");
    const n1 = (v) => v.toFixed(1) + " " + u;

    const L = ar ? {
      start: "مدخلات الغلاف والفوهة والتآكل", q1: "السؤال 1: هل يوجد تآكل داخل نطاق التدعيم؟", q2: "السؤال 2: هل المسافة كافية؟",
      yes: "نعم", no: "لا",
      b: ["النتيجة B: داخل النطاق", "Part 4 Level 2", "Para. 4.4.3.3(a)(1), Annex 2C"],
      a: ["النتيجة A: المسافة كافية", "Part 4 / Part 5 Level 1, 2", "مع تحقق بقية الحدود"],
      c: ["النتيجة C: المسافة غير كافية", "Part 5 Level 1, 2 غير متحققين", "تخفيض الضغط أو إصلاح أو Level 3"],
    } : {
      start: "Shell, nozzle and metal loss inputs", q1: "Question 1: any loss inside the Fig. 4.13 zone?", q2: "Question 2: is the spacing enough?",
      yes: "Yes", no: "No",
      b: ["Outcome B: inside the zone", "Part 4 Level 2", "Para. 4.4.3.3(a)(1), Annex 2C"],
      a: ["Outcome A: spacing met", "Part 4, or Part 5 Level 1 or 2", "if the other limits are met"],
      c: ["Outcome C: spacing not met", "Part 5 Level 1 and 2 not satisfied", "Rerate, repair or Level 3"],
    };
    const T = (x, y, txt, col, size, weight) =>
      '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (size || 11) + '"' + (weight ? ' font-weight="700"' : "") + ' fill="' + col + '">' + txt + "</text>";
    const M = (id, col) =>
      '<marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="' + col + '"/></marker>';
    const box = (x, y, wd, h, st, on, lines) =>
      '<rect x="' + x + '" y="' + y + '" width="' + wd + '" height="' + h + '" rx="8" fill="' + st.f + '" stroke="' + st.s + '" stroke-width="' + (on ? "3" : "1.5") + '"/>' +
      T(x + wd / 2, y + 32, lines[0], st.t, 12.5, true) + T(x + wd / 2, y + 58, lines[1], st.t) + T(x + wd / 2, y + 80, lines[2], st.t);
    const line = (pts, st, on, id) =>
      '<polyline points="' + pts + '" fill="none" stroke="' + st.s + '" stroke-width="' + w(on) + '" marker-end="url(#' + id + ')"/>';

    svg.innerHTML =
      '<rect x="0" y="0" width="860" height="475" fill="#ffffff"/><defs>' +
      M("lmArrDark", "#0f2744") + M("lmArrQ", q.s) + M("lmArrA", a.s) + M("lmArrB", b.s) + M("lmArrC", c.s) +
      "</defs>" +
      '<rect x="210" y="14" width="440" height="56" rx="8" fill="#f1f5f9" stroke="#0f2744" stroke-width="1.8"/>' +
      T(430, 37, L.start, "#0f2744", 12.5, true) +
      T(430, 57, "tc = " + r.t_c.toFixed(2) + " " + u + " | di = " + n1(r.nozzle_id) + " | s = " + n1(r.s_distance), "#334155") +
      '<line x1="430" y1="70" x2="430" y2="98" stroke="#0f2744" stroke-width="2" marker-end="url(#lmArrDark)"/>' +

      '<rect x="190" y="100" width="480" height="78" rx="10" fill="#eff6ff" stroke="#0f2744" stroke-width="2"/>' +
      T(430, 125, L.q1, "#0f2744", 13, true) +
      T(430, 146, "Lv = " + n1(r.l_v) + " | Lno = " + n1(r.l_no) + " | Lni = " + n1(r.l_ni), "#1e3a8a", 11, true) +
      T(430, 165, "Lv - OD/2 = " + n1(r.shell_box_ext) + " (" + r.evaluation_mode + ")", "#475569", 10.5) +

      line("190,139 152,139 152,326", b, isB, "lmArrB") + T(130, 232, L.yes, b.t, 11, true) +
      box(20, 330, 265, 104, b, isB, L.b) +

      line("582,178 582,220", q, !isB, "lmArrQ") + T(610, 203, L.no, q.t, 11, true) +
      '<rect x="370" y="222" width="425" height="60" rx="10" fill="' + q.f + '" stroke="' + q.s + '" stroke-width="' + (isB ? "1.5" : "2") + '"/>' +
      T(582, 246, L.q2, q.t, 12.5, true) +
      T(582, 267, "s = " + n1(r.s_distance) + " | L_msd = 1.8 sqrt(D tc) = " + n1(r.l_msd), q.t, 11, true) +

      line("444,282 444,326", a, isA, "lmArrA") + T(418, 309, L.yes, a.t, 11, true) +
      box(305, 330, 265, 104, a, isA, L.a) +
      line("720,282 720,326", c, isC, "lmArrC") + T(746, 309, L.no, c.t, 11, true) +
      box(585, 330, 265, 104, c, isC, L.c);
  }

  function recalculateGeneral() {
    updateGeneralComponentUi();
    const comp = $("lm_gen_comp").value;
    const disc = $("lm_gen_disc").value;
    const dIn = numVal("lm_gen_d");
    const alpha = comp === "cone" ? numVal("lm_gen_alpha") : 0.0;
    const tNom = numVal("lm_gen_tnom");
    const loss = numVal("lm_gen_loss");
    const fca = numVal("lm_gen_fca");
    const sDist = numVal("lm_gen_s");

    if ([dIn, tNom, fca, sDist].some((x) => x === null) || (comp === "cone" && alpha === null)) {
      return showError(t("lm_gen_err_inputs"));
    }

    try {
      const r = Engine.evaluateGeneralLmsd({
        component_type: comp,
        discontinuity_type: disc,
        d_inside: dIn,
        alpha_deg: alpha,
        t_nom: tNom,
        loss: loss != null ? loss : 0.0,
        fca: fca,
        s_distance: sDist,
        unit_system: currentUnits,
      });
      clearError();
      lastGeneralResult = r;

      $("lmResMeta").textContent = "Para. 5.4.2.2 Eq. (5.10) · " + r.component_label + " · " + currentUnits;
      const badge = $("lmVerdictBadge");
      if (r.is_remote) {
        badge.className = "badge badge-pass";
        badge.textContent = t("lm_gen_badge_remote");
      } else {
        badge.className = "badge badge-warn";
        badge.textContent = t("lm_gen_badge_within");
      }

      $("lmJumpNozzleBtn").classList.add("hidden");
      $("lmSwitchModeBBtn").classList.toggle("hidden", disc !== "nozzle");

      setKpi(1, t("lm_kpi_lmsd"), fmtLen(r.l_msd), "1.8 * sqrt(D_eff * tc)");
      setKpi(2, t("lm_gen_kpi_ratio"), r.s_over_lmsd.toFixed(2) + "x", "s = " + fmtLen(r.s_distance));
      setKpi(3, t("lm_gen_kpi_deff"), fmtLen(r.d_eff), comp === "cone" ? ("D / cos(" + r.alpha_deg.toFixed(1) + " deg)") : ("D = " + fmtLen(r.d_inside)));
      setKpi(4, t("lm_gen_kpi_tc"), fmtLen(r.t_c), "Eq. (5.3)");

      const ar = Portal.getLang() === "ar";
      const compTxt = ar ? (COMP_AR[r.component_type] || r.component_label) : r.component_label;
      const discTxt = ar ? (DISC_AR[r.discontinuity_type] || r.discontinuity_label) : r.discontinuity_label;

      renderDetails([
        [t("lm_gen_det_check"), ar ? CalcNotesAr.generalCheck(r) : (r.is_remote ? "s >= L_msd (Remote)" : "s < L_msd (Within Zone)") + " | s/L_msd = " + r.s_over_lmsd.toFixed(2) + "x", r.is_remote ? "pass" : "warn"],
        [t("lm_gen_det_geom"), compTxt + " -> " + discTxt, ""],
        [t("lm_gen_det_dbasis"), ar ? CalcNotesAr.dBasis(r) : r.d_basis_note, ""],
        [t("lm_det_clauses"), r.governing_clauses, ""],
      ]);
      renderGeneralSvg(r);
      renderNotes(ar ? [CalcNotesAr.generalAction(r), CalcNotesAr.dBasis(r)] : [r.recommended_action, r.d_basis_note]);
    } catch (err) {
      showError(err.message);
    }
  }

  function recalculateNozzle() {
    const dShell = numVal("lm_d_shell");
    const tNom = numVal("lm_t_nom");
    const loss = numVal("lm_loss");
    const fca = numVal("lm_fca");
    const nozOd = numVal("lm_od");
    const tN = numVal("lm_tn");
    const tE = numVal("lm_te");
    const sDist = numVal("lm_s");
    const mode = $("lm_zone_mode").value;
    const lPart4 = numVal("lm_l_part4");
    const radialCl = numVal("lm_radial");
    const vertOff = numVal("lm_vert");
    const insideShell = $("lm_surface").value === "int";

    if ([dShell, tNom, fca, nozOd, tN, tE, sDist].some((x) => x === null)) {
      return showError(t("lm_err_inputs"));
    }

    try {
      const r = Engine.evaluateLmsdFlowchart({
        d_shell: dShell,
        t_nom: tNom,
        loss: loss != null ? loss : 0.0,
        fca: fca,
        nozzle_od: nozOd,
        t_n: tN,
        t_e: tE,
        s_distance: sDist,
        zone_mode: mode,
        flaw_distance_from_cl: radialCl,
        flaw_vertical_offset: vertOff,
        flaw_inside_shell: insideShell,
        l_part4: lPart4,
        unit_system: currentUnits,
      });
      clearError();
      lastNozzleResult = r;

      $("lmResMeta").textContent = "Para. 5.4.2.2 Eq. (5.10) & Fig. 4.13 · " + currentUnits;
      const badge = $("lmVerdictBadge");
      if (r.outcome_code === "OUTCOME_A_SPACING_MET") {
        badge.className = "badge badge-pass";
        badge.textContent = t("lm_badge_a");
      } else if (r.outcome_code === "OUTCOME_B_ANNEX_2C") {
        badge.className = "badge badge-fail";
        badge.textContent = t("lm_badge_b");
      } else {
        badge.className = "badge badge-warn";
        badge.textContent = t("lm_badge_c");
      }

      $("lmSwitchModeBBtn").classList.add("hidden");
      $("lmJumpNozzleBtn").classList.toggle("hidden", !r.requires_annex_2c);

      setKpi(1, t("lm_kpi_lmsd"), fmtLen(r.l_msd), "s = " + fmtLen(r.s_distance));
      setKpi(2, t("lm_kpi_lv"), fmtLen(r.l_v), "dr = " + fmtLen(r.d_r));
      setKpi(3, t("lm_kpi_lnolni"), fmtLen(r.l_no, 1) + " / " + fmtLen(r.l_ni, 1), "Fig. 4.13");
      if (r.l_avg_horizontal != null) {
        setKpi(4, t("lm_kpi_lavg"), fmtLen(r.l_avg_horizontal), "L = " + fmtLen(r.l_part4));
      } else {
        setKpi(4, t("lm_kpi_lavg"), r.gate_2_in_box ? "min[L, " + r.l_v.toFixed(1) + "]" : t("lm_na"), r.gate_2_in_box ? "Para. 4.4.3.3(a)(1)" : t("lm_outside_zone"));
      }

      const rows = [
        [t("lm_det_gate2"), t(r.gate_2_in_box ? "lm_inside_zone" : "lm_outside_zone"), r.gate_2_in_box ? "fail" : ""],
        [t("lm_det_gate1"), t(r.gate_1_remote ? "lm_spacing_met" : "lm_spacing_not_met") + " | tc = " + fmtLen(r.t_c), r.gate_1_remote ? "pass" : "warn"],
        [t("lm_det_nozzle"), "di = " + fmtLen(r.nozzle_id) + " | Shell ext = " + fmtLen(r.shell_box_ext), ""],
        [t("lm_det_clauses"), r.governing_clauses, ""],
      ];
      if (r.l_vno != null && r.l_vni != null) {
        rows.push([t("lm_det_vavg"), "Lvno = " + fmtLen(r.l_vno) + " | Lvni = " + fmtLen(r.l_vni), ""]);
      }
      renderDetails(rows);
      renderFlowchartSvg(r);
      renderNotes(Portal.getLang() === "ar"
        ? [CalcNotesAr.flowAction(r), CalcNotesAr.flowAveraging(r), CalcNotesAr.repad()]
        : [r.action_summary, r.ctp_averaging_note, r.repad_reminder]);
    } catch (err) {
      showError(err.message);
    }
  }

  function recalculate() {
    if (currentMod === "general") {
      recalculateGeneral();
    } else {
      recalculateNozzle();
    }
  }

  function applyPreset(key) {
    if (currentUnits !== "SI") {
      currentUnits = "SI";
      updateUnitLabels();
    }

    if (key === "gen_cyl_remote" || key === "gen_cone_near" || key === "gen_noz_near") {
      if (key === "gen_cyl_remote") {
        $("lm_gen_comp").value = "cylinder";
        $("lm_gen_disc").value = "head_to_shell";
        $("lm_gen_d").value = "1800";
        $("lm_gen_alpha").value = "30";
        $("lm_gen_tnom").value = "22";
        $("lm_gen_loss").value = "1.5";
        $("lm_gen_fca").value = "2";
        $("lm_gen_s").value = "420";
      } else if (key === "gen_cone_near") {
        $("lm_gen_comp").value = "cone";
        $("lm_gen_disc").value = "cone_to_cylinder";
        $("lm_gen_d").value = "1600";
        $("lm_gen_alpha").value = "30";
        $("lm_gen_tnom").value = "20";
        $("lm_gen_loss").value = "1";
        $("lm_gen_fca").value = "2";
        $("lm_gen_s").value = "180";
      } else {
        $("lm_gen_comp").value = "cylinder";
        $("lm_gen_disc").value = "nozzle";
        $("lm_gen_d").value = "1500";
        $("lm_gen_alpha").value = "30";
        $("lm_gen_tnom").value = "22";
        $("lm_gen_loss").value = "0";
        $("lm_gen_fca").value = "2";
        $("lm_gen_s").value = "140";
      }
      switchMode("general");
      return;
    }

    $("lm_d_shell").value = "1500";
    $("lm_t_nom").value = "22";
    $("lm_loss").value = "0";
    $("lm_fca").value = "2";
    $("lm_od").value = "219.1";
    $("lm_tn").value = "12.7";
    $("lm_te").value = "16";
    $("lm_radial").value = "";
    $("lm_vert").value = "";
    $("lm_surface").value = "ext";
    $("lm_l_part4").value = "260";

    if (key === "remote_a") {
      $("lm_s").value = "340";
      $("lm_zone_mode").value = "auto";
    } else if (key === "inside_b") {
      $("lm_s").value = "35";
      $("lm_zone_mode").value = "inside";
    } else if (key === "clamped_c") {
      $("lm_s").value = "140";
      $("lm_zone_mode").value = "outside";
      $("lm_l_part4").value = "260";
    } else if (key === "auto_vert") {
      $("lm_s").value = "25";
      $("lm_zone_mode").value = "auto";
      $("lm_radial").value = "140";
      $("lm_vert").value = "20";
    }
    switchMode("nozzle");
  }

  function switchFromGeneralToModeB() {
    $("lm_d_shell").value = $("lm_gen_d").value;
    $("lm_t_nom").value = $("lm_gen_tnom").value;
    $("lm_loss").value = $("lm_gen_loss").value;
    $("lm_fca").value = $("lm_gen_fca").value;
    $("lm_s").value = $("lm_gen_s").value;
    $("lm_zone_mode").value = "auto";
    switchMode("nozzle");
  }

  function jumpToNozzleCalculator() {
    if (lastNozzleResult && $("noz_p_d_shell")) {
      $("noz_p_d_shell").value = $("lm_d_shell").value;
      $("noz_p_t_nom").value = $("lm_t_nom").value;
      $("noz_p_loss").value = $("lm_loss").value;
      $("noz_p_fca").value = $("lm_fca").value;
      $("noz_p_od").value = $("lm_od").value;
      $("noz_p_tn").value = $("lm_tn").value;
      $("noz_p_te").value = $("lm_te").value;
      $("noz_p_dweld").value = $("lm_s").value;
    }
    Portal.switchTool("nozzle");
    const tab2 = document.querySelector('#nozzleToolPanel .sub-tab[data-nmod="vessel"]');
    if (tab2) tab2.click();
    window.location.hash = "#nozzle";
  }

  function copySummary() {
    let lines = [];
    if (currentMod === "general") {
      if (!lastGeneralResult) return;
      const r = lastGeneralResult;
      lines = [
        "API 579-1 (2021) General L_msd Discontinuity Spacing Screening (" + r.unit_system + ")",
        "Component: " + r.component_label + " | Discontinuity: " + r.discontinuity_label,
        "D = " + fmtLen(r.d_inside) + " | D_eff = " + fmtLen(r.d_eff) + " | tc = " + fmtLen(r.t_c),
        "L_msd = " + fmtLen(r.l_msd) + " | s = " + fmtLen(r.s_distance) + " (s/L_msd = " + r.s_over_lmsd.toFixed(2) + "x)",
        "Verdict: " + r.verdict_title,
        r.recommended_action,
        r.governing_clauses,
      ];
    } else {
      if (!lastNozzleResult) return;
      const r = lastNozzleResult;
      lines = [
        "API 579-1 (2021) Nozzle L_msd & Figure 4.13 Decision Flowchart (" + r.unit_system + ")",
        "Outcome: " + r.outcome_title,
        "tc = " + fmtLen(r.t_c) + " | L_msd = " + fmtLen(r.l_msd) + " | s = " + fmtLen(r.s_distance),
        "Fig. 4.13: Lv = " + fmtLen(r.l_v) + " | Lno = " + fmtLen(r.l_no) + " | Lni = " + fmtLen(r.l_ni),
        r.l_avg_horizontal != null ? ("Zone averaging length min[L, Lv] = " + fmtLen(r.l_avg_horizontal)) : "",
        r.action_summary,
        r.governing_clauses,
      ];
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines.filter(Boolean).join("\n")).then(
        () => Portal.showToast(t("msg_copied")),
        () => Portal.showToast(t("msg_copy_err"))
      );
    } else {
      Portal.showToast(t("msg_copy_err"));
    }
  }

  document.querySelectorAll("#lmsdToolPanel .sub-tab[data-lmmod]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchMode(btn.getAttribute("data-lmmod"));
    });
  });

  document.querySelectorAll(".seg-btn[data-lmunit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      convertInputsForUnitSwitch(btn.getAttribute("data-lmunit"));
    });
  });

  document.querySelectorAll("#lmsdToolPanel .lm-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyPreset(btn.getAttribute("data-lmpreset"));
    });
  });

  $("lmsdForm").addEventListener("input", recalculate);
  $("lmsdForm").addEventListener("change", recalculate);
  $("lmSwitchModeBBtn").addEventListener("click", switchFromGeneralToModeB);
  $("lmJumpNozzleBtn").addEventListener("click", jumpToNozzleCalculator);
  $("lmCopyBtn").addEventListener("click", copySummary);
  $("lmPrintBtn").addEventListener("click", () => window.print());

  Portal.onLangChange(() => {
    recalculate();
  });

  applyPreset("gen_cyl_remote");
})();
