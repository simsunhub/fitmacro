/* ==========================================================================
   motion.js — v4.3: page animations ("bring the site to life")
   --------------------------------------------------------------------------
   - Hero entrance: CSS keyframes, staggered (see styles.css section 12)
   - Scroll reveal: elements marked .reveal fade and slide up once they
     enter the viewport (IntersectionObserver). Children of [data-stagger]
     get increasing delays.
   - Bars and the donut replay their fill when their card is revealed.
   - Nav gets a shadow once the page is scrolled.
   Everything is skipped for users who ask for reduced motion, and the page
   looks the same without this file (content is never hidden without JS).
   ========================================================================== */
(function (FM) {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  // Things that slide in as you scroll
  var REVEAL = [
    ".block-head", ".feature", ".result-fan", ".faq .accordion-item",
    ".site-footer .row > div", ".footer-word", ".footer-bottom"
  ];

  function replayFills(el) {
    var fills = el.querySelectorAll(".meter-fill, .meter-over");
    fills.forEach(function (f) {
      var w = f.style.width;
      f.style.transition = "none";
      f.style.width = "0";
      void f.offsetWidth; // reflow so the bar grows again
      f.style.transition = "";
      f.style.width = w;
    });
    if (el.querySelector("#macroChart") && FM.charts && FM.charts.replay) FM.charts.replay();
  }

  function setupReveal() {
    var items = [];
    REVEAL.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (items.indexOf(el) === -1) items.push(el);
      });
    });

    // Stagger cards that share a row (or a parent), left to right
    var groups = [];
    items.forEach(function (el) {
      var key = el.closest(".row") || el.parentElement;
      var g = groups.filter(function (x) { return x.key === key; })[0];
      if (!g) { g = { key: key, n: 0 }; groups.push(g); }
      el.style.setProperty("--reveal-delay", Math.min(g.n++, 4) * 90 + "ms");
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
        replayFills(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  function setupNav() {
    var nav = document.querySelector(".fm-nav");
    if (!nav) return;
    var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // v5: floating buttons appear once the hero has scrolled away
  function setupFabs() {
    var add = document.getElementById("fabAdd");
    var top = document.getElementById("fabTop");
    if (!add || !top) return;
    add.addEventListener("click", function () {
      if (window.FitMacro && window.FitMacro.openAddFood) window.FitMacro.openAddFood();
    });
    top.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
    var onScroll = function () {
      var y = window.scrollY;
      [[add, y > 480], [top, y > 1200]].forEach(function (p) {
        p[0].classList.toggle("is-shown", p[1]);
        p[0].tabIndex = p[1] ? 0 : -1;
        if (p[1]) p[0].removeAttribute("aria-hidden"); else p[0].setAttribute("aria-hidden", "true");
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function init() {
    setupNav();
    setupFabs();
    if (reduce) return;
    root.classList.add("motion");
    setupReveal();
    // The hero entrance runs once; after it, re-renders don't replay it
    setTimeout(function () { root.classList.add("motion-entered"); }, 1600);
  }

  FM.motion = { init: init };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(window.FitMacro = window.FitMacro || {});
