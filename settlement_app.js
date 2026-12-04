(function () {
  "use strict";

  const Engine = window.SettlementEngine;
  const Portal = window.MKPortal;
  if (!Engine || !Portal) return;

  const $ = (id) => document.getElementById(id);
  const t = (key) => Portal.t(key);

  let currentMod = "bulge";
  let currentUnits = "SI";
  let lastResult = null;

  function numVal(id) {
    const el = $(id);
    if (!el || el.value.trim() === "") return null;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : null;
  }

  function intVal(id) {
    const el = $(id);
    if (!el || el.value.trim() === "") return null;
    const n = Number(el.value);
    return Number.isInteger(n) ? n : null;
  }

  function updateUnitLabels() {
    const isSi = currentUnits === "SI";
    document.querySelectorAll(".unit-s-small").forEach((el) => (el.textContent = isSi ? "(mm)" : "(in.)"));
    document.querySelectorAll(".unit-s-rad").forEach((el) => (el.textContent = isSi ? "(mm)" : "(ft)"));
    document.querySelectorAll(".unit-s-big").forEach((el) => (el.textContent = isSi ? "(m)" : "(ft)"));
    document.querySelectorAll(".unit-s-stress").forEach((el) => (el.textContent = isSi ? "(MPa)" : "(psi)"));

    document.querySelectorAll(".seg-btn[data-sunit]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-sunit") === currentUnits);
    });

    const bulgeFormEl = $("sBulgeFormula");
    if (bulgeFormEl) {
      bulgeFormEl.textContent = isSi ? t("s_bulge_formula_si") : t("s_bulge_formula_usc");
    }
    const survFormEl = $("sSurveyFormula");
    if (survFormEl) {
      survFormEl.textContent = isSi ? t("s_surv_formula_si") : t("s_surv_formula_usc");
    }
  }

  function scaleNumericField(id, factor, decimals) {
    const el = $(id);
    if (!el || el.value.trim() === "") return;
    const v = Number(el.value);
    if (Number.isFinite(v)) {
      el.value = (v * factor).toFixed(decimals).replace(/\.?0+$/, "");
    }
  }

  function convertInputsForUnitSwitch(newUnit) {
    if (newUnit === currentUnits) return;
    const toUsc = newUnit === "USC";
    const smallFactor = toUsc ? 1 / Engine.MM_PER_IN : Engine.MM_PER_IN;
    const radFactor = toUsc ? 1 / Engine.MM_PER_FT : Engine.MM_PER_FT;
    const bigFactor = toUsc ? 1 / Engine.M_PER_FT : Engine.M_PER_FT;
    const stressFactor = toUsc ? 1 / Engine.MPA_PER_PSI : Engine.MPA_PER_PSI;

    ["s_b_meas", "s_e_meas", "s_e_bew", "s_e_be"].forEach((id) => scaleNumericField(id, smallFactor, 3));
    scaleNumericField("s_b_rad", radFactor, 3);
    ["s_c_d", "s_c_h", "s_s_d", "s_s_int"].forEach((id) => scaleNumericField(id, bigFactor, 3));
    ["s_c_y", "s_c_e"].forEach((id) => scaleNumericField(id, stressFactor, 1));

    const elevEl = $("s_c_elev");
    if (elevEl && elevEl.value.trim() !== "") {
      const tokens = elevEl.value.split(/[\s,;]+/).filter(Boolean);
      if (tokens.length && tokens.every((tok) => Number.isFinite(Number(tok)))) {
        elevEl.value = tokens
          .map((tok) => (Number(tok) * smallFactor).toFixed(3).replace(/\.?0+$/, ""))
          .join(", ");
      }
    }

    currentUnits = newUnit;
    updateUnitLabels();
    recalculate();
  }

  function switchModule(modName) {
    currentMod = modName;
    const mods = {
      bulge: "sModBulge",
      edge: "sModEdge",
      cosine: "sModCosine",
      survey: "sModSurvey",
    };
    Object.keys(mods).forEach((k) => {
      const card = $(mods[k]);
      if (card) card.classList.toggle("hidden", k !== currentMod);
    });
    document.querySelectorAll(".sub-tab[data-smod]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-smod") === currentMod);
    });
    recalculate();
  }

  function setBadge(cls, text) {
    const badge = $("sVerdictBadge");
    badge.textContent = text;
    badge.className = "badge " + cls;
  }

  function setKpi(idx, label, value, sub) {
    $("sKpi" + idx + "Lbl").textContent = label;
    $("sKpi" + idx + "Val").textContent = value;
    $("sKpi" + idx + "Sub").textContent = sub || "";
  }

  function renderDetails(rows) {
    const list = $("sDetailList");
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

  function translateNote(nc) {
    switch (nc.code) {
      case "bulge_exceeds": return t("s_note_bulge_exceeds");
      case "patch_prohibited": return t("s_note_patch_prohibited");
      case "bulge_thin": return t("s_note_bulge_thin").replace("{pct}", nc.pct);
      case "bulge_ok": return t("s_note_bulge_ok");
      case "b252_caution": return t("s_note_b252");
      case "edge_fail": return t("s_note_edge_fail");
      case "edge_ndt": return t("s_note_edge_ndt");
      case "edge_ok": return t("s_note_edge_ok");
      case "hydrotest_waiver": return t("s_note_hydro");
      case "cosine_r2_low": return t("s_note_cos_r2").replace("{r2}", nc.r2);
      case "cosine_spacing_exceeds":
        return t("s_note_cos_sp").replace("{L}", nc.L).replace(/\{unit\}/g, nc.unit).replace("{max}", nc.max);
      case "cosine_fail": return t("s_note_cos_fail");
      case "cosine_ok": return t("s_note_cos_ok");
      case "min_shell_pts": return t("s_note_surv_min8");
      case "shell_spacing":
        return t("s_note_surv_sp").replace("{arc}", nc.arc).replace(/\{unit\}/g, nc.unit).replace("{max}", nc.max);
      case "odd_pts": return t("s_note_surv_odd");
      case "int_spacing":
        return t("s_note_surv_int").replace("{val}", nc.val).replace(/\{unit\}/g, nc.unit).replace("{max}", nc.max);
      case "min_diameters": return t("s_note_surv_dia").replace("{val}", nc.val);
      case "survey_ok": return t("s_note_surv_ok");
      default: return "";
    }
  }

  function renderNotes(noteCodes, fallbackNotes) {
    const ul = $("sResNotesList");
    ul.innerHTML = "";
    const texts = (noteCodes && noteCodes.length)
      ? noteCodes.map(translateNote).filter(Boolean)
      : (fallbackNotes || []);
    texts.forEach((txt) => {
      const li = document.createElement("li");
      li.textContent = txt;
      ul.appendChild(li);
    });
  }

  function showError(msg) {
    setBadge("badge-fail", t("s_verdict_err"));
    $("sMissingAlert").textContent = msg;
    $("sMissingAlert").classList.remove("hidden");
    $("sResultsBody").classList.add("hidden");
    lastResult = null;
  }

  function recalculate() {
    updateUnitLabels();
    const modTag = {
      bulge: "B.3.3 / 9.11.1.1 d)",
      edge: "B.3.4 / Fig. B.11-B.12",
      cosine: "B.2.2.4 / B.3.2.1",
      survey: "B.2.1 / Fig. B.1-B.2",
    }[currentMod];
    $("sResMeta").textContent = modTag + " · " + currentUnits;
    $("sStationWrap").classList.add("hidden");

    if (currentMod === "bulge") {
      const B = numVal("s_b_meas");
      const R = numVal("s_b_rad");
      if (B === null || R === null || B < 0 || R <= 0) {
        showError(t("s_err_bulge"));
        return;
      }
      const r = Engine.computeLocalBulgeDepression({
        measured_depth: B,
        inscribed_radius: R,
        units: currentUnits,
        location: $("s_b_loc").value,
        single_pass_lap_weld: $("s_b_lap").checked,
      });
      lastResult = r;
      $("sMissingAlert").classList.add("hidden");
      $("sResultsBody").classList.remove("hidden");

      if (r.verdict === "FAIL") setBadge("badge-fail", t("s_verdict_fail"));
      else if (r.thin_margin) setBadge("badge-warn", t("s_verdict_thin"));
      else setBadge("badge-pass", t("s_verdict_pass"));

      const isSi = currentUnits === "SI";
      setKpi(1, t("s_kpi_meas_b"),
        (isSi ? r.measured_mm.toFixed(2) + " mm" : r.measured_in.toFixed(3) + " in."),
        (isSi ? r.measured_in.toFixed(3) + " in." : r.measured_mm.toFixed(2) + " mm")
      );
      setKpi(2, t("s_kpi_allow_bb"),
        (isSi ? r.allowable_mm.toFixed(2) + " mm" : r.allowable_in.toFixed(3) + " in."),
        (isSi ? r.allowable_in.toFixed(3) + " in." : r.allowable_mm.toFixed(2) + " mm")
      );
      setKpi(3, t("s_kpi_ratio_b"),
        r.ratio.toFixed(2),
        (r.ratio * 100).toFixed(1) + "%"
      );
      setKpi(4, t("s_kpi_patch"),
        r.patch_code === "prohibited" ? t("s_patch_prohibited") : t("s_patch_eligible"),
        "9.11.1.1 d)"
      );

      renderDetails([
        { label: t("s_det_clause"), value: r.clause, mono: true, ltr: true },
        {
          label: t("s_det_loc"),
          value: $("s_b_loc").value === "remote" ? t("s_opt_loc_remote") : t("s_opt_loc_near"),
          mono: false,
          ltr: false,
        },
      ]);
      renderNotes(r.note_codes, r.notes);
      return;
    }

    if (currentMod === "edge") {
      const B = numVal("s_e_meas");
      const Bew = numVal("s_e_bew");
      const Be = numVal("s_e_be");
      const alpha = numVal("s_e_alpha");
      if (B === null || Bew === null || B < 0 || Bew <= 0) {
        showError(t("s_err_edge"));
        return;
      }
      if (Be !== null && Be < Bew) {
        showError(t("s_err_edge_be"));
        return;
      }
      if (Be !== null && alpha !== null && (alpha < 0 || alpha > 90)) {
        showError(t("s_err_edge_alpha"));
        return;
      }
      const r = Engine.computeEdgeSettlement({
        measured_B: B,
        Bew: Bew,
        Be: Be,
        weld_angle_deg: alpha,
        units: currentUnits,
      });
      lastResult = r;
      $("sMissingAlert").classList.add("hidden");
      $("sResultsBody").classList.remove("hidden");

      if (r.verdict === "FAIL") setBadge("badge-fail", t("s_verdict_fail"));
      else if (r.verdict === "PASS_WITH_NDT") setBadge("badge-warn", t("s_verdict_ndt"));
      else setBadge("badge-pass", t("s_verdict_pass"));

      const isSi = currentUnits === "SI";
      setKpi(1, t("s_kpi_meas_b"),
        (isSi ? r.measured_mm.toFixed(2) + " mm" : r.measured_in.toFixed(3) + " in."),
        (isSi ? r.measured_in.toFixed(3) + " in." : r.measured_mm.toFixed(2) + " mm")
      );
      setKpi(2, t("s_kpi_allow_lim"),
        (isSi ? r.allowable_mm.toFixed(2) + " mm" : r.allowable_in.toFixed(3) + " in."),
        (isSi ? r.allowable_in.toFixed(3) + " in." : r.allowable_mm.toFixed(2) + " mm")
      );
      setKpi(3, t("s_kpi_pct_lim"),
        r.percent_of_limit.toFixed(1) + "%",
        r.ratio.toFixed(3)
      );
      setKpi(4, t("s_kpi_hydro_flag"),
        r.hydrotest_waiver_caution ? t("s_yes_caution") : t("s_no"),
        "B.3.4.7"
      );

      let basisTxt = t("s_basis_bew");
      if (r.basis_code.code === "be") basisTxt = t("s_basis_be");
      else if (r.basis_code.code === "b_alpha") basisTxt = t("s_basis_balpha").replace("{alpha}", r.basis_code.alpha);

      const ndtTxt = t("s_ndt_" + (r.ndt_code === "fail" ? "fail" : r.ndt_code === "ndt_gt50" ? "gt50" : r.ndt_code === "ndt_le50" ? "le50" : "pass"));

      renderDetails([
        { label: t("s_det_basis"), value: basisTxt, mono: false, ltr: false },
        { label: t("s_det_ndt"), value: ndtTxt, mono: false, ltr: false },
      ]);
      renderNotes(r.note_codes, r.notes);
      return;
    }

    if (currentMod === "cosine") {
      const D = numVal("s_c_d");
      const H = numVal("s_c_h");
      const Y = numVal("s_c_y");
      const E = numVal("s_c_e");
      const rawElev = $("s_c_elev").value.split(/[\s,;]+/).filter(Boolean);
      const elev = rawElev.map(Number);
      if (
        D === null || H === null || Y === null || E === null ||
        D <= 0 || H <= 0 || Y <= 0 || E <= 0 ||
        elev.length < 8 || elev.some((v) => !Number.isFinite(v))
      ) {
        showError(t("s_err_cos"));
        return;
      }

      let r;
      try {
        r = Engine.computeOutOfPlaneCosine({
          elevations: elev,
          diameter: D,
          height: H,
          yield_strength: Y,
          youngs_modulus: E,
          units: currentUnits,
        });
      } catch (err) {
        showError(err.message);
        return;
      }

      lastResult = r;
      $("sMissingAlert").classList.add("hidden");
      $("sResultsBody").classList.remove("hidden");

      if (r.verdict === "FAIL") setBadge("badge-fail", t("s_verdict_fail"));
      else if (!r.r_squared_ok) setBadge("badge-warn", t("s_verdict_thin"));
      else setBadge("badge-pass", t("s_verdict_pass"));

      const isSi = currentUnits === "SI";
      setKpi(1, t("s_kpi_max_si"),
        (isSi ? r.max_Si_mm.toFixed(2) + " mm" : r.max_Si_in.toFixed(3) + " in."),
        t("s_station_n").replace("{n}", r.governing_station_index)
      );
      setKpi(2, t("s_kpi_allow_smax"),
        (isSi ? r.allowable_Smax_mm.toFixed(2) + " mm" : r.allowable_Smax_in.toFixed(3) + " in."),
        (isSi ? r.allowable_Smax_in.toFixed(3) + " in." : r.allowable_Smax_mm.toFixed(2) + " mm")
      );
      setKpi(3, t("s_kpi_r2"),
        r.r_squared.toFixed(4),
        r.r_squared_ok ? t("s_r2_ok") : t("s_r2_low")
      );
      setKpi(4, t("s_kpi_arc_l"),
        r.arc_length.toFixed(2) + " " + r.arc_length_unit,
        "N = " + r.num_points
      );

      renderDetails([
        { label: t("s_det_clause"), value: r.clause, mono: true, ltr: true },
        {
          label: t("s_det_coeffs"),
          value: "a=" + r.cosine_coeffs.a.toFixed(2) + ", b=" + r.cosine_coeffs.b.toFixed(2) + ", c=" + r.cosine_coeffs.c.toFixed(2),
          mono: true,
          ltr: true,
        },
      ]);

      // Station table
      const tbody = $("sStationBody");
      tbody.innerHTML = "";
      for (let i = 0; i < r.num_points; i++) {
        const tr = document.createElement("tr");
        if (i + 1 === r.governing_station_index) tr.className = "gov-row";
        const cells = [
          String(i + 1),
          r.station_elev[i].toFixed(2) + " " + r.elev_unit,
          r.station_fitted[i].toFixed(2) + " " + r.elev_unit,
          r.station_Si[i].toFixed(2) + " " + r.elev_unit,
        ];
        cells.forEach((txt) => {
          const td = document.createElement("td");
          td.textContent = txt;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      }
      $("sStationWrap").classList.remove("hidden");

      renderNotes(r.note_codes, r.notes);
      return;
    }

    if (currentMod === "survey") {
      const D = numVal("s_s_d");
      const N = intVal("s_s_n");
      const intSp = numVal("s_s_int");
      const nDia = intVal("s_s_dia");
      if (D === null || N === null || D <= 0 || N <= 0) {
        showError(t("s_err_surv"));
        return;
      }
      let r;
      try {
        r = Engine.checkSurveyLayout({
          diameter: D,
          num_shell_points: N,
          units: currentUnits,
          internal_spacing: intSp,
          num_diameters: nDia,
        });
      } catch (err) {
        showError(err.message);
        return;
      }
      lastResult = r;
      $("sMissingAlert").classList.add("hidden");
      $("sResultsBody").classList.remove("hidden");

      setBadge(r.verdict === "PASS" ? "badge-pass" : "badge-fail",
        r.verdict === "PASS" ? t("s_verdict_pass") : t("s_verdict_fail"));

      setKpi(1, t("s_kpi_circ"),
        r.circumference.toFixed(2) + " " + r.arc_length_unit,
        "D = " + r.diameter.toFixed(2) + " " + r.arc_length_unit
      );
      setKpi(2, t("s_kpi_shell_l"),
        r.arc_length.toFixed(2) + " " + r.arc_length_unit,
        "max " + r.max_shell_spacing + " " + r.arc_length_unit
      );
      setKpi(3, t("s_kpi_min_pts"),
        String(r.min_points_required),
        "N = " + r.num_shell_points
      );
      setKpi(4, t("s_kpi_even_rec"),
        String(r.recommended_even_points),
        "Fig. B.1"
      );

      renderDetails([
        { label: t("s_det_clause"), value: r.clause, mono: true, ltr: true },
        {
          label: t("s_det_max_int"),
          value: r.max_internal_spacing + " " + r.arc_length_unit,
          mono: true,
          ltr: true,
        },
      ]);
      renderNotes(r.note_codes, r.notes);
    }
  }

  function applyPreset(key) {
    document.querySelectorAll("#settlementToolPanel .s-preset").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-spreset") === key);
    });

    currentUnits = "SI";
    updateUnitLabels();

    if (key === "bulge_thin") {
      $("s_b_meas").value = "28";
      $("s_b_rad").value = "1000";
      $("s_b_loc").value = "remote";
      $("s_b_lap").checked = true;
      switchModule("bulge");
    } else if (key === "bulge_fail") {
      $("s_b_meas").value = "45";
      $("s_b_rad").value = "800";
      $("s_b_loc").value = "remote";
      $("s_b_lap").checked = true;
      switchModule("bulge");
    } else if (key === "edge_ndt") {
      $("s_e_meas").value = "68";
      $("s_e_bew").value = "80";
      $("s_e_be").value = "120";
      $("s_e_alpha").value = "90";
      switchModule("edge");
    } else if (key === "cosine_bump") {
      $("s_c_d").value = "24";
      $("s_c_h").value = "12";
      $("s_c_y").value = "250";
      $("s_c_e").value = "200000";
      $("s_c_elev").value = "0, 0, 0, -120, 0, 0, 0, 0";
      switchModule("cosine");
    } else if (key === "survey_ok") {
      $("s_s_d").value = "36";
      $("s_s_n").value = "12";
      $("s_s_int").value = "3";
      $("s_s_dia").value = "4";
      switchModule("survey");
    }
  }

  function copySummary() {
    if (!lastResult) return;
    const r = lastResult;
    const lines = [
      "API 653 Annex B Tank Settlement Screening Summary",
      "Module: " + r.module + " (" + r.clause + ") | Units: " + r.units,
      "Verdict: " + r.verdict,
    ];
    if (r.module === "local_bulge_depression") {
      lines.push(
        "Measured B: " + r.measured_mm.toFixed(2) + " mm (" + r.measured_in.toFixed(3) + " in.)",
        "Allowable BB: " + r.allowable_mm.toFixed(2) + " mm (" + r.allowable_in.toFixed(3) + " in.)",
        "Ratio: " + r.ratio.toFixed(3),
        "Welded Patch (9.11.1.1 d)): " + r.welded_patch_eligibility
      );
    } else if (r.module === "edge_settlement") {
      lines.push(
        "Measured B: " + r.measured_mm.toFixed(2) + " mm (" + r.measured_in.toFixed(3) + " in.)",
        "Allowable: " + r.allowable_mm.toFixed(2) + " mm (" + r.allowable_in.toFixed(3) + " in.) [" + r.basis + "]",
        "Percent of Limit: " + r.percent_of_limit.toFixed(1) + "%",
        "NDT / Action: " + r.ndt_action,
        "Hydrotest Waiver Caution (B.3.4.7): " + (r.hydrotest_waiver_caution ? "YES" : "NO")
      );
    } else if (r.module === "out_of_plane_cosine") {
      lines.push(
        "Max |Si|: " + r.max_Si_mm.toFixed(2) + " mm (" + r.max_Si_in.toFixed(3) + " in.) at Station " + r.governing_station_index,
        "Allowable Smax: " + r.allowable_Smax_mm.toFixed(2) + " mm (" + r.allowable_Smax_in.toFixed(3) + " in.)",
        "R^2: " + r.r_squared.toFixed(4),
        "Arc Spacing L: " + r.arc_length.toFixed(2) + " " + r.arc_length_unit
      );
    } else if (r.module === "survey_layout") {
      lines.push(
        "Diameter: " + r.diameter + " " + r.arc_length_unit + " | Shell Points: " + r.num_shell_points,
        "Shell Arc Spacing L: " + r.arc_length + " " + r.arc_length_unit + " (max " + r.max_shell_spacing + ")",
        "Min Required Points: " + r.min_points_required + " (even rec: " + r.recommended_even_points + ")"
      );
    }
    if (r.notes && r.notes.length) {
      lines.push("Notes: " + r.notes.join(" | "));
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
  document.querySelectorAll(".seg-btn[data-sunit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      convertInputsForUnitSwitch(btn.getAttribute("data-sunit"));
    });
  });

  document.querySelectorAll(".sub-tab[data-smod]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchModule(btn.getAttribute("data-smod"));
    });
  });

  document.querySelectorAll("#settlementToolPanel .s-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyPreset(btn.getAttribute("data-spreset"));
    });
  });

  $("settlementForm").addEventListener("input", recalculate);
  $("settlementForm").addEventListener("change", recalculate);
  $("sCopyBtn").addEventListener("click", copySummary);
  $("sPrintBtn").addEventListener("click", () => window.print());

  Portal.onLangChange(() => {
    recalculate();
  });

  // Initialize
  applyPreset("bulge_thin");
})();
