/**
 * ASME BPVC Section I (2025) header window insert screen.
 * Invented example only. No plant, tag, or report data.
 *
 * Checked on disk:
 *   PG-27.2.2, PG-27.3, PG-27.4.1, PG-27.4.3, PG-27.4.6, PG-27.4.7
 *   PG-52.1, PG-52.2.1
 *   Table PW-11 including General Notes (b) and (g), Note (2)
 *   PW-51, PW-52 titles and role
 *   PG-99.1
 * ASME BPVC.I-2025 PDF, local copy.
 *
 * NBIC Part 3 (2023) classification is not computed here.
 * Para. 4.4.1 and 4.4.2 are examination routes after the Inspector classes the work.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.HeaderInsert = api;
  }
})(typeof self !== "undefined" ? self : this, function () {
  function num(value, name) {
    var n = Number(value);
    if (!isFinite(n)) {
      return { ok: false, reason: name + " is not a number" };
    }
    return { ok: true, value: n };
  }

  /**
   * PG-52.2.1 longitudinal ligament efficiency for equal pitch on every row.
   * E = (p - d) / p. d is the opening diameter. The paragraph does not add corrosion.
   */
  function ligamentEfficiency(pitch, openingDiameter) {
    var p = num(pitch, "pitch");
    var d = num(openingDiameter, "opening diameter");
    if (!p.ok) return p;
    if (!d.ok) return d;
    if (p.value <= 0) return { ok: false, reason: "pitch must be positive" };
    if (d.value < 0 || d.value >= p.value) {
      return { ok: false, reason: "opening diameter must be between 0 and the pitch" };
    }
    return { ok: true, E: (p.value - d.value) / p.value, code: "PG-52.2.1" };
  }

  /**
   * Field practice, not a PG-52.2.1 sentence: corroded opening = drilled hole + 2 c.
   */
  function fieldOpeningDiameter(holeDiameter, corrosionAllowance) {
    var d = num(holeDiameter, "hole diameter");
    var c = num(corrosionAllowance, "corrosion allowance");
    if (!d.ok) return d;
    if (!c.ok) return c;
    if (c.value < 0) return { ok: false, reason: "corrosion allowance cannot be negative" };
    return { ok: true, d: d.value + 2 * c.value, basis: "field practice" };
  }

  /**
   * PG-27.2.2 inside-radius form.
   * R = outside radius - nominal wall + inside portion of the additive thickness.
   * In this screen the additive thickness on the inside is the corrosion allowance,
   * and the threading allowance is taken as 0 for a welded insert (PG-27.4.3).
   */
  function requiredThickness(input) {
    var P = num(input.P, "pressure");
    var S = num(input.S, "allowable stress");
    var E = num(input.E, "efficiency");
    var y = num(input.y, "y");
    var D = num(input.D, "outside diameter");
    var tNom = num(input.tNom, "nominal thickness");
    var c = num(input.c, "corrosion allowance");
    var parts = [P, S, E, y, D, tNom, c];
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i].ok) return parts[i];
    }
    if (P.value < 0 || S.value <= 0 || D.value <= 0 || tNom.value <= 0 || c.value < 0) {
      return { ok: false, reason: "pressure, stress, diameter, thickness, or allowance is out of range" };
    }
    if (E.value <= 0 || E.value > 1) {
      return { ok: false, reason: "efficiency must be greater than 0 and at most 1" };
    }
    if (y.value < 0 || y.value >= 1) {
      return { ok: false, reason: "y must be at least 0 and below 1" };
    }
    if (tNom.value >= D.value / 2) {
      return { ok: false, reason: "nominal thickness must be below the outside radius" };
    }
    var Rnom = D.value / 2 - tNom.value;
    var R = Rnom + c.value;
    var denom = S.value * E.value - (1 - y.value) * P.value;
    if (denom <= 0) {
      return { ok: false, reason: "PG-27.2.2 denominator is not positive" };
    }
    var t = (P.value * R) / denom + c.value;
    return {
      ok: true,
      t: t,
      R: R,
      Rnom: Rnom,
      formula: "PG-27.2.2",
      assumption: "corrosion allowance placed on the inside; threading allowance 0"
    };
  }

  function availableThickness(tNom, undertoleranceFraction, undertoleranceAbsolute) {
    var t = num(tNom, "nominal thickness");
    if (!t.ok) return t;
    var avail = t.value;
    if (undertoleranceFraction != null) {
      var f = num(undertoleranceFraction, "undertolerance fraction");
      if (!f.ok) return f;
      if (f.value < 0 || f.value >= 1) {
        return { ok: false, reason: "undertolerance fraction must be at least 0 and below 1" };
      }
      avail = t.value * (1 - f.value);
    }
    if (undertoleranceAbsolute != null) {
      var a = num(undertoleranceAbsolute, "absolute undertolerance");
      if (!a.ok) return a;
      if (a.value < 0 || a.value >= t.value) {
        return { ok: false, reason: "absolute undertolerance must be below the nominal thickness" };
      }
      avail = t.value - a.value;
    }
    return { ok: true, tAvailable: avail };
  }

  function ratio(tAvailable, tRequired) {
    if (!(tRequired > 0)) return { ok: false, reason: "required thickness must be positive" };
    var r = tAvailable / tRequired;
    return { ok: true, ratio: r, pass: r >= 1 };
  }

  /**
   * Table PW-11 screen for butt welds.
   * Longitudinal: all sizes and thicknesses.
   * Circumferential pipes, tubes, and headers:
   *   furnace-exposed: NPS greater than 4, or thickness greater than 13 mm
   *   not exposed, water (also used when the part contains water): NPS greater than 10, or thickness greater than 29 mm
   *   not exposed, steam only: NPS greater than 16, or thickness greater than 41 mm
   * General Note (g): thickness below 13 mm forces RT (PW-51), not UT (PW-52).
   * Limits apply independently (General Note b).
   * This is not the PWT-12 staybolted box-header exemption.
   */
  function pw11Screen(input) {
    var joint = input.joint;
    var nps = num(input.nps, "NPS");
    var thickness = num(input.thicknessMm, "thickness");
    if (!nps.ok) return nps;
    if (!thickness.ok) return thickness;
    if (joint !== "longitudinal" && joint !== "circumferential") {
      return { ok: false, reason: "joint must be longitudinal or circumferential" };
    }
    var furnace = !!input.furnaceExposed;
    var contents = input.contents || "water";
    if (contents !== "water" && contents !== "steam" && contents !== "steam_or_water") {
      return { ok: false, reason: "contents must be water, steam, or steam_or_water" };
    }
    var limitNps = null;
    var limitT = null;
    var column = "";
    if (joint === "longitudinal") {
      column = "longitudinal, all sizes and thicknesses";
    } else if (furnace) {
      limitNps = 4;
      limitT = 13;
      column = "furnace radiant heat, steam or water or both";
    } else if (contents === "steam") {
      limitNps = 16;
      limitT = 41;
      column = "not furnace-exposed, steam";
    } else {
      limitNps = 10;
      limitT = 29;
      column = "not furnace-exposed, water";
    }
    var required = joint === "longitudinal" || nps.value > limitNps || thickness.value > limitT;
    var method = "not required by this table row";
    if (required) {
      method = thickness.value < 13 ? "RT (PW-51)" : "RT (PW-51) or UT (PW-52)";
    }
    return {
      ok: true,
      volumetricRequired: required,
      method: method,
      column: column,
      limitNps: limitNps,
      limitThicknessMm: limitT,
      rtForced: required && thickness.value < 13,
      note: "Five or more tube rows between the weld and the furnace removes the furnace-exposed class (Table PW-11 Note 2)."
    };
  }

  /**
   * PG-99.1 screen for a completed boiler: test pressure at least 1.5 times MAWP,
   * general membrane stress not above 90 percent of yield at test temperature.
   * sigma = Ptest * R / tAvailable. Repair tests follow NBIC 4.4.1, not this factor automatically.
   */
  function hydrotestMembrane(input) {
    var P = num(input.P, "MAWP");
    var Sy = num(input.Sy, "yield strength");
    var R = num(input.R, "inside radius");
    var t = num(input.tAvailable, "available thickness");
    var parts = [P, Sy, R, t];
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i].ok) return parts[i];
    }
    if (Sy.value <= 0 || t.value <= 0 || R.value <= 0 || P.value < 0) {
      return { ok: false, reason: "hydrotest inputs are out of range" };
    }
    var Ptest = 1.5 * P.value;
    var stress = (Ptest * R.value) / t.value;
    var limit = 0.9 * Sy.value;
    return {
      ok: true,
      Ptest: Ptest,
      stress: stress,
      limit: limit,
      pass: stress <= limit,
      code: "PG-99.1"
    };
  }

  function caseRatio(spec) {
    var req = requiredThickness(spec);
    if (!req.ok) return req;
    var avail = availableThickness(spec.tNom, spec.undertoleranceFraction, spec.undertoleranceAbsolute);
    if (!avail.ok) return avail;
    var r = ratio(avail.tAvailable, req.t);
    if (!r.ok) return r;
    return {
      ok: true,
      tRequired: req.t,
      tAvailable: avail.tAvailable,
      ratio: r.ratio,
      ratio2: Math.round(r.ratio * 100) / 100,
      pass: r.pass,
      E: spec.E
    };
  }

  /**
   * Invented NPS 8 example. 118 MPa and 115 MPa are selected inputs, not a Section II-D lookup.
   * 12.5 percent and 0.3 mm are example undertolerances, not numbers printed in PG-27.
   * Pierced ratios use the field opening. Code efficiency is returned beside them.
   */
  function workedExample(corrosionAllowance) {
    var c = corrosionAllowance == null ? 2.0 : Number(corrosionAllowance);
    var base = {
      D: 219.1,
      P: 4.6,
      y: 0.4,
      c: c,
      hole: 42,
      pitch: 100,
      Spipe: 118,
      Splate: 115,
      tPipe: 10.3,
      pipeUndertolerance: 0.125,
      plateUnderMm: 0.3
    };
    var codeE = ligamentEfficiency(base.pitch, base.hole);
    var fieldD = fieldOpeningDiameter(base.hole, c);
    if (!codeE.ok || !fieldD.ok) return { ok: false, reason: "example geometry failed" };
    var fieldE = ligamentEfficiency(base.pitch, fieldD.d);
    if (!fieldE.ok) return fieldE;
    function pipe(E) {
      return caseRatio({
        P: base.P,
        S: base.Spipe,
        E: E,
        y: base.y,
        D: base.D,
        tNom: base.tPipe,
        c: c,
        undertoleranceFraction: base.pipeUndertolerance,
        undertoleranceAbsolute: null
      });
    }
    function plate(tNom, E) {
      return caseRatio({
        P: base.P,
        S: base.Splate,
        E: E,
        y: base.y,
        D: base.D,
        tNom: tNom,
        c: c,
        undertoleranceFraction: null,
        undertoleranceAbsolute: base.plateUnderMm
      });
    }
    return {
      ok: true,
      inputs: base,
      Ecode: codeE.E,
      Efield: fieldE.E,
      fieldOpening: fieldD.d,
      piercedPipe: pipe(fieldE.E),
      solidPipe: pipe(1),
      piercedPipeCodeOpening: pipe(codeE.E),
      plate13Solid: plate(13, 1),
      plate16Solid: plate(16, 1),
      plate13PiercedField: plate(13, fieldE.E),
      plate16PiercedField: plate(16, fieldE.E)
    };
  }

  return {
    ligamentEfficiency: ligamentEfficiency,
    fieldOpeningDiameter: fieldOpeningDiameter,
    requiredThickness: requiredThickness,
    availableThickness: availableThickness,
    ratio: ratio,
    pw11Screen: pw11Screen,
    hydrotestMembrane: hydrotestMembrane,
    caseRatio: caseRatio,
    workedExample: workedExample
  };
});
