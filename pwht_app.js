(function () {
  "use strict";

  const Engine = window.PwhtEngine;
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

  function fmtTempStr(cVal) {
    const fVal = Engine.cToF(cVal);
    return currentUnits === "SI"
      ? cVal.toFixed(1) + " °C (" + fVal.toFixed(1) + " °F)"
      : fVal.toFixed(1) + " °F (" + cVal.toFixed(1) + " °C)";
  }

  function fmtRateStr(cHr) {
    const fHr = cHr * 1.8;
    return currentUnits === "SI"
      ? cHr.toFixed(1) + " °C/hr (" + fHr.toFixed(1) + " °F/hr)"
      : fHr.toFixed(1) + " °F/hr (" + cHr.toFixed(1) + " °C/hr)";
  }

  function updateUnitLabels() {
    const isSi = currentUnits === "SI";
    document.querySelectorAll(".unit-pw-len").forEach((el) => (el.textContent = isSi ? "(mm)" : "(in.)"));
    document.querySelectorAll(".unit-pw-temp").forEach((el) => (el.textContent = isSi ? "(°C)" : "(°F)"));
    document.querySelectorAll(".unit-pw-rate").forEach((el) => (el.textContent = isSi ? "(°C/hr)" : "(°F/hr)"));
    document.querySelectorAll(".seg-btn[data-punit]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-punit") === currentUnits);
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
      el.value = nv.toFixed(1).replace(/\.?0+$/, "");
    }
  }

  function convertInputsForUnitSwitch(newUnit) {
    if (newUnit === currentUnits) return;
    const toUsc = newUnit === "USC";
    ["pw_wall_t", "pw_bd_r", "pw_bd_t", "pw_bd_w", "pw_cy_t"].forEach((id) => scaleLen(id, toUsc));
    ["pw_soak_t", "pw_bd_soak", "pw_bd_hbedge", "pw_cy_soak", "pw_cy_amb"].forEach((id) => scaleTemp(id, toUsc));
    ["pw_cy_hrate", "pw_cy_crate", "pw_cy_idod", "pw_cy_zvar"].forEach((id) => scaleRate(id, toUsc));
    currentUnits = newUnit;
    updateUnitLabels();
    recalculate();
  }

  function switchModule(modName) {
    currentMod = modName;
    const map = {
      params: $("pwModParams"),
      bands: $("pwModBands"),
      cycle: $("pwModCycle"),
    };
    Object.keys(map).forEach((k) => {
      if (map[k]) map[k].classList.toggle("hidden", k !== modName);
    });
    document.querySelectorAll(".sub-tab[data-pmod]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-pmod") === modName);
    });
    $("pwBandSvgWrap").classList.toggle("hidden", modName !== "bands");
    $("pwCycleSvgWrap").classList.toggle("hidden", modName !== "cycle");
    recalculate();
  }

  function showError(msg) {
    const alert = $("pwMissingAlert");
    alert.textContent = msg;
    alert.classList.remove("hidden");
    $("pwResultsBody").classList.add("hidden");
    const badge = $("pwVerdictBadge");
    badge.className = "badge badge-warn";
    badge.textContent = t("s_verdict_err");
  }

  function clearError() {
    $("pwMissingAlert").classList.add("hidden");
    $("pwResultsBody").classList.remove("hidden");
  }

  function setKpi(idx, label, value, sub) {
    $("pwKpi" + idx + "Lbl").textContent = label;
    $("pwKpi" + idx + "Val").textContent = value;
    $("pwKpi" + idx + "Sub").textContent = sub;
  }

  function renderDetails(rows) {
    const list = $("pwDetailList");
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
    const list = $("pwResNotesList");
    list.innerHTML = "";
    notes.forEach((n) => {
      const li = document.createElement("li");
      li.textContent = n;
      list.appendChild(li);
    });
  }

  function setBadge(status, label) {
    const badge = $("pwVerdictBadge");
    badge.textContent = label;
    badge.className = "badge " + (status === "PASS" ? "badge-pass" : status === "WARN" ? "badge-warn" : "badge-fail");
  }

  function renderBandSvg(b) {
    const svg = $("pwBandSvg");
    const cx = 330;
    const maxW = 540;
    const scale = maxW / Math.max(b.gradient_control_band_mm, 1);
    const wPx = Math.max(10, b.weld_width_mm * scale);
    const sbPx = Math.max(wPx + 24, b.soak_band_mm * scale);
    const hbPx = Math.max(sbPx + 36, b.heated_band_mm * scale);
    const gcbPx = Math.max(hbPx + 40, b.gradient_control_band_mm * scale);
    const shortLen = (mm) =>
      currentUnits === "SI" ? mm.toFixed(0) + " mm" : (mm / Engine.MM_PER_IN).toFixed(2) + " in.";
    const wallY = 128;
    const wallH = 38;

    svg.innerHTML =
      '<rect x="0" y="0" width="860" height="280" fill="#ffffff"/>' +
      '<rect x="' + (cx - gcbPx / 2).toFixed(1) + '" y="' + (wallY - 24) + '" width="' + gcbPx.toFixed(1) +
      '" height="24" fill="#f4f7fa" stroke="#94a3b8" stroke-dasharray="5,3"/>' +
      '<text x="' + cx + '" y="' + (wallY - 30) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0f2744">GCB = ' +
      shortLen(b.gradient_control_band_mm) + ' (Insul: ' + b.insulation_thickness_mm + ' mm)</text>' +
      '<rect x="' + (cx - hbPx / 2).toFixed(1) + '" y="' + (wallY - 12) + '" width="' + hbPx.toFixed(1) +
      '" height="12" fill="#fef3c7" stroke="#b45309" stroke-width="1.5"/>' +
      '<text x="' + cx + '" y="' + (wallY - 56) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">HB = ' +
      shortLen(b.heated_band_mm) + ' (Edge &gt;= 0.5 x SB Edge)</text>' +
      '<rect x="40" y="' + wallY + '" width="580" height="' + wallH + '" fill="#e2e8f0" stroke="#26323f" stroke-width="1.5"/>' +
      '<rect x="' + (cx - sbPx / 2).toFixed(1) + '" y="' + wallY + '" width="' + sbPx.toFixed(1) + '" height="' + wallH +
      '" fill="#fde68a" fill-opacity="0.7" stroke="#b45309" stroke-dasharray="4,2"/>' +
      '<polygon points="' + (cx - wPx / 2).toFixed(1) + ',' + wallY + ' ' + (cx + wPx / 2).toFixed(1) + ',' + wallY + ' ' +
      (cx + wPx / 3).toFixed(1) + ',' + (wallY + wallH) + ' ' + (cx - wPx / 3).toFixed(1) + ',' + (wallY + wallH) + '" fill="#0f2744"/>' +
      '<text x="' + cx + '" y="' + (wallY + wallH + 26) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0f2744">SB = ' +
      shortLen(b.soak_band_mm) + ' (' + b.min_sb_tcs + ' TCs min)</text>' +
      '<text x="' + cx + '" y="' + (wallY + wallH + 50) + '" text-anchor="middle" font-size="10.5" fill="#26323f">Attenuation Screen 2.5 sqrt(Rt) = ' +
      shortLen(b.beta_25_mm) + '</text>' +
      '<line x1="645" y1="20" x2="645" y2="260" stroke="#cbd5e1" stroke-width="1"/>' +
      '<text x="752" y="105" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f2744">TC Layout</text>' +
      '<text x="752" y="132" text-anchor="middle" font-size="11.5" font-weight="700" fill="#26323f">' +
      b.min_sb_tcs + ' SB + ' + b.min_hb_tcs + ' HB = ' + b.total_min_tcs + ' TCs</text>' +
      '<text x="752" y="158" text-anchor="middle" font-size="10.5" fill="#475569">12, 3, 6, 9 o\'clock</text>';
  }

  function renderCycleSvg(c) {
    const svg = $("pwCycleSvg");
    const soakLbl = fmtTempStr(c.soak_temp_c);
    const cutoffLbl = currentUnits === "SI" ? "425 C" : "800 F";
    const cool150Lbl = currentUnits === "SI" ? "150 C" : "300 F";
    const isClad = c.service_type === "clad_cs_316l";
    svg.innerHTML =
      '<rect x="0" y="0" width="860" height="220" fill="#ffffff"/>' +
      '<line x1="55" y1="185" x2="820" y2="185" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<line x1="55" y1="22" x2="55" y2="185" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<line x1="55" y1="92" x2="800" y2="92" stroke="#cbd5e1" stroke-dasharray="5,4"/>' +
      '<text x="64" y="86" font-size="10.5" font-weight="700" fill="#475569">UCS-56(d) Controlled Cutoff (' + cutoffLbl + ')</text>' +
      '<line x1="55" y1="156" x2="800" y2="156" stroke="#cbd5e1" stroke-dasharray="3,4"/>' +
      '<text x="64" y="150" font-size="10.5" font-weight="700" fill="#475569">Field Controlled Cool End (' + cool150Lbl + ')</text>' +
      '<polyline points="55,176 260,42 470,42 620,92 735,156" fill="none" stroke="' +
      (isClad ? "#b45309" : "#0f2744") + '" stroke-width="3"/>' +
      '<circle cx="260" cy="42" r="4" fill="#0f2744"/>' +
      '<circle cx="470" cy="42" r="4" fill="#0f2744"/>' +
      '<circle cx="620" cy="92" r="4" fill="#b45309"/>' +
      '<circle cx="735" cy="156" r="4" fill="#166534"/>' +
      '<text x="365" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#0f2744">Soak ' +
      soakLbl + ' x ' + c.soak_hr.toFixed(2) + ' hr</text>' +
      '<text x="155" y="115" text-anchor="middle" font-size="11" font-weight="700" fill="#0f2744">Heat ' +
      fmtRateStr(c.heating_rate_c_hr) + '</text>' +
      '<text x="585" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">Cool ' +
      fmtRateStr(c.cooling_rate_c_hr) + '</text>' +
      '<text x="745" y="176" text-anchor="middle" font-size="11" font-weight="700" fill="#166534">24-72 hr Delayed NDE</text>';
  }

  function updateCladVisibility() {
    const isClad = $("pw_srv").value === "clad_cs_316l";
    $("pwCladFields").classList.toggle("hidden", !isClad);
  }

  function runParams() {
    updateCladVisibility();
    const tVal = numVal("pw_wall_t");
    const srv = $("pw_srv").value;
    const soakT = numVal("pw_soak_t");
    const holdHr = numVal("pw_hold");
    const hbw = numVal("pw_hbw");
    const hv10 = numVal("pw_hv10");
    const fn = numVal("pw_fn");
    const pmiOk = $("pw_pmi").value === "yes";
    const cuOk = $("pw_cu").value === "yes";
    const pickOk = $("pw_pick").value === "yes";

    if (tVal === null || tVal <= 0) {
      return showError(t("pw_err_inputs"));
    }

    try {
      const r = Engine.computePwhtParameters({
        wall_thickness: tVal,
        service_type: srv,
        units: currentUnits,
        soak_temp: soakT,
        hold_hours: holdHr,
        weld_hardness_hbw: hbw,
        haz_hardness_hv10: hv10,
        ferrite_number: fn,
        pmi_verified: pmiOk,
        copper_sulfate_pass: cuOk,
        pickling_passivation_planned: pickOk,
      });
      clearError();
      lastState.params = r;
      $("pwResMeta").textContent = r.governing_tier + " · " + currentUnits;
      setBadge(r.verdict, r.verdict);

      setKpi(1, t("pw_kpi_soak"), fmtTempStr(r.soak_temp_c), r.allowed_temp_min_c + " to " + r.allowed_temp_max_c + " °C window");
      setKpi(2, t("pw_kpi_hold"), r.required_hold_hr.toFixed(2) + " hr", "Spec: " + r.specified_hold_hr.toFixed(2) + " hr (" + r.required_hold_min.toFixed(0) + " min min)");
      setKpi(3, t("pw_kpi_ucs56"), r.ucs56_reference_hold_hr.toFixed(2) + " hr", "t = " + r.wall_thickness_mm.toFixed(1) + " mm");
      setKpi(
        4,
        t("pw_kpi_hard"),
        r.weld_hbw_limit ? ("<= " + r.weld_hbw_limit + " HBW") : "Table UCS-56-1",
        r.haz_hv10_limit ? ("HAZ <= " + r.haz_hv10_limit + " HV10") : "No sour limit"
      );

      const rows = [
        [t("pw_det_tier1"), r.code_hierarchy.tier_1_service, ""],
        [t("pw_det_tier2"), r.code_hierarchy.tier_2_geometry, ""],
        [t("pw_det_tier3"), r.code_hierarchy.tier_3_framework, ""],
      ];
      if (r.service_type === "clad_cs_316l") {
        rows.push([t("pw_det_clad"), "5 mm ceramic fiber barrier | FN 3-10 | PMI | Copper Sulfate | Pickling & Passivation", "pass"]);
      }
      renderDetails(rows);
      renderNotes(r.findings.concat(r.notes));
    } catch (err) {
      showError(err.message);
    }
  }

  function runBands() {
    const rVal = numVal("pw_bd_r");
    const tVal = numVal("pw_bd_t");
    const wVal = numVal("pw_bd_w");
    const hiVal = Number($("pw_bd_hi").value);
    const soakT = numVal("pw_bd_soak");
    const hbEdgeT = numVal("pw_bd_hbedge");
    const zone = $("pw_bd_zone").value;

    if ([rVal, tVal, wVal, soakT].some((x) => x === null)) {
      return showError(t("pw_err_inputs"));
    }

    try {
      const b = Engine.computeLocalPwhtBands({
        radius: rVal,
        wall_thickness: tVal,
        weld_width: wVal,
        hi_factor: hiVal,
        soak_temp: soakT,
        hb_edge_temp: hbEdgeT,
        zone_type: zone,
        units: currentUnits,
      });
      clearError();
      lastState.bands = b;
      $("pwResMeta").textContent = "AWS D10.10-2021 & NB-23 Sec. 2.5.2.c · " + currentUnits;
      setBadge(b.verdict, b.axial_gradient_ok ? "PASS" : "FAIL (GRADIENT)");

      const sb = fmtLen(b.soak_band_mm);
      const hb = fmtLen(b.heated_band_mm);
      const gcb = fmtLen(b.gradient_control_band_mm);
      setKpi(1, t("pw_kpi_sb"), sb.main, sb.sub);
      setKpi(2, t("pw_kpi_hb"), hb.main, hb.sub + " (Hi=" + b.hi_factor + ")");
      setKpi(3, t("pw_kpi_gcb"), gcb.main, gcb.sub);
      setKpi(4, t("pw_kpi_hbedge"), fmtTempStr(b.hb_edge_min_required_c), "Insul: " + b.insulation_thickness_mm + " mm");

      renderDetails([
        [t("pw_det_tcs"), b.total_min_tcs + " (" + b.clock_positions + ")", ""],
        [t("pw_det_rval"), "R = 2 to 4 F*ft^2*hr/BTU [0.35 to 0.70 C*m^2/W] (649 C switch)", ""],
        [t("pw_det_atten"), "1.8 sqrt(Rt)=" + fmtLen(b.beta_18_mm).main + " | 2.5 sqrt(Rt)=" + fmtLen(b.beta_25_mm).main, ""],
      ]);
      renderBandSvg(b);
      renderNotes(b.notes);
    } catch (err) {
      showError(err.message);
    }
  }

  function runCycle() {
    const tVal = numVal("pw_cy_t");
    const srv = $("pw_cy_srv").value;
    const soakT = numVal("pw_cy_soak");
    const holdHr = numVal("pw_cy_hold");
    const hRate = numVal("pw_cy_hrate");
    const cRate = numVal("pw_cy_crate");
    const ambT = numVal("pw_cy_amb");
    const idod = numVal("pw_cy_idod");
    const zvar = numVal("pw_cy_zvar");

    if ([tVal, soakT, holdHr, hRate, cRate].some((x) => x === null)) {
      return showError(t("pw_err_inputs"));
    }

    try {
      const c = Engine.computePwhtThermalCycle({
        wall_thickness: tVal,
        service_type: srv,
        soak_temp: soakT,
        hold_hours: holdHr,
        heating_rate: hRate,
        cooling_rate: cRate,
        ambient_temp: ambT != null ? ambT : (currentUnits === "SI" ? 20 : 68),
        id_od_delta_temp: idod,
        zone_variation_temp: zvar,
        units: currentUnits,
      });
      clearError();
      lastState.cycle = c;
      $("pwResMeta").textContent = "ASME VIII-1 UCS-56(d) & Field Practice · " + currentUnits;
      setBadge(c.verdict, c.verdict);

      setKpi(1, t("pw_kpi_ucs_cap"), fmtRateStr(c.ucs56_max_rate_c_hr), "t = " + c.wall_thickness_mm.toFixed(1) + " mm");
      setKpi(2, t("pw_kpi_fld_lim"), fmtRateStr(c.field_heat_limit_c_hr), "Cool: " + fmtRateStr(c.field_cool_limit_c_hr));
      setKpi(3, t("pw_kpi_cool425"), c.controlled_cool_to_425_hr.toFixed(2) + " hr", "To 150 C: " + c.controlled_cool_to_150_hr.toFixed(2) + " hr");
      setKpi(4, t("pw_kpi_totcyc"), c.total_cycle_to_150_hr.toFixed(2) + " hr", "Soak: " + c.soak_hr.toFixed(2) + " hr");

      renderDetails([
        [t("pw_det_rate_basis"), c.rate_basis, c.verdict === "PASS" ? "pass" : "warn"],
        [t("pw_det_ctrl_lim"), "ID/OD <= 10 C (18 F) | Zone variation < 15 C (27 F)", ""],
      ]);
      renderCycleSvg(c);
      renderNotes(c.warnings);
    } catch (err) {
      showError(err.message);
    }
  }

  function recalculate() {
    if (currentMod === "params") return runParams();
    if (currentMod === "bands") return runBands();
    return runCycle();
  }

  function syncFromParams() {
    if (!lastState.params) runParams();
    $("pw_bd_t").value = $("pw_wall_t").value;
    $("pw_bd_soak").value = $("pw_soak_t").value;
    $("pw_cy_t").value = $("pw_wall_t").value;
    $("pw_cy_srv").value = $("pw_srv").value;
    $("pw_cy_soak").value = $("pw_soak_t").value;
    $("pw_cy_hold").value = $("pw_hold").value;
    if (lastState.params) {
      const halfC = 0.5 * lastState.params.soak_temp_c;
      $("pw_bd_hbedge").value = (currentUnits === "SI" ? halfC : Engine.cToF(halfC)).toFixed(0);
    }
    Portal.showToast(t("pw_msg_synced"));
    recalculate();
  }

  function applyPreset(key) {
    if (currentUnits !== "SI") {
      currentUnits = "SI";
      updateUnitLabels();
    }
    $("pw_wall_t").value = "38";
    $("pw_bd_r").value = "1200";
    $("pw_bd_t").value = "38";
    $("pw_bd_w").value = "30";
    $("pw_bd_hi").value = "5";
    $("pw_bd_zone").value = "circumferential_band";
    $("pw_cy_t").value = "38";
    $("pw_cy_amb").value = "20";
    $("pw_pmi").value = "yes";
    $("pw_cu").value = "yes";
    $("pw_pick").value = "yes";

    if (key === "sour_h2s") {
      $("pw_srv").value = "wet_h2s_sour";
      $("pw_soak_t").value = "625";
      $("pw_hold").value = "1.5";
      $("pw_hbw").value = "188";
      $("pw_hv10").value = "235";
      $("pw_bd_soak").value = "625";
      $("pw_bd_hbedge").value = "325";
      $("pw_cy_srv").value = "wet_h2s_sour";
      $("pw_cy_soak").value = "625";
      $("pw_cy_hold").value = "1.5";
      $("pw_cy_hrate").value = "140";
      $("pw_cy_crate").value = "100";
      $("pw_cy_idod").value = "8";
      $("pw_cy_zvar").value = "11";
    } else if (key === "clad_316l") {
      $("pw_srv").value = "clad_cs_316l";
      $("pw_soak_t").value = "630";
      $("pw_hold").value = "1.5";
      $("pw_hbw").value = "190";
      $("pw_hv10").value = "232";
      $("pw_fn").value = "6.0";
      $("pw_bd_soak").value = "630";
      $("pw_bd_hbedge").value = "330";
      $("pw_cy_srv").value = "clad_cs_316l";
      $("pw_cy_soak").value = "630";
      $("pw_cy_hold").value = "1.5";
      $("pw_cy_hrate").value = "55";
      $("pw_cy_crate").value = "55";
      $("pw_cy_idod").value = "8";
      $("pw_cy_zvar").value = "12";
    } else if (key === "amine_low") {
      $("pw_srv").value = "amine";
      $("pw_soak_t").value = "580";
      $("pw_hold").value = "1.5";
      $("pw_hbw").value = "195";
      $("pw_hv10").value = "240";
      $("pw_bd_soak").value = "580";
      $("pw_bd_hbedge").value = "300";
      $("pw_cy_srv").value = "amine";
      $("pw_cy_soak").value = "580";
      $("pw_cy_hold").value = "1.5";
      $("pw_cy_hrate").value = "140";
      $("pw_cy_crate").value = "100";
      $("pw_cy_idod").value = "7";
      $("pw_cy_zvar").value = "10";
    } else if (key === "bad_grad") {
      $("pw_srv").value = "wet_h2s_sour";
      $("pw_soak_t").value = "625";
      $("pw_hold").value = "1.5";
      $("pw_bd_soak").value = "625";
      $("pw_bd_hbedge").value = "250";
      switchModule("bands");
      return;
    }

    recalculate();
  }

  function copySummary() {
    const lines = ["Local PWHT & Thermal Gradient Summary (" + currentUnits + ")"];
    if (lastState.params) {
      const r = lastState.params;
      lines.push(
        "1) Service/Params (" + r.service_label + "): Soak = " + fmtTempStr(r.soak_temp_c) +
        " | Min Hold = " + r.required_hold_hr.toFixed(2) + " hr | Verdict = " + r.verdict
      );
    }
    if (lastState.bands) {
      const b = lastState.bands;
      lines.push(
        "2) Bands: SB=" + b.soak_band_mm.toFixed(1) + " mm | HB=" + b.heated_band_mm.toFixed(1) +
        " mm | GCB=" + b.gradient_control_band_mm.toFixed(1) + " mm | GradOK=" + b.axial_gradient_ok
      );
    }
    if (lastState.cycle) {
      const c = lastState.cycle;
      lines.push(
        "3) Cycle: Heat=" + fmtRateStr(c.heating_rate_c_hr) + " | Cool=" + fmtRateStr(c.cooling_rate_c_hr) +
        " | TotalTo150=" + c.total_cycle_to_150_hr.toFixed(2) + " hr | Verdict=" + c.verdict
      );
    }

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
  document.querySelectorAll(".seg-btn[data-punit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      convertInputsForUnitSwitch(btn.getAttribute("data-punit"));
    });
  });

  document.querySelectorAll(".sub-tab[data-pmod]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchModule(btn.getAttribute("data-pmod"));
    });
  });

  document.querySelectorAll("#pwhtToolPanel .pw-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyPreset(btn.getAttribute("data-pwpreset"));
    });
  });

  $("pw_srv").addEventListener("change", () => {
    const spec = Engine.SERVICE_SPECS[$("pw_srv").value];
    if (spec) {
      $("pw_soak_t").value = (currentUnits === "SI" ? spec.default_temp_c : Engine.cToF(spec.default_temp_c)).toFixed(0);
    }
    recalculate();
  });

  $("pw_cy_srv").addEventListener("change", () => {
    const srv = $("pw_cy_srv").value;
    const isClad = srv === "clad_cs_316l";
    $("pw_cy_hrate").value = (currentUnits === "SI" ? (isClad ? 55 : 140) : (isClad ? 99 : 252)).toFixed(0);
    $("pw_cy_crate").value = (currentUnits === "SI" ? (isClad ? 55 : 100) : (isClad ? 99 : 180)).toFixed(0);
    recalculate();
  });

  $("pwSyncBtn").addEventListener("click", syncFromParams);
  $("pwhtForm").addEventListener("input", recalculate);
  $("pwhtForm").addEventListener("change", recalculate);
  $("pwCopyBtn").addEventListener("click", copySummary);
  $("pwPrintBtn").addEventListener("click", () => window.print());

  Portal.onLangChange(() => {
    recalculate();
  });

  applyPreset("sour_h2s");
})();
