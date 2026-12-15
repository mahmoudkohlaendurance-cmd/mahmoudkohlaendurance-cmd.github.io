(function () {
  function boot() {
    var root = document.getElementById("main"), PW = window.PAST_WORK;
    if (!root || !PW || !Array.isArray(PW.items)) return;
    var items = PW.items.filter(function (it) { return it && it.id; }), byId = {}, st = { q: "", type: "", cat: "", mech: "", code: "", y: 0, ret: "#all", arm: false };
    items.forEach(function (it) { byId[it.id] = it; });
    var MECH = [
      {id:"heat",en:"Heat exposure",ar:"التعرض للحرارة"},
      {id:"dimension",en:"Thickness below design or drawing",ar:"سماكة أقل من التصميم أو الرسم"},
      {id:"review",en:"Creep assessment pending",ar:"الزحف قيد التحقق"},
      { id: "hydrogen", en: "Hydrogen damage", ar: "تلف الهيدروجين", k: ["hydrogen", "htha", "hic", "sohic", "blister", "embrittle", "هيدروجين"] },
      { id: "creep", en: "Creep", ar: "الزحف", k: ["creep", "زحف"] },
      { id: "fatigue", en: "Fatigue", ar: "الكلال", k: ["fatigue", "cyclic", "كلال"] },
      { id: "crack", en: "Cracking and fracture", ar: "التشقق والكسر", k: ["crack", "fracture", "scc", "fissure", "brittle", "تشقق", "شروخ", "شرخ"] },
      { id: "loss", en: "Metal loss and corrosion", ar: "فقد المعدن والتآكل", k: ["corrosion", "thinning", "erosion", "wastage", "pitting", "metal loss", "lta", "تآكل", "ترقق"] },
      { id: "weld", en: "Weld and fabrication", ar: "اللحام والتصنيع", k: ["weld", "fabrication", "misalign", "hardness", "لحام"] },
      { id: "distort", en: "Distortion and stability", ar: "التشوه والاتزان", k: ["buckl", "denting", "dents", "gouge", "distort", "deform", "collapse", "ovality", "انبعاج", "تشوه"] },
      { id: "other", en: "Other or unstated", ar: "أخرى أو غير مذكورة", k: [] }
    ];
    var CATS = {filter:["Filters","المرشحات"], "pressure-vessel": ["Pressure vessels", "أوعية الضغط"], vessel: ["Vessels", "الأوعية"], piping: ["Piping", "المواسير"], pipeline: ["Pipelines", "خطوط الأنابيب"], tank: ["Tanks", "الخزانات"], "storage-tank": ["Storage tanks", "خزانات التخزين"], "heat-exchanger": ["Heat exchangers", "المبادلات الحرارية"], exchanger: ["Exchangers", "المبادلات"], boiler: ["Boilers", "الغلايات"], reactor: ["Reactors", "المفاعلات"], column: ["Columns", "الأبراج"], "fired-heater": ["Fired heaters", "الأفران"], heater: ["Heaters", "السخانات"], sphere: ["Spheres", "الأوعية الكروية"], drum: ["Drums", "الأوعية الأسطوانية"], other: ["Other", "أخرى"] };
    var TYPES = { FFS: ["Fitness-for-service assessment", "تقييم الصلاحية للخدمة"], IR: ["Inspection report", "تقرير فحص"], MS: ["Repair method statement", "منهجية الإصلاح"] };
    var CH = [["Engineering problem", "المشكلة الهندسية"], ["What complicates the assessment?", "ما الذي يعقّد التقييم؟"], ["Inspection evidence", "أدلة الفحص"], ["Work method and assessment basis", "منهجية العمل وأساس التقييم"], ["Analysis and results", "التحليل والنتائج"], ["Conclusions and recommendations", "الاستنتاجات والتوصيات"], ["Engineering value", "القيمة الهندسية"]];
    function L() { return /ar/i.test(document.documentElement.lang || "") ? "ar" : "en"; }
    function ui(k) {
      var t = {
        eye: ["Engineering record", "سجل هندسي"],
        h1: ["Past work", "أعمال سابقة"],
        lede: ["Selected mechanical integrity work in fitness-for-service assessment, fracture mechanics and finite element analysis.", "أعمال مختارة في السلامة الميكانيكية، محورها تقييم الصلاحية للخدمة وميكانيكا الكسر وتحليل العناصر المحدودة."],
        jump: ["Jump to search", "انتقل إلى البحث"],
        read: ["Read the case study", "اقرأ دراسة الحالة"],
        prev: ["Previous", "السابق"],
        next: ["Next", "التالي"],
        back: ["Back to the library", "العودة إلى المكتبة"],
        search: ["Search cases, equipment, or damage mechanisms.", "ابحث في الحالات أو المعدات أو آليات التلف."],
        all: ["All", "الكل"],
        type: ["Type", "النوع"],
        cat: ["Equipment category", "فئة المعدة"],
        mech: ["Mechanism", "آلية التلف"],
        code: ["Code", "المعيار"],
        reset: ["Reset", "إعادة الضبط"],
        none: ["No record matches these filters.", "لا يوجد سجل مطابق لهذه التصفية."],
        miss: ["Awaiting verification.", "بانتظار التحقق."],
        alt: ["Shown from the other language. This language is awaiting verification.", "معروض من اللغة الأخرى. هذه اللغة بانتظار التحقق."],
        notice: ["Historical cases · Service and inspection intervals withheld for confidentiality", "حالات سابقة · حُجبت مدد التشغيل والفحص للسرية"],
        nofeat: ["No featured records.", "لا توجد أعمال مختارة."],
        empty: ["No records.", "لا توجد سجلات."],
        equip: ["Equipment", "المعدة"],
        codes: ["Codes", "المعايير"],
        mechanism: ["Mechanism", "آلية التلف"],
        mechLine: ["Damage mechanism: ", "آلية التلف: "],
        method: ["Method — Awaiting verification.", "المنهجية — بانتظار التحقق."],
        basis: ["Basis — Awaiting verification.", "أساس التقييم — بانتظار التحقق."],
        insight: ["Insight — Awaiting verification.", "الخلاصة — بانتظار التحقق."],
        delivered: ["Deliverable — Awaiting verification.", "المخرج — بانتظار التحقق."],
        end: ["Return to the library", "العودة إلى المكتبة"]
      };
      return t[k][L() === "ar" ? 1 : 0];
    }
    function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
    function norm(s) { return String(s || "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[\u064B-\u0652]/g, ""); }
    function empty(v) {
      if (v == null || v === "") return true;
      if (Array.isArray(v)) return !v.some(function (x) { return !empty(x); });
      if (typeof v === "object") return !Object.keys(v).length;
      return false;
    }
    function asText(v) {
      if (v == null || v === "") return "";
      if (typeof v !== "object") return String(v);
      if (Array.isArray(v)) return v.map(asText).filter(Boolean).join(" · ");
      return Object.keys(v).map(function (k) { return k + ": " + asText(v[k]); }).join("؛ ");
    }
    function rich(v) {
      if (empty(v)) return "<p>" + esc(ui("miss")) + "</p>";
      if (typeof v !== "object") return "<p>" + technical(v) + "</p>";
      var rows = (Array.isArray(v) ? v : Object.keys(v).map(function (k) { return k + ": " + asText(v[k]); })).map(asText).filter(function (s) { return String(s).trim(); });
      return rows.length ? "<ol>" + rows.map(function (s) { return "<li>" + technical(s) + "</li>"; }).join("") + "</ol>" : "<p>" + esc(ui("miss")) + "</p>";
    }
    function pick(it, key) {
      var a = it[key + "_" + L()], b = it[key + "_" + (L() === "ar" ? "en" : "ar")];
      if (!empty(a)) return { v: a, alt: false };
      if (!empty(b)) return { v: b, alt: true };
      return { v: "", alt: false };
    }
    function show(it, key) { var p = pick(it, key); return empty(p.v) ? "<p>" + esc(ui("miss")) + "</p>" : rich(p.v) + (p.alt ? "<p>" + esc(ui("alt")) + "</p>" : ""); }
    function text(it, key) { var p = pick(it, key); return { t: empty(p.v) ? "" : asText(p.v), alt: p.alt }; }
    function typeLabel(tp) { var p = TYPES[tp]; return p ? p[L() === "ar" ? 1 : 0] : (tp || ui("miss")); }
    function catLabel(slug) { if (!slug) return ""; var p = CATS[slug]; return p ? p[L() === "ar" ? 1 : 0] : String(slug).replace(/-/g, " "); }
    function codes(it) { var c = it.codes; c = Array.isArray(c) ? c.filter(Boolean) : (c ? [String(c)] : []); return c.indexOf("API 579-1") < 0 ? c : c.filter(function (x) { return x !== "API 579"; }); }
    function num(n) { return (n < 10 ? "0" : "") + n; }
    function href(id) { return "#" + encodeURIComponent(id); }

function groupOf(it) {
  return it.group || "other";
}
function hashId() {
  try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ""; }
}
function technical(s) {
  return ["API 579-1/ASME FFS-1", "API RP 573", "ASME Section VIII Division 1", "PCC-2", "API 653", "API 510", "ASME Section IX", "9G", "2C"].reduce((t, n) => t.split(n).join("<bdi dir=ltr>" + n + "</bdi>"), esc(s));
}
function searchTerms(it) { return [it.mechanism_ar, ...(it.figures || []).flatMap(f => [f.caption_ar, f.caption_en])]; }

    function gLabel(id) { var g = MECH.filter(function (x) { return x.id === id; })[0]; return g ? g[L()] : id; }
    function basisOf(it) {
      var keyed = it["basis_" + L()], other = it["basis_" + (L() === "ar" ? "en" : "ar")], b = it.basis;
      if (!empty(keyed)) return { v: keyed, alt: false };
      if (!empty(other)) return { v: other, alt: true };
      if (b && typeof b === "object" && !Array.isArray(b) && Object.keys(b).every(function (k) { return k === "en" || k === "ar"; })) {
        if (!empty(b[L()])) return { v: b[L()], alt: false };
        if (!empty(b.en) || !empty(b.ar)) return { v: b[L()] || b.en || b.ar, alt: empty(b[L()]) };
      }
      return { v: b, alt: false };
    }
    function blob(it) {
      var p = [it.id, it.type, it.category, it.mechanism_en, codes(it).join(" "), catLabel(it.category), typeLabel(it.type), asText(it.basis)];
      ["title", "equipment", "hook", "summary", "challenge", "deliverable", "insight", "results", "recommendations", "evidence", "approach"].forEach(function (k) {
        p.push(asText(it[k + "_en"]), asText(it[k + "_ar"]));
      });
      return norm(p.concat(searchTerms(it),[it.outcome_en,it.outcome_ar,gLabel(groupOf(it))]).filter(Boolean).join("\n"));
    }
    function filtered() {
      var q = norm(st.q.trim());
      return items.filter(function (it) {
        if (st.type && it.type !== st.type) return false;
        if (st.cat && it.category !== st.cat) return false;
        if (st.mech && groupOf(it) !== st.mech) return false;
        if (st.code && codes(it).indexOf(st.code) < 0) return false;
        return !q || blob(it).indexOf(q) >= 0;
      });
    }
    function featured() {
      var out = [], seen = {};
      (Array.isArray(PW.featured) ? PW.featured : []).forEach(function (id) { if (byId[id] && !seen[id]) { seen[id] = 1; out.push(byId[id]); } });
      return out;
    }
    function card(it, i, cls) {
      var hook = text(it, "hook"), title = text(it, "title").t || it.id, tag = cls === "lead" ? "h2" : "h3";
      var blurb = hook.t && hook.t.trim() !== String(title).trim() ? hook.t : ui("miss");
      return "<a class=\"" + cls + "\" href=\"" + href(it.id) + "\"><span class=\"num\">" + num(i) + "</span>" + (cls === "pick" ? "<span class=\"eyebrow\">" + esc(catLabel(it.category) || typeLabel(it.type)) + "</span>" : "") + "<" + tag + ">" + esc(title) + "</" + tag + "><p>" + esc(blurb) + "</p><span class=\"action\">" + esc(ui("read")) + "</span></a>";
    }
    function entry(it) {
      var eq = text(it, "equipment").t, meta = [eq, catLabel(it.category)].filter(Boolean).join(" · ") || typeLabel(it.type);
      var tag = catLabel(it.category) || (it.mechanism_en ? gLabel(groupOf(it)) : typeLabel(it.type));
      return "<a class=\"entry\" href=\"" + href(it.id) + "\"><span class=\"num\">" + esc(it.id) + "</span><span class=\"meta\">" + esc(meta) + "</span><h3>" + esc(text(it, "title").t || it.id) + "</h3><span class=\"tag\">" + esc(tag) + "</span><span class=\"action\">" + esc(ui("read")) + "</span></a>";
    }
    function opts(list, cur, label) {
      return "<option value=\"\">" + esc(label) + "</option>" + list.map(function (o) { return "<option value=\"" + esc(o[0]) + "\"" + (o[0] === cur ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("");
    }
    function filters() {
      var types = [], cats = [], codeList = [], seen = {}, have = {};
      items.forEach(function (it) {
        if (it.type && !seen["t" + it.type]) { seen["t" + it.type] = 1; types.push([it.type, typeLabel(it.type)]); }
        if (it.category && !seen["c" + it.category]) { seen["c" + it.category] = 1; cats.push([it.category, catLabel(it.category)]); }
        codes(it).forEach(function (c) { if (!seen["k" + c]) { seen["k" + c] = 1; codeList.push([c, c]); } });
        have[groupOf(it)] = 1;
      });
      cats.sort(function (a, b) { return a[1].localeCompare(b[1], L()); });
      codeList.sort(function (a, b) { return String(a[0]).localeCompare(String(b[0])); });
      var mechs = MECH.filter(function (g) { return have[g.id]; }).map(function (g) { return [g.id, g[L()]]; });
      return "<div class=\"filters\"><input id=\"q\" type=\"search\" value=\"" + esc(st.q) + "\" placeholder=\"" + esc(ui("search")) + "\" autocomplete=\"off\">" + "<select id=\"f-type\">" + opts(types, st.type, ui("all") + " · " + ui("type")) + "</select><select id=\"f-cat\">" + opts(cats, st.cat, ui("all") + " · " + ui("cat")) + "</select><select id=\"f-mech\">" + opts(mechs, st.mech, ui("all") + " · " + ui("mech")) + "</select><select id=\"f-code\">" + opts(codeList, st.code, ui("all") + " · " + ui("code")) + "</select><button type=\"button\" id=\"reset\" data-reset=\"1\">" + esc(ui("reset")) + "</button></div>";
    }
    function fact(dt, val) { return "<div><dt>" + esc(dt) + "</dt><dd>" + technical(empty(val) ? ui("miss") : val) + "</dd></div>"; }
    function chapters(it) {
      var b = basisOf(it), insight = pick(it, "insight"), del = pick(it, "deliverable");
      var method = (empty(pick(it, "approach").v) ? "<p>" + esc(ui("method")) + "</p>" : show(it, "approach")) + (empty(b.v) ? "<p>" + esc(ui("basis")) + "</p>" : (Array.isArray(b.v) ? "<p>" + technical((L() === "ar" ? "المرجع: " : "Basis: ") + b.v.join(L() === "ar" ? "، " : ", ")) + "</p>" : rich(b.v)) + (b.alt ? "<p>" + esc(ui("alt")) + "</p>" : ""));
      var res = pick(it, "results"), moved = empty(res.v) && !empty(del.v), results = moved ? show(it, "deliverable") : show(it, "results"), value = moved ? (empty(insight.v) ? "<p>" + esc(ui("miss")) + "</p>" : show(it, "insight")) : (empty(insight.v) && empty(del.v) ? "<p>" + esc(ui("miss")) + "</p>" : (empty(insight.v) ? "<p>" + esc(ui("insight")) + "</p>" : show(it, "insight")) + (empty(del.v) ? "" : show(it, "deliverable")));
      var hook = text(it, "hook").t || "", asks = /[?؟]\s*$/.test(hook);
      var bodies = [show(it, "challenge"), asks ? "<p>" + esc(hook) + "</p>" : it.mechanism_en ? "<p>" + esc(ui("mechLine") + (L() === "ar" ? (it.mechanism_ar || gLabel(groupOf(it))) : it.mechanism_en)) + "</p>" : "<p>" + esc(ui("miss")) + "</p>", show(it, "evidence"), method, results, show(it, "recommendations"), value];
      return bodies.map(function (body, i) { return "<section class=\"chapter\"><h2>" + num(i + 1) + " " + esc(i === 1 && asks ? (L() === "ar" ? "السؤال الهندسي" : "Engineering question") : CH[i][L() === "ar" ? 1 : 0]) + "</h2><div>" + body + "</div></section>"; }).join("");
    }
    function figures(it) {
      var l = L();
      return (it.figures || []).map(function (f) {
        var pic = f.svg ? f.svg.replace("<svg", "<svg role=\"img\" aria-label=\"" + esc(f["alt_" + l]) + "\"") : "<img src=\"" + esc(f.img) + "\" alt=\"" + esc(f["alt_" + l]) + "\" loading=\"lazy\">";
        var key = (f.legend || []).map(function (k) { return "<li><i>" + esc(k.n) + "</i><span>" + esc(k[l]) + "</span></li>"; }).join("");
        return "<figure class=\"figure\"><div class=\"plate\">" + pic + "</div><figcaption><b>" + esc(f["title_" + l]) + "</b>" + (key ? "<ol>" + key + "</ol>" : "") + esc(f["caption_" + l]) + "</figcaption></figure>";
      }).join("");
    }
    function study(it) {
      var list = filtered(), pool = list.indexOf(it) >= 0 ? list : items, nxt = pool[pool.indexOf(it) + 1], deck = text(it, "summary");
      var next = nxt ? "<a class=\"next\" href=\"" + href(nxt.id) + "\">" + esc(ui("next") + " — " + (text(nxt, "title").t || nxt.id)) + "</a>" : "<a class=\"next\" href=\"" + esc(st.ret || "#all") + "\">" + esc(ui("end")) + "</a>";
      return "<article class=\"study\"><a class=\"back\" href=\"" + esc(st.ret || "#all") + "\">" + esc(ui("back")) + "</a><p class=\"eyebrow\">" + esc(typeLabel(it.type)) + " · <bdi>" + esc(it.id) + "</bdi></p><h1>" + esc(text(it, "title").t || it.id) + "</h1><p class=\"deck\">" + technical(deck.t || ui("miss")) + "</p>" + (it.outcome_en ? "<aside class='verdict'><strong>" + (L() === "ar" ? "حدود التقييم" : "Assessment limits") + "</strong>" + technical(it["outcome_"+L()]) + "</aside>" : "") + (deck.alt ? "<p>" + esc(ui("alt")) + "</p>" : "") + "<dl class=\"facts\">" + fact(ui("equip"), text(it, "equipment").t) + fact(ui("cat"), catLabel(it.category)) + fact(ui("type"), it.type ? typeLabel(it.type) : "") + fact(ui("codes"), codes(it).join(", ")) + fact(ui("mechanism"), it.mechanism_en ? (L() === "ar" ? (it.mechanism_ar || gLabel(groupOf(it))) : it.mechanism_en) : "") + "</dl>" + figures(it) + chapters(it) + next + "</article>";
    }
    function home() {
      var f = featured(), list = filtered(), picks = f.slice(1, 6), rail = f.slice(6);
      var body = "<header class=\"mast\"><p class=\"eyebrow\">" + esc(ui("eye")) + "</p><h1>" + esc(ui("h1")) + "</h1><p>" + esc(ui("lede")) + "</p><a class=\"jump\" href=\"#all\">" + esc(ui("jump")) + "</a></header>";
      if (!f.length) body += "<p>" + esc(ui("nofeat")) + "</p>";
      if (f[0]) body += card(f[0], 1, "lead");
      if (picks.length) body += "<div class=\"picks\">" + picks.map(function (it, i) { return card(it, i + 2, "pick"); }).join("") + "</div>";
      if (rail.length) body += "<button type=\"button\" data-rail=\"-1\">" + esc(ui("prev")) + "</button><button type=\"button\" data-rail=\"1\">" + esc(ui("next")) + "</button><div class=\"rail\">" + rail.map(function (it, i) { return card(it, i + 7, "pick"); }).join("") + "</div>";
      body += "<section class=\"library\" id=\"all\">" + filters() + "<p class=\"count\" id=\"count\">" + esc(L() === "ar" ? "السجلات: " + list.length + " من " + items.length : list.length + " of " + items.length + " records") + "</p><div id=\"entries\">" + (list.length ? list.map(entry).join("") : "<p>" + esc(items.length ? ui("none") : ui("empty")) + "</p>") + "</div></section>";
      return body;
    }

    function onStudy() { var h = hashId(); return h && h !== "all" && !!byId[h]; }
    function paint(opt) {
      opt = opt || {};
      var y = window.scrollY, ae = document.activeElement, fid = ae && root.contains(ae) ? ae.id : "", caret = fid ? ae.selectionStart : null, ar = L() === "ar";
      var inner = onStudy() ? study(byId[hashId()]) : home();
      root.innerHTML = "<div class=\"folio\" lang=\"" + (ar ? "ar" : "en") + "\" dir=\"" + (ar ? "rtl" : "ltr") + "\"><div class=\"frame\"><p class=\"notice\">" + esc(ui("notice")) + "</p>" + inner + "</div></div>";
      if (opt.keep) {
        window.scrollTo(0, y);
        if (fid) { var el = document.getElementById(fid); if (el) { el.focus(); try { if (caret != null) el.setSelectionRange(caret, caret); } catch (e) {} } }
      } else if (opt.restore) window.scrollTo(0, st.y || 0);
      else if (onStudy()) window.scrollTo(0,0); else if (location.hash === "#all") { var lib = document.getElementById("all"), q = document.getElementById("q"); if (lib) lib.scrollIntoView(); if (q) q.focus(); }
    }
    function refresh() {
      var box = document.getElementById("entries"), c = document.getElementById("count"), list = filtered();
      if (!box || !c) return paint();
      c.textContent = L() === "ar" ? "السجلات: " + list.length + " من " + items.length : list.length + " of " + items.length + " records";
      box.innerHTML = list.length ? list.map(entry).join("") : "<p>" + esc(ui("none")) + "</p>";
    }
    root.addEventListener("input", function (e) { if (e.target.id === "q") { st.q = e.target.value; refresh(); } });
    root.addEventListener("change", function (e) {
      var map = { "f-type": "type", "f-cat": "cat", "f-mech": "mech", "f-code": "code" };
      if (!map[e.target.id]) return;
      st[map[e.target.id]] = e.target.value;
      refresh();
    });
    root.addEventListener("click", function (e) {
      var from = e.target && e.target.nodeType === 1 ? e.target : e.target.parentElement, railBtn = from && from.closest("[data-rail]");
      if (railBtn) {
        var rail = root.querySelector(".rail"), kids, box, i, r, n;
        if (!rail) return;
        kids = [].slice.call(rail.querySelectorAll(".pick"));
        box = rail.getBoundingClientRect();
        for (i = 0; i < kids.length; i++) { r = kids[i].getBoundingClientRect(); if (r.right > box.left + 8 && r.left < box.right - 8) break; }
        n = kids[Math.max(0, Math.min(kids.length - 1, i + (+railBtn.getAttribute("data-rail") > 0 ? 1 : -1)))];
        if (n) n.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
        return;
      }
      if (from && (from.id === "reset" || from.closest("[data-reset]"))) { st.q = st.type = st.cat = st.mech = st.code = ""; paint(); var q = document.getElementById("q"); if (q) q.focus(); return; }
      var a = from && from.closest("a");
      if (!a) return;
      var id = decodeURIComponent((a.getAttribute("href") || "").replace(/^#/, ""));
      if (byId[id] && !onStudy()) { st.y = window.scrollY; st.ret = location.hash || "#all"; st.arm = true; }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !onStudy()) return;
      st.arm = true;
      if (!st.ret || st.ret === "#") { history.pushState(null, "", location.pathname + location.search); paint({ restore: true }); st.arm = false; return; }
      location.hash = st.ret;
    });
    window.addEventListener("hashchange", function () { var back = !onStudy(); paint(back && st.arm ? { restore: true } : {}); if (back) st.arm = false; });
    function bindLang(n) {
      var mk = window.MKPortal;
      if (!mk) return n && setTimeout(function () { bindLang(n - 1); }, 200);
      var host = mk.onLangChange, redraw = function () { paint({ keep: true }); };
      if (typeof host === "function") { try { host.call(mk, redraw); } catch (e) {} mk.onLangChange = function (x) { if (typeof x === "function") { try { host.call(mk, x); } catch (e) {} return; } redraw(); }; }
      else mk.onLangChange = redraw;
    }
    (function(){function folioAriaControls(){var q=document.querySelector('#q');var s=document.querySelector('.filters select');if(q)q.setAttribute('aria-label',q.placeholder||(q.options&&q.options[0]&&q.options[0].textContent)||'');if(s)s.setAttribute('aria-label',s.placeholder||(s.options&&s.options[0]&&s.options[0].textContent)||'');}if(typeof root!=='undefined'&&root){new MutationObserver(folioAriaControls).observe(root,{childList:true,subtree:true});root.addEventListener('input',folioAriaControls);folioAriaControls();}})();
bindLang(12);
    new MutationObserver(function () { paint({ keep: true }); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    paint();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
