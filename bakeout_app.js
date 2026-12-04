(function () {
  "use strict";

  const Engine = window.BakeoutEngine;
  const Portal = window.MKPortal;
  if (!Engine || !Portal) return;

  const $ = (id) => document.getElementById(id);
  const t = (key) => Portal.t(key);

  let currentMod = "params";
  let currentUnits = "SI";
  let lastState = { params: null, bands: null, cycle: null };

  function numVal(id) {
    const el = $(id);
    if (!el || el.value.trim() === "") return null;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : null;
  }

  function fmtLen(mmVal) {
    const inVal = mmVal / Engine.MM_PER_IN;
    return currentUnits === "SI"
      ? { main: mmVal.toFixed(1) + " mm", sub: inVal.toFixed(2) + " in." }
      : { main: inVal.toFixed(2) + " in.", sub: mmVal.toFixed(1) + " mm" };
  }

  function fmtTemp(cVal) {
    const fVal = Engine.cToF(cVal);
    return currentUnits === "SI"
      ? { main: cVal.toFixed(0) + " °C", sub: fVal.toFixed(0) + " °F" }
      : { main: fVal.toFixed(0) + " °F", sub: cVal.toFixed(0) + " °C" };
  }

  function fmtTempStr(cVal) {
    const fVal = Engine.cToF(cVal);
    return currentUnits === "SI"
      ? cVal.toFixed(0) + " °C (" + fVal.toFixed(0) + " °F)"
      : fVal.toFixed(0) + " °F (" + cVal.toFixed(0) + " °C)";
  }

  function fmtRateStr(cHr) {
    const fHr = cHr * 1.8;
    return currentUnits === "SI"
      ? cHr.toFixed(1) + " °C/hr (" + fHr.toFixed(1) + " °F/hr)"
      : fHr.toFixed(1) + " °F/hr (" + cHr.toFixed(1) + " °C/hr)";
  }

  function updateUnitLabels() {
    const isSi = currentUnits === "SI";
    document.querySelectorAll(".unit-b-len").forEach((el) => (el.textContent = isSi ? "(mm)" : "(in.)"));
    document.querySelectorAll(".unit-b-temp").forEach((el) => (el.textContent = isSi ? "(°C)" : "(°F)"));
    document.querySelectorAll(".unit-b-rate").forEach((el) => (el.textContent = isSi ? "(°C/hr)" : "(°F/hr)"));

    document.querySelectorAll(".seg-btn[data-bunit]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-bunit") === currentUnits);
    });
  }

  function scaleLen(id, toUsc) {
    const el = $(id);
    if (!el || el.value.trim() === "") return;
    const v = Number(el.value);
    if (Number.isFinite(v)) {
      const nv = toUsc ? v / Engine.MM_PER_IN : v * Engine.MM_PER_IN;
      el.value = nv.toFixed(2).replace(/\.?0+$/, "");
    }
  }

  function scaleTemp(id, toUsc) {
    const el = $(id);
    if (!el || el.value.trim() === "") return;
    const v = Number(el.value);
    if (Number.isFinite(v)) {
      const nv = toUsc ? Engine.cToF(v) : Engine.fToC(v);
      el.value = nv.toFixed(0);
    }
  }

  function scaleRate(id, toUsc) {
    const el = $(id);
    if (!el || el.value.trim() === "") return;
    const v = Number(el.value);
    if (Number.isFinite(v)) {
      const nv = toUsc ? v * 1.8 : v / 1.8;
      el.value = nv.toFixed(0);
    }
  }

  function convertInputsForUnitSwitch(newUnit) {
    if (newUnit === currentUnits) return;
    const toUsc = newUnit === "USC";
    ["b_wall_t", "b_bd_r", "b_bd_t", "b_bd_w", "b_bd_depth"].forEach((id) => scaleLen(id, toUsc));
    ["b_targ", "b_cap", "b_cy_targ", "b_cy_amb", "b_cy_pre"].forEach((id) => scaleTemp(id, toUsc));
    ["b_cy_hrate", "b_cy_crate"].forEach((id) => scaleRate(id, toUsc));

    currentUnits = newUnit;
    updateUnitLabels();
    recalculate();
  }

  function switchModule(modName) {
    currentMod = modName;
    const mods = {
      params: "bModParams",
      bands: "bModBands",
      cycle: "bModCycle",
    };
    Object.keys(mods).forEach((k) => {
      const card = $(mods[k]);
      if (card) card.classList.toggle("hidden", k !== currentMod);
    });
    document.querySelectorAll(".sub-tab[data-bmod]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-bmod") === currentMod);
    });
    recalculate();
  }

  function setBadge(cls, text) {
    const badge = $("bVerdictBadge");
    badge.textContent = text;
    badge.className = "badge " + cls;
  }

  function setKpi(idx, label, value, sub) {
    $("bKpi" + idx + "Lbl").textContent = label;
    $("bKpi" + idx + "Val").textContent = value;
    $("bKpi" + idx + "Sub").textContent = sub || "";
  }

  function renderDetails(rows) {
    const list = $("bDetailList");
    list.innerHTML = "";
    rows.forEach((row) => {
      const div = document.createElement("div");
      div.className = "detail-row";
      const lbl = document.createElement("span");
      lbl.textContent = row.label;
      const val = document.createElement(row.mono ? "strong" : "span");
      if (!row.mono) val.className = "detail-note";
      if (row.ltr) val.setAttribute("dir", "ltr");
      val.textContent = row.value;
      div.appendChild(lbl);
      div.appendChild(val);
      list.appendChild(div);
    });
  }

  function renderNotes(items) {
    const ul = $("bResNotesList");
    ul.innerHTML = "";
    items.forEach((txt) => {
      const li = document.createElement("li");
      li.textContent = txt;
      ul.appendChild(li);
    });
  }

  function showError(msg) {
    setBadge("badge-fail", t("s_verdict_err"));
    $("bMissingAlert").textContent = msg;
    $("bMissingAlert").classList.remove("hidden");
    $("bResultsBody").classList.add("hidden");
  }

  function translateParamGuardrail(gc) {
    switch (gc.code) {
      case "over_400":
        return t("b_gr_over_400").replace("{tc}", gc.tc).replace("{tf}", gc.tf);
      case "over_mat_cap":
        return t("b_gr_over_cap").replace("{tc}", gc.tc).replace("{tf}", gc.tf).replace("{capC}", gc.capC).replace("{capF}", gc.capF);
      case "below_min":
        return t("b_gr_below_min").replace("{tc}", gc.tc).replace("{tf}", gc.tf).replace("{minC}", gc.minC).replace("{minF}", gc.minF);
      case "pwht_cap_fail":
        return t("b_gr_pwht_fail").replace("{capC}", gc.capC).replace("{minC}", gc.minC);
      case "pwht_cap_warn":
        return t("b_gr_pwht_warn").replace("{tc}", gc.tc).replace("{capC}", gc.capC).replace("{limC}", gc.limC);
      case "short_hold":
        return t("b_gr_short_hold").replace("{hr}", gc.hr);
      case "crmo_guard":
        return t("b_gr_crmo");
      case "clad_guard":
        return t("b_gr_clad");
      case "lining_trap":
        return t("b_gr_lining");
      case "timing_before":
        return t("b_gr_timing_before");
      case "timing_after":
        return t("b_gr_timing_after");
      case "eq_a106_thin":
        return t("b_gr_a106_thin");
      case "eq_screen":
        return t("b_gr_eq_" + gc.eq);
      case "wps_var":
        return t("b_gr_wps");
      case "pwht_amine":
        return t("b_gr_pwht_amine");
      case "pwht_general":
        return t("b_gr_pwht_gen");
      case "fick_basis":
        return t("b_gr_fick");
      case "blister_note":
        return t("b_gr_blister");
      default:
        return "";
    }
  }

  function renderBandSvg(b) {
    const svg = $("bBandSvg");
    if (!svg) return;
    const cx = 315;
    const maxDrawW = 540;
    const scale = maxDrawW / Math.max(b.gradient_control_band_mm, 1);
    const wPx = Math.max(10, b.weld_width_mm * scale);
    const sbPx = Math.max(wPx + 24, b.soak_band_mm * scale);
    const hbPx = Math.max(sbPx + 36, b.heated_band_mm * scale);
    const gcbPx = Math.max(hbPx + 40, b.gradient_control_band_mm * scale);
    const fmtShort = (mm) => (currentUnits === "SI" ? mm.toFixed(0) + " mm" : (mm / Engine.MM_PER_IN).toFixed(2) + " in.");
    const wallY = 135;
    const wallH = 38;
    const ringCx = 740;
    const ringCy = 150;
    const ringR = 68;
    let tcDots = "";
    for (let i = 0; i < b.min_sb_tcs; i++) {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / b.min_sb_tcs;
      const dx = ringCx + ringR * Math.cos(ang);
      const dy = ringCy + ringR * Math.sin(ang);
      tcDots += '<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="5" fill="#0f172a" stroke="#ffffff" stroke-width="1.5"/>';
    }

    svg.innerHTML =
      '<rect x="0" y="0" width="860" height="300" fill="#ffffff"/>' +
      '<rect x="' + (cx - gcbPx / 2).toFixed(1) + '" y="' + (wallY - 24) + '" width="' + gcbPx.toFixed(1) + '" height="24" fill="#f4f7fb" stroke="#94a3b8" stroke-dasharray="5,3"/>' +
      '<text x="' + cx + '" y="' + (wallY - 30) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">GCB = ' + fmtShort(b.gradient_control_band_mm) + ' (R = 2 to 4 F*ft^2*hr/BTU [0.35 to 0.70 C*m^2/W])</text>' +
      '<rect x="' + (cx - hbPx / 2).toFixed(1) + '" y="' + (wallY - 12) + '" width="' + hbPx.toFixed(1) + '" height="12" fill="#fef3c7" stroke="#b45309" stroke-width="1.5"/>' +
      '<text x="' + cx + '" y="' + (wallY - 58) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#92400e">HB = ' + fmtShort(b.heated_band_mm) + ' (Edge >= 150 C, 2 TCs min)</text>' +
      '<rect x="35" y="' + wallY + '" width="560" height="' + wallH + '" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.5"/>' +
      '<rect x="' + (cx - sbPx / 2).toFixed(1) + '" y="' + wallY + '" width="' + sbPx.toFixed(1) + '" height="' + wallH + '" fill="#fde68a" fill-opacity="0.75" stroke="#b45309" stroke-dasharray="4,2"/>' +
      '<polygon points="' + (cx - wPx / 2).toFixed(1) + ',' + wallY + ' ' + (cx + wPx / 2).toFixed(1) + ',' + wallY + ' ' + (cx + wPx / 3).toFixed(1) + ',' + (wallY + wallH) + ' ' + (cx - wPx / 3).toFixed(1) + ',' + (wallY + wallH) + '" fill="#0369a1"/>' +
      '<text x="' + cx + '" y="' + (wallY + wallH / 2 + 4) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">W</text>' +
      '<text x="' + cx + '" y="' + (wallY + wallH + 26) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">SB = ' + fmtShort(b.soak_band_mm) + ' (315 to 350 C, ' + b.min_sb_tcs + ' TCs min)</text>' +
      '<text x="' + cx + '" y="' + (wallY + wallH + 50) + '" text-anchor="middle" font-size="10.5" fill="#1e293b">Axial Decay: 1.8 sqrt(Rt) = ' + fmtShort(b.beta_18_mm) + ' | 2.5 sqrt(Rt) = ' + fmtShort(b.beta_25_mm) + '</text>' +
      '<circle cx="' + (cx - sbPx / 2).toFixed(1) + '" cy="' + wallY + '" r="4.5" fill="#0f172a"/>' +
      '<circle cx="' + (cx + sbPx / 2).toFixed(1) + '" cy="' + wallY + '" r="4.5" fill="#0f172a"/>' +
      '<circle cx="' + (cx - hbPx / 2).toFixed(1) + '" cy="' + wallY + '" r="4.5" fill="#b45309"/>' +
      '<circle cx="' + (cx + hbPx / 2).toFixed(1) + '" cy="' + wallY + '" r="4.5" fill="#b45309"/>' +
      '<text x="' + cx + '" y="274" text-anchor="middle" font-size="10" fill="#52637a">SB edge TCs (Navy) | HB edge TCs (Amber) | AWS D10.10-2021 Sec. 6.1.3 wider SB</text>' +
      '<line x1="620" y1="20" x2="620" y2="280" stroke="#cbd5e1" stroke-width="1"/>' +
      '<text x="' + ringCx + '" y="38" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">SB Edge TCs (' + b.min_sb_tcs + ' Min)</text>' +
      '<circle cx="' + ringCx + '" cy="' + ringCy + '" r="' + ringR + '" fill="none" stroke="#0f172a" stroke-width="8" stroke-opacity="0.15"/>' +
      '<circle cx="' + ringCx + '" cy="' + ringCy + '" r="' + ringR + '" fill="none" stroke="#0f172a" stroke-width="2"/>' +
      tcDots +
      '<text x="' + ringCx + '" y="264" text-anchor="middle" font-size="10" fill="#52637a">+ ' + b.min_hb_tcs + ' HB Edge TCs = ' + b.total_min_tcs + ' Total</text>';
  }

  function renderCycleSvg(c) {
    const svg = $("bCycleSvg");
    if (!svg) return;
    const dispT = (cVal) => (currentUnits === "SI" ? cVal.toFixed(0) + " C" : Engine.cToF(cVal).toFixed(0) + " F");
    svg.innerHTML =
      '<rect x="0" y="0" width="860" height="220" fill="#ffffff"/>' +
      '<line x1="60" y1="180" x2="820" y2="180" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<line x1="60" y1="25" x2="60" y2="180" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<polyline points="60,165 210,55 445,55 570,115 720,115 805,165" fill="none" stroke="#0f172a" stroke-width="3"/>' +
      '<circle cx="210" cy="55" r="4.5" fill="#0369a1"/>' +
      '<circle cx="445" cy="55" r="4.5" fill="#0369a1"/>' +
      '<circle cx="570" cy="115" r="4.5" fill="#0f172a"/>' +
      '<circle cx="720" cy="115" r="4.5" fill="#0f172a"/>' +
      '<text x="60" y="198" text-anchor="middle" font-size="10" fill="#1e293b">Start (' + dispT(c.ambient_temp_c) + ')</text>' +
      '<text x="132" y="96" text-anchor="middle" font-size="10" fill="#0f172a">' + c.heat_up_hr.toFixed(2) + ' hr</text>' +
      '<text x="328" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#0369a1">Hold: ' + dispT(c.target_temp_c) + ' x ' + c.soak_hr.toFixed(1) + ' hr (&lt; 400 C)</text>' +
      '<text x="518" y="76" text-anchor="middle" font-size="10" fill="#0f172a">' + c.cool_to_preheat_hr.toFixed(2) + ' hr</text>' +
      '<text x="645" y="104" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">Preheat ' + dispT(c.preheat_temp_c) + ' + Weld</text>' +
      '<text x="645" y="136" text-anchor="middle" font-size="9.5" fill="#52637a">(UT/WFMT/PT Blister Check)</text>' +
      '<text x="765" y="198" text-anchor="middle" font-size="10" fill="#52637a">Delayed NDE (24-72 hr)</text>';
  }

  function recalculate() {
    updateUnitLabels();
    const modTag = {
      params: "NACE SP0296 Para. 4.3 · API 945 Sec. 6.4.3",
      bands: "AWS D10.10-2021 Sec. 6.1.3 / Table 6.5 · WRC 452",
      cycle: "Field Practice · ASME PCC-2 Art. 210-5.2",
    }[currentMod];
    $("bResMeta").textContent = modTag + " · " + currentUnits;
    $("bBandSvgWrap").classList.toggle("hidden", currentMod !== "bands");
    $("bCycleSvgWrap").classList.toggle("hidden", currentMod !== "cycle");

    if (currentMod === "params") {
      const tVal = numVal("b_wall_t");
      const targ = numVal("b_targ");
      const hold = numVal("b_hold");
      const cap = numVal("b_cap");
      if (tVal === null || tVal <= 0 || targ === null || hold === null || hold <= 0) {
        showError(t("b_err_params"));
        return;
      }

      let r;
      try {
        r = Engine.computeBakeoutParameters({
          wall_thickness: tVal,
          material_group: $("b_mat").value,
          service_mechanism: $("b_srv").value,
          units: currentUnits,
          hold_hours: hold,
          target_temp: targ,
          h2_concentration_measured: $("b_meas").value === "yes",
          tempering_or_pwht_temp: cap,
          equipment_type: $("b_eq").value,
          lining_present: $("b_lin").value === "yes",
          severe_charging_or_gouging: $("b_prep").value === "severe",
        });
      } catch (err) {
        showError(err.message);
        return;
      }

      lastState.params = r;
      $("bMissingAlert").classList.add("hidden");
      $("bResultsBody").classList.remove("hidden");

      if (r.verdict === "FAIL") setBadge("badge-fail", t("b_verdict_fail"));
      else if (r.verdict === "WARN") setBadge("badge-warn", t("b_verdict_warn"));
      else setBadge("badge-pass", t("b_verdict_pass"));

      const targFmt = fmtTemp(r.target_temp_c);
      const capFmt = fmtTemp(r.hard_cap_c);
      setKpi(1, t("b_kpi_targ"), targFmt.main, targFmt.sub + " (315-350 °C)");
      setKpi(2, t("b_kpi_cap"), capFmt.main, capFmt.sub + " (< 400 °C)");
      setKpi(3, t("b_kpi_hold"), r.hold_hours.toFixed(1) + " hr", r.hold_minutes.toFixed(0) + " min (NACE Para. 4.3)");
      setKpi(
        4,
        t("b_kpi_timing"),
        r.joint_prep_timing === "BEFORE_JOINT_PREP" ? t("b_val_before") : t("b_val_after"),
        r.bakeout_required_screening ? t("b_req_yes") : t("b_req_screen")
      );

      renderDetails([
        { label: t("b_det_basis"), value: t("b_val_service_driven"), mono: false, ltr: false },
        { label: t("b_det_mat"), value: $("b_mat").options[$("b_mat").selectedIndex].text, mono: false, ltr: false },
        { label: t("b_det_srv"), value: $("b_srv").options[$("b_srv").selectedIndex].text, mono: false, ltr: false },
      ]);

      const noteTexts = r.guardrail_codes.map(translateParamGuardrail).filter(Boolean);
      renderNotes(noteTexts);
      return;
    }

    if (currentMod === "bands") {
      const R = numVal("b_bd_r");
      const wallT = numVal("b_bd_t");
      const W = numVal("b_bd_w");
      const depth = numVal("b_bd_depth");
      const hi = Number($("b_bd_hi").value);
      const zone = $("b_bd_zone").value;
      if (R === null || R <= 0 || wallT === null || wallT <= 0 || W === null || W < 0 || (depth !== null && depth < 0)) {
        showError(t("b_err_bands"));
        return;
      }

      let b;
      try {
        b = Engine.computeLocalHeatingBands({
          radius: R,
          wall_thickness: wallT,
          weld_width: W,
          hi_factor: hi,
          zone_type: zone,
          units: currentUnits,
          repair_depth: depth,
        });
      } catch (err) {
        showError(err.message);
        return;
      }

      lastState.bands = b;
      $("bMissingAlert").classList.add("hidden");
      $("bResultsBody").classList.remove("hidden");
      setBadge("badge-pass", t("b_verdict_bands"));

      const sbFmt = fmtLen(b.soak_band_mm);
      const hbFmt = fmtLen(b.heated_band_mm);
      const gcbFmt = fmtLen(b.gradient_control_band_mm);
      setKpi(1, t("b_kpi_sb"), sbFmt.main, sbFmt.sub + " (315-350 °C)");
      setKpi(2, t("b_kpi_hb"), hbFmt.main, hbFmt.sub + " (>= 150 °C)");
      setKpi(3, t("b_kpi_gcb"), gcbFmt.main, gcbFmt.sub);
      setKpi(4, t("b_kpi_tcs"), b.total_min_tcs + " (" + b.min_sb_tcs + " SB + " + b.min_hb_tcs + " HB)", t("b_grad_not_req"));

      const preFmt = fmtLen(b.api510_preheat_side_mm);
      const b25Fmt = fmtLen(b.beta_25_mm);
      renderDetails([
        { label: t("b_det_api510_bo"), value: ">= 150 mm (6 in.) / side", mono: true, ltr: true },
        { label: t("b_det_api510_pre"), value: preFmt.main + " (" + preFmt.sub + ") / side", mono: true, ltr: true },
        { label: t("b_det_gcb_r"), value: "2 to 4 F*ft^2*hr/BTU [0.35 to 0.70 C*m^2/W]", mono: true, ltr: true },
        { label: t("b_det_decay"), value: b25Fmt.main + " (" + b25Fmt.sub + ")", mono: true, ltr: true },
      ]);

      renderNotes([
        t("b_note_sb_wider"),
        t("b_note_api510_bands").replace("{pre}", preFmt.main + " (" + preFmt.sub + ")"),
        t("b_note_tcs").replace("{sb}", String(b.min_sb_tcs)).replace("{hb}", String(b.min_hb_tcs)),
        t("b_note_grad"),
        t("b_note_gcb_r"),
        t("b_note_nozzle").replace("{b25}", b25Fmt.main + " (" + b25Fmt.sub + ")"),
      ]);

      renderBandSvg(b);
      return;
    }

    if (currentMod === "cycle") {
      const matKey = $("b_cy_mat").value;
      const targ = numVal("b_cy_targ");
      const soak = numVal("b_cy_soak");
      const hrate = numVal("b_cy_hrate");
      const crate = numVal("b_cy_crate");
      const amb = numVal("b_cy_amb");
      const pre = numVal("b_cy_pre");
      if (targ === null || soak === null || soak <= 0 || hrate === null || hrate <= 0 || crate === null || crate <= 0 || amb === null || pre === null) {
        showError(t("b_err_cycle"));
        return;
      }

      let c;
      try {
        c = Engine.computeThermalCycleLimits({
          target_temp: targ,
          soak_hours: soak,
          material_group: matKey,
          heating_rate: hrate,
          cooling_rate: crate,
          ambient_temp: amb,
          preheat_temp: pre,
          units: currentUnits,
        });
      } catch (err) {
        showError(err.message);
        return;
      }

      lastState.cycle = c;
      $("bMissingAlert").classList.add("hidden");
      $("bResultsBody").classList.remove("hidden");

      if (c.verdict === "FAIL") setBadge("badge-fail", t("b_verdict_fail"));
      else if (c.verdict === "WARN") setBadge("badge-warn", t("b_verdict_cycle_warn"));
      else setBadge("badge-pass", t("b_verdict_pass"));

      setKpi(1, t("b_kpi_hrate"), fmtRateStr(c.heating_rate_c_hr), t("b_lim_prefix") + " " + fmtRateStr(c.max_field_heating_rate_c_hr));
      setKpi(2, t("b_kpi_crate"), fmtRateStr(c.cooling_rate_c_hr), t("b_lim_prefix") + " " + fmtRateStr(c.max_field_cooling_rate_c_hr));
      setKpi(3, t("b_kpi_tot_weld"), c.total_cycle_to_weld_hr.toFixed(2) + " hr", c.heat_up_hr.toFixed(2) + " + " + c.soak_hr.toFixed(1) + " + " + c.cool_to_preheat_hr.toFixed(2));
      setKpi(4, t("b_kpi_tot_amb"), c.total_cycle_to_ambient_hr.toFixed(2) + " hr", t("b_preheat_lbl") + ": " + fmtTempStr(c.preheat_temp_c));

      renderDetails([
        { label: t("b_det_mat"), value: $("b_cy_mat").options[$("b_cy_mat").selectedIndex].text, mono: false, ltr: false },
        { label: t("b_det_preheat"), value: fmtTempStr(c.preheat_temp_c), mono: true, ltr: true },
        { label: t("b_det_nde_delay"), value: "24 hr to 72 hr (ASME PCC-2-2022 Art. 210-5.2)", mono: true, ltr: true },
      ]);

      const warnTexts = [];
      if (c.target_temp_c >= Engine.REVERSE_H2_CHARGING_LIMIT_C - 1e-6) {
        warnTexts.push(t("b_cy_over400").replace("{t}", fmtTempStr(c.target_temp_c)));
      } else if (c.target_temp_c > Engine.MATERIAL_PROFILES[matKey].hard_cap_c + 1e-6) {
        warnTexts.push(t("b_cy_overcap").replace("{t}", fmtTempStr(c.target_temp_c)).replace("{cap}", fmtTempStr(Engine.MATERIAL_PROFILES[matKey].hard_cap_c)));
      }
      if (c.target_temp_c < Engine.MATERIAL_PROFILES[matKey].min_temp_c - 1e-6) {
        warnTexts.push(t("b_cy_belowmin"));
      }
      if (c.heating_rate_c_hr > c.max_field_heating_rate_c_hr + 1e-6) {
        warnTexts.push(t("b_cy_fast_heat").replace("{lim}", fmtRateStr(c.max_field_heating_rate_c_hr)));
      }
      if (c.cooling_rate_c_hr > c.max_field_cooling_rate_c_hr + 1e-6) {
        warnTexts.push(t("b_cy_fast_cool").replace("{lim}", fmtRateStr(c.max_field_cooling_rate_c_hr)));
      }
      if (matKey === "clad_cs") {
        warnTexts.push(t("b_cy_clad_cte"));
      }
      warnTexts.push(t("b_cy_post_seq").replace("{pre}", fmtTempStr(c.preheat_temp_c)));
      warnTexts.push(t("b_cy_delayed_nde"));
      renderNotes(warnTexts);

      renderCycleSvg(c);
    }
  }

  function syncFromParams() {
    $("b_bd_t").value = $("b_wall_t").value;
    $("b_cy_mat").value = $("b_mat").value;
    $("b_cy_targ").value = $("b_targ").value;
    $("b_cy_soak").value = $("b_hold").value;
    const mat = Engine.MATERIAL_PROFILES[$("b_cy_mat").value];
    $("b_cy_hrate").value = (currentUnits === "SI" ? mat.max_heat_rate_c_hr : mat.max_heat_rate_c_hr * 1.8).toFixed(0);
    $("b_cy_crate").value = (currentUnits === "SI" ? mat.max_cool_rate_c_hr : mat.max_cool_rate_c_hr * 1.8).toFixed(0);
    Portal.showToast(t("b_msg_synced"));
    recalculate();
  }

  function applyPreset(key) {
    document.querySelectorAll("#bakeoutToolPanel .b-preset").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-bpreset") === key);
    });

    currentUnits = "SI";
    updateUnitLabels();

    $("b_wall_t").value = "38";
    $("b_targ").value = "315";
    $("b_hold").value = "6.0";
    $("b_meas").value = "no";
    $("b_cap").value = "";
    $("b_lin").value = "no";
    $("b_prep").value = "severe";
    $("b_bd_r").value = "900";
    $("b_bd_t").value = "38";
    $("b_bd_w").value = "25";
    $("b_bd_depth").value = "20";
    $("b_bd_hi").value = "5";
    $("b_bd_zone").value = "circumferential_band";
    $("b_cy_targ").value = "315";
    $("b_cy_soak").value = "6.0";
    $("b_cy_amb").value = "20";
    $("b_cy_pre").value = "150";

    if (key === "cs_standard") {
      $("b_mat").value = "carbon_steel";
      $("b_srv").value = "amine";
      $("b_eq").value = "rich_amine";
      $("b_cy_mat").value = "carbon_steel";
      $("b_cy_hrate").value = "150";
      $("b_cy_crate").value = "100";
    } else if (key === "clad_cs") {
      $("b_mat").value = "clad_cs";
      $("b_srv").value = "wet_h2s";
      $("b_eq").value = "general_vessel";
      $("b_lin").value = "yes";
      $("b_cy_mat").value = "clad_cs";
      $("b_cy_hrate").value = "60";
      $("b_cy_crate").value = "60";
    } else if (key === "cr_mo") {
      $("b_mat").value = "cr_mo";
      $("b_srv").value = "high_temp_h2";
      $("b_eq").value = "crmo_reactor";
      $("b_cap").value = "650";
      $("b_cy_mat").value = "cr_mo";
      $("b_cy_hrate").value = "150";
      $("b_cy_crate").value = "100";
    } else if (key === "over_400") {
      $("b_mat").value = "carbon_steel";
      $("b_srv").value = "wet_h2s";
      $("b_eq").value = "wet_h2s_cs";
      $("b_targ").value = "410";
      $("b_cy_mat").value = "carbon_steel";
      $("b_cy_targ").value = "410";
      $("b_cy_hrate").value = "150";
      $("b_cy_crate").value = "100";
    }

    recalculate();
  }

  function copySummary() {
    const lines = ["Hydrogen Bake-Out & AWS D10.10 Local Heating Summary v2 (" + currentUnits + ")"];
    if (currentMod === "params" && lastState.params) {
      const r = lastState.params;
      lines.push(
        "Material: " + r.material_label + " | Service: " + r.service_label,
        "Target Temp: " + fmtTempStr(r.target_temp_c) + " (Cap " + fmtTempStr(r.hard_cap_c) + ", strictly < 400 C)",
        "Hold: " + r.hold_hours.toFixed(1) + " hr (" + r.hold_minutes.toFixed(0) + " min) | Timing: " + r.joint_prep_timing,
        "Verdict: " + r.verdict
      );
    } else if (currentMod === "bands" && lastState.bands) {
      const b = lastState.bands;
      lines.push(
        "SB: " + b.soak_band_mm.toFixed(1) + " mm (" + b.soak_band_in.toFixed(2) + " in.) | HB: " + b.heated_band_mm.toFixed(1) + " mm | GCB: " + b.gradient_control_band_mm.toFixed(1) + " mm",
        "TCs: " + b.total_min_tcs + " (" + b.min_sb_tcs + " SB + " + b.min_hb_tcs + " HB) | GCB R-value: 2 to 4 F*ft^2*hr/BTU [0.35 to 0.70 C*m^2/W]"
      );
    } else if (currentMod === "cycle" && lastState.cycle) {
      const c = lastState.cycle;
      lines.push(
        "Heat: " + fmtRateStr(c.heating_rate_c_hr) + " | Cool: " + fmtRateStr(c.cooling_rate_c_hr),
        "Preheat: " + fmtTempStr(c.preheat_temp_c) + " | Total to Weld: " + c.total_cycle_to_weld_hr.toFixed(2) + " hr | Verdict: " + c.verdict
      );
    }
    lines.push(Engine.NOTICE);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines.join("\n")).then(
        () => Portal.showToast(t("msg_copied")),
        () => Portal.showToast(t("msg_copy_err"))
      );
    } else {
      Portal.showToast(t("msg_copy_err"));
    }
  }

  // Event wiring
  document.querySelectorAll(".seg-btn[data-bunit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      convertInputsForUnitSwitch(btn.getAttribute("data-bunit"));
    });
  });

  document.querySelectorAll(".sub-tab[data-bmod]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchModule(btn.getAttribute("data-bmod"));
    });
  });

  document.querySelectorAll("#bakeoutToolPanel .b-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyPreset(btn.getAttribute("data-bpreset"));
    });
  });

  $("b_cy_mat").addEventListener("change", () => {
    const mat = Engine.MATERIAL_PROFILES[$("b_cy_mat").value];
    $("b_cy_hrate").value = (currentUnits === "SI" ? mat.max_heat_rate_c_hr : mat.max_heat_rate_c_hr * 1.8).toFixed(0);
    $("b_cy_crate").value = (currentUnits === "SI" ? mat.max_cool_rate_c_hr : mat.max_cool_rate_c_hr * 1.8).toFixed(0);
    recalculate();
  });

  $("bSyncBtn").addEventListener("click", syncFromParams);
  $("bakeoutForm").addEventListener("input", recalculate);
  $("bakeoutForm").addEventListener("change", recalculate);
  $("bCopyBtn").addEventListener("click", copySummary);
  $("bPrintBtn").addEventListener("click", () => window.print());

  Portal.onLangChange(() => {
    recalculate();
  });

  // Initialize
  applyPreset("cs_standard");
})();
