/* ==========================================================================
   Core Storage, Isolation & Pure Helpers
   Strictly scoped to medium_mansion_vanilla_ so sibling GitHub Pages apps
   and their saves/caches/service workers are never touched.
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});

  const LS_PREFIX = 'medium_mansion_vanilla_';
  const CACHE_PREFIX = 'medium-mansion-vanilla-';

  const KEYS = {
    gameState: LS_PREFIX + 'game_state_v1',
    setupPrefs: LS_PREFIX + 'setup_prefs_v1',
    setupPrefsV2: LS_PREFIX + 'setup_prefs_v2',
    packConfig: LS_PREFIX + 'pack_config_v1',
    packConfigsByVersion: LS_PREFIX + 'pack_configs_v2',
    secretsConfig: LS_PREFIX + 'secrets_config_v1',
    lang: LS_PREFIX + 'lang_v1',
    themeMode: LS_PREFIX + 'theme_mode_v1',
    uiStyle: LS_PREFIX + 'ui_style_v1',
    fontFamily: LS_PREFIX + 'font_family_v1',
    fontSize: LS_PREFIX + 'font_size_v1',
    timerDuration: LS_PREFIX + 'timer_duration_v1',
    muted: LS_PREFIX + 'muted_v1',
    haptics: LS_PREFIX + 'haptics_v1',
    wakeLock: LS_PREFIX + 'wakelock_v1',
  };

  function lsGet(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch {
      return fallback;
    }
  }

  function lsSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }

  function lsRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch {}
  }

  function lsGetJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArray(arr) {
    const out = (arr || []).slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function arraysEqualAsSets(a, b) {
    const aa = a || [];
    const bb = b || [];
    if (aa.length !== bb.length) return false;
    const setA = new Set(aa);
    return bb.every((x) => setA.has(x));
  }

  function countLocationWords(name) {
    if (!name) return 1;
    const tokens = String(name)
      .replace(/[«»"().,!?:;—–]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    return Math.max(1, tokens.length);
  }

  function formatTime(sec) {
    const sTotal = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(sTotal / 60);
    const s = sTotal % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  // Strictly isolated Cache & Storage clear (NEVER affects other GitHub Pages apps)
  async function clearAppCacheIsolated() {
    const appScopeUrl = new URL('./', window.location.href).href;
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith(LS_PREFIX)) localStorage.removeItem(k);
      });
    } catch {}
    try {
      if ('caches' in window) {
        const names = await caches.keys();
        const own = names.filter((n) => n.startsWith(CACHE_PREFIX));
        await Promise.all(own.map((n) => caches.delete(n)));
      }
    } catch {}
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration('./');
        if (reg && reg.scope === appScopeUrl) {
          await reg.unregister();
        } else {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(
            regs.filter((r) => r.scope === appScopeUrl).map((r) => r.unregister())
          );
        }
      }
    } catch {}

    if (M.app) {
      M.app.isIntentionalReload = true;
      M.app.gameState = null;
    }
    window.location.reload();
  }

  // Safe App Reinstall: clears ONLY Cache Storage and Service Worker while
  // strictly backing up, preserving, and verifying ALL saved localStorage data!
  async function reinstallAppPreserveSaves() {
    const appScopeUrl = new URL('./', window.location.href).href;

    // 1. Flush current in-memory state & snapshot all own localStorage keys
    try {
      if (M.state) {
        if (typeof M.state.persistPrefs === 'function') M.state.persistPrefs();
        if (typeof M.state.persistGameState === 'function') M.state.persistGameState();
      }
    } catch {}

    const saveSnapshot = {};
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith(LS_PREFIX)) {
          const val = localStorage.getItem(k);
          if (val !== null) saveSnapshot[k] = val;
        }
      });
    } catch {}

    // 2. Clear ONLY this app's Cache Storage buckets (never touch localStorage)
    try {
      if ('caches' in window) {
        const names = await caches.keys();
        const own = names.filter((n) => n.startsWith(CACHE_PREFIX));
        await Promise.all(own.map((n) => caches.delete(n)));
      }
    } catch {}

    // 3. Unregister ONLY this app's Service Worker so fresh files & SW install cleanly
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration('./');
        if (reg && reg.scope === appScopeUrl) {
          await reg.unregister();
        } else {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(
            regs.filter((r) => r.scope === appScopeUrl).map((r) => r.unregister())
          );
        }
      }
    } catch {}

    // 4. Verify & restore snapshot to guarantee zero save damage
    try {
      Object.keys(saveSnapshot).forEach((k) => {
        if (localStorage.getItem(k) !== saveSnapshot[k]) {
          localStorage.setItem(k, saveSnapshot[k]);
        }
      });
    } catch {}

    if (M.app) {
      M.app.isIntentionalReload = true;
    }

    // Reload clean URL with cache-bust parameter stripped on next boot
    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('reinstalled', String(Date.now()));
      window.location.replace(nextUrl.toString());
    } catch {
      window.location.reload();
    }
  }

  async function requestPersistentStorage() {
    try {
      if (navigator.storage && typeof navigator.storage.persist === 'function') {
        const already = await navigator.storage.persisted();
        if (!already) await navigator.storage.persist();
      }
    } catch {}
  }

  M.storage = {
    LS_PREFIX,
    CACHE_PREFIX,
    KEYS,
    lsGet,
    lsSet,
    lsRemove,
    lsGetJSON,
    clearAppCacheIsolated,
    reinstallAppPreserveSaves,
    requestPersistentStorage,
  };

  M.utils = {
    esc,
    shuffleArray,
    arraysEqualAsSets,
    countLocationWords,
    formatTime,
  };
})(window);
