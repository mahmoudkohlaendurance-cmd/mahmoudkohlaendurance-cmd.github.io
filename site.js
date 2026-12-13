/* Shared behaviour for the portfolio pages: language, menu, figure viewer.
   On tools.html app.js owns the language and menu, and this file follows it. */
(() => {
  "use strict";
  const root = document.documentElement;
  const owner = window.MKPortal;
  const $ = (id) => document.getElementById(id);

  function swap(lang) {
    const ar = lang === "ar";
    document.querySelectorAll("[data-ar]").forEach((el) => {
      if (el.dataset.en === undefined) el.dataset.en = el.textContent;
      el.textContent = ar ? el.dataset.ar : el.dataset.en;
    });
    [["data-ar-alt", "alt"], ["data-ar-aria", "aria-label"]].forEach(([source, target]) => {
      document.querySelectorAll("[" + source + "]").forEach((el) => {
        if (!el.hasAttribute("data-en-text")) el.setAttribute("data-en-text", el.getAttribute(target));
        el.setAttribute(target, el.getAttribute(ar ? source : "data-en-text"));
      });
    });
  }

  if (owner) {
    owner.onLangChange(swap);
    swap(owner.getLang());
  } else {
    const strings = $("strings") ? JSON.parse($("strings").textContent) : { en: {}, ar: {} };
    const listeners = [];
    let lang = root.lang === "ar" ? "ar" : "en";
    const apply = () => {
      root.lang = lang;
      root.dir = lang === "ar" ? "rtl" : "ltr";
      $("langLabel").textContent = lang === "ar" ? "English" : "العربية";
      swap(lang);
      listeners.forEach((fn) => fn(lang));
    };
    window.MKPortal = {
      t: (key) => strings[lang][key] || key,
      getLang: () => lang,
      onLangChange: (fn) => listeners.push(fn),
    };
    $("langToggle").addEventListener("click", () => {
      lang = lang === "ar" ? "en" : "ar";
      try {
        localStorage.setItem("mk_lang", lang);
      } catch (_) {
        /* Blocked storage: the choice lasts for this page only. */
      }
      apply();
    });
    apply();

    const head = document.querySelector(".site-head");
    const button = $("menuToggle");
    const open = (on) => {
      head.classList.toggle("nav-open", on);
      button.setAttribute("aria-expanded", String(on));
    };
    button.addEventListener("click", () => open(!head.classList.contains("nav-open")));
    $("primaryNav").addEventListener("click", (event) => {
      if (event.target.closest("a")) open(false);
    });
    document.addEventListener("click", (event) => {
      if (!head.contains(event.target)) open(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && head.classList.contains("nav-open")) {
        open(false);
        button.focus();
      }
    });
  }

  /* Fracture showcase. Without JavaScript every panel and figure stays visible. */
  const tabs = Array.from(document.querySelectorAll(".tabs [role=tab]"));
  if (tabs.length) {
    const panel = (tab) => $(tab.getAttribute("aria-controls"));
    const select = (tab, focus) => {
      tabs.forEach((item) => {
        const on = item === tab;
        item.setAttribute("aria-selected", String(on));
        item.tabIndex = on ? 0 : -1;
        panel(item).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (event) => {
        const forward = root.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
        const back = root.dir === "rtl" ? "ArrowRight" : "ArrowLeft";
        const next = { [forward]: index + 1, [back]: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(tabs[(next + tabs.length) % tabs.length], true);
      });
      const buttons = Array.from(panel(tab).querySelectorAll(".thumbs button"));
      const show = (chosen) => buttons.forEach((item) => {
        item.setAttribute("aria-pressed", String(item === chosen));
        $(item.getAttribute("aria-controls")).hidden = item !== chosen;
      });
      buttons.forEach((item) => item.addEventListener("click", () => show(item)));
      show(buttons[0]);
    });
    root.classList.add("js-show");
    select(tabs[0]);
  }

  /* Larger view of a figure. The link still opens the image if dialog is missing. */
  const zooms = document.querySelectorAll("a[data-zoom]");
  if (zooms.length && typeof HTMLDialogElement === "function") {
    const box = document.createElement("dialog");
    box.className = "viewer-box";
    const close = document.createElement("button");
    close.type = "button";
    const picture = document.createElement("img");
    const caption = document.createElement("p");
    box.append(close, picture, caption);
    document.body.append(box);
    close.addEventListener("click", () => box.close());
    box.addEventListener("click", (event) => {
      if (event.target === box) box.close();
    });
    zooms.forEach((link) => link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const inner = link.querySelector("img");
      picture.src = link.href;
      picture.alt = inner.alt;
      picture.width = inner.getAttribute("width");
      picture.height = inner.getAttribute("height");
      caption.textContent = Array.from(link.parentElement.querySelectorAll("figcaption > *"), (part) => part.textContent).join(" · ");
      close.textContent = root.lang === "ar" ? "إغلاق" : "Close";
      box.setAttribute("aria-label", inner.alt);
      box.showModal();
    }));
  }

  /* Latest posts follow publications_data.js, so the home page never needs a manual update. */
  const latest = $("latestPubs");
  const data = window.KOHLA_PUBLICATIONS;
  if (latest && data && Array.isArray(data.publications)) {
    const items = data.publications.filter((item) => /^https:\/\/www\.linkedin\.com\//.test(item.linkedin_url || "")).slice(0, 3);
    if (items.length) {
      latest.replaceChildren(...items.map((item) => {
        const row = document.createElement("li");
        const link = document.createElement("a");
        const date = document.createElement("time");
        const title = document.createElement("b");
        link.href = item.linkedin_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        date.dir = "ltr";
        date.textContent = item.date;
        title.textContent = item.title_en;
        title.dataset.ar = item.title_ar || item.title_en;
        link.append(date, title);
        row.append(link);
        return row;
      }));
      swap(window.MKPortal.getLang());
    }
  }

  /* Home hero: one slide at a time, with a pause control. */
  {
    const fig = $('hero-fig');
    const controls = $('hero-controls');
    const caps = $('hero-caps');
    const pp = $('hero-pp');
    if (fig && controls && caps && pp && window.MKPortal) {
      const slides = [...fig.querySelectorAll('.hero-slide')];
      const tabs = [...controls.querySelectorAll('.hero-tab')];
      const capPs = [...caps.querySelectorAll('.hero-cap')];
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const DWELL = 7000;
      const FADE = 900;
      const dead = new Set();
      let index = 0;
      let allowRun = !motion.matches;
      let seen = false;
      let booted = false;
      let autoGen = 0;
      let navGen = 0;
      let timer = 0;
      let fadeTimer = 0;

      const rtl = () => window.MKPortal.getLang() === 'ar';

      const activeImg = (slide) => {
        const ltrImg = slide.querySelector('.only-ltr');
        const rtlImg = slide.querySelector('.only-rtl');
        if (ltrImg && rtlImg) return rtl() ? rtlImg : ltrImg;
        return slide.querySelector('img');
      };

      const hovering = () => fig.matches(':hover') || controls.matches(':hover');

      const focusHeld = () => {
        const node = document.activeElement;
        return !!(node && node.matches(':focus-visible') && (controls.contains(node) || caps.contains(node)));
      };

      const canAuto = () => booted && allowRun && seen && !document.hidden && !hovering() && !focusHeld();

      const clearTimer = () => {
        if (!timer) return;
        window.clearTimeout(timer);
        timer = 0;
      };

      const cancelAuto = () => {
        autoGen += 1;
        clearTimer();
      };

      // No aria-live while autoplay is running; announce only after the visitor pauses.
      const syncChrome = () => {
        const ar = rtl();
        fig.classList.toggle('is-rtl', ar);
        tabs.forEach((btn, n) => {
          btn.setAttribute('aria-pressed', n === index ? 'true' : 'false');
        });
        if (allowRun) caps.removeAttribute('aria-live');
        else caps.setAttribute('aria-live', 'polite');
        capPs.forEach((p, n) => p.classList.toggle('is-on', n === index));
        const which = allowRun ? 'pause' : 'play';
        pp.textContent = pp.getAttribute((ar ? 'data-ar-' : 'data-en-') + which);
        const group = controls.querySelector('.hero-switch');
        group.setAttribute('aria-label', group.getAttribute(ar ? 'data-ar-aria' : 'data-en-aria'));
      };

      const showVariant = (slide) => {
        const keep = activeImg(slide);
        slide.querySelectorAll('img').forEach((img) => {
          const on = img === keep;
          img.classList.toggle('is-shown', on);
          img.setAttribute('aria-hidden', on ? 'false' : 'true');
        });
      };

      const loadDecoded = (img) => {
        if (!img || dead.has(img)) return Promise.reject(new Error('dead'));
        const url = img.getAttribute('data-src');
        if (!url) return Promise.reject(new Error('nosrc'));
        const slide = img.closest('.hero-slide');
        if (slide && slide.hidden) slide.hidden = false;
        if (img.getAttribute('src') !== url) img.setAttribute('src', url);
        img.loading = 'eager';
        const good = () => img.complete && img.naturalWidth > 0;
        const fail = (err) => {
          dead.add(img);
          if (slide && !slide.classList.contains('is-on')) slide.hidden = true;
          return Promise.reject(err instanceof Error ? err : new Error('broken'));
        };
        const decoded = () => {
          if (!good()) return fail(new Error('broken'));
          if (typeof img.decode !== 'function') return Promise.resolve();
          return img.decode().then(() => {}, () => {
            if (!good()) return fail(new Error('broken'));
          });
        };
        if (good()) return decoded();
        if (img.complete) return fail(new Error('broken'));
        return new Promise((resolve, reject) => {
          img.addEventListener('load', () => resolve(), { once: true });
          img.addEventListener('error', () => reject(new Error('broken')), { once: true });
        }).then(decoded, fail);
      };

      const warm = (target) => {
        const step = (hop) => {
          if (hop >= slides.length) return Promise.reject(new Error('none'));
          const i = (target + hop) % slides.length;
          return loadDecoded(activeImg(slides[i])).then(() => i, () => step(hop + 1));
        };
        return step(0);
      };

      const schedule = () => {
        clearTimer();
        const gen = autoGen += 1;
        if (!canAuto()) return;
        const started = performance.now();
        const target = (index + 1) % slides.length;
        warm(target).then((i) => {
          if (gen !== autoGen || !canAuto()) return;
          const wait = Math.max(0, DWELL - (performance.now() - started));
          timer = window.setTimeout(() => {
            timer = 0;
            if (gen !== autoGen || !canAuto()) return;
            if (i === index) {
              allowRun = false;
              syncChrome();
              return;
            }
            commit(i);
          }, wait);
        }).catch(() => {});
      };

      const commit = (i) => {
        window.clearTimeout(fadeTimer);
        const next = slides[i];
        const prev = slides[index];
        showVariant(next);
        const animate = !motion.matches && i !== index;
        if (!animate) {
          slides.forEach((s, n) => {
            const on = n === i;
            s.classList.toggle('is-on', on);
            s.hidden = !on;
            s.setAttribute('aria-hidden', on ? 'false' : 'true');
          });
        } else {
          next.hidden = false;
          next.setAttribute('aria-hidden', 'false');
          prev.setAttribute('aria-hidden', 'true');
          void next.offsetWidth;
          next.classList.add('is-on');
          prev.classList.remove('is-on');
          fadeTimer = window.setTimeout(() => {
            if (!next.classList.contains('is-on')) return;
            slides.forEach((s) => {
              if (s.classList.contains('is-on')) return;
              s.hidden = true;
              s.setAttribute('aria-hidden', 'true');
            });
          }, FADE);
        }
        index = i;
        syncChrome();
        schedule();
      };

      const go = (target) => {
        cancelAuto();
        const gen = navGen += 1;
        warm(target).then((i) => {
          if (gen !== navGen) return;
          commit(i);
        }).catch(() => {});
      };

      const settle = () => {
        const gen = navGen += 1;
        const slide = slides[index];
        loadDecoded(activeImg(slide)).then(() => {
          if (gen !== navGen) return;
          showVariant(slide);
          booted = true;
          schedule();
        }).catch(() => {
          if (gen !== navGen) return;
          booted = true;
          go((index + 1) % slides.length);
        });
      };

      tabs.forEach((btn) => {
        btn.addEventListener('click', () => {
          allowRun = false;
          syncChrome();
          go(Number(btn.getAttribute('data-i')));
        });
      });

      pp.addEventListener('click', () => {
        allowRun = !allowRun;
        syncChrome();
        if (allowRun) schedule();
        else cancelAuto();
      });

      fig.addEventListener('mouseenter', cancelAuto);
      controls.addEventListener('mouseenter', cancelAuto);
      fig.addEventListener('mouseleave', () => schedule());
      controls.addEventListener('mouseleave', () => schedule());

      const leftFocus = (event) => {
        const next = event.relatedTarget;
        if (next && (controls.contains(next) || caps.contains(next))) return;
        schedule();
      };
      controls.addEventListener('focusin', cancelAuto);
      caps.addEventListener('focusin', cancelAuto);
      controls.addEventListener('focusout', leftFocus);
      caps.addEventListener('focusout', leftFocus);

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) cancelAuto();
        else schedule();
      });

      motion.addEventListener('change', () => {
        if (!motion.matches) return;
        allowRun = false;
        syncChrome();
        cancelAuto();
      });

      const hero = fig.closest('.hero') || fig;
      const rect = hero.getBoundingClientRect();
      const viewH = window.innerHeight || root.clientHeight;
      seen = rect.bottom > 0 && rect.top < viewH;
      const watcher = new IntersectionObserver((entries) => {
        seen = entries[0].isIntersecting;
        if (!booted) return;
        if (seen) schedule();
        else cancelAuto();
      }, { threshold: 0 });
      watcher.observe(hero);

      window.MKPortal.onLangChange(() => {
        syncChrome();
        cancelAuto();
        const gen = navGen += 1;
        const slide = slides[index];
        loadDecoded(activeImg(slide)).then(() => {
          if (gen !== navGen) return;
          showVariant(slide);
          booted = true;
          schedule();
        }).catch(() => {
          if (gen !== navGen) return;
          booted = true;
          go((index + 1) % slides.length);
        });
      });

      fig.classList.add('is-ready');
      syncChrome();
      controls.hidden = false;
      settle();
    }
  }
})();
