/* ==========================================================================
   suggest.js — v8.10: "Finish your macros" suggestion box
   --------------------------------------------------------------------------
   Looks at what is left of today's calories, protein, carbs and fat, and
   picks up to three foods (built-in presets plus the user's own Quick add
   options) that close that gap best without going over the calories left.
   Greedy search: each step adds the food that lowers the remaining gap the
   most, measured relative to the day's targets; overshooting a macro counts
   double, so it prefers foods that fit.
   ========================================================================== */
(function (FM) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat("en-US");
  var MAX_ITEMS = 3;
  var KCAL_SLACK = 60;   // may go this far over the calories left
  var MIN_LEFT = 120;    // below this, no suggestion: the day is basically done
  var ctx = null;
  var current = [];      // foods in the latest suggestion

  function g(n) { return fmt.format(Math.round(n)); }

  function remaining(date) {
    var t = FM.nutrition.targets(FM.store.get().profile);
    var eaten = FM.nutrition.totals(FM.store.foodsFor(date));
    var budget = t.kcal + FM.store.burnedFor(date);
    return {
      target: t,
      kcal: Math.max(0, budget - eaten.kcal),
      protein: Math.max(0, t.protein - eaten.protein),
      carbs: Math.max(0, t.carbs - eaten.carbs),
      fat: Math.max(0, t.fat - eaten.fat)
    };
  }

  /** How far "left" is from zero after eating `sum`; smaller is better. */
  function gapScore(left, sum, t) {
    var s = 0;
    ["protein", "carbs", "fat"].forEach(function (m) {
      var d = ((left[m] - sum[m]) / Math.max(1, t[m]));
      s += d < 0 ? 2 * d * d : d * d;
    });
    var k = (left.kcal - sum.kcal) / Math.max(1, t.kcal);
    s += k < 0 ? 2 * k * k : k * k;
    return s;
  }

  function pick(left) {
    var pool = FM.presets.suggestionPool();
    var chosen = [];
    var sum = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    var score = gapScore(left, sum, left.target);
    for (var step = 0; step < MAX_ITEMS; step++) {
      var best = null, bestScore = score;
      pool.forEach(function (f) {
        if (chosen.indexOf(f) !== -1) return;
        if (sum.kcal + f.kcal > left.kcal + KCAL_SLACK) return;
        var next = { kcal: sum.kcal + f.kcal, protein: sum.protein + f.protein, carbs: sum.carbs + f.carbs, fat: sum.fat + f.fat };
        var sc = gapScore(left, next, left.target);
        if (sc < bestScore - 0.002) { best = f; bestScore = sc; }
      });
      if (!best) break;
      chosen.push(best);
      sum = { kcal: sum.kcal + best.kcal, protein: sum.protein + best.protein, carbs: sum.carbs + best.carbs, fat: sum.fat + best.fat };
      score = bestScore;
    }
    return { items: chosen, sum: sum };
  }

  function render(date) {
    if (!$("suggestBody")) return;
    var left = remaining(date);
    $("suggestLeft").textContent = g(left.kcal) + " kcal · P " + g(left.protein) + " g · C " + g(left.carbs) + " g · F " + g(left.fat) + " g left";

    if (left.kcal < MIN_LEFT) {
      current = [];
      $("suggestBody").innerHTML = '<p class="suggest-empty">You are close to today’s calorie goal, so there is nothing to suggest.</p>';
      $("suggestFoot").hidden = true;
      return;
    }
    var res = pick(left);
    current = res.items;
    if (!current.length) {
      $("suggestBody").innerHTML = '<p class="suggest-empty">No food fits what is left today. Try adding your own Quick add option.</p>';
      $("suggestFoot").hidden = true;
      return;
    }
    $("suggestBody").innerHTML = current.map(function (f) {
      var name = FM.ui.escapeHtml(f.name);
      return (
        '<div class="suggest-item" data-key="' + f.key + '">' +
          '<span class="food-thumb" aria-hidden="true"><img class="food-3d" src="' + f.imgUrl + '" alt="" loading="lazy" decoding="async"></span>' +
          '<span class="min-w-0"><span class="preset-name">' + name + "</span>" +
          '<span class="preset-sub">' + FM.ui.escapeHtml(f.serving) + " · P " + g(f.protein) + " C " + g(f.carbs) + " F " + g(f.fat) + "</span></span>" +
          '<span class="preset-kcal">' + g(f.kcal) + " kcal</span>" +
          '<button type="button" class="btn btn-ghost btn-icon preset-plus suggest-add" data-action="suggest-add" aria-label="Add ' + name + ", " + g(f.kcal) + ' kcal"><i data-lucide="plus"></i></button>' +
        "</div>"
      );
    }).join("");
    var s = res.sum;
    $("suggestTotal").textContent = "Together: " + g(s.kcal) + " kcal · P " + g(s.protein) + " g · C " + g(s.carbs) + " g · F " + g(s.fat) + " g";
    $("suggestFoot").hidden = false;
    FM.ui.icons();
  }

  function onClick(evt) {
    var btn = evt.target.closest("[data-action]");
    if (!btn) return;
    var date = ctx.getDate();
    var meal = ctx.quickMeal();
    if (btn.dataset.action === "suggest-add") {
      var f = FM.presets.quickFood(btn.closest("[data-key]").dataset.key);
      if (!f) return;
      var e = FM.store.addPresetFood(date, f, meal);
      ctx.notify("Added " + f.name + " to " + ctx.mealLabel(meal), function () { FM.store.removeFood(date, e.id); });
    }
    if (btn.dataset.action === "suggest-all") {
      var items = current.slice();
      if (!items.length) return;
      var ids = items.map(function (x) { return FM.store.addPresetFood(date, x, meal).id; });
      ctx.notify("Added " + items.length + " foods to " + ctx.mealLabel(meal), function () {
        ids.forEach(function (id) { FM.store.removeFood(date, id); });
      });
    }
  }

  function init(context) {
    ctx = context;
    if ($("suggestCard")) $("suggestCard").addEventListener("click", onClick);
  }

  FM.suggest = { init: init, render: render, pick: pick, remaining: remaining };
})(window.FitMacro = window.FitMacro || {});
