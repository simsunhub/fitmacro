/* ==========================================================================
   store.js — app state and localStorage persistence
   --------------------------------------------------------------------------
   v2 state shape (saved under "fitmacro-state"). Logs are stored per date,
   keyed "YYYY-MM-DD", so each day can be opened and reviewed on its own:
   {
     version: 2,
     profile: { age, gender, height, weight, activity, goal,
                custom: null | {protein, carbs, fat},
                waterTargetMl },                       // NEW in v2
     days: {
       "2026-11-29": {
         foods:    [{ id, meal, name, grams, kcal, protein, carbs, fat, createdAt }],
         workouts: [{ id, activity, name, minutes, kcal, createdAt }],   // NEW in v2
         water:    [250, 500, 250]                                       // NEW in v2 (ml per add)
       }
     },
     weights:   { "2026-12-07": 79.4 },                // NEW in v5: kg per date
     favorites: [{ id, name, grams, kcal, protein, carbs, fat }]   // NEW in v5
   }

   Backward compatibility: v1 saved one flat `entries` array with a `date`
   on each entry under "fitmacro-state-v1". On load it is migrated into
   `days`, saved under the new key, and the old key is removed.

   Every change goes through a function here, which saves and then notifies
   subscribers so the UI can re-render.
   ========================================================================== */
(function (FM) {
  "use strict";

  var STORAGE_KEY = "fitmacro-state";
  var LEGACY_KEY_V1 = "fitmacro-state-v1";
  var DEFAULT_WATER_ML = 2500;
  var KINDS = ["foods", "workouts"];

  var listeners = [];
  var state = null;

  /* ---------- Date helpers (local time, not UTC) ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function todayKey() { return dateKey(new Date()); }
  function isDateKey(s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s); }
  function parseKey(key) {
    var p = key.split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function addDays(key, n) {
    var d = parseKey(key);
    d.setDate(d.getDate() + n);
    return dateKey(d);
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  /** Round grams to one decimal to keep stored numbers tidy. */
  function r1(n) { return Math.round((Number(n) || 0) * 10) / 10; }
  function num(n) { return Math.max(0, Math.round(Number(n) || 0)); }

  /* ---------- Normalisers: every item is cleaned before it is stored ---------- */
  function cleanFood(d, keep) {
    return {
      id: keep && keep.id || d.id || uid(),
      meal: d.meal,
      name: String(d.name || "").trim(),
      grams: num(d.grams),
      kcal: num(d.kcal),
      protein: r1(d.protein),
      carbs: r1(d.carbs),
      fat: r1(d.fat),
      createdAt: keep && keep.createdAt || d.createdAt || Date.now()
    };
  }

  function cleanWorkout(d, keep) {
    return {
      id: keep && keep.id || d.id || uid(),
      activity: d.activity || "other",
      name: String(d.name || "").trim(),
      minutes: num(d.minutes),
      kcal: num(d.kcal),
      createdAt: keep && keep.createdAt || d.createdAt || Date.now()
    };
  }

  var CLEAN = { foods: cleanFood, workouts: cleanWorkout };

  function blankDay() { return { foods: [], workouts: [], water: [] }; }

  function cleanProfile(p) {
    var base = JSON.parse(JSON.stringify(FM.presets.DEMO_PROFILE));
    var out = Object.assign(base, p || {});
    if (!out.waterTargetMl) out.waterTargetMl = DEFAULT_WATER_ML;
    return out;
  }

  /* v5: weigh-ins and favourite foods */
  function cleanWeights(w) {
    var out = {};
    Object.keys(w || {}).forEach(function (k) {
      var kg = r1(w[k]);
      if (isDateKey(k) && kg >= 20 && kg <= 400) out[k] = kg;
    });
    return out;
  }
  function cleanFavorite(f) {
    var c = cleanFood(f);
    return { id: c.id, name: c.name, grams: c.grams, kcal: c.kcal, protein: c.protein, carbs: c.carbs, fat: c.fat };
  }
  function cleanFavorites(list) {
    return (Array.isArray(list) ? list : []).filter(function (f) { return f && f.name; }).map(cleanFavorite);
  }
  function sameFood(a, b) {
    return a.name.trim().toLowerCase() === b.name.trim().toLowerCase() && num(a.grams) === num(b.grams);
  }

  /* ---------- Demo data ---------- */
  function foodFromPreset(food, meal, servings) {
    var s = servings || 1;
    return cleanFood({
      meal: meal,
      name: food.name,
      grams: food.grams * s,
      kcal: food.kcal * s,
      protein: food.protein * s,
      carbs: food.carbs * s,
      fat: food.fat * s
    });
  }

  function demoState() {
    var today = todayKey();
    var profile = cleanProfile(FM.presets.DEMO_PROFILE);
    var days = {};
    FM.presets.DEMO_DAYS.forEach(function (items, daysAgo) {
      var date = addDays(today, -daysAgo);
      var day = blankDay();
      items.forEach(function (item) {
        var food = FM.presets.food(item[1]);
        if (food) day.foods.push(foodFromPreset(food, item[0], item[2]));
      });
      (FM.presets.DEMO_WORKOUTS[daysAgo] || []).forEach(function (w) {
        var act = FM.presets.activity(w[0]);
        day.workouts.push(cleanWorkout({
          activity: act.id,
          name: act.name,
          minutes: w[1],
          kcal: FM.nutrition.burnedKcal(act.met, profile.weight, w[1])
        }));
      });
      day.water = (FM.presets.DEMO_WATER[daysAgo] || []).slice();
      days[date] = day;
    });
    // v5: two weeks of weigh-ins drifting down towards the profile weight
    var weights = {};
    for (var i = 13; i >= 0; i--) {
      if (i % 2 && i !== 13) continue; // every other day, like a real log
      weights[addDays(today, -i)] = i === 0 ? profile.weight : r1(profile.weight + i * 0.11 + (i % 3 ? 0.15 : -0.1));
    }
    var favorites = ["oats", "chicken"].map(function (id) { return FM.presets.food(id); })
      .filter(Boolean).map(function (f) { return cleanFavorite(f); });
    return { version: 2, profile: profile, days: days, weights: weights, favorites: favorites, quickFoods: [] };
  }

  function emptyState() {
    return { version: 2, profile: cleanProfile(null), days: {}, weights: {}, favorites: [], quickFoods: [] };
  }

  /* ---------- Migration and validation ---------- */

  /** v1 → v2: group the flat entries array by date. */
  function migrateV1(v1) {
    var days = {};
    (v1.entries || []).forEach(function (e) {
      if (!isDateKey(e.date)) return;
      if (!days[e.date]) days[e.date] = blankDay();
      days[e.date].foods.push(cleanFood(e));
    });
    return { version: 2, profile: cleanProfile(v1.profile), days: days, weights: {}, favorites: [], quickFoods: [] };
  }

  /** Repair a v2 object: drop bad keys, make sure each day has all three lists. */
  function normaliseV2(s) {
    var days = {};
    Object.keys(s.days || {}).forEach(function (key) {
      if (!isDateKey(key)) return;
      var d = s.days[key] || {};
      days[key] = {
        foods: Array.isArray(d.foods) ? d.foods.map(function (x) { return cleanFood(x); }) : [],
        workouts: Array.isArray(d.workouts) ? d.workouts.map(function (x) { return cleanWorkout(x); }) : [],
        water: Array.isArray(d.water) ? d.water.map(num).filter(Boolean) : []
      };
    });
    return { version: 2, profile: cleanProfile(s.profile), days: days,
      weights: cleanWeights(s.weights), favorites: cleanFavorites(s.favorites),
      quickFoods: cleanFavorites(s.quickFoods) };  // v8.10: the user's own Quick add options
  }

  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }

  /* ---------- Persistence (scoped per user when auth.js is active) ---------- */
  function activeKey() {
    return FM.auth && FM.auth.storageKey ? FM.auth.storageKey() : STORAGE_KEY;
  }

  function load() {
    var key = activeKey();
    var saved = readJSON(key);
    var legacy = readJSON(LEGACY_KEY_V1);
    var user = FM.auth && FM.auth.currentUser ? FM.auth.currentUser() : null;

    if (saved && saved.version === 2 && saved.days) {
      state = normaliseV2(saved);
    } else if (!user && legacy && legacy.version === 1 && Array.isArray(legacy.entries)) {
      state = migrateV1(legacy);
      state.migratedFrom = 1; // read once by app.js to tell the user, never saved
    } else if (user && !user.isDemo) {
      state = emptyState(); // newly registered account starts clean
    } else {
      state = demoState(); // demo account or anonymous first visit
    }
    save();
    if (!user) {
      try { localStorage.removeItem(LEGACY_KEY_V1); } catch (e) {}
    }
    return state;
  }

  function save() {
    try {
      var copy = { version: 2, profile: state.profile, days: state.days, weights: state.weights, favorites: state.favorites,
        quickFoods: state.quickFoods };
      localStorage.setItem(activeKey(), JSON.stringify(copy));
    } catch (e) {
      // Private mode or full storage: the app keeps working for this session
    }
  }

  function commit(reason) {
    save();
    listeners.forEach(function (fn) { fn(state, reason); });
  }

  /** Day object for a date; `create` adds it to state, otherwise a blank copy is returned. */
  function day(date, create) {
    if (state.days[date]) return state.days[date];
    if (!create) return blankDay();
    state.days[date] = blankDay();
    return state.days[date];
  }

  /** Remove a day that no longer holds anything, so history only lists real days. */
  function prune(date) {
    var d = state.days[date];
    if (d && !d.foods.length && !d.workouts.length && !d.water.length) delete state.days[date];
  }

  function sum(list, field) {
    return list.reduce(function (s, x) { return s + (field ? Number(x[field]) || 0 : Number(x) || 0); }, 0);
  }

  /* ---------- Generic item operations for foods and workouts ---------- */
  function addItem(kind, date, data) {
    var item = CLEAN[kind](data);
    day(date, true)[kind].push(item);
    commit("add-" + kind);
    return item;
  }

  function updateItem(kind, date, id, data) {
    var list = day(date)[kind];
    var i = list.findIndex(function (x) { return x.id === id; });
    if (i < 0) return null;
    list[i] = CLEAN[kind](data, list[i]);
    commit("update-" + kind);
    return list[i];
  }

  /** Removes an item and returns a snapshot that restoreItem can put back. */
  function removeItem(kind, date, id) {
    var list = day(date)[kind];
    var i = list.findIndex(function (x) { return x.id === id; });
    if (i < 0) return null;
    var removed = list.splice(i, 1)[0];
    prune(date);
    commit("remove-" + kind);
    return { kind: kind, date: date, index: i, item: removed };
  }

  function restoreItem(snap) {
    var list = day(snap.date, true)[snap.kind];
    list.splice(Math.min(snap.index, list.length), 0, snap.item);
    commit("restore-" + snap.kind);
  }

  function findItem(kind, date, id) {
    return day(date)[kind].find(function (x) { return x.id === id; }) || null;
  }

  /* ---------- Public API ---------- */
  FM.store = {
    KINDS: KINDS,
    todayKey: todayKey,
    addDays: addDays,
    parseKey: parseKey,
    isDateKey: isDateKey,
    load: load,

    get: function () { return state; },
    subscribe: function (fn) { listeners.push(fn); },

    /* Reading a day */
    foodsFor: function (date) { return day(date).foods; },
    workoutsFor: function (date) { return day(date).workouts; },
    waterLogFor: function (date) { return day(date).water; },
    waterFor: function (date) { return sum(day(date).water); },
    burnedFor: function (date) { return sum(day(date).workouts, "kcal"); },
    findFood: function (date, id) { return findItem("foods", date, id); },
    findWorkout: function (date, id) { return findItem("workouts", date, id); },

    /** Dates that have anything logged, newest first. */
    loggedDates: function () {
      return Object.keys(state.days).sort().reverse();
    },

    /* Foods */
    addFood: function (date, data) { return addItem("foods", date, data); },
    /** The food a quick-add preset logs, without saving it (used for favourites). */
    presetAsFood: function (food) { return foodFromPreset(food, null, 1); },
    addPresetFood: function (date, food, meal) { return addItem("foods", date, foodFromPreset(food, meal, 1)); },
    updateFood: function (date, id, data) { return updateItem("foods", date, id, data); },
    removeFood: function (date, id) { return removeItem("foods", date, id); },

    /* NEW in v2: workouts */
    addWorkout: function (date, data) { return addItem("workouts", date, data); },
    updateWorkout: function (date, id, data) { return updateItem("workouts", date, id, data); },
    removeWorkout: function (date, id) { return removeItem("workouts", date, id); },

    restoreItem: restoreItem,

    /* NEW in v2: water (each add is kept so it can be undone one at a time) */
    addWater: function (date, ml) {
      day(date, true).water.push(num(ml));
      commit("water");
    },
    undoWater: function (date) {
      var w = day(date).water;
      var last = w.length ? w.pop() : 0;
      prune(date);
      commit("water");
      return last;
    },
    /** Clears the day's water and returns the old list so it can be restored. */
    resetWater: function (date) {
      var old = day(date).water.slice();
      if (state.days[date]) state.days[date].water = [];
      prune(date);
      commit("water");
      return old;
    },
    restoreWater: function (date, list) {
      day(date, true).water = list.slice();
      commit("water");
    },

    /* NEW in v5: weigh-ins (kg per date). Saving one also updates the profile weight
       when it is the newest weigh-in, so calorie targets follow your weight. */
    weights: function () { return state.weights; },
    setWeight: function (date, kg) {
      var old = state.weights[date];
      state.weights[date] = r1(kg);
      var newest = Object.keys(state.weights).sort().pop();
      if (newest === date) state.profile.weight = r1(kg);
      commit("weight");
      return old;
    },
    removeWeight: function (date) {
      var old = state.weights[date];
      delete state.weights[date];
      commit("weight");
      return old;
    },

    /* NEW in v5: favourite foods for one-tap logging */
    favorites: function () { return state.favorites; },
    isFavorite: function (food) { return state.favorites.some(function (f) { return sameFood(f, food); }); },
    /** Adds the food if it isn't a favourite yet, otherwise removes it. Returns true when added. */
    toggleFavorite: function (food) {
      var i = state.favorites.findIndex(function (f) { return sameFood(f, food); });
      if (i >= 0) state.favorites.splice(i, 1);
      else state.favorites.push(cleanFavorite(Object.assign({}, food, { id: null })));
      commit("favorites");
      return i < 0;
    },
    removeFavorite: function (id) {
      var i = state.favorites.findIndex(function (f) { return f.id === id; });
      if (i < 0) return null;
      var f = state.favorites.splice(i, 1)[0];
      commit("favorites");
      return { item: f, index: i };
    },
    restoreFavorite: function (snap) {
      state.favorites.splice(Math.min(snap.index, state.favorites.length), 0, snap.item);
      commit("favorites");
    },
    addFavoriteFood: function (date, fav, meal) {
      return addItem("foods", date, { meal: meal, name: fav.name, grams: fav.grams, kcal: fav.kcal,
        protein: fav.protein, carbs: fav.carbs, fat: fav.fat });
    },

    /* NEW in v8.10: the user's own Quick add options (same shape as favourites) */
    quickFoods: function () { return state.quickFoods; },
    addQuickFood: function (data) {
      var f = cleanFavorite(Object.assign({}, data, { id: null }));
      state.quickFoods.push(f);
      commit("quick-foods");
      return f;
    },
    removeQuickFood: function (id) {
      var i = state.quickFoods.findIndex(function (f) { return f.id === id; });
      if (i < 0) return null;
      var f = state.quickFoods.splice(i, 1)[0];
      commit("quick-foods");
      return { item: f, index: i };
    },
    restoreQuickFood: function (snap) {
      state.quickFoods.splice(Math.min(snap.index, state.quickFoods.length), 0, snap.item);
      commit("quick-foods");
    },

    /* Whole-day and whole-app actions */
    clearDay: function (date) {
      delete state.days[date];
      commit("clear-day");
    },
    setProfile: function (profile) {
      state.profile = cleanProfile(profile);
      commit("profile");
    },
    resetDemo: function () {
      state = demoState();
      commit("reset");
    },
    resetAll: function () {
      state = emptyState();
      commit("reset-all");
    }
  };
})(window.FitMacro = window.FitMacro || {});
