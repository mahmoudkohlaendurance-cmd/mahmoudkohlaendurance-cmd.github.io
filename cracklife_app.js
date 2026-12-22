(function () {
  "use strict";

  const Engine = window.CrackLifeEngine;
  const Portal = window.MKPortal;
  if (!Engine || !Portal) return;

  const $ = (id) => document.getElementById(id);
  const t = (key) => Portal.t(key);

  let currentUnits = "SI";
  let lastResult = null;

  function numVal(id) {
    const el = $(id);
    if (!el || el.value.trim() === "") return null;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : null;
  }

  function unitLen() {
    return currentUnits === "SI" ? "mm" : "in.";
  }

  function unitStress() {
    return currentUnits === "SI" ? "MPa" : "ksi";
  }

  function unitK() {
    return currentUnits === "SI" ? "MPa*sqrt(m)" : "ksi*sqrt(in)";
  }

  function unitRate() {
    return currentUnits === "SI" ? "mm/yr" : "in./yr";
  }

  function fmtLen(mmVal) {
    if (mmVal === null || mmVal === undefined) return "-";
    if (currentUnits === "SI") return mmVal.toFixed(2) + " mm";
    return (mmVal / Engine.IN_TO_MM).toFixed(3) + " in.";
  }

  function fmtK(mpaVal) {
    if (mpaVal === null || mpaVal === undefined) return "-";
    if (currentUnits === "SI") return mpaVal.toFixed(2) + " MPa*sqrt(m)";
    return (mpaVal / Engine.KSI_SQRT_IN_TO_MPA_SQRT_M).toFixed(2) + " ksi*sqrt(in)";
  }

  function fmtTime(yrVal, moVal) {
    if (yrVal === null || yrVal === undefined) return "-";
    return yrVal.toFixed(2) + " " + t("cl_yr") + " (" + moVal.toFixed(1) + " " + t("cl_mo") + ")";
  }

  function updateUnitLabels() {
    document.querySelectorAll(".unit-cl-len").forEach((el) => (el.textContent = "(" + unitLen() + ")"));
    document.querySelectorAll(".unit-cl-stress").forEach((el) => (el.textContent = "(" + unitStress() + ")"));
    document.querySelectorAll(".unit-cl-k").forEach((el) => (el.textContent = "(" + unitK() + ")"));
    document.querySelectorAll(".unit-cl-rate").forEach((el) => (el.textContent = "(" + unitRate() + ")"));
    document.querySelectorAll(".unit-cl-c").forEach((el) => (el.textContent = currentUnits === "SI" ? "(mm/cycle)" : "(in./cycle)"));
    document.querySelectorAll(".seg-btn[data-clunit]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-clunit") === currentUnits);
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
    const toUsc = newUnit === "USC";
    const lenFactor = toUsc ? 1.0 / Engine.IN_TO_MM : Engine.IN_TO_MM;
    const strFactor = toUsc ? 1.0 / Engine.KSI_TO_MPA : Engine.KSI_TO_MPA;
    const kFactor = toUsc ? 1.0 / Engine.KSI_SQRT_IN_TO_MPA_SQRT_M : Engine.KSI_SQRT_IN_TO_MPA_SQRT_M;

    ["cl_a0", "cl_t", "cl_dadt"].forEach((id) => scaleField(id, lenFactor, 3));
    ["cl_sref0", "cl_ys", "cl_uts"].forEach((id) => scaleField(id, strFactor, 2));
    ["cl_kip0", "cl_kisr0", "cl_kmat", "cl_dk0", "cl_dkth_custom"].forEach((id) => scaleField(id, kFactor, 2));

    const cEl = $("cl_c_custom");
    if (cEl && cEl.value.trim() !== "") {
      const cv = Number(cEl.value);
      const mv = numVal("cl_m_custom") || 3.0;
      if (Number.isFinite(cv) && cv > 0) {
        const cNew = toUsc
          ? (cv / Engine.IN_TO_MM) * Math.pow(Engine.KSI_SQRT_IN_TO_MPA_SQRT_M, mv)
          : (cv * Engine.IN_TO_MM) / Math.pow(Engine.KSI_SQRT_IN_TO_MPA_SQRT_M, mv);
        cEl.value = cNew.toExponential(3);
      }
    }

    currentUnits = newUnit;
    updateUnitLabels();
    recalculate();
  }

  function updateFieldVisibility() {
    const smodel = $("cl_scaling").value;
    $("clBetaWrap").classList.toggle("hidden", smodel !== "power_law");
    $("clSqrtWarn").classList.toggle("hidden", smodel !== "sqrt_a");

    const gmode = $("cl_growth_mode").value;
    const showFat = gmode === "fatigue" || gmode === "combined";
    const showEnv = gmode === "environmental" || gmode === "combined";
    $("clFatigueWrap").classList.toggle("hidden", !showFat);
    $("clEnvWrap").classList.toggle("hidden", !showEnv);

    const ppreset = $("cl_paris_preset").value;
    $("clCustomParisWrap").classList.toggle("hidden", !(showFat && ppreset === "custom"));
  }

  function showError(msg) {
    const alert = $("clMissingAlert");
    alert.textContent = msg;
    alert.classList.remove("hidden");
    $("clResultsBody").classList.add("hidden");
    const badge = $("clVerdictBadge");
    badge.className = "badge badge-warn";
    badge.textContent = t("s_verdict_err");
  }

  function clearError() {
    $("clMissingAlert").classList.add("hidden");
    $("clResultsBody").classList.remove("hidden");
  }

  function setKpi(idx, label, value, sub) {
    $("clKpi" + idx + "Lbl").textContent = label;
    $("clKpi" + idx + "Val").textContent = value;
    $("clKpi" + idx + "Sub").textContent = sub;
  }

  function renderGrowthSvg(r) {
    const svg = $("clSvg");
    const W = 860;
    const H = 330;
    const padL = 78;
    const padR = 34;
    const padT = 30;
    const padB = 52;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const isUsc = currentUnits === "USC";
    const toDisp = (mm) => (isUsc ? mm / Engine.IN_TO_MM : mm);
    const uLen = unitLen();

    const a0D = toDisp(r.a0_mm);
    const aAllowD = toDisp(r.a_allow_mm);
    const aCritD = toDisp(r.a_crit_mm);
    const aCapD = toDisp(r.a_cap_08t_mm);
    const maxY = Math.max(aCapD * 1.05, a0D * 1.15, aCritD * 1.15);

    const hasFiniteLife = r.life_status === "FINITE_LIFE" && r.t_life_years > 0;
    const maxT = hasFiniteLife ? Math.max(r.t_life_years * 1.1, 0.1) : 5.0;

    const sx = (tv) => padL + (tv / maxT) * plotW;
    const sy = (av) => padT + plotH - (av / maxY) * plotH;

    let grid = "";
    for (let i = 0; i <= 5; i += 1) {
      const tv = (i / 5) * maxT;
      const x = sx(tv);
      grid += '<line x1="' + x.toFixed(1) + '" y1="' + padT + '" x2="' + x.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="#e2e8f0" stroke-width="1"/>';
      grid += '<text x="' + x.toFixed(1) + '" y="' + (padT + plotH + 18) + '" text-anchor="middle" font-size="11" fill="#475569">' + tv.toFixed(1) + "</text>";
    }
    for (let i = 0; i <= 4; i += 1) {
      const av = (i / 4) * maxY;
      const y = sy(av);
      grid += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + y.toFixed(1) + '" stroke="#e2e8f0" stroke-width="1"/>';
      grid += '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#475569">' + av.toFixed(isUsc ? 2 : 1) + "</text>";
    }

    let curveHtml = "";
    if (hasFiniteLife && r.curve_points && r.curve_points.length > 1) {
      const pts = r.curve_points.map((pt) => sx(pt.t_yr).toFixed(1) + "," + sy(isUsc ? pt.a_in : pt.a_mm).toFixed(1)).join(" ");
      curveHtml += '<polyline points="' + pts + '" fill="none" stroke="#0284c7" stroke-width="3"/>';

      const ndeYr = r.nde_validation_years != null ? r.nde_validation_years : r.interval_years;
      const aNdeD = toDisp(r.a_nde_val_mm != null ? r.a_nde_val_mm : r.a_allow_mm);
      const xInt = sx(ndeYr);
      const yAllow = sy(aNdeD);
      const xCrit = sx(r.t_life_years);
      const yCrit = sy(aCritD);

      curveHtml +=
        '<line x1="' + xInt.toFixed(1) + '" y1="' + padT + '" x2="' + xInt.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="#16a34a" stroke-width="2" stroke-dasharray="5,3"/>' +
        '<circle cx="' + sx(0).toFixed(1) + '" cy="' + sy(a0D).toFixed(1) + '" r="5" fill="#0f172a"/>' +
        '<circle cx="' + xInt.toFixed(1) + '" cy="' + yAllow.toFixed(1) + '" r="6" fill="#16a34a" stroke="#fff" stroke-width="1.5"/>' +
        '<circle cx="' + xCrit.toFixed(1) + '" cy="' + yCrit.toFixed(1) + '" r="6.5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="' + (xInt + 8).toFixed(1) + '" y="' + (padT + 16) + '" font-size="11" font-weight="700" fill="#166534">Initial NDE validation (policy cap) = ' + ndeYr.toFixed(2) + ' yr (a = ' + aNdeD.toFixed(isUsc ? 3 : 2) + ' ' + uLen + ")</text>" +
        '<text x="' + Math.min(xCrit, padL + plotW - 180).toFixed(1) + '" y="' + Math.max(yCrit - 10, padT + 28).toFixed(1) + '" font-size="11" font-weight="700" fill="#991b1b">Upper-bound T_life = ' + r.t_life_years.toFixed(2) + " yr</text>";
    } else {
      const x0 = sx(0);
      const y0 = sy(a0D);
      curveHtml +=
        '<circle cx="' + x0.toFixed(1) + '" cy="' + y0.toFixed(1) + '" r="7" fill="' + (r.life_status === "ARRESTED_SUB_THRESHOLD" ? "#16a34a" : "#dc2626") + '" stroke="#fff" stroke-width="2"/>' +
        '<text x="' + (x0 + 14).toFixed(1) + '" y="' + (y0 - 8).toFixed(1) + '" font-size="12" font-weight="700" fill="#0f172a">' +
        (r.life_status === "ARRESTED_SUB_THRESHOLD" ? "Sub-Threshold Arrest (Delta_K <= Delta_K_th)" : "Initial Flaw Outside FAD (Zero Remaining Life)") + "</text>";
    }

    const yCritLine = sy(aCritD);
    const yCapLine = sy(aCapD);

    svg.innerHTML =
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="8" fill="#ffffff"/>' +
      grid +
      '<rect x="' + padL + '" y="' + padT + '" width="' + plotW + '" height="' + plotH + '" fill="none" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<line x1="' + padL + '" y1="' + yCapLine.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + yCapLine.toFixed(1) + '" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="3,3"/>' +
      '<text x="' + (padL + 8) + '" y="' + (yCapLine - 5).toFixed(1) + '" font-size="10.5" fill="#475569">0.8*t cap = ' + aCapD.toFixed(isUsc ? 3 : 1) + " " + uLen + "</text>" +
      '<line x1="' + padL + '" y1="' + yCritLine.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + yCritLine.toFixed(1) + '" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="6,4"/>' +
      '<text x="' + (padL + plotW - 6) + '" y="' + (yCritLine - 5).toFixed(1) + '" text-anchor="end" font-size="11" font-weight="700" fill="#dc2626">a_crit (FAD) = ' + aCritD.toFixed(isUsc ? 3 : 2) + " " + uLen + "</text>" +
      curveHtml +
      '<text x="' + (padL + plotW / 2) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">Operating Time (years)</text>' +
      '<text x="18" y="' + (padT + plotH / 2) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b" transform="rotate(-90 18 ' + (padT + plotH / 2) + ')">Crack Depth a(t) (' + uLen + ")</text>";
  }

  function renderResults(r) {
    lastResult = r;
    clearError();

    $("clResMeta").textContent = "API 579-1 Part 9 | Annex 9F | Para. 9.5.1.2 STEP 6 & 9.7 | " + r.unit_system;

    const badge = $("clVerdictBadge");
    if (r.life_status === "ZERO_LIFE_UNACCEPTABLE") {
      badge.className = "badge badge-fail";
      badge.textContent = t("cl_badge_zero");
    } else if (r.life_status === "ARRESTED_SUB_THRESHOLD") {
      badge.className = "badge badge-pass";
      badge.textContent = t("cl_badge_arrest");
    } else {
      badge.className = "badge badge-pass";
      badge.textContent = t("cl_badge_finite");
    }

    setKpi(
      1,
      t("cl_kpi_acrit"),
      fmtLen(r.a_crit_mm),
      (r.scaling_model === "sqrt_a" ? "Upper-bound screen (no G0) | " : "") + r.acrit_status + " | 0.8*t = " + fmtLen(r.a_cap_08t_mm)
    );
    setKpi(
      2,
      t("cl_kpi_growth"),
      fmtLen(r.remaining_growth_mm),
      "a_allow = " + fmtLen(r.a_allow_mm)
    );
    setKpi(
      3,
      t("cl_kpi_life"),
      r.life_status === "ARRESTED_SUB_THRESHOLD" ? t("cl_sub_th") : fmtTime(r.t_life_years, r.t_life_months),
      r.n_crit !== null ? "N_crit = " + Math.round(r.n_crit).toLocaleString("en-US") + " cyc" : "da/dt = " + r.da_dt_mm_yr.toFixed(3) + " mm/yr"
    );
    setKpi(
      4,
      t("cl_kpi_interval"),
      r.life_status === "ARRESTED_SUB_THRESHOLD"
        ? t("cl_sub_th")
        : fmtTime(r.nde_validation_years != null ? r.nde_validation_years : r.interval_years, r.nde_validation_months != null ? r.nde_validation_months : r.interval_months),
      r.life_status === "FINITE_LIFE"
        ? ((r.growth_mode === "environmental" || r.growth_mode === "combined")
            ? "Engineering cap (6 mo; Para. 2.5.2(b), 9.5.1.1(h), 9.7)"
            : "Engineering cap (<= 12 mo; Para. 9.5.1.2 STEP 6, 9.7)")
        : "Para. 9.5.1.2 STEP 6 & 9.7"
    );

    const rows = [
      [
        t("cl_det_fad0"),
        "L_r = " + r.lr_0.toFixed(3) + " (max " + r.lr_max.toFixed(3) + "), K_r = " + r.kr_0.toFixed(3) + " (curve " + r.kr_curve_0.toFixed(3) + ") -> " + (r.acceptable_0 ? "PASS" : "FAIL"),
        r.acceptable_0 ? "ok" : "bad",
      ],
      [
        t("cl_det_fadcrit"),
        "L_r = " + r.lr_crit.toFixed(3) + ", K_r = " + r.kr_crit.toFixed(3) + " | a_0 = " + fmtLen(r.a0_mm) + " -> a_crit = " + fmtLen(r.a_crit_mm),
        "",
      ],
      [
        t("cl_det_paris"),
        "C = " + r.c_si_mm_cycle.toExponential(2) + " mm/cyc, m = " + r.paris_m.toFixed(2) + " | Delta_K_0 = " + fmtK(r.delta_k_0_mpa) + " vs Delta_K_th = " + fmtK(r.delta_k_th_mpa),
        "",
      ],
    ];

    const list = $("clDetailList");
    list.innerHTML = "";
    rows.forEach(([k, v, cls]) => {
      const item = document.createElement("div");
      item.className = "detail-row" + (cls ? " " + cls : "");
      item.innerHTML = '<span class="detail-k"></span><span class="detail-v" dir="ltr"></span>';
      item.querySelector(".detail-k").textContent = k;
      item.querySelector(".detail-v").textContent = v;
      list.appendChild(item);
    });

    renderGrowthSvg(r);

    const notesList = $("clResNotesList");
    notesList.innerHTML = "";
    (r.notes || []).forEach((n) => {
      const li = document.createElement("li");
      li.textContent = n;
      notesList.appendChild(li);
    });
  }

  function recalculate() {
    updateFieldVisibility();
    const a0 = numVal("cl_a0");
    const tWall = numVal("cl_t");
    const kIp0 = numVal("cl_kip0");
    const kIsr0 = numVal("cl_kisr0");
    const sRef0 = numVal("cl_sref0");
    const ys = numVal("cl_ys");
    const uts = numVal("cl_uts");
    const kMat = numVal("cl_kmat");
    const beta = numVal("cl_beta");
    const sf = numVal("cl_sf");

    if (a0 === null || tWall === null || kIp0 === null || kIsr0 === null || sRef0 === null || ys === null || uts === null || kMat === null || sf === null) {
      showError(t("cl_err_inputs"));
      return;
    }

    try {
      const res = Engine.evaluateCrackLife({
        a_0: a0,
        t: tWall,
        k_ip_0: kIp0,
        k_isr_0: kIsr0,
        sigma_ref_0: sRef0,
        sigma_ys: ys,
        sigma_uts: uts,
        k_mat: kMat,
        scaling_model: $("cl_scaling").value,
        beta: beta != null ? beta : 0.5,
        sigma_ref_scaling: $("cl_sr_scale").value,
        stress_state: $("cl_stress_state").value,
        lr_max_mode: $("cl_lrmax_mode").value,
        growth_mode: $("cl_growth_mode").value,
        paris_preset: $("cl_paris_preset").value,
        stress_ratio_r: numVal("cl_r_ratio") != null ? numVal("cl_r_ratio") : 0.1,
        delta_k_0: numVal("cl_dk0"),
        cycles_per_year: numVal("cl_cyc_yr") != null ? numVal("cl_cyc_yr") : 1000.0,
        ignore_threshold: $("cl_ignore_th").checked,
        custom_c: numVal("cl_c_custom"),
        custom_m: numVal("cl_m_custom"),
        custom_delta_k_th: numVal("cl_dkth_custom"),
        da_dt: numVal("cl_dadt") != null ? numVal("cl_dadt") : 0.5,
        safety_factor: sf,
        unit_system: currentUnits,
      });
      renderResults(res);
    } catch (err) {
      showError(err && err.message ? err.message : t("cl_err_inputs"));
    }
  }

  function applyPreset(key) {
    document.querySelectorAll("#cracklifeToolPanel .btn-preset").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-clpreset") === key);
    });
    currentUnits = "SI";
    updateUnitLabels();

    $("cl_scaling").value = "sqrt_a";
    $("cl_beta").value = "0.50";
    $("cl_sr_scale").value = "ligament";
    $("cl_stress_state").value = "plane_strain";
    $("cl_lrmax_mode").value = "flow_stress";
    $("cl_paris_preset").value = "bs7910_air_100c";
    $("cl_r_ratio").value = "0.1";
    $("cl_dk0").value = "";
    $("cl_cyc_yr").value = "1500";
    $("cl_ignore_th").checked = false;
    $("cl_c_custom").value = "6.89e-9";
    $("cl_m_custom").value = "3.0";
    $("cl_dkth_custom").value = "2.0";
    $("cl_sf").value = "0.5";

    if (key === "warm_reactor_env") {
      $("cl_a0").value = "12";
      $("cl_t").value = "120";
      $("cl_kip0").value = "22";
      $("cl_kisr0").value = "35";
      $("cl_sref0").value = "135";
      $("cl_ys").value = "345";
      $("cl_uts").value = "550";
      $("cl_kmat").value = "110";
      $("cl_growth_mode").value = "environmental";
      $("cl_dadt").value = "0.8";
    } else if (key === "regenerator_cyclic_fatigue") {
      $("cl_a0").value = "6";
      $("cl_t").value = "85";
      $("cl_kip0").value = "24";
      $("cl_kisr0").value = "25";
      $("cl_sref0").value = "140";
      $("cl_ys").value = "310";
      $("cl_uts").value = "485";
      $("cl_kmat").value = "105";
      $("cl_paris_preset").value = "bs7910_air_100c";
      $("cl_growth_mode").value = "fatigue";
      $("cl_dadt").value = "0.4";
    } else if (key === "cold_as_welded_zero_interval") {
      $("cl_a0").value = "14";
      $("cl_t").value = "110";
      $("cl_kip0").value = "18";
      $("cl_kisr0").value = "68";
      $("cl_sref0").value = "110";
      $("cl_ys").value = "345";
      $("cl_uts").value = "550";
      $("cl_kmat").value = "69.8";
      $("cl_growth_mode").value = "environmental";
      $("cl_dadt").value = "0.5";
    }
    recalculate();
  }

  function copySummary() {
    if (!lastResult) return;
    const r = lastResult;
    const lines = [
      "API 579-1 (2021) FAD-Coupled Critical Depth & Crack Remaining Life Summary",
      "Status: " + r.life_status + " | a_crit Status: " + r.acrit_status,
      "a_0 = " + fmtLen(r.a0_mm) + " -> a_crit = " + fmtLen(r.a_crit_mm) + " (screening estimate; a_allow = " + fmtLen(r.a_allow_mm) + ")",
      "Analytical Remaining Life: " + (r.life_status === "ARRESTED_SUB_THRESHOLD" ? "Sub-threshold arrest" : fmtTime(r.t_life_years, r.t_life_months)),
      "Initial NDE Validation Interval (Para. 9.5.1.2 STEP 6 & 9.7): " + (r.life_status === "ARRESTED_SUB_THRESHOLD" ? "Sub-threshold arrest" : fmtTime(r.nde_validation_years != null ? r.nde_validation_years : r.interval_years, r.nde_validation_months != null ? r.nde_validation_months : r.interval_months)),
      "Code Warning: Per API 579-1 Para. 2.5.2(b) & 9.5.1.1(h), do NOT use 0.5x T_life as a blanket inspection interval for crack-like flaws (especially SCC/HAC); validate actual growth via periodic NDE monitoring.",
    ];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines.join("\n")).then(
        () => Portal.showToast(t("msg_copied")),
        () => Portal.showToast(t("msg_copy_err"))
      );
    } else {
      Portal.showToast(t("msg_copy_err"));
    }
  }

  document.querySelectorAll(".seg-btn[data-clunit]").forEach((btn) => {
    btn.addEventListener("click", () => convertInputsForUnitSwitch(btn.getAttribute("data-clunit")));
  });
  document.querySelectorAll("#cracklifeToolPanel .btn-preset").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.getAttribute("data-clpreset")));
  });

  $("clForm").addEventListener("input", recalculate);
  $("clForm").addEventListener("change", recalculate);
  $("clCopyBtn").addEventListener("click", copySummary);
  $("clPrintBtn").addEventListener("click", () => window.print());
  Portal.onLangChange(() => {
    if (lastResult) renderResults(lastResult);
  });

  applyPreset("warm_reactor_env");
})();
