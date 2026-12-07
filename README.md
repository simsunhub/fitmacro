# FitMacro

A daily calorie and macro tracker built with HTML5, CSS3, Bootstrap 5 and vanilla JavaScript. No build step and no backend.

## Look

A landing-page style layout: pure white canvas, big tight-tracked Inter Tight headlines, an orange flame app tile, a dark pill "Log food" button, soft grey rounded feature cards each holding a white widget, rotated pastel macro tiles in the hero, outlined orange callouts around the macro donut, an FAQ accordion and a large footer wordmark. Every piece of text, from headlines to inputs and chart labels, uses the same Inter Tight typeface, with tabular numbers. The layout floats: the navigation is a glassy pill that hovers above the page and tightens as you scroll, feature cards lift on hover, and floating buttons (Log food, back to top) appear in the bottom-right corner once you scroll past the hero. The page animates gently: the hero pops in, macro tiles float, sections slide up as you scroll, bars and charts grow when their card appears, and cards lift on hover. All of it switches off when the system asks for reduced motion. All colors, radii and fonts are CSS variables at the top of `css/styles.css`.

## Run it

Open `index.html` in a browser. Bootstrap, Chart.js and Lucide icons load from the jsDelivr CDN, so you need an internet connection. A local server also works, for example `python3 -m http.server` in this folder.

The JS files are plain scripts rather than ES modules on purpose: browsers block ES module imports from `file://` pages, so plain scripts let the page work by double-clicking `index.html`.

## Files

| File | Job |
|---|---|
| `index.html` | Semantic page structure: nav, hero, Track / Log / Move sections, FAQ, footer, profile offcanvas, modals, toast |
| `css/styles.css` | Design tokens (CSS custom properties), Bootstrap overrides, progress meters, transitions |
| `js/nutrition.js` | Pure calculation functions: BMR, TDEE, goal adjustment, macro targets, totals, progress state |
| `js/presets.js` | Quick-add foods, meal categories, exercise MET values, demo profile and the sample week |
| `js/store.js` | App state stored per date, `localStorage` persistence, migration from v1, add / edit / delete / undo / reset |
| `js/charts.js` | Chart.js macro split donut and 7-day calorie trend |
| `js/ui.js` | Renders state into the DOM (summary, meters, log, presets) |
| `js/water.js` | v2: water intake card (+250 / +500 ml, undo, reset, glass count) |
| `js/exercise.js` | v2: workout log with MET-based calorie estimate |
| `js/history.js` | v2: date picker and the history table of every logged day |
| `js/progress.js` | v5: weight tracker with a trend chart, logging streaks and badges |
| `js/motion.js` | v4.3: hero entrance, scroll reveal, chart and bar replay, nav shadow; v5: floating buttons. Respects reduced motion |
| `js/app.js` | Event handling, forms and validation, food log search and filter, startup |

## Saved data (v2)

Everything lives under one `localStorage` key, `fitmacro-state`:

```js
{
  version: 2,
  profile: { age, gender, height, weight, activity, goal, custom, waterTargetMl },
  days: {
    "2026-11-29": { foods: [...], workouts: [...], water: [250, 500] }
  },
  weights: { "2026-11-29": 74.2 },               // v5: kg per date
  favorites: [{ id, name, grams, kcal, protein, carbs, fat }]   // v5
}
```

Data saved by the first version (`fitmacro-state-v1`, one flat list of entries with a `date` each) is grouped into `days` on first load, the profile gets a 2.5 L water target, and the old key is removed. Unreadable data falls back to the demo week. The light/dark choice is saved separately under `fitmacro-theme`.

## Calculations

- **BMR (Mifflin-St Jeor):** men `10 × kg + 6.25 × cm − 5 × age + 5`, women `… − 161`
- **TDEE:** BMR × activity factor (1.2, 1.375, 1.55, 1.725, 1.9)
- **Calorie target:** cut −20%, maintenance ±0%, bulk +10%, rounded to 10 kcal
- **Macros (auto):** protein 2.2 / 1.8 / 2.0 g per kg (cut / maintain / bulk), fat 25% of calories, carbs fill the rest
- **Exercise:** kcal burned = MET × 3.5 × kg ÷ 200 × minutes (ACSM). The day's budget is goal + exercise, so Left = Goal − Food + Exercise, and net intake = Food − Exercise. Macro targets don't change with exercise.
- **Manual mode:** you set protein, carbs and fat in grams, and the calorie target becomes `4P + 4C + 9F`

Example (demo profile: male, 21, 178 cm, 74 kg, moderate, cut): BMR 1,753, TDEE 2,716, target 2,170 kcal, 163 g protein, 245 g carbs, 60 g fat.

## Progress states

Each bar's track runs to 125% of the target, and a notch marks 100%. Under 90% is on track, 90 to 100% is close to target (amber), and past 100% shows a striped red segment beyond the notch plus "over" text, so the state never relies on color alone.

## Features

- Profile panel with live BMR / TDEE / target readout and the worked formula
- Calorie and macro progress bars that animate on every add, edit or delete
- Log food modal with presets, validation, and a check that calories match the macros
- Quick add (one tap) into the selected meal, with Undo
- Edit and delete entries, clear a day, reset demo data, delete all data
- Day navigation, a date picker, a 7-day trend chart (click a bar to open that day) and a History table of every logged day
- Water tracker with a target set in the profile
- Workout log that adds burned calories back to the day
- Food log search by name and filter by meal
- Reset all data, with a confirmation that says what will be deleted
- Week strip for switching days, plus Back to today; data saved in `localStorage`
- v5: weight tracker with a trend line; the newest weigh-in updates the profile weight
- v5: logging streak, last-7-days strip and nine badges worked out from your data
- v5: favourite foods (star any logged food) for one-tap adding in Quick add
- v5.2: "Small habits, real results" section with three fanned cards built from your own weight, streak and badges
- v5: dark mode that follows the system setting until you pick one with the moon/sun button
