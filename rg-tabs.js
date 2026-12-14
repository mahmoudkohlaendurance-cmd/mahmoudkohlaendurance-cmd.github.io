(function () {
  var root = document.querySelector(".rg-switch");
  if (!root) return;

  var tabs = [];
  var i, el, id, panel, seen = {};
  for (i = 0; i < root.children.length; i++) {
    el = root.children[i];
    if (el.tagName !== "BUTTON") continue;
    id = el.getAttribute("aria-controls");
    panel = id ? document.getElementById(id) : null;
    if (!id || !panel || seen[id]) return;
    seen[id] = true;
    tabs.push(el);
  }
  if (tabs.length !== 4) return;

  root.setAttribute("role", "tablist");

  function panelOf(tab) {
    return document.getElementById(tab.getAttribute("aria-controls"));
  }

  function select(tab, moveFocus) {
    var n, on, p;
    for (n = 0; n < tabs.length; n++) {
      on = tabs[n] === tab;
      tabs[n].setAttribute("role", "tab");
      tabs[n].setAttribute("aria-selected", on ? "true" : "false");
      tabs[n].tabIndex = on ? 0 : -1;
      p = panelOf(tabs[n]);
      if (p) p.hidden = !on;
    }
    if ((moveFocus || document.activeElement === tab) && tabByHash() !== tab) {
      try { history.replaceState(null, '', '#' + tab.getAttribute('aria-controls')); } catch (_) {}
    }
    if (moveFocus) tab.focus();
  }

  function tabByHash() {
    var hash = location.hash.slice(1);
    var n;
    if (!hash) return null;
    for (n = 0; n < tabs.length; n++) {
      if (tabs[n].getAttribute("aria-controls") === hash) return tabs[n];
    }
    return null;
  }

  var current = null;
  for (i = 0; i < tabs.length; i++) {
    if (tabs[i].getAttribute("aria-selected") === "true") current = tabs[i];
  }
  if (!current) current = tabs[0];
  select(tabByHash() || current, false);

  function onKey(e) {
    var key = e.key;
    var rtl = getComputedStyle(root).direction === "rtl";
    var index = tabs.indexOf(e.currentTarget);
    var next = -1;
    if (key === "ArrowRight") next = (index + (rtl ? -1 : 1) + 4) % 4;
    else if (key === "ArrowLeft") next = (index + (rtl ? 1 : -1) + 4) % 4;
    else if (key === "Home") next = 0;
    else if (key === "End") next = 3;
    else return;
    e.preventDefault();
    select(tabs[next], true);
  }

  for (i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener("click", function () {
      select(this, false);
    });
    tabs[i].addEventListener("keydown", onKey);
  }

  window.addEventListener("hashchange", function () {
    var match = tabByHash();
    if (match) select(match, false);
  });
})();

function revealRegenerator(){
 if (!['#flaw-a','#flaw-c','#method-c','#routes'].includes(location.hash)) return;
 var outer=document.querySelector('#tab-regen-compare');
 if(outer && document.querySelector('#regen-compare').hidden){
  var target=location.hash;
  outer.click();
  try{history.replaceState(null,'',target)}catch(_){}
 }
 document.querySelector('#regen-compare').scrollIntoView({block:'start'});
}
window.addEventListener('load',revealRegenerator);
window.addEventListener('hashchange',revealRegenerator);
