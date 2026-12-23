/* Arabic wording for the notes of the L_msd and nozzle calculators.
 * Built from the result codes and numbers. The engines stay in English. */
(function (root) {
  "use strict";

  const RTL = "\u200f";
  // Short values stay on one line.
  const iso = (x) => "\u2066" + (x.length < 25 ? x.replace(/ /g, "\u00a0") : x) + "\u2069";

  const D_BASIS = {
    cylinder: iso("D_eff = D") + ": القطر الداخلي للغلاف بعد التآكل، أي " + iso("D_i + 2*(LOSS + FCA)") + " أو القطر المتآكل المُدخل.",
    cone: iso("D_eff = D / cos(alpha)") + ": القطر الداخلي للمخروط عند العيب مقسومًا على " + iso("cos(alpha)") + ".",
    sphere: iso("D_eff = D = 2*R") + ": القطر الداخلي للكرة بعد التآكل.",
    formed_head: iso("D_eff = D") + ": القطر الداخلي عند الجزء المستقيم أو خط اللحام، أو " + iso("2*L_crown / K_c*D_c") + " للجزء الأوسط من الرأس.",
    piping: iso("D_eff = D") + ": القطر الداخلي للأنبوب بعد التآكل.",
  };

  const DISC = {
    head_to_shell: "لحام الرأس مع الغلاف",
    cone_to_cylinder: "وصلة المخروط بالأسطوانة",
    stiffening_ring: "حلقة التقوية",
    support: "الركيزة أو التنورة أو الأرجل",
    flange_tubesheet: "الفلنجة أو لوح الأنابيب",
    piping_fitting: "الكوع أو التفرع أو المخفض",
    nozzle: "الفوهة أو الفتحة",
  };

  const WITHIN = {
    head_to_shell:
      "راجع المسافات في " + iso("Fig. 5.5") + " والبند " + iso("Para. 5.2.6(d)") + ". إذا كان الفقد داخل منطقة الانحناء (knuckle) لرأس إهليلجي (خارج " + iso("0.8*D") +
      ") أو رأس توريسفيري أو توريكوني، فمعادلات " + iso("Part 5 Level 1/2") + " لا تنطبق، ويلزم " + iso("Annex 2C") + " أو تحليل " + iso("Part 5 Level 3 FEA") + ".",
    cone_to_cylinder:
      "طبّق " + iso("Para. 4.3.3.4(b)") + " و" + iso("Para. 4.4.3.3(a)(2)(i)") + " مع نطاقات متوسط السمك في " + iso("Figure 4.14") +
      ": عند الطرف الصغير " + iso("Lv = 0.78*sqrt(Rs*ts)") + " أو " + iso("0.78*sqrt(Rs*tco)") + "، وعند الطرف الكبير " + iso("Lv = 1.0*sqrt(RL*tco)") + " أو " + iso("1.0*sqrt(RL*tL)") +
      ". احسب المتوسط على " + iso("min[L, Lv]") + "، وافحص تقوية الوصلة حسب " + iso("Annex 2C Para. 2C.3.5") + " أو بتحليل " + iso("Level 3 FEA") + ".",
    stiffening_ring:
      "تحقق هل تعمل الحلقة كانقطاع إنشائي حسب " + iso("Fig. 4.18 Note 1") + "، وطبّق " + iso("Para. 4.3.3.4(f)") + " و" + iso("Para. 4.4.3.3(a)(2)(v)") +
      " بمتوسط على " + iso("min[L, Lv]") + "، وافحص تحمل الضغط الخارجي والانبعاج.",
    support:
      "أحمال الركيزة الموضعية من انحناء وقص ورد فعل تتداخل مع فقد المعدن (" + iso("Fig. 4.6 Note 3 / Fig. 5.5 Note 2") + "). قيّم الأحمال الإضافية حسب " +
      iso("Para. 4.4.4.4") + " أو بتحليل " + iso("Part 5 Level 3 FEA") + " أو بتحليل أحمال موضعية.",
    flange_tubesheet:
      "طبّق " + iso("Para. 4.3.3.4(c)-(e)") + " و" + iso("Para. 4.4.3.3(a)(2)(ii)-(iv)") + ": الفلنجة " + iso("Fig. 4.15 (Lvh, Lvf)") + "، والرأس المسطح " +
      iso("Fig. 4.16 (Lv = 1.0*sqrt(R*tv))") + "، ولوح الأنابيب " + iso("Fig. 4.17 (Lv = 2.5*sqrt(R*tv))") + "، بمتوسط على " + iso("min[L, Lv]") + ".",
    piping_fitting:
      "احسب تغيّر المرونة ومعامل " + iso("SIF") + " في تحليل إجهادات الأنابيب (" + iso("Para. 4.4.3.3(a)(3)") + ") حسب " + iso("Para. 4.4.4.4") + " و" + iso("Para. 5.4.3.4") +
      "، أو استخدم " + iso("Annex 2C Para. 2C.5.7") + " للتفرعات، أو تحليل " + iso("Part 5 Level 3 FEA") + ".",
    nozzle:
      "افتح الوضع B لتعرف هل يوجد أي فقد داخل نطاق التقوية في " + iso("Figure 4.13") + ". داخل النطاق استخدم " + iso("Part 4 Level 2") + " مع " + iso("Para. 4.4.3.3(a)(1)") + " و" + iso("Annex 2C") +
      ". خارجه خفّض ضغط التشغيل المسموح (rerate) أو أصلح أو نفّذ تقييم " + iso("Level 3") + ".",
  };

  const REPAD =
    "حدود نطاق " + iso("Figure 4.13") + " هي " + iso("L_v") + " و" + iso("L_no") + " و" + iso("L_ni") + "، وليست حافة لوح التقوية. الفقد الذي يعبر حد النطاق يحتاج الفحصين معًا.";
  const NO_AVG =
    "لا تحسب المتوسط على " + iso("min[L, L_v]") + " هنا. البند " + iso("Para. 4.4.3.3(a)(2)") + " يخص المخاريط والفلنجات والرؤوس المسطحة وألواح الأنابيب والحلقات، ولا يخص الفقد خارج نطاق الفوهة.";
  const SELECTED_PART = "متوسط نطاق الفوهة لا ينطبق هنا. استخدم قواعد المتوسط الخاصة بالجزء (Part) المختار.";
  const MET = "يمكن استخدام " + iso("Part 5 Level 1") + " أو " + iso("Level 2") + " إذا تحققت باقي حدوده. ويبقى " + iso("Part 4") + " متاحًا للفقد العام.";
  const NOT_MET =
    "شروط " + iso("Part 5 Level 1") + " و" + iso("Level 2") + " غير متحققة. خفّض ضغط التشغيل المسموح (rerate) أو أصلح أو نفّذ تقييم " + iso("Level 3") + ". ويبقى " + iso("Part 4") + " متاحًا للفقد العام.";

  const len = (v, r) => v.toFixed(2) + " " + r.length_unit;

  function averaging(r, inside, met) {
    if (!inside) return met ? SELECTED_PART : NO_AVG;
    const span = r.l_avg_horizontal != null
      ? iso("min[L, L_v] = " + len(r.l_avg_horizontal, r))
      : iso("min[L, L_v]") + " (" + iso("L_v = " + len(r.l_v, r)) + ")";
    return "احسب متوسط السمك داخل النطاق على " + span + "، ثم افحص التقوية ومسار حمل اللحام وأقل سمك مقاس.";
  }

  const api = {
    generalCheck: (r) => RTL + iso(r.is_remote ? "s >= L_msd" : "s < L_msd") + (r.is_remote ? " (بعيد)" : " (داخل منطقة التأثير)") + "، " + iso("s/L_msd = " + r.s_over_lmsd.toFixed(2)),
    dBasis: (r) => RTL + D_BASIS[r.component_type],
    generalAction: function (r) {
      const s = iso("s = " + len(r.s_distance, r));
      const l = iso("L_msd = " + len(r.l_msd, r));
      const q = iso("s / L_msd = " + r.s_over_lmsd.toFixed(2));
      if (r.is_remote) {
        return RTL + "الفقد بعيد عن " + DISC[r.discontinuity_type] + ": " + s + "، و" + l + "، والنسبة " + q +
          ". شرط المسافة في " + iso("Part 5") + " متحقق. أكمل بتقييم " + iso("Part 4") + " أو " + iso("Part 5") + " " + iso("Level 1/2") + " مع مراعاة باقي حدود الجزء المختار." +
          (r.discontinuity_type === "nozzle" ? " للفوهات، تأكد أولًا من الوضع B أنه لا يوجد فقد داخل نطاق " + iso("Figure 4.13") + "." : "");
      }
      return RTL + "الفقد قريب من " + DISC[r.discontinuity_type] + ": " + s + " أقل من " + l + "، والنسبة " + q +
        ". شروط " + iso("Part 5 Level 1") + " و" + iso("Level 2") + " غير متحققة (" + iso("Eq. 5.10") + "). " + WITHIN[r.discontinuity_type];
    },
    flowAction: function (r) {
      if (r.gate_2_in_box) {
        return RTL + "السؤال 1: الفقد داخل نطاق " + iso("Figure 4.13") + " (" + iso("L_v = " + len(r.l_v, r)) + "، " + iso("L_no = " + len(r.l_no, r)) + "، " + iso("L_ni = " + len(r.l_ni, r)) +
          "). استخدم " + iso("Part 4 Level 2") + " حسب " + iso("Para. 4.4.3.3(a)(1)") + " مع " + iso("Annex 2C") + ".";
      }
      return RTL + "السؤال 1: الفقد خارج نطاق " + iso("Figure 4.13") + ". السؤال 2: " + iso("s = " + len(r.s_distance, r)) +
        (r.gate_1_remote ? " تحقق شرط " : " أقل من ") + iso("L_msd = " + len(r.l_msd, r)) + ". " + (r.gate_1_remote ? MET : NOT_MET);
    },
    flowAveraging: (r) => RTL + averaging(r, r.gate_2_in_box, r.gate_1_remote) + " يبدأ " + iso("L_v") + " من محور الفوهة، والامتداد على الغلاف بعد القطر الخارجي للفوهة هو " +
      iso(len(r.shell_box_ext, r)) + " (" + iso("L_v = " + len(r.l_v, r)) + "). إذا كانت " + iso("s") + " مقاسة من لحام لوح التقوية، فأدخل المسافة من المحور.",
    repad: () => RTL + REPAD,
    nozzlePath: (r) => RTL + (r.in_reinforcement_zone ? "داخل النطاق: " + iso("Part 4 Level 2 + Annex 2C") : r.is_remote ? "خارج النطاق والمسافة كافية" : "خارج النطاق والمسافة غير كافية"),
    nozzleAction: function (r) {
      if (r.in_reinforcement_zone) {
        return RTL + "الفقد داخل نطاق " + iso("Figure 4.13") + ". استخدم " + iso("Part 4 Level 2") + " حسب " + iso("Para. 4.4.3.3(a)(1)") + " مع فحص المساحة ومسار حمل اللحام في " + iso("Annex 2C") + ".";
      }
      return RTL + "الفقد خارج نطاق " + iso("Figure 4.13") + "، والمسافة " + iso("d_weld = " + len(r.d_weld, r)) +
        (r.is_remote ? " تحقق شرط " : " أقل من ") + iso("L_msd = " + len(r.l_msd, r)) + ". " + (r.is_remote ? MET : NOT_MET);
    },
    nozzleAveraging: (r) => RTL + averaging(r, r.in_reinforcement_zone, r.is_remote),
    openingLimit: function (r, dC) {
      if (r.opening_limit_max == null) return RTL + "لا يوجد حد لمقاس الفتحة في الغلاف الكروي أو الرأس المشكّل، " + iso("Para. 2C.3.4.2(a)(3)") + ".";
      return RTL + "حد مقاس الفتحة، " + iso("Para. 2C.3.4.2(a)(2)") + ": " + iso("d_c = " + len(dC, r)) + (r.opening_limit_ok ? " ضمن الحد " : " أكبر من الحد ") + iso(len(r.opening_limit_max, r)) +
        (r.opening_limit_ok ? "." : ". يُنصح باستخدام " + iso("VIII-2 Part 4.5") + " أو التصميم بالتحليل " + iso("VIII-2 Part 5") + ".");
    },
    weldPath: (r) => RTL + "فحص مسار حمل اللحام (" + iso("Para. 2C.3.4.3, Figures 2C.6 and 2C.7") + "): " + (r.has_pad
      ? "إلزامي للفوهات ذات لوح التقوية، ويشمل المسارات " + iso("1-1, 2-2, 3-3") + "."
      : "الفوهات دون لوح تقوية معفاة حسب " + iso("VIII-1 UW-15(b)(1)") + " فقط إذا كانت اللحامات غير متآكلة. حُسبت سعة المسارات هنا كفحص أولي لحالة التآكل."),
    piping: () => RTL + "تقوية التفرع حسب " + iso("API 579-1 (2021) Para. 2C.5.7 / ASME B31.3") + ": تحقق من السمك المطلوب للأنبوب الرئيسي والفرع، " + iso("t_h") + " و" + iso("t_b") + "، حسب " + iso("Para. 2C.5.3") + ".",
    shellDeficit: () => RTL + "قيمة " + iso("A1") + " قبل التصحيح سالبة (" + iso("Eq. 2C.104") + "): سمك الغلاف المتآكل أقل من " + iso("F*t_r") + ". اعتُبرت مساهمة " + iso("A1") + " صفرًا. راجع سمك الغلاف الموضعي و" + iso("MAWP") + ".",
  };

  root.CalcNotesAr = api;
}(typeof globalThis !== "undefined" ? globalThis : this));
