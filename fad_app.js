(function () {
  "use strict";

  const Engine = window.FadEngine;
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

  function unitTemp() {
    return currentUnits === "SI" ? "°C" : "°F";
  }

  function fmtK(mpaVal) {
    if (mpaVal === null || mpaVal === undefined) return "-";
    if (currentUnits === "SI") return mpaVal.toFixed(2) + " MPa*sqrt(m)";
    return (mpaVal / Engine.KSI_SQRT_IN_TO_MPA_SQRT_M).toFixed(2) + " ksi*sqrt(in)";
  }

  function fmtTemp(status, cVal, fVal) {
    if (status === "LOWER_SHELF_ALWAYS_MET") return t("fad_t_low_shelf");
    if (status === "UNREACHABLE_ABOVE_CAP") return t("fad_t_above_cap");
    if (status === "UNREACHABLE_COLLAPSE") return t("fad_t_collapse");
    if (cVal === null || fVal === null) return "-";
    return currentUnits === "SI"
      ? cVal.toFixed(1) + " °C (" + fVal.toFixed(1) + " °F)"
      : fVal.toFixed(1) + " °F (" + cVal.toFixed(1) + " °C)";
  }

  function updateUnitLabels() {
    document.querySelectorAll(".unit-fad-len").forEach((el) => (el.textContent = "(" + unitLen() + ")"));
    document.querySelectorAll(".unit-fad-stress").forEach((el) => (el.textContent = "(" + unitStress() + ")"));
    document.querySelectorAll(".unit-fad-k").forEach((el) => (el.textContent = "(" + unitK() + ")"));
    document.querySelectorAll(".unit-fad-temp").forEach((el) => (el.textContent = "(" + unitTemp() + ")"));
    document.querySelectorAll(".seg-btn[data-funit]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-funit") === currentUnits);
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

  function scaleTempField(id, toUsc) {
    const el = $(id);
    if (!el || el.value.trim() === "") return;
    const v = Number(el.value);
    if (Number.isFinite(v)) {
      const nv = toUsc ? Engine.cToF(v) : Engine.fToC(v);
      el.value = nv.toFixed(1).replace(/\.?0+$/, "");
    }
  }

  function convertInputsForUnitSwitch(newUnit) {
    if (newUnit === currentUnits) return;
    const toUsc = newUnit === "USC";
    const lenFactor = toUsc ? 1.0 / Engine.IN_TO_MM : Engine.IN_TO_MM;
    const strFactor = toUsc ? 1.0 / Engine.KSI_TO_MPA : Engine.KSI_TO_MPA;
    const kFactor = toUsc ? 1.0 / Engine.KSI_SQRT_IN_TO_MPA_SQRT_M : Engine.KSI_SQRT_IN_TO_MPA_SQRT_M;

    scaleField("fad_a", lenFactor, 3);
    ["fad_sref", "fad_ys", "fad_uts"].forEach((id) => scaleField(id, strFactor, 2));
    ["fad_kip", "fad_kisr", "fad_kmat", "fad_kcap", "fad_kih"].forEach((id) => scaleField(id, kFactor, 2));
    ["fad_tcold", "fad_tref"].forEach((id) => scaleTempField(id, toUsc));

    currentUnits = newUnit;
    updateUnitLabels();
    recalculate();
  }

  function updateFieldVisibility() {
    const tmode = $("fad_tmode").value;
    $("fadKmatWrap").classList.toggle("hidden", tmode !== "direct_kmat");
  }

  function showError(msg) {
    const alert = $("fadMissingAlert");
    alert.textContent = msg;
    alert.classList.remove("hidden");
    $("fadResultsBody").classList.add("hidden");
    const badge = $("fadVerdictBadge");
    badge.className = "badge badge-warn";
    badge.textContent = t("s_verdict_err");
  }

  function clearError() {
    $("fadMissingAlert").classList.add("hidden");
    $("fadResultsBody").classList.remove("hidden");
  }

  function setKpi(idx, label, value, sub) {
    $("fadKpi" + idx + "Lbl").textContent = label;
    $("fadKpi" + idx + "Val").textContent = value;
    $("fadKpi" + idx + "Sub").textContent = sub;
  }

  function renderFadSvg(r) {
    const svg = $("fadSvg");
    const W = 860;
    const H = 360;
    const padL = 74;
    const padR = 30;
    const padT = 30;
    const padB = 54;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxLrAxis = Math.max(1.4, Math.ceil((Math.max(r.lr_max, r.lr_p) + 0.15) * 5) / 5);
    const maxKrAxis = Math.max(1.2, Math.ceil((Math.max(1.05, r.k_r, r.k_r_pwht) + 0.1) * 5) / 5);

    const sx = (lr) => padL + (lr / maxLrAxis) * plotW;
    const sy = (kr) => padT + plotH - (kr / maxKrAxis) * plotH;

    // Build Option A curve polyline + filled safe polygon
    const pts = [];
    const nPts = 80;
    for (let i = 0; i <= nPts; i += 1) {
      const lr = (i / nPts) * r.lr_max;
      const kr = Engine.optionAKrCurve(lr, r.lr_max);
      pts.push([sx(lr), sy(kr)]);
    }
    const curveStr = pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
    const polyStr = sx(0).toFixed(1) + "," + sy(0).toFixed(1) + " " + curveStr + " " + sx(r.lr_max).toFixed(1) + "," + sy(0).toFixed(1);

    let grid = "";
    const lrStep = maxLrAxis <= 1.6 ? 0.2 : 0.4;
    for (let v = 0; v <= maxLrAxis + 1e-6; v += lrStep) {
      const x = sx(v);
      grid += '<line x1="' + x.toFixed(1) + '" y1="' + padT + '" x2="' + x.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="#e2e8f0" stroke-width="1"/>';
      grid += '<text x="' + x.toFixed(1) + '" y="' + (padT + plotH + 18) + '" text-anchor="middle" font-size="11" fill="#475569">' + v.toFixed(1) + "</text>";
    }
    for (let v = 0; v <= maxKrAxis + 1e-6; v += 0.2) {
      const y = sy(v);
      grid += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + y.toFixed(1) + '" stroke="#e2e8f0" stroke-width="1"/>';
      grid += '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#475569">' + v.toFixed(1) + "</text>";
    }

    const xAw = sx(Math.min(r.lr_p, maxLrAxis));
    const yAw = sy(Math.min(r.k_r, maxKrAxis));
    const xPw = sx(Math.min(r.lr_p, maxLrAxis));
    const yPw = sy(Math.min(r.k_r_pwht, maxKrAxis));
    const krFloor = r.k_req_floor_mpa / r.k_mat_mpa;
    const xFl = sx(0);
    const yFl = sy(Math.min(krFloor, maxKrAxis));
    const awColor = r.acceptable ? "#16a34a" : "#dc2626";
    const pwColor = r.acceptable_pwht ? "#0284c7" : "#d97706";

    svg.innerHTML =
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="8" fill="#ffffff"/>' +
      grid +
      '<polygon points="' + polyStr + '" fill="rgba(22, 163, 74, 0.08)"/>' +
      '<rect x="' + padL + '" y="' + padT + '" width="' + plotW + '" height="' + plotH + '" fill="none" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<polyline points="' + curveStr + '" fill="none" stroke="#0f172a" stroke-width="2.6"/>' +
      '<line x1="' + sx(r.lr_max).toFixed(1) + '" y1="' + sy(Engine.optionAKrCurve(r.lr_max, r.lr_max)).toFixed(1) +
      '" x2="' + sx(r.lr_max).toFixed(1) + '" y2="' + sy(0).toFixed(1) + '" stroke="#0f172a" stroke-width="2.4" stroke-dasharray="5,3"/>' +
      '<line x1="' + xAw.toFixed(1) + '" y1="' + yAw.toFixed(1) + '" x2="' + xPw.toFixed(1) + '" y2="' + yPw.toFixed(1) + '" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4,3"/>' +
      '<circle cx="' + xFl.toFixed(1) + '" cy="' + yFl.toFixed(1) + '" r="5" fill="#9333ea" stroke="#fff" stroke-width="1.5"/>' +
      '<polygon points="' + xPw.toFixed(1) + ',' + (yPw - 7).toFixed(1) + ' ' + (xPw + 7).toFixed(1) + ',' + yPw.toFixed(1) + ' ' + xPw.toFixed(1) + ',' + (yPw + 7).toFixed(1) + ' ' + (xPw - 7).toFixed(1) + ',' + yPw.toFixed(1) + '" fill="' + pwColor + '" stroke="#fff" stroke-width="1.5"/>' +
      '<circle cx="' + xAw.toFixed(1) + '" cy="' + yAw.toFixed(1) + '" r="7" fill="' + awColor + '" stroke="#fff" stroke-width="2"/>' +
      '<text x="' + (padL + plotW / 2) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">L_r^P = sigma_ref / sigma_ys (Primary Load Ratio)</text>' +
      '<text x="18" y="' + (padT + plotH / 2) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b" transform="rotate(-90 18 ' + (padT + plotH / 2) + ')">K_r = (K_I^P + Phi * K_I^SR) / K_mat</text>' +
      '<text x="' + (sx(r.lr_max) - 4).toFixed(1) + '" y="' + (padT + 18) + '" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">L_r,max = ' + r.lr_max.toFixed(3) + "</text>" +
      '<g transform="translate(' + (padL + plotW - 220) + ',' + (padT + 14) + ')">' +
        '<rect x="0" y="0" width="210" height="72" rx="6" fill="rgba(255,255,255,0.92)" stroke="#cbd5e1"/>' +
        '<circle cx="14" cy="16" r="5" fill="' + awColor + '"/>' +
        '<text x="26" y="20" font-size="11" font-weight="700" fill="#0f172a">As-Welded (' + r.lr_p.toFixed(2) + ', ' + r.k_r.toFixed(2) + ')</text>' +
        '<polygon points="14,31 19,36 14,41 9,36" fill="' + pwColor + '"/>' +
        '<text x="26" y="40" font-size="11" font-weight="600" fill="#0f172a">PWHT (' + r.lr_p.toFixed(2) + ', ' + r.k_r_pwht.toFixed(2) + ')</text>' +
        '<circle cx="14" cy="56" r="4.5" fill="#9333ea"/>' +
        '<text x="26" y="60" font-size="11" font-weight="600" fill="#0f172a">P=0 Floor (0.00, ' + krFloor.toFixed(2) + ')</text>' +
      "</g>";
  }

  function renderResults(r) {
    lastResult = r;
    clearError();

    $("fadResMeta").textContent =
      "API 579-1 Part 9 Option A | Annex 9F | " + r.unit_system;

    const badge = $("fadVerdictBadge");
    if (r.acceptable) {
      badge.className = "badge badge-pass";
      badge.textContent = t("fad_badge_pass");
    } else {
      badge.className = "badge badge-fail";
      badge.textContent = t("fad_badge_fail");
    }

    const trapAlert = $("fadTrapAlert");
    if (r.zero_pressure_trap) {
      trapAlert.textContent = t("fad_trap_msg");
      trapAlert.classList.remove("hidden");
    } else {
      trapAlert.classList.add("hidden");
    }

    setKpi(
      1,
      t("fad_kpi_point"),
      "(" + r.lr_p.toFixed(3) + ", " + r.k_r.toFixed(3) + ")",
      "K_r,curve = " + r.k_r_curve.toFixed(3) + " | L_r,max = " + r.lr_max.toFixed(3)
    );
    setKpi(
      2,
      t("fad_kpi_margin"),
      (r.fracture_margin >= 0 ? "+" : "") + r.fracture_margin.toFixed(3),
      "RF_P = " + (r.rf_primary !== null ? r.rf_primary.toFixed(2) + "x" : "N/A") + " | Phi = " + r.phi.toFixed(3)
    );
    setKpi(
      3,
      t("fad_kpi_tfloor"),
      fmtTemp(r.t_floor_status, r.t_floor_c, r.t_floor_f),
      "Phi_0 * K_I^SR = " + fmtK(r.k_req_floor_mpa)
    );
    setKpi(
      4,
      t("fad_kpi_tmpt"),
      fmtTemp(r.t_mpt_status, r.t_mpt_c, r.t_mpt_f),
      "PWHT MPT: " + fmtTemp(r.t_mpt_pwht_status, r.t_mpt_pwht_c, r.t_mpt_pwht_f)
    );

    const rows = [
      [t("fad_det_kmat"), fmtK(r.k_mat_mpa) + " (Req: " + (r.k_mat_req_mpa !== null ? fmtK(r.k_mat_req_mpa) : t("fad_t_collapse")) + ")", r.acceptable ? "ok" : "bad"],
      [t("fad_det_phi"), "Phi_0 = " + r.phi_0.toFixed(3) + " | X = " + r.x_val.toFixed(3) + " | xi = " + r.xi.toFixed(3) + " | Phi = " + r.phi.toFixed(3), ""],
      [t("fad_det_pwht"), "K_I^SR = " + fmtK(r.k_isr_pwht_mpa) + " -> K_r = " + r.k_r_pwht.toFixed(3) + " (" + (r.acceptable_pwht ? "PASS" : "FAIL") + ")", r.acceptable_pwht ? "ok" : "bad"],
      [t("fad_det_pwht_floor"), fmtTemp(r.t_floor_pwht_status, r.t_floor_pwht_c, r.t_floor_pwht_f) + " | MPT: " + fmtTemp(r.t_mpt_pwht_status, r.t_mpt_pwht_c, r.t_mpt_pwht_f), ""],
      [
        t("fad_det_kih"),
        r.k_ih_mpa === null
          ? t("fad_kih_none")
          : fmtK(r.k_total_plastic_mpa) + " vs K_IH = " + fmtK(r.k_ih_mpa) + " -> " + r.k_ih_screen_status,
        r.k_ih_screen_status === "EXCEEDS_KIH_RISK" ? "bad" : (r.k_ih_screen_status === "PASS_KIH" ? "ok" : ""),
      ],
    ];

    const list = $("fadDetailList");
    list.innerHTML = "";
    rows.forEach(([k, v, cls]) => {
      const item = document.createElement("div");
      item.className = "detail-row" + (cls ? " " + cls : "");
      item.innerHTML = '<span class="detail-k"></span><span class="detail-v" dir="ltr"></span>';
      item.querySelector(".detail-k").textContent = k;
      item.querySelector(".detail-v").textContent = v;
      list.appendChild(item);
    });

    renderFadSvg(r);

    const notesList = $("fadResNotesList");
    notesList.innerHTML = "";
    (r.notes || []).forEach((n) => {
      const li = document.createElement("li");
      li.textContent = n;
      notesList.appendChild(li);
    });
  }

  function recalculate() {
    updateFieldVisibility();
    const a = numVal("fad_a");
    const kIp = numVal("fad_kip");
    const kIsr = numVal("fad_kisr");
    const sRef = numVal("fad_sref");
    const ys = numVal("fad_ys");
    const uts = numVal("fad_uts");
    const tmode = $("fad_tmode").value;
    const kMat = numVal("fad_kmat");
    const tCold = numVal("fad_tcold");
    const tRef = numVal("fad_tref");
    const kCap = numVal("fad_kcap");
    const pwht = numVal("fad_pwht");
    const kIh = numVal("fad_kih");

    if (a === null || kIp === null || kIsr === null || sRef === null || ys === null || uts === null || tCold === null || tRef === null || kCap === null || pwht === null) {
      showError(t("fad_err_inputs"));
      return;
    }
    if (tmode === "direct_kmat" && kMat === null) {
      showError(t("fad_err_inputs"));
      return;
    }

    try {
      const res = Engine.evaluateFadMpt({
        a: a,
        k_ip: kIp,
        k_isr: kIsr,
        sigma_ref: sRef,
        sigma_ys: ys,
        sigma_uts: uts,
        k_mat: kMat,
        t_cold: tCold,
        t_ref: tRef,
        k_cap: kCap,
        toughness_mode: tmode,
        stress_state: $("fad_stress_state").value,
        lr_max_mode: $("fad_lr_max_mode").value,
        pwht_factor: pwht,
        k_ih: kIh,
        unit_system: currentUnits,
      });
      renderResults(res);
    } catch (err) {
      showError(err && err.message ? err.message : t("fad_err_inputs"));
    }
  }

  function applyPreset(key) {
    document.querySelectorAll("#fadToolPanel .btn-preset").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-fpreset") === key);
    });
    currentUnits = "SI";
    updateUnitLabels();

    $("fad_stress_state").value = "plane_strain";
    $("fad_lr_max_mode").value = "flow_stress";
    $("fad_kcap").value = "110";
    $("fad_pwht").value = "0.30";
    $("fad_kih").value = "";

    if (key === "cold_startup_trap") {
      $("fad_tmode").value = "annex_9f_curve";
      $("fad_a").value = "14";
      $("fad_kip").value = "18";
      $("fad_kisr").value = "68";
      $("fad_sref").value = "110";
      $("fad_ys").value = "345";
      $("fad_uts").value = "550";
      $("fad_tcold").value = "10";
      $("fad_tref").value = "0";
      $("fad_kmat").value = "70";
    } else if (key === "warm_operation") {
      $("fad_tmode").value = "annex_9f_curve";
      $("fad_a").value = "14";
      $("fad_kip").value = "18";
      $("fad_kisr").value = "68";
      $("fad_sref").value = "110";
      $("fad_ys").value = "345";
      $("fad_uts").value = "550";
      $("fad_tcold").value = "60";
      $("fad_tref").value = "0";
      $("fad_kmat").value = "110";
    } else if (key === "sour_pwht_verified") {
      $("fad_tmode").value = "direct_kmat";
      $("fad_a").value = "10";
      $("fad_kip").value = "28";
      $("fad_kisr").value = "22";
      $("fad_sref").value = "165";
      $("fad_ys").value = "310";
      $("fad_uts").value = "485";
      $("fad_kmat").value = "95";
      $("fad_tcold").value = "25";
      $("fad_tref").value = "-10";
      $("fad_pwht").value = "0.20";
      $("fad_kih").value = "45";
    }
    recalculate();
  }

  function copySummary() {
    if (!lastResult) return;
    const r = lastResult;
    const lines = [
      "API 579-1 (2021) Part 9 Option A FAD & MPT Envelope Summary",
      "Verdict: " + r.verdict_code + " (" + r.failure_mode + ")",
      "FAD Point: L_r^P = " + r.lr_p.toFixed(3) + " (L_r,max = " + r.lr_max.toFixed(3) + "), K_r = " + r.k_r.toFixed(3) + " (K_r,curve = " + r.k_r_curve.toFixed(3) + ")",
      "Phi = " + r.phi.toFixed(3) + " (Phi_0 = " + r.phi_0.toFixed(3) + ", xi = " + r.xi.toFixed(3) + ")",
      "T_floor (P=0): " + fmtTemp(r.t_floor_status, r.t_floor_c, r.t_floor_f),
      "Required MPT: " + fmtTemp(r.t_mpt_status, r.t_mpt_c, r.t_mpt_f),
      "PWHT (" + (r.pwht_factor * 100).toFixed(0) + "% K_I^SR): K_r = " + r.k_r_pwht.toFixed(3) + " (" + (r.acceptable_pwht ? "PASS" : "FAIL") + ")",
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

  document.querySelectorAll(".seg-btn[data-funit]").forEach((btn) => {
    btn.addEventListener("click", () => convertInputsForUnitSwitch(btn.getAttribute("data-funit")));
  });
  document.querySelectorAll("#fadToolPanel .btn-preset").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.getAttribute("data-fpreset")));
  });

  $("fadForm").addEventListener("input", recalculate);
  $("fadForm").addEventListener("change", recalculate);
  $("fadCopyBtn").addEventListener("click", copySummary);
  $("fadPrintBtn").addEventListener("click", () => window.print());
  Portal.onLangChange(() => {
    if (lastResult) renderResults(lastResult);
  });

  applyPreset("cold_startup_trap");
})();
