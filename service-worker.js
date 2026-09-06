/* Service worker for the CCA-F study site. Precaches the whole site on
   first visit so it's fully readable offline, cache-first thereafter.

   CACHE_VERSION is stamped automatically by .githooks/pre-commit on every
   commit (see README.md for the one-time `git config core.hooksPath`
   setup) — bumping it busts the old cache without anyone having to
   remember to do it by hand. No "update available" prompt: a new version
   simply takes over the next time the site is opened in a fresh tab,
   per the default service worker lifecycle. */
const CACHE_VERSION = "20260906133320";
const CACHE_NAME = "cca-f-" + CACHE_VERSION;

// Hand-maintained, same as this repo's no-build-tool convention — add a
// line here whenever a new lesson or reference page is added.
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",

  "./assets/style.css",
  "./assets/quiz.js",
  "./assets/coverage.js",
  "./assets/theme-toggle.js",
  "./assets/pwa.js",
  "./assets/progress.js",
  "./assets/progress-ui.js",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/apple-touch-icon-180.png",
  "./assets/icons/favicon-32.png",
  "./assets/icons/favicon-16.png",

  "./lessons/0001-the-agentic-loop.html",
  "./lessons/0002-coordinator-subagent-orchestration.html",
  "./lessons/0003-hooks-and-enforcement.html",
  "./lessons/0004-task-decomposition-and-sessions.html",
  "./lessons/0005-claude-md-hierarchy-and-rules.html",
  "./lessons/0006-commands-vs-skills.html",
  "./lessons/0007-plan-mode-and-cicd.html",
  "./lessons/0008-tool-descriptions-and-mcp-errors.html",
  "./lessons/0009-tool-distribution-and-mcp-scoping.html",
  "./lessons/0010-explicit-criteria-and-few-shot.html",
  "./lessons/0011-structured-output-and-validation.html",
  "./lessons/0012-batches-and-multi-pass-review.html",
  "./lessons/0013-context-preservation-and-escalation.html",
  "./lessons/0014-error-propagation-and-provenance.html",

  "./reference/exam-blueprint.html",
  "./reference/glossary.html",
  "./reference/preparation-exercises.html",
  "./reference/scenario-drills.html",
  "./reference/study-plan.html",
  "./reference/official-exam-guide.pdf",
];

self.addEventListener("install", function (event) {
  // No skipWaiting(): this new worker installs and waits. Tabs already
  // open keep using the previous worker/cache until they're closed or
  // navigated fresh — that's the whole update story, no toast needed.
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_URLS);
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (key) {
            return key.startsWith("cca-f-") && key !== CACHE_NAME;
          })
          .map(function (key) {
            return caches.delete(key);
          })
      );
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;

      return fetch(event.request)
        .then(function (response) {
          if (response.ok) {
            var copy = response.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(event.request, copy);
            });
          }
          return response;
        })
        .catch(function () {
          if (event.request.mode === "navigate") return caches.match("./index.html");
        });
    })
  );
});
