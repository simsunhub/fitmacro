/* ==========================================================================
   progress.js — NEW in v5: weight tracker, streaks and badges
   --------------------------------------------------------------------------
   Weight: store.weights is { "YYYY-MM-DD": kg }. The card shows the latest
   weigh-in, the change over the chart's range and a line chart of the last
   30 weigh-ins. Saving the newest weigh-in also updates the profile weight.

   Streaks: a day counts when at least one food is logged. The current
   streak runs back from today (or from yesterday while today is still
   empty). "On target" means eaten calories within ±10% of the day's budget
   (goal + exercise).

   Badges are worked out from the saved data every render, so they can't
   get out of step with the log.
   ========================================================================== */
(function (FM) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat("en-US");
  var kgFmt = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var ctx = null;
  var chart = null;

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  /* ---------- Streak maths ---------- */
  function hasFood(date) { return FM.store.foodsFor(date).length > 0; }

  function onTarget(date, profileTarget) {
    var eaten = FM.nutrition.totals(FM.store.foodsFor(date)).kcal;
    if (eaten <= 0) return false;
    var budget = profileTarget + FM.store.burnedFor(date);
    return Math.abs(eaten - budget) <= budget * 0.1;
  }

  function currentStreak() {
    var d = FM.store.todayKey();
    if (!hasFood(d)) d = FM.store.addDays(d, -1);
    var n = 0;
    while (hasFood(d)) { n++; d = FM.store.addDays(d, -1); }
    return n;
  }

  function bestStreak() {
    var dates = FM.store.loggedDates().filter(hasFood).sort();
    var best = 0, run = 0, prev = null;
    dates.forEach(function (d) {
      run = prev && FM.store.addDays(prev, 1) === d ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    });
    return best;
  }

  /* ---------- Badges ---------- */
  function stats() {
    var state = FM.store.get();
    var target = FM.nutrition.targets(state.profile).kcal;
    var dates = FM.store.loggedDates();
    var s = {
      foods: 0, workouts: 0, onTarget: 0, hydrated: 0,
      weighIns: Object.keys(state.weights).length,
      favorites: state.favorites.length,
      best: bestStreak(),
      current: currentStreak(),
      proteinDays: 0
    };
    var t = FM.nutrition.targets(state.profile);
    dates.forEach(function (d) {
      var foods = FM.store.foodsFor(d);
      s.foods += foods.length;
      s.workouts += FM.store.workoutsFor(d).length;
      if (onTarget(d, target)) s.onTarget++;
      if (FM.store.waterFor(d) >= state.profile.waterTargetMl) s.hydrated++;
      if (foods.length && FM.nutrition.totals(foods).protein >= t.protein) s.proteinDays++;
    });
    return s;
  }

  var BADGES = [
    { id: "first", img: "Sparkles/3D/sparkles_3d.png", tone: "peach", name: "First bite", desc: "Log your first food", test: function (s) { return s.foods >= 1; } },
    { id: "streak3", img: "Fire/3D/fire_3d.png", tone: "peach", name: "On a roll", desc: "3-day logging streak", test: function (s) { return s.best >= 3; } },
    { id: "streak7", img: "Calendar/3D/calendar_3d.png", tone: "peach", name: "Full week", desc: "7-day logging streak", test: function (s) { return s.best >= 7; } },
    { id: "streak30", img: "Crown/3D/crown_3d.png", tone: "amber", name: "Habit made", desc: "30-day logging streak", test: function (s) { return s.best >= 30; } },
    { id: "target", img: "Bullseye/3D/bullseye_3d.png", tone: "mint", name: "Bullseye", desc: "5 days within 10% of budget", test: function (s) { return s.onTarget >= 5; } },
    { id: "protein", img: "Cut%20of%20meat/3D/cut_of_meat_3d.png", tone: "peri", name: "Protein pro", desc: "Hit protein on 3 days", test: function (s) { return s.proteinDays >= 3; } },
    { id: "water", img: "Droplet/3D/droplet_3d.png", tone: "sky", name: "Hydrated", desc: "Reach your water target", test: function (s) { return s.hydrated >= 1; } },
    { id: "active", img: "Flexed%20biceps/Default/3D/flexed_biceps_3d_default.png", tone: "coral", name: "Mover", desc: "Log 5 workouts", test: function (s) { return s.workouts >= 5; } },
    { id: "weigh", img: "Balance%20scale/3D/balance_scale_3d.png", tone: "mint", name: "Check-in", desc: "Log 5 weigh-ins", test: function (s) { return s.weighIns >= 5; } }
  ];
  var LOCKED_IMG = "Locked/3D/locked_3d.png";

  /* ---------- Weight card ---------- */
  function weightSeries() {
    var w = FM.store.weights();
    return Object.keys(w).sort().slice(-30).map(function (d) { return { date: d, kg: w[d] }; });
  }

  function shortDate(key) {
    var out = FM.store.parseKey(key).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return FM.i18n ? FM.i18n.t(out) : out;   // v8.2 (chart axis labels)
  }

  function renderWeight(date) {
    var series = weightSeries();
    var latest = series[series.length - 1];
    var goal = FM.store.get().profile.goal;
    var onDay = FM.store.weights()[date];

    $("weightNow").textContent = latest ? kgFmt.format(latest.kg) : "–";
    $("weightLatestDate").textContent = latest ? "last weigh-in " + shortDate(latest.date) : "no weigh-ins yet";

    var pill = $("weightChange");
    if (series.length >= 2) {
      var diff = Math.round((latest.kg - series[0].kg) * 10) / 10;
      var days = Math.round((FM.store.parseKey(latest.date) - FM.store.parseKey(series[0].date)) / 864e5);
      // Going the way your goal wants is green, the other way is coral
      var good = goal === "cut" ? diff <= 0 : goal === "bulk" ? diff >= 0 : Math.abs(diff) <= 1;
      pill.hidden = false;
      pill.className = "pill " + (diff === 0 ? "pill-peri" : good ? "pill-mint" : "pill-coral");
      pill.innerHTML = '<i data-lucide="' + (diff < 0 ? "trending-down" : diff > 0 ? "trending-up" : "minus") + '"></i>' +
        (diff > 0 ? "+" : diff < 0 ? "−" : "") + kgFmt.format(Math.abs(diff)) + " kg in " + days + " days";
    } else {
      pill.hidden = true;
    }

    var label = date === FM.store.todayKey() ? "today" : shortDate(date);
    $("weightFormLabel").textContent = "Weigh-in for " + label;
    var input = $("weightInput");
    if (document.activeElement !== input) input.value = onDay != null ? onDay : (latest ? latest.kg : FM.store.get().profile.weight);
    $("weightSave").textContent = onDay != null ? "Update" : "Save";
    $("weightRemove").hidden = onDay == null;

    $("weightEmpty").hidden = series.length >= 2;
    renderChart(series);
  }

  function renderChart(series) {
    var canvas = $("weightChart");
    if (!window.Chart || !canvas) return;
    canvas.parentElement.hidden = series.length < 2;
    if (series.length < 2) { if (chart) { chart.destroy(); chart = null; } return; }

    var accent = "#16a34a";  // v7.4: weight line is green, like the Weight stat card
    var kgs = series.map(function (p) { return p.kg; });
    var min = Math.min.apply(null, kgs), max = Math.max.apply(null, kgs);
    var pad = Math.max(0.5, (max - min) * 0.25);
    var data = {
      labels: series.map(function (p) { return shortDate(p.date); }),
      datasets: [{
        data: kgs,
        borderColor: accent,
        backgroundColor: function (c) {
          var area = c.chart.chartArea;
          if (!area) return "transparent";
          var g = c.chart.ctx.createLinearGradient(0, area.top, 0, area.bottom);
          g.addColorStop(0, "rgba(34,197,94,.28)");   // v7.4: weight is green, as on the stat card
          g.addColorStop(1, "rgba(34,197,94,0)");
          return g;
        },
        fill: true,
        tension: 0.35,
        borderWidth: 2.5,
        pointRadius: series.length > 14 ? 0 : 3,
        pointHoverRadius: 5,
        pointBackgroundColor: cssVar("--fm-surface"),
        pointBorderColor: accent,
        pointBorderWidth: 2
      }]
    };
    var options = {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 500 },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: cssVar("--fm-surface"),
          titleColor: cssVar("--fm-text"),
          bodyColor: cssVar("--fm-text-2"),
          borderColor: cssVar("--fm-border-strong"),
          borderWidth: 1, padding: 10, cornerRadius: 8, displayColors: false,
          callbacks: { label: function (c) { return kgFmt.format(c.parsed.y) + " kg"; } }
        }
      },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { color: cssVar("--fm-muted"), maxTicksLimit: 6, maxRotation: 0 } },
        y: {
          suggestedMin: min - pad, suggestedMax: max + pad,
          grid: { color: cssVar("--fm-border") }, border: { display: false },
          ticks: { color: cssVar("--fm-muted"), maxTicksLimit: 4, callback: function (v) { return kgFmt.format(v); } }
        }
      }
    };
    if (chart) {
      chart.data = data;
      chart.options = options;
      chart.update();
      return;
    }
    chart = new Chart(canvas, { type: "line", data: data, options: options });
  }

  /* ---------- Streak + badges card ---------- */
  function renderStreaks() {
    var s = stats();
    $("streakNow").textContent = fmt.format(s.current);
    $("streakBest").textContent = fmt.format(s.best);
    $("streakTarget").textContent = fmt.format(s.onTarget);
    $("streakTargetUnit").textContent = s.onTarget === 1 ? "day" : "days";

    // Last 7 days as dots: logged, on target, or empty
    var today = FM.store.todayKey();
    var target = FM.nutrition.targets(FM.store.get().profile).kcal;
    var dots = "";
    for (var i = 6; i >= 0; i--) {
      var d = FM.store.addDays(today, -i);
      var st = onTarget(d, target) ? "hit" : hasFood(d) ? "logged" : "empty";
      var day = FM.store.parseKey(d).toLocaleDateString("en-US", { weekday: "narrow" });
      if (FM.i18n && FM.i18n.lang() === "tr") {   // v8.3: Turkish initial (Pzt → P, Çar → Ç)
        day = FM.i18n.t(FM.store.parseKey(d).toLocaleDateString("en-US", { weekday: "short" })).charAt(0);
      }
      var word = st === "hit" ? "on target" : st === "logged" ? "logged" : "nothing logged";
      dots += '<span class="streak-day" data-state="' + st + '" title="' + shortDate(d) + ": " + word + '"><i></i><b>' + day + "</b></span>";
    }
    $("streakWeek").innerHTML = dots;

    var earned = 0;
    var base = FM.presets.FLUENT_BASE;
    $("badgeGrid").innerHTML = BADGES.map(function (b) {
      var got = b.test(s);
      if (got) earned++;
      var src = base + (got ? b.img : LOCKED_IMG);
      return (
        '<li class="badge-fm' + (got ? " is-earned" : "") + '" data-tone="' + b.tone + '">' +
          '<span class="badge-icon" aria-hidden="true"><img class="icon-3d" src="' + src + '" alt="" loading="lazy" decoding="async"></span>' +
          '<span class="badge-name">' + b.name + "</span>" +
          '<span class="badge-desc">' + b.desc + "</span>" +
          '<span class="visually-hidden">' + (got ? "earned" : "not earned yet") + "</span>" +
        "</li>"
      );
    }).join("");
    $("badgeCount").textContent = earned + " of " + BADGES.length + " badges";
  }

  /* ---------- v5.2: "Small habits, real results" fan of cards ---------- */
  function renderResults() {
    if (!$("rcWeightVal")) return;
    var series = weightSeries();
    if (series.length >= 2) {
      var first = series[0], last = series[series.length - 1];
      var diff = Math.round((last.kg - first.kg) * 10) / 10;
      var days = Math.round((FM.store.parseKey(last.date) - FM.store.parseKey(first.date)) / 864e5);
      $("rcWeightVal").textContent = (diff > 0 ? "+" : diff < 0 ? "−" : "") + kgFmt.format(Math.abs(diff)) + " kg";
      $("rcWeightSub").innerHTML = "in " + days + ' days<span class="rc-hide-sm"> · now ' + kgFmt.format(last.kg) + " kg</span>";
      var kgs = series.map(function (p) { return p.kg; });
      var min = Math.min.apply(null, kgs), max = Math.max.apply(null, kgs), span = max - min || 1;
      var pts = kgs.map(function (kg, i) {
        return [Math.round(i / (kgs.length - 1) * 196 + 2), Math.round(54 - (kg - min) / span * 48)];
      });
      var line = pts.map(function (p, i) { return (i ? "L" : "M") + p[0] + " " + p[1]; }).join(" ");
      $("rcWeightSpark").innerHTML = '<path class="area" d="' + line + ' L198 60 L2 60 Z"/><path class="line" d="' + line + '"/>' +
        '<circle cx="' + pts[pts.length - 1][0] + '" cy="' + pts[pts.length - 1][1] + '" r="4"/>';
    } else {
      $("rcWeightVal").textContent = series.length ? kgFmt.format(series[0].kg) + " kg" : "–";
      $("rcWeightSub").textContent = "Log two weigh-ins to see a trend";
      $("rcWeightSpark").innerHTML = "";
    }

    var s = stats();
    $("rcStreakVal").textContent = s.current + (s.current === 1 ? " day" : " days");
    $("rcStreakSub").textContent = "Best " + s.best + (s.best === 1 ? " day" : " days") + " · on target " + s.onTarget;
    var today = FM.store.todayKey(), dots = "";
    for (var i = 6; i >= 0; i--) dots += '<i class="' + (hasFood(FM.store.addDays(today, -i)) ? "on" : "") + '"></i>';
    $("rcStreakDots").innerHTML = dots;

    var earned = BADGES.filter(function (b) { return b.test(s); });
    $("rcBadgeVal").textContent = earned.length + " / " + BADGES.length;
    $("rcBadgeSub").textContent = earned.length ? "Latest: " + earned[earned.length - 1].name : "Earn your first one today";
    $("rcBadgeIcons").innerHTML = earned.slice(-4).map(function (b) {
      return '<span data-tone="' + b.tone + '"><i data-lucide="' + b.icon + '"></i></span>';
    }).join("");
  }

  function render(date) {
    renderWeight(date);
    renderStreaks();
    renderResults();
    if (window.lucide) window.lucide.createIcons();
  }

  /** Used when the theme changes: chart colors come from CSS variables. */
  function resetChart() {
    if (chart) { chart.destroy(); chart = null; }
  }

  function init(context) {
    ctx = context;
    $("weightForm").addEventListener("submit", function (evt) {
      evt.preventDefault();
      var input = $("weightInput");
      if (!input.checkValidity()) { input.reportValidity(); return; }
      var date = ctx.getDate();
      var kg = Number(input.value);
      var old = FM.store.setWeight(date, kg);
      input.blur();
      ctx.notify("Saved " + kgFmt.format(kg) + " kg", function () {
        if (old != null) FM.store.setWeight(date, old); else FM.store.removeWeight(date);
      });
    });
    $("weightRemove").addEventListener("click", function () {
      var date = ctx.getDate();
      var old = FM.store.removeWeight(date);
      if (old != null) ctx.notify("Removed weigh-in", function () { FM.store.setWeight(date, old); });
    });
  }

  FM.progress = { init: init, render: render, resetChart: resetChart };
})(window.FitMacro = window.FitMacro || {});
