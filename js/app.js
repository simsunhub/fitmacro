/* ==========================================================================
   app.js — wires user actions to the store and starts the app
   v2 integration points are marked "v2" below: food log search/filter,
   water target in the profile, the shared context passed to the new
   feature modules (water.js, exercise.js, history.js), and Reset all data.
   ========================================================================== */
(function (FM) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var fmt = FM.ui.fmt;

  /** View state that is not saved: which day is on screen, plus v2 log search/filter. */
  var view = {
    date: FM.store.todayKey(),
    search: "",
    filter: "all",
    onPickDay: function (date) { setDate(date); }
  };

  var entryModal, confirmModal, toast, profilePanel;
  var undoAction = null;
  var confirmAction = null;

  function render() {
    FM.ui.render(view);
    FM.water.render(view.date);     // v2
    FM.exercise.render(view.date);  // v2
    FM.progress.render(view.date);  // v5
    if (FM.suggest) FM.suggest.render(view.date);  // v8.10
  }

  function setDate(date) {
    var today = FM.store.todayKey();
    view.date = date > today ? today : date;
    render();
  }

  /** v2: what the feature modules may use from the app. */
  var context = {
    getDate: function () { return view.date; },
    setDate: setDate,
    /** Opens a day on the Today tab (used by the history table) */
    openDay: function (date) {
      setDate(date);
      switchTab("today");
      var label = FM.store.parseKey(view.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      notify("Opened " + label);
    },
    notify: function (text, undo) { notify(text, undo); },
    quickMeal: function () { return selectedQuickMeal(); },  // v8.10
    mealLabel: function (id) { return mealLabel(id); }
  };

  function mealLabel(id) {
    var m = FM.presets.MEALS.find(function (x) { return x.id === id; });
    return m ? m.label : id;
  }

  function selectedQuickMeal() {
    var checked = document.querySelector('input[name="quickMeal"]:checked');
    return checked ? checked.value : FM.presets.mealForNow();
  }

  /* ---------- Toast with optional undo ---------- */
  function notify(text, undo) {
    $("toastText").textContent = text;
    undoAction = undo || null;
    $("toastUndo").hidden = !undo;
    toast.show();
  }

  /* ---------- Confirm dialog ---------- */
  function ask(title, text, okLabel, action, danger) {
    $("confirmTitle").textContent = title;
    $("confirmText").textContent = text;
    $("confirmOk").textContent = okLabel;
    $("confirmOk").classList.toggle("btn-danger-fm", !!danger);
    $("confirmOk").classList.toggle("btn-accent", !danger);
    confirmAction = action;
    confirmModal.show();
  }

  /* ---------- Entry modal ---------- */
  function fillSelects() {
    $("eMeal").innerHTML = FM.presets.MEALS.map(function (m) {
      return '<option value="' + m.id + '">' + m.label + "</option>";
    }).join("");
    $("ePreset").innerHTML = '<option value="">Type it in yourself</option>' +
      FM.presets.FOODS.map(function (f) {
        return '<option value="' + f.id + '">' + f.name + " · " + f.serving + " · " + f.kcal + " kcal</option>";
      }).join("");
    $("pActivity").innerHTML = FM.nutrition.ACTIVITY_LEVELS.map(function (a) {
      return '<option value="' + a.id + '">' + a.label + "</option>";
    }).join("");
    $("pGoal").innerHTML = FM.nutrition.GOALS.map(function (gl) {
      return '<option value="' + gl.id + '">' + gl.label + "</option>";
    }).join("");
  }

  /* v8.10: the same dialog also adds the user's own Quick add option (mode "quick") */
  function setEntryMode(mode, entry) {
    var quick = mode === "quick";
    $("eMode").value = quick ? "quick" : "";
    $("eMeal").closest("[class*='col-']").hidden = quick;
    $("eWater").closest("[class*='col-']").hidden = quick || !!entry;
    $("eWater").value = "";
    if (quick) {
      $("ePreset").closest(".col-12").hidden = true;
      $("entryTitle").textContent = "New Quick add option";
      $("entrySubmit").textContent = "Save option";
    }
  }

  function openQuickOption() {
    openEntry(null, null, "quick");
  }

  function openEntry(entry, meal, mode) {
    var form = $("entryForm");
    form.classList.remove("was-validated");
    $("ePreset").value = "";
    $("eId").value = entry ? entry.id : "";
    $("eMeal").value = entry ? entry.meal : (meal || FM.presets.mealForNow());
    $("eName").value = entry ? entry.name : "";
    $("eGrams").value = entry ? entry.grams : "";
    $("eKcal").value = entry ? entry.kcal : "";
    $("eProtein").value = entry ? entry.protein : "";
    $("eCarbs").value = entry ? entry.carbs : "";
    $("eFat").value = entry ? entry.fat : "";
    $("ePreset").closest(".col-12").hidden = !!entry;
    $("entryTitle").textContent = entry ? "Edit entry" : "Log food";
    $("entrySubmit").textContent = entry ? "Save changes" : "Add to log";
    setEntryMode(mode, entry);
    updateKcalCheck();
    entryModal.show();
  }

  /** Compare typed calories with 4/4/9 kcal per gram of the typed macros. */
  function updateKcalCheck() {
    var m = {
      protein: Number($("eProtein").value) || 0,
      carbs: Number($("eCarbs").value) || 0,
      fat: Number($("eFat").value) || 0
    };
    var fromMacros = Math.round(FM.nutrition.kcalFromMacros(m));
    var typed = Number($("eKcal").value) || 0;
    var hasMacros = fromMacros > 0;
    var close = typed > 0 && Math.abs(typed - fromMacros) <= Math.max(10, fromMacros * 0.08);
    $("kcalCheck").textContent = hasMacros
      ? "Protein, carbs and fat add up to " + fmt.format(fromMacros) + " kcal"
      : "Enter macros to check the calories";
    $("useMacroKcal").hidden = !hasMacros || close;
  }

  function applyPreset(id) {
    var f = FM.presets.food(id);
    if (!f) return;
    $("eName").value = f.name;
    $("eGrams").value = f.grams;
    $("eKcal").value = f.kcal;
    $("eProtein").value = f.protein;
    $("eCarbs").value = f.carbs;
    $("eFat").value = f.fat;
    updateKcalCheck();
  }

  function submitEntry(evt) {
    evt.preventDefault();
    var form = $("entryForm");
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      var bad = form.querySelector(":invalid");
      if (bad) bad.focus();
      return;
    }
    var date = view.date;
    var data = {
      meal: $("eMeal").value,
      name: $("eName").value,
      grams: $("eGrams").value,
      kcal: $("eKcal").value,
      protein: $("eProtein").value,
      carbs: $("eCarbs").value,
      fat: $("eFat").value
    };
    var id = $("eId").value;
    entryModal.hide();
    if ($("eMode").value === "quick") {  // v8.10: save as a Quick add option, don't log it
      var q = FM.store.addQuickFood(data);
      notify("Saved " + q.name + " to Quick add", function () { FM.store.removeQuickFood(q.id); });
      return;
    }
    var waterMl = Math.round(Number($("eWater").value) || 0);  // v8.10: optional water with the meal
    if (id) {
      FM.store.updateFood(date, id, data);
      notify("Saved changes to " + data.name.trim());
    } else {
      var e = FM.store.addFood(date, data);
      if (waterMl > 0) {
        FM.store.addWater(date, waterMl);
        notify("Added " + e.name + " to " + mealLabel(e.meal) + " with " + fmt.format(waterMl) + " ml of water", function () {
          FM.store.removeFood(date, e.id);
          FM.store.undoWater(date);
        });
      } else {
        notify("Added " + e.name + " to " + mealLabel(e.meal), function () { FM.store.removeFood(date, e.id); });
      }
    }
  }

  /* ---------- Food log actions (event delegation) ---------- */
  function onLogClick(evt) {
    var btn = evt.target.closest("[data-action]");
    if (!btn) return;
    var action = btn.dataset.action;
    if (action === "add-to") { openEntry(null, btn.dataset.meal); return; }
    if (action === "clear-search") { $("logSearch").value = ""; view.search = ""; render(); $("logSearch").focus(); return; }

    var row = btn.closest(".entry");
    if (!row) return;
    var date = view.date;
    var entry = FM.store.findFood(date, row.dataset.id);
    if (!entry) return;

    if (action === "edit") openEntry(entry);
    if (action === "favorite") {  // v5
      var added = FM.store.toggleFavorite(entry);
      notify(added ? "Saved " + entry.name + " to favorites" : "Removed " + entry.name + " from favorites");
    }
    if (action === "delete") {
      var snap = FM.store.removeFood(date, entry.id);
      notify("Removed " + entry.name, function () { FM.store.restoreItem(snap); });
    }
  }

  /* v5: favourites in Quick add */
  function onFavClick(evt) {
    var btn = evt.target.closest("[data-action]");
    var chip = evt.target.closest("[data-fav]");
    if (!btn || !chip) return;
    var fav = FM.store.favorites().find(function (f) { return f.id === chip.dataset.fav; });
    if (!fav) return;
    if (btn.dataset.action === "fav-add") {
      var date = view.date, meal = selectedQuickMeal();
      var e = FM.store.addFavoriteFood(date, fav, meal);
      notify("Added " + fav.name + " to " + mealLabel(meal), function () { FM.store.removeFood(date, e.id); });
    }
    if (btn.dataset.action === "fav-remove") {
      var snap = FM.store.removeFavorite(fav.id);
      notify("Removed " + fav.name + " from favorites", function () { FM.store.restoreFavorite(snap); });
    }
  }

  /* v5: light / dark theme. The <head> script sets it before paint; this flips and saves it. */
  function syncThemeButton() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    $("themeToggle").setAttribute("aria-pressed", String(dark));
    $("themeToggle").setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0c0c0d" : "#ffffff");
  }
  function toggleTheme() {
    var root = document.documentElement;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.classList.add("theme-switching");
    root.setAttribute("data-theme", next);
    root.setAttribute("data-bs-theme", next);
    try { localStorage.setItem("fitmacro-theme", next); } catch (e) {}
    syncThemeButton();
    // Charts read their colors from CSS variables, so rebuild them
    FM.charts.destroy();
    FM.progress.resetChart();
    render();
    setTimeout(function () { root.classList.remove("theme-switching"); }, 400);
  }

  function onPresetClick(evt) {
    if (evt.target.closest("[data-action='quick-new']")) { openQuickOption(); return; }  // v8.10
    var row = evt.target.closest("[data-food]");
    if (!row) return;
    var food = FM.presets.quickFood(row.dataset.food);
    if (!food) return;
    if (evt.target.closest("[data-action='preset-fav']")) {
      // Save the quick-add item as a favourite (or take it off again)
      var added = FM.store.toggleFavorite(FM.store.presetAsFood(food));
      notify(added ? "Saved " + food.name + " to favorites" : "Removed " + food.name + " from favorites");
      return;
    }
    if (evt.target.closest("[data-action='preset-remove']")) {  // v8.10: drop one of the user's own options
      var snap = FM.store.removeQuickFood(row.dataset.food.slice(2));
      if (snap) notify("Removed " + food.name + " from Quick add", function () { FM.store.restoreQuickFood(snap); });
      return;
    }
    var meal = selectedQuickMeal();
    var date = view.date;
    var e = FM.store.addPresetFood(date, food, meal);
    notify("Added " + food.name + " to " + mealLabel(meal), function () { FM.store.removeFood(date, e.id); });
  }

  /* ---------- Profile panel ---------- */
  function readProfileForm() {
    var custom = $("pCustom").checked ? {
      protein: Number($("pProtein").value) || 0,
      carbs: Number($("pCarbs").value) || 0,
      fat: Number($("pFat").value) || 0
    } : null;
    return {
      age: Number($("pAge").value),
      gender: $("pGender").value,
      height: Number($("pHeight").value),
      weight: Number($("pWeight").value),
      activity: $("pActivity").value,
      goal: $("pGoal").value,
      custom: custom,
      waterTargetMl: Math.round((Number($("pWater").value) || 2.5) * 1000)  // v2
    };
  }

  function fillProfileForm() {
    var p = FM.store.get().profile;
    var t = FM.nutrition.targets(p);
    $("profileForm").classList.remove("was-validated");
    $("pAge").value = p.age;
    $("pGender").value = p.gender;
    $("pHeight").value = p.height;
    $("pWeight").value = p.weight;
    $("pActivity").value = p.activity;
    $("pGoal").value = p.goal;
    $("pCustom").checked = !!p.custom;
    $("pProtein").value = t.protein;
    $("pCarbs").value = t.carbs;
    $("pFat").value = t.fat;
    $("pWater").value = p.waterTargetMl / 1000;  // v2
    updateProfileReadout();
  }

  /** Live BMR / TDEE / target while the user edits the form. */
  function updateProfileReadout(changedField) {
    var p = readProfileForm();
    // v2: water target hint
    var glasses = Math.ceil(p.waterTargetMl / FM.presets.GLASS_ML);
    $("waterHint").textContent = $("pWater").checkValidity()
      ? glasses + " glasses of " + FM.presets.GLASS_ML + " ml"
      : "Between 0.5 and 6 L";
    var custom = $("pCustom").checked;
    ["pProtein", "pCarbs", "pFat"].forEach(function (id) { $(id).disabled = !custom; });

    var basicsValid = ["pAge", "pHeight", "pWeight"].every(function (id) { return $(id).checkValidity(); });
    if (!basicsValid) {
      $("rBmr").textContent = "–";
      $("rTdee").textContent = "–";
      $("rTarget").textContent = "–";
      $("rFormula").textContent = "Enter age 14–100, height 120–230 cm and weight 35–250 kg";
      return;
    }

    // In auto mode the gram inputs mirror the calculated values
    if (!custom) {
      var auto = FM.nutrition.targets(Object.assign({}, p, { custom: null }));
      $("pProtein").value = auto.protein;
      $("pCarbs").value = auto.carbs;
      $("pFat").value = auto.fat;
    } else if (changedField === "pCustom") {
      // switching to manual keeps the current auto numbers as a starting point
      p = readProfileForm();
    }

    var t = FM.nutrition.targets(p);
    var act = FM.nutrition.activity(p.activity);
    var goal = FM.nutrition.goal(p.goal);
    $("rBmr").textContent = fmt.format(t.bmr);
    $("rTdee").textContent = fmt.format(t.tdee);
    $("rTarget").textContent = fmt.format(t.kcal);

    var sign = p.gender === "female" ? "− 161" : "+ 5";
    $("rFormula").textContent =
      "BMR = 10 × " + p.weight + " + 6.25 × " + p.height + " − 5 × " + p.age + " " + sign + " = " + fmt.format(t.bmr) + "\n" +
      "TDEE = " + fmt.format(t.bmr) + " × " + act.factor + " = " + fmt.format(t.tdee) +
      (goal.adjust ? ", then " + (goal.adjust > 0 ? "+" : "−") + Math.abs(goal.adjust * 100) + "% for your goal" : "");
    $("rFormula").style.whiteSpace = "pre-line";

    $("macroHint").textContent = custom
      ? "Your grams add up to " + fmt.format(t.kcal) + " kcal (goal suggests " + fmt.format(t.goalKcal) + ")"
      : "Protein " + goal.proteinPerKg + " g per kg, fat " + Math.round(FM.nutrition.FAT_SHARE * 100) + "% of calories, carbs fill the rest";
  }

  function submitProfile(evt) {
    evt.preventDefault();
    var form = $("profileForm");
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }
    FM.store.setProfile(readProfileForm());
    profilePanel.hide();
    var t = FM.nutrition.targets(FM.store.get().profile);
    notify("Targets saved: " + fmt.format(t.kcal) + " kcal and " + FM.water.litres(FM.store.get().profile.waterTargetMl) + " L water");
  }

  /* ---------- Startup ---------- */
  function bind() {
    $("prevDay").addEventListener("click", function () { setDate(FM.store.addDays(view.date, -1)); });
    // v3: week strip day buttons
    $("weekStrip").addEventListener("click", function (evt) {
      var btn = evt.target.closest("[data-date]");
      if (btn && !btn.disabled) setDate(btn.dataset.date);
    });

    // v2: food log search and meal filter
    $("logSearch").addEventListener("input", function () { view.search = this.value; FM.ui.render(view); });
    document.querySelectorAll('input[name="logFilter"]').forEach(function (r) {
      r.addEventListener("change", function () { view.filter = this.value; FM.ui.render(view); });
    });
    $("nextDay").addEventListener("click", function () { setDate(FM.store.addDays(view.date, 1)); });
    // v8.7: the nav "Log food" button is gone; the hero button and the floating + open the dialog
    FM.openAddFood = function () { openEntry(null, selectedQuickMeal()); };
    $("heroAdd").addEventListener("click", function () { openEntry(null, selectedQuickMeal()); });  // v4 hero button

    $("foodLog").addEventListener("click", onLogClick);
    $("presetList").addEventListener("click", onPresetClick);
    $("favList").addEventListener("click", onFavClick);  // v5
    $("themeToggle").addEventListener("click", toggleTheme);  // v5

    $("entryForm").addEventListener("submit", submitEntry);
    $("ePreset").addEventListener("change", function () { applyPreset(this.value); });
    ["eKcal", "eProtein", "eCarbs", "eFat"].forEach(function (id) {
      $(id).addEventListener("input", updateKcalCheck);
    });
    $("useMacroKcal").addEventListener("click", function () {
      $("eKcal").value = Math.round(FM.nutrition.kcalFromMacros({
        protein: Number($("eProtein").value) || 0,
        carbs: Number($("eCarbs").value) || 0,
        fat: Number($("eFat").value) || 0
      }));
      updateKcalCheck();
    });
    $("entryModal").addEventListener("shown.bs.modal", function () {
      var first = $("eId").value ? $("eName") : $("ePreset");
      first.focus();
    });

    $("profilePanel").addEventListener("show.bs.offcanvas", fillProfileForm);
    $("profileForm").addEventListener("input", function (e) { updateProfileReadout(e.target.id); });
    $("profileForm").addEventListener("change", function (e) { updateProfileReadout(e.target.id); });
    $("profileForm").addEventListener("submit", submitProfile);

    $("toastUndo").addEventListener("click", function () {
      if (undoAction) undoAction();
      undoAction = null;
      toast.hide();
    });

    $("confirmOk").addEventListener("click", function () {
      var action = confirmAction;
      confirmAction = null;
      confirmModal.hide();
      if (action) action();
    });

    document.querySelectorAll("[data-action='clear-day']").forEach(function (b) {
      b.addEventListener("click", function () {
        var date = view.date;
        var foods = FM.store.foodsFor(date).length;
        var workouts = FM.store.workoutsFor(date).length;
        var water = FM.store.waterFor(date);
        ask("Clear this day",
          "Removes " + foods + " food " + (foods === 1 ? "entry" : "entries") + ", " +
          workouts + " " + (workouts === 1 ? "workout" : "workouts") + " and " +
          FM.water.litres(water) + " L of water logged on " + $("daySub").textContent + ".",
          "Clear day", function () {
            FM.store.clearDay(date);
            notify("Cleared " + $("daySub").textContent);
          });
      });
    });
    document.querySelectorAll("[data-action='reset-demo']").forEach(function (b) {
      b.addEventListener("click", function () {
        ask("Reset demo data", "Replaces your profile and everything you logged with the sample week of meals, workouts and water.", "Reset", function () {
          FM.store.resetDemo();
          view.date = FM.store.todayKey();
          render();
          notify("Demo data restored");
        });
      });
    });
    // v2: "Reset all data" replaces "Delete all data" and states exactly what goes
    document.querySelectorAll("[data-action='reset-all']").forEach(function (b) {
      b.addEventListener("click", function () {
        var days = FM.store.loggedDates().length;
        ask("Reset all data",
          "Deletes every meal, workout and water entry on all " + days + " logged " + (days === 1 ? "day" : "days") +
          " and restores the default profile. This can't be undone.",
          "Reset all data", function () {
            FM.store.resetAll();
            view.date = FM.store.todayKey();
            render();
            notify("All data reset");
          }, true);
      });
    });

    // Recovery code (password reset without a server)
    var recoveryModal = new bootstrap.Modal($("recoveryModal"));
    var me = FM.auth && FM.auth.currentUser();
    if (me && me.isDemo && $("recoveryItem")) $("recoveryItem").hidden = true;
    document.querySelectorAll("[data-action='recovery']").forEach(function (b) {
      b.addEventListener("click", function () {
        $("recoveryShow").hidden = true;
        $("recoveryMake").hidden = false;
        $("recoveryClose").textContent = "Cancel";
        $("copyRecoveryText").textContent = "Copy code";
        recoveryModal.show();
      });
    });
    $("recoveryMake").addEventListener("click", function () {
      var code = FM.auth.newRecoveryCode();
      if (!code) return;
      $("recoveryCode").textContent = code;
      $("recoveryShow").hidden = false;
      $("recoveryMake").hidden = true;
      $("recoveryClose").textContent = "Done";
    });
    $("copyRecovery").addEventListener("click", function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText($("recoveryCode").textContent).then(function () {
        $("copyRecoveryText").textContent = "Copied";
      }, function () {});
    });

    document.querySelectorAll("[data-action='logout']").forEach(function (b) {
      b.addEventListener("click", function () {
        if (FM.auth) FM.auth.logout();
        window.location.href = "index.html";
      });
    });

    // Dashboard tab navigation (Today / Meals / Move & Water / Progress / FAQ)
    document.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.dataset.tab);
      });
    });

    // Default quick-add meal follows the time of day
    var q = document.querySelector('input[name="quickMeal"][value="' + FM.presets.mealForNow() + '"]');
    if (q) q.checked = true;
  }

  function switchTab(tab, skipScroll) {
    var views = document.querySelectorAll("[data-view]");
    if (!views.length) return;
    var valid = Array.prototype.some.call(views, function (v) { return v.dataset.view === tab; });
    var target = valid ? tab : "today";

    views.forEach(function (v) {
      var active = v.dataset.view === target;
      v.hidden = !active;
      v.classList.toggle("is-active", active);
      if (active) {
        v.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
      }
    });
    document.querySelectorAll("[data-tab]").forEach(function (b) {
      var active = b.dataset.tab === target;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });

    try { history.replaceState(null, "", "#" + target); } catch (e) {}
    if (!skipScroll) window.scrollTo({ top: 0, behavior: "smooth" });
    // Re-render so Chart.js canvases inside newly shown tabs size cleanly
    requestAnimationFrame(function () { render(); });
  }

  function syncAccountUI() {
    var u = FM.auth && FM.auth.currentUser ? FM.auth.currentUser() : null;
    if (!u) return;
    if ($("userName")) $("userName").textContent = u.name;
    if ($("userEmail")) $("userEmail").textContent = u.email;
    if ($("userInitials")) $("userInitials").textContent = FM.auth.initials(u.name);
    if ($("dashUserName")) $("dashUserName").textContent = u.name.split(/\s+/)[0] || u.name;
  }

  function start() {
    if (FM.auth && !FM.auth.requireAuth()) return;
    entryModal = new bootstrap.Modal($("entryModal"));
    confirmModal = new bootstrap.Modal($("confirmModal"));
    profilePanel = bootstrap.Offcanvas.getOrCreateInstance($("profilePanel"));
    toast = new bootstrap.Toast($("toast"));

    if (window.Chart) {
      Chart.defaults.font.family = getComputedStyle(document.documentElement).getPropertyValue("--fm-font");
    }

    var state = FM.store.load();
    FM.store.subscribe(render);
    fillSelects();
    FM.ui.init();
    bind();
    syncAccountUI();
    // v2 feature modules
    FM.water.init(context);
    FM.exercise.init(context);
    FM.history.init(context);
    FM.progress.init(context);  // v5
    if (FM.suggest) FM.suggest.init(context);  // v8.10
    if (FM.stats) FM.stats.init();  // v7.3
    syncThemeButton();
    render();

    var hashTab = (window.location.hash || "").replace("#", "");
    switchTab(hashTab || "today", true);

    if (state.migratedFrom === 1) {
      delete state.migratedFrom;
      notify("Your saved log was moved to the new per-day format");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})(window.FitMacro = window.FitMacro || {});
