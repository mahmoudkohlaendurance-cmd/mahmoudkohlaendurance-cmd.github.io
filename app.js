(function () {
  "use strict";

  const Engine = window.MrtEngine;
  if (!Engine) return;

  const I18N = {
    en: {
      full_figure: "Open full image ↗",
      report_caption0: "Reactor shell · Finite element mesh around the modelled flaw.",
      report_caption1: "Regenerator weld · Mesh refinement around the embedded flaw.",
      report_caption2: "Drain drum boot · Local metal loss modelled as an equivalent surface crack.",
      pick0: "Thick-wall reactor",
      case_name0: "Fracture in a thick-wall vessel",
      question0: "How much did uncertainty in flaw size affect the decision to repair?",
      method0: "I built bounding 3D elastic-plastic models in Abaqus and used the J-integral to assess the crack front.",
      scope0: "I compared the scenarios on a failure assessment diagram (FAD) to show how the repair decision depended on the assumed flaw geometry.",
      case_link0: "Explore the FAD tool",
      pick1: "Regenerator weld",
      case_name1: "Embedded weld flaws in an amine regenerator",
      question1: "Would the assessment change under different residual stress assumptions?",
      method1: "I extracted linearized stresses from a linear-elastic Abaqus model of the full vessel and assessed each flaw analytically.",
      scope1: "I compared the FAD positions across residual stress scenarios and identified indications for follow-up inspection.",
      case_link1: "Explore the FAD tool",
      pick2: "Drain drum boot",
      case_name2: "Local corrosion at a drain drum boot weld",
      question2: "How should a groove at the shell-to-head weld be represented in a fracture assessment?",
      method2: "I represented the local metal loss as an equivalent surface crack in a 3D elastic-plastic model of the boot and evaluated it on a Part 9 failure assessment diagram.",
      scope2: "The assessment made continued service conditional on follow-up inspection and no further flaw growth.",
      case_link2: "Explore the FAD tool",
      pick3: "Heater coils",
      case_name3: "Creep in a fired heater coil",
      question3: "How much creep life remained in the regeneration heater tubes?",
      method3: "I reviewed service temperatures and metallographic replicas alongside MPC Omega and Larson–Miller life estimates.",
      scope3: "I distinguished long-term creep from wall loss and the effects of fire exposure in the heater review.",
      case_link3: "Discuss a similar case",
      pick4: "Clad vessel",
      case_name4: "Local repair inside a clad amine absorber",
      question4: "How could the repair team protect the stainless steel overlay during local heating?",
      method4: "I prepared a repair method covering hydrogen bake-out before welding and internal local postweld heat treatment.",
      scope4: "The method specified ceramic blanket shielding for the overlay and inspection points for the repair team.",
      case_link4: "Explore local PWHT",
      pick5: "Tank settlement",
      case_name5: "Settlement and annular plate replacement",
      question5: "How did uneven settlement affect the scope of a tank bottom repair?",
      method5: "I reviewed settlement around the shell and the work needed to replace annular plates on an amine storage tank.",
      scope5: "The repair scope covered tank jacking, local heat treatment and inspection of the repaired joints.",
      case_link5: "Discuss a similar case",
      pick6: "Pipeline loss",
      case_name6: "Metal loss along a pipeline",
      question6: "Which sections deserved priority for replacement?",
      method6: "I used long-range ultrasonic testing (LRUT) to locate areas of concern and reviewed the available wall thickness data for those sections.",
      scope6: "The fitness-for-service review helped rank the affected sections for replacement planning.",
      case_link6: "Discuss a similar case",
      pick7: "Superheater",
      case_name7: "Thermal softening in boiler superheater tubes",
      question7: "Did the original pressure rating still reflect the strength of the exposed tubes?",
      method7: "I reviewed the loss of material strength and its effect on maximum allowable working pressure (MAWP).",
      scope7: "The follow-up scope included hardness testing and metallographic replication to check the condition of the tube material.",
      case_link7: "Discuss a similar case",
      pick8: "Reboiler",
      case_name8: "A repaired amine reboiler",
      question8: "What evidence would support continued service after repair?",
      method8: "I assessed the repaired shell and nozzle areas using the available inspection findings and thickness records.",
      scope8: "I linked the continued-service assessment to periodic ultrasonic thickness monitoring at the affected locations.",
      case_link8: "Discuss a similar case",
      model0: "01 / Pressure vessel",
      model1: "02 / Thick-wall reactor",
      model2: "03 / Fired heater",
      model3: "04 / Storage tank",
      model4: "05 / Clad vessel",
      model5: "06 / Heat exchanger",
      related: "View related case ↓",
      signature: "From Inspection Findings to Engineering Decisions",
      hero_desc: "I assess cracks, corrosion and heat damage in pressure equipment to help operators decide when to keep running, revise operating limits or repair.",
      specialties: "Fracture mechanics · High-temperature damage · Repair engineering",
      cases_note: "The first three cases show Level 3 fracture assessments under API 579-1 Part 9. All nine cases are anonymized. The first three figures come from the assessment reports. The remaining six are illustrations.",
      vessel_aria: "Drag or use arrow keys to rotate.",
      choose_model: "Choose equipment",
      field_title: "Field leadership",
      field_copy: "My field work spans Egypt, Iraq and Libya. In 2022 I led the heat exchanger inspection scope during a plant turnaround, from equipment-specific plans and NDT supervision through final reports.",
      teach_title: "Past experience · Technical instructor (2018–2022)",
      teach_copy: "At the Egyptian Welding Society, I combined technical instruction with plant inspection and welding engineering. In Basra, I trained welders and assessed their qualifications.",
      flaw_on: "Show flaw",
      flaw_off: "Hide flaw",
      flaw_note: "Illustrative crack",
      field_link: "Inspection reminders ↑",
      nav_expertise: "Expertise",
      nav_cases: "Case studies",
      nav_services: "Services",
      nav_contact: "Contact",
      expert_title: "Engineering expertise",
      expert_count: "FFS assessments across multiple parts of API 579-1",
      area0: "Fitness-for-service",
      work0: "I assess metal loss, cracking and thermal damage against the equipment’s operating history and inspection data.",
      area1: "Fracture mechanics",
      work1: "I use finite element models and J-integral analysis to study how geometry and loading affect a crack.",
      area2: "Repair engineering",
      work2: "I translate assessment findings into repair scopes, welding requirements and inspection hold points.",
      cases_title: "Selected case studies",
      services_title: "Engineering consulting services",
      service0: "FFS assessment & review",
      service_text0: "Evaluation of inspection findings, operating limits and remaining life, with assumptions and data gaps documented.",
      ask0: "Enquire ↗",
      service1: "Advanced fracture analysis",
      service_text1: "Abaqus modelling for crack-like flaws, review of loading scenarios and interpretation of fracture assessment results.",
      ask1: "Enquire ↗",
      service2: "Repair specifications",
      service_text2: "Repair methods, welding and heat treatment requirements, and inspection plans for pressure vessels and tanks.",
      ask2: "Enquire ↗",
      contact_title: "What decision are you facing?",
      contact_desc: "Start with the equipment type, the damage observed and the decision you need to make. Please leave out confidential details, drawings and reports in your first message.",
      li_contact: "Connect on LinkedIn ↗",
      brand_name: "Mahmoud Kohla",
      brand_sub: "Asset Integrity & FFS",
      nav_calc: "MRT Calculator",
      nav_settlement: "Settlement (Annex B)",
      nav_bakeout: "H2 Bake-Out",
      nav_lmsd: "L_msd Calculator",
      nav_nozzle: "Nozzle Annex 2C",
      nav_pwht: "Local PWHT",
      nav_fad: "FAD & MPT",
      nav_cracklife: "Crack Life",
      nav_tips: "Worth Remembering",
      nav_notes: "Technical Notes",
      nav_about: "About",
      nav_tools: "Tools",
      back_library: "Back to tools",
      nav_field: "Publications",
      nav_menu: "Menu",
      nav_menu_close: "Close",
      skip_main: "Skip to main content",
      hero_kicker: "Fitness-for-Service & Advanced Engineering",
      hero_first: "Mahmoud",
      hero_last: "Kohla",
      hero_cta_tools: "View case studies ↓",
      hero_cta_li: "Discuss a project",
      vessel_title: "01 / Pressure vessel",
      vessel_note: "Illustration",
      vessel_hint: "Drag to rotate",
      vessel_iso: "Isometric",
      vessel_front: "Front",
      vessel_end: "End",
      vessel_wire: "Wireframe",
      vessel_solid: "Solid",
      vessel_reset: "Reset",
      suite_kicker: "Five domains",
      suite_title: "Engineering Suite",
      suite_d1_t: "Part 9 Fracture & FAD",
      suite_d1_c: "API 579-1 Para. 9.4.3.2 · Table 9.3 · Annex 9F Eq. (9F.44) · Para. 9.5 K_IH",
      suite_d2_t: "Annex 2C & L_msd",
      suite_d2_c: "Para. 5.4.2.2 Eq. (5.10) · Fig. 4.13 · Annex 2C Para. 2C.3.4 / 2C.5.7",
      suite_d3_t: "Thermal & Local PWHT",
      suite_d3_c: "AWS D10.10 Sec. 6.1.3 · NACE SP0472 · API 945 · NB-23 · UCS-56",
      suite_d4_t: "API 653 Storage Tanks",
      suite_d4_c: "API 653 Sec. 4.4.5 · Sec. 4.4.6 · Sec. 6.4.2 · Sec. 9.11.1.1 d) · Annex B",
      pill_fad: "FAD & MPT",
      pill_crack: "Crack Life",
      pill_lmsd: "L_msd",
      pill_nozzle: "Annex 2C",
      pill_bakeout: "H2 Bake-Out",
      pill_pwht: "Local PWHT",
      pill_mrt: "Tank Bottom MRT",
      pill_set: "Annex B Settlement",
      tools_tag: "Workbench",
      tools_title: "Engineering tools",
      tools_sub: "Choose a screening tool by code or equipment type.",
      cat_all: "All ({n})",
      cat_fracture: "Fracture & FAD",
      cat_vessels: "Vessels & Nozzles",
      cat_thermal: "Thermal & PWHT",
      cat_tanks: "Storage Tanks",
      search_label: "Search tools",
      search_ph: "Search by code or topic",
      search_empty: "No tools match that search.",
      hero_cta_calc: "Open API 653 MRT Calculator",
      hero_cta_settlement: "Open Annex B Settlement Calculator",
      hero_cta_bakeout: "Open H2 Bake-Out Calculator",
      hero_cta_lmsd: "Open L_msd Calculator",
      hero_cta_nozzle: "Open Nozzle Annex 2C Calculator",
      hero_cta_pwht: "Open Local PWHT Calculator",
      hero_cta_fad: "Open FAD & MPT Calculator",
      hero_cta_cracklife: "Open Crack Life Calculator",
      hero_stat_ffs: "API 579-1 FFS Assessments (L1-L3)",
      hero_stat_ed: "Ed. 5 Add. 1-4 (Thickness & Annex B Settlement)",
      tool_tab_mrt_t: "1. API 653 Tank Bottom MRT",
      tool_tab_mrt_s: "Sec. 4.4.5.1 · Table 4.4 · Sec. 4.4.5.4 · Sec. 4.4.6 · Sec. 6.4.2",
      tool_tab_set_t: "2. API 653 Annex B Settlement",
      tool_tab_set_s: "B.2.1 · B.3.2.1 Cosine · B.3.3 Bulge · B.3.4 Edge · 9.11.1.1 d)",
      tool_tab_bo_t: "3. Hydrogen Bake-Out (AWS D10.10)",
      tool_tab_bo_s: "NACE SP0296 Para. 4.3 · API 945 · AWS D10.10 Sec. 6.1.3 / Table 6.5",
      tool_tab_lm_t: "4. General L_msd & Nozzle Flowchart",
      tool_tab_lm_s: "Para. 5.4.2.2 Eq. (5.10) · All Discontinuities · Fig. 4.13 · Para. 4.4.3.3",
      tool_tab_noz_t: "5. Nozzle Annex 2C Area & MAWP",
      tool_tab_noz_s: "Para. 2C.3.4 / 2C.5.7 · Fig. 2C.6-2C.7 · Weld Paths · MAWP",
      tool_tab_pw_t: "6. Local PWHT & Gradient",
      tool_tab_pw_s: "NACE SP0472 · API 945 · AWS D10.10 · NB-23 · UCS-56-1",
      tool_tab_fad_t: "7. Part 9 Option A FAD & MPT",
      tool_tab_fad_s: "Para. 9.4.3.2 · Table 9.3 Phi · Annex 9F Eq. (9F.44) · K_IH",
      tool_tab_cl_t: "8. FAD a_crit & Crack Life",
      tool_tab_cl_s: "Part 9 Bisection · Annex 9F Paris · da/dt · Para. 9.5.1.2 & 9.7",
      calc_tag: "Interactive Screening Tool",
      calc_title: "API 653 Tank Bottom MRT Calculator",
      calc_sub:
        "Evaluates Minimum Remaining Thickness (MRT) at next inspection across Bottom Plate, Critical Zone, and Annular Plate with full SI/USC and Edition (2018 vs. July 2025) parity.",
      presets_label: "Generic Presets:",
      preset_1: "Floor - Fail",
      preset_2: "Critical zone (2018 text)",
      preset_3: "Annular Ring (SG < 1.0)",
      grp_basis: "1. Code Basis, Units & Zone",
      lbl_edition: "API 653 Edition Wording (Sec. 4.4.5.4)",
      opt_ed_2023: "API 653 Ed. 5, Add. 3 & Add. 4 (July 2025)",
      opt_ed_2018: "API 653 Ed. 5, Add. 1 (2018)",
      ed_hint_2023:
        "Add. 3 and Add. 4 (July 2025): critical-zone minimum is the smaller of 3 mm (0.118 in.) or 50% of lower-shell tmin (Sec. 4.3.3.1), and not below 2.5 mm (0.10 in.). 3 mm is half of a 6 mm API 650 bottom excluding CA. Isolated pitting may use Table 4.4 when the tank engineer judges it does not affect integrity.",
      ed_hint_2018:
        "Add. 1 (2018): Critical Zone min = max(2.5 mm, min(0.5 × (t0 − CA_orig), 0.5 × tmin_shell)).",
      lbl_units: "Unit System",
      lbl_zone: "Zone Type",
      opt_zone_bottom: "Bottom plate (Table 4.4)",
      opt_zone_cz: "Critical zone (Sec. 4.4.5.4)",
      opt_zone_ann: "Annular plate (Sec. 4.4.6)",
      grp_thk: "2. Thickness, Age & Interval",
      lbl_t0: "Nominal t<sub>0</sub>",
      lbl_rtip: "Min RT<sub>ip</sub> (Product)",
      lbl_rtbc: "Min RT<sub>bc</sub> (Soil)",
      lbl_age: "Bottom Age (yr)",
      lbl_or: "Next Interval O<sub>r</sub> (yr)",
      lbl_int_type: "Interval Type (Sec. 6.4.2)",
      opt_int_sub: "Subsequent",
      opt_int_init: "Initial (Sec. 6.4.2.1.1)",
      lbl_t44: "Table 4.4 Leak Detection / Containment / Lining",
      opt_t44_none: "No detection/containment - 2.54 mm (0.10 in.)",
      opt_t44_detect: "With detection/containment - 1.27 mm (0.05 in.)",
      opt_t44_lining: "Reinforced lining thicker than 1.27 mm (0.05 in.): remaining thickness 1.27 mm (0.05 in.)",
      grp_mit: "3. Coating, CP, MFL & Repairs",
      lbl_coat: "Internal Coating Life (yr)",
      hint_coat: "If Coating Life ≥ O<sub>r</sub>, StP<sub>r</sub> = 0",
      lbl_cp: "Effective Cathodic Protection (UP<sub>r</sub> = 0)",
      lbl_rpb: "Release Prevention Barrier (30 yr cap vs 20 yr)",
      lbl_mfl_chk: "Floor scanned by MFL (4.4.5.1 Note 1)",
      lbl_mfl: "MFL Reporting Threshold",
      lbl_rep_chk: "Welded Patch Plate Repair Applied",
      lbl_patch: "Patch Plate Thickness",
      lbl_rep_rate: "Repaired-Area Rate",
      grp_cz: "4. Critical Zone & Shell Parameters",
      lbl_tmin_shell: "Lower Shell t<sub>min</sub> (Sec. 4.3.3.1)",
      lbl_t650: "API 650 t<sub>650</sub> excl. CA",
      lbl_ca_orig: "Original CA",
      lbl_isolated: "Engineer judged isolated pitting does not affect integrity (Sec. 4.4.5.4, 2023)",
      grp_ann: "5. Annular Plate Parameters",
      lbl_sg: "Product Specific Gravity (SG)",
      lbl_ca_ann: "Specified Annular CA",
      lbl_D: "Tank Diameter D",
      lbl_H: "Design Liquid Level H",
      lbl_tshell: "Course 1 Shell t<sub>shell</sub>",
      lbl_interp: "Interpolate Table 4.5 on shell stress",
      lbl_t51: "API 650 Table 5.1a (SI) or 5.1b (USC), SG ≥ 1.0",
      res_title: "Evaluation Result",
      btn_copy: "Copy Summary",
      btn_print: "Print Report",
      res_mrt: "Projected MRT at Next Inspection",
      res_limit: "Governing Minimum Limit",
      res_margin: "Thickness Margin (MRT − Limit)",
      res_life: "Est. Remaining Life (O<sub>r,max</sub>)",
      res_stpr: "Internal Rate StP<sub>r</sub>",
      res_upr: "Soil-Side Rate UP<sub>r</sub>",
      res_upr_basis: "UP<sub>r</sub> Basis",
      res_interval: "Interval check (Sec. 6.4.2.2.1 subsequent, Sec. 6.4.2.1.1 initial)",
      res_stress: "Shell Stress (Table 4.5 Note b)",
      res_limits_hdr: "Checked Limits Breakdown",
      res_notes_hdr: "API 653 Engineering Notes & Scope",
      disclaimer:
        "Educational / screening aid only. Does not replace a qualified API 653 inspector or the governing code edition. Settlement (Annex B), critical-zone patch limits (9.11.1.1 / 9.11.1.2), leak detection verification, and CP surveys are outside this screening check.",
      set_tag: "Interactive Annex B Screening Tool",
      set_title: "API 653 Annex B Tank Bottom Settlement Calculator",
      set_sub:
        "Evaluates foundation and bottom settlement per API 653 Annex B (Ed. 5, Add. 1-4): Survey Layout (B.2.1), Out-of-Plane Cosine Fit (B.3.2.1), Local Bulges & Depressions (B.3.3 / 9.11.1.1 d)), and Edge Settlement (B.3.4).",
      spreset_bulge_thin: "Bulge - Thin Margin",
      spreset_bulge_fail: "Bulge - Fail (9.11.1.1 d))",
      spreset_edge_ndt: "Edge - 75% NDT Trigger",
      spreset_cosine_bump: "Cosine - Localized Bump",
      spreset_survey_ok: "Survey Layout",
      smod_bulge: "1. Local Bulge / Depression (B.3.3)",
      smod_edge: "2. Edge Settlement (B.3.4)",
      smod_cosine: "3. Shell Out-of-Plane (B.3.2.1)",
      smod_survey: "4. Survey Layout (B.2.1)",
      s_grp_units: "Unit System & Scope",
      s_bulge_hdr: "1. Localized Internal Bottom Bulge or Depression",
      s_lbl_b_meas: "Measured Bulge Height or Depth B",
      s_lbl_b_rad: "Inscribed Circle Radius R",
      s_lbl_b_loc: "Location on Floor",
      s_opt_loc_remote: "Remote from shell (B.2.5.2)",
      s_opt_loc_near: "Near shell / annular zone (B.2.4.2)",
      s_lbl_b_lap: "Single-pass lap-welded bottom (B.2.5.2)",
      s_edge_hdr: "2. Edge Settlement & Weld-Examination Trigger",
      s_lbl_e_meas: "Measured Edge Settlement B",
      s_lbl_e_bew: "Allowable B_ew from Fig. B.11",
      s_lbl_e_be: "Allowable B_e from Fig. B.12 (optional)",
      s_lbl_e_alpha: "Lap Weld Angle alpha (deg, 0 to 90; 90 = parallel)",
      s_edge_hint:
        "Read B_ew (Fig. B.11) and B_e (Fig. B.12) directly from API 653 Annex B curves; leave B_e blank for conservative B_ew screening.",
      s_cos_hdr: "3. Out-of-Plane Shell Settlement (Optimal Cosine Fit)",
      s_lbl_c_d: "Tank Diameter D",
      s_lbl_c_h: "Tank Height H",
      s_lbl_c_y: "Shell Yield Strength Y",
      s_lbl_c_e: "Young's Modulus E",
      s_lbl_c_elev: "Equally Spaced Shell Elevations (>= 8 comma/space-separated)",
      s_surv_hdr: "4. Settlement Survey Layout Compliance",
      s_lbl_s_d: "Tank Diameter D",
      s_lbl_s_n: "Number of Shell Points N",
      s_lbl_s_int: "Internal Diameter-Line Spacing (optional)",
      s_lbl_s_dia: "Number of Internal Diameters (optional)",
      s_station_hdr: "Station Out-of-Plane Deflection Breakdown",
      s_col_st: "Station",
      s_col_elev: "Elev U_i",
      s_col_fit: "Fit u_fit",
      s_col_si: "Residual S_i",
      s_notes_hdr: "Annex B Engineering Notes & Actions",
      s_disclaimer:
        "Educational and screening tool only. Built from API 653 Fifth Edition (Addenda 1 through 4). Figures B.11 and B.12 curves must be read by the user from API 653. Does not replace a qualified API 653 inspector, a storage tank engineer, or the governing standard.",
      s_verdict_pass: "PASS",
      s_verdict_fail: "FAIL",
      s_verdict_thin: "PASS (THIN MARGIN)",
      s_verdict_ndt: "PASS (NDT REQUIRED)",
      s_verdict_err: "INPUT ERROR",
      s_bulge_formula_si: "SI: B_B = 0.031 × R (B_B and R in mm)",
      s_bulge_formula_usc: "USC: B_B = 0.37 × R (B_B in in., R in ft)",
      s_surv_formula_si: "SI: Min 8 shell points, spacing <= 10 m; internal bottom >= 4 diameters, spacing <= 3 m",
      s_surv_formula_usc: "USC: Min 8 shell points, spacing <= 32 ft; internal bottom >= 4 diameters, spacing <= 10 ft",
      s_kpi_meas_b: "Measured Settlement",
      s_kpi_allow_bb: "Allowable B_B (B.3.3)",
      s_kpi_ratio_b: "Ratio (B / B_B)",
      s_kpi_patch: "Welded Patch (9.11.1.1 d))",
      s_patch_prohibited: "PROHIBITED",
      s_patch_eligible: "ELIGIBLE (if inactive)",
      s_det_clause: "Governing Clause",
      s_det_loc: "Floor Location",
      s_kpi_allow_lim: "Allowable Edge Limit",
      s_kpi_pct_lim: "Percent of Limit",
      s_kpi_hydro_flag: "Hydrotest Caution (B.3.4.7)",
      s_yes_caution: "YES (> 0.5 × Be)",
      s_no: "NO",
      s_det_basis: "Allowable Basis",
      s_det_ndt: "NDT / Repair Action",
      s_basis_bew: "B_ew from Figure B.11 (B.3.4.1 conservative screening)",
      s_basis_be: "B_e from Figure B.12 (B.3.4.3)",
      s_basis_balpha: "B_alpha interpolated at alpha = {alpha} deg (B.3.4.4)",
      s_ndt_fail: "Repair or detailed analysis required; welded patch prohibited (9.11.1.1 d))",
      s_ndt_gt50: "Mandatory VT + MT/PT on shell-to-bottom & bottom welds + VT within 300 mm (12 in.) of breakover",
      s_ndt_le50: "VT + MT/PT recommended per B.3.4.1-B.3.4.3 text (<= 50 mm / 2 in. figure note threshold)",
      s_ndt_pass: "Return to service permitted (< 75% of allowable limit)",
      s_kpi_max_si: "Max |S_i| Deflection",
      s_kpi_allow_smax: "Allowable S_max (B.3.2.1)",
      s_kpi_r2: "Cosine Fit R^2",
      s_kpi_arc_l: "Shell Arc Spacing L",
      s_station_n: "Station {n}",
      s_r2_ok: "OK (>= 0.90)",
      s_r2_low: "LOW (< 0.90, B.2.2.4 e))",
      s_det_coeffs: "Cosine Fit (a, b, c)",
      s_kpi_circ: "Tank Circumference",
      s_kpi_shell_l: "Shell Arc Spacing L",
      s_kpi_min_pts: "Min Required Points",
      s_kpi_even_rec: "Recommended Even Points",
      s_det_max_int: "Max Internal Spacing",
      s_note_bulge_exceeds: "Exceeds B.3.3 limit: repair or perform rigorous engineering assessment.",
      s_note_patch_prohibited: "Welded-on patch plates are prohibited over this settled area per API 653 9.11.1.1 d).",
      s_note_bulge_thin: "Thin margin ({pct}% of B.3.3 limit): re-measure the exact same baseline points at the next internal inspection.",
      s_note_bulge_ok: "Within B.3.3 limit.",
      s_note_b252: "Caution (B.2.5.2): B.3.3 limits remote from the shell apply to single-pass lap-welded bottoms.",
      s_note_edge_fail: "Measured edge settlement exceeds allowable limit (Figures B.11/B.12).",
      s_note_edge_ndt: "Measured settlement is >= 75% of allowable limit: perform weld examination before returning to service.",
      s_note_edge_ok: "Edge settlement is below 75% of allowable limit.",
      s_note_hydro: "Hydrotest waiver caution (B.3.4.7): settlement exceeds 0.5 × Be; if shell-to-bottom weld repairs are made, an experienced settlement engineer should evaluate stresses before waiving hydrotest per 12.3.",
      s_note_cos_r2: "R^2 = {r2} < 0.90 (B.2.2.4 e)): cosine least-squares fit may underpredict local out-of-plane settlement; verify using B.2.2.5 or a rigorous method.",
      s_note_cos_sp: "Arc length L = {L} {unit} exceeds {max} {unit} maximum spacing (B.2.1).",
      s_note_cos_fail: "Exceeds B.3.2.1 permissible out-of-plane deflection: further engineering assessment or repair required (B.3.2.4).",
      s_note_cos_ok: "Out-of-plane shell settlement is within API 653 B.3.2.1 limits.",
      s_note_surv_min8: "Fewer than 8 shell measurement points (B.2.1 minimum is 8).",
      s_note_surv_sp: "Shell arc spacing {arc} {unit} exceeds {max} {unit} limit (B.2.1 / Figure B.1).",
      s_note_surv_odd: "Odd number of shell points; an even number is recommended for opposite-diameter checks.",
      s_note_surv_int: "Internal bottom spacing {val} {unit} exceeds {max} {unit} limit (B.2.1).",
      s_note_surv_dia: "Only {val} internal diameter lines provided (B.2.1 requires at least 4).",
      s_note_surv_ok: "Survey layout satisfies API 653 B.2.1 spacing and point-count limits.",
      s_err_bulge: "Enter a non-negative depth/height and a positive radius R.",
      s_err_edge: "Enter a non-negative edge settlement B and a positive B_ew.",
      s_err_edge_be: "B_e (Figure B.12) must be greater than or equal to B_ew (Figure B.11).",
      s_err_edge_alpha: "Weld angle alpha must be between 0 and 90 degrees.",
      s_err_cos: "Enter positive D, H, Y, E and at least 8 valid numeric elevations.",
      s_err_surv: "Enter a positive diameter D and positive integer shell point count N.",
      tips_tag: "Field Checkpoints",
      tips_title: "Worth Remembering",
      tips_sub: "Code points where screening sheets often leave the standard.",
      tip1_t: "Critical Zone & Averaging Ban",
      tip1_b:
        "Within 75 mm (3 in.) of the inside shell edge, averaging bottom thickness is prohibited. Add. 1 (2018): 1/2 (t0 − CA). Add. 3/4 (2023/2025): the smaller of 3 mm (0.118 in.) or 50% of lower-shell tmin (Sec. 4.3.3.1), with a floor of 2.5 mm (0.10 in.). 3 mm is half of a 6 mm API 650 bottom excluding CA.",
      tip2_t: "Non-Welded Repairs Add Zero Steel",
      tip2_b:
        "API 653 Sec. 4.4.5.6: coatings, caulking, epoxies, and bolting shall not be used to increase RTip or RTbc in the MRT calculation. Non-welded repairs (for example FRP or epoxy) do not add structural thickness (patch = 0).",
      tip3_t: "Critical Zone Patch & Weld Limits",
      tip3_b:
        "Welded lap patches inside the critical zone are capped at 6 mm (1/4 in.) under Sec. 9.11.1.2 a) and are prohibited under Sec. 9.11.1.2.2 if the covered plate at the internal shell-to-bottom weld toe will fall below Sec. 4.4.5/Sec. 4.4.6 minimums at the next inspection.",
      tip4_t: "Bulge & Depression Formula Units",
      tip4_b:
        "In API 653 Annex B.3.3, the local bulge/depression limit is B<sub>B</sub> = 0.37R with B<sub>B</sub> in inches and R in feet, or B<sub>B</sub> = 0.031R when both are in millimetres. Never mix metres with 0.031R. Exceeding Annex B prohibits welded-on patches under Sec. 9.11.1.1 d).",
      tip5_t: "Level 3 FE J-Integral Convergence",
      tip5_b:
        "For FE-based FAD (Method C), verify J-integral / K path independence across contours away from the crack-tip singularity and enforce elastic scaling J<sub>e</sub> = c·P<sup>2</sup> through the origin.",
      tip6_t: "Mandatory Uncertainty Evaluation",
      tip6_b:
        "API 579-1 Part 9 (Sec. 9.3.1.2 and Sec. 9.4.4.2) requires a sensitivity analysis, partial safety factors, or a probabilistic treatment in every Level 2 and Level 3 assessment to evaluate input uncertainties.",
      notes_tag: "Knowledge Base & Publications",
      notes_title: "Technical publications",
      notes_sub: "Field notes and articles on equipment damage, assessment methods and repair decisions.",
      pub_filter_all: "All",
      pub_filter_articles: "Articles",
      pub_filter_posts: "Posts",
      pub_type_article: "LinkedIn Article",
      pub_type_post: "LinkedIn Post",
      pub_featured: "Featured",
      pub_empty: "No publications match this filter yet.",
      pub_all_activity: "All LinkedIn Activity",
      pub_tools_hdr: "Open-Source Calculators & Upcoming Notes",
      pub_tools_sub: "Python-to-JS verified screening tools and upcoming FFS engineering series",
      ser1_badge: "Available Tool",
      ser1_t: "API 653 Tank Bottom Thickness Screening",
      ser1_b:
        "Unifies Table 4.4, Critical Zone Sec. 4.4.5.4 (2018 vs. July 2025 Add. 4), MFL Note 1, and Table 4.5 / API 650 Table 5.1a (SI) or 5.1b (USC) annular checks with deterministic Python-to-JS parity.",
      ser_set_badge: "Available Tool",
      ser_set_t: "API 653 Annex B Tank Settlement Screening",
      ser_set_b:
        "Covers survey layout (B.2.1), out-of-plane shell cosine curve fit (B.2.2.4 / B.3.2.1), local floor bulges and depressions (B.3.3 / 9.11.1.1 d)), and edge settlement NDT and hydrotest triggers (B.3.4).",
      ser_bo_badge: "Available Tool",
      ser_bo_t: "Hydrogen Bake-Out & AWS D10.10 Local Heating Screening",
      ser_bo_b:
        "Service-driven 315 °C to 350 °C (< 400 °C guardrail) x 6.0 hr hold (NACE SP0296-2016 Para. 4.3), wider Soak Band (AWS D10.10-2021 Sec. 6.1.3 / Table 6.5), Field Practice 50 to 60 °C/hr clad CTE rate, BEFORE joint prep, and 24 hr to 72 hr delayed NDE.",
      b_tag: "Interactive Pre-Weld Heating Tool",
      b_title: "Hydrogen Bake-Out & AWS D10.10 Local Heating Calculator (v2)",
      b_sub:
        "Service-driven Method Statement screening (NACE SP0296-2016 Para. 4.3, API RP 945-2022 Sec. 6.4.3, NACE SP0472-2020 Sec. 3.5, AWS D10.10-2021 Sec. 6.1.3 / Table 6.5, WRC 452 Sec. 5.2, ASME PCC-2-2022 Art. 210-5.2).",
      bpreset_cs: "CS Amine / Wet H2S (315 °C x 6 hr)",
      bpreset_clad: "Clad CS (Field Practice 60 °C/hr, OD)",
      bpreset_crmo: "Cr-Mo Reactor (> 235 HB)",
      bpreset_over400: "Over-Limit Check (410 °C Fail)",
      bmod_params: "1. Bake-Out Temp & Hold (6 hr)",
      bmod_bands: "2. Bands & TCs (AWS D10.10 Sec. 6.5)",
      bmod_cycle: "3. Rates, Preheat & Guardrails",
      b_grp_units: "Unit System & Synchronization",
      b_btn_sync: "Sync Thickness, Target & Hold to Sub-Tabs 2 & 3",
      b_msg_synced: "Thickness, material, target temp, and hold synced to Bands & Cycle.",
      b_params_hdr: "1. Service-Driven Bake-Out Temperature & Hold",
      b_lbl_wall: "Wall Thickness t",
      b_lbl_mat: "Material Group",
      b_mat_cs: "Carbon Steel (P-No. 1)",
      b_mat_crmo: "Low-Alloy Cr-Mo (P-No. 3/4/5A)",
      b_mat_clad: "Austenitic SS Clad / Overlay CS",
      b_lbl_srv: "Service / Damage Mechanism",
      b_srv_amine: "Amine Service (API RP 945 Sec. 6.4.3)",
      b_srv_weth2s: "Wet H2S: HIC / SOHIC / SSC (NACE SP0472 Sec. 3.5)",
      b_srv_hth2: "High-Temp H2 (API 571 Sec. 3.3.6)",
      b_srv_sour: "Sour Water / NH4HS",
      b_lbl_targ: "Target Bake-Out Temp (315 to 350 °C, < 400 °C)",
      b_lbl_hold: "Hold Time (hr, 6.0 hr per NACE SP0296 Para. 4.3)",
      b_lbl_meas: "Steel H2 Concentration Measured?",
      b_meas_no: "No (Use conservative 6.0 hr benchmark)",
      b_meas_yes: "Yes (Site H2 measurement available)",
      b_lbl_cap: "Prior PWHT / Tempering Temp Cap (optional)",
      b_lbl_eq: "Equipment Screening Category",
      b_eq_gen: "General Pressure Vessel / Piping",
      b_eq_crmo: "Cr-Mo Hydroprocessing Reactor (> 235 HB)",
      b_eq_wetcs: "Wet H2S Carbon Steel (> 200 HB)",
      b_eq_amine: "Rich Amine Vessel / Contactor",
      b_eq_sphere: "High-Strength Sphere (> 90 ksi)",
      b_eq_sa516: "Welded SA-516 Plate Piping",
      b_eq_a106: "Seamless ASTM A-106 Pipe",
      b_lbl_lin: "Internal Lining / Cladding Present?",
      b_lin_no: "No (Bare ferritic wall)",
      b_lin_yes: "Yes (Assess lining H2 trap; strip >= 150 mm / 6 in.)",
      b_lbl_prep: "Gouging / Charging Severity (Timing)",
      b_prep_before: "Conservative default: Bake-out BEFORE joint prep / aggressive grinding",
      b_prep_after: "Mild charging / non-aggressive grinding only (AFTER joint prep)",
      b_bands_hdr: "2. Local Heating Bands, R-Value & Thermocouples",
      b_lbl_r: "Cylinder / Pipe Inside Radius R",
      b_lbl_w: "Weld / Repair Zone Width W",
      b_lbl_depth: "Repair Excavation Depth (API 510 Preheat)",
      b_lbl_hi: "AWS D10.10 Gradient Factor Hi",
      b_hi_5: "Hi = 5 (Conservative through-thickness envelope)",
      b_hi_3: "Hi = 3 (Standard AWS D10.10 factor)",
      b_lbl_zone: "Heating Zone Configuration",
      b_zone_circ: "Full 360 deg Circumferential Band",
      b_zone_patch: "Local Repair Zone (4 SB + 2 HB TCs min)",
      b_cycle_hdr: "3. Field Ramp Rates, Preheat & Delayed NDE",
      b_lbl_hrate: "Heating Rate (CS 150 / Clad Field Practice 50-60 °C/hr)",
      b_lbl_crate: "Cooling Rate (CS 100 / Clad Field Practice 50-60 °C/hr)",
      b_lbl_amb: "Starting Ambient Temp",
      b_lbl_pre: "Welding Preheat Temp (API 510 Sec. 8.5.2.c)",
      b_svg_band_cap: "Illustrative AWS D10.10-2021 Sec. 6.1.3 / Table 6.5 / WRC 452 Sec. 5.2 layout showing wider SB (315 to 350 °C), HB (edge >= 150 °C), and GCB insulation (2 to 4 °F*ft^2*hr/BTU [0.35 to 0.70 °C*m^2/W]). Not to scale.",
      b_svg_cycle_cap: "Field sequence: controlled heat-up, 315 to 350 °C (< 400 °C) x 6.0 hr hold, controlled cool-down, UT/WFMT/PT blister verification, 150 °C preheat, and 24 hr to 72 hr delayed NDE.",
      b_notes_hdr: "Code Basis & Field Execution Guardrails",
      b_disclaimer:
        "Educational and engineering screening tool only. Built from public code methodology (NACE SP0296-2016 Para. 4.3, NACE SP0472-2020 Sec. 3.5, API RP 945-2022 Sec. 6.4.3 / Sec. 5.2.3.3, API 571-2020 Sec. 3.3.6 / Art. 3.40.6, AWS D10.10-2021 Sec. 6.1.3 / Table 6.5, WRC 452 Sec. 5.2, ASME PCC-2-2022 Art. 210-5.2, API 510 Sec. 8.5.2 / Sec. 8.6.2.2). Does not replace a qualified welding engineer, authorized inspector, or governing WPS.",
      b_verdict_pass: "PASS (MEETS BASIS)",
      b_verdict_warn: "PASS WITH NOTES",
      b_verdict_fail: "FAIL (OUT OF BOUNDS)",
      b_verdict_bands: "BANDS COMPUTED",
      b_verdict_cycle_warn: "WARN (RATE EXCEEDED)",
      b_err_params: "Enter valid positive wall thickness, target temperature, and hold duration.",
      b_err_bands: "Enter positive radius R and wall thickness t, and non-negative width W.",
      b_err_cycle: "Enter valid positive soak hours, heating rate, cooling rate, and target above ambient.",
      b_kpi_targ: "Target Temp (315-350 °C)",
      b_kpi_cap: "Upper Ceiling (< 400 °C)",
      b_kpi_hold: "Hold Duration",
      b_kpi_timing: "Timing vs. Joint Prep",
      b_val_before: "BEFORE joint prep",
      b_val_after: "AFTER joint prep",
      b_req_yes: "Bake-out required",
      b_req_screen: "Thin seamless screen",
      b_det_basis: "Governing Basis",
      b_val_service_driven: "Service-driven (not thickness PWHT)",
      b_det_mat: "Material Group",
      b_det_srv: "Service Mechanism",
      b_kpi_sb: "Soak Band SB (315-350 °C)",
      b_kpi_hb: "Heated Band HB (>= 150 °C)",
      b_kpi_gcb: "Gradient Control Band GCB",
      b_kpi_tcs: "Min Thermocouples",
      b_grad_not_req: "Axial grad: Not required",
      b_det_api510_bo: "API 510 Bake-Out Benchmark",
      b_det_api510_pre: "API 510 Preheat Benchmark",
      b_det_gcb_r: "GCB Insulation R-Value",
      b_det_decay: "Nozzle/Attachment Screen (2.5 sqrt(Rt))",
      b_kpi_hrate: "Heating Rate",
      b_kpi_crate: "Cooling Rate",
      b_kpi_tot_weld: "Total Cycle to Weld Preheat",
      b_kpi_tot_amb: "Total Cycle to Ambient",
      b_lim_prefix: "Field limit:",
      b_preheat_lbl: "Preheat",
      b_det_preheat: "Welding Preheat Transition",
      b_det_nde_delay: "Delayed Final NDE",
      b_gr_over_400: "CRITICAL (< 400 °C guardrail violated): Target {tc} °C ({tf} °F) reaches or exceeds 400 °C (752 °F). Keep within 315 °C to 350 °C and strictly < 400 °C to prevent thermal distortion, blister rupture, and reverse hydrogen charging.",
      b_gr_over_cap: "CRITICAL: Target {tc} °C ({tf} °F) exceeds material cap of {capC} °C ({capF} °F).",
      b_gr_below_min: "CRITICAL: Target {tc} °C ({tf} °F) is below minimum effective bake-out temperature {minC} °C ({minF} °F).",
      b_gr_pwht_fail: "CRITICAL: Supplied prior tempering/PWHT cap ({capC} °C) is at or below minimum bake-out threshold ({minC} °C).",
      b_gr_pwht_warn: "Target ({tc} °C) is within 25 °C of supplied prior PWHT cap ({capC} °C); lower target to <= {limC} °C.",
      b_gr_short_hold: "Short hold caution (NACE SP0296-2016 Para. 4.3 / API 945 Sec. 6.4.3): {hr} hr is below the conservative 6.0 hr (360 min) benchmark recommended when steel H2 is unmeasured.",
      b_gr_crmo: "Cr-Mo guardrail: stay strictly below 370 °C (700 °F) to avoid temper-embrittlement range and keep clear of prior PWHT.",
      b_gr_clad: "Clad CS execution (API RP 934-A/B/C & API RP 582): keep < 400 °C, limit ramp rate to 50 to 60 °C/hr (Field Practice: max 60 °C/hr [108 °F/hr]) for austenitic clad CTE mismatch, open cladding at the repair zone first, and heat from the opposite (non-clad / OD) side.",
      b_gr_lining: "Lining/cladding diffusion trap: if internal lining/cladding holds higher H2 than base metal, open cladding at repair zone (or strip lining >= 150 mm / 6 in. each side) and heat from the opposite (non-clad / OD) side.",
      b_gr_timing_before: "Conservative timing rule: perform bake-out BEFORE joint prep / aggressive grinding so metal removal does not initiate cracking in charged steel.",
      b_gr_timing_after: "Timing (mild charging only): bake-out AFTER joint prep shortens the diffusion path only when mild charging and non-aggressive grinding are confirmed; default practice is BEFORE joint prep.",
      b_gr_a106_thin: "Equipment screening: seamless ASTM A-106 pipe < 12.7 mm (1/2 in.) rarely accumulates enough H2 to require bake-out unless severe local charging is confirmed.",
      b_gr_eq_crmo_reactor: "Cr-Mo Reactor (> 235 HB): bake-out mandatory; stay strictly < 370 °C.",
      b_gr_eq_wet_h2s_cs: "Wet H2S CS (> 200 HB): specify bake-out min temp and soak time in repair WPS (ASME PCC-2).",
      b_gr_eq_rich_amine: "Rich Amine Vessel: bake-out required before welding; PWHT 593 to 649 °C (API 945 Sec. 5.2.3.1) or >= 620 °C / 1 hr min (NACE SP0472-2020 Para. 2.3.5.1.2).",
      b_gr_eq_high_strength_sphere: "High-Strength Sphere (> 90 ksi): elevated HAC risk; enforce bake-out, preheat, and 24 hr to 72 hr delayed NDE.",
      b_gr_eq_sa516_plate_pipe: "Welded SA-516 Plate Piping: higher H2 risk than thin seamless pipe; include bake-out in repair WPS.",
      b_gr_wps: "WPS essential variable (ASME PCC-2): specify minimum bake-out temperature and soak time in the repair WPS.",
      b_gr_pwht_amine: "API 945 & NACE SP0472-2020 PWHT/hardness basis: API 945 specifies 232 to 316 °C for 2 to 4 hr (6.0 hr conservative per NACE SP0296 Para. 4.3) and 593 to 649 °C PWHT; NACE SP0472 specifies >= 620 °C PWHT for 1 hr min (Para. 2.3.5.1.2), <= 200 HBW weld (Para. 2.2.1), and <= 248 HV10 HAZ (Para. 2.3.5.3.5).",
      b_gr_pwht_gen: "NACE SP0472-2020 PWHT & hardness basis (when PWHT is required): >= 620 °C (1,150 °F) min 1 hr (Para. 2.3.5.1.2), <= 200 HBW weld deposit (Para. 2.2.1), and <= 248 HV10 HAZ (Para. 2.3.5.3.5).",
      b_gr_fick: "AWS D10.10-2021 Sec. 3 & Sec. 5.1 / NACE SP0296-2016 Para. 4.3: bake-out < 427 °C (800 °F); 7 quantitative parameters are rarely applied in practice and no standard Fickian formula replaces H2 measurement.",
      b_gr_blister: "Molecular H2 blister note (NACE SP0296-2016 Para. 4.3): molecular H2 inside existing blisters does not diffuse out below PWHT; run post-bakeout UT and WFMT/PT before welding.",
      b_note_sb_wider: "AWS D10.10-2021 Sec. 6.1.3 / Table 6.5: the bake-out Soak Band must be LARGER than preheat or PWHT so residual H2 does not diffuse back into the weld zone during welding.",
      b_note_api510_bands: "API 510 Sec. 8.5.2 / Sec. 8.6.2.2: bake-out >= 150 mm (6 in.) each side; preheat >= max(100 mm [4 in.], 4x depth) = {pre} each side.",
      b_note_tcs: "Thermocouples (WRC 452 Sec. 5.3 / NB-23 Para. 2.5.2.c): min {sb} TCs at SB edges (315 to 350 °C) + min {hb} TCs at HB edges (>= 150 °C), continuously recorded on charts.",
      b_note_grad: "Axial/radial temperature gradient (WRC 452 Sec. 5.2, AWS D10.10 Sec. 6.5): NOT required for bake-out (unlike PWHT).",
      b_note_gcb_r: "GCB thermal insulation R-value: 2 °F to 4 °F*ft^2*hr/BTU [0.35 °C to 0.70 °C*m^2/W].",
      b_note_nozzle: "Screen rigid nozzles or attachments within 2.5 x sqrt(Rt) = {b25} from the heated edge.",
      b_cy_over400: "CRITICAL: Target {t} reaches or exceeds 400 °C (752 °F): risk of thermal distortion, HTHA/temper embrittlement, and reverse hydrogen charging.",
      b_cy_overcap: "CRITICAL: Target {t} exceeds material cap ({cap}).",
      b_cy_belowmin: "CRITICAL: Target is below minimum 205 °C (400 °F) bake-out threshold.",
      b_cy_fast_heat: "Heating rate exceeds limit of {lim}.",
      b_cy_fast_cool: "Cooling rate exceeds limit of {lim}.",
      b_cy_clad_cte: "Clad CTE mismatch (Field Practice): 50 to 60 °C/hr (max 60 °C/hr [108 °F/hr]) heating & cooling protects the austenitic cladding to carbon steel interface.",
      b_cy_post_seq: "Post-bakeout / pre-weld sequence (API 510 Sec. 8.5.2.c / NACE SP0296 Para. 4.3): clean repair area, verify zero blister growth via UT/WFMT/PT, and maintain {pre} preheat into welding.",
      b_cy_delayed_nde: "Delayed final NDE (ASME PCC-2-2022 Art. 210-5.2): perform final NDE 24 hr to 72 hr after welding; for critical joints, run a >= 150 mm (6 in.) test bead, wait 6 hr min (24 hr preferred), and inspect via WFMT.",
      link_open_tool: "Open Calculator",
      link_github_repo: "GitHub Repository",
      link_read_li: "Read on LinkedIn",
      ser2_badge: "In preparation / Draft",
      ser2_t: "API 579-1 Level 3 FE-Based FAD (Method C)",
      ser2_b:
        "Elastic-plastic vs. elastic J-integral extraction, reference load scaling, crack-tip mesh design, and Sec. 9G.3.8 contour convergence checks for complex geometries.",
      ser3_badge: "In preparation / Draft",
      ser3_t: "Part 5 LTA, Part 4 General Metal Loss & Annex 9F",
      ser3_b:
        "Practical checks on Remaining Strength Factor (RSF), Folias factor M<sub>t</sub>, Master Curve lower-bound K<sub>Ic</sub>, and avoiding common spreadsheet sign/unit traps.",
      about_tag: "Credentials & Experience",
      about_title: "About & credentials",
      about_sub: "I have carried out more than 105 fitness-for-service assessments across multiple parts of API 579-1. My work spans Levels 1 to 3, from field inspection and damage characterization to elastic-plastic fracture analysis in Abaqus. I also prepare repair specifications and inspection plans for pressure equipment and storage tanks.",
      about_li: "Connect on LinkedIn",
      cred_510: "Pressure Vessel Inspector",
      cred_570: "Piping Inspector",
      cred_653: "Aboveground Storage Tank Inspector",
      cred_571: "Corrosion & Materials",
      cred_580: "Risk-Based Inspection",
      cred_cwi: "Certified Welding Inspector",
      cred_ndt: "UT · MT · PT · VT · RT",
      cred_ffs: "FFS assessments across multiple parts · Levels 1–3",
      footer_scope: "Asset Integrity & Fitness-for-Service (API 579-1 / API 653)",
      msg_copied: "Calculation summary copied to clipboard.",
      msg_copy_err: "Unable to copy automatically. Please use Print Report.",
      msg_missing_prefix: "Missing required input(s): ",
      msg_pos_err:
        "Thicknesses, rates, and dimensions cannot be negative. Age, Or, nominal thickness, shell thickness, diameter, liquid level, specific gravity, and t650 must be greater than zero when they are filled. For an annular plate with SG below 1.0, H must be greater than 1 ft (0.3048 m).",
      msg_mfl_missing: "MFL is checked, so the reporting threshold is required (4.4.5.1 Note 1).",
      msg_t650_warn:
        "Sec. 4.4.5.4 prints this term as 3 mm (0.118 in.), which is half of a 6 mm API 650 bottom excluding CA. A t650 below 6 mm is valid only when the API 650 required bottom thickness excluding CA truly is below 6 mm.",
      msg_nolimit: "No limit (zero corrosion rate)",
      msg_coated: "coated (StPr = 0)",
      note_nonwelded:
        "API 653 Sec. 4.4.5.6: coatings, caulking, epoxies, and bolting shall not be used to increase RTip or RTbc in the MRT calculation. Non-welded repairs do not add structural thickness (patch = 0).",
      note_911:
        "API 653 Sec. 9.11.1.2 a) / Sec. 9.11.1.2.2: Critical-zone welded patches are restricted (max 6 mm / 1/4 in. plate and weld-toe thickness rules).",
      ser4_badge: "Published on LinkedIn",
      ser4_t: "Evaluating Storage Tank Bottom Thickness Under API 653: Three Field Cases (Part 1)",
      ser4_b:
        "Walkthrough of the MRT equation, Table 4.4, the critical-zone term of 3 mm (0.118 in.), and annular Table 4.5 / API 650 Table 5.1a and 5.1b checks using anonymized field patterns.",
      ser5_badge: "Published on LinkedIn",
      ser5_t: "When Thickness Is Not Enough: How API 653 Annex B Settlement Rules Decide Tank Bottom Repairs (Part 2)",
      ser5_b:
        "Part 2 companion note on Annex B.3.3 bulge and depression units, edge settlement NDT triggers, and how settlement limits govern welded patch eligibility under Sec. 9.11.1.1 d).",
      verdict_pass: "PASS",
      verdict_fail: "FAIL",
      verdict_exceeds: "EXCEEDS CAP",
      verdict_uncovered: "NOT COVERED",
      verdict_input: "INPUT NEEDED",
      interval_exceeds: "EXCEEDS 6.4.2 maximum ({cap})",
      interval_warn: "WARNING: initial interval above 10 y needs Table 6.1 credits (6.4.2.1.1)",
      interval_within: "Within {cap} cap (6.4.2)",
      basis_cp: "effective CP, UPr = 0",
      basis_repaired: "repaired-area rate",
      basis_mfl: "MFL Note 1: lesser of MFL threshold or min unrepaired",
      basis_min: "minimum unrepaired thickness",
      gov_t44: "Table 4.4",
      gov_2018: "4.4.5.4 (2018: 1/2 original, 50% tmin shell, floor 2.5 mm or 0.10 in.)",
      gov_2023: "4.4.5.4 (2023: 1/2 API 650 thk, 50% tmin shell, floor 2.5 mm or 0.10 in.)",
      gov_t45: "4.4.6.2 Table 4.5 + CA",
      gov_t51: "4.4.6.3 API 650 Table 5.1 (input) + CA",
      note_avg:
        "Critical zone: averaging of bottom thickness is not permitted; isolated pitting evaluation is for the storage tank engineer (4.4.5.4)",
      note_iso: "Isolated pitting judged not to affect integrity: Table 4.4 used (4.4.5.4, 2023)",
      note_ann:
        "Annular plate: seismic evaluation is not covered (4.4.6.4); foundation settlement is not covered (Table 4.5 note and Annex B).",
      checklist_ui:
        "Not calculated here: settlement (Annex B), critical-zone patch limits (9.11.1.1 / 9.11.1.2), leak detection verification, CP survey.",
      lim_t44: "Table 4.4",
      lim_cz: "Sec. 4.4.5.4 Critical Zone",
      lim_t45: "Sec. 4.4.6.2 Table 4.5 + CA",
      lim_t51: "Sec. 4.4.6.3 API 650 Table 5.1a/5.1b + CA",
      ser_noz_badge: "Available Tool",
      ser_noz_t: "API 579-1 Nozzle L_msd & Annex 2C Area Replacement",
      ser_noz_b: "Near-nozzle L_msd & Figure 4.13 classifier (Para. 4.4.3.3), vessel nozzle Eqs. (2C.91)-(2C.138) + weld load paths + iterative MAWP (Para. 2C.3.4), and piping branch Para. 2C.5.7.",
      ser_pw_badge: "Available Tool",
      ser_pw_t: "Local PWHT & Thermal Gradient Screening (3-Tier Hierarchy)",
      ser_pw_b: "NACE SP0472 sour hardness & temp, API RP 945 amine window, 316L-clad Field Practice (50 to 60 C/hr CTE control alongside API RP 934-H-2022 Para. 8.2), AWS D10.10 bands, and NB-23 axial gradient.",
      ser_fad_badge: "Available Tool",
      ser_fad_t: "API 579-1 Part 9 Option A FAD & Quantitative MPT Envelope",
      ser_fad_b: "Option A curve (Eq. 9.22), Table 9.3 plasticity factor Phi, Annex 9F Eq. (9F.44) pressure-independent floor T_floor and T_MPT inversion, PWHT sensitivity, and Para. 9.5 K_IH screening.",
      ser_cl_badge: "Available Tool",
      ser_cl_t: "API 579-1 FAD-Coupled Critical Depth (a_crit) & Crack Life",
      ser_cl_b: "Upper-bound screening bisection for FAD-coupled critical depth a_crit on [0.05 mm, 0.8*t], Annex 9F Paris fatigue (Tables 9F.4M / 9F.6M), environmental da/dt, combined growth, and initial NDE validation monitoring (Para. 9.5.1.1(h), 9.5.1.2 STEP 6 & 9.7).",
      noz_tag: "API 579-1 (2021) Nozzle Integrity",
      noz_title: "Nozzle L_msd & Annex 2C Area Replacement Calculator",
      noz_sub: "Evaluates near-nozzle discontinuity spacing L_msd (Para. 5.4.2.2 Eq. 5.10), Figure 4.13 reinforcement box (Para. 4.4.3.3), vessel Eqs. (2C.91)-(2C.138) + iterative MAWP (Para. 2C.3.4), and piping branch Para. 2C.5.7.",
      noz_pre_1: "Remote Part 4 (d_weld >= L_msd)",
      noz_pre_2: "Inside Box + Padded Pass",
      noz_pre_3: "Padded Area Pass / Weld Fail",
      noz_pre_4: "Piping 60 deg Oblique Fail",
      nmod_prox: "1. Proximity & Fig. 4.13 Zone",
      nmod_vessel: "2. Vessel Nozzle (Para. 2C.3.4 + MAWP)",
      nmod_piping: "3. Piping Branch (Para. 2C.5.7)",
      noz_grp_units: "Unit System (SI / USC Parity)",
      noz_prox_hdr: "1. Near-Nozzle Proximity & Reinforcement Zone Gate",
      noz_vessel_hdr: "2. Vessel Nozzle Area Replacement, Weld Strength & MAWP",
      noz_piping_hdr: "3. Piping Branch Connection Area Replacement (ASME B31.3)",
      noz_lbl_d_shell: "Shell Inside Diameter D (Nomenclature 2C.8)",
      noz_lbl_t_nom: "Nominal / Measured Shell t_nom (Eq. 5.3)",
      noz_lbl_loss: "Uniform Metal Loss LOSS (Eq. 5.3)",
      noz_lbl_fca: "Future Corrosion Allowance FCA (Eq. 5.3)",
      noz_lbl_od: "Nozzle Outside Diameter d_o",
      noz_lbl_tn: "Corroded Nozzle Wall t_n",
      noz_lbl_te: "Reinforcing Pad Thickness t_e (0 if unpadded)",
      noz_lbl_dweld: "Flaw Edge Distance to Nearest Weld d_weld",
      noz_lbl_inbox: "Figure 4.13 L_v / L_no / L_ni Zone Box Check",
      noz_inbox_auto: "Auto geometric check from radial / vertical offsets",
      noz_inbox_true: "Inside Fig. 4.13 box -> Para. 4.4.3.3(a)(1) Annex 2C",
      noz_inbox_false: "Outside Fig. 4.13 box -> Para. 4.4.3.3(a)(2) CTP min[L, Lv]",
      noz_lbl_radial: "Optional Flaw Distance from Nozzle CL (Auto mode)",
      noz_lbl_vert: "Optional Vertical Offset Along Nozzle (Auto mode)",
      noz_lbl_surface: "Flaw Side (Outside vs. Inside Shell, Auto mode)",
      noz_surf_ext: "Outside Surface (compare to L_no)",
      noz_surf_int: "Inside Surface (compare to L_ni)",
      noz_lbl_vtype: "Nozzle Attachment Type (Fig. 2C.6 / Fig. 2C.7)",
      noz_type_setin: "Set-In Nozzle (inserted through wall, Fig. 2C.6)",
      noz_type_seton: "Set-On Nozzle (abuts vessel wall, Fig. 2C.7)",
      noz_lbl_stype: "Shell Geometry Type (Para. 2C.3.3)",
      noz_stype_cyl: "Cylindrical Shell (Opening Limit 2C.3.4.2(a)(2))",
      noz_stype_sph: "Spherical Shell / Formed Head (No size limit)",
      noz_lbl_dc: "Corroded Circular Opening / Chord d_c (2C.8)",
      noz_lbl_t: "Corroded Shell Thickness t (LOSS & FCA adjusted)",
      noz_lbl_tr: "Required Shell Thickness t_r (computed with E = 1.0)",
      noz_lbl_trn: "Required Seamless Nozzle Thickness t_rn",
      noz_lbl_h: "Inward Nozzle Projection h (Fig. 2C.5)",
      noz_lbl_ti: "Corroded Internal Projection Thickness t_i (Eq. 2C.94, opt.)",
      noz_lbl_dp: "Reinforcing Pad OD D_p",
      noz_lbl_wn: "Nozzle-to-Pad / Vessel Outer Fillet Leg w_n",
      noz_lbl_wp: "Pad-to-Shell Outer Fillet Leg w_p",
      noz_lbl_wh: "Inside Surface Nozzle-to-Vessel Weld Leg w_h",
      noz_lbl_wng: "Nozzle-to-Shell Groove Depth w_ng (opt., Auto full pen)",
      noz_lbl_wpg: "Nozzle-to-Pad Groove Depth w_pg (opt., Auto t_e)",
      noz_lbl_sv: "Shell Allowable Stress S_v",
      noz_lbl_sn: "Nozzle Allowable Stress S_n",
      noz_lbl_sp: "Pad Allowable Stress S_p (S_r in 2C.8)",
      noz_lbl_swp: "Shell-to-Pad Fillet Weld Stress S_wp (opt.)",
      noz_lbl_swn: "Nozzle-to-Pad/Shell Weld Stress S_wn (opt.)",
      noz_lbl_swng: "Nozzle-to-Shell Groove Weld Stress S_wng (opt.)",
      noz_lbl_swpg: "Nozzle-to-Pad Groove Weld Stress S_wpg (opt.)",
      noz_lbl_swh: "Inside Nozzle-to-Shell Weld Stress S_wh (opt.)",
      noz_lbl_f: "Plane Correction Factor F (1.0 radial)",
      noz_lbl_e1: "Weld Joint Factor E_1 (1.0 solid plate / Cat B)",
      noz_lbl_jr: "Reinforcement Factor J_r (1.0 int, 0.5 ext)",
      noz_lbl_checkweld: "Include Weld Load-Path Check in MAWP (Para. 2C.3.4.3)?",
      noz_yes: "Yes (Mandatory if padded or welds corroded)",
      noz_no: "No (Unpadded integral uncorroded exemption UW-15(b)(1))",
      noz_lbl_b_d1: "Effective Removed Length d_1",
      noz_lbl_b_thc: "Corroded Header Thickness T_h",
      noz_lbl_b_thr: "Required Header Thickness t_h",
      noz_lbl_b_tbc: "Corroded Branch Thickness T_b",
      noz_lbl_b_tbr: "Required Branch Thickness t_b",
      noz_lbl_b_db: "Branch Outside Diameter D_b",
      noz_lbl_b_tr: "Reinforcing Pad Thickness T_r (0 if unpadded)",
      noz_lbl_b_dp: "Pad Outside Diameter D_p",
      noz_lbl_b_wn: "Branch Attachment Weld Leg w_n",
      noz_lbl_b_wp: "Pad Attachment Weld Leg w_p",
      noz_lbl_b_beta: "Branch Intersection Angle beta (deg, 45 to 90)",
      noz_lbl_b_s: "Run / Branch Pipe Allowable Stress S",
      noz_lbl_b_sw: "Weld Metal Allowable Stress S_w",
      noz_lbl_b_sr: "Reinforcing Pad Allowable Stress S_r",
      noz_svg_prox_cap: "Schematic of L_msd (Eq. 5.10) vs. Figure 4.13 L_v / L_no / L_ni geometric box.",
      noz_svg_vessel_cap: "Schematic of Annex 2C reinforcement areas A1-A5 and weld load paths 1-1, 2-2, 3-3.",
      noz_svg_piping_cap: "Schematic of Para. 2C.5.7 (Figure 2C.9) piping branch reinforcement zone.",
      noz_notes_hdr: "Code Basis & Annex 2C Engineering Notes",
      noz_disclaimer: "Educational and engineering screening tool only per API 579-1/ASME FFS-1 (2021). Verify final acceptance with the responsible FFS engineer.",
      noz_err_inputs: "Please complete all required positive geometry and stress inputs.",
      noz_kpi_lmsd: "Discontinuity Distance L_msd",
      noz_kpi_lv: "Shell Box Half-Span L_v",
      noz_kpi_lnolni: "Vertical Limits L_no / L_ni",
      noz_kpi_dweld: "Flaw-to-Weld Distance d_weld",
      noz_det_path: "Governing Decision Path",
      noz_det_id_tn: "Nozzle ID d_i / Wall t_n",
      noz_det_clauses: "Governing Code Clauses",
      noz_det_action: "Recommended FFS Action",
      noz_kpi_areq: "Required Area J_r * A_r",
      noz_kpi_aavail: "Available Area A_avail",
      noz_kpi_weld: "Governing Weld Capacity W^c",
      noz_kpi_mawp: "Iterative Nozzle MAWP (2C.3.4.3(d))",
      noz_det_area_split: "Area Breakdown",
      noz_det_weld_paths: "Weld Strength Paths (1-1, 2-2, 3-3)",
      noz_det_mawp_cmp: "Governing vs. Area-Only MAWP",
      noz_det_open_lim: "Cylindrical / Head Opening Limit",
      noz_kpi_ar_pipe: "Required Area A_r (Eq. 2C.159)",
      noz_kpi_aavail_pipe: "Available Area A2 + A3 + A4",
      noz_kpi_a4_pipe: "Welds + Pad Area A4",
      noz_kpi_d2l4: "Zone Width d_2 / Height L_4",
      noz_det_pad_status: "Pad Reinforcement Status",
      pw_tag: "3-Tier PWHT Hierarchy + Clad Field Practice",
      pw_title: "Local PWHT & Thermal Gradient Calculator",
      pw_sub: "Service-driven vs. code-minimum PWHT per NACE SP0472, API RP 945, API RP 934-H-2022 Para. 8.2, AWS D10.10-2021, WRC 452, NBIC Part 3 (NB-23 Sec. 2.5.2.c.4), and ASME VIII Div. 1 Table UCS-56-1.",
      pw_pre_1: "Wet H2S Sour (Pass)",
      pw_pre_2: "316L-Clad Amine (55 C/hr)",
      pw_pre_3: "Amine < 593 C (Fail)",
      pw_pre_4: "Gradient < 0.5 SB (Fail)",
      pwmod_params: "1. Service Temp, Hold & QA Gates",
      pwmod_bands: "2. AWS D10.10 Bands & Axial Gradient",
      pwmod_cycle: "3. Heating/Cooling Rates & Cutoff",
      pw_btn_sync: "Sync Thickness, Service, Temp & Hold to Sub-Tabs 2 & 3",
      pw_grp_units: "Unit System & 3-Tier Synchronization",
      pw_params_hdr: "1. Service-Driven vs. Code-Minimum PWHT Parameters",
      pw_bands_hdr: "2. AWS D10.10 / WRC 452 / NB-23 Bands & Gradient Control",
      pw_cycle_hdr: "3. UCS-56(d) / Field Practice Rates & Cool-Down Cutoff",
      pw_lbl_wall: "Nominal / Governing Wall Thickness t",
      pw_lbl_srv: "Service & Material Specification",
      pw_srv_h2s: "Wet H2S / Sour Service (NACE SP0472-2020 >= 620 C)",
      pw_srv_amine: "Amine Service (API RP 945-2022: 593 to 649 C)",
      pw_srv_cs: "General Carbon Steel P-No. 1 (ASME VIII-1 UCS-56-1)",
      pw_srv_clad: "Internally 316L-Clad CS (620 to 640 C + Clad QA)",
      pw_lbl_soak: "Specified Soak Temperature",
      pw_lbl_hold: "Specified Soak Hold Time (hr)",
      pw_lbl_hbw: "Weld Deposit Hardness (HBW, max 200 sour)",
      pw_lbl_hv10: "HAZ Hardness (HV10, max 248 sour)",
      pw_lbl_fn: "316L Ferrite Number FN (3 to 10 required)",
      pw_lbl_pmi: "100% PMI Verified Pre-PWHT?",
      pw_lbl_cu: "Copper Sulfate Free-Iron Test Passed?",
      pw_lbl_pick: "Post-PWHT Pickling & Passivation Planned (ASTM A380)?",
      pw_yes: "Yes (Verified / Planned)",
      pw_no: "No (Hold Point Fail / Caution)",
      pw_lbl_r: "Cylinder / Pipe Inside Radius R",
      pw_lbl_w: "Weld Width W",
      pw_lbl_hi: "AWS D10.10 Gradient Factor Hi",
      pw_hi_5: "Hi = 5 (Conservative through-thickness envelope)",
      pw_hi_3: "Hi = 3 (Minimum AWS D10.10 factor)",
      pw_lbl_hbedge: "Measured / Target HB Edge Temperature (>= 0.5 x SB Edge)",
      pw_lbl_zone: "Heating Zone Configuration",
      pw_zone_circ: "Full 360 deg Circumferential Band",
      pw_zone_patch: "Local Patch / Nozzle Window (4 SB + 2 HB TCs min)",
      pw_lbl_hrate: "Heating Rate Above 425 C (Clad Field Practice 50 to 60 C/hr)",
      pw_lbl_crate: "Cooling Rate Above 425 C / to 150 C",
      pw_lbl_amb: "Ambient Starting Temperature",
      pw_lbl_idod: "ID / OD Thermal Differential (<= 10 C / 18 F)",
      pw_lbl_zvar: "Soak Band Zone-to-Zone Variation (< 15 C / 27 F)",
      pw_svg_band_cap: "AWS D10.10-2021 / WRC 452 / NB-23 Sec. 2.5.2.c.4 band widths, 649 C insulation switch, and TC layout.",
      pw_svg_cycle_cap: "Controlled thermal cycle above 425 C (UCS-56(d)) down to 150 C field cutoff and 24-72 hr delayed NDE.",
      pw_notes_hdr: "3-Tier Code Basis, Gradient Checks & Field Execution",
      pw_disclaimer: "Educational and engineering screening tool only. Does not replace a qualified welding engineer, authorized API 510/570 inspector, or approved PWHT procedure.",
      pw_err_inputs: "Please enter valid positive thickness, radius, soak temperature, and ramp rates.",
      pw_msg_synced: "Thickness, service, soak temp, and hold synced to Sub-Tabs 2 & 3.",
      pw_kpi_soak: "Specified Soak Temp",
      pw_kpi_hold: "Required Min Hold Time",
      pw_kpi_ucs56: "ASME UCS-56-1 Reference",
      pw_kpi_hard: "Governing Hardness Cap",
      pw_det_tier1: "Tier 1 (Service Standards)",
      pw_det_tier2: "Tier 2 (Bands & TCs)",
      pw_det_tier3: "Tier 3 (Code & Repair)",
      pw_det_clad: "316L-Clad Protection & QA",
      pw_kpi_sb: "Soak Band (SB)",
      pw_kpi_hb: "Heated Band (HB)",
      pw_kpi_gcb: "Gradient Control Band (GCB)",
      pw_kpi_hbedge: "Min HB Edge (>= 0.5 x SB)",
      pw_det_tcs: "Minimum Thermocouples",
      pw_det_rval: "GCB Insulation Spec (Sec. 9.2)",
      pw_det_atten: "Axial Attenuation Lengths",
      pw_kpi_ucs_cap: "ASME VIII-1 UCS-56(d) Max Rate",
      pw_kpi_fld_lim: "Recommended Field Ramp Limit",
      pw_kpi_cool425: "Controlled Cool to 425 C (800 F)",
      pw_kpi_totcyc: "Total Cycle to 150 C (300 F)",
      pw_det_rate_basis: "Governing Rate Basis",
      pw_det_ctrl_lim: "Through-Wall & Uniformity Limits",
      ser_lmsd_badge: "Available Tool",
      ser_lmsd_t: "API 579-1 General L_msd & Nozzle Figure 4.13 Flowchart",
      ser_lmsd_b: "General discontinuity spacing L_msd = 1.8 sqrt(D_eff tc) across cylinders, cones (D/cos(alpha)), spheres, formed heads, and piping for all 7 discontinuity types, plus the dedicated 2-gate Nozzle Fig. 4.13 decision flowchart.",
      lm_tag: "API 579-1 (2021) Discontinuity Spacing Screening",
      lm_title: "General L_msd Calculator & Nozzle Fig. 4.13 Flowchart",
      lm_sub: "Evaluates Eq. (5.3) tc and Eq. (5.10) L_msd = 1.8 sqrt(D_eff tc) across all vessel & piping geometries (cylinders, cones with D/cos(alpha), spheres, formed heads, piping) and all major structural discontinuities, plus the dedicated 2-Gate Nozzle Fig. 4.13 decision flowchart.",
      lm_pre_gen_cyl: "Cylinder vs. Seam (Remote)",
      lm_pre_gen_cone: "Conical Shell (Near Junction)",
      lm_pre_gen_noz: "Nozzle Near (< L_msd)",
      lm_pre_b: "Mode B: Inside Box (Annex 2C)",
      lm_pre_c: "Mode B: Clamped CTP min[L, Lv]",
      lm_mod_general: "1. General L_msd Calculator (All Components)",
      lm_mod_nozzle: "2. Nozzle L_msd & Fig. 4.13 Flowchart",
      lm_grp_units: "Unit System & Code Basis",
      lm_gen_grp: "Component Geometry & Major Discontinuity",
      lm_gen_lbl_comp: "Component Geometry",
      lm_comp_cyl: "Cylindrical Shell (D_eff = D)",
      lm_comp_cone: "Conical Shell (D_eff = D / cos(alpha))",
      lm_comp_sph: "Spherical Shell / Hemispherical Head (D_eff = D = 2R)",
      lm_comp_head: "Ellipsoidal / Torispherical Head (D or 2L_crown / Kc*Dc)",
      lm_comp_pipe: "Piping (Elbow, Tee, Reducer, Flange)",
      lm_gen_lbl_disc: "Major Structural Discontinuity Type",
      lm_disc_head: "Head-to-Shell Seam",
      lm_disc_cone: "Cone-to-Cylinder Junction",
      lm_disc_ring: "Stiffening Ring",
      lm_disc_sup: "Saddle / Skirt / Leg Support",
      lm_disc_flg: "Flange / Tubesheet",
      lm_disc_pipe: "Pipe Elbow / Tee / Reducer",
      lm_disc_noz: "Nozzle / Opening",
      lm_gen_lbl_d: "Corroded Inside Diameter D",
      lm_gen_lbl_alpha: "Cone Half-Apex Angle alpha (deg, < 90)",
      lm_gen_lbl_tnom: "Nominal / Measured Thickness t_nom",
      lm_gen_lbl_loss: "Uniform Metal Loss LOSS",
      lm_gen_lbl_fca: "Future Corrosion Allowance FCA",
      lm_gen_lbl_s: "Measured Flaw Edge Distance s to Discontinuity",
      lm_gen_hint_cyl: "D_eff = D (inside shell diameter corrected for LOSS and FCA per Part 5 Nomenclature).",
      lm_gen_hint_cone: "D_eff = D / cos(alpha) where D is corroded cone inside diameter at discontinuity and alpha is half-apex angle (Annex 2C Para. 2C.3.3.5).",
      lm_gen_hint_sph: "D_eff = D (= 2 * R), corroded inside spherical diameter (Part 5 Nomenclature D).",
      lm_gen_hint_head: "Enter straight-flange/seam corroded ID D, or center-section equivalent diameter (2*L_crown for torispherical; K_c*D_c for elliptical per Part 5 Nomenclature D). Knuckle flaws outside 0.8D require Annex 2C or Level 3 (Para. 5.3.2(d)).",
      lm_gen_hint_pipe: "D_eff = D (corroded inside pipe diameter). Elbow, tee, and bend flaws may require piping flexibility/Level 3 review (Para. 5.4.2.3(b)).",
      lm_btn_switch_b: "Open Mode B: Nozzle Fig. 4.13 Flowchart ->",
      lm_gen_badge_remote: "REMOTE: s >= L_msd (PART 4 / 5)",
      lm_gen_badge_within: "WITHIN DISCONTINUITY ZONE (s < L_msd)",
      lm_gen_err_inputs: "Please enter valid positive diameter/thickness, valid cone angle (< 90 deg), and non-negative loss/FCA/distance.",
      lm_gen_kpi_ratio: "Spacing Ratio (s / L_msd)",
      lm_gen_kpi_deff: "Effective Diameter D_eff",
      lm_gen_kpi_tc: "Corroded Thickness t_c",
      lm_gen_det_check: "Discontinuity Spacing Check",
      lm_gen_det_geom: "Component & Discontinuity",
      lm_gen_det_dbasis: "D_eff Basis (API 579-1)",
      lm_gen_svg_cap: "Live discontinuity spacing schematic showing L_msd = 1.8 sqrt(D_eff tc) boundary vs. measured flaw edge distance s.",
      lm_gen_notes_hdr: "API 579-1 Screening Action & Geometry Basis",
      lm_grp_inputs: "Nozzle & Discontinuity Spacing Geometry",
      lm_lbl_d_shell: "Shell Inside Diameter D",
      lm_lbl_t_nom: "Nominal / Measured Shell t_nom (Eq. 5.3)",
      lm_lbl_loss: "Uniform Metal Loss LOSS (Eq. 5.3)",
      lm_lbl_fca: "Future Corrosion Allowance FCA (Eq. 5.3)",
      lm_lbl_od: "Nozzle Outside Diameter d_o",
      lm_lbl_tn: "Corroded Nozzle Wall t_n",
      lm_lbl_te: "Reinforcing Pad Thickness t_e (0 if unpadded)",
      lm_lbl_s: "Flaw Distance to Nearest Nozzle Weld s",
      lm_lbl_mode: "Gate 2 Figure 4.13 Zone Evaluation Mode",
      lm_mode_auto: "Auto geometric check (s or radial/vertical offsets)",
      lm_mode_in: "Manual: Inside Figure 4.13 Box -> Para. 4.4.3.3(a)(1)",
      lm_mode_out: "Manual: Outside Figure 4.13 Box -> Para. 4.4.3.3(a)(2)",
      lm_lbl_lpart4: "Part 4 Flaw Averaging Length L (for Outcome C min[L, Lv])",
      lm_lbl_radial: "Optional Radial Distance from Nozzle CL (Auto mode)",
      lm_lbl_vert: "Optional Vertical Offset Along Nozzle (Auto mode)",
      lm_lbl_surface: "Flaw Surface Side (Auto mode vertical limit)",
      lm_surf_ext: "Outside Surface (compare to L_no)",
      lm_surf_int: "Inside Surface (compare to L_ni)",
      lm_btn_jump_noz: "Open Annex 2C Calculator (#nozzle) ->",
      lm_badge_a: "OUTCOME A: REMOTE PART 4",
      lm_badge_b: "OUTCOME B: ANNEX 2C REQUIRED",
      lm_badge_c: "OUTCOME C: CLAMPED CTP min[L, Lv]",
      lm_err_inputs: "Please enter valid positive shell/nozzle geometry and non-negative distances.",
      lm_kpi_lmsd: "Discontinuity Spacing L_msd",
      lm_kpi_lv: "Fig. 4.13 Horizontal Lv",
      lm_kpi_lnolni: "Vertical Limits Lno / Lni",
      lm_kpi_lavg: "Clamped CTP L_avg = min[L, Lv]",
      lm_det_gate1: "Gate 1 (Para. 5.4.2.2 Eq. 5.10)",
      lm_det_gate2: "Gate 2 (Figure 4.13 Box)",
      lm_det_nozzle: "Nozzle ID d_i & Shell Box Extension",
      lm_det_clauses: "Governing API 579-1 Clauses",
      lm_det_vavg: "Fig. 4.13 Clamped Verticals (Lvno / Lvni)",
      lm_svg_cap: "Live 2-gate API 579-1 decision flowchart highlighting the active assessment route.",
      lm_notes_hdr: "Decision Action, CTP Placement & Repad Rule",
      lm_disclaimer: "Educational and engineering screening tool per API 579-1/ASME FFS-1 (2021). Verify final Level 1-3 acceptance with the responsible FFS engineer.",
      fad_tag: "Interactive Fracture Mechanics Screening",
      fad_title: "API 579-1 Part 9 Option A FAD & Quantitative MPT Envelope",
      fad_sub: "Evaluates Part 9 Level 2 Option A FAD (Eq. 9.22), Table 9.3 plasticity interaction Phi (residual stress in K_r only), Annex 9F Eq. (9F.44) pressure-independent floor T_floor and T_MPT, PWHT sensitivity, and Para. 9.5 K_IH screening.",
      fad_preset_1: "Thick-Wall Synthesis Reactor - Cold Start-Up Trap",
      fad_preset_2: "Thick-Wall Reactor - Warm Operation",
      fad_preset_3: "Sour Pressure Vessel - PWHT Verified",
      fad_grp_basis: "1. Units, Stress State & Cut-Off",
      fad_lbl_state: "Constraint / Plasticity Model",
      fad_opt_strain: "Plane Strain (Eq. 9.13: 6 pi)",
      fad_opt_stress: "Plane Stress (Eq. 9.14: 2 pi)",
      fad_lbl_lrmax: "L_r,max Cut-Off Basis",
      fad_lrm_flow: "Flow Stress (YS + UTS) / (2 YS)",
      fad_lrm_cmn: "C-Mn Steels (1.25)",
      fad_lrm_a508: "ASTM A508 (1.15)",
      fad_lrm_yp: "Yield Plateau / Unknown (1.00)",
      fad_lrm_aust: "Austenitic Stainless (1.80)",
      fad_grp_loads: "2. Flaw Depth, Loads & Strength",
      fad_lbl_a: "Flaw Depth a",
      fad_lbl_sref: "Primary Reference Stress sigma_ref",
      fad_lbl_kip: "Primary SIF K_I^P",
      fad_lbl_kisr: "Residual / Secondary SIF K_I^SR",
      fad_lbl_ys: "Yield Strength sigma_ys",
      fad_lbl_uts: "Tensile Strength sigma_uts",
      fad_grp_mpt: "3. Annex 9F Toughness, MPT & PWHT / K_IH",
      fad_lbl_tmode: "Toughness Input Mode",
      fad_tm_curve: "Annex 9F Eq. (9F.44) Lower-Bound Curve",
      fad_tm_direct: "Direct K_mat Value",
      fad_lbl_kmat: "Material Toughness K_mat",
      fad_lbl_tcold: "Start-Up / Operating Temp T_cold",
      fad_lbl_tref: "Reference Temp T_ref (RT_NDT)",
      fad_lbl_kcap: "Upper-Shelf Cap K_cap (9F.4.2.1(e))",
      fad_lbl_pwht: "PWHT Residual Factor (e.g. 0.20 or 0.30)",
      fad_lbl_kih: "Optional K_IH Threshold (Para. 9.5)",
      fad_badge_pass: "PASS (INSIDE FAD)",
      fad_badge_fail: "FAIL (OUTSIDE FAD)",
      fad_trap_msg: "ZERO-PRESSURE TRAP: Phi_0 * K_I^SR alone exceeds K_mat at T_cold. Even depressurizing to 0 cannot pass FAD; raise metal temperature above T_floor or apply verified PWHT.",
      fad_kpi_point: "FAD Point (L_r^P, K_r)",
      fad_kpi_margin: "Fracture Margin (K_r,curve - K_r)",
      fad_kpi_tfloor: "Zero-Pressure Floor (T_floor)",
      fad_kpi_tmpt: "Required MPT (T_MPT)",
      fad_t_low_shelf: "Lower Shelf Always Met (<= 36.5 MPa*sqrt(m))",
      fad_t_above_cap: "Unreachable (> K_cap)",
      fad_t_collapse: "Plastic Collapse (L_r > L_r,max)",
      fad_det_kmat: "Toughness K_mat vs. Required K_mat,req",
      fad_det_phi: "Table 9.3 Plasticity Interaction",
      fad_det_pwht: "PWHT Sensitivity (K_I^SR Reduction)",
      fad_det_pwht_floor: "PWHT T_floor & Required MPT",
      fad_det_kih: "Para. 9.5 Environmental Screen (K_IH)",
      fad_kih_none: "Not Evaluated (Optional K_IH blank)",
      fad_err_inputs: "Please enter valid positive flaw depth, strengths, toughness cap, and non-negative loads.",
      fad_svg_cap: "Live Option A FAD curve with L_r,max cut-off, As-Welded point, PWHT sensitivity point, and P=0 residual floor.",
      fad_notes_hdr: "Part 9 FAD & Quantitative MPT Envelope Notes",
      fad_disclaimer: "Educational and engineering screening tool per API 579-1/ASME FFS-1 (2021) Part 9 & Annex 9F. Verify final flaw acceptance and MPT procedures with a qualified FFS engineer.",
      cl_tag: "Interactive Crack Growth & Interval Screening",
      cl_title: "API 579-1 FAD-Coupled Critical Depth (a_crit) & Crack Remaining Life",
      cl_sub: "Solves upper-bound screening FAD-coupled critical flaw depth a_crit on [0.05 mm, 0.8*t] and integrates crack growth with initial NDE validation monitoring (Para. 9.5.1.1(h), 9.5.1.2 STEP 6 & 9.7) using Annex 9F Paris fatigue (Tables 9F.4M/9F.6M), environmental da/dt, or combined growth.",
      cl_preset_1: "Thick-Wall Reactor - Warm Operation",
      cl_preset_2: "Heavy-Wall Regenerator - Cyclic Fatigue",
      cl_preset_3: "Cold As-Welded Trap - Zero Interval",
      cl_grp_geom: "1. Geometry, Reference Loads & Toughness",
      cl_lbl_a0: "Initial Flaw Depth a_0",
      cl_lbl_t: "Wall Thickness t",
      cl_lbl_kip0: "Ref Primary SIF K_I^P(a_0)",
      cl_lbl_kisr0: "Ref Residual SIF K_I^SR(a_0)",
      cl_lbl_sref0: "Ref Primary Stress sigma_ref(a_0)",
      cl_lbl_kmat: "Material Toughness K_mat",
      cl_lbl_ys: "Yield Strength sigma_ys",
      cl_lbl_uts: "Tensile Strength sigma_uts",
      cl_grp_scale: "2. Depth Scaling & FAD Cut-Off",
      cl_lbl_scaling: "K_I(a) Depth Scaling Model",
      cl_sc_sqrt: "LEFM sqrt(a) (beta = 0.50)",
      cl_sc_pow: "Custom FE Power-Law (a/a_0)^beta",
      cl_lbl_beta: "Power-Law Exponent beta",
      cl_lbl_srscale: "sigma_ref(a) Scaling",
      cl_sr_lig: "Net Ligament (t - a_0)/(t - a)",
      cl_sr_const: "Constant sigma_ref",
      cl_grp_growth: "3. Growth Law & Inspection Interval",
      cl_lbl_gmode: "Subcritical Crack Growth Mode",
      cl_gm_fat: "Fatigue (Annex 9F Paris Law)",
      cl_gm_env: "Environmental / Time-Dependent (da/dt)",
      cl_gm_cmb: "Combined (Fatigue + da/dt)",
      cl_lbl_sf: "Analytical Margin Factor (Para. 9.5.1.2 STEP 6)",
      cl_lbl_ppreset: "Annex 9F Fatigue Crack Growth Preset",
      cl_pp_barsom: "Table 9F.4M: Barsom Ferritic-Pearlite Air (C=6.89e-9, m=3)",
      cl_pp_bsair: "Table 9F.6M: BS 7910 Air <= 100 C (C=1.65e-8, m=3)",
      cl_pp_marinecp: "Table 9F.6M: BS 7910 Marine w/ CP (C=7.27e-8, m=3)",
      cl_pp_marinenocp: "Table 9F.6M: BS 7910 Marine w/o CP (C=7.27e-8, m=3, th=0)",
      cl_pp_custom: "Custom Paris Parameters (C, m, Delta_K_th)",
      cl_lbl_r: "Load Ratio R (0 <= R < 1)",
      cl_lbl_dk0: "Cyclic Range Delta_K(a_0)",
      cl_lbl_cyc: "Cycles per Year",
      cl_lbl_ccust: "Paris Constant C",
      cl_lbl_mcust: "Paris Exponent m",
      cl_lbl_dkth: "Threshold Delta_K_th",
      cl_lbl_ignth: "Ignore Delta_K_th (conservative for welded joints w/ tensile residual stress, 9F.5.2.1(a))",
      cl_lbl_dadt: "Environmental / Time-Dependent Rate da/dt",
      cl_yr: "yr",
      cl_mo: "mo",
      cl_badge_finite: "FINITE LIFE",
      cl_badge_zero: "ZERO INTERVAL (FAIL)",
      cl_badge_arrest: "SUB-THRESHOLD ARREST",
      cl_sub_th: "Sub-Threshold Arrest",
      cl_kpi_acrit: "FAD Critical Depth (a_crit)",
      cl_kpi_growth: "Allowable Growth (a_crit - a_0)",
      cl_kpi_life: "Remaining Life (T_life)",
      cl_kpi_interval: "Initial NDE Validation Interval",
      cl_det_fad0: "Initial Flaw FAD Point (a_0)",
      cl_det_fadcrit: "Critical Depth FAD Point (a_crit)",
      cl_det_paris: "Paris Parameters & Threshold",
      cl_err_inputs: "Please enter valid positive depth a_0 < t, strengths, toughness, and growth parameters.",
      cl_svg_cap: "Live crack depth a(t) vs. operating time marking a_0, initial NDE validation policy cap (6 mo / 12 mo), and upper-bound screening depth a_crit.",
      cl_notes_hdr: "FAD Coupling, Growth Integration & Interval Notes",
      cl_disclaimer: "Educational and engineering screening tool per API 579-1/ASME FFS-1 (2021) Part 9 & Annex 9F. Subcritical crack growth monitoring and final intervals must be approved by a qualified FFS engineer.",
      nav_headerinsert: "Header Insert",
      pill_header: "Header Insert",
      suite_d5_t: "ASME Section I Headers",
      suite_d5_c: "PG-27.2.2 · PG-52.2.1 · Table PW-11",
      cat_boilers: "Boilers and Piping",
      hero_cta_headerinsert: "Open Header Insert Calculator",
      tool_tab_hi_t: "9. ASME Section I Header Window Insert",
      tool_tab_hi_s: "PG-27.2.2 · PG-52.2.1 · Table PW-11 · PW-51 / PW-52",
      ser_hi_badge: "Available Tool",
      ser_hi_t: "ASME Section I Header Window Insert",
      ser_hi_b: "Screening for a header window insert: PG-27.2.2 required thickness, PG-52.2.1 ligament efficiency, a field-practice opening widened by twice the corrosion allowance, and Table PW-11 on the pipes, tubes, and headers row. Solid insert E = 1.0 is the seamless case in PG-27.4.1. Invented example only.",
      hi_tag: "Interactive Screening Tool",
      hi_title: "ASME Section I Header Window Insert",
      hi_sub: "Compares a pierced pipe, a solid pipe, and a solid plate on PG-27.2.2. Solid cases use E = 1.0 for a seamless cylinder with no ligaments (PG-27.4.1). Pierced efficiency is PG-52.2.1 only. The 2 x corrosion allowance opening is field practice. Table PW-11 screens the pipes, tubes, and headers row. Invented inputs only.",
      hi_preset_1: "Invented NPS 8 example",
      hi_grp_design: "1. Pipe, Plate, and Design",
      hi_grp_lig: "2. Ligament and Opening",
      hi_grp_pw: "3. Table PW-11 Butt Weld (Pipes, Tubes, and Headers)",
      hi_lbl_nps: "NPS (for Table PW-11 and outside diameter)",
      hi_lbl_od: "Outside diameter",
      hi_lbl_p: "Design pressure",
      hi_lbl_spipe: "Pipe allowable stress",
      hi_lbl_splate: "Plate allowable stress",
      hi_lbl_y: "Temperature coefficient y",
      hi_lbl_tpipe: "Pipe nominal thickness",
      hi_lbl_utfrac: "Pipe mill undertolerance fraction",
      hi_lbl_tplate: "Plate nominal thickness",
      hi_lbl_utabs: "Plate mill undertolerance",
      hi_lbl_c: "Corrosion allowance",
      hi_lbl_hole: "Hole diameter",
      hi_lbl_pitch: "Longitudinal pitch",
      hi_lbl_opening: "Opening used for the pierced pipe",
      hi_opt_field: "Field practice: hole plus 2 x CA",
      hi_opt_code: "PG-52.2.1: hole diameter only",
      hi_lbl_joint: "Butt weld orientation",
      hi_opt_circ: "Circumferential",
      hi_opt_long: "Longitudinal",
      hi_lbl_furnace: "Furnace radiant heat",
      hi_lbl_contents: "Contents when the weld is not furnace-exposed",
      hi_opt_sow: "Steam or water or both",
      hi_opt_water: "Water (also used when the part contains water)",
      hi_opt_steam: "Steam only",
      hi_hint_field: "PG-52.2.1 does not add corrosion to the hole. Widening the opening by twice the corrosion allowance is field practice.",
      hi_hint_stress: "Allowable stresses are selected inputs. They are not a Section II, Part D lookup.",
      hi_hint_y: "y = 0.4 only inside the matching PG-27.4.6 cell. Design temperature is not an input on this screen.",
      hi_hint_ut: "12.5 percent and 0.3 mm are example undertolerances. PG-27.4.7 uses the pipe specification tolerance and does not print 12.5 percent.",
      hi_hint_e: "Solid pipe and solid plate use E = 1.0 for a seamless cylinder with no openings spaced to form ligaments (PG-27.4.1). A longitudinal seam weld uses w, the PG-26 weld joint strength reduction factor, where Table PG-26 applies. This screen leaves w out.",
      hi_hint_diag: "This screen evaluates PG-52.2.1 only (equal pitch on every row). Diagonal ligaments are PG-52.4. PG-52.5 takes the lesser efficiency when a diagonal or circumferential ligament governs. Unequal pitch on one row is PG-52.2.2 and is not computed here.",
      hi_hint_pwrow: "Table PW-11 here is the pipes, tubes, and headers row, separate from the drums and shells row. PW-11.3 uses the thicker of the two abutting edges after edge preparation, and the larger outside diameter.",
      hi_kpi_e: "Ligament efficiency E (PG-52.2.1)",
      hi_kpi_treq: "Required thickness t_req",
      hi_kpi_tavail: "Available thickness t_avail",
      hi_kpi_rp: "Pierced pipe t_avail / t_req",
      hi_kpi_rs: "Solid pipe t_avail / t_req (E = 1.0 seamless)",
      hi_kpi_rpl: "Solid plate t_avail / t_req (E = 1.0 seamless)",
      hi_kpi_pw: "Table PW-11, pipes, tubes, and headers",
      hi_sub_field: "Field opening",
      hi_sub_code: "PG-52.2.1 opening",
      hi_sub_pass: "Ratio at least 1",
      hi_sub_fail: "Ratio under 1",
      hi_sub_treq: "Pierced pipe, PG-27.2.2",
      hi_sub_tavail: "Nominal pipe thickness after mill undertolerance",
      hi_pw_yes: "Required",
      hi_pw_no: "Not required by this row",
      hi_badge_fail: "PIERCED RATIO UNDER 1",
      hi_badge_pass: "PIERCED RATIO AT LEAST 1",
      hi_badge_err: "CHECK INPUTS",
      hi_chart_cap: "Available thickness over required thickness for the pierced pipe, the solid pipe, and the solid plate. The line at 1.0 is the pass line.",
      hi_chart_hover: "Move across a bar to read its ratio.",
      hi_bar_pierced: "Pierced pipe",
      hi_bar_solid: "Solid pipe",
      hi_bar_plate: "Solid plate",
      hi_notes_hdr: "What this screen does and does not do",
      hi_note_1: "PG-27.2.2 places the corrosion allowance on the inside. Threading allowance is taken as 0 for a welded insert (PG-27.4.3).",
      hi_note_2: "The field opening (hole plus twice the corrosion allowance) is not a sentence in PG-52.2.1. The code efficiency is shown beside it.",
      hi_note_3: "Pipe and plate allowable stresses are selected inputs, not a Section II, Part D lookup.",
      hi_note_4: "Example undertolerances are not printed in PG-27. Use the specification tolerance for a real part (PG-27.4.7).",
      hi_note_5: "Below 13 mm, Table PW-11 General Note (g) calls for radiography (PW-51), not ultrasonic examination (PW-52). Note (2): five or more tube rows between the weld and the furnace removes the furnace-exposed class.",
      hi_note_6: "NBIC Part 3 classification is not computed. Examination and test routes follow the Inspector after the work is classed.",
      hi_note_7: "Solid pipe and solid plate use E = 1.0 for a seamless cylinder with no openings spaced to form ligaments (PG-27.4.1). A longitudinal seam weld uses w, the PG-26 weld joint strength reduction factor, where Table PG-26 applies. This screen leaves w out.",
      hi_note_8: "Ligament efficiency on this screen is PG-52.2.1 only: equal pitch on every row parallel to the vessel axis. Diagonal ligaments are PG-52.4. PG-52.5 takes the lesser of the longitudinal efficiency and the equivalent longitudinal efficiency of any diagonal or circumferential ligament. Unequal pitch on one row is PG-52.2.2 and is not computed here.",
      hi_note_9: "Table PW-11 on this screen is the pipes, tubes, and headers row, separate from the drums and shells row. PW-11.3 uses the thicker of the two abutting edges after edge preparation, and the larger outside diameter.",
      hi_disclaimer: "Educational screening tool for ASME BPVC Section I. It does not replace the design calculations, the material specification, or the Authorized Inspector.",
      hi_err_generic: "The screen could not complete. Check that pitch is greater than the opening, stresses and diameters are positive, and y is at least 0 and below 1.",
      hi_det_code_e: "PG-52.2.1 efficiency (hole only)",
      hi_det_code_ratio: "Pierced pipe ratio with the code opening",
      hi_det_opening: "Opening diameter used",
      hi_det_plate_pierced: "Pierced plate ratio (same efficiency as the pierced pipe)",
      hi_det_r: "Inside radius R used in PG-27.2.2",
      hi_col_label: "Table PW-11 column",
      hi_col_long: "Longitudinal, all sizes and thicknesses",
      hi_col_furnace: "Furnace radiant heat, steam or water or both",
      hi_col_steam: "Not furnace-exposed, steam",
      hi_col_water: "Not furnace-exposed, water",
      hi_meta: "ASME Section I | PG-27.2.2 | PG-52.2.1 | Table PW-11",
    },
    ar: {
      full_figure: "افتح الصورة بالحجم الكامل ↗",
      report_caption0: "بدن المفاعل · شبكة العناصر المحدودة حول العيب المُمثّل في النموذج.",
      report_caption1: "لحام برج التجديد · تكثيف شبكة العناصر المحدودة حول العيب المدفون.",
      report_caption2: "حجرة تجميع وعاء التصريف · تمثيل الفقد الموضعي للمعدن بشرخ سطحي مكافئ.",
      pick0: "مفاعل سميك الجدار",
      case_name0: "تقييم الكسر في وعاء سميك الجدار",
      question0: "هل يغيّر عدم اليقين في أبعاد العيب قرار الإصلاح؟",
      method0: "بنيت نماذج ثلاثية الأبعاد في Abaqus تغطي الحدود المحتملة لأبعاد العيب، واستخدمت تحليلًا مرنًا لدنًا وتكامل J لتقييم جبهة الشرخ.",
      scope0: "قارنت السيناريوهات على مخطط تقييم الفشل لإظهار أثر شكل العيب المفترض على المفاضلة بين استمرار التشغيل والإصلاح.",
      case_link0: "استكشف أداة تقييم الفشل",
      pick1: "لحام برج التجديد",
      case_name1: "عيوب مدفونة في لحام برج تجديد الأمين",
      question1: "هل تتغيّر نتيجة التقييم مع اختلاف افتراضات الإجهادات المتبقية؟",
      method1: "استخدمت نموذجًا مرنًا خطيًا للوعاء بالكامل في Abaqus، ثم حلّلت الإجهادات عبر السمك إلى مركّبات غشائية وانحنائية لتقييم كل عيب على حدة.",
      scope1: "قارنت مواقع نقاط التقييم على مخطط تقييم الفشل مع تغيّر الإجهادات المتبقية وحددت العيوب المطلوب متابعتها بالفحص.",
      case_link1: "استكشف أداة تقييم الفشل",
      pick2: "وعاء التصريف",
      case_name2: "تآكل موضعي عند لحام حجرة التجميع أسفل وعاء التصريف",
      question2: "كيف يُمثّل أخدود عند لحام البدن بالرأس في تقييم الكسر؟",
      method2: "مثّلت الفقد الموضعي للمعدن بشرخ سطحي مكافئ في نموذج ثلاثي الأبعاد مرن لدن لحجرة التجميع، وقيّمته على مخطط تقييم الفشل وفق الجزء التاسع.",
      scope2: "ربط التقييم استمرار التشغيل بتنفيذ توصيات الفحص والمتابعة وعدم نمو العيب.",
      case_link2: "استكشف أداة تقييم الفشل",
      pick3: "ملفات السخان",
      case_name3: "الزحف في ملفات سخان يعمل بالوقود",
      question3: "ما العمر المتبقي لأنابيب سخان التجديد في ظل الزحف؟",
      method3: "راجعت درجات حرارة التشغيل ونتائج فحص البنية المجهرية بالنسخ المعدني مع تقديرات العمر بطريقتي MPC Omega وLarson–Miller.",
      scope3: "فصلت في مراجعة السخان بين أثر الزحف طويل المدى ونقص سمك الجدار وأثر التعرّض للحريق.",
      case_link3: "ناقش حالة مشابهة",
      pick4: "وعاء مكسو",
      case_name4: "إصلاح موضعي داخل برج امتصاص أمين مكسو",
      question4: "كيف يحمي فريق الإصلاح الكسوة المقاومة للصدأ أثناء التسخين الموضعي؟",
      method4: "أعددت طريقة إصلاح تشمل طرد الهيدروجين قبل اللحام والمعالجة الحرارية الموضعية من الداخل بعد اللحام.",
      scope4: "حددت في طريقة الإصلاح مواضع حماية الكسوة بالعزل الخزفي ونقاط الفحص لفريق التنفيذ.",
      case_link4: "استكشف أداة المعالجة الحرارية الموضعية",
      pick5: "هبوط الخزان",
      case_name5: "هبوط الخزان واستبدال الألواح الحلقية",
      question5: "كيف أثّر الهبوط غير المنتظم على نطاق إصلاح قاع الخزان؟",
      method5: "راجعت الهبوط على محيط البدن وأعمال استبدال الألواح الحلقية في خزان أمين.",
      scope5: "شمل نطاق الإصلاح رفع الخزان والمعالجة الحرارية الموضعية وفحص الوصلات بعد الإصلاح.",
      case_link5: "ناقش حالة مشابهة",
      pick6: "تآكل الخطوط",
      case_name6: "فقد المعدن على امتداد خط أنابيب",
      question6: "أي المقاطع لها الأولوية في الاستبدال؟",
      method6: "استخدمت نتائج الفحص بالموجات فوق الصوتية بعيدة المدى لتحديد مناطق الاشتباه وراجعت بيانات السمك المتاحة لتلك المقاطع.",
      scope6: "ساعد تقييم الصلاحية للخدمة في ترتيب المقاطع المتضررة حسب أولوية الاستبدال.",
      case_link6: "ناقش حالة مشابهة",
      pick7: "المحمّص",
      case_name7: "انخفاض صلادة أنابيب محمّص البخار",
      question7: "هل يظل تصنيف الضغط الأصلي ملائمًا لمقاومة الأنابيب بعد التعرّض للحرارة؟",
      method7: "راجعت انخفاض مقاومة المعدن وأثره على أقصى ضغط تشغيل مسموح به.",
      scope7: "شملت المتابعة قياس الصلادة وفحص البنية المجهرية بالنسخ المعدني للتحقق من حالة الأنابيب.",
      case_link7: "ناقش حالة مشابهة",
      pick8: "الغلاية",
      case_name8: "غلاية إعادة غلي الأمين بعد الإصلاح",
      question8: "ما الأدلة اللازمة لتقييم استمرار التشغيل بعد الإصلاح؟",
      method8: "قيّمت مناطق إصلاح البدن والفوهات استنادًا إلى نتائج التفتيش وسجلات قياس السمك.",
      scope8: "ربطت تقييم استمرار الخدمة بالمتابعة الدورية للسمك بالموجات فوق الصوتية في المواضع المتأثرة.",
      case_link8: "ناقش حالة مشابهة",
      model0: "01 / وعاء ضغط",
      model1: "02 / مفاعل سميك الجدار",
      model2: "03 / سخان يعمل بالوقود",
      model3: "04 / خزان تخزين",
      model4: "05 / وعاء مكسو",
      model5: "06 / مبادل حراري",
      related: "اعرض الحالة المرتبطة ↓",
      signature: "من نتائج التفتيش إلى القرارات الهندسية",
      hero_desc: "أقيّم الشروخ والتآكل والتلف الحراري في معدات الضغط لمساعدة فرق التشغيل على الاختيار بين استمرار الخدمة وتعديل حدود التشغيل والإصلاح.",
      specialties: "ميكانيكا الكسر · التلف الحراري · هندسة الإصلاح",
      cases_note: "تعرض الحالات الثلاث الأولى تقييمات كسر من المستوى الثالث وفق الجزء التاسع من API 579-1. حُذفت بيانات التعريف من الحالات التسع، والصور الثلاث الأولى من تقارير التقييم الأصلية، أما الرسومات الستة الأخرى فتوضيحية.",
      vessel_aria: "اسحب أو استخدم مفاتيح الأسهم للتدوير.",
      choose_model: "اختر المعدة",
      field_title: "قيادة أعمال التفتيش الميداني",
      field_copy: "عملت ميدانيًا في مصر والعراق وليبيا. وفي عام 2022 قدت أعمال تفتيش المبادلات الحرارية خلال توقف شامل للصيانة، من إعداد خطة لكل مبادل والإشراف على الفحوص غير الإتلافية حتى التقارير النهائية.",
      teach_title: "خبرة سابقة · مدرّب فني (2018–2022)",
      teach_copy: "جمعت بين التدريب الفني وتفتيش المنشآت وهندسة اللحام في جمعية اللحام المصرية. وفي البصرة شاركت في تدريب اللحامين وتأهيلهم.",
      flaw_on: "إظهار العيب",
      flaw_off: "إخفاء العيب",
      flaw_note: "شرخ توضيحي",
      field_link: "نقاط مهمة للفحص ↑",
      nav_expertise: "التخصصات",
      nav_cases: "دراسات الحالة",
      nav_services: "الخدمات",
      nav_contact: "تواصل معي",
      expert_title: "التخصصات الهندسية",
      expert_count: "تقييمات للصلاحية للخدمة عبر أجزاء متعددة من API 579-1",
      area0: "تقييم الصلاحية للخدمة",
      work0: "أربط فقدان المعدن والشروخ والتلف الحراري بظروف التشغيل وبيانات الفحص لتقييم صلاحية المعدّة للخدمة.",
      area1: "ميكانيكا الكسر",
      work1: "أستخدم نماذج العناصر المحدودة وتحليل تكامل J لدراسة تأثير شكل المعدّة والأحمال على الشرخ.",
      area2: "هندسة الإصلاح",
      work2: "أحوّل نتائج التقييم إلى نطاق إصلاح ومتطلبات لحام ونقاط توقّف للفحص أثناء التنفيذ.",
      cases_title: "دراسات حالة مختارة",
      services_title: "الخدمات الاستشارية الهندسية",
      service0: "تقييم الصلاحية للخدمة ومراجعته",
      service_text0: "تقييم نتائج الفحص وحدود التشغيل والعمر المتبقي، مع توثيق الافتراضات والبيانات الناقصة.",
      ask0: "استفسر ↗",
      service1: "تحليل الكسر المتقدم",
      service_text1: "نمذجة العيوب الشبيهة بالشروخ باستخدام Abaqus ومراجعة حالات التحميل وتفسير نتائج تقييم الكسر.",
      ask1: "استفسر ↗",
      service2: "مواصفات الإصلاح",
      service_text2: "إجراءات الإصلاح ومتطلبات اللحام والمعالجة الحرارية وخطط الفحص لأوعية الضغط والخزانات.",
      ask2: "استفسر ↗",
      contact_title: "ما القرار الهندسي الذي تدرسه؟",
      contact_desc: "ابدأ بنوع المعدّة والتلف الملحوظ والقرار المطلوب. من فضلك لا تُرفق بيانات سرية أو رسومات أو تقارير في الرسالة الأولى.",
      li_contact: "تواصل عبر لينكدإن ↗",
      brand_name: "محمود كحلة",
      brand_sub: "سلامة الأصول و FFS",
      nav_calc: "حاسبة MRT",
      nav_settlement: "الهبوط (Annex B)",
      nav_bakeout: "إزالة الهيدروجين",
      nav_lmsd: "حاسبة L_msd",
      nav_nozzle: "الفوهات Annex 2C",
      nav_pwht: "المعالجة الحرارية PWHT",
      nav_fad: "مخطط FAD و MPT",
      nav_cracklife: "العمر المتبقي للشروخ",
      nav_tips: "نقاط مهمة للفحص",
      nav_notes: "ملاحظات فنية",
      nav_about: "نبذة عني",
      nav_tools: "الأدوات",
      back_library: "العودة إلى مكتبة الأدوات",
      nav_field: "المنشورات",
      nav_menu: "القائمة",
      nav_menu_close: "إغلاق",
      skip_main: "تخطي إلى المحتوى الرئيسي",
      hero_kicker: "تقييم الصلاحية للخدمة والتحليل الهندسي المتقدم",
      hero_first: "محمود",
      hero_last: "كحلة",
      hero_cta_tools: "استعرض الحالات ↓",
      hero_cta_li: "ناقش مشروعك معي",
      vessel_title: "٠١ / وعاء ضغط",
      vessel_note: "رسم توضيحي",
      vessel_hint: "اسحب للتدوير",
      vessel_iso: "مجسّم",
      vessel_front: "أمامي",
      vessel_end: "جانبي",
      vessel_wire: "شبكي",
      vessel_solid: "مصمت",
      vessel_reset: "إعادة ضبط",
      suite_kicker: "خمسة مجالات",
      suite_title: "الحزمة الهندسية",
      suite_d1_t: "Part 9 الكسر و FAD",
      suite_d1_c: "API 579-1 Para. 9.4.3.2 · Table 9.3 · Annex 9F Eq. (9F.44) · Para. 9.5 K_IH",
      suite_d2_t: "Annex 2C و L_msd",
      suite_d2_c: "Para. 5.4.2.2 Eq. (5.10) · Fig. 4.13 · Annex 2C Para. 2C.3.4 / 2C.5.7",
      suite_d3_t: "الحراريات و PWHT الموضعي",
      suite_d3_c: "AWS D10.10 Sec. 6.1.3 · NACE SP0472 · API 945 · NB-23 · UCS-56",
      suite_d4_t: "خزانات API 653",
      suite_d4_c: "API 653 Sec. 4.4.5 · Sec. 4.4.6 · Sec. 6.4.2 · Sec. 9.11.1.1 d) · Annex B",
      pill_fad: "FAD و MPT",
      pill_crack: "عمر الشرخ",
      pill_lmsd: "L_msd",
      pill_nozzle: "Annex 2C",
      pill_bakeout: "إزالة الهيدروجين",
      pill_pwht: "PWHT موضعي",
      pill_mrt: "سمك قاع الخزان",
      pill_set: "هبوط Annex B",
      tools_tag: "طاولة العمل",
      tools_title: "الأدوات الهندسية",
      tools_sub: "اختر أداة الفحص المبدئي حسب الكود أو نوع المعدّة.",
      cat_all: "الكل ({n})",
      cat_fracture: "الكسر و FAD",
      cat_vessels: "الأوعية والفوهات",
      cat_thermal: "الحراريات و PWHT",
      cat_tanks: "خزانات التخزين",
      search_label: "بحث في الأدوات",
      search_ph: "ابحث بالكود أو الموضوع",
      search_empty: "لا توجد أداة تطابق هذا البحث.",
      hero_cta_calc: "افتح حاسبة API 653 MRT",
      hero_cta_settlement: "افتح حاسبة هبوط القاع (Annex B)",
      hero_cta_bakeout: "افتح حاسبة إزالة الهيدروجين",
      hero_cta_lmsd: "افتح حاسبة L_msd",
      hero_cta_nozzle: "افتح حاسبة الفوهات Annex 2C",
      hero_cta_pwht: "افتح حاسبة المعالجة الحرارية PWHT",
      hero_cta_fad: "افتح حاسبة FAD و MPT",
      hero_cta_cracklife: "افتح حاسبة العمر المتبقي للشروخ",
      hero_stat_ffs: "تقييم API 579-1 FFS (Levels 1-3)",
      hero_stat_ed: "Ed. 5 Add. 1-4 (السمك وهبوط Annex B)",
      tool_tab_mrt_t: "1. حاسبة API 653 Tank Bottom MRT",
      tool_tab_mrt_s: "Sec. 4.4.5.1 · Table 4.4 · Sec. 4.4.5.4 · Sec. 4.4.6 · Sec. 6.4.2",
      tool_tab_set_t: "2. حاسبة هبوط القاع API 653 Annex B",
      tool_tab_set_s: "B.2.1 · B.3.2.1 Cosine · B.3.3 Bulge · B.3.4 Edge · 9.11.1.1 d)",
      tool_tab_bo_t: "3. حاسبة إزالة الهيدروجين (AWS D10.10)",
      tool_tab_bo_s: "NACE SP0296 Para. 4.3 · API 945 · AWS D10.10 Sec. 6.1.3 / Table 6.5",
      tool_tab_lm_t: "4. حاسبة L_msd العامة ومخطط الفوهة",
      tool_tab_lm_s: "Para. 5.4.2.2 Eq. (5.10) · كل الانقطاعات · Fig. 4.13 · Para. 4.4.3.3",
      tool_tab_noz_t: "5. حاسبة الفوهات Annex 2C و MAWP",
      tool_tab_noz_s: "Para. 2C.3.4 / 2C.5.7 · Fig. 2C.6-2C.7 · مسارات اللحام · MAWP",
      tool_tab_pw_t: "6. حاسبة المعالجة الحرارية PWHT",
      tool_tab_pw_s: "NACE SP0472 · API 945 · AWS D10.10 · NB-23 · UCS-56-1",
      tool_tab_fad_t: "7. مخطط FAD (Option A) و MPT",
      tool_tab_fad_s: "Para. 9.4.3.2 · Table 9.3 Phi · Annex 9F Eq. (9F.44) · K_IH",
      tool_tab_cl_t: "8. العمق الحرج a_crit والعمر المتبقي",
      tool_tab_cl_s: "Part 9 Bisection · Annex 9F Paris · da/dt · Para. 9.5.1.2 & 9.7",
      calc_tag: "أداة فحص مبدئي تفاعلية",
      calc_title: "حاسبة API 653 Tank Bottom MRT",
      calc_sub:
        "تحسب الحد الأدنى للسمك المتبقي (MRT) عند الفحص القادم لمناطق Bottom Plate و Critical Zone و Annular Plate مع تطابق كامل لوحدات SI/USC وإصدارات (2018 مقابل July 2025).",
      presets_label: "أمثلة جاهزة:",
      preset_1: "Bottom Plate - Fail",
      preset_2: "Critical Zone (صياغة 2018)",
      preset_3: "Annular Ring (SG < 1.0)",
      grp_basis: "1. مرجعية الكود والوحدات والمنطقة",
      lbl_edition: "صياغة إصدار API 653 (Sec. 4.4.5.4)",
      opt_ed_2023: "API 653 Ed. 5, Add. 3 & Add. 4 (July 2025)",
      opt_ed_2018: "API 653 Ed. 5, Add. 1 (2018)",
      ed_hint_2023:
        "إصدار Add. 3 و Add. 4 (July 2025): حد Critical Zone هو الأصغر بين \u20663 mm (0.118 in.)\u2069 أو \u206650%\u2069 من tmin للمسار السفلي (Sec. 4.3.3.1)، وبحد أدنى \u20662.5 mm (0.10 in.)\u2069. قيمة \u20663 mm\u2069 هي نصف سمك قاع API 650 البالغ \u20666 mm\u2069 بدون CA. يجوز استخدام Table 4.4 إذا حكم مهندس الخزان أن isolated pitting لا تؤثر على السلامة.",
      ed_hint_2018:
        "إصدار Add. 1 (2018): حد Critical Zone = \u2066max(2.5 mm, min(0.5 × (t0 − CA_orig), 0.5 × tmin_shell))\u2069.",
      lbl_units: "نظام الوحدات",
      lbl_zone: "نوع المنطقة (Zone Type)",
      opt_zone_bottom: "Bottom plate (Table 4.4)",
      opt_zone_cz: "Critical zone (Sec. 4.4.5.4)",
      opt_zone_ann: "Annular plate (Sec. 4.4.6)",
      grp_thk: "2. السمك والعمر وفترة الفحص",
      lbl_t0: "السمك الاسمي t<sub>0</sub>",
      lbl_rtip: "أقل RT<sub>ip</sub> (Product side)",
      lbl_rtbc: "أقل RT<sub>bc</sub> (Soil side)",
      lbl_age: "عمر القاع Age (سنة)",
      lbl_or: "الفترة القادمة O<sub>r</sub> (سنة)",
      lbl_int_type: "نوع الفترة (Sec. 6.4.2)",
      opt_int_sub: "Subsequent (دورية)",
      opt_int_init: "Initial (Sec. 6.4.2.1.1 - أولية)",
      lbl_t44: "خيارات Table 4.4 (Leak Detection / Containment / Lining)",
      opt_t44_none: "No detection/containment - 2.54 mm (0.10 in.)",
      opt_t44_detect: "With detection/containment - 1.27 mm (0.05 in.)",
      opt_t44_lining: "بطانة مسلحة أسمك من \u20661.27 mm (0.05 in.)\u2069: السمك المتبقي \u20661.27 mm (0.05 in.)\u2069",
      grp_mit: "3. الطلاء و CP و MFL والإصلاحات",
      lbl_coat: "عمر الطلاء الداخلي Coating Life (سنة)",
      hint_coat: "إذا كان \u2066Coating Life ≥ O<sub>r</sub>\u2069 فإن \u2066StP<sub>r</sub> = 0\u2069",
      lbl_cp: "حماية كاثودية فعالة Effective CP (UP<sub>r</sub> = 0)",
      lbl_rpb: "وجود Release Prevention Barrier (سقف 30 سنة بدل 20)",
      lbl_mfl_chk: "تم مسح القاع بـ MFL (4.4.5.1 Note 1)",
      lbl_mfl: "حد حساسية MFL Threshold",
      lbl_rep_chk: "تم عمل رقعة لحام Welded Patch Plate",
      lbl_patch: "سمك الرقعة Patch Thickness",
      lbl_rep_rate: "معدل تآكل منطقة الإصلاح Repaired Rate",
      grp_cz: "4. معاملات Critical Zone والـ Shell",
      lbl_tmin_shell: "الحد الأدنى لسمك Course 1 t<sub>min</sub> (Sec. 4.3.3.1)",
      lbl_t650: "سمك API 650 t<sub>650</sub> بدون CA",
      lbl_ca_orig: "سماحية التآكل الأصلية Original CA",
      lbl_isolated: "حكم مهندس الخزان أن isolated pitting لا تؤثر على السلامة (Sec. 4.4.5.4, 2023)",
      grp_ann: "5. معاملات Annular Plate",
      lbl_sg: "الكثافة النوعية للمنتج SG",
      lbl_ca_ann: "سماحية التآكل المحددة CA_annular",
      lbl_D: "قطر الخزان D",
      lbl_H: "ارتفاع السائل التصميمي H",
      lbl_tshell: "سمك Course 1 Shell t<sub>shell</sub>",
      lbl_interp: "تطبيق Interpolation في Table 4.5 حسب إجهاد الـ Shell",
      lbl_t51: "سمك API 650 Table 5.1a (SI) أو 5.1b (USC) عند \u2066SG ≥ 1.0\u2069",
      res_title: "نتيجة التقييم",
      btn_copy: "نسخ الملخص",
      btn_print: "طباعة التقرير",
      res_mrt: "السمك المتوقع MRT عند الفحص القادم",
      res_limit: "الحد الأدنى الحاكم (Governing Limit)",
      res_margin: "الهامش (MRT − Limit)",
      res_life: "العمر المتبقي التقديري (O<sub>r,max</sub>)",
      res_stpr: "معدل التآكل الداخلي StP<sub>r</sub>",
      res_upr: "معدل تآكل التربة UP<sub>r</sub>",
      res_upr_basis: "أساس حساب UP<sub>r</sub>",
      res_interval: "فحص الفترة (Sec. 6.4.2.2.1 اللاحقة، Sec. 6.4.2.1.1 الأولية)",
      res_stress: "إجهاد الـ Shell (Table 4.5 Note b)",
      res_limits_hdr: "تفصيل الحدود التي تم فحصها",
      res_notes_hdr: "ملاحظات API 653 ونطاق الحساب",
      disclaimer:
        "أداة تعليمية وفحص مبدئي فقط، ولا تُغني عن مفتش API 653 معتمد أو مراجعة الإصدار الساري من الكود. فحوصات الهبوط (Annex B) وقيود الرقع في Critical Zone (9.11.1.1 / 9.11.1.2) والتحقق من Leak Detection ومسح CP خارج نطاق هذه الحاسبة.",
      set_tag: "أداة فحص مبدئي لـ Annex B",
      set_title: "حاسبة هبوط قاع الخزان وفق API 653 Annex B",
      set_sub:
        "تقييم هبوط الأساسات وقاع الخزان وفق API 653 Annex B (الإصدار الخامس، الملاحق 1-4): تخطيط المسح (B.2.1)، ومنحنى Cosine للـ Shell (B.3.2.1)، والانتفاخات والانخفاضات الموضعية (B.3.3 / 9.11.1.1 d))، وهبوط الحافة (B.3.4).",
      spreset_bulge_thin: "Bulge - هامش ضيق",
      spreset_bulge_fail: "Bulge - مرفوض (9.11.1.1 d))",
      spreset_edge_ndt: "Edge - تفعيل NDT عند 75%",
      spreset_cosine_bump: "Cosine - هبوط موضعي حاد",
      spreset_survey_ok: "تخطيط المسح (Survey)",
      smod_bulge: "1. الانتفاخ / الانخفاض الموضعي (B.3.3)",
      smod_edge: "2. هبوط الحافة (B.3.4)",
      smod_cosine: "3. انحراف الـ Shell (B.3.2.1)",
      smod_survey: "4. تخطيط المسح (B.2.1)",
      s_grp_units: "نظام الوحدات والنطاق",
      s_bulge_hdr: "1. الانتفاخ أو الانخفاض الموضعي في القاع",
      s_lbl_b_meas: "ارتفاع الانتفاخ أو عمق الانخفاض المقاس B",
      s_lbl_b_rad: "نصف قطر الدائرة المحيطة R",
      s_lbl_b_loc: "الموقع على القاع",
      s_opt_loc_remote: "بعيد عن الـ Shell (B.2.5.2)",
      s_opt_loc_near: "قريب من الـ Shell / Annular (B.2.4.2)",
      s_lbl_b_lap: "قاع بلحام تراكبي أحادي المسار (B.2.5.2)",
      s_edge_hdr: "2. هبوط الحافة ومتطلب فحص اللحام (NDT)",
      s_lbl_e_meas: "هبوط الحافة المقاس B",
      s_lbl_e_bew: "الحد المسموح B_ew من Fig. B.11",
      s_lbl_e_be: "الحد المسموح B_e من Fig. B.12 (اختياري)",
      s_lbl_e_alpha: "زاوية اللحام التراكبي alpha (من 0 إلى 90 درجة؛ 90 = موازي)",
      s_edge_hint:
        "تُقرأ قيم B_ew (Fig. B.11) و B_e (Fig. B.12) مباشرة من منحنيات API 653 Annex B؛ اترك B_e فارغاً للفحص التحفظي باستخدام B_ew.",
      s_cos_hdr: "3. هبوط الـ Shell خارج المستوى (منحنى Cosine الأمثل)",
      s_lbl_c_d: "قطر الخزان D",
      s_lbl_c_h: "ارتفاع الخزان H",
      s_lbl_c_y: "إجهاد الخضوع Y للـ Shell",
      s_lbl_c_e: "معامل المرونة E",
      s_lbl_c_elev: "مناسيب نقاط الـ Shell المتساوية المسافة (>= 8 قيم مفصولة بفاصلة أو مسافة)",
      s_surv_hdr: "4. مطابقة تخطيط مسح الهبوط",
      s_lbl_s_d: "قطر الخزان D",
      s_lbl_s_n: "عدد نقاط قياس الـ Shell (N)",
      s_lbl_s_int: "المسافة البينية على خطوط القطر الداخلي (اختياري)",
      s_lbl_s_dia: "عدد خطوط الأقطار الداخلية (اختياري)",
      s_station_hdr: "تفصيل الانحراف S_i عند كل محطة",
      s_col_st: "المحطة",
      s_col_elev: "المنسوب U_i",
      s_col_fit: "منحنى Fit",
      s_col_si: "المتبقي S_i",
      s_notes_hdr: "ملاحظات وإجراءات Annex B الهندسية",
      s_disclaimer:
        "أداة تعليمية وفحص مبدئي فقط، مبنية على API 653 الإصدار الخامس (الملاحق 1 إلى 4). يجب قراءة منحنيات Figures B.11 و B.12 بواسطة المستخدم من المواصفة. لا تُغني عن مفتش API 653 معتمد أو مهندس خزانات متخصص.",
      s_verdict_pass: "مقبول",
      s_verdict_fail: "غير مقبول",
      s_verdict_thin: "مقبول (هامش ضيق)",
      s_verdict_ndt: "مقبول مع إلزامية NDT",
      s_verdict_err: "خطأ في المدخلات",
      s_bulge_formula_si: "SI: B_B = 0.031 × R (B_B و R بوحدة mm)",
      s_bulge_formula_usc: "USC: B_B = 0.37 × R (B_B بالـ in. و R بالـ ft)",
      s_surv_formula_si: "SI: بحد أدنى 8 نقاط على الـ Shell وبمسافة <= 10 m؛ وداخلياً >= 4 أقطار وبمسافة <= 3 m",
      s_surv_formula_usc: "USC: بحد أدنى 8 نقاط على الـ Shell وبمسافة <= 32 ft؛ وداخلياً >= 4 أقطار وبمسافة <= 10 ft",
      s_kpi_meas_b: "الهبوط المقاس",
      s_kpi_allow_bb: "الحد المسموح B_B (B.3.3)",
      s_kpi_ratio_b: "النسبة (B / B_B)",
      s_kpi_patch: "رقع اللحام (9.11.1.1 d))",
      s_patch_prohibited: "ممنوعة",
      s_patch_eligible: "مسموحة (إن توقف الهبوط)",
      s_det_clause: "البند الحاكم في الكود",
      s_det_loc: "الموقع على القاع",
      s_kpi_allow_lim: "الحد المسموح للحافة",
      s_kpi_pct_lim: "نسبة التحقق من الحد",
      s_kpi_hydro_flag: "تحذير Hydrotest (B.3.4.7)",
      s_yes_caution: "نعم (> 0.5 × Be)",
      s_no: "لا",
      s_det_basis: "أساس الحد المسموح",
      s_det_ndt: "إجراء NDT / الإصلاح",
      s_basis_bew: "B_ew من Figure B.11 (فحص تحفظي B.3.4.1)",
      s_basis_be: "B_e من Figure B.12 (B.3.4.3)",
      s_basis_balpha: "B_alpha محسوب بالاستيفاء عند زاوية \u2066{alpha} deg\u2069 (B.3.4.4)",
      s_ndt_fail: "يتطلب إصلاحاً أو تحليلاً هندسياً دقيقاً؛ رقع اللحام ممنوعة (9.11.1.1 d))",
      s_ndt_gt50: "إلزامي VT + MT/PT على لحامات shell-to-bottom والقاع + VT ضمن 300 mm (12 in.) من breakover",
      s_ndt_le50: "يوصى بـ VT + MT/PT وفق نص B.3.4.1-B.3.4.3 (ملاحظة: أقل أو يساوي عتبة 50 mm / 2 in. بالشكل)",
      s_ndt_pass: "مسموح بالعودة للخدمة (< 75% من الحد المسموح)",
      s_kpi_max_si: "أقصى انحراف |S_i|",
      s_kpi_allow_smax: "المسموح S_max (B.3.2.1)",
      s_kpi_r2: "معامل التطابق R^2",
      s_kpi_arc_l: "مسافة القوس L",
      s_station_n: "المحطة {n}",
      s_r2_ok: "مقبول (>= 0.90)",
      s_r2_low: "منخفض (< 0.90، B.2.2.4 e))",
      s_det_coeffs: "معاملات Cosine (a, b, c)",
      s_kpi_circ: "محيط الخزان",
      s_kpi_shell_l: "مسافة القوس L",
      s_kpi_min_pts: "أقل عدد نقاط مطلوب",
      s_kpi_even_rec: "العدد الزوجي الموصى به",
      s_det_max_int: "أقصى مسافة داخلية مسموحة",
      s_note_bulge_exceeds: "يتجاوز حد B.3.3: يلزم الإصلاح أو إجراء تقييم هندسي دقيق.",
      s_note_patch_prohibited: "تُمنع رقع اللحام (welded-on patch plates) فوق هذه المنطقة الهالكة وفق API 653 9.11.1.1 d).",
      s_note_bulge_thin: "هامش ضيق (\u2066{pct}%\u2069 من حد B.3.3): أعد قياس نفس نقاط الأساس تماماً في الفحص الداخلي القادم.",
      s_note_bulge_ok: "ضمن حد B.3.3 المسموح.",
      s_note_b252: "تنبيه (B.2.5.2): حدود B.3.3 البعيدة عن الـ Shell تنطبق على القيعان ذات اللحام التراكبي أحادي المسار.",
      s_note_edge_fail: "هبوط الحافة المقاس يتجاوز الحد المسموح (Figures B.11/B.12).",
      s_note_edge_ndt: "الهبوط المقاس >= 75% من الحد المسموح: يجب فحص اللحامات قبل العودة للخدمة.",
      s_note_edge_ok: "هبوط الحافة أقل من 75% من الحد المسموح.",
      s_note_hydro: "تحذير الإعفاء من Hydrotest (B.3.4.7): الهبوط يتجاوز \u20660.5 × Be\u2069؛ عند إصلاح لحام shell-to-bottom يجب تقييم الإجهادات بواسطة مهندس هبوط متمرس قبل الإعفاء وفق 12.3.",
      s_note_cos_r2: "معامل \u2066R^2 = {r2} < 0.90\u2069 (B.2.2.4 e)): منحنى Cosine قد يقلل من تقدير الهبوط الموضعي؛ تحقق بطريقة B.2.2.5 أو طريقة تحليلية أدق.",
      s_note_cos_sp: "طول القوس \u2066L = {L} {unit}\u2069 يتجاوز الحد الأقصى \u2066{max} {unit}\u2069 (B.2.1).",
      s_note_cos_fail: "يتجاوز الانحراف المسموح في B.3.2.1: يتطلب تحليلاً هندسياً دقيقاً أو إصلاحاً (B.3.2.4).",
      s_note_cos_ok: "انحراف الـ Shell خارج المستوى ضمن حدود API 653 B.3.2.1.",
      s_note_surv_min8: "عدد نقاط الـ Shell أقل من 8 نقاط (الحد الأدنى في B.2.1 هو 8).",
      s_note_surv_sp: "مسافة القوس \u2066{arc} {unit}\u2069 تتجاوز حد \u2066{max} {unit}\u2069 (B.2.1 / Figure B.1).",
      s_note_surv_odd: "عدد نقاط الـ Shell فردي؛ يوصى بعدد زوجي لفحص الأقطار المتقابلة.",
      s_note_surv_int: "المسافة الداخلية \u2066{val} {unit}\u2069 تتجاوز حد \u2066{max} {unit}\u2069 (B.2.1).",
      s_note_surv_dia: "تم توفير \u2066{val}\u2069 خط قطر داخلي فقط (يتطلب B.2.1 أربعة خطوط على الأقل).",
      s_note_surv_ok: "تخطيط المسح يستوفي حدود المسافات وعدد النقاط في API 653 B.2.1.",
      s_err_bulge: "أدخل قيمة غير سالبة للعمق/الارتفاع وقيمة موجبة لنصف القطر R.",
      s_err_edge: "أدخل قيمة غير سالبة لهبوط الحافة B وقيمة موجبة للحد B_ew.",
      s_err_edge_be: "يجب أن تكون قيمة B_e (Figure B.12) أكبر من أو تساوي B_ew (Figure B.11).",
      s_err_edge_alpha: "يجب أن تكون زاوية اللحام alpha بين 0 و 90 درجة.",
      s_err_cos: "أدخل قيماً موجبة لـ D و H و Y و E و 8 قراءات منسوب صالحة على الأقل.",
      s_err_surv: "أدخل قطراً موجباً D وعدداً صحيحاً موجباً لنقاط الـ Shell (N).",
      tips_tag: "نقاط ميدانية حاسمة",
      tips_title: "نقاط مهمة للفحص",
      tips_sub: "تفاصيل دقيقة في API 653 و API 579-1 غالباً ما تسبب أخطاء في جداول الحساب المعتادة.",
      tip1_t: "منطقة Critical Zone ومنع حساب المتوسط",
      tip1_b:
        "داخل مسافة \u206675 mm (3 in.)\u2069 من الحافة الداخلية للـ Shell يُمنع حساب متوسط سمك الألواح. Add. 1 (2018): \u20661/2 (t0 − CA)\u2069. Add. 3/4 (2023/2025): الأصغر بين \u20663 mm (0.118 in.)\u2069 أو \u206650%\u2069 من tmin للمسار السفلي (Sec. 4.3.3.1)، بحد أدنى \u20662.5 mm (0.10 in.)\u2069. قيمة \u20663 mm\u2069 هي نصف سمك قاع API 650 البالغ \u20666 mm\u2069 بدون CA.",
      tip2_t: "الإصلاحات غير الملحومة لا تضيف سمكاً إنشائياً",
      tip2_b:
        "API 653 Sec. 4.4.5.6: الطلاء ومواد الحشو (caulking) وepoxy والربط بالمسامير لا تُستخدم لزيادة RTip أو RTbc في حساب MRT. الإصلاحات غير الملحومة لا تضيف سمكاً إنشائياً (patch = 0).",
      tip3_t: "قيود رقع اللحام داخل Critical Zone",
      tip3_b:
        "رقع اللحام داخل Critical Zone حدها الأقصى 6 mm (1/4 in.) وفق Sec. 9.11.1.2 a)، وتُمنع وفق Sec. 9.11.1.2.2 إذا كان سمك اللوح المغطى عند toe لحام الـ shell-to-bottom سينزل عن حدود Sec. 4.4.5/Sec. 4.4.6 عند الفحص القادم.",
      tip4_t: "وحدات معادلة Bulge و Depression (B.3.3)",
      tip4_b:
        "في API 653 Annex B.3.3 الحد المسموح للـ bulge أو depression هو \u2066B<sub>B</sub> = 0.37R\u2069 (حيث B<sub>B</sub> بالـ in. و R بالـ ft) أو \u2066B<sub>B</sub> = 0.031R\u2069 (كلاهما بالـ mm). لا تخلط الأمتار مع \u20660.031R\u2069. وتجاوز حدود Annex B يمنع رقع اللحام وفق Sec. 9.11.1.1 d).",
      tip5_t: "تقارب المسارات في Level 3 FE J-Integral",
      tip5_b:
        "في تحليل FAD بالـ FEA (Method C) تحقق من ثبات J-integral / K عبر المسارات بعيداً عن crack-tip singularity وتأكد من تناسب J<sub>e</sub> = c·P<sup>2</sup> ماراً بنقطة الأصل وفق Sec. 9G.3.8.",
      tip6_t: "إلزامية تقييم عدم اليقين في Part 9",
      tip6_b:
        "يُلزم API 579-1 Part 9 (Sec. 9.3.1.2 و Sec. 9.4.4.2) باستخدام sensitivity analysis أو partial safety factors أو probabilistic treatment في كل تقييم Level 2 و Level 3 لتقييم عدم اليقين في المدخلات.",
      notes_tag: "قاعدة المعرفة والمنشورات",
      notes_title: "المنشورات الفنية",
      notes_sub: "مقالات وملاحظات ميدانية عن تلف المعدات وطرق التقييم وقرارات الإصلاح.",
      pub_filter_all: "الكل",
      pub_filter_articles: "المقالات",
      pub_filter_posts: "البوستات",
      pub_type_article: "مقال LinkedIn",
      pub_type_post: "منشور LinkedIn",
      pub_featured: "مميز",
      pub_empty: "لا توجد منشورات مطابقة لهذا التصنيف حالياً.",
      pub_all_activity: "كل النشاط على LinkedIn",
      pub_tools_hdr: "الحاسبات مفتوحة المصدر والسلاسل القادمة",
      pub_tools_sub: "أدوات فحص مبدئي متطابقة بين Python و JavaScript وسلاسل FFS قادمة",
      ser1_badge: "أداة متاحة",
      ser1_t: "فحص سمك قاع الخزان وفق API 653",
      ser1_b:
        "تجمع بين Table 4.4 و Critical Zone Sec. 4.4.5.4 (2018 مقابل Add. 4 July 2025) و MFL Note 1 وفحص Annular (Table 4.5 / API 650 Table 5.1a أو 5.1b) بتطابق كامل بين Python و JavaScript.",
      ser_set_badge: "أداة متاحة",
      ser_set_t: "فحص هبوط قاع الخزان وفق API 653 Annex B",
      ser_set_b:
        "تغطي تخطيط المسح (B.2.1)، ومنحنى Cosine للـ Shell (B.2.2.4 / B.3.2.1)، والانتفاخات والانخفاضات الموضعية (B.3.3 / 9.11.1.1 d))، وفحوصات NDT و Hydrotest لهبوط الحافة (B.3.4).",
      ser_bo_badge: "أداة متاحة",
      ser_bo_t: "حاسبة إزالة الهيدروجين والتسخين الموضعي AWS D10.10",
      ser_bo_b:
        "تحميص تحفظي مدفوع بالخدمة عند \u2066315 °C to 350 °C (< 400 °C)\u2069 لمدة \u20666.0 hr\u2069 (NACE SP0296-2016 Para. 4.3)، واتساع Soak Band (AWS D10.10-2021 Sec. 6.1.3 / Table 6.5)، ومعدل المبطن \u206650 to 60 °C/hr\u2069 (ممارسة ميدانية)، وقبل التجهيز، وفحص NDE المؤجل \u206624 hr to 72 hr\u2069.",
      b_tag: "أداة تسخين مسبق تفاعلية",
      b_title: "حاسبة إزالة الهيدروجين والتسخين الموضعي AWS D10.10 (v2)",
      b_sub:
        "فحص مبدئي مدفوع بالخدمة (NACE SP0296-2016 Para. 4.3، API RP 945-2022 Sec. 6.4.3، NACE SP0472-2020 Sec. 3.5، AWS D10.10-2021 Sec. 6.1.3 / Table 6.5، WRC 452 Sec. 5.2، ASME PCC-2-2022 Art. 210-5.2).",
      bpreset_cs: "صلب كربوني أمين / H2S (315 °C × 6 hr)",
      bpreset_clad: "صلب مبطن (ممارسة ميدانية 60 °C/hr، من الخارج)",
      bpreset_crmo: "مفاعل Cr-Mo (> 235 HB)",
      bpreset_over400: "فحص تجاوز الحد (410 °C مرفوض)",
      bmod_params: "1. الحرارة وزمن النقع (6 ساعات)",
      bmod_bands: "2. النطاقات والمزدوجات (AWS D10.10 Sec. 6.5)",
      bmod_cycle: "3. المعدلات والتسخين المسبق",
      b_grp_units: "نظام الوحدات والمزامنة",
      b_btn_sync: "مزامنة السمك والحرارة والزمن مع التبويبين 2 و 3",
      b_msg_synced: "تمت مزامنة السمك والمادة والحرارة والزمن مع النطاقات والدورة.",
      b_params_hdr: "1. حرارة وزمن إزالة الهيدروجين وفق الخدمة",
      b_lbl_wall: "سمك الجدار t",
      b_lbl_mat: "مجموعة المعدن",
      b_mat_cs: "صلب كربوني (Carbon Steel P-No. 1)",
      b_mat_crmo: "صلب سبائكي منخفض Cr-Mo (P-No. 3/4/5A)",
      b_mat_clad: "صلب كربوني مبطن بأوستنيتي (Clad CS)",
      b_lbl_srv: "الخدمة التشغيلية / آلية التلف",
      b_srv_amine: "خدمة الأمين (API RP 945 Sec. 6.4.3)",
      b_srv_weth2s: "كبريتيد الهيدروجين الرطب Wet H2S (NACE SP0472 Sec. 3.5)",
      b_srv_hth2: "هيدروجين عالي الحرارة (API 571 Sec. 3.3.6)",
      b_srv_sour: "مياه حامضية Sour Water / NH4HS",
      b_lbl_targ: "حرارة النقع المستهدفة (315 إلى 350 °C، < 400 °C)",
      b_lbl_hold: "زمن النقع (ساعة، 6.0 hr وفق NACE SP0296 Para. 4.3)",
      b_lbl_meas: "هل تم قياس تركيز الهيدروجين في المعدن؟",
      b_meas_no: "لا (اعتماد المعيار المحافظ 6.0 ساعات)",
      b_meas_yes: "نعم (يتوفر قياس ميداني للهيدروجين)",
      b_lbl_cap: "حد حرارة PWHT / التطبيع السابقة (اختياري)",
      b_lbl_eq: "تصنيف فحص المعدة",
      b_eq_gen: "وعاء ضغط أو أنبوب عام",
      b_eq_crmo: "مفاعل هدرجة Cr-Mo (> 235 HB)",
      b_eq_wetcs: "صلب كربوني Wet H2S (> 200 HB)",
      b_eq_amine: "وعاء أمين غني (Rich Amine)",
      b_eq_sphere: "خزان كروي عالي المقاومة (> 90 ksi)",
      b_eq_sa516: "أنابيب ملحومة من ألواح SA-516",
      b_eq_a106: "أنابيب غير ملحومة ASTM A-106",
      b_lbl_lin: "هل يوجد تبطين داخلي / Cladding؟",
      b_lin_no: "لا (جدار مكشوف)",
      b_lin_yes: "نعم (تقييم احتباس H2 وإزالة >= 150 mm / 6 in.)",
      b_lbl_prep: "شدة الشحن / التجليخ (التوقيت)",
      b_prep_before: "الافتراضي المحافظ: التحميص قبل التجهيز (BEFORE joint prep)",
      b_prep_after: "شحن خفيف / تجليخ غير حاد فقط (بعد التجهيز)",
      b_bands_hdr: "2. نطاقات التسخين الموضعي ومعامل العزل والمزدوجات",
      b_lbl_r: "نصف القطر الداخلي للاسطوانة / الأنبوب R",
      b_lbl_w: "عرض منطقة اللحام أو الإصلاح W",
      b_lbl_depth: "عمق الحفر للإصلاح (التسخين المسبق API 510)",
      b_lbl_hi: "معامل AWS D10.10 (Hi)",
      b_hi_5: "Hi = 5 (نطاق تسخين أوسع وأكثر تحفظاً)",
      b_hi_3: "Hi = 3 (المعامل القياسي AWS D10.10)",
      b_lbl_zone: "شكل منطقة التسخين",
      b_zone_circ: "نطاق حلقي كامل 360 درجة حول المحيط",
      b_zone_patch: "منطقة إصلاح موضعية (أدنى 4 SB + 2 HB)",
      b_cycle_hdr: "3. معدلات التسخين والتبريد والتسخين المسبق والفحص المؤجل",
      b_lbl_hrate: "معدل التسخين (كربوني 150 / مبطن 50-60 °C/hr)",
      b_lbl_crate: "معدل التبريد (كربوني 100 / مبطن 50-60 °C/hr)",
      b_lbl_amb: "درجة الحرارة المحيطة الابتدائية",
      b_lbl_pre: "التسخين المسبق للحام (API 510 Sec. 8.5.2.c)",
      b_svg_band_cap: "مخطط توضيحي وفق AWS D10.10-2021 Sec. 6.1.3 / Table 6.5 / WRC 452 Sec. 5.2 يوضح اتساع SB (315 إلى 350 °C) و HB (>= 150 °C) وعزل GCB (2 to 4 °F*ft^2*hr/BTU [0.35 to 0.70 °C*m^2/W]).",
      b_svg_cycle_cap: "التسلسل الميداني: تسخين مضبوط، نقع 315 إلى 350 °C (< 400 °C) لمدة 6.0 hr، تبريد مضبوط، فحص UT/WFMT/PT للتقرحات، تسخين مسبق 150 °C، وفحص NDE المؤجل 24 hr to 72 hr.",
      b_notes_hdr: "المرجعية الكودية وضوابط التنفيذ الميداني",
      b_disclaimer:
        "أداة تعليمية وفحص هندسي مبدئي فقط، مبنية على المنهجيات الكودية العامة (NACE SP0296-2016 Para. 4.3، NACE SP0472-2020 Sec. 3.5، API RP 945-2022 Sec. 6.4.3 / Sec. 5.2.3.3، API 571-2020 Sec. 3.3.6 / Art. 3.40.6، AWS D10.10-2021 Sec. 6.1.3 / Table 6.5، WRC 452 Sec. 5.2، ASME PCC-2-2022 Art. 210-5.2، API 510 Sec. 8.5.2 / Sec. 8.6.2.2). لا تغني عن مهندس اللحام المعتمد أو المفتش المخول أو إجراء اللحام WPS.",
      b_verdict_pass: "مقبول (مطابق للمنهجية)",
      b_verdict_warn: "مقبول مع تنبيهات",
      b_verdict_fail: "غير مقبول (خارج الحدود)",
      b_verdict_bands: "تم حساب النطاقات",
      b_verdict_cycle_warn: "تنبيه (تجاوز المعدل)",
      b_err_params: "أدخل قيماً موجبة وصالحة للسمك والحرارة المستهدفة وزمن النقع.",
      b_err_bands: "أدخل قيماً موجبة لنصف القطر R والسمك t وقيمة غير سالبة للعرض W.",
      b_err_cycle: "أدخل قيماً موجبة لزمن النقع ومعدلات التسخين والتبريد وحرارة مستهدفة أعلى من المحيطة.",
      b_kpi_targ: "الحرارة المستهدفة (315-350 °C)",
      b_kpi_cap: "السقف الأعلى (< 400 °C)",
      b_kpi_hold: "زمن النقع",
      b_kpi_timing: "التوقيت مقابل تجهيز الوصلة",
      b_val_before: "قبل التجهيز (BEFORE joint prep)",
      b_val_after: "بعد التجهيز (AFTER joint prep)",
      b_req_yes: "التحميص مطلوب",
      b_req_screen: "فحص أنبوب رقيق غير ملحوم",
      b_det_basis: "المرجعية الحاكمة",
      b_val_service_driven: "مدفوعة بالخدمة (ليست سمك PWHT)",
      b_det_mat: "مجموعة المعدن",
      b_det_srv: "آلية الخدمة / التلف",
      b_kpi_sb: "نطاق النقع SB (315-350 °C)",
      b_kpi_hb: "نطاق التسخين HB (>= 150 °C)",
      b_kpi_gcb: "نطاق العزل GCB",
      b_kpi_tcs: "أدنى عدد مزدوجات",
      b_grad_not_req: "التدرج المحوري: غير مطلوب",
      b_det_api510_bo: "معيار API 510 للتحميص",
      b_det_api510_pre: "معيار API 510 للتسخين المسبق",
      b_det_gcb_r: "معامل عزل GCB (R-Value)",
      b_det_decay: "فحص الملحقات القريبة (2.5 sqrt(Rt))",
      b_kpi_hrate: "معدل التسخين",
      b_kpi_crate: "معدل التبريد",
      b_kpi_tot_weld: "إجمالي الزمن حتى بدء اللحام",
      b_kpi_tot_amb: "إجمالي الزمن عند التبريد للجو",
      b_lim_prefix: "الحد الميداني:",
      b_preheat_lbl: "التسخين المسبق",
      b_det_preheat: "الانتقال للتسخين المسبق للحام",
      b_det_nde_delay: "فحص NDE النهائي المؤجل",
      b_gr_over_400: "حرج (تجاوز ضابط < 400 °C): الحرارة \u2066{tc} °C ({tf} °F)\u2069 تصل أو تتجاوز \u2066400 °C (752 °F)\u2069. التزم بنطاق \u2066315 °C to 350 °C\u2069 وأقل من \u2066400 °C\u2069 لتفادي التشوه الحراري وتمزق التقرحات والشحن العكسي للهيدروجين.",
      b_gr_over_cap: "حرج: الحرارة \u2066{tc} °C ({tf} °F)\u2069 تتجاوز حد المعدن \u2066{capC} °C ({capF} °F)\u2069.",
      b_gr_below_min: "حرج: الحرارة \u2066{tc} °C ({tf} °F)\u2069 أقل من الحد الأدنى الفعال \u2066{minC} °C ({minF} °F)\u2069.",
      b_gr_pwht_fail: "حرج: حد PWHT السابق (\u2066{capC} °C\u2069) يساوي أو يقل عن الحد الأدنى للإزالة (\u2066{minC} °C\u2069).",
      b_gr_pwht_warn: "الحرارة (\u2066{tc} °C\u2069) قريبة من حد PWHT السابق (\u2066{capC} °C\u2069)؛ خفّضها إلى \u2066<= {limC} °C\u2069.",
      b_gr_short_hold: "تنبيه قِصر الزمن (NACE SP0296-2016 Para. 4.3 / API 945 Sec. 6.4.3): زمن \u2066{hr} hr\u2069 أقل من المعيار المحافظ \u20666.0 hr (360 min)\u2069 الموصى به عند عدم قياس الهيدروجين.",
      b_gr_crmo: "ضابط Cr-Mo: ابقَ دون \u2066370 °C (700 °F)\u2069 لتجنب التقصف التطبيعي وحافظ على مسافة أمان دون PWHT السابق.",
      b_gr_clad: "تنفيذ المبطن (API RP 934-A/B/C و API RP 582): ابقَ دون 400 °C، وقيّد معدل التسخين والتبريد بنطاق \u206650 to 60 °C/hr\u2069 (ممارسة ميدانية: حد أقصى \u206660 °C/hr [108 °F/hr]\u2069) لاختلاف التمدد الحراري CTE، وافتح التبطين في منطقة الإصلاح أولاً ثم سخّن من الجهة المقابلة غير المبطنة (OD).",
      b_gr_lining: "فخ انتشار التبطين: إذا احتوى التبطين على تركيز H2 أعلى من المعدن الأساسي فقد يدفع التسخين الهيدروجين للداخل؛ افتح التبطين عند الإصلاح (أو أزله \u2066>= 150 mm / 6 in.\u2069 من كل جانب) وسخّن من الجهة المقابلة غير المبطنة (OD).",
      b_gr_timing_before: "التوقيت المحافظ: نفّذ التحميص قبل تجهيز الوصلة (BEFORE joint prep) والتجليخ الحاد لمنع بدء الشروخ في الصلب المشحون.",
      b_gr_timing_after: "التوقيت (الشحن الخفيف فقط): بعد التجهيز يقصر مسار الانتشار فقط عند تأكيد الشحن الخفيف، لكن الممارسة الافتراضية المحافظة هي BEFORE joint prep.",
      b_gr_a106_thin: "فحص المعدة: أنابيب ASTM A-106 غير الملحومة الأقل من \u206612.7 mm (1/2 in.)\u2069 نادراً ما تجمع H2 كافياً يتطلب التحميص.",
      b_gr_eq_crmo_reactor: "مفاعل Cr-Mo (> 235 HB): التحميص إلزامي؛ ابقَ دون \u2066370 °C\u2069.",
      b_gr_eq_wet_h2s_cs: "صلب كربوني Wet H2S (> 200 HB): حدد أقل حرارة وزمن نقع في WPS الإصلاح (ASME PCC-2).",
      b_gr_eq_rich_amine: "وعاء أمين غني: التحميص مطلوب قبل اللحام؛ و PWHT عند 593 إلى 649 °C (API 945 Sec. 5.2.3.1) أو >= 620 °C لمدة ساعة (NACE SP0472-2020 Para. 2.3.5.1.2).",
      b_gr_eq_high_strength_sphere: "خزان كروي عالي المقاومة (> 90 ksi): خطر HAC مرتفع؛ طبّق التحميص والتسخين المسبق وفحص NDE المؤجل 24 hr to 72 hr.",
      b_gr_eq_sa516_plate_pipe: "أنابيب ألواح SA-516 الملحومة: خطر H2 أعلى من الأنابيب الرقيقة غير الملحومة؛ أدرج التحميص في WPS.",
      b_gr_wps: "متغير أساسي في WPS (ASME PCC-2): حدد أقل حرارة تحميص وزمن نقع في إجراء اللحام.",
      b_gr_pwht_amine: "مرجعية API 945 و NACE SP0472-2020: يحدد API 945 تحميص 232-316 °C لمدة 2-4 ساعات (والمعيار المحافظ 6.0 hr وفق NACE SP0296 Para. 4.3) وPWHT 593-649 °C؛ ويحدد NACE SP0472 >= 620 °C لمدة ساعة (Para. 2.3.5.1.2)، وصلادة اللحام <= 200 HBW (Para. 2.2.1)، و HAZ <= 248 HV10 (Para. 2.3.5.3.5).",
      b_gr_pwht_gen: "مرجعية NACE SP0472-2020 للـ PWHT والصلادة (عند لزومه): >= 620 °C (1,150 °F) لمدة ساعة (Para. 2.3.5.1.2)، ولحام <= 200 HBW (Para. 2.2.1)، و HAZ <= 248 HV10 (Para. 2.3.5.3.5).",
      b_gr_fick: "أساس AWS D10.10-2021 Sec. 3 & Sec. 5.1 و NACE SP0296-2016 Para. 4.3: التحميص دون 427 °C؛ و 7 معاملات كمية نادراً ما تُطبق ميدانياً ولا توجد معادلة Fick قياسية تغني عن قياس H2.",
      b_gr_blister: "ملاحظة التقرحات (NACE SP0296-2016 Para. 4.3): الهيدروجين الجزيئي داخل التقرحات القائمة لا يخرج دون PWHT؛ افحص UT و WFMT/PT بعد التحميص وقبل اللحام.",
      b_note_sb_wider: "AWS D10.10-2021 Sec. 6.1.3 / Table 6.5: يجب أن يكون نطاق النقع (SB) للتحميص أوسع من التسخين المسبق أو PWHT لمنع عودة انتشار الهيدروجين لمنطقة اللحام.",
      b_note_api510_bands: "API 510 Sec. 8.5.2 / Sec. 8.6.2.2: نطاق التحميص >= 150 mm (6 in.) من كل جانب؛ التسخين المسبق >= max(100 mm [4 in.], 4x العمق) = {pre} من كل جانب.",
      b_note_tcs: "المزدوجات الحرارية (WRC 452 Sec. 5.3 / NB-23 Para. 2.5.2.c): أدنى {sb} مزدوجات على حواف SB (315 إلى 350 °C) + أدنى {hb} مزدوجات على حواف HB (>= 150 °C) مسجلة على المخططات.",
      b_note_grad: "التدرج الحراري المحوري/القطري (WRC 452 Sec. 5.2، AWS D10.10 Sec. 6.5): غير مطلوب لإزالة الهيدروجين (بخلاف PWHT).",
      b_note_gcb_r: "مقاومة العزل الحراري GCB: \u20662 °F to 4 °F*ft^2*hr/BTU [0.35 °C to 0.70 °C*m^2/W]\u2069.",
      b_note_nozzle: "افحص الفوهات والملحقات الصلبة ضمن مسافة \u20662.5 x sqrt(Rt) = {b25}\u2069 من حافة التسخين.",
      b_cy_over400: "حرج: الحرارة \u2066{t}\u2069 تصل أو تتجاوز \u2066400 °C (752 °F)\u2069: خطر التشوه الحراري والتقصف والشحن العكسي للهيدروجين.",
      b_cy_overcap: "حرج: الحرارة \u2066{t}\u2069 تتجاوز حد المعدن (\u2066{cap}\u2069).",
      b_cy_belowmin: "حرج: الحرارة أقل من الحد الأدنى \u2066205 °C (400 °F)\u2069.",
      b_cy_fast_heat: "معدل التسخين يتجاوز الحد الميداني البالغ \u2066{lim}\u2069.",
      b_cy_fast_cool: "معدل التبريد يتجاوز الحد الميداني البالغ \u2066{lim}\u2069.",
      b_cy_clad_cte: "ضبط CTE للمبطن (ممارسة ميدانية): معدل \u206650 to 60 °C/hr\u2069 (بحد أقصى \u206660 °C/hr [108 °F/hr]\u2069) يحمي واجهة التبطين الأوستنيتي مع الصلب الكربوني.",
      b_cy_post_seq: "تسلسل ما بعد التحميص (API 510 Sec. 8.5.2.c / NACE SP0296 Para. 4.3): نظف منطقة الإصلاح، تأكد من عدم نمو التقرحات بـ UT/WFMT/PT، وحافظ على تسخين مسبق \u2066{pre}\u2069 للحام.",
      b_cy_delayed_nde: "فحص NDE النهائي المؤجل (ASME PCC-2-2022 Art. 210-5.2): نفذ الفحص النهائي بعد \u206624 hr to 72 hr\u2069 من اللحام؛ وللوصلات الحرجة نفذ خرزة اختبار >= 150 mm وانتظر 6 ساعات أدنى (24 مفضل) ثم افحص WFMT.",
      link_open_tool: "افتح الحاسبة",
      link_github_repo: "مستودع GitHub",
      link_read_li: "اقرأ المقال على LinkedIn",
      ser2_badge: "قيد الإعداد / مسودة",
      ser2_t: "منحنى FAD بالـ FEA في API 579-1 Level 3 (Method C)",
      ser2_b:
        "استخراج J-integral المرن واللدن، ومعايرة حمل المرجع، وتصميم شبكة طرف الشرخ، وفحص تقارب المسارات Sec. 9G.3.8 للأشكال الهندسية المعقدة.",
      ser3_badge: "قيد الإعداد / مسودة",
      ser3_t: "فحص Part 5 LTA و Part 4 General Metal Loss و Annex 9F",
      ser3_b:
        "مراجعات عملية لمعامل RSF ومعامل Folias (M<sub>t</sub>) وحدود Master Curve K<sub>Ic</sub> وتجنب الأخطاء الشائعة في الوحدات والإشارات.",
      about_tag: "الاعتمادات والخبرة",
      about_title: "الخبرة والشهادات",
      about_sub: "أجريت أكثر من ١٠٥ تقييمات للصلاحية للخدمة عبر أجزاء متعددة من كود API 579-1. يشمل عملي المستويات الأول والثاني والثالث، من الفحص الميداني وتوصيف التلف إلى تحليل الكسر المرن واللدن باستخدام Abaqus. وأُعدّ كذلك مواصفات الإصلاح وخطط الفحص لمعدات الضغط وخزانات التخزين.",
      about_li: "تواصل عبر LinkedIn",
      cred_510: "مفتش أوعية ضغط",
      cred_570: "مفتش أنابيب",
      cred_653: "مفتش خزانات تخزين",
      cred_571: "تآكل ومواد",
      cred_580: "فحص مبني على المخاطر (RBI)",
      cred_cwi: "مفتش لحام معتمد",
      cred_ndt: "UT · MT · PT · VT · RT",
      cred_ffs: "تقييمات عبر أجزاء متعددة من الكود · المستويات ١–٣",
      footer_scope: "سلامة الأصول وتقييم الصلاحية للخدمة (API 579-1 / API 653)",
      msg_copied: "تم نسخ ملخص الحساب إلى الحافظة.",
      msg_copy_err: "تعذر النسخ التلقائي. يرجى استخدام زر الطباعة.",
      msg_missing_prefix: "مدخلات مطلوبة ناقصة: ",
      msg_pos_err:
        "لا يجوز أن تكون السموك أو المعدلات أو الأبعاد سالبة. العمر Or والسمك الاسمي وسمك الـ shell والقطر ومنسوب السائل وSG وt650 يجب أن تكون أكبر من صفر عندما تُملأ. للوح الـ annular عند SG أقل من 1.0 يجب أن يكون H أكبر من 1 ft (0.3048 m).",
      msg_mfl_missing: "تم تفعيل MFL، لذلك حد الإبلاغ مطلوب (4.4.5.1 Note 1).",
      msg_t650_warn:
        "تنص Sec. 4.4.5.4 على هذا الحد بقيمة 3 mm (0.118 in.)، وهي نصف سمك قاع API 650 البالغ 6 mm بدون CA. قيمة t650 الأقل من 6 mm صحيحة فقط إذا كان السمك المطلوب وفق API 650 بدون CA أقل من 6 mm فعلاً.",
      msg_nolimit: "لا يوجد حد (معدل التآكل = 0)",
      msg_coated: "مطلي (StPr = 0)",
      note_nonwelded:
        "API 653 Sec. 4.4.5.6: الطلاء ومواد الحشو (caulking) وepoxy والربط بالمسامير لا تُستخدم لزيادة RTip أو RTbc في حساب MRT. الإصلاحات غير الملحومة لا تضيف سمكاً إنشائياً (patch = 0).",
      note_911:
        "API 653 Sec. 9.11.1.2 a) / Sec. 9.11.1.2.2: رقع اللحام داخل Critical Zone مقيدة بحد أقصى 6 mm (1/4 in.) وقواعد سمك اللوح عند toe لحام الـ shell-to-bottom.",
      ser4_badge: "منشور على LinkedIn",
      ser4_t: "تقييم سمك قاع الخزان وفق API 653: ثلاث حالات ميدانية (الجزء الأول)",
      ser4_b:
        "شرح تفصيلي لمعادلة MRT وTable 4.4 وحد Critical Zone البالغ 3 mm (0.118 in.) وفحص Annular في Table 4.5 وAPI 650 Table 5.1a و5.1b باستخدام أنماط ميدانية مجهولة الهوية.",
      ser5_badge: "منشور على LinkedIn",
      ser5_t: "حين لا يكفي السمك: كيف تقرر قواعد الهبوط في API 653 Annex B إصلاح قاع الخزان (الجزء الثاني)",
      ser5_b:
        "الجزء الثاني حول وحدات الانتفاخ والانخفاض في Annex B.3.3 ومؤشرات NDT لهبوط الحافة وكيف تحكم حدود الهبوط أهلية رقع اللحام وفق Sec. 9.11.1.1 d).",
      verdict_pass: "مقبول",
      verdict_fail: "غير مقبول",
      verdict_exceeds: "يتجاوز السقف",
      verdict_uncovered: "خارج الجدول",
      verdict_input: "مدخلات مطلوبة",
      interval_exceeds: "يتجاوز الحد الأقصى في 6.4.2 ({cap})",
      interval_warn: "تحذير: الفترة الأولية فوق 10 سنوات تحتاج اعتمادات Table 6.1 (6.4.2.1.1)",
      interval_within: "ضمن سقف {cap} (6.4.2)",
      basis_cp: "حماية كاثودية فعالة، UPr = 0",
      basis_repaired: "معدل منطقة الإصلاح",
      basis_mfl: "ملاحظة 1 لـ MFL: الأقل بين حد MFL وأقل سمك غير مُصلح",
      basis_min: "أقل سمك غير مُصلح",
      gov_t44: "Table 4.4",
      gov_2018: "4.4.5.4 (2018: نصف السمك الأصلي، 50% من tmin للمسار، حد 2.5 mm أو 0.10 in.)",
      gov_2023: "4.4.5.4 (2023: نصف سمك API 650، 50% من tmin للمسار، حد 2.5 mm أو 0.10 in.)",
      gov_t45: "4.4.6.2 Table 4.5 + CA",
      gov_t51: "4.4.6.3 API 650 Table 5.1 (مدخل) + CA",
      note_avg: "Critical Zone: يُمنع حساب متوسط سمك القاع، وتقييم isolated pitting لمهندس الخزان (4.4.5.4)",
      note_iso: "حُكم أن isolated pitting لا تؤثر على السلامة: استُخدمت Table 4.4 (4.4.5.4, 2023)",
      note_ann: "Annular plate: تقييم الزلازل غير مشمول (4.4.6.4)، وهبوط الأساسات غير مشمول (ملاحظة Table 4.5 وAnnex B).",
      checklist_ui: "غير محسوب هنا: الهبوط (Annex B)، وحدود رقع Critical Zone (9.11.1.1 / 9.11.1.2)، والتحقق من كشف التسرب، ومسح CP.",
      lim_t44: "Table 4.4",
      lim_cz: "Sec. 4.4.5.4 Critical Zone",
      lim_t45: "Sec. 4.4.6.2 Table 4.5 + CA",
      lim_t51: "Sec. 4.4.6.3 API 650 Table 5.1a/5.1b + CA",
      ser_noz_badge: "أداة متاحة",
      ser_noz_t: "حاسبة API 579-1 لفوهات الأوعية والأنابيب L_msd و Annex 2C",
      ser_noz_b: "تصنيف القرب من الفوهة L_msd وصندوق الشكل 4.13 (Para. 4.4.3.3)، ومعادلات الفوهات (2C.91)-(2C.138) ومسارات اللحام وحساب MAWP التكراري (Para. 2C.3.4) وفروع الأنابيب Para. 2C.5.7.",
      ser_pw_badge: "أداة متاحة",
      ser_pw_t: "حاسبة المعالجة الحرارية الموضعية PWHT والتدرج الحراري",
      ser_pw_b: "تشغيل حسب الخدمة: NACE SP0472 للخدمة الحامضية، وAPI RP 945 للأمين، وممارسة الميدان للتبطين 316L (50 إلى 60 °C/hr مع API RP 934-H-2022 Para. 8.2)، ونطاقات AWS D10.10، والتدرج المحوري NB-23.",
      ser_fad_badge: "أداة متاحة",
      ser_fad_t: "مخطط FAD (Option A) ومعكوس حرارة التشغيل MPT",
      ser_fad_b: "منحنى Option A (Eq. 9.22)، معامل اللدونة Phi من Table 9.3، معادلة Annex 9F (9F.44) لحساب حد الحرارة المستقل عن الضغط T_floor و T_MPT، مقارنة PWHT، وفحص K_IH.",
      ser_cl_badge: "أداة متاحة",
      ser_cl_t: "العمق الحرج للشروخ (a_crit) والعمر المتبقي وفق FAD",
      ser_cl_b: "فحص مبدئي (حد أعلى) للعمق الحرج a_crit على [0.05 mm, 0.8*t] وتكامل قانون باريس Annex 9F (Tables 9F.4M / 9F.6M) والنمو الزمني da/dt مع سياسة التحقق الأولي بـ NDE (Para. 9.5.1.1(h), 9.5.1.2 STEP 6 & 9.7).",
      noz_tag: "سلامة الفوهات API 579-1 (2021)",
      noz_title: "حاسبة الفوهات L_msd وتعويض المساحة Annex 2C",
      noz_sub: "تحسب مسافة الانقطاع L_msd (Para. 5.4.2.2 Eq. 5.10)، وصندوق التدعيم في الشكل 4.13 (Para. 4.4.3.3)، ومعادلات الفوهات (2C.91)-(2C.138) و MAWP التكراري (Para. 2C.3.4)، وفروع الأنابيب Para. 2C.5.7.",
      noz_pre_1: "بعيد (Part 4: d_weld >= L_msd)",
      noz_pre_2: "داخل الصندوق + رقعة (ناجح)",
      noz_pre_3: "مساحة ناجحة / لحام مرفوض",
      noz_pre_4: "فرع أنابيب مائل 60 درجة (فشل)",
      nmod_prox: "1. بوابة القرب وشكل 4.13",
      nmod_vessel: "2. فوهة الوعاء (2C.3.4 و MAWP)",
      nmod_piping: "3. فرع الأنابيب (Para. 2C.5.7)",
      noz_grp_units: "نظام الوحدات (تطابق SI / USC)",
      noz_prox_hdr: "1. تصنيف القرب من الفوهة وصندوق التدعيم",
      noz_vessel_hdr: "2. تعويض المساحة لفوهة الوعاء وقوة اللحام و MAWP",
      noz_piping_hdr: "3. تعويض المساحة لفرع الأنابيب (ASME B31.3)",
      noz_lbl_d_shell: "القطر الداخلي للوعاء D (تسميات 2C.8)",
      noz_lbl_t_nom: "سمك الجدار الاسمي أو المقاس t_nom (Eq. 5.3)",
      noz_lbl_loss: "الفقد المعدني العام LOSS (Eq. 5.3)",
      noz_lbl_fca: "سماح التآكل المستقبلي FCA (Eq. 5.3)",
      noz_lbl_od: "القطر الخارجي للفوهة d_o",
      noz_lbl_tn: "سمك جدار الفوهة المتآكل t_n",
      noz_lbl_te: "سمك رقعة التدعيم t_e (0 إذا بدون رقعة)",
      noz_lbl_dweld: "مسافة العيب عن أقرب لحام فوهة d_weld",
      noz_lbl_inbox: "فحص صندوق التدعيم Lv / Lno / Lni (الشكل 4.13)",
      noz_inbox_auto: "تحقق هندسي تلقائي من الإزاحات القطرية والعمودية",
      noz_inbox_true: "داخل صندوق الشكل 4.13 -> Para. 4.4.3.3(a)(1) Annex 2C",
      noz_inbox_false: "خارج الصندوق -> Para. 4.4.3.3(a)(2) متوسط CTP min[L, Lv]",
      noz_lbl_radial: "مسافة اختيارية من محور الفوهة CL (للتحقق التلقائي)",
      noz_lbl_vert: "إزاحة عمودية اختيارية على الفوهة (للتحقق التلقائي)",
      noz_lbl_surface: "موقع العيب (خارج أو داخل الجدار للتحقق التلقائي)",
      noz_surf_ext: "السطح الخارجي (مقارنة مع L_no)",
      noz_surf_int: "السطح الداخلي (مقارنة مع L_ni)",
      noz_lbl_vtype: "نوع تركيب الفوهة (الشكل 2C.6 / الشكل 2C.7)",
      noz_type_setin: "فوهة مخترقة للجدار Set-In (الشكل 2C.6)",
      noz_type_seton: "فوهة مرتكزة على الجدار Set-On (الشكل 2C.7)",
      noz_lbl_stype: "شكل الغلاف (Para. 2C.3.3)",
      noz_stype_cyl: "غلاف أسطواني (حد الفتحة Para. 2C.3.4.2(a)(2))",
      noz_stype_sph: "غلاف كروي أو رأس مقبب (بلا حد للقطر)",
      noz_lbl_dc: "قطر الفتحة أو الوتر المتآكل d_c (2C.8)",
      noz_lbl_t: "سمك الجدار المتآكل t (بعد LOSS و FCA)",
      noz_lbl_tr: "سمك الجدار المطلوب t_r (يحسب بمعامل E = 1.0)",
      noz_lbl_trn: "سمك الفوهة المطلوب t_rn (بدون لحام طولي)",
      noz_lbl_h: "البروز الداخلي للفوهة h (الشكل 2C.5)",
      noz_lbl_ti: "سمك البروز الداخلي المتآكل t_i (Eq. 2C.94 اختياري)",
      noz_lbl_dp: "القطر الخارجي لرقعة التدعيم D_p",
      noz_lbl_wn: "ضلع لحام الفوهة بالرقعة أو الوعاء w_n",
      noz_lbl_wp: "ضلع لحام الرقعة بالوعاء w_p",
      noz_lbl_wh: "ضلع لحام الفوهة الداخلي بالوعاء w_h",
      noz_lbl_wng: "عمق لحام الأخدود الفوهة-الوعاء w_ng (اختياري)",
      noz_lbl_wpg: "عمق لحام الأخدود الفوهة-الرقعة w_pg (اختياري)",
      noz_lbl_sv: "إجهاد التصميم للوعاء S_v",
      noz_lbl_sn: "إجهاد التصميم للفوهة S_n",
      noz_lbl_sp: "إجهاد التصميم للرقعة S_p (أو S_r في 2C.8)",
      noz_lbl_swp: "إجهاد لحام الرقعة بالوعاء S_wp (اختياري)",
      noz_lbl_swn: "إجهاد لحام الفوهة بالرقعة/الوعاء S_wn (اختياري)",
      noz_lbl_swng: "إجهاد لحام الأخدود الفوهة-الوعاء S_wng (اختياري)",
      noz_lbl_swpg: "إجهاد لحام الأخدود الفوهة-الرقعة S_wpg (اختياري)",
      noz_lbl_swh: "إجهاد اللحام الداخلي S_wh (اختياري)",
      noz_lbl_f: "معامل التصحيح للمستوى F (1.0 قطري)",
      noz_lbl_e1: "كفاءة اللحام E_1 (1.0 في اللوح السليم أو فئة B)",
      noz_lbl_jr: "معامل التدعيم J_r (1.0 داخلي، 0.5 خارجي)",
      noz_lbl_checkweld: "تضمين فحص مسارات اللحام في MAWP (Para. 2C.3.4.3)؟",
      noz_yes: "نعم (إلزامي مع الرقعة أو عند تآكل اللحام)",
      noz_no: "لا (إعفاء فوهة مدمجة بدون رقعة وغير متآكلة UW-15(b)(1))",
      noz_lbl_b_d1: "الطول الفعال المستقطع d_1",
      noz_lbl_b_thc: "السمك المتآكل للخط الرئيسي T_h",
      noz_lbl_b_thr: "السمك المطلوب للخط الرئيسي t_h",
      noz_lbl_b_tbc: "السمك المتآكل للفرع T_b",
      noz_lbl_b_tbr: "السمك المطلوب للفرع t_b",
      noz_lbl_b_db: "القطر الخارجي للفرع D_b",
      noz_lbl_b_tr: "سمك رقعة التدعيم T_r (0 بدون رقعة)",
      noz_lbl_b_dp: "القطر الخارجي للرقعة D_p",
      noz_lbl_b_wn: "ضلع لحام الفرع w_n",
      noz_lbl_b_wp: "ضلع لحام الرقعة w_p",
      noz_lbl_b_beta: "زاوية تقاطع الفرع beta (درجة، 45 إلى 90)",
      noz_lbl_b_s: "إجهاد التصميم للأنابيب S",
      noz_lbl_b_sw: "إجهاد التصميم للحام S_w",
      noz_lbl_b_sr: "إجهاد التصميم للرقعة S_r",
      noz_svg_prox_cap: "مخطط مسافة الانقطاع L_msd (Eq. 5.10) وصندوق الشكل 4.13 Lv / Lno / Lni.",
      noz_svg_vessel_cap: "مخطط مساحات التدعيم A1-A5 ومسارات قوة اللحام 1-1، 2-2، 3-3 في Annex 2C.",
      noz_svg_piping_cap: "مخطط منطقة تدعيم فروع الأنابيب حسب Para. 2C.5.7 (الشكل 2C.9).",
      noz_notes_hdr: "المرجع الكودي وملاحظات Annex 2C",
      noz_disclaimer: "أداة فحص هندسي وتعليمي فقط وفق API 579-1/ASME FFS-1 (2021). يجب اعتماد القرار النهائي من مهندس FFS المختص.",
      noz_err_inputs: "يرجى استكمال جميع قيم الأبعاد والإجهادات الموجبة المطلوبة.",
      noz_kpi_lmsd: "مسافة الانقطاع L_msd",
      noz_kpi_lv: "نصف نطاق الغلاف Lv",
      noz_kpi_lnolni: "الحدود الرأسية Lno / Lni",
      noz_kpi_dweld: "مسافة العيب للحام d_weld",
      noz_det_path: "مسار القرار الحاكم",
      noz_det_id_tn: "القطر الداخلي d_i / السمك t_n",
      noz_det_clauses: "البنود الحاكمة في الكود",
      noz_det_action: "الإجراء الهندسي المطلوب",
      noz_kpi_areq: "المساحة المطلوبة J_r * A_r",
      noz_kpi_aavail: "المساحة المتاحة A_avail",
      noz_kpi_weld: "سعة اللحام الحاكمة W^c",
      noz_kpi_mawp: "الضغط الأقصى التكراري MAWP",
      noz_det_area_split: "تفصيل المساحات",
      noz_det_weld_paths: "مسارات قوة اللحام (1-1، 2-2، 3-3)",
      noz_det_mawp_cmp: "MAWP الحاكم مقابل المساحة فقط",
      noz_det_open_lim: "حد حجم الفتحة الأسطوانية/الرأس",
      noz_kpi_ar_pipe: "المساحة المطلوبة A_r (Eq. 2C.159)",
      noz_kpi_aavail_pipe: "المساحة المتاحة A2 + A3 + A4",
      noz_kpi_a4_pipe: "مساحة اللحام والرقعة A4",
      noz_kpi_d2l4: "عرض المنطقة d_2 / الارتفاع L_4",
      noz_det_pad_status: "حالة رقعة التدعيم",
      pw_tag: "تسلسل الأكواد الثلاثي + ممارسة التبطين الميدانية",
      pw_title: "حاسبة المعالجة الحرارية الموضعية PWHT والتدرج الحراري",
      pw_sub: "مقارنة متطلبات الخدمة بحد الكود وفق NACE SP0472 و API RP 945 و API RP 934-H-2022 Para. 8.2 و AWS D10.10-2021 و WRC 452 و NBIC Part 3 (NB-23 Sec. 2.5.2.c.4) و ASME VIII Div. 1 Table UCS-56-1.",
      pw_pre_1: "خدمة حامضية H2S (ناجح)",
      pw_pre_2: "تبطين 316L أمين (55 C/hr)",
      pw_pre_3: "أمين < 593 C (فشل)",
      pw_pre_4: "تدرج < 0.5 SB (فشل)",
      pwmod_params: "1. حرارة الخدمة وزمن النقع والصلادة",
      pwmod_bands: "2. نطاقات AWS D10.10 والتدرج المحوري",
      pwmod_cycle: "3. معدلات التسخين والتبريد والقطع",
      pw_btn_sync: "مزامنة السمك والخدمة والحرارة والزمن إلى التبويبين 2 و 3",
      pw_grp_units: "نظام الوحدات والمزامنة الثلاثية",
      pw_params_hdr: "1. مقارنة حرارة PWHT حسب الخدمة مقابل الكود",
      pw_bands_hdr: "2. نطاقات AWS D10.10 / WRC 452 / NB-23 والتحكم في التدرج",
      pw_cycle_hdr: "3. معدلات UCS-56(d) والميدان ونقطة قطع التبريد",
      pw_lbl_wall: "السمك الاسمي أو الحاكم t",
      pw_lbl_srv: "نوع الخدمة والمواصفة المطبقة",
      pw_srv_h2s: "خدمة H2S الرطبة / الحامضية (NACE SP0472 >= 620 C)",
      pw_srv_amine: "خدمة الأمين (API RP 945-2022: 593 إلى 649 C)",
      pw_srv_cs: "صلب كربوني عام P-No. 1 (ASME VIII-1 UCS-56-1)",
      pw_srv_clad: "صلب كربوني مبطن داخليا بـ 316L (620 إلى 640 C)",
      pw_lbl_soak: "درجة حرارة النقع المحددة Soak Temp",
      pw_lbl_hold: "زمن النقع المحدد Hold Time (ساعة)",
      pw_lbl_hbw: "صلادة معدن اللحام (HBW، حد 200 للحامضي)",
      pw_lbl_hv10: "صلادة منطقة HAZ (HV10، حد 248 للحامضي)",
      pw_lbl_fn: "رقم الفريت FN لبطانة 316L (مطلوب 3 إلى 10)",
      pw_lbl_pmi: "هل تم فحص PMI 100% قبل PWHT؟",
      pw_lbl_cu: "هل نجح اختبار كبريتات النحاس للحديد الحر؟",
      pw_lbl_pick: "هل تم التخطيط للتخليل والتخميل بعد PWHT (ASTM A380)؟",
      pw_yes: "نعم (تم التحقق / مخطط)",
      pw_no: "لا (نقطة توقف فاشلة / تنبيه)",
      pw_lbl_r: "نصف القطر الداخلي للأسطوانة/الأنبوب R",
      pw_lbl_w: "عرض اللحام W",
      pw_lbl_hi: "معامل التدرج Hi في AWS D10.10",
      pw_hi_5: "Hi = 5 (معامل تحفظي عبر كامل السمك)",
      pw_hi_3: "Hi = 3 (الحد الأدنى في AWS D10.10)",
      pw_lbl_hbedge: "حرارة حافة نطاق التسخين HB Edge (>= 0.5 x SB Edge)",
      pw_lbl_zone: "شكل منطقة التسخين",
      pw_zone_circ: "حزام دائري كامل 360 درجة",
      pw_zone_patch: "رقعة موضعية (4 SB + 2 HB حد أدنى)",
      pw_lbl_hrate: "معدل التسخين فوق 425 C (ممارسة التبطين 50 إلى 60 C/hr)",
      pw_lbl_crate: "معدل التبريد فوق 425 C وحتى 150 C",
      pw_lbl_amb: "درجة حرارة البداية المحيطة",
      pw_lbl_idod: "فرق الحرارة عبر الجدار ID / OD (<= 10 C / 18 F)",
      pw_lbl_zvar: "تفاوت الحرارة بين مناطق SB (< 15 C / 27 F)",
      pw_svg_band_cap: "تخطيط نطاقات AWS D10.10-2021 / WRC 452 / NB-23 Sec. 2.5.2.c.4 وتبديل العزل عند 649 C وتوزيع المزدوجات.",
      pw_svg_cycle_cap: "الدورة الحرارية المحكومة فوق 425 C (UCS-56(d)) وحتى 150 C ثم فحص NDE المؤجل 24 إلى 72 ساعة.",
      pw_notes_hdr: "المرجع الثلاثي وفحوص التدرج وضوابط التنفيذ",
      pw_disclaimer: "أداة فحص هندسي وتعليمي فقط. لا تغني عن مهندس اللحام المعتمد أو مفتش API 510/570 أو إجراء PWHT المعتمد.",
      pw_err_inputs: "يرجى إدخال قيم موجبة صحيحة للسمك ونصف القطر وحرارة النقع ومعدلات التسخين والتبريد.",
      pw_msg_synced: "تمت مزامنة السمك والخدمة وحرارة وزمن النقع إلى التبويبين 2 و 3.",
      pw_kpi_soak: "حرارة النقع المحددة",
      pw_kpi_hold: "زمن النقع الأدنى المطلوب",
      pw_kpi_ucs56: "مرجع ASME UCS-56-1",
      pw_kpi_hard: "الحد الأقصى للصلادة",
      pw_det_tier1: "المستوى 1 (معايير الخدمة)",
      pw_det_tier2: "المستوى 2 (النطاقات والمزدوجات)",
      pw_det_tier3: "المستوى 3 (الكود والإصلاح)",
      pw_det_clad: "ضوابط حماية وتفتيش تبطين 316L",
      pw_kpi_sb: "نطاق النقع (SB)",
      pw_kpi_hb: "نطاق التسخين (HB)",
      pw_kpi_gcb: "نطاق التحكم بالتدرج (GCB)",
      pw_kpi_hbedge: "أدنى حرارة لحافة HB (>= 0.5 SB)",
      pw_det_tcs: "أدنى عدد للمزدوجات الحرارية",
      pw_det_rval: "مواصفة عزل GCB (Sec. 9.2)",
      pw_det_atten: "مسافات التلاشي المحوري",
      pw_kpi_ucs_cap: "سقف معدل UCS-56(d)",
      pw_kpi_fld_lim: "الحد الميداني الموصى به",
      pw_kpi_cool425: "التبريد المحكوم حتى 425 C",
      pw_kpi_totcyc: "إجمالي الدورة حتى 150 C",
      pw_det_rate_basis: "أساس معدل التسخين/التبريد",
      pw_det_ctrl_lim: "حدود فرق ID/OD وتجانس النطاق",
      ser_lmsd_badge: "أداة متاحة",
      ser_lmsd_t: "حاسبة L_msd العامة ومخطط قرار الفوهة (API 579-1)",
      ser_lmsd_b: "فحص مسافة الانقطاع العام L_msd = 1.8 sqrt(D_eff tc) للأسطوانات والمخاريط (D/cos(alpha)) والكرات والرؤوس والأنابيب لجميع أنواع الانقطاعات السبعة، إضافة لمخطط قرار الفوهة والشكل 4.13.",
      lm_tag: "فحص مسافة الانقطاع الإنشائي API 579-1 (2021)",
      lm_title: "حاسبة L_msd العامة ومخطط قرار الفوهة والشكل 4.13",
      lm_sub: "تحسب المعادلة (5.3) لـ tc والمعادلة (5.10) L_msd = 1.8 sqrt(D_eff tc) لجميع الأشكال الهندسية للأوعية والأنابيب (أسطوانة، مخروط D/cos(alpha)، كرة، رؤوس، أنابيب) وكل الانقطاعات الإنشائية الكبرى، مع مخطط القرار التفاعلي للفوهات بالشكل 4.13.",
      lm_pre_gen_cyl: "أسطوانة مقابل لحام رأس (بعيد)",
      lm_pre_gen_cone: "غلاف مخروطي (قريب من الوصلة)",
      lm_pre_gen_noz: "فوهة قريبة (< L_msd)",
      lm_pre_b: "الوضع B: داخل الصندوق (Annex 2C)",
      lm_pre_c: "الوضع B: متوسط مقيد min[L, Lv]",
      lm_mod_general: "1. حاسبة L_msd العامة (جميع المعدات)",
      lm_mod_nozzle: "2. مخطط قرار الفوهة والشكل 4.13",
      lm_grp_units: "نظام الوحدات والمرجعية الكودية",
      lm_gen_grp: "الشكل الهندسي للمعدة ونوع الانقطاع الإنشائي",
      lm_gen_lbl_comp: "الشكل الهندسي للمعدة",
      lm_comp_cyl: "غلاف أسطواني (D_eff = D)",
      lm_comp_cone: "غلاف مخروطي (D_eff = D / cos(alpha))",
      lm_comp_sph: "غلاف كروي / رأس نصف كروي (D_eff = D = 2R)",
      lm_comp_head: "رأس إهليلجي / توريسفيري (D أو 2L_crown / Kc*Dc)",
      lm_comp_pipe: "أنابيب (كوع / تفرع / مخفض / فلنجة)",
      lm_gen_lbl_disc: "نوع الانقطاع الإنشائي الرئيسي",
      lm_disc_head: "لحام الرأس مع الغلاف (Head-to-Shell Seam)",
      lm_disc_cone: "وصلة المخروط بالأسطوانة (Cone-to-Cylinder)",
      lm_disc_ring: "حلقة التقوية (Stiffening Ring)",
      lm_disc_sup: "ركيزة / تنورة / أرجل تثبيت (Support)",
      lm_disc_flg: "فلنجة / لوح أنابيب (Flange / Tubesheet)",
      lm_disc_pipe: "كوع / تفرع / مخفض أنابيب",
      lm_disc_noz: "فوهة / فتحة (Nozzle / Opening)",
      lm_gen_lbl_d: "القطر الداخلي المتآكل D",
      lm_gen_lbl_alpha: "نصف زاوية رأس المخروط alpha (درجة، < 90)",
      lm_gen_lbl_tnom: "السمك الاسمي أو المقاس t_nom",
      lm_gen_lbl_loss: "الفقد المعدني العام LOSS",
      lm_gen_lbl_fca: "سماح التآكل المستقبلي FCA",
      lm_gen_lbl_s: "مسافة حافة العيب المقاسة s عن الانقطاع",
      lm_gen_hint_cyl: "D_eff = D (القطر الداخلي المصحح لـ LOSS و FCA وفق مصطلحات Part 5).",
      lm_gen_hint_cone: "D_eff = D / cos(alpha) حيث D القطر الداخلي المتآكل للمخروط عند الانقطاع و alpha نصف زاوية الرأس (Annex 2C Para. 2C.3.3.5).",
      lm_gen_hint_sph: "D_eff = D (= 2 * R)، القطر الداخلي الكروي المتآكل (مصطلحات Part 5).",
      lm_gen_hint_head: "أدخل القطر الداخلي عند الحافة المستقيمة D، أو القطر المكافئ في القسم الأوسط (2*L_crown للتوريسفيري أو K_c*D_c للإهليلجي وفق Part 5). منطقة الركبة خارج 0.8D تتطلب Annex 2C أو Level 3 (Para. 5.3.2(d)).",
      lm_gen_hint_pipe: "D_eff = D (القطر الداخلي المتآكل للأنبوب). قد تتطلب عيوب الأكواع والتفرعات تحليل مرونة الأنابيب أو Level 3 (Para. 5.4.2.3(b)).",
      lm_btn_switch_b: "افتح الوضع B: مخطط الفوهة والشكل 4.13 ->",
      lm_gen_badge_remote: "بعيد: s >= L_msd (تقييم Part 4 / 5 القياسي)",
      lm_gen_badge_within: "داخل منطقة الانقطاع (s < L_msd)",
      lm_gen_err_inputs: "يرجى إدخال قطر وسمك موجبين وزاوية مخروط صالحة (< 90 درجة) وقيم غير سالبة للفقد والمسافة.",
      lm_gen_kpi_ratio: "نسبة المسافة (s / L_msd)",
      lm_gen_kpi_deff: "القطر الفعال D_eff",
      lm_gen_kpi_tc: "السمك المتآكل t_c",
      lm_gen_det_check: "فحص مسافة الانقطاع",
      lm_gen_det_geom: "الشكل الهندسي والانقطاع",
      lm_gen_det_dbasis: "أساس حساب D_eff (API 579-1)",
      lm_gen_svg_cap: "مخطط حي لمسافة الانقطاع يوضح حد L_msd = 1.8 sqrt(D_eff tc) مقارنة بمسافة حافة العيب المقاسة s.",
      lm_gen_notes_hdr: "الإجراء الهندسي وفق API 579-1 وأساس القطر الفعال",
      lm_grp_inputs: "أبعاد الفوهة ومسافة الانقطاع L_msd",
      lm_lbl_d_shell: "القطر الداخلي للغلاف D",
      lm_lbl_t_nom: "سمك الجدار الاسمي أو المقاس t_nom (Eq. 5.3)",
      lm_lbl_loss: "الفقد المعدني العام LOSS (Eq. 5.3)",
      lm_lbl_fca: "سماح التآكل المستقبلي FCA (Eq. 5.3)",
      lm_lbl_od: "القطر الخارجي للفوهة d_o",
      lm_lbl_tn: "سمك جدار الفوهة المتآكل t_n",
      lm_lbl_te: "سمك رقعة التدعيم t_e (0 بدون رقعة)",
      lm_lbl_s: "مسافة العيب عن أقرب لحام فوهة s",
      lm_lbl_mode: "وضع فحص البوابة 2 (صندوق الشكل 4.13)",
      lm_mode_auto: "تحقق هندسي تلقائي (من s أو الإزاحات)",
      lm_mode_in: "يدوي: داخل صندوق الشكل 4.13 -> Para. 4.4.3.3(a)(1)",
      lm_mode_out: "يدوي: خارج صندوق الشكل 4.13 -> Para. 4.4.3.3(a)(2)",
      lm_lbl_lpart4: "طول متوسط التآكل L في Part 4 (لحساب min[L, Lv] في النتيجة C)",
      lm_lbl_radial: "مسافة قطرية اختيارية عن محور الفوهة CL (الوضع التلقائي)",
      lm_lbl_vert: "إزاحة رأسية اختيارية على الفوهة (الوضع التلقائي)",
      lm_lbl_surface: "موقع العيب (للحد الرأسي في الوضع التلقائي)",
      lm_surf_ext: "السطح الخارجي (مقارنة مع L_no)",
      lm_surf_int: "السطح الداخلي (مقارنة مع L_ni)",
      lm_btn_jump_noz: "افتح حاسبة Annex 2C (#nozzle) ->",
      lm_badge_a: "النتيجة A: بعيد Part 4",
      lm_badge_b: "النتيجة B: Annex 2C إلزامي",
      lm_badge_c: "النتيجة C: متوسط مقيد min[L, Lv]",
      lm_err_inputs: "يرجى إدخال قيم موجبة صحيحة لأبعاد الغلاف والفوهة ومسافة غير سالبة.",
      lm_kpi_lmsd: "مسافة الانقطاع L_msd",
      lm_kpi_lv: "نصف الصندوق الأفقي Lv",
      lm_kpi_lnolni: "الحدود الرأسية Lno / Lni",
      lm_kpi_lavg: "المتوسط المقيد L_avg = min[L, Lv]",
      lm_det_gate1: "البوابة 1 (Para. 5.4.2.2 Eq. 5.10)",
      lm_det_gate2: "البوابة 2 (صندوق الشكل 4.13)",
      lm_det_nozzle: "القطر الداخلي d_i وامتداد الصندوق",
      lm_det_clauses: "البنود الحاكمة في API 579-1",
      lm_det_vavg: "الحدود الرأسية المقيدة (Lvno / Lvni)",
      lm_svg_cap: "مخطط قرار حي من بوابتين يبرز المسار الحاكم والنتيجة الفعالة.",
      lm_notes_hdr: "القرار الهندسي، تموضع CTP، وقاعدة رقعة التدعيم",
      lm_disclaimer: "أداة فحص هندسي وتعليمي وفق API 579-1/ASME FFS-1 (2021). يجب اعتماد القبول النهائي Levels 1-3 من مهندس FFS المختص.",
      fad_tag: "أداة فحص ميكانيكا الكسر التفاعلية",
      fad_title: "مخطط التقييم API 579-1 Part 9 Option A FAD وحدود MPT",
      fad_sub: "تحسب نقطة القبول على منحنى Option A (Eq. 9.22)، معامل اللدونة Phi من Table 9.3 (الإجهاد المتبقي في K_r فقط)، ومعكوس Annex 9F (9F.44) لحد الحرارة المستقل عن الضغط T_floor و T_MPT، وحساسية PWHT، وفحص K_IH.",
      fad_preset_1: "مفاعل تخليق سميك الجدار - فخ التشغيل البارد",
      fad_preset_2: "مفاعل سميك الجدار - التشغيل الدافئ",
      fad_preset_3: "وعاء ضغط حامضي - PWHT متحقق منه",
      fad_grp_basis: "1. الوحدات وحالة الإجهاد وحد القطع",
      fad_lbl_state: "نموذج اللدونة والتقيد (Constraint)",
      fad_opt_strain: "انفعال مستوي Plane Strain (Eq. 9.13: 6 pi)",
      fad_opt_stress: "إجهاد مستوي Plane Stress (Eq. 9.14: 2 pi)",
      fad_lbl_lrmax: "أساس حد القطع L_r,max",
      fad_lrm_flow: "إجهاد التدفق Flow Stress (YS + UTS) / (2 YS)",
      fad_lrm_cmn: "صلب C-Mn (1.25)",
      fad_lrm_a508: "ASTM A508 (1.15)",
      fad_lrm_yp: "هضبة الخضوع / غير معروف (1.00)",
      fad_lrm_aust: "ستانلس أوستنيتي (1.80)",
      fad_grp_loads: "2. عمق العيب والأحمال ومقاومة المادة",
      fad_lbl_a: "عمق العيب a",
      fad_lbl_sref: "الإجهاد المرجعي الأولي sigma_ref",
      fad_lbl_kip: "معامل شدة الإجهاد الأولي K_I^P",
      fad_lbl_kisr: "معامل شدة الإجهاد المتبقي/الثانوي K_I^SR",
      fad_lbl_ys: "إجهاد الخضوع sigma_ys",
      fad_lbl_uts: "مقاومة الشد القصوى sigma_uts",
      fad_grp_mpt: "3. صلابة Annex 9F و MPT و PWHT و K_IH",
      fad_lbl_tmode: "طريقة إدخال متانة الكسر",
      fad_tm_curve: "منحنى Annex 9F Eq. (9F.44)",
      fad_tm_direct: "إدخال قيمة K_mat مباشرة",
      fad_lbl_kmat: "متانة الكسر للمادة K_mat",
      fad_lbl_tcold: "حرارة بدء التشغيل / الفحص T_cold",
      fad_lbl_tref: "درجة الحرارة المرجعية T_ref (RT_NDT)",
      fad_lbl_kcap: "الحد الأعلى للمنحنى K_cap (9F.4.2.1(e))",
      fad_lbl_pwht: "معامل تخفيض الإجهاد المتبقي بعد PWHT",
      fad_lbl_kih: "عتبة التشقق البيئي K_IH اختياري (Para. 9.5)",
      fad_badge_pass: "مقبول (داخل FAD)",
      fad_badge_fail: "مرفوض (خارج FAD)",
      fad_trap_msg: "فخ الضغط الصفري: قيمة Phi_0 * K_I^SR وحدها تتجاوز K_mat عند T_cold. حتى خفض الضغط إلى الصفر لن يحقق القبول؛ يجب رفع حرارة المعدن فوق T_floor أو إجراء PWHT متحقق منه.",
      fad_kpi_point: "نقطة التقييم (L_r^P, K_r)",
      fad_kpi_margin: "هامش الكسر (K_r,curve - K_r)",
      fad_kpi_tfloor: "حد الحرارة عند الضغط الصفري T_floor",
      fad_kpi_tmpt: "أدنى حرارة تشغيل مطلوبة T_MPT",
      fad_t_low_shelf: "مستوفى على الرف السفلي (<= 36.5 MPa*sqrt(m))",
      fad_t_above_cap: "غير قابل للتحقق (> K_cap)",
      fad_t_collapse: "انهيار لدن (L_r > L_r,max)",
      fad_det_kmat: "متانة المادة K_mat مقابل المطلوب K_mat,req",
      fad_det_phi: "معامل التفاعل اللدن Table 9.3",
      fad_det_pwht: "حساسية PWHT (تخفيض K_I^SR)",
      fad_det_pwht_floor: "T_floor و T_MPT بعد PWHT",
      fad_det_kih: "فحص التشقق البيئي K_IH (Para. 9.5)",
      fad_kih_none: "غير مفحوص (حقل K_IH فارغ)",
      fad_err_inputs: "يرجى إدخال قيم موجبة صحيحة لعمق العيب والمقاومات والحد الأعلى وقيم غير سالبة للأحمال.",
      fad_svg_cap: "مخطط Option A FAD الحي مع حد L_r,max ونقطة حالة اللحام ونقطة PWHT وحد الضغط الصفري P=0.",
      fad_notes_hdr: "ملاحظات مخطط FAD ومنحنى حرارة التشغيل MPT",
      fad_disclaimer: "أداة فحص هندسي وتعليمي وفق API 579-1/ASME FFS-1 (2021) Part 9 و Annex 9F. يجب اعتماد القبول النهائي وإجراءات MPT من مهندس FFS المختص.",
      cl_tag: "أداة فحص نمو الشروخ وفترات الفحص",
      cl_title: "العمق الحرج للشروخ (a_crit) والعمر المتبقي المقترن بـ FAD",
      cl_sub: "فحص مبدئي (حد أعلى) للعمق الحرج a_crit بالتنصيف على [0.05 mm, 0.8*t] مع منحنى Option A وتكامل النمو وسياسة التحقق الأولي بـ NDE (6 / 12 شهر) وفق Para. 9.5.1.1(h), 9.5.1.2 STEP 6 و 9.7.",
      cl_preset_1: "مفاعل سميك الجدار - التشغيل الدافئ",
      cl_preset_2: "مجدد سميك الجدار - إجهاد دوري Fatigue",
      cl_preset_3: "فخ اللحام البارد - فترة فحص صفرية",
      cl_grp_geom: "1. الأبعاد والأحمال المرجعية ومتانة المادة",
      cl_lbl_a0: "عمق العيب الابتدائي a_0",
      cl_lbl_t: "سمك الجدار t",
      cl_lbl_kip0: "معامل شدة الإجهاد الأولي K_I^P(a_0)",
      cl_lbl_kisr0: "معامل شدة الإجهاد المتبقي K_I^SR(a_0)",
      cl_lbl_sref0: "الإجهاد المرجعي الأولي sigma_ref(a_0)",
      cl_lbl_kmat: "متانة الكسر للمادة K_mat",
      cl_lbl_ys: "إجهاد الخضوع sigma_ys",
      cl_lbl_uts: "مقاومة الشد القصوى sigma_uts",
      cl_grp_scale: "2. نموذج تدرج العمق وحد القطع",
      cl_lbl_scaling: "نموذج تدرج K_I(a) مع العمق",
      cl_sc_sqrt: "نموذج LEFM sqrt(a) (beta = 0.50)",
      cl_sc_pow: "نموذج FE أسي مخصص (a/a_0)^beta",
      cl_lbl_beta: "الأس المخصص beta",
      cl_lbl_srscale: "تدرج الإجهاد المرجعي sigma_ref(a)",
      cl_sr_lig: "الرباط الصافي (t - a_0)/(t - a)",
      cl_sr_const: "ثابت sigma_ref",
      cl_grp_growth: "3. قانون النمو وفترة الفحص",
      cl_lbl_gmode: "نمط نمو الشرخ تحت الحرج",
      cl_gm_fat: "إجهاد دوري Fatigue (Annex 9F Paris)",
      cl_gm_env: "نمو بيئي / زمني (da/dt)",
      cl_gm_cmb: "نمو مشترك (Fatigue + da/dt)",
      cl_lbl_sf: "معامل الهامش التحليلي (Para. 9.5.1.2 STEP 6)",
      cl_lbl_ppreset: "ثوابت باريس من Annex 9F",
      cl_pp_barsom: "Table 9F.4M: Barsom Ferritic-Pearlite Air (C=6.89e-9, m=3)",
      cl_pp_bsair: "Table 9F.6M: BS 7910 Air <= 100 C (C=1.65e-8, m=3)",
      cl_pp_marinecp: "Table 9F.6M: BS 7910 Marine w/ CP (C=7.27e-8, m=3)",
      cl_pp_marinenocp: "Table 9F.6M: BS 7910 Marine w/o CP (C=7.27e-8, m=3, th=0)",
      cl_pp_custom: "ثوابت باريس مخصصة (C, m, Delta_K_th)",
      cl_lbl_r: "نسبة الإجهاد R (0 <= R < 1)",
      cl_lbl_dk0: "المدى الدوري Delta_K(a_0)",
      cl_lbl_cyc: "عدد الدورات سنوياً",
      cl_lbl_ccust: "ثابت باريس C",
      cl_lbl_mcust: "أس باريس m",
      cl_lbl_dkth: "عتبة النمو Delta_K_th",
      cl_lbl_ignth: "تجاهل العتبة Delta_K_th (تحفظي لوصلات اللحام ذات الإجهاد المتبقي 9F.5.2.1(a))",
      cl_lbl_dadt: "معدل النمو البيئي / الزمني da/dt",
      cl_yr: "سنة",
      cl_mo: "شهر",
      cl_badge_finite: "عمر متبقي محدد",
      cl_badge_zero: "فترة صفرية (مرفوض)",
      cl_badge_arrest: "توقف تحت العتبة",
      cl_sub_th: "توقف تحت العتبة",
      cl_kpi_acrit: "العمق الحرج FAD (a_crit)",
      cl_kpi_growth: "النمو المسموح (a_crit - a_0)",
      cl_kpi_life: "العمر المتبقي (T_life)",
      cl_kpi_interval: "فترة التحقق الأولي بـ NDE",
      cl_det_fad0: "نقطة FAD الابتدائية (a_0)",
      cl_det_fadcrit: "نقطة FAD الحرجة (a_crit)",
      cl_det_paris: "معاملات باريس والعتبة",
      cl_err_inputs: "يرجى إدخال قيم موجبة صحيحة بحيث a_0 < t مع المقاومات ومتانة الكسر ومعدل النمو.",
      cl_svg_cap: "منحنى عمق الشرخ a(t) مقابل الزمن موضحاً عليه a_0، وسياسة التحقق الأولي بـ NDE (6 / 12 شهر)، والعمق الحرج المبدئي a_crit.",
      cl_notes_hdr: "ملاحظات اقتران FAD وتكامل النمو وفترة الفحص",
      cl_disclaimer: "أداة فحص هندسي وتعليمي وفق API 579-1/ASME FFS-1 (2021) Part 9 و Annex 9F. يجب اعتماد مراقبة النمو وفترات الفحص النهائية من مهندس FFS المختص.",
      nav_headerinsert: "قطعة إدخال الهيدر",
      pill_header: "إدخال الهيدر",
      suite_d5_t: "هيدرات القسم الأول من ASME",
      suite_d5_c: "PG-27.2.2 · PG-52.2.1 · Table PW-11",
      cat_boilers: "الغلايات والأنابيب",
      hero_cta_headerinsert: "افتح حاسبة إدخال الهيدر",
      tool_tab_hi_t: "9. نافذة الهيدر وقطعة الإدخال (ASME Section I)",
      tool_tab_hi_s: "PG-27.2.2 · PG-52.2.1 · Table PW-11 · PW-51 / PW-52",
      ser_hi_badge: "أداة متاحة",
      ser_hi_t: "نافذة الهيدر وقطعة الإدخال وفق ASME Section I",
      ser_hi_b: "فحص سماكة مطلوبة وفق PG-27.2.2 وكفاءة الرباط وفق PG-52.2.1، مع فتحة ممارسة ميدانية توسع بضعف سماح التآكل، وفحص جدول PW-11 لصف الأنابيب والمواسير والهيدرات. القطعة المصمتة عند E = 1.0 هي حالة الأسطوانة غير الملحومة في PG-27.4.1. مثال مبتكر فقط.",
      hi_tag: "أداة فحص تفاعلية",
      hi_title: "حاسبة نافذة الهيدر وقطعة الإدخال",
      hi_sub: "تقارن أنبوبا مثقوبا وأنبوبا مصمتا وصفيحة مصمتة وفق PG-27.2.2. الحالات المصمتة تستخدم E = 1.0 لأسطوانة غير ملحومة بلا أربطة (PG-27.4.1). كفاءة المثقوب هي PG-52.2.1 فقط. توسيع الفتحة بضعف سماح التآكل ممارسة ميدانية. جدول PW-11 يفحص صف الأنابيب والمواسير والهيدرات. مدخلات مبتكرة فقط.",
      hi_preset_1: "مثال مبتكر NPS 8",
      hi_grp_design: "1. الأنبوب والصفيحة والتصميم",
      hi_grp_lig: "2. الرباط والفتحة",
      hi_grp_pw: "3. وصلة نطحية وفق جدول PW-11 (أنابيب ومواسير وهيدرات)",
      hi_lbl_nps: "مقاس الأنبوب NPS (لجدول PW-11 والقطر الخارجي)",
      hi_lbl_od: "القطر الخارجي",
      hi_lbl_p: "ضغط التصميم",
      hi_lbl_spipe: "الإجهاد المسموح للأنبوب",
      hi_lbl_splate: "الإجهاد المسموح للصفيحة",
      hi_lbl_y: "معامل درجة الحرارة y",
      hi_lbl_tpipe: "السماكة الاسمية للأنبوب",
      hi_lbl_utfrac: "نسبة نقص السماكة للأنبوب",
      hi_lbl_tplate: "السماكة الاسمية للصفيحة",
      hi_lbl_utabs: "نقص السماكة للصفيحة",
      hi_lbl_c: "سماح التآكل",
      hi_lbl_hole: "قطر الثقب",
      hi_lbl_pitch: "الخطوة الطولية",
      hi_lbl_opening: "الفتحة المستخدمة للأنبوب المثقوب",
      hi_opt_field: "ممارسة ميدانية: الثقب زائد ضعف سماح التآكل",
      hi_opt_code: "PG-52.2.1: قطر الثقب فقط",
      hi_lbl_joint: "اتجاه الوصلة النطحية",
      hi_opt_circ: "محيطية",
      hi_opt_long: "طولية",
      hi_lbl_furnace: "تعرض لإشعاع الفرن",
      hi_lbl_contents: "المحتوى إن لم يكن اللحام معرضا للفرن",
      hi_opt_sow: "بخار أو ماء أو كلاهما",
      hi_opt_water: "ماء (تستخدم أيضا إذا كان الجزء يحتوي ماء)",
      hi_opt_steam: "بخار فقط",
      hi_hint_field: "الفقرة PG-52.2.1 لا تضيف التآكل إلى الثقب. توسيع الفتحة بضعف سماح التآكل ممارسة ميدانية.",
      hi_hint_stress: "إجهادات السماح مدخلات مختارة وليست قراءة من القسم الثاني الجزء D.",
      hi_hint_y: "القيمة 0.4 فقط داخل خلية PG-27.4.6 المطابقة. درجة حرارة التصميم ليست مدخلا في هذه الشاشة.",
      hi_hint_ut: "12.5 بالمئة و 0.3 مم مثالان على نقص السماكة. الفقرة PG-27.4.7 تعتمد سماحية مواصفة الأنبوب ولا تطبع 12.5 بالمئة.",
      hi_hint_e: "الأنبوب المصمت والصفيحة المصمتة يستخدمان E = 1.0 لأسطوانة غير ملحومة بلا فتحات متقاربة تشكل أربطة (PG-27.4.1). الوصلة الطولية الملحومة تستخدم المعامل w من PG-26 (معامل تخفيض مقاومة الوصلة في جدول PG-26) حيث ينطبق الجدول. هذه الشاشة لا تطبق هذا المعامل.",
      hi_hint_diag: "هذه الشاشة تحسب PG-52.2.1 فقط (خطوة متساوية في كل صف). الأربطة القطرية في PG-52.4. الفقرة PG-52.5 تأخذ الكفاءة الأقل إذا حكم رباط قطري أو محيطي. الخطوة غير المتساوية في صف واحد هي PG-52.2.2 وغير محسوبة هنا.",
      hi_hint_pwrow: "جدول PW-11 هنا هو صف الأنابيب والمواسير والهيدرات، وهو منفصل عن صف الأسطوانات والأغلفة. الفقرة PW-11.3 تعتمد الحافة الأسمك من الحافتين المتقابلتين بعد تحضير الحافة، والقطر الخارجي الأكبر.",
      hi_kpi_e: "كفاءة الرباط E (PG-52.2.1)",
      hi_kpi_treq: "السماكة المطلوبة t_req",
      hi_kpi_tavail: "السماكة المتاحة t_avail",
      hi_kpi_rp: "الأنبوب المثقوب: المتاحة / المطلوبة",
      hi_kpi_rs: "الأنبوب المصمت: المتاحة / المطلوبة (E = 1.0 غير ملحوم)",
      hi_kpi_rpl: "الصفيحة المصمتة: المتاحة / المطلوبة (E = 1.0 غير ملحوم)",
      hi_kpi_pw: "جدول PW-11، أنابيب ومواسير وهيدرات",
      hi_sub_field: "فتحة الممارسة الميدانية",
      hi_sub_code: "فتحة PG-52.2.1",
      hi_sub_pass: "النسبة 1 على الأقل",
      hi_sub_fail: "النسبة أقل من 1",
      hi_sub_treq: "الأنبوب المثقوب، PG-27.2.2",
      hi_sub_tavail: "سماكة الأنبوب الاسمية بعد نقص التصنيع",
      hi_pw_yes: "مطلوب",
      hi_pw_no: "غير مطلوب في هذا الصف",
      hi_badge_fail: "نسبة المثقوب أقل من 1",
      hi_badge_pass: "نسبة المثقوب 1 على الأقل",
      hi_badge_err: "راجع المدخلات",
      hi_chart_cap: "السماكة المتاحة إلى المطلوبة للأنبوب المثقوب والأنبوب المصمت والصفيحة المصمتة. الخط عند 1.0 هو حد القبول.",
      hi_chart_hover: "مرر على العمود لقراءة نسبته.",
      hi_bar_pierced: "أنبوب مثقوب",
      hi_bar_solid: "أنبوب مصمت",
      hi_bar_plate: "صفيحة مصمتة",
      hi_notes_hdr: "ما تحسبه هذه الشاشة وما لا تحسبه",
      hi_note_1: "المعادلة PG-27.2.2 تضع سماح التآكل من الداخل. سماح القلاووظ يؤخذ صفرا لقطعة إدخال ملحومة (PG-27.4.3).",
      hi_note_2: "فتحة الممارسة الميدانية (الثقب زائد ضعف سماح التآكل) ليست جملة في PG-52.2.1. كفاءة الكود تظهر بجانبها.",
      hi_note_3: "إجهاد الأنبوب وإجهاد الصفيحة مدخلان مختاران وليسا قراءة من القسم الثاني الجزء D.",
      hi_note_4: "قيم نقص السماكة في المثال غير مطبوعة في PG-27. للقطعة الحقيقية استخدم سماحية المواصفة (PG-27.4.7).",
      hi_note_5: "تحت 13 مم، الملاحظة العامة (g) في جدول PW-11 تطلب التصوير الإشعاعي (PW-51) وليس الفحص بالموجات (PW-52). الملاحظة (2): خمسة صفوف أنابيب أو أكثر بين اللحام والفرن تلغي تصنيف التعرض للفرن.",
      hi_note_6: "تصنيف NBIC الجزء 3 غير محسوب هنا. مسارات الفحص والاختبار تتبع المفتش بعد تصنيف العمل.",
      hi_note_7: "الأنبوب المصمت والصفيحة المصمتة يستخدمان E = 1.0 لأسطوانة غير ملحومة بلا فتحات متقاربة تشكل أربطة (PG-27.4.1). الوصلة الطولية الملحومة تستخدم المعامل w من PG-26 (معامل تخفيض مقاومة الوصلة في جدول PG-26) حيث ينطبق الجدول. هذه الشاشة لا تطبق هذا المعامل.",
      hi_note_8: "كفاءة الرباط في هذه الشاشة هي PG-52.2.1 فقط: خطوة متساوية في كل صف مواز لمحور الوعاء. الأربطة القطرية في PG-52.4. الفقرة PG-52.5 تأخذ الأقل بين الكفاءة الطولية والكفاءة الطولية المكافئة لأي رباط قطري أو محيطي. الخطوة غير المتساوية في صف واحد هي PG-52.2.2 وغير محسوبة هنا.",
      hi_note_9: "جدول PW-11 في هذه الشاشة هو صف الأنابيب والمواسير والهيدرات، وهو منفصل عن صف الأسطوانات والأغلفة. الفقرة PW-11.3 تعتمد الحافة الأسمك من الحافتين المتقابلتين بعد تحضير الحافة، والقطر الخارجي الأكبر.",
      hi_disclaimer: "أداة فحص تعليمية لـ ASME BPVC Section I. لا تغني عن حسابات التصميم ولا عن مواصفة المادة ولا عن المفتش المعتمد.",
      hi_err_generic: "تعذر إكمال الفحص. تأكد أن الخطوة أكبر من الفتحة، وأن الإجهادات والأقطار موجبة، وأن y بين 0 وأقل من 1.",
      hi_det_code_e: "كفاءة PG-52.2.1 (الثقب فقط)",
      hi_det_code_ratio: "نسبة الأنبوب المثقوب بفتحة الكود",
      hi_det_opening: "قطر الفتحة المستخدم",
      hi_det_plate_pierced: "نسبة الصفيحة المثقوبة (نفس كفاءة الأنبوب المثقوب)",
      hi_det_r: "نصف القطر الداخلي R في PG-27.2.2",
      hi_col_label: "عمود جدول PW-11",
      hi_col_long: "طولية، كل المقاسات والسماكات",
      hi_col_furnace: "إشعاع الفرن، بخار أو ماء أو كلاهما",
      hi_col_steam: "غير معرض للفرن، بخار",
      hi_col_water: "غير معرض للفرن، ماء",
      hi_meta: "ASME Section I | PG-27.2.2 | PG-52.2.1 | Table PW-11",
    },
  };

  function storedLang() {
    try {
      return localStorage.getItem("mk_lang") === "ar" ? "ar" : "en";
    } catch (_) {
      return "en";
    }
  }

  function rememberLang(lang) {
    try {
      localStorage.setItem("mk_lang", lang);
    } catch (_) {
      /* Blocked storage, including some file:// origins. */
    }
  }

  let currentLang = storedLang();
  let currentUnits = "mm";
  let lastResult = null;
  const langListeners = [];

  const $ = (id) => document.getElementById(id);

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
  }

  function setI18nHtml(el, value) {
    if (!/<\/?(?:sub|sup)\b/i.test(value)) {
      el.textContent = value;
      return;
    }
    const template = document.createElement("template");
    template.innerHTML = value;
    const frag = document.createDocumentFragment();
    function copySafe(source, target) {
      Array.from(source.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          target.appendChild(document.createTextNode(child.textContent));
        } else if (child.nodeType === 1 && (child.tagName === "SUB" || child.tagName === "SUP")) {
          const clean = document.createElement(child.tagName.toLowerCase());
          target.appendChild(clean);
          copySafe(child, clean);
        } else if (child.nodeType === 1) {
          copySafe(child, target);
        }
      });
    }
    copySafe(template.content, frag);
    while (el.firstChild) el.removeChild(el.firstChild);
    el.appendChild(frag);
  }

  function numVal(id) {
    const el = $(id);
    if (!el || el.value === "") return null;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : null;
  }

  function applyLanguage(lang) {
    currentLang = lang === "ar" ? "ar" : "en";
    rememberLang(currentLang);
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";

    $("langLabel").textContent = currentLang === "ar" ? "English" : "العربية";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (I18N[currentLang][key] !== undefined) {
        let value = I18N[currentLang][key];
        if (value.indexOf("{n}") !== -1) {
          value = value.replace("{n}", String(document.querySelectorAll(".tool-tab[data-tool]").length));
        }
        setI18nHtml(el, value);
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (I18N[currentLang][key] !== undefined) {
        el.setAttribute("placeholder", I18N[currentLang][key]);
      }
    });

    const menuBtn = $("menuToggle");
    if (menuBtn && menuBtn.getAttribute("aria-expanded") === "true") {
      const label = menuBtn.querySelector("[data-i18n='nav_menu']");
      if (label) setI18nHtml(label, t("nav_menu_close"));
    }

    updateEditionHint();
    recalculate();
    langListeners.forEach((fn) => {
      try {
        fn(currentLang);
      } catch (_) {
        /* Ignore listener errors */
      }
    });
  }

  function switchTool(toolName) {
    const valid = new Set(["mrt", "settlement", "bakeout", "lmsd", "nozzle", "pwht", "fad", "cracklife", "headerinsert"]);
    const active = valid.has(toolName) ? toolName : "mrt";
    const panels = {
      mrt: $("mrtToolPanel"),
      settlement: $("settlementToolPanel"),
      bakeout: $("bakeoutToolPanel"),
      lmsd: $("lmsdToolPanel"),
      nozzle: $("nozzleToolPanel"),
      pwht: $("pwhtToolPanel"),
      fad: $("fadToolPanel"),
      cracklife: $("cracklifeToolPanel"),
      headerinsert: $("headerinsertToolPanel"),
    };
    const tabs = {
      mrt: $("toolTabMrt"),
      settlement: $("toolTabSettlement"),
      bakeout: $("toolTabBakeout"),
      lmsd: $("toolTabLmsd"),
      nozzle: $("toolTabNozzle"),
      pwht: $("toolTabPwht"),
      fad: $("toolTabFad"),
      cracklife: $("toolTabCracklife"),
      headerinsert: $("toolTabHeader"),
    };
    Object.keys(panels).forEach((k) => {
      if (panels[k]) panels[k].classList.toggle("hidden", k !== active);
      if (tabs[k]) {
        const on = k === active;
        tabs[k].classList.toggle("active", on);
        tabs[k].setAttribute("aria-selected", String(on));
        if (!tabs[k].classList.contains("is-filtered")) tabs[k].tabIndex = on ? 0 : -1;
      }
    });
  }

  const TOOL_TEXT_KEYS = {
    mrt: ["tool_tab_mrt_t", "tool_tab_mrt_s"],
    settlement: ["tool_tab_set_t", "tool_tab_set_s"],
    bakeout: ["tool_tab_bo_t", "tool_tab_bo_s"],
    lmsd: ["tool_tab_lm_t", "tool_tab_lm_s"],
    nozzle: ["tool_tab_noz_t", "tool_tab_noz_s"],
    pwht: ["tool_tab_pw_t", "tool_tab_pw_s"],
    fad: ["tool_tab_fad_t", "tool_tab_fad_s"],
    cracklife: ["tool_tab_cl_t", "tool_tab_cl_s"],
    headerinsert: ["tool_tab_hi_t", "tool_tab_hi_s", "hi_title", "ser_hi_t", "ser_hi_b", "cat_boilers"],
  };

  const TOOL_SEARCH_EXTRA = {
    mrt: "api 653 tank bottom corrosion metal loss soil product critical zone annular remaining thickness mrt قاع خزان تآكل سمك",
    settlement: "api 653 annex b settlement bulge depression edge cosine out-of-plane distortion هبوط انتفاخ حافة",
    bakeout: "hydrogen bake-out bakeout hic sohic delayed cracking aws d10.10 nace sp0296 api 945 هيدروجين تحميص",
    lmsd: "api 579 l_msd lmsd metal loss screening distance discontinuity nozzle flowchart مسافة فقد معدن",
    nozzle: "annex 2c nozzle mawp area replacement weld strength set-in set-on branch reinforcement فوهة",
    pwht: "local pwht post weld heat treatment gradient soak band nace sp0472 wrc 452 ucs-56 nb-23 thermal معالجة حرارية",
    fad: "fad failure assessment diagram api 579 part 9 fracture toughness mpt phi kr lr option a كسر متانة",
    cracklife: "crack remaining life paris law a_crit fatigue da/dt subcritical growth شرخ عمر باريس",
    headerinsert: "header window insert ligament pg-27 pg-52 pw-11 asme section i asme sec i nbic whb boiler boilers piping pressure vessel pressure vessels repairs boiler repair غلاية هيدر إنسيرت لحام نافذة إدخال",
  };

  const TOOL_PANEL_IDS = {
    mrt: "mrtToolPanel",
    settlement: "settlementToolPanel",
    bakeout: "bakeoutToolPanel",
    lmsd: "lmsdToolPanel",
    nozzle: "nozzleToolPanel",
    pwht: "pwhtToolPanel",
    fad: "fadToolPanel",
    cracklife: "cracklifeToolPanel",
    headerinsert: "headerinsertToolPanel",
  };

  function normSearch(value) {
    return String(value || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  function toolHaystack(tool) {
    const parts = [tool, TOOL_SEARCH_EXTRA[tool] || ""];
    (TOOL_TEXT_KEYS[tool] || []).forEach((key) => {
      if (I18N.en[key]) parts.push(I18N.en[key]);
      if (I18N.ar[key]) parts.push(I18N.ar[key]);
    });
    return normSearch(parts.join(" "));
  }

  function hideAllToolPanels() {
    Object.keys(TOOL_PANEL_IDS).forEach((name) => {
      const panel = $(TOOL_PANEL_IDS[name]);
      if (panel) panel.classList.add("hidden");
      const tab = document.querySelector('.tool-tab[data-tool="' + name + '"]');
      if (tab) {
        tab.classList.remove("active");
        tab.setAttribute("aria-selected", "false");
        tab.tabIndex = -1;
      }
    });
  }

  function applyToolFilter() {
    const searchEl = $("toolSearch");
    const query = normSearch(searchEl ? searchEl.value : "");
    const activeCatBtn = document.querySelector(".cat-pill.active");
    const category = activeCatBtn ? activeCatBtn.getAttribute("data-category") : "all";
    let visibleCount = 0;
    let activeVisible = false;
    document.querySelectorAll(".tool-tab[data-tool]").forEach((tab) => {
      const tool = tab.getAttribute("data-tool");
      const catOk = category === "all" || tab.getAttribute("data-category") === category;
      const textOk = !query || toolHaystack(tool).indexOf(query) !== -1;
      const show = catOk && textOk;
      tab.classList.toggle("is-filtered", !show);
      tab.setAttribute("aria-hidden", show ? "false" : "true");
      if (!show) tab.tabIndex = -1;
      if (show) visibleCount += 1;
      if (show && tab.classList.contains("active")) activeVisible = true;
    });
    const empty = $("toolSearchEmpty");
    if (empty) empty.classList.toggle("hidden", visibleCount !== 0);
    if (visibleCount === 0) {
      hideAllToolPanels();
      return;
    }
    if (!activeVisible) {
      const first = document.querySelector(".tool-tab[data-tool]:not(.is-filtered)");
      if (first) switchTool(first.getAttribute("data-tool"));
    } else {
      const current = document.querySelector(".tool-tab.active");
      if (current) current.tabIndex = 0;
    }
  }

  function visibleToolTabs() {
    return Array.from(document.querySelectorAll(".tool-tab[data-tool]")).filter((tab) => !tab.classList.contains("is-filtered"));
  }

  function onToolTabKeydown(event) {
    const tabs = visibleToolTabs();
    const index = tabs.indexOf(event.currentTarget);
    if (index < 0 || tabs.length === 0) return;
    const rtl = document.documentElement.dir === "rtl";
    let target = null;
    if (event.key === "ArrowRight") target = tabs[(index + (rtl ? tabs.length - 1 : 1)) % tabs.length];
    else if (event.key === "ArrowLeft") target = tabs[(index + (rtl ? 1 : tabs.length - 1)) % tabs.length];
    else if (event.key === "Home") target = tabs[0];
    else if (event.key === "End") target = tabs[tabs.length - 1];
    else return;
    event.preventDefault();
    switchTool(target.getAttribute("data-tool"));
    target.focus();
  }

  function setNavOpen(open) {
    const header = document.querySelector(".topbar");
    const btn = $("menuToggle");
    if (!header || !btn) return;
    header.classList.toggle("nav-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    const label = btn.querySelector("[data-i18n='nav_menu']");
    if (label) setI18nHtml(label, t(open ? "nav_menu_close" : "nav_menu"));
  }

  function updateUnitLabels() {
    const thk = currentUnits === "in" ? "(in.)" : "(mm)";
    const len = currentUnits === "in" ? "(ft)" : "(m)";
    const rate = currentUnits === "in" ? "(in./yr)" : "(mm/yr)";
    document.querySelectorAll(".unit-thk").forEach((el) => (el.textContent = thk));
    document.querySelectorAll(".unit-len").forEach((el) => (el.textContent = len));
    document.querySelectorAll(".unit-rate").forEach((el) => (el.textContent = rate));

    document.querySelectorAll(".seg-btn[data-unit]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-unit") === currentUnits);
    });
  }

  function convertInputsForUnitSwitch(newUnit) {
    if (newUnit === currentUnits) return;
    const thkIds = ["t0", "RTip", "RTbc", "mfl", "patch", "repaired_rate", "tmin_shell", "t650", "ca_orig", "ca_annular", "t_shell", "t51"];
    const lenIds = ["D", "H"];
    const thkFactor = newUnit === "in" ? 1 / Engine.IN : Engine.IN;
    const lenFactor = newUnit === "in" ? 1 / 0.3048 : 0.3048;

    thkIds.forEach((id) => {
      const el = $(id);
      if (el && el.value !== "") {
        const v = Number(el.value);
        if (Number.isFinite(v)) {
          el.value = (v * thkFactor).toFixed(4).replace(/\.?0+$/, "");
        }
      }
    });

    lenIds.forEach((id) => {
      const el = $(id);
      if (el && el.value !== "") {
        const v = Number(el.value);
        if (Number.isFinite(v)) {
          el.value = (v * lenFactor).toFixed(3).replace(/\.?0+$/, "");
        }
      }
    });

    currentUnits = newUnit;
    updateUnitLabels();
    recalculate();
  }

  function updateEditionHint() {
    const ed = $("edition").value;
    $("editionHint").textContent = ed === "2018" ? t("ed_hint_2018") : t("ed_hint_2023");
  }

  function updateFieldVisibility() {
    const zone = $("zone_type").value;
    const ed = $("edition").value;
    const sg = numVal("sg");

    $("mflFieldWrap").classList.toggle("hidden", !$("mfl_scanned").checked);
    $("repairFieldsWrap").classList.toggle("hidden", !$("repaired").checked);

    const showCz = zone !== "Bottom plate";
    $("czGroup").classList.toggle("hidden", !showCz);
    $("t650Wrap").classList.toggle("hidden", ed !== "2023");
    $("caOrigWrap").classList.toggle("hidden", ed !== "2018");
    $("isolatedWrap").classList.toggle("hidden", !(zone === "Critical zone" && ed === "2023"));

    const showAnn = zone === "Annular plate";
    $("annularGroup").classList.toggle("hidden", !showAnn);
    if (showAnn) {
      const lowSg = sg === null || sg < 1.0;
      $("annularSgLow").classList.toggle("hidden", !lowSg);
      $("annularSgHigh").classList.toggle("hidden", lowSg);
    }

    updateEditionHint();
  }

  function fmtThk(mmVal, inVal) {
    if (mmVal === null || mmVal === undefined) return "-";
    if (currentUnits === "in") {
      return {
        main: inVal.toFixed(3) + " in.",
        sub: mmVal.toFixed(2) + " mm",
      };
    }
    return {
      main: mmVal.toFixed(2) + " mm",
      sub: inVal.toFixed(3) + " in.",
    };
  }

  function fmtRate(mmPerYr) {
    if (mmPerYr === null || mmPerYr === undefined) return "-";
    if (currentUnits === "in") {
      return (mmPerYr / Engine.IN).toFixed(4) + " in./yr (" + mmPerYr.toFixed(3) + " mm/yr)";
    }
    return mmPerYr.toFixed(3) + " mm/yr (" + (mmPerYr / Engine.IN).toFixed(4) + " in./yr)";
  }

  function displayVerdict(code) {
    const key = {
      PASS: "verdict_pass",
      FAIL: "verdict_fail",
      "EXCEEDS CAP": "verdict_exceeds",
      "NOT COVERED": "verdict_uncovered",
      "INPUT NEEDED": "verdict_input",
    }[code];
    return key ? t(key) : code;
  }

  function capPhrase(cap) {
    return currentLang === "ar" ? String(cap).replace(" y", " سنة") : cap;
  }

  function displayInterval(text) {
    if (!text) return "";
    let match = /^EXCEEDS 6\.4\.2 maximum \((.+)\)$/.exec(text);
    if (match) return t("interval_exceeds").replace("{cap}", capPhrase(match[1]));
    if (text.indexOf("WARNING:") === 0) return t("interval_warn");
    match = /^Within (.+) cap \(6\.4\.2\)$/.exec(text);
    if (match) return t("interval_within").replace("{cap}", capPhrase(match[1]));
    return text;
  }

  function displayBasis(text) {
    const key = {
      "effective CP, UPr = 0": "basis_cp",
      "repaired-area rate": "basis_repaired",
      "MFL Note 1: lesser of MFL threshold or min unrepaired": "basis_mfl",
      "minimum unrepaired thickness": "basis_min",
    }[text];
    return key ? t(key) : text;
  }

  function displayGoverning(text) {
    const key = {
      "Table 4.4": "gov_t44",
      "4.4.5.4 (2018: 1/2 original, 50% tmin shell, floor 2.5 mm or 0.10 in.)": "gov_2018",
      "4.4.5.4 (2023: 1/2 API 650 thk, 50% tmin shell, floor 2.5 mm or 0.10 in.)": "gov_2023",
      "4.4.6.2 Table 4.5 + CA": "gov_t45",
      "4.4.6.3 API 650 Table 5.1 (input) + CA": "gov_t51",
    }[text];
    return key ? t(key) : text;
  }

  function displayNote(text) {
    const key = {
      "Critical zone: averaging of bottom thickness is not permitted; isolated pitting evaluation is for the storage tank engineer (4.4.5.4)": "note_avg",
      "Isolated pitting judged not to affect integrity: Table 4.4 used (4.4.5.4, 2023)": "note_iso",
      "Annular plate: seismic evaluation is not covered (4.4.6.4); foundation settlement is not covered (Table 4.5 note and Annex B).": "note_ann",
    }[text];
    return key ? t(key) : text;
  }

  function statusCode(r) {
    if (r && r.interval && r.interval.indexOf("EXCEEDS") === 0 && (r.verdict === "PASS" || r.verdict === "FAIL")) {
      return "EXCEEDS CAP";
    }
    return r ? r.verdict : "";
  }

  function setBadge(code) {
    const badge = $("verdictBadge");
    badge.textContent = displayVerdict(code);
    badge.className = "badge";
    if (code === "PASS") badge.classList.add("badge-pass");
    else if (code === "FAIL" || code === "EXCEEDS CAP") badge.classList.add("badge-fail");
    else badge.classList.add("badge-warn");
  }

  function recalculate() {
    updateFieldVisibility();

    const zone = $("zone_type").value;
    const ed = $("edition").value;
    const edDisplay = ed === "2023" ? "Ed. 2023/2025" : "Ed. 2018";
    $("resZoneMeta").textContent = zone + " · " + edDisplay + " · " + (currentUnits === "in" ? "USC" : "SI");

    const params = {
      units: currentUnits,
      edition: ed,
      age: numVal("age"),
      Or: numVal("Or"),
      table44: $("table44").value,
      cp: $("cp").checked,
      mfl_scanned: $("mfl_scanned").checked,
      mfl: numVal("mfl"),
      zone_type: zone,
      name: zone,
      t0: numVal("t0"),
      RTip: numVal("RTip"),
      RTbc: numVal("RTbc"),
      coating_life: numVal("coating_life") ?? 0,
      repaired: $("repaired").checked,
      patch: numVal("patch") ?? 0,
      repaired_rate: numVal("repaired_rate"),
      isolated_ok: $("isolated_ok").checked,
      D: numVal("D"),
      H: numVal("H"),
      t_shell: numVal("t_shell"),
      tmin_shell: numVal("tmin_shell"),
      sg: numVal("sg"),
      ca_orig: numVal("ca_orig") ?? 0,
      t650: numVal("t650"),
      ca_annular: numVal("ca_annular") ?? 0,
      t51: numVal("t51"),
      interpolate: $("interpolate").checked,
      rpb: $("rpb").checked,
      interval_type: $("interval_type").value,
    };

    const t650Raw = numVal("t650");
    const t650Mm = t650Raw === null ? null : (currentUnits === "in" ? t650Raw * Engine.IN : t650Raw);
    const showT650Warn = ed === "2023" && (zone === "Critical zone" || zone === "Annular plate") && t650Mm !== null && t650Mm < 6;
    const t650Warn = $("t650Warn");
    if (t650Warn) {
      t650Warn.textContent = showT650Warn ? t("msg_t650_warn") : "";
      t650Warn.classList.toggle("hidden", !showT650Warn);
    }

    const zeroOk = {
      RTip: true,
      RTbc: true,
      coating_life: true,
      patch: true,
      mfl: true,
      ca_orig: true,
      ca_annular: true,
      repaired_rate: true,
    };
    const watched = ["t0", "RTip", "RTbc", "mfl", "patch", "repaired_rate", "tmin_shell", "t650", "ca_orig", "ca_annular", "t51", "D", "H", "t_shell", "sg", "coating_life", "age", "Or"];
    let badSign = false;
    for (let i = 0; i < watched.length; i++) {
      const n = numVal(watched[i]);
      if (n === null) continue;
      if (n < 0 || (n === 0 && !zeroOk[watched[i]])) badSign = true;
    }
    if (zone === "Annular plate" && params.sg !== null && params.sg <= 0) badSign = true;
    if (zone === "Annular plate" && params.sg !== null && params.sg < 1.0) {
      if (params.D !== null && params.D <= 0) badSign = true;
      if (params.t_shell !== null && params.t_shell <= 0) badSign = true;
      if (params.H !== null && params.H <= (currentUnits === "in" ? 1.0 : 0.3048)) badSign = true;
    }
    if (badSign) {
      setBadge("INPUT NEEDED");
      $("missingAlert").textContent = t("msg_pos_err");
      $("missingAlert").classList.remove("hidden");
      $("resultsBody").classList.add("hidden");
      lastResult = null;
      return;
    }
    if (params.mfl_scanned && params.mfl === null) {
      setBadge("INPUT NEEDED");
      $("missingAlert").textContent = t("msg_mfl_missing");
      $("missingAlert").classList.remove("hidden");
      $("resultsBody").classList.add("hidden");
      lastResult = null;
      return;
    }

    let r;
    try {
      r = Engine.computeZone(params);
    } catch (err) {
      setBadge("INPUT NEEDED");
      $("missingAlert").textContent = err.message;
      $("missingAlert").classList.remove("hidden");
      $("resultsBody").classList.add("hidden");
      lastResult = null;
      return;
    }

    lastResult = r;
    setBadge(statusCode(r));

    if (r.verdict === "INPUT NEEDED") {
      $("missingAlert").textContent = t("msg_missing_prefix") + r.missing;
      $("missingAlert").classList.remove("hidden");
      $("resultsBody").classList.add("hidden");
      return;
    }

    if (r.verdict === "NOT COVERED") {
      const stressPsi = r.shell_stress_mpa / Engine.PSI_TO_MPA;
      $("missingAlert").textContent =
        r.note +
        " (" +
        r.shell_stress_mpa.toFixed(1) +
        " MPa / " +
        stressPsi.toFixed(0) +
        " psi; projected MRT = " +
        r.mrt_mm.toFixed(2) +
        " mm)";
      $("missingAlert").classList.remove("hidden");
      $("resultsBody").classList.add("hidden");
      return;
    }

    $("missingAlert").classList.add("hidden");
    $("resultsBody").classList.remove("hidden");

    const mrtFmt = fmtThk(r.mrt_mm, r.mrt_in);
    $("resMrtMain").textContent = mrtFmt.main;
    $("resMrtSub").textContent = mrtFmt.sub;

    const limFmt = fmtThk(r.limit_mm, r.limit_in);
    $("resLimMain").textContent = limFmt.main;
    $("resLimSub").textContent = limFmt.sub;

    const sign = r.margin_mm >= 0 ? "+" : "";
    const marginFmt = fmtThk(r.margin_mm, r.margin_in);
    const marginEl = $("resMarginMain");
    marginEl.textContent = sign + marginFmt.main;
    marginEl.className = "kpi-value " + (r.margin_mm >= 0 ? "margin-pos" : "margin-neg");
    $("resMarginSub").textContent = (r.margin_in >= 0 ? "+" : "") + marginFmt.sub;

    $("resLife").textContent =
      r.life_max === null ? t("msg_nolimit") : r.life_max.toFixed(1) + " yr";
    $("resGov").textContent = displayGoverning(r.governing);

    $("resStpr").textContent =
      fmtRate(r.stpr_mm) + (r.coated ? " [" + t("msg_coated") + "]" : "");
    $("resUpr").textContent = fmtRate(r.upr_mm);
    $("resUprBasis").textContent = displayBasis(r.upr_basis);

    const intEl = $("resInterval");
    intEl.textContent = displayInterval(r.interval);
    intEl.className = "interval-pill";
    if (r.interval.indexOf("EXCEEDS") === 0) intEl.classList.add("interval-bad");
    else if (r.interval.indexOf("WARNING") === 0) intEl.classList.add("interval-warn");
    else intEl.classList.add("interval-ok");

    const hasStress = typeof r.shell_stress_mpa === "number";
    $("rowStress").classList.toggle("hidden", !hasStress);
    if (hasStress) {
      const psi = r.shell_stress_mpa / Engine.PSI_TO_MPA;
      $("resStress").textContent =
        r.shell_stress_mpa.toFixed(2) + " MPa (" + psi.toFixed(0) + " psi)";
    }

    // Breakdown list
    const limRows = [];
    limRows.push({
      label: t("lim_t44"),
      mm: r.table44_mm,
      gov: r.governing === "Table 4.4",
    });
    const hideCzRow = zone === "Critical zone" && ed === "2023" && params.isolated_ok;
    if (r.cz_limit_mm !== null && !hideCzRow) {
      limRows.push({
        label: t("lim_cz") + " (" + edDisplay + ")",
        mm: r.cz_limit_mm,
        gov: r.governing.indexOf("4.4.5.4") === 0,
      });
    }
    if (r.annular_req_mm !== null) {
      limRows.push({
        label: Number(params.sg) < 1.0 ? t("lim_t45") : t("lim_t51"),
        mm: r.annular_req_mm,
        gov: r.governing.indexOf("4.4.6") === 0,
      });
    }

    const limContainer = $("limitsTable");
    limContainer.innerHTML = "";
    limRows.forEach((item) => {
      const div = document.createElement("div");
      div.className = "limit-item" + (item.gov ? " governing" : "");
      const lblSpan = document.createElement("span");
      lblSpan.setAttribute("dir", "ltr");
      lblSpan.textContent = item.label;
      const valSpan = document.createElement("span");
      valSpan.setAttribute("dir", "ltr");
      valSpan.textContent =
        item.mm.toFixed(2) + " mm (" + (item.mm / Engine.IN).toFixed(3) + " in.)";
      div.appendChild(lblSpan);
      div.appendChild(valSpan);
      limContainer.appendChild(div);
    });

    // Engineering notes
    const notesList = $("resNotesList");
    notesList.innerHTML = "";
    const allNotes = [...(r.notes || []).map(displayNote), t("note_nonwelded"), t("note_911"), t("checklist_ui")];
    allNotes.forEach((txt) => {
      const li = document.createElement("li");
      li.textContent = txt;
      notesList.appendChild(li);
    });
  }

  function applyPreset(key) {
    document.querySelectorAll("#mrtToolPanel .btn-preset").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-preset") === key);
    });

    currentUnits = "mm";
    updateUnitLabels();

    // Base generic defaults
    $("age").value = "20";
    $("Or").value = "10";
    $("interval_type").value = "Subsequent";
    $("table44").value = "No detection/containment";
    $("cp").checked = false;
    $("rpb").checked = false;
    $("mfl_scanned").checked = true;
    $("mfl").value = "4.8";
    $("repaired").checked = false;
    $("patch").value = "6.0";
    $("repaired_rate").value = "0.20";
    $("isolated_ok").checked = false;
    $("D").value = "30";
    $("H").value = "12";
    $("t_shell").value = "16";
    $("tmin_shell").value = "12";
    $("sg").value = "0.85";
    $("ca_orig").value = "0";
    $("t650").value = "6.0";
    $("ca_annular").value = "0";
    $("t51").value = "6.0";
    $("interpolate").checked = false;

    if (key === "floor_fail") {
      $("edition").value = "2023";
      $("zone_type").value = "Bottom plate";
      $("t0").value = "8.0";
      $("RTip").value = "6.0";
      $("RTbc").value = "4.0";
      $("coating_life").value = "0";
    } else if (key === "critical_compare") {
      $("edition").value = "2018";
      $("zone_type").value = "Critical zone";
      $("t0").value = "8.0";
      $("RTip").value = "8.0";
      $("RTbc").value = "5.2";
      $("coating_life").value = "15";
    } else if (key === "annular_sg_low") {
      $("edition").value = "2023";
      $("zone_type").value = "Annular plate";
      $("t0").value = "8.0";
      $("RTip").value = "8.0";
      $("RTbc").value = "5.2";
      $("coating_life").value = "15";
      $("sg").value = "0.85";
    }

    recalculate();
  }

  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  function copySummary() {
    if (!lastResult) return;
    const r = lastResult;
    const shown = statusCode(r);
    const lines = [
      "API 653 Tank Bottom MRT Screening Summary",
      "Zone: " + r.zone_type + " | Edition: " + (r.edition === "2023" ? "Ed. 5 Add. 3 & 4 (July 2025)" : "Ed. 5 Add. 1 (2018)"),
      "Verdict: " + displayVerdict(shown),
    ];
    if (r.verdict === "PASS" || r.verdict === "FAIL") {
      lines.push(
        "MRT: " + r.mrt_mm.toFixed(2) + " mm (" + r.mrt_in.toFixed(3) + " in.)",
        "Governing Limit: " + r.limit_mm.toFixed(2) + " mm (" + r.limit_in.toFixed(3) + " in.) [" + displayGoverning(r.governing) + "]",
        "Margin: " + (r.margin_mm >= 0 ? "+" : "") + r.margin_mm.toFixed(2) + " mm",
        "Rates: StPr = " + r.stpr_mm.toFixed(3) + " mm/yr | UPr = " + r.upr_mm.toFixed(3) + " mm/yr (" + displayBasis(r.upr_basis) + ")",
        "Remaining Life (Or,max): " + (r.life_max === null ? t("msg_nolimit") : r.life_max.toFixed(1) + " yr"),
        "Interval (Sec. 6.4.2.2.1 / Sec. 6.4.2.1.1): " + displayInterval(r.interval)
      );
    } else if (r.missing) {
      lines.push("Missing inputs: " + r.missing);
    } else if (r.note) {
      lines.push("Note: " + r.note);
    }
    lines.push(Engine.NOTICE);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines.join("\n")).then(
        () => showToast(t("msg_copied")),
        () => showToast(t("msg_copy_err"))
      );
    } else {
      showToast(t("msg_copy_err"));
    }
  }

  // Event wiring
  $("langToggle").addEventListener("click", () => {
    applyLanguage(currentLang === "en" ? "ar" : "en");
  });

  document.querySelectorAll(".seg-btn[data-unit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      convertInputsForUnitSwitch(btn.getAttribute("data-unit"));
    });
  });

  document.querySelectorAll("#mrtToolPanel .btn-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyPreset(btn.getAttribute("data-preset"));
    });
  });

  document.querySelectorAll(".tool-tab[data-tool]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tool = btn.getAttribute("data-tool");
      const hash = tool === "mrt" ? "#calculator" : "#" + tool;
      if (window.location.hash === hash) openToolHash(hash);
      else window.location.hash = hash;
    });
    btn.addEventListener("keydown", onToolTabKeydown);
  });

  document.querySelectorAll(".cat-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cat-pill").forEach((pill) => {
        const on = pill === btn;
        pill.classList.toggle("active", on);
        pill.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyToolFilter();
    });
  });

  const toolSearch = $("toolSearch");
  if (toolSearch) toolSearch.addEventListener("input", applyToolFilter);

  const menuToggle = $("menuToggle");
  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      setNavOpen(menuToggle.getAttribute("aria-expanded") !== "true");
    });
  }
  document.querySelectorAll("#primaryNav a").forEach((link) => {
    link.addEventListener("click", () => setNavOpen(false));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setNavOpen(false);
  });
  document.addEventListener("click", (event) => {
    const header = document.querySelector(".topbar");
    if (!header || !header.classList.contains("nav-open")) return;
    if (header.contains(event.target)) return;
    setNavOpen(false);
  });

  function openToolHash(hash) {
    const name = {
      "#calculator": "mrt",
      "#settlement": "settlement",
      "#bakeout": "bakeout",
      "#lmsd": "lmsd",
      "#nozzle": "nozzle",
      "#pwht": "pwht",
      "#fad": "fad",
      "#cracklife": "cracklife",
      "#headerinsert": "headerinsert"
    }[hash];
    if (!name) return false;
    const tab = document.querySelector('.tool-tab[data-tool="' + name + '"]');
    if (tab && tab.classList.contains("is-filtered")) {
      if (toolSearch) toolSearch.value = "";
      const all = document.querySelector('.cat-pill[data-category="all"]');
      if (all) all.click();
    }
    switchTool(name);
    const panel = $(name + "ToolPanel");
    if (panel) {
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: "start" });
    }
    return true;
  }

  function routeHash() {
    openToolHash(window.location.hash);
  }

  // Reopening the current URL does not emit hashchange.
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === window.location.hash && openToolHash(link.hash)) {
      event.preventDefault();
    }
  });

  window.addEventListener("hashchange", routeHash);

  $("mrtForm").addEventListener("input", recalculate);
  $("mrtForm").addEventListener("change", recalculate);
  $("copyBtn").addEventListener("click", copySummary);
  $("printBtn").addEventListener("click", () => window.print());

  window.MKPortal = {
    t,
    getLang: () => currentLang,
    onLangChange: (fn) => {
      if (typeof fn === "function") langListeners.push(fn);
    },
    showToast,
    switchTool,
  };

  // Initialize
  applyPreset("floor_fail");
  applyLanguage(currentLang);
  routeHash();
  applyToolFilter();
})();
