(function () {
  "use strict";

  const Engine = window.NozzleEngine;
  const Portal = window.MKPortal;
  if (!Engine || !Portal) return;

  const $ = (id) => document.getElementById(id);
  const t = (key) => Portal.t(key);

  let currentMod = "proximity";
  let currentUnits = "SI";
  let lastState = { mod: "proximity", prox: null, vessel: null, mawp: null, piping: null };

  function numVal(id) {
    const el = $(id);
    if (!el || el.value.trim() === "") return null;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : null;
  }

  function unitLabels() {
    return currentUnits === "SI"
      ? { sys: "SI", len: "mm", area: "mm^2", stress: "MPa" }
      : { sys: "USC", len: "in.", area: "in.^2", stress: "ksi" };
  }

  function fmtLen(val, dec) {
    const ul = unitLabels();
    const d = dec != null ? dec : (currentUnits === "SI" ? 2 : 3);
    return val.toFixed(d) + " " + ul.len;
  }

  function fmtArea(val) {
    const ul = unitLabels();
    const d = currentUnits === "SI" ? 1 : 3;
    return val.toFixed(d) + " " + ul.area;
  }

  function fmtStress(val) {
    const ul = unitLabels();
    const d = currentUnits === "SI" ? 2 : 3;
    return val.toFixed(d) + " " + ul.stress;
  }

  function updateUnitLabels() {
    const ul = unitLabels();
    document.querySelectorAll(".unit-n-len").forEach((el) => (el.textContent = "(" + ul.len + ")"));
    document.querySelectorAll(".unit-n-stress").forEach((el) => (el.textContent = "(" + ul.stress + ")"));
    document.querySelectorAll(".seg-btn[data-nunit]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-nunit") === currentUnits);
    });
  }

  function scaleField(id, factor, dec) {
    const el = $(id);
    if (!el || el.value.trim() === "") return;
    const v = Number(el.value);
    if (Number.isFinite(v)) {
      el.value = (v * factor).toFixed(dec).replace(/\.?0+$/, "");
    }
  }

  function convertInputsForUnitSwitch(newUnit) {
    if (newUnit === currentUnits) return;
    const lenFactor = newUnit === "USC" ? 1.0 / Engine.IN_TO_MM : Engine.IN_TO_MM;
    const stressFactor = newUnit === "USC" ? 1.0 / Engine.MPA_PER_KSI : Engine.MPA_PER_KSI;

    const lenIds = [
      "noz_p_d_shell", "noz_p_t_nom", "noz_p_loss", "noz_p_fca", "noz_p_od", "noz_p_tn", "noz_p_te",
      "noz_p_dweld", "noz_p_radial", "noz_p_vert",
      "noz_v_d_shell", "noz_v_d_c", "noz_v_t", "noz_v_t_r", "noz_v_t_n", "noz_v_t_rn",
      "noz_v_h", "noz_v_t_i", "noz_v_t_e", "noz_v_d_p", "noz_v_w_n", "noz_v_w_p",
      "noz_v_w_h", "noz_v_w_ng", "noz_v_w_pg",
      "noz_b_d1", "noz_b_th_corr", "noz_b_th_req", "noz_b_tb_corr", "noz_b_tb_req",
      "noz_b_db", "noz_b_tr", "noz_b_dp", "noz_b_wn", "noz_b_wp",
    ];
    const stressIds = [
      "noz_v_sv", "noz_v_sn", "noz_v_sp", "noz_v_swp", "noz_v_swn", "noz_v_swng", "noz_v_swpg", "noz_v_swh",
      "noz_b_s", "noz_b_sw", "noz_b_sr",
    ];

    lenIds.forEach((id) => scaleField(id, lenFactor, 3));
    stressIds.forEach((id) => scaleField(id, stressFactor, 2));

    currentUnits = newUnit;
    updateUnitLabels();
    recalculate();
  }

  function switchModule(modName) {
    currentMod = modName;
    const map = {
      proximity: $("nozModProximity"),
      vessel: $("nozModVessel"),
      piping: $("nozModPiping"),
    };
    Object.keys(map).forEach((k) => {
      if (map[k]) map[k].classList.toggle("hidden", k !== modName);
    });
    document.querySelectorAll(".sub-tab[data-nmod]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-nmod") === modName);
    });
    recalculate();
  }

  function showError(msg) {
    const alert = $("nozMissingAlert");
    alert.textContent = msg;
    alert.classList.remove("hidden");
    $("nozResultsBody").classList.add("hidden");
    const badge = $("nozVerdictBadge");
    badge.className = "badge badge-warn";
    badge.textContent = t("s_verdict_err");
  }

  function clearError() {
    $("nozMissingAlert").classList.add("hidden");
    $("nozResultsBody").classList.remove("hidden");
  }

  function setKpi(idx, label, value, sub) {
    $("nozKpi" + idx + "Lbl").textContent = label;
    $("nozKpi" + idx + "Val").textContent = value;
    $("nozKpi" + idx + "Sub").textContent = sub;
  }

  function renderDetails(rows) {
    const list = $("nozDetailList");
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
    const list = $("nozResNotesList");
    list.innerHTML = "";
    notes.forEach((n) => {
      const li = document.createElement("li");
      li.textContent = n;
      list.appendChild(li);
    });
  }

  function setBadge(status, label) {
    const badge = $("nozVerdictBadge");
    badge.textContent = label;
    badge.className = "badge " + (status === "PASS" ? "badge-pass" : status === "WARN" ? "badge-warn" : "badge-fail");
  }

  function renderProximitySvg(r) {
    const svg = $("nozSvg");
    const ul = unitLabels();
    const badgeCol = r.in_reinforcement_zone ? "#b91c1c" : (r.is_remote ? "#166534" : "#b45309");
    const fillCol = r.in_reinforcement_zone ? "#fee2e2" : (r.is_remote ? "#dcfce7" : "#fef3c7");
    const flawX = r.in_reinforcement_zone ? 430 : (r.is_remote ? 680 : 545);
    svg.innerHTML =
      '<rect x="0" y="0" width="860" height="250" fill="#ffffff"/>' +
      '<rect x="40" y="132" width="780" height="44" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>' +
      '<rect x="260" y="34" width="140" height="162" fill="#f1f5f9" stroke="#0f2744" stroke-width="2"/>' +
      '<rect x="282" y="34" width="96" height="162" fill="#ffffff" stroke="#64748b" stroke-dasharray="4,3"/>' +
      '<rect x="220" y="114" width="220" height="18" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/>' +
      '<rect x="170" y="64" width="320" height="148" fill="none" stroke="#b45309" stroke-width="1.8" stroke-dasharray="6,4"/>' +
      '<text x="330" y="54" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">Fig. 4.13 Box: Lv = ' +
      r.l_v.toFixed(1) + ' ' + ul.len + ' | Lno = ' + r.l_no.toFixed(1) + ' | Lni = ' + r.l_ni.toFixed(1) + '</text>' +
      '<line x1="400" y1="226" x2="625" y2="226" stroke="#0f2744" stroke-width="2"/>' +
      '<line x1="400" y1="219" x2="400" y2="233" stroke="#0f2744" stroke-width="2"/>' +
      '<line x1="625" y1="219" x2="625" y2="233" stroke="#0f2744" stroke-width="2"/>' +
      '<text x="512" y="218" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f2744">L_msd = 1.8 sqrt(D tc) = ' +
      r.l_msd.toFixed(1) + ' ' + ul.len + '</text>' +
      '<circle cx="' + flawX + '" cy="132" r="9" fill="' + fillCol + '" stroke="' + badgeCol + '" stroke-width="2.5"/>' +
      '<text x="' + flawX + '" y="108" text-anchor="middle" font-size="11" font-weight="700" fill="' + badgeCol + '">Flaw (d_weld = ' +
      r.d_weld.toFixed(1) + ' ' + ul.len + ')</text>';
    $("nozSvgCap").textContent = t("noz_svg_prox_cap");
  }

  function renderVesselSvg(r, inp) {
    const svg = $("nozSvg");
    const ul = unitLabels();
    const ws = r.weld_strength;
    const p1 = ws ? (ws.pass_w11 ? "#166534" : "#b91c1c") : "#0f2744";
    const p2 = ws ? (ws.pass_w22 ? "#166534" : "#b91c1c") : "#0f2744";
    const p3 = ws ? (ws.pass_w33 ? "#166534" : "#b91c1c") : "#64748b";
    svg.innerHTML =
      '<rect x="0" y="0" width="860" height="250" fill="#ffffff"/>' +
      '<rect x="50" y="130" width="460" height="44" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>' +
      '<rect x="190" y="34" width="120" height="170" fill="#f8fafc" stroke="#0f2744" stroke-width="2"/>' +
      '<rect x="215" y="34" width="70" height="170" fill="#ffffff" stroke="#64748b" stroke-dasharray="4,3"/>' +
      (r.has_pad
        ? '<rect x="135" y="112" width="230" height="18" fill="#fde68a" stroke="#b45309" stroke-width="1.5"/><text x="250" y="104" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">Pad A5 = ' + r.a5.toFixed(1) + ' ' + ul.area + '</text>'
        : '<text x="250" y="104" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">Unpadded Integrally Reinforced</text>') +
      '<text x="95" y="156" text-anchor="middle" font-size="11" font-weight="700" fill="#0f2744">A1 = ' + r.a1.toFixed(1) + '</text>' +
      '<text x="250" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#0f2744">A2 = ' + r.a2.toFixed(1) + '</text>' +
      '<text x="250" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="#0f2744">A3 = ' + r.a3.toFixed(1) + ' | A4 = ' + (r.a41 + r.a42 + r.a43).toFixed(1) + ' ' + ul.area + '</text>' +
      '<line x1="540" y1="20" x2="540" y2="230" stroke="#cbd5e1" stroke-width="1"/>' +
      '<text x="700" y="45" text-anchor="middle" font-size="13" font-weight="700" fill="#0f2744">Weld Load Paths (' + (inp.nozzle_type === "set_in" ? "Fig. 2C.6" : "Fig. 2C.7") + ')</text>' +
      '<text x="700" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + p1 + '">Path 1-1: ' + (ws ? ws.w11_comp.toFixed(0) + ' / min(' + ws.w11_req.toFixed(0) + ', ' + ws.w_req.toFixed(0) + ')' : 'N/A') + '</text>' +
      '<text x="700" y="112" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + p2 + '">Path 2-2: ' + (ws ? ws.w22_comp.toFixed(0) + ' / min(' + ws.w22_req.toFixed(0) + ', ' + ws.w_req.toFixed(0) + ')' : 'N/A') + '</text>' +
      '<text x="700" y="144" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + p3 + '">Path 3-3: ' + (ws ? ws.w33_comp.toFixed(0) + ' / min(' + ws.w33_req.toFixed(0) + ', ' + ws.w_req.toFixed(0) + ')' : 'N/A') + '</text>' +
      '<text x="700" y="185" text-anchor="middle" font-size="12" font-weight="700" fill="#0f2744">RF = ' + r.reserve_factor.toFixed(3) + ' (' + r.area_verdict + ')</text>';
    $("nozSvgCap").textContent = t("noz_svg_vessel_cap");
  }

  function renderPipingSvg(r) {
    const svg = $("nozSvg");
    const ul = unitLabels();
    const passCol = r.verdict === "PASS" ? "#166534" : "#b91c1c";
    svg.innerHTML =
      '<rect x="0" y="0" width="860" height="250" fill="#ffffff"/>' +
      '<rect x="60" y="140" width="520" height="46" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>' +
      '<polygon points="280,140 365,140 420,42 335,42" fill="#f8fafc" stroke="#0f2744" stroke-width="2"/>' +
      (r.has_pad ? '<rect x="245" y="124" width="160" height="16" fill="#fde68a" stroke="#b45309" stroke-width="1.4"/>' : '') +
      '<text x="320" y="210" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f2744">d2 = ' + r.d_2.toFixed(1) + ' ' + ul.len + ' | L4 = ' + r.l_4.toFixed(1) + ' ' + ul.len + ' | beta = ' + r.beta_deg.toFixed(1) + ' deg</text>' +
      '<line x1="600" y1="20" x2="600" y2="230" stroke="#cbd5e1" stroke-width="1"/>' +
      '<text x="730" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="#0f2744">Para. 2C.5.7 Balance</text>' +
      '<text x="730" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#0f2744">A_r = ' + r.a_r.toFixed(1) + ' ' + ul.area + '</text>' +
      '<text x="730" y="132" text-anchor="middle" font-size="12" font-weight="700" fill="' + passCol + '">A_avail = ' + r.a_avail.toFixed(1) + ' ' + ul.area + '</text>' +
      '<text x="730" y="168" text-anchor="middle" font-size="12" font-weight="700" fill="' + passCol + '">RF = ' + r.reserve_factor.toFixed(3) + ' (' + r.verdict + ')</text>';
    $("nozSvgCap").textContent = t("noz_svg_piping_cap");
  }

  function runProximity() {
    const ul = unitLabels();
    const dShell = numVal("noz_p_d_shell");
    const tNom = numVal("noz_p_t_nom");
    const loss = numVal("noz_p_loss");
    const fca = numVal("noz_p_fca");
    const nozOd = numVal("noz_p_od");
    const tN = numVal("noz_p_tn");
    const tE = numVal("noz_p_te");
    const dWeld = numVal("noz_p_dweld");
    const inboxSel = $("noz_p_inbox").value;
    const radialCl = numVal("noz_p_radial");
    const vertOff = numVal("noz_p_vert");
    const insideShell = $("noz_p_surface").value === "int";

    if ([dShell, tNom, fca, nozOd, tN, tE, dWeld].some((x) => x === null)) {
      return showError(t("noz_err_inputs"));
    }

    try {
      const r = Engine.classifyNozzleProximity({
        d_shell: dShell,
        t_nom: tNom,
        loss: loss != null ? loss : 0.0,
        fca: fca,
        nozzle_od: nozOd,
        t_n: tN,
        t_e: tE,
        d_weld: dWeld,
        in_reinforcement_zone: inboxSel === "auto" ? null : (inboxSel === "true"),
        flaw_distance_from_cl: radialCl,
        flaw_vertical_offset_nozzle: vertOff,
        flaw_inside_shell: insideShell,
        unit_system: ul.sys,
      });
      clearError();
      lastState = { mod: "proximity", prox: r, vessel: lastState.vessel, mawp: lastState.mawp, piping: lastState.piping };
      $("nozResMeta").textContent = "Para. 5.4.2.2 Eq. (5.10) & Fig. 4.13 · " + ul.sys;

      if (r.in_reinforcement_zone) {
        setBadge("FAIL", t("noz_badge_zone"));
      } else if (r.is_remote) {
        setBadge("PASS", t("noz_badge_met"));
      } else {
        setBadge("WARN", t("noz_badge_not_met"));
      }

      setKpi(1, t("noz_kpi_lmsd"), fmtLen(r.l_msd), "tc = " + fmtLen(r.t_c));
      setKpi(2, t("noz_kpi_lv"), fmtLen(r.l_v), "dr = " + fmtLen(r.d_r));
      setKpi(3, t("noz_kpi_lnolni"), fmtLen(r.l_no, 1) + " / " + fmtLen(r.l_ni, 1), "Fig. 4.13");
      setKpi(4, t("noz_kpi_dweld"), fmtLen(r.d_weld), r.is_remote ? ">= L_msd" : "< L_msd");

      const ar = Portal.getLang() === "ar";
      renderDetails([
        [t("noz_det_path"), ar ? CalcNotesAr.nozzlePath(r) : r.governing_path, r.in_reinforcement_zone ? "fail" : (r.is_remote ? "pass" : "warn")],
        [t("noz_det_id_tn"), fmtLen(r.nozzle_id) + " / " + fmtLen(r.t_n), ""],
        [t("noz_det_clauses"), r.governing_clauses, ""],
        [t("noz_det_action"), ar ? CalcNotesAr.nozzleAction(r) : r.action_summary, ""],
      ]);
      renderProximitySvg(r);
      renderNotes(ar ? [CalcNotesAr.nozzleAveraging(r), CalcNotesAr.repad()] : [r.ctp_averaging_note, r.repad_reminder]);
    } catch (err) {
      showError(err.message);
    }
  }

  function runVessel() {
    const ul = unitLabels();
    const nt = $("noz_v_type").value;
    const st = $("noz_v_shell_type").value;
    const dShell = numVal("noz_v_d_shell");
    const dC = numVal("noz_v_d_c");
    const tShell = numVal("noz_v_t");
    const tR = numVal("noz_v_t_r");
    const tN = numVal("noz_v_t_n");
    const tRn = numVal("noz_v_t_rn");
    const h = numVal("noz_v_h");
    const tI = numVal("noz_v_t_i");
    const tE = numVal("noz_v_t_e");
    const dP = numVal("noz_v_d_p");
    const wN = numVal("noz_v_w_n");
    const wP = numVal("noz_v_w_p");
    const wH = numVal("noz_v_w_h");
    const wNg = numVal("noz_v_w_ng");
    const wPg = numVal("noz_v_w_pg");
    const sV = numVal("noz_v_sv");
    const sN = numVal("noz_v_sn");
    const sP = numVal("noz_v_sp");
    const sWp = numVal("noz_v_swp");
    const sWn = numVal("noz_v_swn");
    const sWng = numVal("noz_v_swng");
    const sWpg = numVal("noz_v_swpg");
    const sWh = numVal("noz_v_swh");
    const fFactor = numVal("noz_v_f");
    const e1 = numVal("noz_v_e1");
    const jR = numVal("noz_v_jr");
    const checkWeld = $("noz_v_check_weld").value === "yes";

    if ([dShell, dC, tShell, tR, tN, tRn, h, tE, dP, wN, wP, wH, sV, sN, sP, fFactor, e1, jR].some((x) => x === null)) {
      return showError(t("noz_err_inputs"));
    }

    try {
      const commonOpts = {
        d_shell: dShell,
        shell_type: st,
        d_c: dC,
        t: tShell,
        t_r: tR,
        t_n: tN,
        t_rn: tRn,
        t_i: tI,
        h: h,
        t_e: tE,
        d_p: dP,
        w_n: wN,
        w_p: wP,
        w_h: wH,
        w_ng: wNg,
        w_pg: wPg,
        f_factor: fFactor,
        e_1: e1,
        j_r: jR,
        s_v: sV,
        s_n: sN,
        s_p: sP,
        s_wp: sWp,
        s_wn: sWn,
        s_wpg: sWpg,
        s_wng: sWng,
        s_wh: sWh,
        nozzle_type: nt,
        include_weld_strength: true,
        require_weld_strength: checkWeld,
        unit_system: ul.sys,
      };
      const r = Engine.evaluateVesselNozzleArea(commonOpts);
      const mawp = Engine.solveNozzleMawp(commonOpts);
      clearError();
      lastState = { mod: "vessel", prox: lastState.prox, vessel: r, mawp: mawp, piping: lastState.piping };
      $("nozResMeta").textContent = "Para. 2C.3.4 Eqs. (2C.91)-(2C.138) · " + ul.sys;

      const ws = r.weld_strength;
      const effectiveVerdict = (!r.has_pad && checkWeld && r.area_verdict === "PASS" && ws && ws.verdict === "FAIL")
        ? "FAIL"
        : r.verdict;
      setBadge(effectiveVerdict === "PASS" ? "PASS" : "FAIL", effectiveVerdict + " (RF " + r.reserve_factor.toFixed(3) + ")");

      setKpi(1, t("noz_kpi_areq"), fmtArea(r.a_req), "fr1=" + r.f_r1.toFixed(3) + ", fr4=" + r.f_r4.toFixed(3));
      setKpi(2, t("noz_kpi_aavail"), fmtArea(r.a_avail), "A1=" + r.a1.toFixed(1) + ", A2=" + r.a2.toFixed(1) + ", A5=" + r.a5.toFixed(1));
      setKpi(3, t("noz_kpi_weld"), ws ? ws.w_comp.toFixed(0) : "N/A", ws ? ("W_req=" + ws.w_req.toFixed(0) + " (" + ws.verdict + ")") : "");
      setKpi(4, t("noz_kpi_mawp"), fmtStress(mawp.mawp_nozzle), mawp.governing_criterion);

      const rows = [
        [t("noz_det_area_split"), "A1=" + r.a1.toFixed(2) + ", A2=" + r.a2.toFixed(2) + ", A3=" + r.a3.toFixed(2) + ", A5=" + r.a5.toFixed(2) + ", Welds=" + (r.a41 + r.a42 + r.a43).toFixed(2), r.area_verdict === "PASS" ? "pass" : "fail"],
        [t("noz_det_weld_paths"), ws ? ("W11=" + ws.w11_comp.toFixed(0) + " (" + (ws.pass_w11 ? "OK" : "FAIL") + "), W22=" + ws.w22_comp.toFixed(0) + " (" + (ws.pass_w22 ? "OK" : "FAIL") + "), W33=" + ws.w33_comp.toFixed(0) + " (" + (ws.pass_w33 ? "OK" : "FAIL") + ")") : "N/A", ws && ws.verdict === "PASS" ? "pass" : "fail"],
        [t("noz_det_mawp_cmp"), fmtStress(mawp.mawp_nozzle) + " (Area-Only: " + fmtStress(mawp.mawp_area_only) + ", tr=" + fmtLen(mawp.t_r_at_mawp) + ", trn=" + fmtLen(mawp.t_rn_at_mawp) + ")", mawp.mawp_nozzle > 0 ? "" : "fail"],
      ];
      const ar = Portal.getLang() === "ar";
      if (r.opening_limit_note) {
        rows.push([t("noz_det_open_lim"), ar ? CalcNotesAr.openingLimit(r, dC) : r.opening_limit_note, r.opening_limit_ok ? "pass" : "fail"]);
      }
      renderDetails(rows);
      renderVesselSvg(r, commonOpts);

      const notes = [ar ? CalcNotesAr.weldPath(r) : r.weld_load_path_note, r.governing_clauses];
      if (r.shell_deficit_warning) notes.unshift(ar ? CalcNotesAr.shellDeficit() : r.shell_deficit_warning);
      renderNotes(notes);
    } catch (err) {
      showError(err.message);
    }
  }

  function runPiping() {
    const ul = unitLabels();
    const d1 = numVal("noz_b_d1");
    const thCorr = numVal("noz_b_th_corr");
    const thReq = numVal("noz_b_th_req");
    const tbCorr = numVal("noz_b_tb_corr");
    const tbReq = numVal("noz_b_tb_req");
    const dB = numVal("noz_b_db");
    const tRPad = numVal("noz_b_tr");
    const dP = numVal("noz_b_dp");
    const wN = numVal("noz_b_wn");
    const wP = numVal("noz_b_wp");
    const beta = numVal("noz_b_beta");
    const sPipe = numVal("noz_b_s");
    const sW = numVal("noz_b_sw");
    const sR = numVal("noz_b_sr");

    if ([d1, thCorr, thReq, tbCorr, tbReq, dB, tRPad, dP, wN, wP, beta, sPipe, sW, sR].some((x) => x === null)) {
      return showError(t("noz_err_inputs"));
    }

    try {
      const r = Engine.evaluatePipingBranchArea({
        d_1: d1,
        t_h_corr: thCorr,
        t_h_req: thReq,
        t_b_corr: tbCorr,
        t_b_req: tbReq,
        d_b: dB,
        t_r_pad: tRPad,
        d_p: dP,
        w_n: wN,
        w_p: wP,
        beta_deg: beta,
        s_pipe: sPipe,
        s_w: sW,
        s_r: sR,
        unit_system: ul.sys,
      });
      clearError();
      lastState = { mod: "piping", prox: lastState.prox, vessel: lastState.vessel, mawp: lastState.mawp, piping: r };
      $("nozResMeta").textContent = "Para. 2C.5.7 Eqs. (2C.158)-(2C.169) · " + ul.sys;
      setBadge(r.verdict, r.verdict + " (RF " + r.reserve_factor.toFixed(3) + ")");

      setKpi(1, t("noz_kpi_ar_pipe"), fmtArea(r.a_r), "beta=" + r.beta_deg.toFixed(1) + " deg");
      setKpi(2, t("noz_kpi_aavail_pipe"), fmtArea(r.a_avail), "A2=" + r.a2.toFixed(1) + ", A3=" + r.a3.toFixed(1));
      setKpi(3, t("noz_kpi_a4_pipe"), fmtArea(r.a4), "A41=" + r.a41.toFixed(1) + ", A42=" + r.a42.toFixed(1) + ", A43=" + r.a43.toFixed(1));
      setKpi(4, t("noz_kpi_d2l4"), fmtLen(r.d_2, 1) + " / " + fmtLen(r.l_4, 1), "fw=" + r.f_w.toFixed(3) + ", fr=" + r.f_r.toFixed(3));

      renderDetails([
        [t("noz_det_pad_status"), r.has_pad ? "Padded (A43 > 0)" : "Unpadded", ""],
        [t("noz_det_clauses"), r.governing_clauses, ""],
      ]);
      renderPipingSvg(r);
      renderNotes(Portal.getLang() === "ar" ? [CalcNotesAr.piping()] : [
        "API 579-1 (2021) Para. 2C.5.7 / ASME B31.3 branch reinforcement: verify header and branch required thickness t_h and t_b per Para. 2C.5.3.",
      ]);
    } catch (err) {
      showError(err.message);
    }
  }

  function recalculate() {
    if (currentMod === "proximity") return runProximity();
    if (currentMod === "vessel") return runVessel();
    return runPiping();
  }

  function setSiBase() {
    if (currentUnits !== "SI") {
      currentUnits = "SI";
      updateUnitLabels();
    }
    $("noz_p_d_shell").value = "1500";
    $("noz_p_t_nom").value = "22";
    $("noz_p_loss").value = "0";
    $("noz_p_fca").value = "2";
    $("noz_p_od").value = "219.1";
    $("noz_p_tn").value = "12.7";
    $("noz_p_te").value = "16";
    $("noz_p_dweld").value = "45";
    $("noz_p_inbox").value = "true";
    $("noz_p_radial").value = "";
    $("noz_p_vert").value = "";
    $("noz_p_surface").value = "ext";

    $("noz_v_type").value = "set_in";
    $("noz_v_shell_type").value = "cylindrical";
    $("noz_v_d_shell").value = "1500";
    $("noz_v_d_c").value = "200";
    $("noz_v_t").value = "22";
    $("noz_v_t_r").value = "15";
    $("noz_v_t_n").value = "12";
    $("noz_v_t_rn").value = "5";
    $("noz_v_h").value = "0";
    $("noz_v_t_i").value = "";
    $("noz_v_t_e").value = "14";
    $("noz_v_d_p").value = "380";
    $("noz_v_w_n").value = "10";
    $("noz_v_w_p").value = "10";
    $("noz_v_w_h").value = "0";
    $("noz_v_w_ng").value = "";
    $("noz_v_w_pg").value = "";
    $("noz_v_sv").value = "138";
    $("noz_v_sn").value = "138";
    $("noz_v_sp").value = "138";
    $("noz_v_swp").value = "";
    $("noz_v_swn").value = "";
    $("noz_v_swng").value = "";
    $("noz_v_swpg").value = "";
    $("noz_v_swh").value = "";
    $("noz_v_f").value = "1.0";
    $("noz_v_e1").value = "1.0";
    $("noz_v_jr").value = "1.0";
    $("noz_v_check_weld").value = "yes";

    $("noz_b_d1").value = "100";
    $("noz_b_th_corr").value = "14";
    $("noz_b_th_req").value = "10";
    $("noz_b_tb_corr").value = "11";
    $("noz_b_tb_req").value = "5";
    $("noz_b_db").value = "114.3";
    $("noz_b_tr").value = "10";
    $("noz_b_dp").value = "220";
    $("noz_b_wn").value = "8";
    $("noz_b_wp").value = "8";
    $("noz_b_beta").value = "90";
    $("noz_b_s").value = "138";
    $("noz_b_sw").value = "138";
    $("noz_b_sr").value = "138";
  }

  function applyPreset(key) {
    setSiBase();
    if (key === "remote_part4") {
      $("noz_p_dweld").value = "350";
      $("noz_p_inbox").value = "false";
      switchModule("proximity");
      return;
    }
    if (key === "inside_zone_pad") {
      $("noz_p_dweld").value = "35";
      $("noz_p_inbox").value = "true";
      switchModule("vessel");
      return;
    }
    if (key === "bad_pad_weld") {
      $("noz_v_t_r").value = "18";
      $("noz_v_t_e").value = "18";
      $("noz_v_d_p").value = "420";
      $("noz_v_w_n").value = "2";
      $("noz_v_w_p").value = "1";
      $("noz_v_w_ng").value = "2";
      $("noz_v_w_pg").value = "1";
      switchModule("vessel");
      return;
    }
    if (key === "piping_oblique") {
      $("noz_b_d1").value = "150";
      $("noz_b_th_corr").value = "10";
      $("noz_b_th_req").value = "9.5";
      $("noz_b_tb_corr").value = "8";
      $("noz_b_tb_req").value = "6";
      $("noz_b_db").value = "168.3";
      $("noz_b_tr").value = "0";
      $("noz_b_dp").value = "0";
      $("noz_b_wn").value = "6";
      $("noz_b_wp").value = "0";
      $("noz_b_beta").value = "60";
      switchModule("piping");
      return;
    }
    recalculate();
  }

  function copySummary() {
    const ul = unitLabels();
    const lines = ["API 579-1 (2021) Nozzle L_msd & Annex 2C Summary (" + ul.sys + ")"];
    if (currentMod === "proximity" && lastState.prox) {
      const r = lastState.prox;
      lines.push(
        "L_msd = " + fmtLen(r.l_msd) + " | d_weld = " + fmtLen(r.d_weld) + " | Path: " + r.governing_path,
        "L_v = " + fmtLen(r.l_v) + " | L_no = " + fmtLen(r.l_no) + " | L_ni = " + fmtLen(r.l_ni),
        r.action_summary
      );
    } else if (currentMod === "vessel" && lastState.vessel) {
      const r = lastState.vessel;
      const m = lastState.mawp;
      lines.push(
        "Type: " + r.nozzle_type + " | Padded: " + (r.has_pad ? "Yes" : "No") + " | Verdict: " + r.verdict + " (RF " + r.reserve_factor.toFixed(3) + ")",
        "A_req = " + fmtArea(r.a_req) + " | A_avail = " + fmtArea(r.a_avail) + (r.weld_strength ? (" | W_comp = " + r.weld_strength.w_comp.toFixed(1) + " / W_req = " + r.weld_strength.w_req.toFixed(1)) : ""),
        m ? ("Iterative MAWP: " + fmtStress(m.mawp_nozzle) + " (" + m.governing_criterion + ")") : ""
      );
    } else if (currentMod === "piping" && lastState.piping) {
      const r = lastState.piping;
      lines.push(
        "Angle: " + r.beta_deg.toFixed(1) + " deg | Verdict: " + r.verdict + " (RF " + r.reserve_factor.toFixed(3) + ")",
        "A_r = " + fmtArea(r.a_r) + " | A_avail = " + fmtArea(r.a_avail) + " (A2=" + r.a2.toFixed(2) + ", A3=" + r.a3.toFixed(2) + ", A4=" + r.a4.toFixed(2) + ")"
      );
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

  // Event wiring
  document.querySelectorAll(".seg-btn[data-nunit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      convertInputsForUnitSwitch(btn.getAttribute("data-nunit"));
    });
  });

  document.querySelectorAll(".sub-tab[data-nmod]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchModule(btn.getAttribute("data-nmod"));
    });
  });

  document.querySelectorAll("#nozzleToolPanel .n-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyPreset(btn.getAttribute("data-npreset"));
    });
  });

  $("nozzleForm").addEventListener("input", recalculate);
  $("nozzleForm").addEventListener("change", recalculate);
  $("nozCopyBtn").addEventListener("click", copySummary);
  $("nozPrintBtn").addEventListener("click", () => window.print());

  Portal.onLangChange(() => {
    recalculate();
  });

  setSiBase();
  switchModule("proximity");
})();
