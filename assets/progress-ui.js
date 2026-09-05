/* Renders the index.html-only progress UI: the "Continue Studying" resume
   banner, the "Your Progress" dashboard card (with the reset control),
   and the per-lesson / Scenario Drills completion markers in the TOC and
   reference grid. Reads data written by assets/progress.js and quiz.js.
   Include this <script> on index.html only, after assets/progress.js. */
(function () {
  "use strict";

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function resolvePath(el) {
    var a = el.querySelector("a[href]");
    return a ? new URL(a.getAttribute("href"), location.href).pathname : null;
  }

  function applyMarker(el, answered, total) {
    var marker = el.querySelector(".progress-marker");
    if (!marker) return;
    marker.classList.remove("done");
    if (answered <= 0) {
      marker.innerHTML = "";
    } else if (answered >= total) {
      marker.innerHTML = '<span class="check-icon">&#10003;</span>';
      marker.classList.add("done");
    } else {
      marker.innerHTML = '<span class="partial-frac">(' + answered + "/" + total + ")</span>";
    }
  }

  function computeLessonRows() {
    var rows = document.querySelectorAll(".toc-row[data-quiz-total]");
    var done = 0;
    rows.forEach(function (row) {
      var total = parseInt(row.getAttribute("data-quiz-total"), 10);
      var path = resolvePath(row);
      var answered = path ? window.CCAProgress.getPageAnswered(path) : 0;
      applyMarker(row, answered, total);
      if (answered >= total) done++;
    });
    return { done: done, total: rows.length };
  }

  function computeDrillsCard() {
    var card = document.querySelector(".ref-card[data-quiz-total]");
    if (!card) return { answered: 0, total: 0 };
    var total = parseInt(card.getAttribute("data-quiz-total"), 10);
    var path = resolvePath(card);
    var answered = path ? window.CCAProgress.getPageAnswered(path) : 0;
    applyMarker(card, answered, total);
    return { answered: answered, total: total };
  }

  function renderResumeBanner(data) {
    var mount = document.getElementById("resume-mount");
    if (!mount || !data.lastVisited) return;
    mount.innerHTML =
      '<div class="callout accent resume-callout">' +
      '<div class="callout-title">Continue Studying</div>' +
      '<a href="' + esc(data.lastVisited.path) + '">' + esc(data.lastVisited.title) + " &rarr;</a>" +
      "</div>";
  }

  function renderDashboard() {
    var mount = document.getElementById("progress-dashboard-mount");
    if (!mount) return;

    var lessonStats = computeLessonRows();
    var drillStats = computeDrillsCard();

    var totalUnits = lessonStats.total + drillStats.total;
    var doneUnits = lessonStats.done + drillStats.answered;
    var pct = totalUnits ? Math.round((doneUnits / totalUnits) * 100) : 0;

    mount.innerHTML =
      "<h2>Your Progress</h2>" +
      '<div class="callout progress-card">' +
      '<button class="reset-btn" id="progress-reset-btn" type="button">Reset progress</button>' +
      '<div class="coverage-row">' +
      '<div class="coverage-figure">' + pct + "<span>%</span></div>" +
      '<div class="coverage-body">' +
      '<div class="coverage-bar"><div class="coverage-bar-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="progress-stats">' +
      "<div>" + lessonStats.done + " of " + lessonStats.total + " lessons answered</div>" +
      "<div>" + drillStats.answered + " of " + drillStats.total + " scenario drills answered</div>" +
      "</div></div></div></div>";

    document.getElementById("progress-reset-btn").addEventListener("click", function () {
      if (confirm("Reset all progress? This clears every quiz result and your saved place. This cannot be undone.")) {
        window.CCAProgress.resetAll();
        location.reload();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.CCAProgress.load();
    renderResumeBanner(data);
    renderDashboard();
  });
})();
