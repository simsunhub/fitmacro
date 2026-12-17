/* ==========================================================================
   water.js — NEW in v2: daily water intake card
   --------------------------------------------------------------------------
   Data: store.days[date].water is a list of ml amounts, one per tap, so
   "Undo" can take back the last tap and "Reset" can be undone from the toast.
   Target: profile.waterTargetMl (set in Profile & targets).
   ========================================================================== */
(function (FM) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var ctx = null;
  var MAX_GLASSES = 24; // keeps the glass row on one or two lines for large targets

  function litres(ml) {
    // 1250 → "1.25", 2000 → "2", 750 → "0.75"
    return String(Math.round(ml / 10) / 100);
  }

  function render(date) {
    var target = FM.store.get().profile.waterTargetMl;
    var ml = FM.store.waterFor(date);
    var log = FM.store.waterLogFor(date);
    var pct = target > 0 ? Math.round((ml / target) * 100) : 0;
    var glassMl = FM.presets.GLASS_ML;
    var glasses = Math.min(MAX_GLASSES, Math.ceil(target / glassMl));
    var full = Math.floor(ml / glassMl);

    $("waterAmount").textContent = litres(ml);
    $("waterTarget").textContent = litres(target);
    $("waterPct").textContent = pct + "%";
    $("waterPct").dataset.state = pct >= 100 ? "done" : "ok";
    $("waterMeta").textContent = ml >= target
      ? "Target reached"
      : full + " of " + glasses + " glasses";

    // Reaching the target is good, so water uses "done" instead of the red "over" state
    FM.ui.setMeter($("waterMeter"), ml, target, ml >= target ? "done" : (ml > 0 ? "ok" : "empty"));
    $("waterMeter").setAttribute("aria-valuetext", litres(ml) + " of " + litres(target) + " litres");

    var marks = "";
    for (var i = 0; i < glasses; i++) {
      var cls = i < full ? "glass is-full" : (i === full && ml % glassMl ? "glass is-part" : "glass");
      marks += '<span class="' + cls + '"></span>';
    }
    $("glassRow").innerHTML = marks;

    $("waterUndo").disabled = !log.length;
    $("waterReset").disabled = !log.length;
  }

  function init(context) {
    ctx = context;

    document.querySelectorAll("[data-water]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        FM.store.addWater(ctx.getDate(), Number(btn.dataset.water));
      });
    });

    // v8.10: type any amount of water by hand
    var custom = $("waterCustomForm");
    if (custom) custom.addEventListener("submit", function (evt) {
      evt.preventDefault();
      var input = $("waterCustom");
      var ml = Math.round(Number(input.value) || 0);
      if (!input.checkValidity() || ml < 10 || ml > 3000) {
        input.classList.add("is-invalid");
        input.focus();
        return;
      }
      input.classList.remove("is-invalid");
      var date = ctx.getDate();
      FM.store.addWater(date, ml);
      input.value = "";
      ctx.notify("Added " + ml + " ml of water", function () { FM.store.undoWater(date); });
    });
    if ($("waterCustom")) $("waterCustom").addEventListener("input", function () { this.classList.remove("is-invalid"); });

    $("waterUndo").addEventListener("click", function () {
      var ml = FM.store.undoWater(ctx.getDate());
      if (ml) ctx.notify("Took back " + ml + " ml of water");
    });

    $("waterReset").addEventListener("click", function () {
      var date = ctx.getDate();
      var old = FM.store.resetWater(date);
      if (!old.length) return;
      ctx.notify("Water reset for this day", function () { FM.store.restoreWater(date, old); });
    });
  }

  FM.water = { init: init, render: render, litres: litres };
})(window.FitMacro = window.FitMacro || {});
