(function () {
  function boot() {
    var labs = document.getElementById('labs');
    var bar = labs && labs.querySelector('.lab-switch');
    if (!bar) return;
    var buttons = [].slice.call(bar.querySelectorAll('button[aria-controls]'));
    var ids = Object.create(null);
    buttons.forEach(function (b) {
      if (!b.hasAttribute('type')) b.type = 'button';
      var id = b.getAttribute('aria-controls');
      var panel = id && document.getElementById(id);
      if (panel && labs.contains(panel)) ids[id] = panel;
    });
    buttons = buttons.filter(function (b) { return ids[b.getAttribute('aria-controls')]; });
    if (!buttons.length) return;

    function select(id) {
      buttons.forEach(function (b) {
        b.tabIndex = b.getAttribute('aria-controls') === id ? 0 : -1;
        b.setAttribute('aria-selected', b.getAttribute('aria-controls') === id ? 'true' : 'false');
      });
      Object.keys(ids).forEach(function (pid) { ids[pid].hidden = pid !== id; });
    }

    function writeHash(id) {
      if (location.hash === '#' + id) return;
      try { history.replaceState(null, '', '#' + id); } catch (e) {}
    }

    function hashId() {
      var raw = location.hash.slice(1);
      try { return decodeURIComponent(raw); } catch (e) { return raw; }
    }

    function scrollLabs(behavior) {
      var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      var top = Math.max(0, window.scrollY + labs.getBoundingClientRect().top - 78);
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : behavior });
    }

    function fromHash(behavior) {
      var id = hashId();
      if (!ids[id]) return;
      select(id);
      scrollLabs(behavior);
    }

    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button[aria-controls]');
      if (!b || !bar.contains(b) || !ids[b.getAttribute('aria-controls')]) return;
      var id = b.getAttribute('aria-controls');
      select(id);
      writeHash(id);
    });

    bar.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var current = e.target.closest('button[aria-controls]');
      var i = buttons.indexOf(current);
      if (i < 0) return;
      e.preventDefault();
      var rtl = getComputedStyle(bar).direction === 'rtl';
      var forward = rtl ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';
      var j = (i + (forward ? 1 : -1) + buttons.length) % buttons.length;
      var id = buttons[j].getAttribute('aria-controls');
      select(id);
      buttons[j].focus();
      writeHash(id);
    });

    fromHash('auto');
    window.addEventListener('hashchange', function () { fromHash('smooth'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
