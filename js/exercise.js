/* ==========================================================================
   exercise.js — NEW in v2: workout logging and calories burned
   --------------------------------------------------------------------------
   Data: store.days[date].workouts = [{ id, activity, name, minutes, kcal }]
   Estimate: MET × 3.5 × body weight (kg) ÷ 200 × minutes (nutrition.burnedKcal)
   The day's burned total is added to the calorie budget in ui.renderSummary.
   ========================================================================== */
(function (FM) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat("en-US");
  var ctx = null;
  var modal = null;
  var kcalTouched = false;   // true once the user types their own calories
  var lastAutoName = "";     // name we filled in, so we only replace our own text

  /* ---------- Card ---------- */
  function render(date) {
    var list = FM.store.workoutsFor(date);
    var kcal = list.reduce(function (s, w) { return s + w.kcal; }, 0);
    var minutes = list.reduce(function (s, w) { return s + w.minutes; }, 0);
    FM.ui.tweenNumber($("burnedTotal"), kcal);
    $("burnedMinutes").textContent = fmt.format(minutes);

    if (!list.length) {
      $("workoutList").innerHTML =
        '<div class="meal-empty">No workouts on this day' +
        '<button type="button" class="link-btn" data-action="add-workout">Log workout</button></div>';
      return;
    }

    $("workoutList").innerHTML = list.map(function (w) {
      var name = FM.ui.escapeHtml(w.name);
      var act = FM.presets.activity(w.activity);
      var sub = w.minutes + " min" + (act.id !== "other" && act.name !== w.name ? " · " + act.name : "");
      return (
        '<div class="workout" data-id="' + w.id + '">' +
          '<span class="food-thumb" aria-hidden="true"><img class="food-3d" src="' + FM.presets.activityImg(act) + '" alt="" loading="lazy" decoding="async"></span>' +
          '<div class="min-w-0"><div class="entry-name">' + name + "</div>" +
          '<div class="entry-sub">' + FM.ui.escapeHtml(sub) + "</div></div>" +
          '<div class="entry-kcal">' + fmt.format(w.kcal) + " kcal</div>" +
          '<div class="entry-actions">' +
            '<button type="button" class="btn btn-ghost btn-icon" data-action="edit-workout" aria-label="Edit ' + name + '"><i data-lucide="pencil"></i></button>' +
            '<button type="button" class="btn btn-ghost btn-icon btn-danger-hover" data-action="delete-workout" aria-label="Delete ' + name + '"><i data-lucide="trash-2"></i></button>' +
          "</div>" +
        "</div>"
      );
    }).join("");
    FM.ui.icons();
  }

  /* ---------- Modal ---------- */
  function estimate() {
    var act = FM.presets.activity($("wActivity").value);
    var minutes = Number($("wMinutes").value) || 0;
    if (!act.met || !minutes) return null;
    return FM.nutrition.burnedKcal(act.met, FM.store.get().profile.weight, minutes);
  }

  function updateEstimate() {
    var est = estimate();
    var act = FM.presets.activity($("wActivity").value);
    var weight = FM.store.get().profile.weight;
    if (est === null) {
      $("burnHint").textContent = act.met
        ? "Enter a duration to get an estimate"
        : "Enter calories from your watch or fitness app";
      $("useBurnEstimate").hidden = true;
      return;
    }
    if (!kcalTouched) $("wKcal").value = est;
    $("burnHint").textContent = "Estimate for " + weight + " kg: " + fmt.format(est) + " kcal (MET " + act.met + ")";
    $("useBurnEstimate").hidden = Number($("wKcal").value) === est;
  }

  function onActivityChange() {
    var act = FM.presets.activity($("wActivity").value);
    var name = $("wName").value.trim();
    if (!name || name === lastAutoName) {
      $("wName").value = act.id === "other" ? "" : act.name;
      lastAutoName = $("wName").value;
    }
    if (act.id === "other" && !kcalTouched) $("wKcal").value = "";
    updateEstimate();
  }

  function open(workout) {
    $("workoutForm").classList.remove("was-validated");
    $("wId").value = workout ? workout.id : "";
    $("wActivity").value = workout ? workout.activity : "strength";
    $("wName").value = workout ? workout.name : FM.presets.activity("strength").name;
    $("wMinutes").value = workout ? workout.minutes : 45;
    $("wKcal").value = workout ? workout.kcal : "";
    lastAutoName = workout ? "" : $("wName").value;
    kcalTouched = !!workout; // keep saved calories when editing
    $("workoutTitle").textContent = workout ? "Edit workout" : "Log workout";
    $("workoutSubmit").textContent = workout ? "Save changes" : "Add workout";
    updateEstimate();
    modal.show();
  }

  function submit(evt) {
    evt.preventDefault();
    var form = $("workoutForm");
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      var bad = form.querySelector(":invalid");
      if (bad) bad.focus();
      return;
    }
    var date = ctx.getDate();
    var data = {
      activity: $("wActivity").value,
      name: $("wName").value,
      minutes: $("wMinutes").value,
      kcal: $("wKcal").value
    };
    var id = $("wId").value;
    modal.hide();
    if (id) {
      FM.store.updateWorkout(date, id, data);
      ctx.notify("Saved changes to " + data.name.trim());
    } else {
      var w = FM.store.addWorkout(date, data);
      ctx.notify("Added " + w.name + ", " + fmt.format(w.kcal) + " kcal burned", function () {
        FM.store.removeWorkout(date, w.id);
      });
    }
  }

  function onListClick(evt) {
    var btn = evt.target.closest("[data-action]");
    if (!btn) return;
    if (btn.dataset.action === "add-workout") { open(null); return; }
    var row = btn.closest(".workout");
    if (!row) return;
    var date = ctx.getDate();
    var w = FM.store.findWorkout(date, row.dataset.id);
    if (!w) return;
    if (btn.dataset.action === "edit-workout") open(w);
    if (btn.dataset.action === "delete-workout") {
      var snap = FM.store.removeWorkout(date, w.id);
      ctx.notify("Removed " + w.name, function () { FM.store.restoreItem(snap); });
    }
  }

  function init(context) {
    ctx = context;
    modal = new bootstrap.Modal($("workoutModal"));

    $("wActivity").innerHTML = FM.presets.ACTIVITIES.map(function (a) {
      return '<option value="' + a.id + '">' + a.name + (a.met ? " · MET " + a.met : "") + "</option>";
    }).join("");

    $("openWorkout").addEventListener("click", function () { open(null); });
    $("workoutList").addEventListener("click", onListClick);
    $("workoutForm").addEventListener("submit", submit);
    $("wActivity").addEventListener("change", onActivityChange);
    $("wMinutes").addEventListener("input", updateEstimate);
    $("wKcal").addEventListener("input", function () { kcalTouched = true; updateEstimate(); });
    $("useBurnEstimate").addEventListener("click", function () {
      var est = estimate();
      if (est !== null) { $("wKcal").value = est; kcalTouched = false; }
      updateEstimate();
    });
    $("workoutModal").addEventListener("shown.bs.modal", function () { $("wActivity").focus(); });
  }

  FM.exercise = { init: init, render: render, open: open };
})(window.FitMacro = window.FitMacro || {});
