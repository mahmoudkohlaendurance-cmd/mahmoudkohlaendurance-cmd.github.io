(function () {
  var SLOP_PX = 30;

  function mount(pair) {
    if (pair.dataset.cmp) return;
    var input = pair.querySelector(":scope > input[type='range']");
    if (!input) return;
    pair.dataset.cmp = "1";

    function sync() {
      pair.style.setProperty("--pos", input.value + "%");
    }

    function commit(raw) {
      var prev = input.value;
      var next = Math.min(100, Math.max(0, raw));
      input.value = String(next);
      if (input.value !== prev) {
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }

    var pid = null;
    var grab = 0;

    sync();
    input.addEventListener("input", sync);

    pair.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      var rect = pair.getBoundingClientRect();
      if (!rect.width) return;
      if (e.cancelable) e.preventDefault();

      var pct = ((e.clientX - rect.left) / rect.width) * 100;
      var current = Number(input.value);
      var handleX = rect.left + (current / 100) * rect.width;
      var near = Math.abs(e.clientX - handleX) <= SLOP_PX;

      grab = near ? pct - current : 0;
      pid = e.pointerId;
      pair.setPointerCapture(pid);
      input.focus({ preventScroll: true });
      if (!near) commit(pct);
    }, { passive: false });

    pair.addEventListener("pointermove", function (e) {
      if (e.pointerId !== pid) return;
      var rect = pair.getBoundingClientRect();
      if (!rect.width) return;
      var pct = ((e.clientX - rect.left) / rect.width) * 100;
      commit(pct - grab);
    });

    function end(e) {
      if (e.pointerId !== pid) return;
      pid = null;
      grab = 0;
    }

    pair.addEventListener("pointerup", end);
    pair.addEventListener("pointercancel", end);
  }

  function boot() {
    document.querySelectorAll(".pair").forEach(mount);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();

document.querySelectorAll('.compare').forEach(root=>{
 const buttons=root.querySelectorAll('.compare-tabs button');
 buttons.forEach(button=>button.addEventListener('click',()=>{
   buttons.forEach(b=>{
    const active=b===button;
    b.setAttribute('aria-pressed',String(active));
    document.getElementById(b.getAttribute('aria-controls')).hidden=!active;
   });
 }));
});
