/* ==========================================================================
   presets.js — quick-add foods and the demo profile
   Values are per serving, rounded from USDA FoodData Central entries.
   ========================================================================== */
(function (FM) {
  "use strict";

  /** Meal categories in the order the day is eaten. */
  var MEALS = [
    { id: "breakfast", label: "Breakfast" },
    { id: "lunch", label: "Lunch" },
    { id: "dinner", label: "Dinner" },
    { id: "snack", label: "Snacks" }
  ];

  var FOODS = [
    { id: "oats", icon: "wheat", name: "Rolled oats", serving: "80 g dry", grams: 80, kcal: 303, protein: 10.5, carbs: 54, fat: 5.3 },
    { id: "yogurt", icon: "cup-soda", name: "Greek yogurt, 2%", serving: "170 g tub", grams: 170, kcal: 146, protein: 17, carbs: 7, fat: 4 },
    { id: "banana", icon: "apple", name: "Banana", serving: "1 medium", grams: 118, kcal: 105, protein: 1.3, carbs: 27, fat: 0.4 },
    { id: "eggs", icon: "egg", name: "Whole eggs", serving: "2 large", grams: 100, kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5 },
    { id: "toast", icon: "wheat", name: "Wholegrain toast", serving: "2 slices", grams: 70, kcal: 172, protein: 8.4, carbs: 29, fat: 2.4 },
    { id: "chicken", icon: "drumstick", name: "Chicken breast, grilled", serving: "150 g", grams: 150, kcal: 248, protein: 46.5, carbs: 0, fat: 5.4 },
    { id: "rice", icon: "wheat", name: "White rice, cooked", serving: "200 g", grams: 200, kcal: 260, protein: 5.4, carbs: 56, fat: 0.6 },
    { id: "salmon", icon: "fish", name: "Salmon fillet, baked", serving: "150 g", grams: 150, kcal: 309, protein: 33, carbs: 0, fat: 19 },
    { id: "potato", icon: "carrot", name: "Sweet potato, baked", serving: "150 g", grams: 150, kcal: 135, protein: 3, carbs: 31, fat: 0.2 },
    { id: "broccoli", icon: "carrot", name: "Broccoli, steamed", serving: "100 g", grams: 100, kcal: 35, protein: 2.4, carbs: 7, fat: 0.4 },
    { id: "whey", icon: "cup-soda", name: "Whey protein shake", serving: "1 scoop in water", grams: 30, kcal: 120, protein: 24, carbs: 3, fat: 1.5 },
    { id: "almonds", icon: "nut", name: "Almonds", serving: "small handful", grams: 30, kcal: 174, protein: 6.4, carbs: 6.5, fat: 15 }
  ];

  /** Six foods shown in the Quick add card; all of them appear in the modal. */
  var QUICK_IDS = ["oats", "yogurt", "chicken", "rice", "whey", "almonds"];

  /** Demo profile: 21-year-old student on a cut. */
  var DEMO_PROFILE = {
    age: 21,
    gender: "male",
    height: 178,
    weight: 74,
    activity: "moderate",
    goal: "cut",
    custom: null,
    waterTargetMl: 2500
  };

  /**
   * Demo log: what was eaten on each of the last seven days.
   * Index 0 is today, 1 is yesterday, and so on. Each item is [mealId, foodId, servings].
   */
  var DEMO_DAYS = [
    [["breakfast", "oats", 1], ["breakfast", "yogurt", 1], ["breakfast", "banana", 1],
     ["lunch", "chicken", 1], ["lunch", "rice", 1], ["snack", "almonds", 1]],
    [["breakfast", "eggs", 1], ["breakfast", "toast", 1], ["lunch", "chicken", 1], ["lunch", "rice", 1],
     ["snack", "whey", 2], ["dinner", "salmon", 1], ["dinner", "rice", 1], ["dinner", "broccoli", 1],
     ["snack", "almonds", 1]],
    [["breakfast", "oats", 1], ["breakfast", "banana", 1], ["lunch", "salmon", 1], ["lunch", "rice", 1],
     ["snack", "yogurt", 1], ["dinner", "chicken", 1], ["dinner", "potato", 1], ["dinner", "rice", 1],
     ["snack", "almonds", 1], ["snack", "whey", 1], ["breakfast", "toast", 1]],
    [["breakfast", "eggs", 1], ["breakfast", "toast", 1], ["lunch", "chicken", 1.5], ["lunch", "rice", 1.5],
     ["snack", "whey", 1], ["dinner", "salmon", 1], ["dinner", "rice", 1], ["snack", "almonds", 1],
     ["snack", "banana", 1]],
    [["breakfast", "oats", 1], ["breakfast", "yogurt", 1], ["breakfast", "toast", 1], ["lunch", "chicken", 1],
     ["lunch", "potato", 1], ["lunch", "broccoli", 1], ["snack", "banana", 1], ["snack", "whey", 1],
     ["dinner", "salmon", 1], ["dinner", "rice", 1], ["snack", "almonds", 1]],
    [["breakfast", "eggs", 1], ["breakfast", "banana", 1], ["breakfast", "yogurt", 1], ["lunch", "chicken", 1.5],
     ["lunch", "rice", 1], ["snack", "whey", 1], ["dinner", "chicken", 1], ["dinner", "potato", 1],
     ["dinner", "rice", 1], ["snack", "almonds", 1]],
    [["breakfast", "oats", 1], ["breakfast", "whey", 1], ["lunch", "salmon", 1], ["lunch", "rice", 1],
     ["dinner", "chicken", 1], ["dinner", "rice", 1], ["dinner", "broccoli", 1], ["snack", "almonds", 1],
     ["snack", "yogurt", 1], ["snack", "banana", 1], ["breakfast", "toast", 1]]
  ];

  /* --------------------------------------------------------------------
     Exercise presets.
     MET values from the 2011 Compendium of Physical Activities.
     -------------------------------------------------------------------- */
  var ACTIVITIES = [
    { id: "strength", icon: "dumbbell", name: "Strength training", met: 5.0 },
    { id: "run", icon: "footprints", name: "Running, 10 km/h", met: 9.8 },
    { id: "cycle", icon: "bike", name: "Cycling, moderate", met: 7.5 },
    { id: "walk", icon: "footprints", name: "Brisk walk", met: 4.3 },
    { id: "hiit", icon: "zap", name: "HIIT circuit", met: 8.0 },
    { id: "swim", icon: "waves", name: "Swimming laps", met: 7.0 },
    { id: "yoga", icon: "heart-pulse", name: "Yoga", met: 2.5 },
    { id: "other", icon: "activity", name: "Other", met: 0 }
  ];

  /** Demo workouts, same day order as DEMO_DAYS: [activityId, minutes]. */
  var DEMO_WORKOUTS = [
    [["strength", 50]],
    [["run", 30]],
    [],
    [["strength", 45], ["walk", 30]],
    [["cycle", 40]],
    [],
    [["hiit", 25]]
  ];

  /** Demo water in ml, one number per tap, same day order as DEMO_DAYS. */
  var DEMO_WATER = [
    [500, 250, 250],
    [500, 500, 250, 500, 250, 250],
    [500, 250, 500, 250, 250],
    [500, 500, 500, 250, 500, 250],
    [250, 500, 250, 500],
    [500, 500, 250, 500, 500, 250],
    [500, 250, 500, 500, 250]
  ];

  /** Water quick-add amounts and the glass size used for the glass count. */
  var WATER_STEPS = [250, 500];
  var GLASS_ML = 250;

  /* --------------------------------------------------------------------
     Food line icons (Lucide). Presets carry their own; custom entries match
     by keyword or fall back to utensils.
     -------------------------------------------------------------------- */
  var ICON_KEYWORDS = [
    ["salad", "salad"], ["soup", "soup"], ["pasta", "wheat"], ["spaghetti", "wheat"], ["noodle", "wheat"], ["ramen", "wheat"],
    ["pizza", "pizza"], ["burger", "sandwich"], ["sandwich", "sandwich"], ["wrap", "sandwich"], ["burrito", "sandwich"], ["taco", "sandwich"],
    ["sushi", "fish"], ["salmon", "fish"], ["tuna", "fish"], ["fish", "fish"], ["shrimp", "fish"], ["steak", "beef"],
    ["beef", "beef"], ["chicken", "drumstick"], ["turkey", "drumstick"], ["egg", "egg"], ["omelet", "egg"], ["pancake", "wheat"],
    ["oat", "wheat"], ["cereal", "wheat"], ["porridge", "wheat"], ["granola", "wheat"], ["rice", "wheat"], ["bread", "wheat"],
    ["toast", "wheat"], ["bagel", "wheat"], ["croissant", "wheat"], ["potato", "carrot"], ["fries", "carrot"], ["avocado", "salad"],
    ["broccoli", "carrot"], ["carrot", "carrot"], ["corn", "wheat"], ["tomato", "apple"], ["apple", "apple"], ["banana", "apple"],
    ["orange", "apple"], ["berry", "apple"], ["strawberr", "apple"], ["grape", "apple"], ["mango", "apple"], ["cheese", "utensils"],
    ["yogurt", "cup-soda"], ["yoghurt", "cup-soda"], ["milk", "cup-soda"], ["shake", "cup-soda"], ["smoothie", "cup-soda"], ["protein", "cup-soda"],
    ["donut", "cookie"], ["chocolate", "cookie"], ["cookie", "cookie"], ["cake", "cookie"], ["ice cream", "cookie"],
    ["coffee", "coffee"], ["latte", "coffee"], ["juice", "cup-soda"], ["almond", "nut"], ["peanut", "nut"], ["nut", "nut"],
    ["tea", "coffee"]
  ];

  function iconFor(name) {
    var n = String(name || "").toLowerCase();
    for (var i = 0; i < FOODS.length; i++) if (FOODS[i].name.toLowerCase() === n) return FOODS[i].icon;
    for (var j = 0; j < ICON_KEYWORDS.length; j++) if (n.indexOf(ICON_KEYWORDS[j][0]) !== -1) return ICON_KEYWORDS[j][1];
    return "utensils";
  }

  function activity(id) {
    for (var i = 0; i < ACTIVITIES.length; i++) if (ACTIVITIES[i].id === id) return ACTIVITIES[i];
    return ACTIVITIES[ACTIVITIES.length - 1];
  }

  function food(id) {
    for (var i = 0; i < FOODS.length; i++) if (FOODS[i].id === id) return FOODS[i];
    return null;
  }

  /** Meal that fits the current time of day, used as the default for new entries. */
  function mealForNow(date) {
    var h = (date || new Date()).getHours();
    if (h < 11) return "breakfast";
    if (h < 16) return "lunch";
    if (h < 21) return "dinner";
    return "snack";
  }

  FM.presets = {
    MEALS: MEALS,
    FOODS: FOODS,
    QUICK_IDS: QUICK_IDS,
    DEMO_PROFILE: DEMO_PROFILE,
    DEMO_DAYS: DEMO_DAYS,
    ACTIVITIES: ACTIVITIES,
    DEMO_WORKOUTS: DEMO_WORKOUTS,
    DEMO_WATER: DEMO_WATER,
    WATER_STEPS: WATER_STEPS,
    GLASS_ML: GLASS_ML,
    food: food,
    activity: activity,
    iconFor: iconFor,
    emojiFor: iconFor,
    mealForNow: mealForNow
  };
})(window.FitMacro = window.FitMacro || {});
