/**
 * API 579-1/ASME FFS-1 (2021) Part 9 FAD-Coupled Critical Depth (a_crit) & Crack Remaining Life Engine.
 *
 * Exact 1-to-1 JavaScript port of crack_life.py.
 * Usable in both Browser (window.CrackLifeEngine) and Node.js (module.exports).
 *
 * EDUCATIONAL TOOL. Does not replace a qualified FFS engineer, an authorized
 * API 510/570 inspector, or API 579-1/ASME FFS-1.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CrackLifeEngine = factory();
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const IN_TO_MM = 25.4;
  const KSI_TO_MPA = 6.894757293168361;
  const KSI_SQRT_IN_TO_MPA_SQRT_M = KSI_TO_MPA * Math.sqrt(0.0254);
  const A_FLOOR_MM = 0.05;

  const PARIS_PRESETS = {
    barsom_ferritic_air: {
      label: "Annex 9F Table 9F.4M: Ferritic-Pearlite Steel in Air",
      c_si: 6.89e-9,
      m: 3.0,
      th_mode: "r_dependent",
      th_base_si: 7.0,
    },
    bs7910_air_100c: {
      label: "Annex 9F Table 9F.6M: BS 7910 Steel in Air (<= 100 C)",
      c_si: 1.65e-8,
      m: 3.0,
      th_mode: "fixed",
      th_base_si: 2.0,
    },
    bs7910_marine_cp: {
      label: "Annex 9F Table 9F.6M: BS 7910 Ferritic Steel Marine w/ CP (<= 20 C)",
      c_si: 7.27e-8,
      m: 3.0,
      th_mode: "fixed",
      th_base_si: 2.0,
    },
    bs7910_marine_no_cp: {
      label: "Annex 9F Table 9F.6M: BS 7910 Ferritic Steel Marine w/o CP (<= 20 C)",
      c_si: 7.27e-8,
      m: 3.0,
      th_mode: "fixed",
      th_base_si: 0.0,
    },
    custom: {
      label: "Custom Paris Law (User C, m, Delta_K_th)",
      c_si: 6.89e-9,
      m: 3.0,
      th_mode: "custom",
      th_base_si: 2.0,
    },
  };

  const LR_MAX_MODES = {
    flow_stress: null,
    cmn: 1.25,
    a508: 1.15,
    yield_plateau: 1.00,
    austenitic: 1.80,
  };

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

  function validatePos(name, val) {
    if (!Number.isFinite(val) || val <= 0.0) throw new Error(name + " must be > 0 (got " + val + ")");
  }

  function validateNonneg(name, val) {
    if (!Number.isFinite(val) || val < 0.0) throw new Error(name + " must be >= 0 (got " + val + ")");
  }

  function unitMeta(unitSystem) {
    const us = String(unitSystem || "SI").toUpperCase().trim();
    if (us === "SI") return { system: "SI", len: "mm", stress: "MPa", k: "MPa*sqrt(m)", rate: "mm/yr" };
    if (us === "USC") return { system: "USC", len: "in.", stress: "ksi", k: "ksi*sqrt(in)", rate: "in./yr" };
    throw new Error("unit_system must be 'SI' or 'USC' (got " + unitSystem + ")");
  }

  function optionAKrCurve(lr, lrMax) {
    if (lr < 0.0 || lr > lrMax) return 0.0;
    return (1.0 - 0.14 * lr * lr) * (0.3 + 0.7 * Math.exp(-0.65 * Math.pow(lr, 6)));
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

  function evalFadAtDepth(aMm, a0Mm, tMm, kIp0Mpa, kIsr0Mpa, sigmaRef0Mpa, sigmaYsMpa, kMatMpa, lrMax, beta, betaSr, srScale, sState) {
    const ratio = aMm / a0Mm;
    const kIp = kIp0Mpa * Math.pow(ratio, beta);
    const kIsr = kIsr0Mpa * Math.pow(ratio, betaSr);
    const sigmaRef = srScale === "ligament"
      ? sigmaRef0Mpa * ((tMm - a0Mm) / Math.max(tMm - aMm, 1e-9))
      : sigmaRef0Mpa;

    const lrP = sigmaRef / sigmaYsMpa;
    let phi;
    if (kIsr <= 0.0) {
      phi = 1.0;
    } else {
      const factor = sState === "plane_strain" ? 6.0 * Math.PI : 2.0 * Math.PI;
      const aEffMm = aMm + (1000.0 * Math.pow(kIsr / sigmaYsMpa, 2)) / factor;
      const phi0 = Math.sqrt(aEffMm / aMm);
      const kJsr = phi0 * kIsr;
      if (kIp <= 0.0) phi = phi0;
      else phi = phi0 * lookupXiTable93(lrP, lrP * (kJsr / kIp));
    }

    const kR = (kIp + phi * kIsr) / kMatMpa;
    const kRCurve = lrP <= lrMax ? optionAKrCurve(lrP, lrMax) : 0.0;
    const acceptable = lrP <= lrMax && kR <= kRCurve + 1e-12;
    const margin = lrP <= lrMax ? kRCurve - kR : -1.0 - Math.max(0.0, lrP - lrMax);
    return {
      a_mm: aMm,
      k_ip_mpa: kIp,
      k_isr_mpa: kIsr,
      sigma_ref_mpa: sigmaRef,
      lr_p: lrP,
      phi: phi,
      k_r: kR,
      k_r_curve: kRCurve,
      acceptable: acceptable,
      margin: margin,
    };
  }

  function resolveParisParams(parisPreset, stressRatioR, customC, customM, customDeltaKTh, unitSystem) {
    const presetKey = String(parisPreset || "barsom_ferritic_air").toLowerCase().trim();
    if (!Object.prototype.hasOwnProperty.call(PARIS_PRESETS, presetKey)) {
      throw new Error("Invalid paris_preset: " + parisPreset);
    }
    const rVal = stressRatioR != null ? Number(stressRatioR) : 0.1;
    if (!Number.isFinite(rVal) || rVal < 0.0 || rVal >= 1.0) {
      throw new Error("stress_ratio_r must be in [0, 1)");
    }
    const isUsc = String(unitSystem || "SI").toUpperCase().trim() === "USC";
    const spec = PARIS_PRESETS[presetKey];
    let cSi, mVal, dkThSi;
    if (presetKey !== "custom") {
      cSi = spec.c_si;
      mVal = spec.m;
      dkThSi = spec.th_mode === "r_dependent" ? spec.th_base_si * (1.0 - 0.85 * rVal) : spec.th_base_si;
    } else {
      if (customC == null || customM == null || customDeltaKTh == null) {
        throw new Error("custom_c, custom_m, and custom_delta_k_th are required for custom Paris law");
      }
      validatePos("custom_c", Number(customC));
      validatePos("custom_m", Number(customM));
      validateNonneg("custom_delta_k_th", Number(customDeltaKTh));
      mVal = Number(customM);
      if (isUsc) {
        cSi = (Number(customC) * IN_TO_MM) / Math.pow(KSI_SQRT_IN_TO_MPA_SQRT_M, mVal);
        dkThSi = Number(customDeltaKTh) * KSI_SQRT_IN_TO_MPA_SQRT_M;
      } else {
        cSi = Number(customC);
        dkThSi = Number(customDeltaKTh);
      }
    }
    return { c_si: cSi, m: mVal, delta_k_th_si: dkThSi };
  }

  function evaluateCrackLife(opts) {
    const o = opts || {};
    const um = unitMeta(o.unit_system != null ? o.unit_system : "SI");
    const isUsc = um.system === "USC";

    const gmode = String(o.growth_mode != null ? o.growth_mode : "fatigue").toLowerCase().trim();
    if (gmode !== "fatigue" && gmode !== "environmental" && gmode !== "combined") {
      throw new Error("growth_mode must be 'fatigue', 'environmental', or 'combined'");
    }
    const smodel = String(o.scaling_model != null ? o.scaling_model : "sqrt_a").toLowerCase().trim();
    if (smodel !== "sqrt_a" && smodel !== "power_law") {
      throw new Error("scaling_model must be 'sqrt_a' or 'power_law'");
    }
    const srScale = String(o.sigma_ref_scaling != null ? o.sigma_ref_scaling : "ligament").toLowerCase().trim();
    if (srScale !== "ligament" && srScale !== "constant") {
      throw new Error("sigma_ref_scaling must be 'ligament' or 'constant'");
    }
    const sstate = String(o.stress_state != null ? o.stress_state : "plane_strain").toLowerCase().trim();
    if (sstate !== "plane_strain" && sstate !== "plane_stress") {
      throw new Error("stress_state must be 'plane_strain' or 'plane_stress'");
    }
    const lrmode = String(o.lr_max_mode != null ? o.lr_max_mode : "flow_stress").toLowerCase().trim();
    if (!Object.prototype.hasOwnProperty.call(LR_MAX_MODES, lrmode)) {
      throw new Error("Invalid lr_max_mode: " + o.lr_max_mode);
    }

    const a0In = Number(o.a_0);
    const tIn = Number(o.t);
    const kIp0In = Number(o.k_ip_0);
    const kIsr0In = Number(o.k_isr_0);
    const sigmaRef0In = Number(o.sigma_ref_0);
    const sigmaYsIn = Number(o.sigma_ys);
    const sigmaUtsIn = Number(o.sigma_uts);
    const kMatIn = Number(o.k_mat);
    const safetyFactor = o.safety_factor != null ? Number(o.safety_factor) : 0.5;

    validatePos("a_0", a0In);
    validatePos("t", tIn);
    validateNonneg("k_ip_0", kIp0In);
    validateNonneg("k_isr_0", kIsr0In);
    validateNonneg("sigma_ref_0", sigmaRef0In);
    validatePos("sigma_ys", sigmaYsIn);
    validatePos("sigma_uts", sigmaUtsIn);
    validatePos("k_mat", kMatIn);
    if (!Number.isFinite(safetyFactor) || safetyFactor <= 0.0 || safetyFactor > 1.0) {
      throw new Error("safety_factor must be in (0, 1.0]");
    }

    const a0Mm = isUsc ? a0In * IN_TO_MM : a0In;
    const tMm = isUsc ? tIn * IN_TO_MM : tIn;
    if (a0Mm >= tMm) throw new Error("Initial flaw depth a_0 must be < wall thickness t");

    const sigmaYsMpa = isUsc ? sigmaYsIn * KSI_TO_MPA : sigmaYsIn;
    const sigmaUtsMpa = isUsc ? sigmaUtsIn * KSI_TO_MPA : sigmaUtsIn;
    if (sigmaUtsMpa < sigmaYsMpa) throw new Error("sigma_uts must be >= sigma_ys");
    const sigmaRef0Mpa = isUsc ? sigmaRef0In * KSI_TO_MPA : sigmaRef0In;
    const kIp0Mpa = isUsc ? kIp0In * KSI_SQRT_IN_TO_MPA_SQRT_M : kIp0In;
    const kIsr0Mpa = isUsc ? kIsr0In * KSI_SQRT_IN_TO_MPA_SQRT_M : kIsr0In;
    const kMatMpa = isUsc ? kMatIn * KSI_SQRT_IN_TO_MPA_SQRT_M : kMatIn;

    const betaEff = smodel === "sqrt_a" ? 0.5 : (o.beta != null ? Number(o.beta) : 0.5);
    if (!Number.isFinite(betaEff) || betaEff < 0.0 || betaEff > 2.5) throw new Error("beta must be in [0, 2.5]");
    const betaSrEff = o.beta_sr != null ? Number(o.beta_sr) : betaEff;
    if (!Number.isFinite(betaSrEff) || betaSrEff < 0.0 || betaSrEff > 2.5) throw new Error("beta_sr must be in [0, 2.5]");

    const fixedLr = LR_MAX_MODES[lrmode];
    const lrMax = fixedLr === null ? (sigmaYsMpa + sigmaUtsMpa) / (2.0 * sigmaYsMpa) : fixedLr;

    const requestedParisPreset = o.paris_preset != null ? String(o.paris_preset) : "bs7910_air_100c";
    const residualUpgradedToBs7910 = (gmode === "fatigue" || gmode === "combined") && kIsr0Mpa > 0.0 && requestedParisPreset.toLowerCase().trim() === "barsom_ferritic_air";
    const parisPreset = residualUpgradedToBs7910 ? "bs7910_air_100c" : requestedParisPreset;
    const stressRatioR = o.stress_ratio_r != null ? Number(o.stress_ratio_r) : 0.1;
    const paris = resolveParisParams(parisPreset, stressRatioR, o.custom_c, o.custom_m, o.custom_delta_k_th, um.system);
    const cSi = paris.c_si;
    const mExp = paris.m;
    const dkThMpa = paris.delta_k_th_si;

    let dk0Mpa;
    if (o.delta_k_0 != null) {
      const dk0In = Number(o.delta_k_0);
      validateNonneg("delta_k_0", dk0In);
      dk0Mpa = isUsc ? dk0In * KSI_SQRT_IN_TO_MPA_SQRT_M : dk0In;
    } else {
      dk0Mpa = (1.0 - stressRatioR) * kIp0Mpa;
    }

    const cyclesPerYear = o.cycles_per_year != null ? Number(o.cycles_per_year) : 1000.0;
    const daDtIn = o.da_dt != null ? Number(o.da_dt) : 0.5;
    const ignoreThreshold = Boolean(o.ignore_threshold);

    if (gmode === "fatigue" || gmode === "combined") validatePos("cycles_per_year", cyclesPerYear);
    if (gmode === "environmental" || gmode === "combined") validatePos("da_dt", daDtIn);
    else validateNonneg("da_dt", daDtIn);

    const daDtMmYr = isUsc ? daDtIn * IN_TO_MM : daDtIn;

    function evalA(aVal) {
      return evalFadAtDepth(aVal, a0Mm, tMm, kIp0Mpa, kIsr0Mpa, sigmaRef0Mpa, sigmaYsMpa, kMatMpa, lrMax, betaEff, betaSrEff, srScale, sstate);
    }

    const aCapMm = 0.8 * tMm;
    const fad0 = evalA(a0Mm);

    let acritStatus, aCritMm, fadCrit;
    if (a0Mm >= aCapMm) {
      acritStatus = "ALREADY_EXCEEDS_08T";
      aCritMm = aCapMm;
      fadCrit = evalA(aCapMm);
    } else if (!fad0.acceptable) {
      const fadFloor = evalA(A_FLOOR_MM);
      if (!fadFloor.acceptable) {
        acritStatus = "BELOW_FLOOR";
        aCritMm = A_FLOOR_MM;
        fadCrit = fadFloor;
      } else {
        let lo = A_FLOOR_MM;
        let hi = a0Mm;
        for (let i = 0; i < 70; i += 1) {
          const mid = 0.5 * (lo + hi);
          if (evalA(mid).acceptable) lo = mid;
          else hi = mid;
        }
        acritStatus = "ALREADY_UNACCEPTABLE";
        aCritMm = lo;
        fadCrit = evalA(aCritMm);
      }
    } else {
      const fadCap = evalA(aCapMm);
      if (fadCap.acceptable) {
        acritStatus = "CAPPED_AT_08T";
        aCritMm = aCapMm;
        fadCrit = fadCap;
      } else {
        let lo = a0Mm;
        let hi = aCapMm;
        for (let i = 0; i < 70; i += 1) {
          const mid = 0.5 * (lo + hi);
          if (evalA(mid).acceptable) lo = mid;
          else hi = mid;
        }
        acritStatus = "SOLVED";
        aCritMm = lo;
        fadCrit = evalA(aCritMm);
      }
    }

    const remGrowthMm = Math.max(0.0, aCritMm - a0Mm);
    const notes = [
      "UPPER-BOUND SCREENING ESTIMATE: FAD-coupled bisection on [0.05 mm, 0.8*t = " + aCapMm.toFixed(2) + " mm] using K_I ~ (a/a_0)^" + betaEff.toFixed(2) + " (" + srScale + " sigma_ref). Finite-thickness back-wall magnification G_0(a/t) (Annex 9B Table 9B.2) is omitted; do NOT use this a_crit or T_life as a final API 579-1 Level 3 result without full Annex 9B/FEA magnification.",
    ];
    if (residualUpgradedToBs7910) {
      notes.push(
        "Tensile weld residual stress (K_I^SR = " + kIsr0Mpa.toFixed(1) + " MPa*sqrt(m) > 0): per Para. 9F.5.2.1 & 9F.5.2.3, switched Paris law automatically from Barsom Air (Table 9F.4M) to BS 7910 welded upper bound (Table 9F.6M: C = 1.65e-8 mm/cycle, Delta_K_th = 2.0 MPa*sqrt(m)). K_I^SR is NOT added to cyclic Delta_K."
      );
    }
    const curvePoints = [];
    let nCrit = null;
    let tLifeYr = null;
    let intervalYr = null;
    let aAllowMm = a0Mm;
    let lifeStatus = "ZERO_LIFE_UNACCEPTABLE";

    if (remGrowthMm <= 0.0) {
      lifeStatus = "ZERO_LIFE_UNACCEPTABLE";
      nCrit = 0.0;
      tLifeYr = 0.0;
      intervalYr = 0.0;
      curvePoints.push({ t_yr: 0.0, a_mm: round4(a0Mm), a_in: round4(a0Mm / IN_TO_MM) });
      notes.push("Initial flaw depth a_0 already fails Option A FAD (or exceeds 0.8*t). Remaining life and inspection interval are ZERO.");
    } else if (gmode === "environmental") {
      lifeStatus = "FINITE_LIFE";
      tLifeYr = remGrowthMm / daDtMmYr;
      intervalYr = safetyFactor * tLifeYr;
      aAllowMm = a0Mm + safetyFactor * remGrowthMm;
      for (let idx = 0; idx <= 20; idx += 1) {
        const frac = idx / 20.0;
        const aP = a0Mm + frac * remGrowthMm;
        curvePoints.push({ t_yr: round4(frac * tLifeYr), a_mm: round4(aP), a_in: round4(aP / IN_TO_MM) });
      }
      notes.push(
        "Constant da/dt = " + daDtMmYr.toFixed(3) + " mm/yr yields analytical upper-bound T_life = " +
        tLifeYr.toFixed(2) + " yr (margin time " + safetyFactor.toFixed(2) + "x = " + intervalYr.toFixed(2) + " yr). " +
        "MANDATORY CODE WARNING (API 579-1 Para. 2.5.2(b), 9.5.1.1(h), 9.5.1.2 STEP 6 & Para. 9.7): Environmental cracking (SCC/HAC) is non-uniform and sensitive to upsets; do NOT use 0.5x T_life as an inspection interval. The 6-month (0.5 yr) display is an engineering validation policy cap (not a code-prescribed number) to confirm actual growth via validated NDE."
      );
    } else {
      const nSteps = 400;
      const daStep = remGrowthMm / nSteps;

      function rateAt(aMid) {
        const dkMid = dk0Mpa * Math.pow(aMid / a0Mm, betaEff);
        const activeFat = ignoreThreshold || dkMid > dkThMpa;
        const daDn = activeFat && dkMid > 0.0 ? cSi * Math.pow(dkMid, mExp) : 0.0;
        const daDtFat = cyclesPerYear * daDn;
        const daDtEnv = gmode === "combined" ? daDtMmYr : 0.0;
        return [daDtFat, daDtFat + daDtEnv];
      }

      const [, rate0Tot] = rateAt(a0Mm);
      if (rate0Tot <= 0.0) {
        lifeStatus = "ARRESTED_SUB_THRESHOLD";
        aAllowMm = a0Mm;
        curvePoints.push({ t_yr: 0.0, a_mm: round4(a0Mm), a_in: round4(a0Mm / IN_TO_MM) });
        notes.push(
          "Initial Delta_K (" + dk0Mpa.toFixed(2) + " MPa*sqrt(m)) <= Delta_K_th (" + dkThMpa.toFixed(2) +
          " MPa*sqrt(m)): crack is below fatigue threshold. Caution (Para. 9F.5.2.1(a)): welded joints with tensile residual stresses may not exhibit threshold arrest."
        );
      } else {
        lifeStatus = "FINITE_LIFE";
        let tCum = 0.0;
        const rawPts = [[0.0, a0Mm]];
        for (let i = 0; i < nSteps; i += 1) {
          const aMid = a0Mm + (i + 0.5) * daStep;
          const [, rTot] = rateAt(aMid);
          if (rTot <= 0.0) {
            tCum = Infinity;
            break;
          }
          tCum += daStep / rTot;
          rawPts.push([tCum, a0Mm + (i + 1) * daStep]);
        }

        tLifeYr = tCum;
        nCrit = tLifeYr * cyclesPerYear;
        intervalYr = safetyFactor * tLifeYr;

        aAllowMm = aCritMm;
        for (let idx = 0; idx < rawPts.length - 1; idx += 1) {
          const [tA, dA] = rawPts[idx];
          const [tB, dB] = rawPts[idx + 1];
          if (tA <= intervalYr && intervalYr <= tB) {
            const frac = tB > tA ? (intervalYr - tA) / (tB - tA) : 0.0;
            aAllowMm = dA + frac * (dB - dA);
            break;
          }
        }

        const seen = new Set();
        for (let k = 0; k <= 20; k += 1) {
          const sIdx = Math.round((k * (rawPts.length - 1)) / 20.0);
          if (!seen.has(sIdx)) {
            seen.add(sIdx);
            curvePoints.push({ t_yr: round4(rawPts[sIdx][0]), a_mm: round4(rawPts[sIdx][1]), a_in: round4(rawPts[sIdx][1] / IN_TO_MM) });
          }
        }

        if (gmode === "fatigue") {
          notes.push(
            "Annex 9F Paris integration (C = " + cSi.toExponential(3) + " mm/cycle, m = " + mExp.toFixed(2) +
            ", Delta_K_th = " + dkThMpa.toFixed(2) + " MPa*sqrt(m)) at " + Math.round(cyclesPerYear) +
            " cycles/yr: N_crit = " + Math.round(nCrit).toLocaleString("en-US") + " cycles (analytical upper-bound T_life = " + tLifeYr.toFixed(2) + " yr). " +
            "The <= 1.0 yr initial NDE validation cap is an engineering policy (not a code-prescribed number) supporting Para. 9.5.1.2 STEP 6(2)-(3), STEP 7 & Para. 9.7."
          );
        } else {
          notes.push(
            "Combined Fatigue (" + Math.round(cyclesPerYear) + " cyc/yr) + Environmental (" +
            daDtMmYr.toFixed(3) + " mm/yr) yields analytical upper-bound T_life = " + tLifeYr.toFixed(2) + " yr. " +
            "MANDATORY CODE WARNING (Para. 2.5.2(b), 9.5.1.1(h) & 9.7): Because environmental cracking is active, the 6-month (0.5 yr) display is an engineering NDE validation policy cap until actual growth rate is proven."
          );
        }
      }
    }

    if (acritStatus === "BELOW_FLOOR") {
      notes.push("a_crit < 0.05 mm floor (BELOW_FLOOR): flaw tolerance is essentially zero under current stress/toughness.");
    } else if (acritStatus === "CAPPED_AT_08T") {
      notes.push("FAD remains acceptable up to 0.8*t (" + aCapMm.toFixed(2) + " mm); a_crit is capped at 0.8*t per ligament/recategorization screening limit.");
    }

    let ndeValYr = null;
    let aNdeValMm = a0Mm;
    if (lifeStatus === "ZERO_LIFE_UNACCEPTABLE") {
      ndeValYr = 0.0;
      aNdeValMm = a0Mm;
    } else if (lifeStatus === "FINITE_LIFE" && intervalYr !== null) {
      const capYr = (gmode === "environmental" || gmode === "combined") ? 0.5 : 1.0;
      ndeValYr = Math.min(intervalYr, capYr);
      if (curvePoints.length > 1) {
        aNdeValMm = a0Mm;
        for (let idx = 0; idx < curvePoints.length - 1; idx += 1) {
          const tA = curvePoints[idx].t_yr;
          const tB = curvePoints[idx + 1].t_yr;
          if (tA <= ndeValYr && ndeValYr <= tB) {
            const frac = tB > tA ? (ndeValYr - tA) / (tB - tA) : 0.0;
            aNdeValMm = curvePoints[idx].a_mm + frac * (curvePoints[idx + 1].a_mm - curvePoints[idx].a_mm);
            break;
          }
        }
      }
    }

    return {
      unit_system: um.system,
      length_unit: um.len,
      stress_unit: um.stress,
      k_unit: um.k,
      rate_unit: um.rate,
      growth_mode: gmode,
      scaling_model: smodel,
      sigma_ref_scaling: srScale,
      stress_state: sstate,
      lr_max_mode: lrmode,
      paris_preset: parisPreset,
      a0_mm: round4(a0Mm),
      a0_in: round4(a0Mm / IN_TO_MM),
      t_mm: round4(tMm),
      t_in: round4(tMm / IN_TO_MM),
      a_cap_08t_mm: round4(aCapMm),
      a_cap_08t_in: round4(aCapMm / IN_TO_MM),
      beta: round4(betaEff),
      beta_sr: round4(betaSrEff),
      lr_max: round4(lrMax),
      lr_0: round4(fad0.lr_p),
      kr_0: round4(fad0.k_r),
      kr_curve_0: round4(fad0.k_r_curve),
      phi_0_point: round4(fad0.phi),
      acceptable_0: fad0.acceptable,
      acrit_status: acritStatus,
      a_crit_mm: round4(aCritMm),
      a_crit_in: round4(aCritMm / IN_TO_MM),
      lr_crit: round4(fadCrit.lr_p),
      kr_crit: round4(fadCrit.k_r),
      remaining_growth_mm: round4(remGrowthMm),
      remaining_growth_in: round4(remGrowthMm / IN_TO_MM),
      c_si_mm_cycle: cSi,
      paris_m: round4(mExp),
      delta_k_0_mpa: round4(dk0Mpa),
      delta_k_th_mpa: round4(dkThMpa),
      cycles_per_year: round4(cyclesPerYear),
      da_dt_mm_yr: round4(daDtMmYr),
      safety_factor: round4(safetyFactor),
      life_status: lifeStatus,
      n_crit: nCrit !== null ? Math.round(nCrit * 10) / 10 : null,
      t_life_years: round4(tLifeYr),
      t_life_months: tLifeYr !== null ? round4(tLifeYr * 12.0) : null,
      interval_years: round4(intervalYr),
      interval_months: intervalYr !== null ? round4(intervalYr * 12.0) : null,
      nde_validation_years: round4(ndeValYr),
      nde_validation_months: ndeValYr !== null ? round4(ndeValYr * 12.0) : null,
      a_nde_val_mm: round4(aNdeValMm),
      a_nde_val_in: round4(aNdeValMm / IN_TO_MM),
      a_allow_mm: round4(aAllowMm),
      a_allow_in: round4(aAllowMm / IN_TO_MM),
      curve_points: curvePoints,
      notes: notes,
    };
  }

  return {
    IN_TO_MM,
    KSI_TO_MPA,
    KSI_SQRT_IN_TO_MPA_SQRT_M,
    A_FLOOR_MM,
    PARIS_PRESETS,
    LR_MAX_MODES,
    optionAKrCurve,
    lookupXiTable93,
    resolveParisParams,
    evaluateCrackLife,
  };
}));
