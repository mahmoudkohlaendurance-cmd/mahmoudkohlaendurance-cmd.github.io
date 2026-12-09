(function () {
  "use strict";

  const Engine = window.HeaderInsert;
  const Portal = window.MKPortal;
  if (!Engine || !Portal) return;

  const $ = (id) => document.getElementById(id);
  const t = (key) => Portal.t(key);

  let lastResult = null;
  let chartCssW = 640;
  let chartCssH = 260;

  function numVal(id) {
    const el = $(id);
    if (!el || String(el.value).trim() === "") return null;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : null;
  }

  function openingMode() {
    const active = document.querySelector("#headerinsertToolPanel [data-hi-open].active");
    return active && active.getAttribute("data-hi-open") === "code" ? "code" : "field";
  }

  function setOpening(mode) {
    document.querySelectorAll("#headerinsertToolPanel [data-hi-open]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-hi-open") === mode);
    });
  }

  function fmtMm(value) {
    return value.toFixed(2) + " mm";
  }

  function fmtRatio(row) {
    return row.ratio2.toFixed(2);
  }

  function setKpi(n, label, value, sub, tone) {
    $("hiKpi" + n + "Lbl").textContent = label;
    const val = $("hiKpi" + n + "Val");
    val.textContent = value;
    val.classList.remove("margin-pos", "margin-neg");
    if (tone === "pass") val.classList.add("margin-pos");
    if (tone === "fail") val.classList.add("margin-neg");
    $("hiKpi" + n + "Sub").textContent = sub;
  }

  function showError(reason) {
    const alert = $("hiMissingAlert");
    alert.textContent = t("hi_err_generic") + " (" + reason + ")";
    alert.classList.remove("hidden");
    $("hiResultsBody").classList.add("hidden");
    const badge = $("hiVerdictBadge");
    badge.className = "badge badge-warn";
    badge.textContent = t("hi_badge_err");
    lastResult = { ok: false, reason: reason };
  }

  function clearError() {
    $("hiMissingAlert").classList.add("hidden");
    $("hiResultsBody").classList.remove("hidden");
  }

  function addDetail(label, value) {
    const row = document.createElement("div");
    row.className = "detail-row";
    const name = document.createElement("span");
    name.textContent = label;
    const num = document.createElement("span");
    num.dir = "ltr";
    num.textContent = value;
    row.appendChild(name);
    row.appendChild(num);
    $("hiDetailList").appendChild(row);
  }

  function columnLabel(joint, furnace, contents) {
    if (joint === "longitudinal") return t("hi_col_long");
    if (furnace) return t("hi_col_furnace");
    if (contents === "steam") return t("hi_col_steam");
    return t("hi_col_water");
  }

  function pipeCase(input, efficiency) {
    return Engine.caseRatio({
      P: input.P,
      S: input.Spipe,
      E: efficiency,
      y: input.y,
      D: input.D,
      tNom: input.tPipe,
      c: input.c,
      undertoleranceFraction: input.utFrac,
      undertoleranceAbsolute: null,
    });
  }

  function plateCase(input, efficiency) {
    return Engine.caseRatio({
      P: input.P,
      S: input.Splate,
      E: efficiency,
      y: input.y,
      D: input.D,
      tNom: input.tPlate,
      c: input.c,
      undertoleranceFraction: null,
      undertoleranceAbsolute: input.utPlate,
    });
  }

  function readInput() {
    const npsEl = $("hiNps");
    const npsOpt = npsEl && npsEl.selectedOptions ? npsEl.selectedOptions[0] : null;
    return {
      nps: numVal("hiNps"),
      npsLabel: npsOpt ? npsOpt.textContent : "",
      D: numVal("hiOd"),
      P: numVal("hiP"),
      Spipe: numVal("hiSpipe"),
      Splate: numVal("hiSplate"),
      y: numVal("hiY"),
      tPipe: numVal("hiTpipe"),
      utFrac: numVal("hiUtFrac"),
      tPlate: numVal("hiTplate"),
      utPlate: numVal("hiUtPlate"),
      c: numVal("hiC"),
      hole: numVal("hiHole"),
      pitch: numVal("hiPitch"),
      joint: $("hiJoint").value,
      furnace: $("hiFurnace").checked,
      contents: $("hiContents").value,
      mode: openingMode(),
    };
  }

  function drawChart(result) {
    const canvas = $("hiChart");
    const parent = canvas.parentElement;
    if (!parent || parent.clientWidth < 40) return;
    chartCssW = parent.clientWidth;
    chartCssH = 260;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(chartCssW * dpr);
    canvas.height = Math.round(chartCssH * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, chartCssW, chartCssH);
    ctx.direction = "ltr";

    const font = getComputedStyle(document.body).fontFamily;
    const bars = [
      { label: t("hi_bar_pierced"), ratio: result.pierced.ratio, ratio2: result.pierced.ratio2 },
      { label: t("hi_bar_solid"), ratio: result.solid.ratio, ratio2: result.solid.ratio2 },
      { label: t("hi_bar_plate"), ratio: result.plate.ratio, ratio2: result.plate.ratio2 },
    ];
    const maxR = Math.max(1.25, bars[0].ratio, bars[1].ratio, bars[2].ratio) * 1.18;
    const padL = 48;
    const padR = 12;
    const padT = 22;
    const padB = 46;
    const plotW = chartCssW - padL - padR;
    const plotH = chartCssH - padT - padB;
    const yOf = (ratio) => padT + plotH - (ratio / maxR) * plotH;

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#475569";
    ctx.font = "11px " + font;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let i = 0; i <= 4; i += 1) {
      const rv = (maxR * i) / 4;
      const y = yOf(rv);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillText(rv.toFixed(2), padL - 6, y);
    }

    const yPass = yOf(1);
    ctx.strokeStyle = "#0f172a";
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(padL, yPass);
    ctx.lineTo(padL + plotW, yPass);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = "left";
    ctx.fillStyle = "#0f172a";
    ctx.fillText("1.0", padL + 4, yPass - 8);

    const gap = 22;
    const barW = Math.min(92, (plotW - gap * 4) / 3);
    const total = bars.length * barW + (bars.length - 1) * gap;
    let x = padL + (plotW - total) / 2;
    const hit = [];
    bars.forEach((bar) => {
      const h = Math.max(2, (bar.ratio / maxR) * plotH);
      const y = padT + plotH - h;
      ctx.fillStyle = bar.ratio >= 1 ? "#166534" : "#991b1b";
      ctx.fillRect(x, y, barW, h);
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 13px " + font;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(bar.ratio2.toFixed(2), x + barW / 2, y - 2);
      ctx.font = "12px " + font;
      ctx.fillStyle = "#334155";
      ctx.textBaseline = "top";
      ctx.fillText(bar.label, x + barW / 2, padT + plotH + 8);
      hit.push({ x: x, y: y, w: barW, h: h, label: bar.label, ratio2: bar.ratio2 });
      x += barW + gap;
    });
    canvas._hiBars = hit;
    canvas.setAttribute("aria-label", t("hi_chart_cap"));
  }

  function render(result) {
    const group = document.querySelector("#headerinsertToolPanel .segmented");
    if (group) group.setAttribute("aria-label", t("hi_lbl_opening"));
    clearError();
    const basis = result.mode === "field" ? t("hi_sub_field") : t("hi_sub_code");
    const piercedTone = result.pierced.pass ? "pass" : "fail";
    const solidTone = result.solid.pass ? "pass" : "fail";
    const plateTone = result.plate.pass ? "pass" : "fail";
    setKpi(1, t("hi_kpi_e"), result.E.toFixed(3), basis + " | d = " + fmtMm(result.opening), null);
    setKpi(2, t("hi_kpi_treq"), fmtMm(result.pierced.tRequired), t("hi_sub_treq"), null);
    setKpi(3, t("hi_kpi_tavail"), fmtMm(result.pierced.tAvailable), t("hi_sub_tavail"), null);
    setKpi(4, t("hi_kpi_rp"), fmtRatio(result.pierced), result.pierced.pass ? t("hi_sub_pass") : t("hi_sub_fail"), piercedTone);
    setKpi(5, t("hi_kpi_rs"), fmtRatio(result.solid), "E = 1 | " + (result.solid.pass ? t("hi_sub_pass") : t("hi_sub_fail")), solidTone);
    setKpi(
      6,
      t("hi_kpi_rpl"),
      fmtRatio(result.plate),
      "E = 1 | " + fmtMm(result.tPlate) + " | " + (result.plate.pass ? t("hi_sub_pass") : t("hi_sub_fail")),
      plateTone
    );
    setKpi(
      7,
      t("hi_kpi_pw"),
      result.nde.method,
      (result.nde.volumetricRequired ? t("hi_pw_yes") : t("hi_pw_no")) + " | " + result.column,
      null
    );

    const badge = $("hiVerdictBadge");
    badge.className = result.pierced.pass ? "badge badge-pass" : "badge badge-fail";
    badge.textContent = result.pierced.pass ? t("hi_badge_pass") : t("hi_badge_fail");
    $("hiResMeta").textContent = t("hi_meta");

    const list = $("hiDetailList");
    while (list.firstChild) list.removeChild(list.firstChild);
    addDetail(t("hi_det_opening"), fmtMm(result.opening));
    addDetail(t("hi_det_r"), fmtMm(result.piercedR));
    addDetail(t("hi_det_code_e"), result.Ecode.toFixed(3));
    addDetail(t("hi_det_code_ratio"), fmtRatio(result.piercedCode));
    addDetail(t("hi_det_plate_pierced"), fmtRatio(result.platePierced) + " | " + fmtMm(result.tPlate));
    addDetail(t("hi_col_label"), result.column);

    drawChart(result);
    const readout = $("hiChartReadout");
    if (readout && !readout.dataset.hot) readout.textContent = t("hi_chart_hover");
    lastResult = result;
  }

  function recalculate() {
    const input = readInput();
    const needed = ["nps", "D", "P", "Spipe", "Splate", "y", "tPipe", "utFrac", "tPlate", "utPlate", "c", "hole", "pitch"];
    for (let i = 0; i < needed.length; i += 1) {
      if (input[needed[i]] === null) {
        showError("missing " + needed[i]);
        return;
      }
    }

    const codeLig = Engine.ligamentEfficiency(input.pitch, input.hole);
    if (!codeLig.ok) {
      showError(codeLig.reason);
      return;
    }

    let opening = input.hole;
    if (input.mode === "field") {
      const field = Engine.fieldOpeningDiameter(input.hole, input.c);
      if (!field.ok) {
        showError(field.reason);
        return;
      }
      opening = field.d;
    }
    const lig = input.mode === "field" ? Engine.ligamentEfficiency(input.pitch, opening) : codeLig;
    if (!lig.ok) {
      showError(lig.reason);
      return;
    }

    const pierced = pipeCase(input, lig.E);
    const solid = pipeCase(input, 1);
    const piercedCode = pipeCase(input, codeLig.E);
    const plate = plateCase(input, 1);
    const platePierced = plateCase(input, lig.E);
    const steps = [pierced, solid, piercedCode, plate, platePierced];
    for (let i = 0; i < steps.length; i += 1) {
      if (!steps[i].ok) {
        showError(steps[i].reason);
        return;
      }
    }

    const nde = Engine.pw11Screen({
      joint: input.joint,
      nps: input.nps,
      thicknessMm: input.tPipe,
      furnaceExposed: input.furnace,
      contents: input.contents,
    });
    if (!nde.ok) {
      showError(nde.reason);
      return;
    }

    const direct = Engine.requiredThickness({
      P: input.P,
      S: input.Spipe,
      E: lig.E,
      y: input.y,
      D: input.D,
      tNom: input.tPipe,
      c: input.c,
    });
    if (!direct.ok) {
      showError(direct.reason);
      return;
    }

    render({
      ok: true,
      mode: input.mode,
      opening: opening,
      E: lig.E,
      Ecode: codeLig.E,
      tPlate: input.tPlate,
      pierced: pierced,
      solid: solid,
      piercedCode: piercedCode,
      plate: plate,
      platePierced: platePierced,
      piercedR: direct.R,
      nde: nde,
      column: columnLabel(input.joint, input.furnace, input.contents),
      input: input,
    });
  }

  function copySummary() {
    if (!lastResult) return;
    if (!lastResult.ok) {
      Portal.showToast(t("msg_copy_err"));
      return;
    }
    const r = lastResult;
    const lines = [
      "ASME Section I header window insert screening summary",
      "Invented inputs. Not a certified design.",
      "Opening basis: " + (r.mode === "field" ? "field practice, hole plus 2 x corrosion allowance" : "PG-52.2.1 hole diameter only"),
      "E = " + r.E.toFixed(3) + " | opening = " + fmtMm(r.opening),
      "PG-52.2.1 efficiency (hole only) = " + r.Ecode.toFixed(3),
      "Pierced pipe: t_req = " + fmtMm(r.pierced.tRequired) + ", t_avail = " + fmtMm(r.pierced.tAvailable) + ", t_avail/t_req = " + fmtRatio(r.pierced),
      "Solid pipe: t_avail/t_req = " + fmtRatio(r.solid) + " (E = 1)",
      "Solid plate: t_avail/t_req = " + fmtRatio(r.plate) + " (E = 1, t = " + fmtMm(r.tPlate) + ")",
      "Pierced pipe with the code opening: t_avail/t_req = " + fmtRatio(r.piercedCode),
      "Pierced plate with the same efficiency: t_avail/t_req = " + fmtRatio(r.platePierced),
      "Table PW-11: " + (r.nde.volumetricRequired ? "volumetric examination required" : "volumetric examination not required by this row") + ". Method: " + r.nde.method,
      "Column: " + r.column,
      "Allowable stresses are selected inputs, not a Section II, Part D lookup.",
      "Undertolerances are example inputs. PG-27.4.7 uses the pipe specification tolerance.",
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

  function applyExample() {
    $("hiNps").value = "8";
    $("hiOd").value = "219.1";
    $("hiP").value = "4.6";
    $("hiSpipe").value = "118";
    $("hiSplate").value = "115";
    $("hiY").value = "0.4";
    $("hiTpipe").value = "10.3";
    $("hiUtFrac").value = "0.125";
    $("hiTplate").value = "16";
    $("hiUtPlate").value = "0.3";
    $("hiC").value = "2";
    $("hiHole").value = "42";
    $("hiPitch").value = "100";
    $("hiJoint").value = "circumferential";
    $("hiContents").value = "steam_or_water";
    $("hiFurnace").checked = true;
    setOpening("field");
    document.querySelectorAll("#headerinsertToolPanel .btn-preset").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-hi-preset") === "nps8");
    });
    recalculate();
  }

  const chart = $("hiChart");
  chart.addEventListener("pointermove", (event) => {
    const bars = chart._hiBars || [];
    const rect = chart.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const mx = ((event.clientX - rect.left) / rect.width) * chartCssW;
    const my = ((event.clientY - rect.top) / rect.height) * chartCssH;
    const hit = bars.find((bar) => mx >= bar.x && mx <= bar.x + bar.w && my >= bar.y && my <= bar.y + bar.h);
    const out = $("hiChartReadout");
    if (!out) return;
    if (hit) {
      out.dataset.hot = "1";
      out.textContent = hit.label + ": " + hit.ratio2.toFixed(2);
    } else {
      delete out.dataset.hot;
      out.textContent = t("hi_chart_hover");
    }
  });
  chart.addEventListener("pointerleave", () => {
    const out = $("hiChartReadout");
    if (!out) return;
    delete out.dataset.hot;
    out.textContent = t("hi_chart_hover");
  });

  if (window.ResizeObserver) {
    const box = chart.parentElement;
    if (box) {
      const observer = new ResizeObserver(() => {
        if (lastResult && lastResult.ok) drawChart(lastResult);
      });
      observer.observe(box);
    }
  }

  document.querySelectorAll("#headerinsertToolPanel [data-hi-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setOpening(btn.getAttribute("data-hi-open"));
      recalculate();
    });
  });

  $("hiNps").addEventListener("change", () => {
    const opt = $("hiNps").selectedOptions[0];
    const od = opt && opt.getAttribute("data-od");
    if (od) $("hiOd").value = od;
  });

  document.querySelectorAll("#headerinsertToolPanel .btn-preset").forEach((btn) => {
    btn.addEventListener("click", () => applyExample());
  });

  $("hiForm").addEventListener("input", recalculate);
  $("hiForm").addEventListener("change", recalculate);
  $("hiCopyBtn").addEventListener("click", copySummary);
  $("hiPrintBtn").addEventListener("click", () => window.print());

  Portal.onLangChange(() => {
    if (lastResult && lastResult.ok) render(lastResult);
    else if (lastResult && !lastResult.ok) showError(lastResult.reason);
  });

  applyExample();
})();
