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

  var FLUENT_BASE = "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/";

  var FOODS = [
    { id: "oats", img: "Bowl%20with%20spoon/3D/bowl_with_spoon_3d.png", name: "Rolled oats", serving: "80 g dry", grams: 80, kcal: 303, protein: 10.5, carbs: 54, fat: 5.3 },
    { id: "yogurt", img: "Glass%20of%20milk/3D/glass_of_milk_3d.png", name: "Greek yogurt, 2%", serving: "170 g tub", grams: 170, kcal: 146, protein: 17, carbs: 7, fat: 4 },
    { id: "banana", img: "Banana/3D/banana_3d.png", name: "Banana", serving: "1 medium", grams: 118, kcal: 105, protein: 1.3, carbs: 27, fat: 0.4 },
    { id: "eggs", img: "Egg/3D/egg_3d.png", name: "Whole eggs", serving: "2 large", grams: 100, kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5 },
    { id: "toast", img: "Bread/3D/bread_3d.png", name: "Wholegrain toast", serving: "2 slices", grams: 70, kcal: 172, protein: 8.4, carbs: 29, fat: 2.4 },
    { id: "chicken", img: "Poultry%20leg/3D/poultry_leg_3d.png", name: "Chicken breast, grilled", serving: "150 g", grams: 150, kcal: 248, protein: 46.5, carbs: 0, fat: 5.4 },
    { id: "rice", img: "Cooked%20rice/3D/cooked_rice_3d.png", name: "White rice, cooked", serving: "200 g", grams: 200, kcal: 260, protein: 5.4, carbs: 56, fat: 0.6 },
    { id: "salmon", img: "Fish/3D/fish_3d.png", name: "Salmon fillet, baked", serving: "150 g", grams: 150, kcal: 309, protein: 33, carbs: 0, fat: 19 },
    { id: "potato", img: "Roasted%20sweet%20potato/3D/roasted_sweet_potato_3d.png", name: "Sweet potato, baked", serving: "150 g", grams: 150, kcal: 135, protein: 3, carbs: 31, fat: 0.2 },
    { id: "broccoli", img: "Broccoli/3D/broccoli_3d.png", name: "Broccoli, steamed", serving: "100 g", grams: 100, kcal: 35, protein: 2.4, carbs: 7, fat: 0.4 },
    { id: "whey", img: "Cup%20with%20straw/3D/cup_with_straw_3d.png", name: "Whey protein shake", serving: "1 scoop in water", grams: 30, kcal: 120, protein: 24, carbs: 3, fat: 1.5 },
    { id: "almonds", img: "Peanuts/3D/peanuts_3d.png", name: "Almonds", serving: "small handful", grams: 30, kcal: 174, protein: 6.4, carbs: 6.5, fat: 15 }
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
     Exercise presets (MET values from 2011 Compendium of Physical Activities)
     -------------------------------------------------------------------- */
  var ACTIVITIES = [
    { id: "strength", img: "Flexed%20biceps/Default/3D/flexed_biceps_3d_default.png", name: "Strength training", met: 5.0 },
    { id: "run", img: "Running%20shoe/3D/running_shoe_3d.png", name: "Running, 10 km/h", met: 9.8 },
    { id: "cycle", img: "Bicycle/3D/bicycle_3d.png", name: "Cycling, moderate", met: 7.5 },
    { id: "walk", img: "Running%20shoe/3D/running_shoe_3d.png", name: "Brisk walk", met: 4.3 },
    { id: "hiit", img: "High%20voltage/3D/high_voltage_3d.png", name: "HIIT circuit", met: 8.0 },
    { id: "swim", img: "Water%20wave/3D/water_wave_3d.png", name: "Swimming laps", met: 7.0 },
    { id: "yoga", img: "Lotus/3D/lotus_3d.png", name: "Yoga", met: 2.5 },
    { id: "other", img: "Flexed%20biceps/Default/3D/flexed_biceps_3d_default.png", name: "Other", met: 0 }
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
     3D Fluent food illustrations for custom logged foods.
     -------------------------------------------------------------------- */
  var IMG_KEYWORDS = [
    ["avocado", "Avocado/3D/avocado_3d.png"],
    ["salad", "Green%20salad/3D/green_salad_3d.png"],
    ["broccoli", "Broccoli/3D/broccoli_3d.png"],
    ["pasta", "Spaghetti/3D/spaghetti_3d.png"], ["spaghetti", "Spaghetti/3D/spaghetti_3d.png"], ["noodle", "Spaghetti/3D/spaghetti_3d.png"],
    ["pizza", "Pizza/3D/pizza_3d.png"], ["burger", "Hamburger/3D/hamburger_3d.png"],
    ["sandwich", "Sandwich/3D/sandwich_3d.png"], ["wrap", "Sandwich/3D/sandwich_3d.png"],
    ["salmon", "Fish/3D/fish_3d.png"], ["tuna", "Fish/3D/fish_3d.png"], ["fish", "Fish/3D/fish_3d.png"], ["sushi", "Fish/3D/fish_3d.png"],
    ["steak", "Cut%20of%20meat/3D/cut_of_meat_3d.png"], ["beef", "Cut%20of%20meat/3D/cut_of_meat_3d.png"],
    ["chicken", "Poultry%20leg/3D/poultry_leg_3d.png"], ["turkey", "Poultry%20leg/3D/poultry_leg_3d.png"],
    ["egg", "Egg/3D/egg_3d.png"], ["omelet", "Egg/3D/egg_3d.png"],
    ["oat", "Bowl%20with%20spoon/3D/bowl_with_spoon_3d.png"], ["cereal", "Bowl%20with%20spoon/3D/bowl_with_spoon_3d.png"], ["porridge", "Bowl%20with%20spoon/3D/bowl_with_spoon_3d.png"],
    ["rice", "Cooked%20rice/3D/cooked_rice_3d.png"],
    ["bread", "Bread/3D/bread_3d.png"], ["toast", "Bread/3D/bread_3d.png"], ["bagel", "Bread/3D/bread_3d.png"],
    ["potato", "Roasted%20sweet%20potato/3D/roasted_sweet_potato_3d.png"],
    ["apple", "Red%20apple/3D/red_apple_3d.png"], ["banana", "Banana/3D/banana_3d.png"],
    ["yogurt", "Glass%20of%20milk/3D/glass_of_milk_3d.png"], ["yoghurt", "Glass%20of%20milk/3D/glass_of_milk_3d.png"], ["milk", "Glass%20of%20milk/3D/glass_of_milk_3d.png"],
    ["shake", "Cup%20with%20straw/3D/cup_with_straw_3d.png"], ["smoothie", "Cup%20with%20straw/3D/cup_with_straw_3d.png"], ["protein", "Cup%20with%20straw/3D/cup_with_straw_3d.png"],
    ["coffee", "Hot%20beverage/3D/hot_beverage_3d.png"], ["latte", "Hot%20beverage/3D/hot_beverage_3d.png"], ["tea", "Hot%20beverage/3D/hot_beverage_3d.png"],
    ["almond", "Peanuts/3D/peanuts_3d.png"], ["peanut", "Peanuts/3D/peanuts_3d.png"], ["nut", "Peanuts/3D/peanuts_3d.png"]
  ];

  var DEFAULT_IMG = "Fork%20and%20knife%20with%20plate/3D/fork_and_knife_with_plate_3d.png";

  function imgFor(name) {
    var n = String(name || "").toLowerCase();
    for (var i = 0; i < FOODS.length; i++) {
      if (FOODS[i].name.toLowerCase() === n) return FLUENT_BASE + FOODS[i].img;
    }
    for (var j = 0; j < IMG_KEYWORDS.length; j++) {
      if (n.indexOf(IMG_KEYWORDS[j][0]) !== -1) return FLUENT_BASE + IMG_KEYWORDS[j][1];
    }
    return FLUENT_BASE + DEFAULT_IMG;
  }

  function activityImg(act) {
    return FLUENT_BASE + ((act && act.img) ? act.img : ACTIVITIES[ACTIVITIES.length - 1].img);
  }

  function activity(id) {
    for (var i = 0; i < ACTIVITIES.length; i++) if (ACTIVITIES[i].id === id) return ACTIVITIES[i];
    return ACTIVITIES[ACTIVITIES.length - 1];
  }

  function food(id) {
    for (var i = 0; i < FOODS.length; i++) if (FOODS[i].id === id) return FOODS[i];
    return null;
  }

  /* v8.10: Quick add list = the six built-in foods plus the user's own options.
     A custom option's key is "c:<id>"; every item gets an image URL and a serving label. */
  function withImg(f) {
    return Object.assign({}, f, { key: f.id, imgUrl: FLUENT_BASE + f.img, custom: false });
  }
  function customItem(f) {
    return Object.assign({}, f, { key: "c:" + f.id, serving: f.grams + " g", imgUrl: imgFor(f.name), custom: true });
  }
  function quickList() {
    var own = FM.store && FM.store.quickFoods ? FM.store.quickFoods() : [];
    return QUICK_IDS.map(function (id) { return withImg(food(id)); }).concat(own.map(customItem));
  }
  function quickFood(key) {
    key = String(key || "");
    if (key.indexOf("c:") === 0) {
      var own = FM.store && FM.store.quickFoods ? FM.store.quickFoods() : [];
      var f = own.find(function (x) { return x.id === key.slice(2); });
      return f ? customItem(f) : null;
    }
    var b = food(key);
    return b ? withImg(b) : null;
  }
  /** Everything the meal suggestion may pick from: all built-in foods plus the user's own options. */
  function suggestionPool() {
    var own = FM.store && FM.store.quickFoods ? FM.store.quickFoods() : [];
    return FOODS.map(withImg).concat(own.map(customItem));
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
    FLUENT_BASE: FLUENT_BASE,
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
    imgFor: imgFor,
    activityImg: activityImg,
    mealForNow: mealForNow,
    quickList: quickList,
    quickFood: quickFood,
    suggestionPool: suggestionPool
  };
})(window.FitMacro = window.FitMacro || {});
