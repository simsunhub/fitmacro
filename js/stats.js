/* ==========================================================================
   stats.js — v7.3 "Your stats" cards at the top of the Today view
   --------------------------------------------------------------------------
   One big orange calorie gauge (half ring: solid = eaten, striped = calories
   earned back from exercise) and four small cards, each with an icon, a big
   number and a tiny chart: Water (ring), Exercise (7-day bars),
   Weight (sparkline) and Streak (last 7 days).
   All charts are inline SVG, so they need no library and work from file://.
   ========================================================================== */
(function (FM) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat("en-US");
  var kgFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
  var DAY_LETTERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  function clamp01(x) { return Math.max(0, Math.min(1, x)); }

  /** The 7 dates ending at `date` (oldest first). */
  function week(date) {
    var out = [];
    for (var i = 6; i >= 0; i--) out.push(FM.store.addDays(date, -i));
    return out;
  }

  /* ---------- Big calorie gauge ---------- */
  // Semicircle centred at (120,120), radius 96, drawn left → right.
  var ARC = "M24 120 A96 96 0 0 1 216 120";

  function seg(cls, from, to, extra) {
    var len = Math.max(0, (to - from) * 100);
    if (len <= 0.01) return "";
    return '<path class="' + cls + '" d="' + ARC + '" pathLength="100" ' +
      'stroke-dasharray="' + len.toFixed(2) + ' 200" stroke-dashoffset="' + (-from * 100).toFixed(2) + '"' +
      (extra || "") + "></path>";
  }

  function gauge(eaten, goal, burned) {
    var budget = goal + burned;
    var e = budget > 0 ? clamp01(eaten / budget) : 0;
    var g = budget > 0 ? clamp01(goal / budget) : 1;
    // knob at the end of the eaten arc
    var a = Math.PI * (1 - e);
    var kx = 120 + 96 * Math.cos(a), ky = 120 - 96 * Math.sin(a);
    return (
      '<svg class="gauge-svg" viewBox="0 0 240 136" aria-hidden="true">' +
        "<defs>" +
          '<pattern id="gaugeHatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">' +
            '<rect width="7" height="7" fill="rgba(255,255,255,0.22)"></rect>' +
            '<line x1="0" y1="0" x2="0" y2="7" stroke="rgba(255,255,255,0.85)" stroke-width="2"></line>' +
          "</pattern>" +
        "</defs>" +
        '<path class="g-track" d="' + ARC + '"></path>' +
        seg("g-bonus", g, 1, ' stroke="url(#gaugeHatch)"') +
        seg("g-eaten", 0, e) +
        (eaten > 0 ? '<circle class="g-knob" cx="' + kx.toFixed(1) + '" cy="' + ky.toFixed(1) + '" r="9"></circle>' : "") +
      "</svg>"
    );
  }

  function macroChip(label, eaten, target) {
    var pct = target > 0 ? Math.round(clamp01(eaten / target) * 100) : 0;
    return (
      '<div class="gauge-chip">' +
        '<span class="gc-label">' + label + "</span>" +
        '<span class="gc-value"><b>' + Math.round(eaten) + "</b> / " + Math.round(target) + " g</span>" +
        '<span class="gc-bar"><span style="width:' + pct + '%"></span></span>' +
      "</div>"
    );
  }

  /* ---------- Small card charts ---------- */
  function ring(value, target, cls) {
    var p = target > 0 ? clamp01(value / target) : 0;
    return (
      '<svg class="mini-ring ' + cls + '" viewBox="0 0 80 80" aria-hidden="true">' +
        '<circle class="r-track" cx="40" cy="40" r="31"></circle>' +
        (p > 0 ? '<circle class="r-fill" cx="40" cy="40" r="31" pathLength="100" stroke-dasharray="' +
          (p * 100).toFixed(2) + ' 100" transform="rotate(-90 40 40)"></circle>' : "") +
      "</svg>"
    );
  }

  function bars(values, activeIndex, cls) {
    var max = Math.max.apply(null, values.concat([1]));
    var w = 9, gap = 4, h = 64;
    var svg = values.map(function (v, i) {
      var bh = Math.max(6, (v / max) * h);
      return '<rect class="' + (i === activeIndex ? "b-on" : "b-off") + '" x="' + (i * (w + gap)) +
        '" y="' + (h - bh).toFixed(1) + '" width="' + w + '" height="' + bh.toFixed(1) + '" rx="4.5"></rect>';
    }).join("");
    return '<svg class="mini-bars ' + cls + '" viewBox="0 0 ' + (values.length * (w + gap) - gap) + " " + h +
      '" aria-hidden="true">' + svg + "</svg>";
  }

  function sparkline(kgs) {
    if (kgs.length < 2) return '<svg class="mini-line" viewBox="0 0 110 64" aria-hidden="true">' +
      '<path class="l-empty" d="M2 40 C20 30 34 46 52 36 S86 24 108 32"></path></svg>';
    var min = Math.min.apply(null, kgs), max = Math.max.apply(null, kgs);
    var span = max - min || 1;
    var pts = kgs.map(function (kg, i) {
      return [2 + (i / (kgs.length - 1)) * 106, 8 + (1 - (kg - min) / span) * 46];
    });
    // smooth curve through the points (Catmull-Rom → cubic Bézier)
    var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += " C" + [c1x, c1y, c2x, c2y, p2[0], p2[1]].map(function (n) { return n.toFixed(1); }).join(" ");
    }
    var area = d + " L108 64 L2 64 Z";
    return (
      '<svg class="mini-line" viewBox="0 0 110 64" aria-hidden="true">' +
        '<defs><linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="currentColor" stop-opacity="0.28"></stop>' +
          '<stop offset="1" stop-color="currentColor" stop-opacity="0"></stop>' +
        "</linearGradient></defs>" +
        '<path class="l-area" d="' + area + '" fill="url(#weightFill)"></path>' +
        '<path class="l-line" d="' + d + '"></path>' +
      "</svg>"
    );
  }

  function streakDots(days) {
    return '<div class="mini-days" aria-hidden="true">' + days.map(function (d) {
      return '<span class="' + (d.on ? "on" : "") + (d.active ? " now" : "") + '"><i></i><small>' + d.letter + "</small></span>";
    }).join("") + "</div>";
  }

  function card(o) {
    return (
      '<button type="button" class="stat-card stat-' + o.cls + '" data-goto="' + o.goto + '" aria-label="' + o.aria + '">' +
        '<span class="stat-head"><i data-lucide="' + o.icon + '"></i>' + o.title + "</span>" +
        '<span class="stat-body">' +
          '<span class="stat-fig"><b>' + o.value + "</b><small>" + o.unit + "</small></span>" +
          '<span class="stat-viz">' + o.viz + "</span>" +
        "</span>" +
      "</button>"
    );
  }

  /* ---------- Render ---------- */
  function render(date, t, totals, burned) {
    var host = $("statGrid");
    if (!host) return;
    var eaten = Math.round(totals.kcal);
    var budget = t.kcal + burned;
    var left = budget - eaten;
    var isToday = date === FM.store.todayKey();
    var d = FM.store.parseKey(date);
    var dateLabel = d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });

    // Big gauge card
    var big =
      '<article class="stat-hero" data-state="' + (left < 0 ? "over" : "ok") + '">' +
        '<div class="stat-hero-head">' +
          "<div><h2>Your stats</h2><p>" + (isToday ? "Today · " : "") + dateLabel + "</p></div>" +
          '<span class="stat-hero-pill">' + (left >= 0 ? fmt.format(left) + " kcal left" : fmt.format(-left) + " kcal over") + "</span>" +
        "</div>" +
        '<div class="gauge" role="img" aria-label="' + fmt.format(eaten) + " of " + fmt.format(budget) + ' kcal eaten">' +
          gauge(eaten, t.kcal, burned) +
          '<div class="gauge-center"><b class="num">' + fmt.format(eaten) + "</b><span>of " + fmt.format(budget) + " kcal</span></div>" +
        "</div>" +
        (burned > 0 ? '<p class="gauge-legend"><span class="hatch"></span>' + fmt.format(burned) + " kcal earned back from exercise</p>" : '<p class="gauge-legend">Log a workout to earn calories back</p>') +
        '<div class="gauge-chips">' +
          macroChip("Protein", totals.protein, t.protein) +
          macroChip("Carbs", totals.carbs, t.carbs) +
          macroChip("Fat", totals.fat, t.fat) +
        "</div>" +
      "</article>";

    // Water
    var ml = FM.store.waterFor(date);
    var waterTarget = FM.store.get().profile.waterTargetMl || 0;

    // Exercise: kcal burned on each of the last 7 days
    var days = week(date);
    var burnedWeek = days.map(function (k) { return FM.store.burnedFor(k); });
    var minutes = FM.store.workoutsFor(date).reduce(function (s, w) { return s + (Number(w.minutes) || 0); }, 0);

    // Weight: latest weigh-in up to this date
    var w = FM.store.weights();
    var wDates = Object.keys(w).filter(function (k) { return k <= date; }).sort().slice(-14);
    var latest = wDates.length ? w[wDates[wDates.length - 1]] : null;

    // Streak: days in a row with food logged, ending at this date (or the day before)
    var s = date;
    if (!FM.store.foodsFor(s).length) s = FM.store.addDays(s, -1);
    var streak = 0;
    while (FM.store.foodsFor(s).length) { streak++; s = FM.store.addDays(s, -1); }
    var streakDays = days.map(function (k) {
      return { on: FM.store.foodsFor(k).length > 0, active: k === date, letter: DAY_LETTERS[FM.store.parseKey(k).getDay()] };
    });

    var small = [
      card({ cls: "water", icon: "droplet", title: "Water", goto: "move",
        value: fmt.format(ml), unit: "ml", viz: ring(ml, waterTarget, "ring-water"),
        aria: "Water: " + fmt.format(ml) + " of " + fmt.format(waterTarget) + " ml. Open Move and Water" }),
      card({ cls: "move", icon: "dumbbell", title: "Exercise", goto: "move",
        value: fmt.format(burned), unit: "kcal" + (minutes ? " · " + minutes + " min" : ""), viz: bars(burnedWeek, 6, "bars-move"),
        aria: "Exercise: " + fmt.format(burned) + " kcal burned. Open Move and Water" }),
      card({ cls: "weight", icon: "scale", title: "Weight", goto: "progress",
        value: latest != null ? kgFmt.format(latest) : "–", unit: "kg",
        viz: sparkline(wDates.map(function (k) { return w[k]; })),
        aria: "Weight: " + (latest != null ? kgFmt.format(latest) + " kg" : "no weigh-ins yet") + ". Open Progress" }),
      card({ cls: "streak", icon: "flame", title: "Streak", goto: "progress",
        value: String(streak), unit: streak === 1 ? "day" : "days", viz: streakDots(streakDays),
        aria: "Logging streak: " + streak + " days. Open Progress" })
    ].join("");

    host.innerHTML = big + '<div class="stat-small">' + small + "</div>";
    renderCardViz(date, eaten, ml, waterTarget, burnedWeek);
    if (window.lucide) window.lucide.createIcons();
  }

  /* v7.5: the same mini charts inside the cards further down */
  var MEALS = [
    { id: "breakfast", label: "Breakfast" },
    { id: "lunch", label: "Lunch" },
    { id: "dinner", label: "Dinner" },
    { id: "snack", label: "Snacks" }
  ];
  function renderCardViz(date, eaten, ml, waterTarget, burnedWeek) {
    var wr = $("waterRing"); if (wr) wr.innerHTML = ring(ml, waterTarget, "ring-water");
    var mb = $("moveBars"); if (mb) mb.innerHTML = bars(burnedWeek, 6, "bars-move");
    var host = $("mealSplit"); if (!host) return;
    var foods = FM.store.foodsFor(date);
    var kcal = MEALS.map(function (m) {
      return Math.round(foods.filter(function (f) { return f.meal === m.id; })
        .reduce(function (s, f) { return s + (Number(f.kcal) || 0); }, 0));
    });
    var max = Math.max.apply(null, kcal.concat([1]));
    var top = kcal.indexOf(Math.max.apply(null, kcal));
    host.innerHTML = '<p class="widget-label m-0"><b>By meal</b></p><div class="ms-bars">' + MEALS.map(function (m, i) {
      var h = kcal[i] > 0 ? Math.max(12, Math.round((kcal[i] / max) * 100)) : 0;
      return '<div class="ms-col' + (kcal[i] > 0 && i === top ? " is-top" : "") + '">' +
        '<span class="ms-val">' + (kcal[i] ? fmt.format(kcal[i]) : "–") + "</span>" +
        '<span class="ms-track"><span class="ms-fill" style="height:' + h + '%"></span></span>' +
        '<span class="ms-label">' + m.label + "</span></div>";
    }).join("") + "</div>";
  }

  function init() {
    var host = $("statGrid");
    if (!host) return;
    host.addEventListener("click", function (evt) {
      var btn = evt.target.closest("[data-goto]");
      if (!btn) return;
      var tab = document.querySelector('.app-tab[data-tab="' + btn.dataset.goto + '"]');
      if (tab) tab.click();
    });
  }

  FM.stats = { init: init, render: render };
})(window.FitMacro = window.FitMacro || {});
