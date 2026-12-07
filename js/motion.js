/* ==========================================================================
   motion.js — restrained page motion
   --------------------------------------------------------------------------
   - Scroll reveal: elements marked .reveal fade and rise 8px once they
     enter the viewport (IntersectionObserver), with a small 50ms stagger.
   - Nav picks up a subtle bottom shadow once the page scrolls.
   Skipped when prefers-reduced-motion is enabled.
   ========================================================================== */
(function (FM) {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  var REVEAL = [
    ".block-head", ".feature", ".result-fan", ".faq .accordion-item"
  ];

  function setupReveal() {
    var items = [];
    REVEAL.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (items.indexOf(el) === -1) items.push(el);
      });
    });

    // Small stagger for siblings sharing a row/grid (max 50ms × 4)
    var groups = [];
    items.forEach(function (el) {
      var key = el.closest(".row, .result-grid") || el.parentElement;
      var g = groups.filter(function (x) { return x.key === key; })[0];
      if (!g) { g = { key: key, n: 0 }; groups.push(g); }
      el.style.setProperty("--reveal-delay", Math.min(g.n++, 4) * 50 + "ms");
      el.classList.add("reveal");
    });

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  function setupNav() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function init() {
    setupNav();
    if (reduce) return;
    root.classList.add("motion");
    setupReveal();
  }

  FM.motion = { init: init };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(window.FitMacro = window.FitMacro || {});
