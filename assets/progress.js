/* Shared progress tracking for the CCA-F study site: remembers the last
   page you visited (for the resume banner on index.html) and, per page,
   which data-quiz questions have been answered and whether the most
   recent attempt was correct. Quizzes are always retakable — a fresh
   page load re-shuffles and unlocks them (see quiz.js); each new attempt
   simply overwrites the stored result for that question.
   Include this <script> on every page, before quiz.js, same reasoning as
   pwa.js/theme-toggle.js: there's no shared layout to mount it in once. */
(function () {
  "use strict";

  var STORAGE_KEY = "cca-f-progress";

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : null;
      return data && typeof data === "object" ? data : { lastVisited: null, results: {} };
    } catch (e) {
      return { lastVisited: null, results: {} };
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      /* storage unavailable (private mode, quota) — progress just won't persist */
    }
  }

  function isIndexPage() {
    return /\/(index\.html)?$/.test(location.pathname);
  }

  function recordLastVisited() {
    if (isIndexPage()) return;
    var data = load();
    data.lastVisited = { path: location.pathname, title: document.title };
    save(data);
  }

  function recordQuizResult(quizIndex, correct) {
    var data = load();
    var path = location.pathname;
    if (!data.results[path]) data.results[path] = {};
    data.results[path][quizIndex] = !!correct;
    save(data);
    renderPageIndicator();
  }

  function getPageAnswered(path) {
    var page = load().results[path];
    return page ? Object.keys(page).length : 0;
  }

  function resetAll() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* nothing to clear */
    }
  }

  function renderPageIndicator() {
    var mount = document.getElementById("progress-mount");
    var total = document.querySelectorAll("[data-quiz]").length;
    if (!mount || !total) return;
    var answered = getPageAnswered(location.pathname);
    var pct = Math.round((answered / total) * 100);
    mount.innerHTML =
      '<div class="lesson-progress-bar"><div class="lesson-progress-fill" style="width:' + pct + '%"></div></div>' +
      '<p class="lesson-progress-text">' + answered + " of " + total + " answered</p>";
  }

  window.CCAProgress = {
    load: load,
    recordQuizResult: recordQuizResult,
    getPageAnswered: getPageAnswered,
    resetAll: resetAll,
  };

  recordLastVisited();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderPageIndicator);
  } else {
    renderPageIndicator();
  }
})();
