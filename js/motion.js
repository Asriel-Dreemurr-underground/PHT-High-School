// Motion layer for PHT Cosmic Portal: scroll reveals, image fades, counters and page transitions.
(function () {
  "use strict";

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) document.documentElement.classList.add("has-motion");

  function initReveal() {
    const items = Array.from(document.querySelectorAll("[data-reveal]"));
    if (!items.length) return;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const siblings = el.parentElement ? Array.from(el.parentElement.querySelectorAll(":scope > [data-reveal]")) : [];
          const index = Math.max(0, siblings.indexOf(el));
          el.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 70}ms`);
          el.classList.add("is-visible");
          observer.unobserve(el);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => observer.observe(el));
  }

  function initImageFades() {
    document.querySelectorAll("img[data-fade]").forEach((img) => {
      const done = () => img.classList.add("is-loaded");
      if (img.complete && img.naturalWidth > 0) done();
      else {
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      }
    });
  }

  function initCounters() {
    const counters = Array.from(document.querySelectorAll("[data-count-up]"));
    if (!counters.length || reduce) return;
    const run = (el) => {
      const target = Number(el.getAttribute("data-count-up")) || 0;
      const suffix = el.getAttribute("data-count-suffix") || "";
      const started = performance.now();
      const duration = 900;
      const tick = (now) => {
        const progress = Math.min(1, (now - started) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (!("IntersectionObserver" in window)) {
      counters.forEach(run);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          run(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((el) => observer.observe(el));
  }

  function initPageTransition() {
    if (reduce) return;
    const overlay = document.createElement("div");
    overlay.className = "page-transition";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);

    requestAnimationFrame(() => document.body.classList.add("page-ready"));

    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest ? event.target.closest('a[href$=".html"]') : null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.hash) return;
      if (url.pathname === window.location.pathname && !url.search) return;

      event.preventDefault();
      document.body.classList.add("page-leaving");
      const go = () => window.location.assign(url.href);
      setTimeout(go, 190);
    });

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) document.body.classList.remove("page-leaving");
    });
  }

  function initThemePulse() {
    window.addEventListener("pht:themechange", () => {
      if (reduce) return;
      document.body.classList.remove("theme-pulse");
      // Force reflow so the animation restarts on rapid theme changes.
      void document.body.offsetWidth;
      document.body.classList.add("theme-pulse");
    });
  }

  function init() {
    initPageTransition();
    initReveal();
    initImageFades();
    initCounters();
    initThemePulse();
  }

  window.PHT_MOTION = { init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
