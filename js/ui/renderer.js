/* ==========================================================================
   Shell-Preserving Renderer & Circular SVG Privacy Seal Hold Controller
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  M.ui = M.ui || {};

  let shellMounted = false;
  let lastScreenKey = '';
  let holdRaf = null;
  let holdStart = 0;
  let holdDone = false;

  function ensureShell() {
    if (shellMounted && document.getElementById('app-main')) return;
    const rootEl = document.getElementById('app');
    if (!rootEl) return;
    rootEl.innerHTML =
      '<header class="app-header" id="app-header"></header>' +
      '<main class="app-main" id="app-main"></main>' +
      '<div id="modal-root"></div>' +
      '<div id="offline-root"></div>';
    shellMounted = true;
  }

  // Ultra-clean Header:
  // Left = Clickable Logo/Brand (acts as Home/Exit!)
  // Right = ONLY the single Menu/Settings button (no Rules, Music, Home, Lang, History clutter)
  function renderHeaderHTML() {
    const app = M.app;
    const DATA = root.MEDIUM_DATA;
    const lang = app.lang;
    const { esc } = M.utils;
    const { ico } = M.icons;
    const gs = app.gameState;
    const activeVer = gs ? gs.version : M.state.getActiveVersionKey();
    const ed = M.state.getActiveEdition(activeVer);

    const trObj = DATA.EXPANSION_TRANSLATIONS && DATA.EXPANSION_TRANSLATIONS[activeVer] && DATA.EXPANSION_TRANSLATIONS[activeVer][lang];
    const editionShort =
      typeof trObj === 'string'
        ? trObj
        : trObj && typeof trObj.title === 'string'
        ? trObj.title
        : activeVer === 'secrets'
        ? lang === 'ru'
          ? 'Секреты Советов'
          : 'Secrets of the Soviets'
        : lang === 'ru'
        ? 'Покинутый особняк'
        : 'Abandoned Mansion';

    const showSub = Boolean(gs || app.setup.step === 'parameters');
    const logoTitle = lang === 'ru' ? 'На главную' : 'Home';

    return (
      '<div class="header-inner">' +
      '<button type="button" class="brand-btn" data-act="logo-home" title="' + esc(logoTitle) + '">' +
      '<span class="brand-mark">' + ico(ed ? ed.icon : 'ghost', 'sm') + '</span>' +
      '<span class="brand-copy">' +
      '<span class="brand-title">' + esc(lang === 'ru' ? 'Медиум' : 'Medium') + '</span>' +
      (showSub ? '<span class="brand-sub">' + esc(editionShort) + '</span>' : '') +
      '</span>' +
      '</button>' +

      '<button type="button" class="menu-btn" data-act="open-settings" aria-label="' + esc(lang === 'ru' ? 'Меню и настройки' : 'Menu & Settings') + '">' +
      ico('menu', 'sm') +
      (app.swUpdateAvailable ? '<span class="menu-update-dot" aria-hidden="true"></span>' : '') +
      '</button>' +
      '</div>'
    );
  }

  function renderHeaderOnly() {
    ensureShell();
    const headerEl = document.getElementById('app-header');
    if (headerEl) headerEl.innerHTML = renderHeaderHTML();
  }

  function computeScreenKey() {
    const app = M.app;
    const gs = app.gameState;
    if (!gs) return 'setup:' + app.setup.step + ':' + app.setup.version;
    if (gs.phase === 'vision') return 'vision:' + gs.visionStep + ':' + gs.currentRound;
    if (gs.phase === 'hunt') {
      const rev = gs.huntProgress && gs.huntProgress.resultRevealed ? 'rev' : 'act';
      return 'hunt:' + rev + ':' + gs.currentRound;
    }
    if (gs.phase === 'respite') {
      const spy = gs.pendingSpyTelegramChoice ? (app.spyRespiteUnlocked ? 'spy-open' : 'spy-lock') : 'sum';
      return 'respite:' + spy + ':' + gs.currentRound;
    }
    return gs.phase + ':' + gs.currentRound;
  }

  function renderMainHTML() {
    const gs = M.app.gameState;
    if (!gs) return M.ui.renderSetupScreen();
    if (gs.phase === 'setup') return M.ui.renderBoardScreen();
    if (gs.phase === 'vision') return M.ui.renderVisionScreen();
    if (gs.phase === 'hunt') return M.ui.renderHuntScreen();
    if (gs.phase === 'respite') return M.ui.renderRespiteScreen();
    if (gs.phase === 'gameover') return M.ui.renderGameOverScreen();
    return M.ui.renderSetupScreen();
  }

  function renderOfflineBannerHTML() {
    if (M.app.isOnline) return '';
    const { esc } = M.utils;
    const { ico } = M.icons;
    return (
      '<div class="offline-banner" role="status">' +
      ico('wifiOff', 'xs') + ' ' +
      esc(M.app.lang === 'ru' ? 'Оффлайн-режим' : 'Offline Mode') +
      '</div>'
    );
  }

  function stopPrivacyHold() {
    if (holdRaf) {
      cancelAnimationFrame(holdRaf);
      holdRaf = null;
    }
    const btn = document.getElementById('privacy-hold-btn');
    const prog = document.getElementById('privacy-ring-prog');
    if (btn) {
      btn.classList.remove('holding');
      const circ = Number(btn.getAttribute('data-circumference') || 402);
      if (prog && !holdDone) prog.setAttribute('stroke-dashoffset', String(circ));
    }
  }

  function bindPrivacyHold() {
    stopPrivacyHold();
    const btn = document.getElementById('privacy-hold-btn');
    if (!btn) return;
    const prog = document.getElementById('privacy-ring-prog');
    const action = btn.getAttribute('data-hold-act');
    const circ = Number(btn.getAttribute('data-circumference') || 402);
    const DURATION = 520;
    holdDone = false;

    const tick = () => {
      const elapsed = performance.now() - holdStart;
      const ratio = Math.min(1, elapsed / DURATION);
      if (prog) {
        prog.setAttribute('stroke-dashoffset', (circ * (1 - ratio)).toFixed(2));
      }
      if (ratio >= 1) {
        holdDone = true;
        stopPrivacyHold();
        M.sound.playUnlock();
        if (M.actions && typeof M.actions.handleHoldUnlock === 'function') {
          M.actions.handleHoldUnlock(action);
        }
        return;
      }
      holdRaf = requestAnimationFrame(tick);
    };

    const startHold = (e) => {
      if (e.type === 'pointerdown' && e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      if (holdRaf) cancelAnimationFrame(holdRaf);
      holdDone = false;
      holdStart = performance.now();
      btn.classList.add('holding');
      if (typeof M.haptics.light === 'function') M.haptics.light();
      else if (typeof M.haptics.tap === 'function') M.haptics.tap();
      holdRaf = requestAnimationFrame(tick);
    };

    const cancelHold = () => {
      if (!holdDone) stopPrivacyHold();
    };

    btn.addEventListener('pointerdown', startHold);
    btn.addEventListener('pointerup', cancelHold);
    btn.addEventListener('pointerleave', cancelHold);
    btn.addEventListener('pointercancel', cancelHold);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        M.sound.playUnlock();
        if (M.actions && typeof M.actions.handleHoldUnlock === 'function') {
          M.actions.handleHoldUnlock(action);
        }
      }
    });
  }

  function render() {
    ensureShell();
    M.state.applyDocumentPrefs();

    // Preserve scroll position inside an already-open modal body
    const prevScrollEl = document.getElementById('sheet-scroll-body');
    const prevScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;

    // Preserve dictionary search focus/cursor if open
    const activeEl = document.activeElement;
    const preserveSearch = activeEl && activeEl.id === 'dict-search-input';
    const selStart = preserveSearch ? activeEl.selectionStart : null;

    renderHeaderOnly();

    const mainEl = document.getElementById('app-main');
    const nextScreenKey = computeScreenKey();
    const screenChanged = nextScreenKey !== lastScreenKey;
    lastScreenKey = nextScreenKey;

    if (mainEl) {
      mainEl.innerHTML = renderMainHTML();
      if (screenChanged) {
        mainEl.classList.remove('anim-screen-enter');
        void mainEl.offsetWidth;
        mainEl.classList.add('anim-screen-enter');
      } else {
        mainEl.classList.remove('anim-screen-enter');
      }
    }

    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) {
      modalRoot.innerHTML = M.ui.renderActiveModal();
    }

    const offlineRoot = document.getElementById('offline-root');
    if (offlineRoot) {
      offlineRoot.innerHTML = renderOfflineBannerHTML();
    }

    if (prevScrollTop > 0) {
      const nextScrollEl = document.getElementById('sheet-scroll-body');
      if (nextScrollEl) nextScrollEl.scrollTop = prevScrollTop;
    }

    if (preserveSearch) {
      const inputEl = document.getElementById('dict-search-input');
      if (inputEl) {
        inputEl.focus();
        if (typeof selStart === 'number') {
          try {
            inputEl.setSelectionRange(selStart, selStart);
          } catch {}
        }
      }
    }

    bindPrivacyHold();
  }

  M.ui.render = render;
  M.ui.renderHeaderOnly = renderHeaderOnly;
})(window);
