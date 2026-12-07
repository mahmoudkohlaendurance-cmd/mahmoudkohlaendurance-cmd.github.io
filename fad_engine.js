/**
 * API 579-1/ASME FFS-1 (2021) Part 9 Option A FAD & Quantitative MPT Envelope Engine.
 *
 * Exact 1-to-1 JavaScript port of fad_mpt.py.
 * Usable in both Browser (window.FadEngine) and Node.js (module.exports).
 *
 * EDUCATIONAL TOOL. Does not replace a qualified FFS engineer, an authorized
 * API 510/570 inspector, or API 579-1/ASME FFS-1.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.FadEngine = factory();
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const IN_TO_MM = 25.4;
  const KSI_TO_MPA = 6.894757293168361;
  const KSI_SQRT_IN_TO_MPA_SQRT_M = KSI_TO_MPA * Math.sqrt(0.0254);

  const LR_MAX_MODES = {
    flow_stress: { label: "Flow Stress Ratio (sigma_ys + sigma_uts) / (2*sigma_ys)", fixed: null },
    cmn: { label: "C-Mn Steel (1.25)", fixed: 1.25 },
    a508: { label: "ASTM A508 (1.15)", fixed: 1.15 },
    yield_plateau: { label: "Yield Plateau / Unknown Strain Hardening (1.00)", fixed: 1.00 },
    austenitic: { label: "Austenitic Stainless Steel (1.80)", fixed: 1.80 },
  };

  // API 579-1 (2021) Table 9.3 - Parameter xi as a Function of L_r^P and X (Page 9-33)
  const TABLE_9_3_X = [
    0.0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.2, 0.3, 0.4, 0.5,
    1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0,
  ];

  const TABLE_9_3_LR = [
    0.0, 0.01, 0.02, 0.03, 0.04, 0.06, 0.08, 0.1, 0.12, 0.14,
    0.16, 0.18, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9,
    1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0,
  ];

  const TABLE_9_3_XI = [
    [1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000],
    [1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.001, 1.001, 1.002, 1.003, 1.011, 1.019, 1.023, 1.026, 1.028, 1.029, 1.030, 1.031, 1.032],
    [1.000, 1.000, 1.000, 1.001, 1.001, 1.001, 1.002, 1.003, 1.004, 1.006, 1.019, 1.031, 1.038, 1.042, 1.044, 1.046, 1.048, 1.051, 1.047],
    [1.000, 1.001, 1.001, 1.001, 1.001, 1.002, 1.003, 1.004, 1.006, 1.008, 1.026, 1.040, 1.048, 1.053, 1.056, 1.059, 1.060, 1.061, 1.062],
    [1.000, 1.001, 1.001, 1.001, 1.002, 1.002, 1.004, 1.006, 1.008, 1.011, 1.031, 1.047, 1.056, 1.061, 1.065, 1.068, 1.071, 1.076, 1.081],
    [1.000, 1.002, 1.002, 1.003, 1.003, 1.004, 1.006, 1.009, 1.012, 1.016, 1.039, 1.058, 1.068, 1.074, 1.078, 1.083, 1.087, 1.092, 1.099],
    [1.000, 1.002, 1.003, 1.004, 1.004, 1.005, 1.008, 1.012, 1.016, 1.020, 1.045, 1.066, 1.077, 1.084, 1.088, 1.093, 1.098, 1.103, 1.112],
    [1.000, 1.004, 1.004, 1.005, 1.006, 1.007, 1.011, 1.015, 1.020, 1.024, 1.050, 1.072, 1.084, 1.092, 1.097, 1.102, 1.108, 1.114, 1.122],
    [1.000, 1.005, 1.006, 1.007, 1.008, 1.009, 1.013, 1.018, 1.023, 1.028, 1.054, 1.077, 1.090, 1.099, 1.104, 1.110, 1.116, 1.122, 1.132],
    [1.000, 1.007, 1.008, 1.009, 1.010, 1.011, 1.016, 1.022, 1.027, 1.032, 1.057, 1.082, 1.096, 1.105, 1.111, 1.117, 1.123, 1.131, 1.142],
    [1.000, 1.008, 1.010, 1.011, 1.012, 1.013, 1.019, 1.025, 1.031, 1.035, 1.060, 1.086, 1.101, 1.111, 1.117, 1.123, 1.130, 1.138, 1.149],
    [1.000, 1.010, 1.012, 1.013, 1.014, 1.016, 1.022, 1.029, 1.034, 1.038, 1.063, 1.090, 1.106, 1.116, 1.124, 1.129, 1.137, 1.145, 1.158],
    [1.000, 1.012, 1.014, 1.015, 1.017, 1.018, 1.026, 1.033, 1.038, 1.041, 1.066, 1.094, 1.110, 1.121, 1.128, 1.136, 1.144, 1.153, 1.166],
    [1.000, 1.027, 1.029, 1.031, 1.033, 1.035, 1.045, 1.051, 1.054, 1.055, 1.080, 1.113, 1.133, 1.146, 1.155, 1.165, 1.175, 1.187, 1.205],
    [1.000, 1.049, 1.052, 1.054, 1.057, 1.059, 1.068, 1.071, 1.071, 1.071, 1.099, 1.135, 1.157, 1.173, 1.184, 1.196, 1.209, 1.225, 1.248],
    [1.000, 1.082, 1.085, 1.087, 1.089, 1.091, 1.096, 1.096, 1.095, 1.095, 1.126, 1.164, 1.187, 1.203, 1.215, 1.229, 1.246, 1.266, 1.292],
    [1.000, 1.126, 1.128, 1.129, 1.130, 1.131, 1.131, 1.129, 1.128, 1.129, 1.161, 1.196, 1.218, 1.234, 1.248, 1.262, 1.284, 1.311, 1.337],
    [1.000, 1.176, 1.175, 1.175, 1.175, 1.174, 1.171, 1.169, 1.168, 1.169, 1.195, 1.224, 1.242, 1.256, 1.269, 1.288, 1.314, 1.343, 1.365],
    [1.000, 1.215, 1.214, 1.212, 1.211, 1.210, 1.204, 1.200, 1.198, 1.196, 1.210, 1.228, 1.241, 1.252, 1.267, 1.291, 1.316, 1.341, 1.355],
    [1.000, 1.215, 1.212, 1.210, 1.208, 1.206, 1.198, 1.191, 1.185, 1.180, 1.178, 1.184, 1.190, 1.199, 1.218, 1.240, 1.259, 1.271, 1.272],
    [1.000, 1.133, 1.130, 1.128, 1.125, 1.123, 1.112, 1.102, 1.094, 1.087, 1.070, 1.067, 1.069, 1.080, 1.098, 1.105, 1.104, 1.094, 1.073],
    [1.000, 0.951, 0.948, 0.946, 0.943, 0.941, 0.930, 0.921, 0.912, 0.905, 0.884, 0.877, 0.882, 0.887, 0.879, 0.861, 0.842, 0.820, 0.801],
    [1.000, 0.710, 0.708, 0.707, 0.705, 0.703, 0.695, 0.688, 0.682, 0.677, 0.661, 0.658, 0.649, 0.633, 0.613, 0.597, 0.583, 0.571, 0.561],
    [1.000, 0.498, 0.497, 0.496, 0.495, 0.494, 0.490, 0.486, 0.483, 0.480, 0.471, 0.461, 0.449, 0.439, 0.426, 0.427, 0.420, 0.415, 0.413],
    [1.000, 0.376, 0.375, 0.375, 0.375, 0.374, 0.373, 0.371, 0.370, 0.368, 0.363, 0.361, 0.359, 0.358, 0.357, 0.355, 0.354, 0.351, 0.351],
    [1.000, 0.334, 0.334, 0.333, 0.333, 0.333, 0.332, 0.331, 0.331, 0.330, 0.330, 0.331, 0.332, 0.333, 0.332, 0.333, 0.331, 0.333, 0.331],
    [1.000, 0.320, 0.319, 0.319, 0.319, 0.319, 0.318, 0.318, 0.317, 0.317, 0.317, 0.319, 0.320, 0.321, 0.320, 0.320, 0.322, 0.319, 0.319],
    [1.000, 0.308, 0.308, 0.308, 0.308, 0.308, 0.307, 0.307, 0.306, 0.306, 0.306, 0.307, 0.308, 0.309, 0.309, 0.308, 0.309, 0.308, 0.308],
    [1.000, 0.296, 0.296, 0.296, 0.296, 0.296, 0.295, 0.295, 0.294, 0.294, 0.294, 0.295, 0.296, 0.296, 0.295, 0.297, 0.295, 0.297, 0.292],
    [1.000, 0.283, 0.283, 0.283, 0.283, 0.282, 0.282, 0.282, 0.281, 0.281, 0.281, 0.281, 0.282, 0.282, 0.284, 0.283, 0.281, 0.280, 0.280],
    [1.000, 0.268, 0.268, 0.268, 0.268, 0.268, 0.267, 0.267, 0.267, 0.266, 0.266, 0.266, 0.266, 0.266, 0.262, 0.261, 0.256, 0.263, 0.266],
  ];

  function round4(v) {
    if (v === null || v === undefined || !Number.isFinite(v)) return null;
    return Math.round(v * 10000) / 10000;
  }

  function cToF(cVal) {
    return (cVal * 9.0) / 5.0 + 32.0;
  }

  function fToC(fVal) {
    return ((fVal - 32.0) * 5.0) / 9.0;
  }

  function validatePos(name, val) {
    if (!Number.isFinite(val) || val <= 0.0) {
      throw new Error(name + " must be > 0 (got " + val + ")");
    }
  }

  function validateNonneg(name, val) {
    if (!Number.isFinite(val) || val < 0.0) {
      throw new Error(name + " must be >= 0 (got " + val + ")");
    }
  }

  function unitMeta(unitSystem) {
    const us = String(unitSystem || "SI").toUpperCase().trim();
    if (us === "SI") {
      return { system: "SI", len: "mm", stress: "MPa", k: "MPa*sqrt(m)", temp: "C" };
    }
    if (us === "USC") {
      return { system: "USC", len: "in.", stress: "ksi", k: "ksi*sqrt(in)", temp: "F" };
    }
    throw new Error("unit_system must be 'SI' or 'USC' (got " + unitSystem + ")");
  }

  function optionAKrCurve(lr, lrMax) {
    if (lr < 0.0 || lr > lrMax) return 0.0;
    return (1.0 - 0.14 * lr * lr) * (0.3 + 0.7 * Math.exp(-0.65 * Math.pow(lr, 6)));
  }

  function computeLrMax(sigmaYs, sigmaUts, lrMaxMode) {
    validatePos("sigma_ys", sigmaYs);
    validatePos("sigma_uts", sigmaUts);
    const mode = String(lrMaxMode || "flow_stress").toLowerCase().trim();
    if (!Object.prototype.hasOwnProperty.call(LR_MAX_MODES, mode)) {
      throw new Error("Invalid lr_max_mode: " + lrMaxMode);
    }
    if (mode === "flow_stress") {
      if (sigmaUts < sigmaYs) throw new Error("sigma_uts must be >= sigma_ys");
      return (sigmaYs + sigmaUts) / (2.0 * sigmaYs);
    }
    return LR_MAX_MODES[mode].fixed;
  }

  function findBracket(grid, val) {
    if (val <= grid[0]) return [0, 0, 0.0];
    if (val >= grid[grid.length - 1]) {
      const idx = grid.length - 1;
      return [idx, idx, 0.0];
    }
    for (let i = 0; i < grid.length - 1; i += 1) {
      if (grid[i] <= val && val <= grid[i + 1]) {
        const span = grid[i + 1] - grid[i];
        return [i, i + 1, span > 0.0 ? (val - grid[i]) / span : 0.0];
      }
    }
    const idx = grid.length - 1;
    return [idx, idx, 0.0];
  }

  function lookupXiTable93(lrP, xVal) {
    const lrC = Math.max(0.0, Math.min(2.0, lrP));
    const xC = Math.max(0.0, Math.min(5.0, xVal));
    const [r0, r1, fr] = findBracket(TABLE_9_3_LR, lrC);
    const [c0, c1, fc] = findBracket(TABLE_9_3_X, xC);
    const v00 = TABLE_9_3_XI[r0][c0];
    const v01 = TABLE_9_3_XI[r0][c1];
    const v10 = TABLE_9_3_XI[r1][c0];
    const v11 = TABLE_9_3_XI[r1][c1];
    const top = v00 + fc * (v01 - v00);
    const bot = v10 + fc * (v11 - v10);
    return top + fr * (bot - top);
  }

  function computePhi(aMm, kIpMpa, kIsrMpa, lrP, sigmaYsMpa, stressState) {
    validatePos("a", aMm);
    validateNonneg("k_ip", kIpMpa);
    validateNonneg("k_isr", kIsrMpa);
    validateNonneg("lr_p", lrP);
    validatePos("sigma_ys", sigmaYsMpa);
    const state = String(stressState || "plane_strain").toLowerCase().trim();
    if (state !== "plane_strain" && state !== "plane_stress") {
      throw new Error("stress_state must be 'plane_strain' or 'plane_stress'");
    }
    if (kIsrMpa <= 0.0) {
      return { a_eff_mm: aMm, phi_0: 1.0, k_jsr_mpa: 0.0, x_val: 0.0, xi: 1.0, phi: 1.0 };
    }
    const denomFactor = state === "plane_strain" ? 6.0 * Math.PI : 2.0 * Math.PI;
    const aEffMm = aMm + (1000.0 * Math.pow(kIsrMpa / sigmaYsMpa, 2)) / denomFactor;
    const phi0 = Math.sqrt(aEffMm / aMm);
    const kJsr = phi0 * kIsrMpa;
    if (kIpMpa <= 0.0) {
      return { a_eff_mm: aEffMm, phi_0: phi0, k_jsr_mpa: kJsr, x_val: 0.0, xi: 1.0, phi: phi0 };
    }
    const xVal = lrP * (kJsr / kIpMpa);
    const xi = lookupXiTable93(lrP, xVal);
    return { a_eff_mm: aEffMm, phi_0: phi0, k_jsr_mpa: kJsr, x_val: xVal, xi: xi, phi: phi0 * xi };
  }

  function kMatAsmeXi(tempC, tRefC, kCapMpa) {
    const cap = kCapMpa != null ? kCapMpa : 110.0;
    validatePos("k_cap", cap);
    const raw = 36.5 + 3.084 * Math.exp(0.036 * (tempC - tRefC + 56.0));
    return Math.min(cap, raw);
  }

  function invertTempFromK(kReqMpa, tRefC, kCapMpa) {
    const cap = kCapMpa != null ? kCapMpa : 110.0;
    validateNonneg("k_req", kReqMpa);
    validatePos("k_cap", cap);
    if (kReqMpa <= 36.5) {
      return { status: "LOWER_SHELF_ALWAYS_MET", reachable: true, temp_c: null, temp_f: null };
    }
    if (kReqMpa > cap + 1e-9) {
      return { status: "UNREACHABLE_ABOVE_CAP", reachable: false, temp_c: null, temp_f: null };
    }
    const kTarget = Math.min(kReqMpa, cap);
    const tempC = tRefC - 56.0 + Math.log((kTarget - 36.5) / 3.084) / 0.036;
    return { status: "SOLVED", reachable: true, temp_c: tempC, temp_f: cToF(tempC) };
  }

  function solvePrimaryReserveFactor(aMm, kIpMpa, kIsrMpa, sigmaRefMpa, sigmaYsMpa, kMatMpa, lrMax, stressState) {
    if (sigmaRefMpa <= 0.0 && kIpMpa <= 0.0) return null;
    const lrBase = sigmaRefMpa / sigmaYsMpa;
    const hiLimit = lrBase > 0.0 ? lrMax / lrBase : 50.0;

    function gap(m) {
      const lrM = m * lrBase;
      if (lrM > lrMax) return -1.0;
      const kipM = m * kIpMpa;
      const phiInfo = computePhi(aMm, kipM, kIsrMpa, lrM, sigmaYsMpa, stressState);
      const krM = (kipM + phiInfo.phi * kIsrMpa) / kMatMpa;
      return optionAKrCurve(lrM, lrMax) - krM;
    }

    if (gap(0.0) < 0.0) return 0.0;
    let lo = 0.0;
    let hi = Math.min(hiLimit, 50.0);
    if (gap(hi) >= 0.0) return hi;
    for (let i = 0; i < 80; i += 1) {
      const mid = 0.5 * (lo + hi);
      if (gap(mid) >= 0.0) lo = mid;
      else hi = mid;
    }
    return lo;
  }

  function evaluateFadMpt(opts) {
    const o = opts || {};
    const um = unitMeta(o.unit_system != null ? o.unit_system : "SI");
    const isUsc = um.system === "USC";

    const tmode = String(o.toughness_mode != null ? o.toughness_mode : "annex_9f_curve").toLowerCase().trim();
    if (tmode !== "annex_9f_curve" && tmode !== "direct_kmat") {
      throw new Error("toughness_mode must be 'annex_9f_curve' or 'direct_kmat'");
    }

    const aIn = Number(o.a);
    const kIpIn = Number(o.k_ip);
    const kIsrIn = Number(o.k_isr);
    const sigmaRefIn = Number(o.sigma_ref);
    const sigmaYsIn = Number(o.sigma_ys);
    const sigmaUtsIn = Number(o.sigma_uts);
    const tColdIn = o.t_cold != null ? Number(o.t_cold) : 15.0;
    const tRefIn = o.t_ref != null ? Number(o.t_ref) : 0.0;
    const kCapIn = o.k_cap != null ? Number(o.k_cap) : (isUsc ? 100.0 : 110.0);
    const stressState = String(o.stress_state != null ? o.stress_state : "plane_strain").toLowerCase().trim();
    const lrMaxMode = String(o.lr_max_mode != null ? o.lr_max_mode : "flow_stress").toLowerCase().trim();
    const pwhtFactor = o.pwht_factor != null ? Number(o.pwht_factor) : 0.30;
    const kIhIn = o.k_ih != null ? Number(o.k_ih) : null;

    validatePos("a", aIn);
    validateNonneg("k_ip", kIpIn);
    validateNonneg("k_isr", kIsrIn);
    validateNonneg("sigma_ref", sigmaRefIn);
    validatePos("sigma_ys", sigmaYsIn);
    validatePos("sigma_uts", sigmaUtsIn);
    validatePos("k_cap", kCapIn);
    if (!Number.isFinite(pwhtFactor) || pwhtFactor <= 0.0 || pwhtFactor > 1.0) {
      throw new Error("pwht_factor must be in (0, 1.0]");
    }
    if (kIhIn !== null) validatePos("k_ih", kIhIn);

    const aMm = isUsc ? aIn * IN_TO_MM : aIn;
    const sigmaYsMpa = isUsc ? sigmaYsIn * KSI_TO_MPA : sigmaYsIn;
    const sigmaUtsMpa = isUsc ? sigmaUtsIn * KSI_TO_MPA : sigmaUtsIn;
    const sigmaRefMpa = isUsc ? sigmaRefIn * KSI_TO_MPA : sigmaRefIn;
    const kIpMpa = isUsc ? kIpIn * KSI_SQRT_IN_TO_MPA_SQRT_M : kIpIn;
    const kIsrMpa = isUsc ? kIsrIn * KSI_SQRT_IN_TO_MPA_SQRT_M : kIsrIn;
    const kCapMpa = isUsc ? kCapIn * KSI_SQRT_IN_TO_MPA_SQRT_M : kCapIn;
    const tColdC = isUsc ? fToC(tColdIn) : tColdIn;
    const tRefC = isUsc ? fToC(tRefIn) : tRefIn;
    const kIhMpa = kIhIn !== null ? (isUsc ? kIhIn * KSI_SQRT_IN_TO_MPA_SQRT_M : kIhIn) : null;

    let kMatMpa;
    if (tmode === "direct_kmat") {
      if (o.k_mat == null) throw new Error("k_mat must be provided when toughness_mode='direct_kmat'");
      const kMatIn = Number(o.k_mat);
      validatePos("k_mat", kMatIn);
      kMatMpa = isUsc ? kMatIn * KSI_SQRT_IN_TO_MPA_SQRT_M : kMatIn;
    } else {
      kMatMpa = kMatAsmeXi(tColdC, tRefC, kCapMpa);
    }

    const lrMax = computeLrMax(sigmaYsMpa, sigmaUtsMpa, lrMaxMode);
    const lrP = sigmaRefMpa / sigmaYsMpa;

    const phiRes = computePhi(aMm, kIpMpa, kIsrMpa, lrP, sigmaYsMpa, stressState);
    const phi0 = phiRes.phi_0;
    const phi = phiRes.phi;
    const kR = (kIpMpa + phi * kIsrMpa) / kMatMpa;
    const kRCurve = lrP <= lrMax ? optionAKrCurve(lrP, lrMax) : 0.0;

    const withinLr = lrP <= lrMax;
    const withinKr = withinLr && kR <= kRCurve + 1e-12;
    const acceptable = withinLr && withinKr;
    const fractureMargin = withinLr ? kRCurve - kR : -kR;
    const kMatReqMpa = withinLr && kRCurve > 0.0 ? (kIpMpa + phi * kIsrMpa) / kRCurve : null;
    const rfPrimary = solvePrimaryReserveFactor(aMm, kIpMpa, kIsrMpa, sigmaRefMpa, sigmaYsMpa, kMatMpa, lrMax, stressState);

    let failureMode;
    let verdictCode;
    if (acceptable) {
      failureMode = "ACCEPTABLE";
      verdictCode = "PASS";
    } else if (!withinLr && kR > optionAKrCurve(Math.min(lrP, lrMax), lrMax)) {
      failureMode = "PLASTIC_COLLAPSE_AND_FRACTURE";
      verdictCode = "FAIL";
    } else if (!withinLr) {
      failureMode = "PLASTIC_COLLAPSE_LR_EXCEEDED";
      verdictCode = "FAIL";
    } else {
      failureMode = "BRITTLE_FRACTURE_KR_EXCEEDED";
      verdictCode = "FAIL";
    }

    const kReqFloorMpa = phi0 * kIsrMpa;
    const floorInv = invertTempFromK(kReqFloorMpa, tRefC, kCapMpa);
    const kMatAtCold = kMatAsmeXi(tColdC, tRefC, kCapMpa);
    const zeroPressureTrap = kReqFloorMpa > kMatMpa;

    const mptInv = kMatReqMpa === null
      ? { status: "UNREACHABLE_COLLAPSE", reachable: false, temp_c: null, temp_f: null }
      : invertTempFromK(kMatReqMpa, tRefC, kCapMpa);

    const kIsrPwhtMpa = pwhtFactor * kIsrMpa;
    const phiPwhtRes = computePhi(aMm, kIpMpa, kIsrPwhtMpa, lrP, sigmaYsMpa, stressState);
    const phiPwht = phiPwhtRes.phi;
    const kRPwht = (kIpMpa + phiPwht * kIsrPwhtMpa) / kMatMpa;
    const acceptablePwht = withinLr && kRPwht <= kRCurve + 1e-12;
    const kMatReqPwhtMpa = withinLr && kRCurve > 0.0 ? (kIpMpa + phiPwht * kIsrPwhtMpa) / kRCurve : null;
    const floorPwhtInv = invertTempFromK(phiPwhtRes.phi_0 * kIsrPwhtMpa, tRefC, kCapMpa);
    const mptPwhtInv = kMatReqPwhtMpa === null
      ? { status: "UNREACHABLE_COLLAPSE", reachable: false, temp_c: null, temp_f: null }
      : invertTempFromK(kMatReqPwhtMpa, tRefC, kCapMpa);

    const kTotalLinearMpa = kIpMpa + kIsrMpa;
    const kTotalPlasticMpa = kIpMpa + phi * kIsrMpa;
    let kIhScreenStatus;
    if (kIhMpa === null) kIhScreenStatus = "NOT_EVALUATED";
    else if (kTotalPlasticMpa > kIhMpa) kIhScreenStatus = "EXCEEDS_KIH_RISK";
    else if (kTotalLinearMpa > kIhMpa) kIhScreenStatus = "EXCEEDS_KIH_LINEAR";
    else kIhScreenStatus = "PASS_KIH";

    const notes = [
      "L_r^P = sigma_ref / sigma_ys uses primary stresses only (Para. 9.4.3.2); residual stress enters K_r via Phi * K_I^SR only.",
      "Plasticity interaction (" + stressState.replace("_", " ") + "): Phi_0 = " + phi0.toFixed(3) + ", X = " + phiRes.x_val.toFixed(3) + ", xi = " + phiRes.xi.toFixed(3) + ", Phi = " + phi.toFixed(3) + ".",
    ];
    if (zeroPressureTrap) {
      notes.push(
        "ZERO-PRESSURE TRAP: Phi_0 * K_I^SR (" + kReqFloorMpa.toFixed(2) + " MPa*sqrt(m)) > K_mat (" + kMatMpa.toFixed(2) +
        " MPa*sqrt(m)). No pressure reduction can pass FAD at this metal temperature; raise temperature above T_floor or apply verified PWHT."
      );
    }
    if (!withinLr) {
      notes.push("L_r^P (" + lrP.toFixed(3) + ") exceeds L_r,max (" + lrMax.toFixed(3) + "): plastic collapse governs regardless of toughness or MPT.");
    }
    if (kIhScreenStatus === "EXCEEDS_KIH_RISK") {
      notes.push("Para. 9.5 Environmental Screen: Total plasticity-corrected K_I (" + kTotalPlasticMpa.toFixed(2) + " MPa*sqrt(m)) exceeds K_IH (" + kIhMpa.toFixed(2) + " MPa*sqrt(m)).");
    }
    if (tmode === "annex_9f_curve") {
      notes.push(
        "Annex 9F Eq. (9F.44) with T_ref = " + tRefC.toFixed(1) + " C and K_cap = " + kCapMpa.toFixed(1) +
        " MPa*sqrt(m) yields K_mat(T_cold) = " + kMatAtCold.toFixed(2) +
        " MPa*sqrt(m). Para. 9F.4.2.1 applies to ferritic steels only; use direct_kmat for austenitic or non-ferritic alloys."
      );
    }

    return {
      unit_system: um.system,
      length_unit: um.len,
      stress_unit: um.stress,
      k_unit: um.k,
      temp_unit: um.temp,
      stress_state: stressState,
      lr_max_mode: lrMaxMode,
      toughness_mode: tmode,
      a_mm: round4(aMm),
      a_in: round4(aMm / IN_TO_MM),
      sigma_ys_mpa: round4(sigmaYsMpa),
      sigma_uts_mpa: round4(sigmaUtsMpa),
      sigma_ref_mpa: round4(sigmaRefMpa),
      k_ip_mpa: round4(kIpMpa),
      k_isr_mpa: round4(kIsrMpa),
      k_mat_mpa: round4(kMatMpa),
      k_cap_mpa: round4(kCapMpa),
      t_cold_c: round4(tColdC),
      t_ref_c: round4(tRefC),
      lr_p: round4(lrP),
      lr_max: round4(lrMax),
      a_eff_mm: round4(phiRes.a_eff_mm),
      phi_0: round4(phi0),
      x_val: round4(phiRes.x_val),
      xi: round4(phiRes.xi),
      phi: round4(phi),
      k_r: round4(kR),
      k_r_curve: round4(kRCurve),
      fracture_margin: round4(fractureMargin),
      k_mat_req_mpa: round4(kMatReqMpa),
      rf_primary: round4(rfPrimary),
      acceptable: acceptable,
      failure_mode: failureMode,
      verdict_code: verdictCode,
      k_req_floor_mpa: round4(kReqFloorMpa),
      t_floor_status: floorInv.status,
      t_floor_c: round4(floorInv.temp_c),
      t_floor_f: round4(floorInv.temp_f),
      t_mpt_status: mptInv.status,
      t_mpt_c: round4(mptInv.temp_c),
      t_mpt_f: round4(mptInv.temp_f),
      zero_pressure_trap: zeroPressureTrap,
      pwht_factor: round4(pwhtFactor),
      k_isr_pwht_mpa: round4(kIsrPwhtMpa),
      phi_pwht: round4(phiPwht),
      k_r_pwht: round4(kRPwht),
      acceptable_pwht: acceptablePwht,
      k_mat_req_pwht_mpa: round4(kMatReqPwhtMpa),
      t_floor_pwht_status: floorPwhtInv.status,
      t_floor_pwht_c: round4(floorPwhtInv.temp_c),
      t_floor_pwht_f: round4(floorPwhtInv.temp_f),
      t_mpt_pwht_status: mptPwhtInv.status,
      t_mpt_pwht_c: round4(mptPwhtInv.temp_c),
      t_mpt_pwht_f: round4(mptPwhtInv.temp_f),
      k_ih_mpa: round4(kIhMpa),
      k_total_linear_mpa: round4(kTotalLinearMpa),
      k_total_plastic_mpa: round4(kTotalPlasticMpa),
      k_ih_screen_status: kIhScreenStatus,
      notes: notes,
    };
  }

  return {
    IN_TO_MM,
    KSI_TO_MPA,
    KSI_SQRT_IN_TO_MPA_SQRT_M,
    LR_MAX_MODES,
    TABLE_9_3_X,
    TABLE_9_3_LR,
    TABLE_9_3_XI,
    cToF,
    fToC,
    optionAKrCurve,
    computeLrMax,
    lookupXiTable93,
    computePhi,
    kMatAsmeXi,
    invertTempFromK,
    evaluateFadMpt,
  };
}));
