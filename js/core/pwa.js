/* ==========================================================================
   Isolated PWA Lifecycle Manager (GitHub Pages Subpath Safe)
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});

  let waitingWorker = null;

  function initPWA() {
    const app = M.app;
    M.storage.requestPersistentStorage();

    window.addEventListener('online', () => {
      app.isOnline = true;
      M.ui.render();
    });
    window.addEventListener('offline', () => {
      app.isOnline = false;
      M.ui.render();
    });
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      app.deferredInstallPrompt = e;
      M.ui.render();
    });
    window.addEventListener('appinstalled', () => {
      app.deferredInstallPrompt = null;
      app.isInstalled = true;
      M.ui.render();
    });

    if (!('serviceWorker' in navigator)) return;

    const onReady = () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          if (reg.active) {
            app.swReady = true;
            M.ui.renderHeaderOnly();
          }
          if (reg.waiting) {
            waitingWorker = reg.waiting;
            app.swUpdateAvailable = true;
            M.ui.renderHeaderOnly();
          }
          reg.addEventListener('updatefound', () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed') {
                app.swReady = true;
                if (navigator.serviceWorker.controller) {
                  waitingWorker = installing;
                  app.swUpdateAvailable = true;
                  M.ui.renderHeaderOnly();
                }
              }
            });
          });
        })
        .catch(() => {});

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (app.isIntentionalReload) {
          window.location.reload();
        }
      });
    };

    if (document.readyState === 'complete') onReady();
    else window.addEventListener('load', onReady);
  }

  function applyAppUpdate() {
    M.app.isIntentionalReload = true;
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      setTimeout(() => window.location.reload(), 600);
    } else {
      window.location.reload();
    }
  }

  M.pwa = {
    initPWA,
    applyAppUpdate,
  };
})(window);
