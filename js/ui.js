/* ==========================================================================
   ui.js — renders state into the DOM
   Nothing here changes state; it reads state and draws it.
   ========================================================================== */
(function (FM) {
  "use strict";

  var fmt = new Intl.NumberFormat("en-US");
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var MACROS = [
    { id: "protein", label: "Protein" },
    { id: "carbs", label: "Carbs" },
    { id: "fat", label: "Fat" }
  ];

  /** The share of the meter track that represents 100% of target. */
  var TARGET_AT = 0.8;

  var currentDate = null; // day being rendered, set in render()

  /* ---------- Helpers ---------- */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function g(n) { return fmt.format(Math.round(n)); }

  function icons() {
    if (window.lucide) window.lucide.createIcons({ attrs: { width: 16, height: 16, "stroke-width": 1.5 } });
  }

  /** Tween a number in an element from its current value to `to`. */
  function tweenNumber(el, to) {
    var from = Number(el.dataset.value || 0);
    el.dataset.value = to;
    if (reduceMotion || from === to) { el.textContent = fmt.format(to); return; }
    var start = null;
    var dur = 420;
    function step(ts) {
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt.format(Math.round(from + (to - from) * eased));
      if (t < 1 && Number(el.dataset.value) === to) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /** Draw a 0–100% progress meter. Over-target state changes the bar color. */
  function setMeter(el, consumed, target, state) {
    var ratio = target > 0 ? Math.min(consumed / target, 1) : 0;
    el.querySelector(".meter-fill").style.width = (ratio * 100) + "%";
    el.dataset.state = state;
    el.setAttribute("aria-valuenow", Math.round(consumed));
    el.setAttribute("aria-valuemax", Math.round(target));
  }

  /* ---------- Day navigation ---------- */
  function renderDay(date) {
    var today = FM.store.todayKey();
    var d = FM.store.parseKey(date);
    var title;
    if (date === today) title = "Today";
    else if (date === FM.store.addDays(today, -1)) title = "Yesterday";
    else title = d.toLocaleDateString("en-US", { weekday: "long" });
    $("dayTitle").textContent = title;
    $("daySub").textContent = d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
    $("heroDay").textContent = (title === "Today" || title === "Yesterday" ? title : d.toLocaleDateString("en-US", { weekday: "long" })) + "’s";
    renderWeek(date, today);
    $("nextDay").disabled = date >= today;
    // v2: date picker value and the "Today" shortcut
    $("goToday").hidden = date === today;
    $("dayInput").value = date;
    $("dayInput").max = today;
  }

  /**
   * v3: week strip (Mon–Sun) around the selected day, like a calendar row.
   * Future days are disabled; days with anything logged get a small dot.
   */
  function renderWeek(date, today) {
    var d = FM.store.parseKey(date);
    var offset = (d.getDay() + 6) % 7; // Monday = 0
    var monday = FM.store.addDays(date, -offset);
    var days = FM.store.get().days;
    var html = "";
    for (var i = 0; i < 7; i++) {
      var key = FM.store.addDays(monday, i);
      var k = FM.store.parseKey(key);
      var cls = "week-day" + (key === date ? " is-active" : "") + (i >= 5 ? " is-weekend" : "") + (days[key] ? " has-log" : "");
      html += '<button type="button" class="' + cls + '" data-date="' + key + '"' +
        (key > today ? " disabled" : "") + (key === date ? ' aria-current="date"' : "") +
        ' aria-label="' + k.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) + '">' +
        '<span class="wd">' + k.toLocaleDateString("en-US", { weekday: "short" }) + "</span>" +
        '<span class="dn">' + k.getDate() + "</span>" +
        '<span class="mark"></span></button>';
    }
    $("weekStrip").innerHTML = html;
  }

  /* ---------- Summary card ---------- */
  var STATUS_TEXT = {
    empty: "Nothing logged",
    ok: "On track",
    near: "Close to target",
    over: "Over target"
  };

  /**
   * v2: exercise adds calories back to the day.
   *   budget = goal + burned,  left = budget − food,  net intake = food − burned
   * Macro targets stay as set in the profile.
   */
  function renderSummary(t, totals, burned) {
    var eaten = Math.round(totals.kcal);
    var budget = t.kcal + burned;
    var left = budget - eaten;
    var net = eaten - burned;
    var state = FM.nutrition.progressState(eaten, budget);

    tweenNumber($("calEatenBig"), eaten);
    $("calBudgetBig").textContent = fmt.format(budget);
    var leftPill = $("calLeftPill");
    leftPill.className = "tag " + (left >= 0 ? (state === "near" ? "tag-near" : "tag-positive") : "tag-negative");
    leftPill.textContent = left >= 0 ? fmt.format(left) + " kcal left" : fmt.format(-left) + " kcal over";
    $("calCaption").textContent = "Net intake " + fmt.format(net) + " kcal" +
      (burned > 0 ? " after " + fmt.format(burned) + " kcal of exercise" : "");
    $("calLeftTerm").dataset.state = left >= 0 ? "ok" : "over";
    $("calGoal").textContent = fmt.format(t.kcal);
    $("calEaten").textContent = fmt.format(eaten);
    $("calBurned").textContent = fmt.format(burned);
    $("calLeft").textContent = left >= 0 ? fmt.format(left) : "−" + fmt.format(-left);
    $("calLeft").dataset.state = left >= 0 ? "ok" : "over";
    $("calScaleTarget").textContent = burned > 0
      ? fmt.format(budget) + " budget"
      : fmt.format(t.kcal) + " target";

    var pill = $("calStatus");
    pill.dataset.state = state;
    pill.textContent = STATUS_TEXT[state];

    // Hero summary line + quiet inline status
    $("heroSub").textContent = left >= 0
      ? fmt.format(left) + " kcal left of a " + fmt.format(budget) + " kcal budget" +
        (burned > 0 ? ", including " + fmt.format(burned) + " kcal from exercise" : "")
      : fmt.format(-left) + " kcal over a " + fmt.format(budget) + " kcal budget";
    $("heroChips").innerHTML =
      '<span class="status-tag" data-state="' + state + '">' + STATUS_TEXT[state] + "</span>" +
      '<span class="hero-meta-sep" aria-hidden="true">·</span>' +
      '<span class="hero-meta-num mono">' + fmt.format(eaten) + " / " + fmt.format(budget) + " kcal</span>";

    // Structured daily macro summary grid
    var tiles = [
      { cls: "protein", value: g(totals.protein) + " g", target: "of " + g(t.protein) + " g", label: "Protein" },
      { cls: "carbs", value: g(totals.carbs) + " g", target: "of " + g(t.carbs) + " g", label: "Carbs" },
      { cls: "fat", value: g(totals.fat) + " g", target: "of " + g(t.fat) + " g", label: "Fat" },
      { cls: "water", value: FM.water.litres(FM.store.waterFor(currentDate)) + " L", target: "of " + FM.water.litres(FM.store.get().profile.waterTargetMl) + " L", label: "Water" }
    ];
    $("macroTiles").innerHTML = tiles.map(function (x) {
      return '<div class="macro-tile">' +
        '<span class="macro-tile-head"><span class="dot dot-' + x.cls + '"></span><span class="lbl">' + x.label + "</span></span>" +
        '<b class="num">' + x.value + "</b>" +
        '<span class="macro-tile-sub mono">' + x.target + "</span>" +
      "</div>";
    }).join("");

    setMeter($("calMeter"), eaten, budget, state);
    renderMacroRows(t, totals);
  }

  function buildMacroRows() {
    $("macroList").innerHTML = MACROS.map(function (m) {
      return (
        '<div class="macro-row" data-macro="' + m.id + '">' +
          '<div class="macro-row-head">' +
            '<span class="macro-name"><span class="dot dot-' + m.id + '"></span>' + m.label + "</span>" +
            '<span class="macro-figures mono"><b class="js-eaten">0</b> / <span class="js-target">0</span> g<span class="d-none d-sm-inline"> · <span class="js-pct">0</span>%</span></span>' +
            '<span class="tag macro-note js-note"></span>' +
          "</div>" +
          '<div class="meter" data-macro="' + m.id + '" role="progressbar" aria-label="' + m.label + ' eaten">' +
            '<div class="meter-fill"></div>' +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  function renderMacroRows(t, totals) {
    MACROS.forEach(function (m) {
      var row = document.querySelector('.macro-row[data-macro="' + m.id + '"]');
      var eaten = totals[m.id];
      var target = t[m.id];
      var state = FM.nutrition.progressState(eaten, target);
      var diff = Math.round(target - eaten);
      row.querySelector(".js-eaten").textContent = g(eaten);
      row.querySelector(".js-target").textContent = g(target);
      row.querySelector(".js-pct").textContent = target > 0 ? Math.round((eaten / target) * 100) : 0;
      var note = row.querySelector(".js-note");
      note.dataset.state = state;
      note.textContent = diff >= 0 ? g(diff) + " g left" : g(-diff) + " g over";
      setMeter(row.querySelector(".meter"), eaten, target, state);
    });
  }

  /* ---------- Macro split card ---------- */
  function renderSplit(t, totals) {
    var kcal = {
      protein: totals.protein * 4,
      carbs: totals.carbs * 4,
      fat: totals.fat * 9
    };
    var sum = kcal.protein + kcal.carbs + kcal.fat;
    var planSum = t.protein * 4 + t.carbs * 4 + t.fat * 9 || 1;
    var plan = { protein: t.protein * 4 / planSum, carbs: t.carbs * 4 / planSum, fat: t.fat * 9 / planSum };

    tweenNumber($("donutKcal"), Math.round(totals.kcal));
    // Geometry (px from the donut centre) matches .donut-wrap in styles.css.
    var R = 84, RING = R * (1 + 0.74) / 2, GAP = 20, MIN_DY = 48, MAX_Y = 104;
    var acc = 0;
    var spots = MACROS.map(function (m) {
      var frac = sum > 0 ? kcal[m.id] / sum : 1 / 3;
      var mid = (acc + frac / 2) * 2 * Math.PI; // Chart.js starts at 12 o'clock, clockwise
      acc += frac;
      var x = Math.sin(mid), y = -Math.cos(mid);
      return { m: m, x: x, y: y, side: x >= 0 ? "right" : "left", labelY: y * R };
    });
    // Keep labels on the same side from overlapping, and inside the stage
    ["left", "right"].forEach(function (side) {
      var col = spots.filter(function (p) { return p.side === side; })
        .sort(function (a, b) { return a.labelY - b.labelY; });
      for (var i = 1; i < col.length; i++) {
        if (col[i].labelY - col[i - 1].labelY < MIN_DY) col[i].labelY = col[i - 1].labelY + MIN_DY;
      }
      var over = col.length ? col[col.length - 1].labelY - MAX_Y : 0;
      if (over > 0) col.forEach(function (p) { p.labelY -= over; });
      col.forEach(function (p) { p.labelY = Math.max(-MAX_Y, p.labelY); });
    });

    $("splitCallouts").innerHTML = spots.map(function (p) {
      var m = p.m;
      var share = sum > 0 ? Math.round((kcal[m.id] / sum) * 100) + "%" : "0%";
      return (
        '<div class="callout callout-' + m.id + " is-" + p.side + '" style="--y:' + p.labelY.toFixed(1) + 'px">' +
          '<span class="callout-box"><span class="dot dot-' + m.id + '"></span>' +
          '<span class="callout-text"><b class="num">' + g(totals[m.id]) + " g</b><small>" + m.label + " · " + share + "</small></span></span>" +
        "</div>"
      );
    }).join("");
    $("splitLines").innerHTML = spots.map(function (p) {
      var dx = p.x * RING, dy = p.y * RING;
      var ex = (p.side === "right" ? 1 : -1) * (R + GAP);
      return '<path d="M' + dx.toFixed(1) + " " + dy.toFixed(1) + " L" + (ex * 0.86).toFixed(1) + " " + p.labelY.toFixed(1) +
        " L" + ex + " " + p.labelY.toFixed(1) + '"/>' +
        '<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="3.5"/>';
    }).join("");
    $("splitFoot").innerHTML = '<span class="widget-label">Plan</span>' + MACROS.map(function (m) {
      return '<span class="split-plan-item mono"><span class="dot dot-' + m.id + '"></span>' + m.label + " " + Math.round(plan[m.id] * 100) + "%</span>";
    }).join("");
    FM.charts.renderDonut($("macroChart"), totals);
  }

  /* ---------- Food log ----------
     `query` filters by food name and `filter` by meal ("all" shows every meal).
     While searching, meals with no match are hidden. */
  function renderLog(entries, query, filter) {
    var q = (query || "").trim().toLowerCase();
    var meals = FM.presets.MEALS.filter(function (m) { return !filter || filter === "all" || m.id === filter; });
    var shown = 0;

    var html = meals.map(function (meal) {
      var all = entries.filter(function (e) { return e.meal === meal.id; });
      var items = q ? all.filter(function (e) { return e.name.toLowerCase().indexOf(q) !== -1; }) : all;
      shown += items.length;
      if (q && !items.length) return "";
      var mealKcal = all.reduce(function (s, e) { return s + e.kcal; }, 0);
      var rows = items.length ? items.map(function (e) { return entryRow(e, q); }).join("") :
        '<div class="meal-empty">Nothing logged yet<button type="button" class="link-btn" data-action="add-to" data-meal="' +
        meal.id + '">Add food</button></div>';
      return (
        '<div class="meal-group">' +
          '<div class="meal-head"><div><h3>' + meal.label + "</h3>" +
          '<span class="meal-count mono">' + (all.length === 1 ? "1 item" : all.length + " items") + "</span></div>" +
          (all.length ? '<span class="meal-total mono">' + fmt.format(mealKcal) + " kcal</span>" : '<span class="meal-total"></span>') +
          '<button type="button" class="btn btn-ghost btn-icon" data-action="add-to" data-meal="' + meal.id +
          '" aria-label="Add food to ' + meal.label + '"><i data-lucide="plus"></i></button>' +
          "</div>" + rows +
        "</div>"
      );
    }).join("");
    if (q && !shown) {
      html = '<div class="log-empty"><p class="mb-2">No foods match “' + escapeHtml(query.trim()) + '”' +
        (filter && filter !== "all" ? " in " + mealName(filter) : "") + "</p>" +
        '<button type="button" class="link-btn" data-action="clear-search">Clear search</button></div>';
    }
    $("foodLog").innerHTML = html;
    var filtered = q || (filter && filter !== "all");
    $("logMeta").textContent = filtered
      ? shown + " of " + entries.length + " entries"
      : (entries.length === 1 ? "1 entry" : entries.length + " entries");
    icons();
  }

  function mealName(id) {
    var m = FM.presets.MEALS.find(function (x) { return x.id === id; });
    return m ? m.label : id;
  }

  /** Wrap the search match in <mark>, escaping everything else. */
  function highlight(name, q) {
    if (!q) return escapeHtml(name);
    var i = name.toLowerCase().indexOf(q);
    if (i < 0) return escapeHtml(name);
    return escapeHtml(name.slice(0, i)) + "<mark>" + escapeHtml(name.slice(i, i + q.length)) + "</mark>" +
      escapeHtml(name.slice(i + q.length));
  }

  function entryRow(e, q) {
    var name = escapeHtml(e.name);
    return (
      '<div class="entry" data-id="' + e.id + '">' +
        '<span class="food-thumb" aria-hidden="true"><i data-lucide="' + FM.presets.iconFor(e.name) + '"></i></span>' +
        '<div class="min-w-0"><div class="entry-name">' + highlight(e.name, q) + "</div>" +
        '<div class="entry-sub mono">' + fmt.format(e.grams) + " g</div>" +
        '<div class="entry-macros mono">' +
          '<span class="macro-inline"><span class="dot dot-protein"></span>' + g(e.protein) + "g P</span>" +
          '<span class="macro-inline"><span class="dot dot-carbs"></span>' + g(e.carbs) + "g C</span>" +
          '<span class="macro-inline"><span class="dot dot-fat"></span>' + g(e.fat) + "g F</span>" +
        "</div></div>" +
        '<div class="entry-kcal num">' + fmt.format(e.kcal) + " <small>kcal</small></div>" +
        '<div class="entry-actions">' +
          favButton(e, name) +
          '<button type="button" class="btn btn-ghost btn-icon" data-action="edit" aria-label="Edit ' + name + '"><i data-lucide="pencil"></i></button>' +
          '<button type="button" class="btn btn-ghost btn-icon btn-danger-hover" data-action="delete" aria-label="Delete ' + name + '"><i data-lucide="trash-2"></i></button>' +
        "</div>" +
      "</div>"
    );
  }

  /* Star that saves an entry as a favourite */
  function favButton(e, name) {
    var on = FM.store.isFavorite(e);
    return '<button type="button" class="btn btn-ghost btn-icon btn-fav' + (on ? " is-on" : "") + '" data-action="favorite" aria-pressed="' + on + '" aria-label="' +
      (on ? "Remove " + name + " from favorites" : "Save " + name + " as a favorite") + '"><i data-lucide="star"></i></button>';
  }

  /* Favourites row at the top of Quick add */
  function renderFavorites() {
    var favs = FM.store.favorites();
    $("favCount").textContent = favs.length ? favs.length + " saved" : "";
    $("favList").innerHTML = favs.length ? favs.map(function (f) {
      var name = escapeHtml(f.name);
      return (
        '<div class="fav-chip" data-fav="' + f.id + '">' +
          '<button type="button" class="fav-add" data-action="fav-add" aria-label="Add ' + name + ', ' + fmt.format(f.kcal) + ' kcal">' +
            '<span class="food-thumb" aria-hidden="true"><i data-lucide="' + FM.presets.iconFor(f.name) + '"></i></span>' +
            '<span class="min-w-0"><span class="preset-name">' + name + "</span>" +
            '<span class="preset-sub mono">' + fmt.format(f.grams) + " g · " + fmt.format(f.kcal) + " kcal</span></span>" +
          "</button>" +
          '<button type="button" class="btn btn-ghost btn-icon fav-remove" data-action="fav-remove" aria-label="Remove ' + name + ' from favorites"><i data-lucide="x"></i></button>' +
        "</div>"
      );
    }).join("") : '<p class="fav-empty"><i data-lucide="star"></i>Star any logged food to keep it here for one-tap adding</p>';
  }

  /* ---------- Quick add ---------- */
  function renderPresets() {
    $("presetList").innerHTML = FM.presets.QUICK_IDS.map(function (id) {
      var f = FM.presets.food(id);
      return (
        '<button type="button" class="preset" data-food="' + f.id + '" aria-label="Add ' + f.name + ', ' + f.kcal + ' kcal">' +
          '<span class="food-thumb" aria-hidden="true"><i data-lucide="' + f.icon + '"></i></span>' +
          '<span class="min-w-0"><span class="preset-name">' + f.name + "</span>" +
          '<span class="preset-sub mono">' + f.serving + " · P " + g(f.protein) + " C " + g(f.carbs) + " F " + g(f.fat) + "</span></span>" +
          '<span class="preset-kcal mono">' + f.kcal + " kcal</span>" +
          '<span class="preset-plus" aria-hidden="true"><i data-lucide="plus"></i></span>' +
        "</button>"
      );
    }).join("");
  }

  /* ---------- 7-day trend ---------- */
  function renderTrend(t, selectedDate, onPick) {
    var today = FM.store.todayKey();
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var key = FM.store.addDays(today, -i);
      days.push({ date: key, kcal: FM.nutrition.totals(FM.store.foodsFor(key)).kcal });
    }
    var past = days.slice(0, 6).filter(function (d) { return d.kcal > 0; });
    var avg = past.length ? past.reduce(function (s, d) { return s + d.kcal; }, 0) / past.length : 0;
    $("trendMeta").textContent = past.length ? "avg " + fmt.format(Math.round(avg)) + " kcal before today" : "no earlier days";
    FM.charts.renderTrend($("trendChart"), days, t.kcal, selectedDate, onPick);
  }

  /* ---------- Whole dashboard ---------- */
  function render(view) {
    var state = FM.store.get();
    var t = FM.nutrition.targets(state.profile);
    var entries = FM.store.foodsFor(view.date);
    var totals = FM.nutrition.totals(entries);
    var burned = FM.store.burnedFor(view.date);
    currentDate = view.date;
    renderDay(view.date);
    renderSummary(t, totals, burned);
    renderSplit(t, totals);
    renderFavorites();  // v5 (before renderLog, which draws the icons)
    renderLog(entries, view.search, view.filter);
    renderTrend(t, view.date, view.onPickDay);
  }

  function init() {
    buildMacroRows();
    renderPresets();
    icons();
  }

  FM.ui = {
    init: init,
    render: render,
    icons: icons,
    escapeHtml: escapeHtml,
    fmt: fmt,
    setMeter: setMeter,
    tweenNumber: tweenNumber,
    mealName: mealName
  };
})(window.FitMacro = window.FitMacro || {});
