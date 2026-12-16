/* ==========================================================================
   history.js — NEW in v2: date picker and multi-day history table
   --------------------------------------------------------------------------
   Every day is stored under its own "YYYY-MM-DD" key (see store.js), so
   switching dates only changes which key the dashboard reads.
   ========================================================================== */
(function (FM) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat("en-US");
  var ctx = null;
  var modal = null;

  function g(n) { return fmt.format(Math.round(n)); }

  /* ---------- Date picker ---------- */
  function openPicker() {
    var input = $("dayInput");
    try {
      input.showPicker(); // Chrome 99+, Safari 16+, Firefox 101+
    } catch (e) {
      // Older browsers (or a sandboxed frame): fall back to the history table
      showHistory();
    }
  }

  function onPick() {
    var v = $("dayInput").value;
    if (FM.store.isDateKey(v)) ctx.setDate(v);
  }

  /* ---------- History table ---------- */
  function rowFor(date, target) {
    var foods = FM.store.foodsFor(date);
    var t = FM.nutrition.totals(foods);
    var burned = FM.store.burnedFor(date);
    var budget = target + burned;
    var diff = Math.round(t.kcal - budget);
    var state = foods.length ? FM.nutrition.progressState(t.kcal, budget) : "empty";
    var vs = !foods.length ? "–" : diff > 0 ? g(diff) + " over" : g(-diff) + " left";
    var label = FM.store.parseKey(date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    var current = date === ctx.getDate();
    return (
      "<tr" + (current ? ' class="is-current"' : "") + ">" +
        '<th scope="row"><button type="button" class="link-btn" data-date="' + date + '"' +
          (current ? ' aria-current="date"' : "") + ">" + label + "</button></th>" +
        "<td>" + g(t.kcal) + "</td>" +
        "<td>" + (burned ? g(burned) : "–") + "</td>" +
        "<td>" + g(t.kcal - burned) + "</td>" +
        '<td><span class="pill vs" data-state="' + state + '">' + vs + "</span></td>" +
        "<td>" + g(t.protein) + "</td>" +
        "<td>" + g(t.carbs) + "</td>" +
        "<td>" + g(t.fat) + "</td>" +
        "<td>" + FM.water.litres(FM.store.waterFor(date)) + " L</td>" +
      "</tr>"
    );
  }

  function renderHistory() {
    var dates = FM.store.loggedDates();
    var target = FM.nutrition.targets(FM.store.get().profile).kcal;
    if (!dates.length) {
      $("historyMeta").textContent = "Nothing logged yet. Days appear here once you log food, a workout or water.";
      $("historyBody").innerHTML = "";
      return;
    }
    var withFood = dates.filter(function (d) { return FM.store.foodsFor(d).length; });
    var avgNet = withFood.length ? withFood.reduce(function (s, d) {
      return s + FM.nutrition.totals(FM.store.foodsFor(d)).kcal - FM.store.burnedFor(d);
    }, 0) / withFood.length : 0;
    $("historyMeta").textContent = dates.length + (dates.length === 1 ? " day" : " days") + " logged · average net intake " +
      g(avgNet) + " kcal against a " + g(target) + " kcal goal. Pick a day to open it.";
    $("historyBody").innerHTML = dates.map(function (d) { return rowFor(d, target); }).join("");
  }

  function showHistory() {
    renderHistory();
    modal.show();
  }

  function init(context) {
    ctx = context;
    modal = new bootstrap.Modal($("historyModal"));

    $("dayPickerBtn").addEventListener("click", openPicker);
    $("dayInput").addEventListener("change", onPick);
    $("goToday").addEventListener("click", function () { ctx.setDate(FM.store.todayKey()); });

    document.querySelectorAll("[data-action='history']").forEach(function (b) {
      b.addEventListener("click", showHistory);
    });
    $("historyBody").addEventListener("click", function (evt) {
      var btn = evt.target.closest("[data-date]");
      if (!btn) return;
      modal.hide();
      // Open the picked day on the Today tab so the change is visible
      if (ctx.openDay) ctx.openDay(btn.dataset.date);
      else ctx.setDate(btn.dataset.date);
    });

    // Keep the table current if data changes while it is open
    FM.store.subscribe(function () {
      if ($("historyModal").classList.contains("show")) renderHistory();
    });
  }

  FM.history = { init: init, show: showHistory };
})(window.FitMacro = window.FitMacro || {});
