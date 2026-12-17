/* FitMacro — FAQ search and topic filter (v8.12).
   Filters #faqList by the visible (possibly translated) text and data-cat. */
(function (FM) {
  "use strict";
  function norm(s) {
    return (s || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
  }
  function init() {
    var list = document.getElementById("faqList");
    var input = document.getElementById("faqSearch");
    var empty = document.getElementById("faqEmpty");
    if (!list || !input) return;
    var items = Array.prototype.slice.call(list.querySelectorAll(".accordion-item"));
    function cat() {
      var c = document.querySelector('input[name="faqCat"]:checked');
      return c ? c.value : "all";
    }
    function apply() {
      var q = norm(input.value.trim()), c = cat(), shown = 0;
      items.forEach(function (it) {
        var okCat = c === "all" || it.getAttribute("data-cat") === c;
        var okText = !q || norm(it.textContent).indexOf(q) !== -1;
        it.hidden = !(okCat && okText);
        if (!it.hidden) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    }
    input.addEventListener("input", apply);
    document.querySelectorAll('input[name="faqCat"]').forEach(function (r) { r.addEventListener("change", apply); });
    apply();
  }
  FM.faq = { init: init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})(window.FitMacro = window.FitMacro || {});
