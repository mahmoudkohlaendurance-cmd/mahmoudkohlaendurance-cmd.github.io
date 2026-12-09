"use strict";

var eng = require("../header_insert_engine.js");

var passes = 0;
var fails = 0;

function pass(name) {
  passes += 1;
  console.log("PASS " + name);
}

function fail(name, detail) {
  fails += 1;
  console.error("FAIL " + name + " " + detail);
}

function near(name, actual, expected, tol) {
  if (Math.abs(actual - expected) <= tol) pass(name + " = " + actual);
  else fail(name, "got " + actual + " expected " + expected);
}

function eq(name, actual, expected) {
  if (actual === expected) pass(name);
  else fail(name, "got " + actual + " expected " + expected);
}

var ex = eng.workedExample(2.0);
if (!ex.ok) {
  fail("worked example", ex.reason);
} else {
  near("E code", ex.Ecode, 0.58, 1e-12);
  near("E field", ex.Efield, 0.54, 1e-12);
  eq("pierced ratio to 2 decimals", ex.piercedPipe.ratio2, 0.93);
  eq("solid ratio to 2 decimals", ex.solidPipe.ratio2, 1.49);
  near("pierced ratio", ex.piercedPipe.ratio, 0.934872, 0.0005);
  near("solid ratio", ex.solidPipe.ratio, 1.49166, 0.0005);
  near("pierced t required", ex.piercedPipe.tRequired, 9.6403, 0.001);
  near("solid t required", ex.solidPipe.tRequired, 6.0416, 0.001);
  eq("code opening does not produce 0.93", ex.piercedPipeCodeOpening.ratio2 === 0.93, false);
  eq("code opening ratio to 2 decimals", ex.piercedPipeCodeOpening.ratio2, 0.99);
  eq("plate 13 solid ratio to 2 decimals", ex.plate13Solid.ratio2, 2.10);
  eq("plate 16 solid ratio to 2 decimals", ex.plate16Solid.ratio2, 2.65);
}

var c4 = eng.workedExample(4.0);
eq("CA 4 mm solid ratio to 2 decimals", c4.solidPipe.ratio2, 1.11);
eq("CA 4 mm pierced ratio to 2 decimals", c4.piercedPipe.ratio2, 0.72);

var c3 = eng.workedExample(3.0);
eq("CA 3 mm solid ratio to 2 decimals", c3.solidPipe.ratio2, 1.27);
eq("CA 3 mm pierced ratio to 2 decimals", c3.piercedPipe.ratio2, 0.82);

var bare = eng.ligamentEfficiency(100, 42);
near("PG-52 e", bare.E, 0.58, 1e-12);

var furnace = eng.pw11Screen({
  joint: "circumferential",
  nps: 8,
  thicknessMm: 10.3,
  furnaceExposed: true,
  contents: "steam_or_water"
});
eq("furnace circ required", furnace.volumetricRequired, true);
eq("furnace circ method", furnace.method, "RT (PW-51)");

var cold = eng.pw11Screen({
  joint: "circumferential",
  nps: 8,
  thicknessMm: 10.3,
  furnaceExposed: false,
  contents: "water"
});
eq("non-exposed circ not required", cold.volumetricRequired, false);

var long = eng.pw11Screen({
  joint: "longitudinal",
  nps: 8,
  thicknessMm: 10.3,
  furnaceExposed: false,
  contents: "water"
});
eq("longitudinal required", long.volumetricRequired, true);
eq("longitudinal method", long.method, "RT (PW-51)");

var thick = eng.pw11Screen({
  joint: "circumferential",
  nps: 12,
  thicknessMm: 20,
  furnaceExposed: false,
  contents: "water"
});
eq("NPS 12 water required", thick.volumetricRequired, true);
eq("20 mm method allows UT", thick.method, "RT (PW-51) or UT (PW-52)");

var steam = eng.pw11Screen({
  joint: "circumferential",
  nps: 12,
  thicknessMm: 20,
  furnaceExposed: false,
  contents: "steam"
});
eq("NPS 12 steam only not required", steam.volumetricRequired, false);

var hydro = eng.hydrotestMembrane({
  P: 4.6,
  Sy: 250,
  R: ex.piercedPipe ? 101.25 : 100,
  tAvailable: 9.0125
});
eq("hydro screen returns PG-99.1", hydro.code, "PG-99.1");
near("hydro test pressure", hydro.Ptest, 6.9, 1e-9);
eq("hydro default E", hydro.E, 1.0);
eq("hydro basis", hydro.basis, "thin-wall unpierced membrane");
eq("hydro formula", hydro.formula, "P R / t");
eq("hydro unpierced", hydro.unpierced, true);
near("hydro default stress is P R / t", hydro.stress, 6.9 * 101.25 / 9.0125, 1e-9);

var hydroHalf = eng.hydrotestMembrane({
  P: 4.6,
  Sy: 250,
  R: 101.25,
  tAvailable: 9.0125,
  E: 0.5
});
near("hydro E 0.5 doubles stress", hydroHalf.stress, hydro.stress * 2, 1e-9);

var bothUt = eng.availableThickness(10, 0.125, 0.3);
eq("dual undertolerance rejected", bothUt.ok, false);

var fracOnly = eng.availableThickness(10.3, 0.125, null);
eq("fractional undertolerance still accepted", fracOnly.ok, true);
near("fractional available thickness", fracOnly.tAvailable, 9.0125, 1e-9);

var absOnly = eng.availableThickness(16, null, 0.3);
eq("absolute undertolerance still accepted", absOnly.ok, true);
near("absolute available thickness", absOnly.tAvailable, 15.7, 1e-9);

var tZero = eng.availableThickness(0, null, null);
eq("tNom 0 rejected", tZero.ok, false);
var tNeg = eng.availableThickness(-1, null, null);
eq("tNom below 0 rejected", tNeg.ok, false);

var npsZero = eng.pw11Screen({
  joint: "circumferential",
  nps: 0,
  thicknessMm: 10.3,
  furnaceExposed: false,
  contents: "water"
});
eq("nps 0 rejected", npsZero.ok, false);
var npsNeg = eng.pw11Screen({
  joint: "circumferential",
  nps: -1,
  thicknessMm: 10.3,
  furnaceExposed: false,
  contents: "water"
});
eq("nps below 0 rejected", npsNeg.ok, false);

var thickZero = eng.pw11Screen({
  joint: "circumferential",
  nps: 8,
  thicknessMm: 0,
  furnaceExposed: false,
  contents: "water"
});
eq("thickness 0 rejected", thickZero.ok, false);
var thickNeg = eng.pw11Screen({
  joint: "circumferential",
  nps: 8,
  thicknessMm: -2,
  furnaceExposed: false,
  contents: "water"
});
eq("thickness below 0 rejected", thickNeg.ok, false);
eq("pw11 row", furnace.row, "pipes, tubes, and headers");

var holeNeg = eng.fieldOpeningDiameter(-1, 2);
eq("hole diameter below 0 rejected", holeNeg.ok, false);
var ligNeg = eng.ligamentEfficiency(100, -1);
eq("ligament opening below 0 rejected", ligNeg.ok, false);

function wallCase(c) {
  return eng.caseRatio({
    P: 4.6,
    S: 118,
    E: 1,
    y: 0.4,
    D: 219.1,
    tNom: 10,
    c: c,
    undertoleranceFraction: null,
    undertoleranceAbsolute: null
  });
}
eq("CA equal to available thickness rejected", wallCase(10).ok, false);
eq("CA above available thickness rejected", wallCase(10.1).ok, false);
eq("CA below available thickness accepted", wallCase(2).ok, true);

eq("solid insert E", eng.solidInsertE.E, 1.0);
eq("solid insert cites PG-27.4.1", eng.solidInsertE.code, "PG-27.4.1");
eq("ligament scope names PG-52.4", eng.ligamentScope.indexOf("PG-52.4") > -1, true);
eq("ligament scope names PG-52.2.1", eng.ligamentScope.indexOf("PG-52.2.1") > -1, true);
eq("pw11 basis names PW-11.3", eng.pw11ThicknessBasis.indexOf("PW-11.3") === 0, true);

if (fails > 0) {
  console.error("SUMMARY " + passes + " passed, " + fails + " failed");
  process.exit(1);
}
console.log("SUMMARY " + passes + " passed, 0 failed");
