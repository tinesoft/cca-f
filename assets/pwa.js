/* PWA support: registers the service worker, and mounts three small
   controls validated in the prototype/pwa-offline-ui branch (variant C —
   "spread corners"): an offline badge (top-left, opposite the
   theme-toggle), a floating install button (bottom-right) driven by
   beforeinstallprompt, and an iOS "Add to Home Screen" sheet (bottom),
   since iOS Safari has no beforeinstallprompt of its own.
   Include this <script> on every page — same reasoning as theme-toggle.js:
   there's no shared layout to mount it in once. */
(function () {
  "use strict";

  var STORAGE_KEY = "cca-f-ios-sheet-dismissed";
  var thisScript = document.currentScript;

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    var swUrl = thisScript.src.replace(/assets\/pwa\.js(\?.*)?$/, "service-worker.js");
    navigator.serviceWorker.register(swUrl).catch(function () {
      /* offline on first-ever visit, or unsupported context — nothing to do */
    });
  }

  function el(html) {
    var d = document.createElement("div");
    d.innerHTML = html.trim();
    return d.firstChild;
  }

  function mountOfflineBadge() {
    var badge = el('<div class="offline-badge" hidden><span class="offline-dot"></span> Offline</div>');
    document.body.appendChild(badge);

    function update() {
      badge.hidden = navigator.onLine;
    }
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    update();
  }

  function mountInstallFab() {
    var fab = el(
      '<button class="install-fab" hidden aria-label="Install app">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg></button>'
    );
    document.body.appendChild(fab);

    var deferredPrompt = null;
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferredPrompt = e;
      fab.hidden = false;
    });
    fab.addEventListener("click", function () {
      if (!deferredPrompt) return;
      fab.hidden = true;
      deferredPrompt.prompt();
      deferredPrompt = null;
    });
    window.addEventListener("appinstalled", function () {
      fab.hidden = true;
    });
  }

  function isIos() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
  }

  function isStandalone() {
    return (
      window.navigator.standalone === true ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
    );
  }

  function mountIosSheet() {
    if (!isIos() || isStandalone() || localStorage.getItem(STORAGE_KEY)) return;

    var sheet = el(
      '<div class="ios-sheet"><span>Add this to your home screen for offline access: tap Share, then “Add to Home Screen.”</span>' +
        '<button aria-label="Dismiss">×</button></div>'
    );
    sheet.querySelector("button").addEventListener("click", function () {
      localStorage.setItem(STORAGE_KEY, "1");
      sheet.remove();
    });
    document.body.appendChild(sheet);
  }

  registerServiceWorker();

  function mount() {
    mountOfflineBadge();
    mountInstallFab();
    mountIosSheet();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
