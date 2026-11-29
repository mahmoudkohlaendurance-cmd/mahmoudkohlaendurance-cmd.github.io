(function () {
  "use strict";

  const Engine = window.MrtEngine;
  if (!Engine) return;

  const I18N = {
    en: {
      brand_name: "Mahmoud Kohla",
      brand_sub: "Asset Integrity & FFS",
      nav_calc: "Calculator",
      nav_tips: "Worth Remembering",
      nav_notes: "Technical Notes",
      nav_about: "About",
      hero_kicker: "Engineering Tools & Field Integrity Notes",
      hero_title: "Mahmoud Kohla",
      hero_desc:
        "Practical, code-faithful Fitness-for-Service and tank integrity tools designed for inspection engineers, reliability teams, and turnaround decision-making.",
      hero_cta_calc: "Open API 653 MRT Calculator",
      hero_cta_li: "LinkedIn Profile",
      hero_stat_ffs: "API 579-1 FFS Assessments (L1-L3)",
      hero_stat_ed: "Ed. 5 Add. 3 & 4 (July 2025) + Add. 1 (2018)",
      calc_tag: "Interactive Screening Tool",
      calc_title: "API 653 Tank Bottom MRT Calculator",
      calc_sub:
        "Evaluates Minimum Remaining Thickness (MRT) at next inspection across Bottom Plate, Critical Zone, and Annular Plate with full SI/USC and Edition (2018 vs. July 2025) parity.",
      presets_label: "Generic Presets:",
      preset_1: "Floor - Fail",
      preset_2: "Critical zone (2018 text)",
      preset_3: "Annular Ring (SG < 1.0)",
      grp_basis: "1. Code Basis, Units & Zone",
      lbl_edition: "API 653 Edition Wording (§4.4.5.4)",
      opt_ed_2023: "API 653 Ed. 5, Add. 3 & Add. 4 (July 2025)",
      opt_ed_2018: "API 653 Ed. 5, Add. 1 (2018)",
      ed_hint_2023:
        "Add. 3 and Add. 4 (July 2025): critical-zone minimum is the smaller of 3 mm (0.118 in.) or 50% of lower-shell tmin (§4.3.3.1), and not below 2.5 mm (0.10 in.). 3 mm is half of a 6 mm API 650 bottom excluding CA. Isolated pitting may use Table 4.4 when the tank engineer judges it does not affect integrity.",
      ed_hint_2018:
        "Add. 1 (2018): Critical Zone min = max(2.5 mm, min(0.5 × (t0 − CA_orig), 0.5 × tmin_shell)).",
      lbl_units: "Unit System",
      lbl_zone: "Zone Type",
      opt_zone_bottom: "Bottom plate (Table 4.4)",
      opt_zone_cz: "Critical zone (§4.4.5.4)",
      opt_zone_ann: "Annular plate (§4.4.6)",
      grp_thk: "2. Thickness, Age & Interval",
      lbl_t0: "Nominal t0",
      lbl_rtip: "Min RTip (Product)",
      lbl_rtbc: "Min RTbc (Soil)",
      lbl_age: "Bottom Age (yr)",
      lbl_or: "Next Interval Or (yr)",
      lbl_int_type: "Interval Type (§6.4.2)",
      opt_int_sub: "Subsequent",
      opt_int_init: "Initial (§6.4.2.1.1)",
      lbl_t44: "Table 4.4 Leak Detection / Containment / Lining",
      opt_t44_none: "No detection/containment - 2.54 mm (0.10 in.)",
      opt_t44_detect: "With detection/containment - 1.27 mm (0.05 in.)",
      opt_t44_lining: "Reinforced lining thicker than 1.27 mm (0.05 in.): remaining thickness 1.27 mm (0.05 in.)",
      grp_mit: "3. Coating, CP, MFL & Repairs",
      lbl_coat: "Internal Coating Life (yr)",
      hint_coat: "If Coating Life ≥ Or, StPr = 0",
      lbl_cp: "Effective Cathodic Protection (UPr = 0)",
      lbl_rpb: "Release Prevention Barrier (30 yr cap vs 20 yr)",
      lbl_mfl_chk: "Floor scanned by MFL (4.4.5.1 Note 1)",
      lbl_mfl: "MFL Reporting Threshold",
      lbl_rep_chk: "Welded Patch Plate Repair Applied",
      lbl_patch: "Patch Plate Thickness",
      lbl_rep_rate: "Repaired-Area Rate",
      grp_cz: "4. Critical Zone & Shell Parameters",
      lbl_tmin_shell: "Lower Shell tmin (§4.3.3.1)",
      lbl_t650: "API 650 t650 excl. CA",
      lbl_ca_orig: "Original CA",
      lbl_isolated: "Engineer judged isolated pitting does not affect integrity (§4.4.5.4, 2023)",
      grp_ann: "5. Annular Plate Parameters",
      lbl_sg: "Product Specific Gravity (SG)",
      lbl_ca_ann: "Specified Annular CA",
      lbl_D: "Tank Diameter D",
      lbl_H: "Design Liquid Level H",
      lbl_tshell: "Course 1 Shell t_shell",
      lbl_interp: "Interpolate Table 4.5 on shell stress",
      lbl_t51: "API 650 Table 5.1a (SI) or 5.1b (USC), SG ≥ 1.0",
      res_title: "Evaluation Result",
      btn_copy: "Copy Summary",
      btn_print: "Print Report",
      res_mrt: "Projected MRT at Next Inspection",
      res_limit: "Governing Minimum Limit",
      res_margin: "Thickness Margin (MRT − Limit)",
      res_life: "Est. Remaining Life (Or,max)",
      res_stpr: "Internal Rate StPr",
      res_upr: "Soil-Side Rate UPr",
      res_upr_basis: "UPr Basis",
      res_interval: "Interval check (§6.4.2.2.1 subsequent, §6.4.2.1.1 initial)",
      res_stress: "Shell Stress (Table 4.5 Note b)",
      res_limits_hdr: "Checked Limits Breakdown",
      res_notes_hdr: "API 653 Engineering Notes & Scope",
      disclaimer:
        "Educational / screening aid only. Does not replace a qualified API 653 inspector or the governing code edition. Settlement (Annex B), critical-zone patch limits (9.11.1.1 / 9.11.1.2), leak detection verification, and CP surveys are outside this screening check.",
      tips_tag: "Field Checkpoints",
      tips_title: "Worth Remembering",
      tips_sub:
        "Code points where screening sheets often leave the standard.",
      tip1_t: "Critical Zone & Averaging Ban",
      tip1_b:
        "Within 75 mm (3 in.) of the inside shell edge, averaging bottom thickness is prohibited. Add. 1 (2018): 1/2 (t0 − CA). Add. 3/4 (2023/2025): the smaller of 3 mm (0.118 in.) or 50% of lower-shell tmin (§4.3.3.1), with a floor of 2.5 mm (0.10 in.). 3 mm is half of a 6 mm API 650 bottom excluding CA.",
      tip2_t: "Non-Welded Repairs Add Zero Steel",
      tip2_b:
        "API 653 §4.4.5.6: coatings, caulking, epoxies, and bolting shall not be used to increase RTip or RTbc in the MRT calculation. Non-welded repairs (for example FRP or epoxy) do not add structural thickness (patch = 0).",
      tip3_t: "Critical Zone Patch & Weld Limits",
      tip3_b:
        "Welded lap patches inside the critical zone are capped at 6 mm (1/4 in.) under §9.11.1.2 a) and are prohibited under §9.11.1.2.2 if the covered plate at the internal shell-to-bottom weld toe will fall below §4.4.5/§4.4.6 minimums at the next inspection.",
      tip4_t: "Bulge & Depression Formula Units",
      tip4_b:
        "In API 653 Annex B.3.3, the local bulge/depression limit is BB = 0.37R with BB in inches and R in feet, or BB = 0.031R when both are in millimetres. Never mix metres with 0.031R.",
      tip5_t: "Level 3 FE J-Integral Convergence",
      tip5_b:
        "For FE-based FAD (Method C), verify J-integral / K path independence across contours away from the crack-tip singularity and enforce elastic scaling Je = c·P^2 through the origin.",
      tip6_t: "Mandatory Uncertainty Evaluation",
      tip6_b:
        "API 579-1 Part 9 (§9.3.1.2 and §9.4.4.2) requires a sensitivity analysis, partial safety factors, or a probabilistic treatment in every Level 2 and Level 3 assessment to evaluate input uncertainties.",
      notes_tag: "Knowledge Base",
      notes_title: "Technical Notes & Series",
      notes_sub:
        "Focused code walkthroughs and verification methodologies, strictly code-based and anonymized.",
      ser1_badge: "Available Tool",
      ser1_t: "API 653 Tank Bottom Thickness Screening",
      ser1_b:
        "Unifies Table 4.4, Critical Zone §4.4.5.4 (2018 vs. July 2025 Add. 4), MFL Note 1, and Table 4.5 / API 650 Table 5.1a (SI) or 5.1b (USC) annular checks with deterministic Python-to-JS parity.",
      ser2_badge: "In preparation / Draft",
      ser2_t: "API 579-1 Level 3 FE-Based FAD (Method C)",
      ser2_b:
        "Elastic-plastic vs. elastic J-integral extraction, reference load scaling, crack-tip mesh design, and §9G.3.8 contour convergence checks for complex geometries.",
      ser3_badge: "In preparation / Draft",
      ser3_t: "Part 5 LTA, Part 4 General Metal Loss & Annex 9F",
      ser3_b:
        "Practical checks on Remaining Strength Factor (RSF), Folias factor Mt, Master Curve lower-bound KIc, and avoiding common spreadsheet sign/unit traps.",
      about_tag: "Credentials & Experience",
      about_title: "About & Certifications",
      about_sub:
        "100+ API 579-1 Fitness-for-Service assessments delivered across Levels 1-3, alongside API 510 / 570 / 653 inspection, RBI, and welding engineering.",
      about_li: "Connect on LinkedIn",
      cred_510: "Pressure Vessel Inspector",
      cred_570: "Piping Inspector",
      cred_653: "Aboveground Storage Tank Inspector",
      cred_571: "Corrosion & Materials",
      cred_580: "Risk-Based Inspection",
      cred_cwi: "Certified Welding Inspector",
      cred_ndt: "UT · MT · PT · VT · RT",
      cred_ffs: "Level 1-3 FFS & Abaqus FEA",
      footer_scope: "Asset Integrity & Fitness-for-Service (API 579-1 / API 653)",
      msg_copied: "Calculation summary copied to clipboard.",
      msg_copy_err: "Unable to copy automatically. Please use Print Report.",
      msg_missing_prefix: "Missing required input(s): ",
      msg_pos_err: "Thicknesses, rates, and dimensions cannot be negative. Age, Or, nominal thickness, shell thickness, diameter, liquid level, specific gravity, and t650 must be greater than zero when they are filled. For an annular plate with SG below 1.0, H must be greater than 1 ft (0.3048 m).",
      msg_mfl_missing: "MFL is checked, so the reporting threshold is required (4.4.5.1 Note 1).",
      msg_t650_warn: "§4.4.5.4 prints this term as 3 mm (0.118 in.), which is half of a 6 mm API 650 bottom excluding CA. A t650 below 6 mm is valid only when the API 650 required bottom thickness excluding CA truly is below 6 mm.",
      msg_nolimit: "No limit (zero corrosion rate)",
      msg_coated: "coated (StPr = 0)",
      note_nonwelded:
        "API 653 §4.4.5.6: coatings, caulking, epoxies, and bolting shall not be used to increase RTip or RTbc in the MRT calculation. Non-welded repairs do not add structural thickness (patch = 0).",
      note_911:
        "API 653 §9.11.1.2 a) / §9.11.1.2.2: Critical-zone welded patches are restricted (max 6 mm / 1/4 in. plate and weld-toe thickness rules).",
      ser4_badge: "In preparation / Draft",
      ser4_t: "Beyond the One-Line Formula: Evaluating Storage Tank Bottom Thickness Under API 653",
      ser4_b: "Draft Part 1 on the MRT equation, Table 4.4, the critical-zone term of 3 mm (0.118 in.), and annular Table 4.5 / API 650 Table 5.1a and 5.1b. No facility data.",
      ser5_badge: "In preparation / Draft",
      ser5_t: "When Thickness Is Not Enough: How API 653 Annex B Settlement Rules Decide Tank Bottom Repairs",
      ser5_b: "Draft Part 2 on Annex B.3.3 bulge and depression units and how settlement limits govern repair choices. No facility data.",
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
      note_avg: "Critical zone: averaging of bottom thickness is not permitted; isolated pitting evaluation is for the storage tank engineer (4.4.5.4)",
      note_iso: "Isolated pitting judged not to affect integrity: Table 4.4 used (4.4.5.4, 2023)",
      note_ann: "Annular plate: seismic evaluation is not covered (4.4.6.4); foundation settlement is not covered (Table 4.5 note and Annex B).",
      checklist_ui: "Not calculated here: settlement (Annex B), critical-zone patch limits (9.11.1.1 / 9.11.1.2), leak detection verification, CP survey.",
      lim_t44: "Table 4.4",
      lim_cz: "§4.4.5.4 Critical Zone",
      lim_t45: "§4.4.6.2 Table 4.5 + CA",
      lim_t51: "§4.4.6.3 API 650 Table 5.1a/5.1b + CA",
    },
    ar: {
      brand_name: "محمود كحلة",
      brand_sub: "سلامة الأصول و FFS",
      nav_calc: "الحاسبة",
      nav_tips: "نقاط مهمة للفحص",
      nav_notes: "ملاحظات فنية",
      nav_about: "الاعتمادات والخبرة",
      hero_kicker: "أدوات هندسية وملاحظات ميدانية لسلامة الأصول",
      hero_title: "محمود كحلة",
      hero_desc:
        "أدوات عملية دقيقة ومطابقة للمواصفات في مجال Fitness-for-Service وسلامة الخزانات، مصممة لمهندسي الفحص والموثوقية واتخاذ القرار أثناء الصيانة.",
      hero_cta_calc: "افتح حاسبة API 653 MRT",
      hero_cta_li: "ملف LinkedIn",
      hero_stat_ffs: "تقييم API 579-1 FFS (Levels 1-3)",
      hero_stat_ed: "Ed. 5 Add. 3 & 4 (July 2025) + Add. 1 (2018)",
      calc_tag: "أداة فحص مبدئي تفاعلية",
      calc_title: "حاسبة API 653 Tank Bottom MRT",
      calc_sub:
        "تحسب الحد الأدنى للسمك المتبقي (MRT) عند الفحص القادم لمناطق Bottom Plate و Critical Zone و Annular Plate مع تطابق كامل لوحدات SI/USC وإصدارات (2018 مقابل July 2025).",
      presets_label: "أمثلة جاهزة:",
      preset_1: "Bottom Plate - Fail",
      preset_2: "Critical Zone (صياغة 2018)",
      preset_3: "Annular Ring (SG < 1.0)",
      grp_basis: "1. مرجعية الكود والوحدات والمنطقة",
      lbl_edition: "صياغة إصدار API 653 (§4.4.5.4)",
      opt_ed_2023: "API 653 Ed. 5, Add. 3 & Add. 4 (July 2025)",
      opt_ed_2018: "API 653 Ed. 5, Add. 1 (2018)",
      ed_hint_2023:
        "إصدار Add. 3 و Add. 4 (July 2025): حد Critical Zone هو الأصغر بين \u20663 mm (0.118 in.)\u2069 أو \u206650%\u2069 من tmin للمسار السفلي (§4.3.3.1)، وبحد أدنى \u20662.5 mm (0.10 in.)\u2069. قيمة \u20663 mm\u2069 هي نصف سمك قاع API 650 البالغ \u20666 mm\u2069 بدون CA. يجوز استخدام Table 4.4 إذا حكم مهندس الخزان أن isolated pitting لا تؤثر على السلامة.",
      ed_hint_2018:
        "إصدار Add. 1 (2018): حد Critical Zone = \u2066max(2.5 mm, min(0.5 × (t0 − CA_orig), 0.5 × tmin_shell))\u2069.",
      lbl_units: "نظام الوحدات",
      lbl_zone: "نوع المنطقة (Zone Type)",
      opt_zone_bottom: "Bottom plate (Table 4.4)",
      opt_zone_cz: "Critical zone (§4.4.5.4)",
      opt_zone_ann: "Annular plate (§4.4.6)",
      grp_thk: "2. السمك والعمر وفترة الفحص",
      lbl_t0: "السمك الاسمي t0",
      lbl_rtip: "أقل RTip (Product side)",
      lbl_rtbc: "أقل RTbc (Soil side)",
      lbl_age: "عمر القاع Age (سنة)",
      lbl_or: "الفترة القادمة Or (سنة)",
      lbl_int_type: "نوع الفترة (§6.4.2)",
      opt_int_sub: "Subsequent (دورية)",
      opt_int_init: "Initial (§6.4.2.1.1 - أولية)",
      lbl_t44: "خيارات Table 4.4 (Leak Detection / Containment / Lining)",
      opt_t44_none: "No detection/containment - 2.54 mm (0.10 in.)",
      opt_t44_detect: "With detection/containment - 1.27 mm (0.05 in.)",
      opt_t44_lining: "بطانة مسلحة أسمك من \u20661.27 mm (0.05 in.)\u2069: السمك المتبقي \u20661.27 mm (0.05 in.)\u2069",
      grp_mit: "3. الطلاء و CP و MFL والإصلاحات",
      lbl_coat: "عمر الطلاء الداخلي Coating Life (سنة)",
      hint_coat: "إذا كان \u2066Coating Life ≥ Or\u2069 فإن \u2066StPr = 0\u2069",
      lbl_cp: "حماية كاثودية فعالة Effective CP (UPr = 0)",
      lbl_rpb: "وجود Release Prevention Barrier (سقف 30 سنة بدل 20)",
      lbl_mfl_chk: "تم مسح القاع بـ MFL (4.4.5.1 Note 1)",
      lbl_mfl: "حد حساسية MFL Threshold",
      lbl_rep_chk: "تم عمل رقعة لحام Welded Patch Plate",
      lbl_patch: "سمك الرقعة Patch Thickness",
      lbl_rep_rate: "معدل تآكل منطقة الإصلاح Repaired Rate",
      grp_cz: "4. معاملات Critical Zone والـ Shell",
      lbl_tmin_shell: "الحد الأدنى لسمك Course 1 tmin_shell (§4.3.3.1)",
      lbl_t650: "سمك API 650 t650 بدون CA",
      lbl_ca_orig: "سماحية التآكل الأصلية Original CA",
      lbl_isolated: "حكم مهندس الخزان أن isolated pitting لا تؤثر على السلامة (§4.4.5.4, 2023)",
      grp_ann: "5. معاملات Annular Plate",
      lbl_sg: "الكثافة النوعية للمنتج SG",
      lbl_ca_ann: "سماحية التآكل المحددة CA_annular",
      lbl_D: "قطر الخزان D",
      lbl_H: "ارتفاع السائل التصميمي H",
      lbl_tshell: "سمك Course 1 Shell t_shell",
      lbl_interp: "تطبيق Interpolation في Table 4.5 حسب إجهاد الـ Shell",
      lbl_t51: "سمك API 650 Table 5.1a (SI) أو 5.1b (USC) عند \u2066SG ≥ 1.0\u2069",
      res_title: "نتيجة التقييم",
      btn_copy: "نسخ الملخص",
      btn_print: "طباعة التقرير",
      res_mrt: "السمك المتوقع MRT عند الفحص القادم",
      res_limit: "الحد الأدنى الحاكم (Governing Limit)",
      res_margin: "الهامش (MRT − Limit)",
      res_life: "العمر المتبقي التقديري (Or,max)",
      res_stpr: "معدل التآكل الداخلي StPr",
      res_upr: "معدل تآكل التربة UPr",
      res_upr_basis: "أساس حساب UPr",
      res_interval: "فحص الفترة (§6.4.2.2.1 اللاحقة، §6.4.2.1.1 الأولية)",
      res_stress: "إجهاد الـ Shell (Table 4.5 Note b)",
      res_limits_hdr: "تفصيل الحدود التي تم فحصها",
      res_notes_hdr: "ملاحظات API 653 ونطاق الحساب",
      disclaimer:
        "أداة تعليمية وفحص مبدئي فقط، ولا تُغني عن مفتش API 653 معتمد أو مراجعة الإصدار الساري من الكود. فحوصات الهبوط (Annex B) وقيود الرقع في Critical Zone (9.11.1.1 / 9.11.1.2) والتحقق من Leak Detection ومسح CP خارج نطاق هذه الحاسبة.",
      tips_tag: "نقاط ميدانية حاسمة",
      tips_title: "نقاط مهمة للفحص",
      tips_sub:
        "تفاصيل دقيقة في API 653 و API 579-1 غالباً ما تسبب أخطاء في جداول الحساب المعتادة.",
      tip1_t: "منطقة Critical Zone ومنع حساب المتوسط",
      tip1_b:
        "داخل مسافة \u206675 mm (3 in.)\u2069 من الحافة الداخلية للـ Shell يُمنع حساب متوسط سمك الألواح. Add. 1 (2018): \u20661/2 (t0 − CA)\u2069. Add. 3/4 (2023/2025): الأصغر بين \u20663 mm (0.118 in.)\u2069 أو \u206650%\u2069 من tmin للمسار السفلي (§4.3.3.1)، بحد أدنى \u20662.5 mm (0.10 in.)\u2069. قيمة \u20663 mm\u2069 هي نصف سمك قاع API 650 البالغ \u20666 mm\u2069 بدون CA.",
      tip2_t: "الإصلاحات غير الملحومة لا تضيف سمكاً إنشائياً",
      tip2_b:
        "API 653 §4.4.5.6: الطلاء ومواد الحشو (caulking) وepoxy والربط بالمسامير لا تُستخدم لزيادة RTip أو RTbc في حساب MRT. الإصلاحات غير الملحومة لا تضيف سمكاً إنشائياً (patch = 0).",
      tip3_t: "قيود رقع اللحام داخل Critical Zone",
      tip3_b:
        "رقع اللحام داخل Critical Zone حدها الأقصى 6 mm (1/4 in.) وفق §9.11.1.2 a)، وتُمنع وفق §9.11.1.2.2 إذا كان سمك اللوح المغطى عند toe لحام الـ shell-to-bottom سينزل عن حدود §4.4.5/§4.4.6 عند الفحص القادم.",
      tip4_t: "وحدات معادلة Bulge و Depression (B.3.3)",
      tip4_b:
        "في API 653 Annex B.3.3 الحد المسموح للـ bulge أو depression هو \u2066BB = 0.37R\u2069 (حيث BB بالـ in. و R بالـ ft) أو \u2066BB = 0.031R\u2069 (كلاهما بالـ mm). لا تخلط الأمتار مع \u20660.031R\u2069.",
      tip5_t: "تقارب المسارات في Level 3 FE J-Integral",
      tip5_b:
        "في تحليل FAD بالـ FEA (Method C) تحقق من ثبات J-integral / K عبر المسارات بعيداً عن crack-tip singularity وتأكد من تناسب Je = c·P^2 ماراً بنقطة الأصل وفق §9G.3.8.",
      tip6_t: "إلزامية تقييم عدم اليقين في Part 9",
      tip6_b:
        "يُلزم API 579-1 Part 9 (§9.3.1.2 و §9.4.4.2) باستخدام sensitivity analysis أو partial safety factors أو probabilistic treatment في كل تقييم Level 2 و Level 3 لتقييم عدم اليقين في المدخلات.",
      notes_tag: "قاعدة المعرفة",
      notes_title: "ملاحظات فنية وسلاسل قادمة",
      notes_sub:
        "شروحات مركزة ومنهجيات تحقق مبنية بالكامل على الأكواد الهندسية دون أي بيانات تعريفية.",
      ser1_badge: "أداة متاحة",
      ser1_t: "فحص سمك قاع الخزان وفق API 653",
      ser1_b:
        "تجمع بين Table 4.4 و Critical Zone §4.4.5.4 (2018 مقابل Add. 4 July 2025) و MFL Note 1 وفحص Annular (Table 4.5 / API 650 Table 5.1a أو 5.1b) بتطابق كامل بين Python و JavaScript.",
      ser2_badge: "قيد الإعداد / مسودة",
      ser2_t: "منحنى FAD بالـ FEA في API 579-1 Level 3 (Method C)",
      ser2_b:
        "استخراج J-integral المرن واللدن، ومعايرة حمل المرجع، وتصميم شبكة طرف الشرخ، وفحص تقارب المسارات §9G.3.8 للأشكال الهندسية المعقدة.",
      ser3_badge: "قيد الإعداد / مسودة",
      ser3_t: "فحص Part 5 LTA و Part 4 General Metal Loss و Annex 9F",
      ser3_b:
        "مراجعات عملية لمعامل RSF ومعامل Folias (Mt) وحدود Master Curve KIc وتجنب الأخطاء الشائعة في الوحدات والإشارات.",
      about_tag: "الاعتمادات والخبرة",
      about_title: "نبذة والشهادات المهنية",
      about_sub:
        "تنفيذ أكثر من 100 تقييم API 579-1 Fitness-for-Service عبر المستويات Levels 1-3، إلى جانب فحص API 510 / 570 / 653 و RBI وهندسة اللحام.",
      about_li: "تواصل عبر LinkedIn",
      cred_510: "مفتش أوعية ضغط",
      cred_570: "مفتش أنابيب",
      cred_653: "مفتش خزانات تخزين",
      cred_571: "تآكل ومواد",
      cred_580: "فحص مبني على المخاطر (RBI)",
      cred_cwi: "مفتش لحام معتمد",
      cred_ndt: "UT · MT · PT · VT · RT",
      cred_ffs: "Level 1-3 FFS & Abaqus FEA",
      footer_scope: "سلامة الأصول وتقييم الصلاحية للخدمة (API 579-1 / API 653)",
      msg_copied: "تم نسخ ملخص الحساب إلى الحافظة.",
      msg_copy_err: "تعذر النسخ التلقائي. يرجى استخدام زر الطباعة.",
      msg_missing_prefix: "مدخلات مطلوبة ناقصة: ",
      msg_pos_err: "لا يجوز أن تكون السموك أو المعدلات أو الأبعاد سالبة. العمر Or والسمك الاسمي وسمك الـ shell والقطر ومنسوب السائل وSG وt650 يجب أن تكون أكبر من صفر عندما تُملأ. للوح الـ annular عند SG أقل من 1.0 يجب أن يكون H أكبر من 1 ft (0.3048 m).",
      msg_mfl_missing: "تم تفعيل MFL، لذلك حد الإبلاغ مطلوب (4.4.5.1 Note 1).",
      msg_t650_warn: "تنص §4.4.5.4 على هذا الحد بقيمة 3 mm (0.118 in.)، وهي نصف سمك قاع API 650 البالغ 6 mm بدون CA. قيمة t650 الأقل من 6 mm صحيحة فقط إذا كان السمك المطلوب وفق API 650 بدون CA أقل من 6 mm فعلاً.",
      msg_nolimit: "لا يوجد حد (معدل التآكل = 0)",
      msg_coated: "مطلي (StPr = 0)",
      note_nonwelded:
        "API 653 §4.4.5.6: الطلاء ومواد الحشو (caulking) وepoxy والربط بالمسامير لا تُستخدم لزيادة RTip أو RTbc في حساب MRT. الإصلاحات غير الملحومة لا تضيف سمكاً إنشائياً (patch = 0).",
      note_911:
        "API 653 §9.11.1.2 a) / §9.11.1.2.2: رقع اللحام داخل Critical Zone مقيدة بحد أقصى 6 mm (1/4 in.) وقواعد سمك اللوح عند toe لحام الـ shell-to-bottom.",
      ser4_badge: "قيد الإعداد / مسودة",
      ser4_t: "ما بعد المعادلة ذات السطر الواحد: تقييم سمك قاع الخزان وفق API 653",
      ser4_b: "مسودة الجزء الأول عن معادلة MRT وTable 4.4 وحد Critical Zone البالغ 3 mm (0.118 in.) وفحص Annular في Table 4.5 وAPI 650 Table 5.1a و5.1b. دون أي بيانات منشأة.",
      ser5_badge: "قيد الإعداد / مسودة",
      ser5_t: "حين لا يكفي السمك: كيف تقرر قواعد الهبوط في API 653 Annex B إصلاح قاع الخزان",
      ser5_b: "مسودة الجزء الثاني عن وحدات الانتفاخ والانخفاض في Annex B.3.3 وكيف تحكم حدود الهبوط خيارات الإصلاح. دون أي بيانات منشأة.",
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
      lim_cz: "§4.4.5.4 Critical Zone",
      lim_t45: "§4.4.6.2 Table 4.5 + CA",
      lim_t51: "§4.4.6.3 API 650 Table 5.1a/5.1b + CA",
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

  const $ = (id) => document.getElementById(id);

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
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
        el.textContent = I18N[currentLang][key];
      }
    });

    updateEditionHint();
    recalculate();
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
    document.querySelectorAll(".btn-preset").forEach((b) => {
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
        "Interval (§6.4.2.2.1 / §6.4.2.1.1): " + displayInterval(r.interval)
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

  document.querySelectorAll(".btn-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyPreset(btn.getAttribute("data-preset"));
    });
  });

  $("mrtForm").addEventListener("input", recalculate);
  $("mrtForm").addEventListener("change", recalculate);
  $("copyBtn").addEventListener("click", copySummary);
  $("printBtn").addEventListener("click", () => window.print());

  // Initialize
  applyPreset("floor_fail");
  applyLanguage(currentLang);
})();
