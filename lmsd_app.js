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
      '<text x="' + (xDisc - 8) + '" y="198" text-anchor="end" font-size="10.5" font-weight="700" fill="#0f2744">' + discLbl.slice(0, 26) + '</text>' +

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

    const isA = r.outcome_code === "OUTCOME_A_REMOTE_PART4";
    const isB = r.outcome_code === "OUTCOME_B_ANNEX_2C";
    const isC = r.outcome_code === "OUTCOME_C_CLAMPED_CTP";

    const inactiveStroke = "#cbd5e1";
    const inactiveFill = "#f8fafc";
    const inactiveText = "#64748b";

    const aStroke = isA ? "#166534" : inactiveStroke;
    const aFill = isA ? "#dcfce7" : inactiveFill;
    const aTxt = isA ? "#166534" : inactiveText;

    const bStroke = isB ? "#b91c1c" : inactiveStroke;
    const bFill = isB ? "#fee2e2" : inactiveFill;
    const bTxt = isB ? "#b91c1c" : inactiveText;

    const cStroke = isC ? "#b45309" : inactiveStroke;
    const cFill = isC ? "#fef3c7" : inactiveFill;
    const cTxt = isC ? "#b45309" : inactiveText;

    const g1NoStroke = !isA ? "#0f2744" : inactiveStroke;
    const avgTxt = r.l_avg_horizontal != null
      ? "min[L, Lv] = " + r.l_avg_horizontal.toFixed(1) + " " + u
      : "min[L, Lv] (Lv = " + r.l_v.toFixed(1) + " " + u + ")";

    const tStart = ar ? "مدخلات المسافة والغلاف والفوهة" : "Shell, Nozzle & Flaw Inputs";
    const tG1 = ar ? "البوابة 1: هل s >= L_msd ؟" : "Gate 1: Is s >= L_msd ?";
    const tYesA = ar ? "نعم (s >= L_msd)" : "YES (s >= L_msd)";
    const tNoG1 = ar ? "لا (s < L_msd)" : "NO (s < L_msd)";
    const tOutA1 = ar ? "النتيجة A: تآكل بعيد عن الفوهة" : "Outcome A: Remote Shell Metal Loss";
    const tOutA2 = ar ? "Part 4 Level 1 / Level 2 القياسي" : "Standard Part 4 Level 1 or Level 2";
    const tBox = ar ? "حساب صندوق الشكل 4.13" : "Compute Figure 4.13 Box";
    const tG2 = ar ? "البوابة 2: هل العيب داخل الصندوق؟" : "Gate 2: Inside Fig. 4.13 Box?";
    const tYesB = ar ? "نعم (داخل الصندوق)" : "YES (Inside Box)";
    const tNoC = ar ? "لا (خارج الصندوق)" : "NO (Outside Box)";
    const tOutB1 = ar ? "النتيجة B: Annex 2C إلزامي" : "Outcome B: Annex 2C & Load Path";
    const tOutB2 = ar ? "Para. 4.4.3.3(a)(1) | مسارات اللحام" : "Para. 4.4.3.3(a)(1) + Fig. 2C.6/2C.7";
    const tOutC1 = ar ? "النتيجة C: متوسط مقيد CTP" : "Outcome C: Clamped CTP Averaging";
    const tOutC2 = ar ? "Para. 4.4.3.3(a)(2) | ثم Part 4" : "Para. 4.4.3.3(a)(2) -> Part 4 L1/L2";

    svg.innerHTML =
      '<rect x="0" y="0" width="860" height="475" fill="#ffffff"/>' +
      '<defs>' +
      '<marker id="lmArrDark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2744"/></marker>' +
      '<marker id="lmArrGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="' + aStroke + '"/></marker>' +
      '<marker id="lmArrRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="' + bStroke + '"/></marker>' +
      '<marker id="lmArrAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="' + cStroke + '"/></marker>' +
      '<marker id="lmArrG1No" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="' + g1NoStroke + '"/></marker>' +
      '</defs>' +

      '<rect x="210" y="14" width="440" height="56" rx="8" fill="#f1f5f9" stroke="#0f2744" stroke-width="1.8"/>' +
      '<text x="430" y="36" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f2744">' + tStart + '</text>' +
      '<text x="430" y="56" text-anchor="middle" font-size="11" fill="#334155">tc = ' + r.t_c.toFixed(2) + ' ' + u + ' | di = ' + r.nozzle_id.toFixed(1) + ' ' + u + ' | s = ' + r.s_distance.toFixed(1) + ' ' + u + '</text>' +
      '<line x1="430" y1="70" x2="430" y2="96" stroke="#0f2744" stroke-width="2" marker-end="url(#lmArrDark)"/>' +

      '<rect x="240" y="100" width="380" height="58" rx="10" fill="#eff6ff" stroke="#0f2744" stroke-width="2"/>' +
      '<text x="430" y="123" text-anchor="middle" font-size="13" font-weight="700" fill="#0f2744">' + tG1 + '</text>' +
      '<text x="430" y="144" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e3a8a">s = ' + r.s_distance.toFixed(1) + ' ' + u + ' vs L_msd = ' + r.l_msd.toFixed(1) + ' ' + u + '</text>' +

      '<polyline points="620,129 690,129 690,210" fill="none" stroke="' + aStroke + '" stroke-width="' + (isA ? '3' : '1.6') + '" marker-end="url(#lmArrGreen)"/>' +
      '<text x="698" y="122" font-size="11" font-weight="700" fill="' + aTxt + '">' + tYesA + '</text>' +
      '<rect x="575" y="214" width="265" height="84" rx="8" fill="' + aFill + '" stroke="' + aStroke + '" stroke-width="' + (isA ? '3' : '1.5') + '"/>' +
      '<text x="707" y="242" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + aTxt + '">' + tOutA1 + '</text>' +
      '<text x="707" y="264" text-anchor="middle" font-size="11" fill="' + aTxt + '">' + tOutA2 + '</text>' +
      '<text x="707" y="283" text-anchor="middle" font-size="10.5" fill="' + aTxt + '">Eq. (5.10): s &gt;= 1.8 sqrt(D tc)</text>' +

      '<polyline points="240,129 195,129 195,194" fill="none" stroke="' + g1NoStroke + '" stroke-width="' + (!isA ? '3' : '1.6') + '" marker-end="url(#lmArrG1No)"/>' +
      '<text x="195" y="120" text-anchor="middle" font-size="11" font-weight="700" fill="' + (!isA ? '#0f2744' : inactiveText) + '">' + tNoG1 + '</text>' +
      '<rect x="35" y="198" width="465" height="64" rx="8" fill="' + (!isA ? '#f8fafc' : inactiveFill) + '" stroke="' + g1NoStroke + '" stroke-width="' + (!isA ? '2' : '1.5') + '"/>' +
      '<text x="267" y="220" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + (!isA ? '#0f2744' : inactiveText) + '">' + tBox + '</text>' +
      '<text x="267" y="240" text-anchor="middle" font-size="11" fill="#334155">Lv = ' + r.l_v.toFixed(1) + ' ' + u + ' | Lno = ' + r.l_no.toFixed(1) + ' ' + u + ' | Lni = ' + r.l_ni.toFixed(1) + ' ' + u + '</text>' +
      '<text x="267" y="255" text-anchor="middle" font-size="10.5" fill="#475569">Shell ext clear of OD = ' + r.shell_box_ext.toFixed(1) + ' ' + u + ' (' + r.evaluation_mode + ')</text>' +

      '<line x1="267" y1="262" x2="267" y2="288" stroke="' + g1NoStroke + '" stroke-width="' + (!isA ? '2.5' : '1.5') + '" marker-end="url(#lmArrG1No)"/>' +

      '<rect x="75" y="292" width="385" height="50" rx="10" fill="' + (!isA ? '#eff6ff' : inactiveFill) + '" stroke="' + g1NoStroke + '" stroke-width="' + (!isA ? '2' : '1.5') + '"/>' +
      '<text x="267" y="314" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + (!isA ? '#0f2744' : inactiveText) + '">' + tG2 + '</text>' +
      '<text x="267" y="332" text-anchor="middle" font-size="10.5" fill="#475569">Fig. 4.13 (regardless of repad)</text>' +

      '<polyline points="170,342 170,378" fill="none" stroke="' + bStroke + '" stroke-width="' + (isB ? '3' : '1.6') + '" marker-end="url(#lmArrRed)"/>' +
      '<text x="160" y="366" text-anchor="end" font-size="11" font-weight="700" fill="' + bTxt + '">' + tYesB + '</text>' +
      '<rect x="20" y="382" width="385" height="80" rx="8" fill="' + bFill + '" stroke="' + bStroke + '" stroke-width="' + (isB ? '3' : '1.5') + '"/>' +
      '<text x="212" y="408" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + bTxt + '">' + tOutB1 + '</text>' +
      '<text x="212" y="428" text-anchor="middle" font-size="11" fill="' + bTxt + '">' + tOutB2 + '</text>' +
      '<text x="212" y="447" text-anchor="middle" font-size="10.5" fill="' + bTxt + '">2C.3.4 / 2C.5.7 Area + Weld Path Check</text>' +

      '<polyline points="380,342 620,342 620,378" fill="none" stroke="' + cStroke + '" stroke-width="' + (isC ? '3' : '1.6') + '" marker-end="url(#lmArrAmber)"/>' +
      '<text x="505" y="335" text-anchor="middle" font-size="11" font-weight="700" fill="' + cTxt + '">' + tNoC + '</text>' +
      '<rect x="430" y="382" width="410" height="80" rx="8" fill="' + cFill + '" stroke="' + cStroke + '" stroke-width="' + (isC ? '3' : '1.5') + '"/>' +
      '<text x="635" y="408" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + cTxt + '">' + tOutC1 + '</text>' +
      '<text x="635" y="428" text-anchor="middle" font-size="11" fill="' + cTxt + '">' + tOutC2 + '</text>' +
      '<text x="635" y="447" text-anchor="middle" font-size="11" font-weight="700" fill="' + cTxt + '">' + avgTxt + '</text>';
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
        [t("lm_gen_det_check"), (r.is_remote ? "s >= L_msd (Remote)" : "s < L_msd (Within Zone)") + " | s/L_msd = " + r.s_over_lmsd.toFixed(2) + "x", r.is_remote ? "pass" : "warn"],
        [t("lm_gen_det_geom"), compTxt + " -> " + discTxt, ""],
        [t("lm_gen_det_dbasis"), r.d_basis_note, ""],
        [t("lm_det_clauses"), r.governing_clauses, ""],
      ]);
      renderGeneralSvg(r);
      renderNotes([r.recommended_action, r.d_basis_note]);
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
      if (r.outcome_code === "OUTCOME_A_REMOTE_PART4") {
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
        setKpi(4, t("lm_kpi_lavg"), "min[L, " + r.l_v.toFixed(1) + "]", r.requires_annex_2c ? "Annex 2C" : "Para. 4.4.3.3");
      }

      const rows = [
        [t("lm_det_gate1"), (r.gate_1_remote ? ">= L_msd (Remote)" : "< L_msd (Near Nozzle)") + " | tc = " + fmtLen(r.t_c), r.gate_1_remote ? "pass" : "warn"],
        [t("lm_det_gate2"), r.gate_1_remote ? "N/A (Bypassed)" : (r.gate_2_in_box ? "Inside Fig. 4.13 Box" : "Outside Fig. 4.13 Box"), r.gate_2_in_box ? "fail" : ""],
        [t("lm_det_nozzle"), "di = " + fmtLen(r.nozzle_id) + " | Shell ext = " + fmtLen(r.shell_box_ext), ""],
        [t("lm_det_clauses"), r.governing_clauses, ""],
      ];
      if (r.l_vno != null && r.l_vni != null) {
        rows.push([t("lm_det_vavg"), "Lvno = " + fmtLen(r.l_vno) + " | Lvni = " + fmtLen(r.l_vni), ""]);
      }
      renderDetails(rows);
      renderFlowchartSvg(r);
      renderNotes([r.action_summary, r.ctp_averaging_note, r.repad_reminder]);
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
        r.l_avg_horizontal != null ? ("Clamped CTP L_avg = min[L, Lv] = " + fmtLen(r.l_avg_horizontal)) : "",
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
