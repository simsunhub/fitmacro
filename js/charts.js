/* ==========================================================================
   charts.js — Chart.js wrappers for the macro donut and 7-day trend
   Colors come from the CSS custom properties, so charts follow the theme.
   ========================================================================== */
(function (FM) {
  "use strict";
  // v8.2: translate chart text (canvas is not reached by i18n.js)
  var tr = function (x) { return FM.i18n ? FM.i18n.t(x) : x; };

  var donut = null;
  var trend = null;
  var fmt = new Intl.NumberFormat("en-US");

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  /** Short weekday label for a date key, e.g. "Mon". */
  function dayLabel(key, todayKey) {
    if (key === todayKey) return tr("Today");
    return tr(FM.store.parseKey(key).toLocaleDateString("en-US", { weekday: "short" }));
  }

  function baseFont() {
    return { family: cssVar("--fm-mono") || "monospace", size: 11 };
  }

  function tooltipStyle() {
    return {
      backgroundColor: cssVar("--fm-surface"),
      titleColor: cssVar("--fm-text"),
      bodyColor: cssVar("--fm-text-2"),
      borderColor: cssVar("--fm-border-strong"),
      borderWidth: 1,
      padding: 10,
      cornerRadius: 8,
      displayColors: true,
      boxWidth: 8,
      boxHeight: 8,
      boxPadding: 4,
      usePointStyle: true,
      titleFont: { family: cssVar("--fm-font"), weight: "500", size: 12 },
      bodyFont: baseFont()
    };
  }

  /* ---------- Macro split donut ---------- */
  function renderDonut(canvas, totals) {
    var kcal = [
      totals.protein * FM.nutrition.KCAL_PER_G.protein,
      totals.carbs * FM.nutrition.KCAL_PER_G.carbs,
      totals.fat * FM.nutrition.KCAL_PER_G.fat
    ];
    var sum = kcal[0] + kcal[1] + kcal[2];
    var empty = sum <= 0;

    var data = {
      labels: (empty ? ["Nothing logged"] : ["Protein", "Carbs", "Fat"]).map(tr),
      datasets: [{
        data: empty ? [1] : kcal.map(Math.round),
        backgroundColor: empty ? [cssVar("--fm-track")] :
          [cssVar("--fm-protein"), cssVar("--fm-carbs"), cssVar("--fm-fat")],
        borderColor: cssVar("--fm-feature"),
        borderWidth: empty ? 0 : 2,
        hoverOffset: 0,
        borderRadius: 2
      }]
    };

    if (donut) {
      donut.data = data;
      donut.options.plugins.tooltip = Object.assign(donut.options.plugins.tooltip, tooltipStyle(), { enabled: !empty });
      donut.update();
      return;
    }

    donut = new Chart(canvas, {
      type: "doughnut",
      data: data,
      options: {
        cutout: "74%",
        responsive: true,
        maintainAspectRatio: true,
        animation: { duration: 400 },
        plugins: {
          legend: { display: false },
          tooltip: Object.assign(tooltipStyle(), {
            enabled: !empty,
            callbacks: {
              label: function (ctx) {
                var all = ctx.dataset.data.reduce(function (a, b) { return a + b; }, 0) || 1;
                return " " + fmt.format(ctx.parsed) + " kcal · " + Math.round((ctx.parsed / all) * 100) + "%";
              }
            }
          })
        }
      }
    });
  }

  /* ---------- 7-day calorie trend ---------- */
  function renderTrend(canvas, days, targetKcal, selectedKey, onPick) {
    var todayKey = FM.store.todayKey();
    var labels = days.map(function (d) { return dayLabel(d.date, todayKey); });
    var values = days.map(function (d) { return Math.round(d.kcal); });
    var accent = cssVar("--fm-accent");
    var quiet = document.documentElement.dataset.theme === "dark" ? "rgba(249,115,22,0.35)" : "#fed7aa";  // v7.5: pale orange
    var colors = days.map(function (d) { return d.date === selectedKey ? accent : quiet; });
    var hover = days.map(function (d) { return d.date === selectedKey ? accent : "#fdba74"; });
    var yMax = Math.max(Math.ceil((targetKcal * 1.2) / 500) * 500, Math.max.apply(null, values.concat([0])));
    var grid = cssVar("--fm-border");
    var tick = cssVar("--fm-muted");
    var notch = cssVar("--fm-notch");

    var data = {
      labels: labels,
      datasets: [
        {
          type: "bar",
          label: "Eaten",
          data: values,
          backgroundColor: colors,
          hoverBackgroundColor: hover,
          borderRadius: 14,           // v7.4: capsule bars like the stat cards
          borderSkipped: false,
          maxBarThickness: 34,
          grouped: false,
          categoryPercentage: 0.7,
          order: 2
        },
        {
          // v7.5: a pale full-height capsule behind each day, like the reference
          type: "bar",
          label: "Track",
          data: days.map(function () { return yMax; }),
          backgroundColor: cssVar("--fm-surface-2"),
          hoverBackgroundColor: cssVar("--fm-surface-2"),
          borderRadius: 14,
          borderSkipped: false,
          maxBarThickness: 34,
          categoryPercentage: 0.7,
          grouped: false,
          order: 3
        },
        {
          type: "line",
          label: "Target",
          data: days.map(function () { return targetKcal; }),
          borderColor: notch,
          borderWidth: 1.5,
          borderDash: [4, 4],
          pointRadius: 0,
          pointHoverRadius: 0,
          fill: false,
          order: 1
        }
      ]
    };

    var options = {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 400 },
      interaction: { mode: "index", intersect: false },
      onClick: function (evt, elements) {
        if (elements.length && onPick) onPick(days[elements[0].index].date);
      },
      onHover: function (evt, elements) {
        evt.native.target.style.cursor = elements.length ? "pointer" : "default";
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: tick, font: baseFont() }
        },
        y: {
          beginAtZero: true,
          max: yMax,
          display: false,
          grid: { color: grid },
          border: { display: false },
          ticks: {
            color: tick,
            font: baseFont(),
            maxTicksLimit: 5,
            callback: function (v) { return fmt.format(v); }
          }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: Object.assign(tooltipStyle(), {
          filter: function (item) { return item.dataset.label !== "Track"; },
          callbacks: {
            title: function (items) {
              var d = days[items[0].dataIndex];
              return tr(FM.store.parseKey(d.date).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }));
            },
            label: function (ctx) {
              if (ctx.dataset.type === "line") return " " + tr("Target") + " " + fmt.format(ctx.parsed.y) + " kcal";
              var diff = ctx.parsed.y - targetKcal;
              var rel = diff > 0 ? fmt.format(diff) + " over" : fmt.format(-diff) + " under";
              return " " + tr("Eaten") + " " + fmt.format(ctx.parsed.y) + " kcal (" + tr(rel) + ")";
            }
          }
        })
      }
    };

    if (trend) {
      trend.data = data;
      trend.options = options;
      trend.update();
      return;
    }
    trend = new Chart(canvas, { data: data, options: options });
  }

  /** Recreate both charts from scratch (used when the theme changes). */
  function destroy() {
    if (donut) { donut.destroy(); donut = null; }
    if (trend) { trend.destroy(); trend = null; }
  }

  // v4.3: replay the grow-in animation when the card scrolls into view (motion.js)
  function replay() {
    [donut, trend].forEach(function (c) { if (c) { c.reset(); c.update(); } });
  }

  FM.charts = { renderDonut: renderDonut, renderTrend: renderTrend, destroy: destroy, replay: replay };
})(window.FitMacro = window.FitMacro || {});
