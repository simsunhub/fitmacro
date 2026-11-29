/* ==========================================================================
   nutrition.js — pure calculation functions (no DOM, no storage)
   --------------------------------------------------------------------------
   BMR:  Mifflin-St Jeor (1990)
         men:   10 × kg + 6.25 × cm − 5 × age + 5
         women: 10 × kg + 6.25 × cm − 5 × age − 161
   TDEE: BMR × activity factor
   Goal: calorie target = TDEE adjusted by a goal percentage
   Macros (auto mode):
         protein = body weight × g/kg for the goal
         fat     = 25% of the calorie target ÷ 9 kcal/g
         carbs   = whatever calories remain ÷ 4 kcal/g
   Exercise (NEW in v2):
         kcal burned = MET × 3.5 × kg ÷ 200 × minutes   (ACSM equation)
         calorie budget = goal + exercise burned
   ========================================================================== */
(function (FM) {
  "use strict";

  /** Energy per gram of each macronutrient (Atwater factors). */
  var KCAL_PER_G = { protein: 4, carbs: 4, fat: 9 };

  /** Activity multipliers applied to BMR. */
  var ACTIVITY_LEVELS = [
    { id: "sedentary", label: "Sedentary · desk job, little exercise", factor: 1.2 },
    { id: "light", label: "Light · exercise 1–3 days a week", factor: 1.375 },
    { id: "moderate", label: "Moderate · exercise 3–5 days a week", factor: 1.55 },
    { id: "active", label: "Active · hard exercise 6–7 days a week", factor: 1.725 },
    { id: "very_active", label: "Very active · physical job or 2× training", factor: 1.9 }
  ];

  /** Goals: calorie adjustment and protein per kg of body weight. */
  var GOALS = [
    { id: "cut", label: "Fat loss (cut) · −20% calories", adjust: -0.2, proteinPerKg: 2.2 },
    { id: "maintain", label: "Maintenance · same calories", adjust: 0, proteinPerKg: 1.8 },
    { id: "bulk", label: "Muscle gain (bulk) · +10% calories", adjust: 0.1, proteinPerKg: 2.0 }
  ];

  /** Share of target calories that comes from fat in auto mode. */
  var FAT_SHARE = 0.25;

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  /** Basal Metabolic Rate (kcal/day), Mifflin-St Jeor. */
  function bmr(p) {
    var base = 10 * p.weight + 6.25 * p.height - 5 * p.age;
    return base + (p.gender === "female" ? -161 : 5);
  }

  /** Total Daily Energy Expenditure (kcal/day). */
  function tdee(p) {
    return bmr(p) * findById(ACTIVITY_LEVELS, p.activity).factor;
  }

  /** Calories from a set of macro grams. */
  function kcalFromMacros(m) {
    return m.protein * KCAL_PER_G.protein + m.carbs * KCAL_PER_G.carbs + m.fat * KCAL_PER_G.fat;
  }

  /** Round to the nearest 10 kcal, which is as precise as these estimates get. */
  function round10(n) { return Math.round(n / 10) * 10; }

  /**
   * Auto macro split for a profile.
   * Returns grams rounded to whole numbers.
   */
  function autoMacros(p, kcalTarget) {
    var goal = findById(GOALS, p.goal);
    var protein = Math.round(p.weight * goal.proteinPerKg);
    var fat = Math.round((kcalTarget * FAT_SHARE) / KCAL_PER_G.fat);
    var carbKcal = kcalTarget - protein * KCAL_PER_G.protein - fat * KCAL_PER_G.fat;
    var carbs = Math.max(0, Math.round(carbKcal / KCAL_PER_G.carbs));
    return { protein: protein, carbs: carbs, fat: fat };
  }

  /**
   * Everything the dashboard needs from a profile.
   * If the profile has custom macro grams, calories follow from them
   * (4/4/9), so the calorie and macro targets always agree.
   */
  function targets(p) {
    var b = bmr(p);
    var t = tdee(p);
    var goal = findById(GOALS, p.goal);
    var goalKcal = round10(t * (1 + goal.adjust));
    var macros = p.custom ? {
      protein: Math.round(p.custom.protein),
      carbs: Math.round(p.custom.carbs),
      fat: Math.round(p.custom.fat)
    } : autoMacros(p, goalKcal);
    var kcal = p.custom ? Math.round(kcalFromMacros(macros)) : goalKcal;
    return {
      bmr: Math.round(b),
      tdee: Math.round(t),
      goalKcal: goalKcal,
      kcal: kcal,
      protein: macros.protein,
      carbs: macros.carbs,
      fat: macros.fat,
      custom: !!p.custom
    };
  }

  /** Sum calories and macros over a list of food entries. */
  function totals(entries) {
    return entries.reduce(function (acc, e) {
      acc.kcal += Number(e.kcal) || 0;
      acc.protein += Number(e.protein) || 0;
      acc.carbs += Number(e.carbs) || 0;
      acc.fat += Number(e.fat) || 0;
      return acc;
    }, { kcal: 0, protein: 0, carbs: 0, fat: 0 });
  }

  /**
   * Progress state for a consumed/target pair:
   *  "empty" nothing eaten, "ok" under 90%, "near" 90–100%, "over" past 100%.
   */
  function progressState(consumed, target) {
    if (consumed <= 0) return "empty";
    if (!target) return "over";
    var r = consumed / target;
    if (r > 1.0) return "over";
    if (r >= 0.9) return "near";
    return "ok";
  }

  /** NEW in v2: calories burned by an activity (ACSM MET equation). */
  function burnedKcal(met, weightKg, minutes) {
    return Math.round((met * 3.5 * weightKg / 200) * minutes);
  }

  FM.nutrition = {
    burnedKcal: burnedKcal,
    KCAL_PER_G: KCAL_PER_G,
    ACTIVITY_LEVELS: ACTIVITY_LEVELS,
    GOALS: GOALS,
    FAT_SHARE: FAT_SHARE,
    bmr: bmr,
    tdee: tdee,
    targets: targets,
    autoMacros: autoMacros,
    kcalFromMacros: kcalFromMacros,
    totals: totals,
    progressState: progressState,
    activity: function (id) { return findById(ACTIVITY_LEVELS, id); },
    goal: function (id) { return findById(GOALS, id); }
  };
})(window.FitMacro = window.FitMacro || {});
