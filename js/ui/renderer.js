/* ==========================================================================
   Shell-Preserving Renderer, Circular SVG Privacy Seal &
   Interactive 60fps Bottom Swipe-Up Map Drawer Gesture Controller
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
      '<div id="map-drawer-root"></div>' +
      '<div id="modal-root"></div>' +
      '<div id="offline-root"></div>';
    shellMounted = true;
  }

  // Clean Mobile Game Header:
  // Left = Bespoke Edition Crest Logo + Wordmark (acts as Smart Home/Back)
  // Right = Single Menu/Settings button
  function renderHeaderHTML() {
    const app = M.app;
    const DATA = root.MEDIUM_DATA;
    const lang = app.lang;
    const { esc } = M.utils;
    const { ico, brandLogo } = M.icons;
    const gs = app.gameState;
    const activeVer = gs ? gs.version : M.state.getActiveVersionKey();

    const trObj =
      DATA.EXPANSION_TRANSLATIONS &&
      DATA.EXPANSION_TRANSLATIONS[activeVer] &&
      DATA.EXPANSION_TRANSLATIONS[activeVer][lang];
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

    const showSub = Boolean(gs || app.setup.step !== 'version');
    const logoTitle = lang === 'ru' ? 'На главную' : 'Home';

    return (
      '<div class="header-inner">' +
      '<button type="button" class="brand-btn" data-act="logo-home" title="' + esc(logoTitle) + '">' +
      '<span class="brand-mark">' + brandLogo(activeVer) + '</span>' +
      '<span class="brand-copy">' +
      '<span class="brand-title">' + esc(lang === 'ru' ? 'Медиум' : 'Medium') + '</span>' +
      (showSub ? '<span class="brand-sub">' + esc(editionShort) + '</span>' : '') +
      '</span>' +
      '</button>' +

      '<div class="header-right">' +
      '<button type="button" class="menu-btn" data-act="open-settings" aria-label="' + esc(lang === 'ru' ? 'Меню и настройки' : 'Menu & Settings') + '">' +
      ico('menu', 'sm') +
      '</button>' +
      '</div>' +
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

  function isSwipeMapAvailable() {
    const gs = M.app.gameState;
    return Boolean(
      gs &&
        gs.phase === 'vision' &&
        (gs.visionStep === 'medium_select' || gs.visionStep === 'ghost_add')
    );
  }

  function renderMapDrawerHTML() {
    if (!isSwipeMapAvailable()) return '';
    const gs = M.app.gameState;
    const lang = M.app.lang;
    const terms = M.state.getBoxTerms(gs.version);
    const { esc } = M.utils;
    const { ico, artifactBadge } = M.icons;
    const targetId = gs.currentHideout ? gs.currentHideout.roomId : null;
    const openCls = M.app.mapDrawerOpen ? ' open' : '';

    const tiles = gs.rooms
      .map((room) => {
        const isTarget = targetId === room.id;
        const artObj = M.state.getArtifactObj(gs, room.artifactId);
        const cls = isTarget
          ? ' target-highlight'
          : room.status === 'sealed'
          ? ' sealed'
          : room.status === 'lost'
          ? ' lost'
          : gs.foggedRoomId === room.id && room.status === 'active'
          ? ' fogged'
          : '';
        const statusMark = isTarget
          ? '<span class="room-tile-status text-accent">' + ico('star', 'xs') + '</span>'
          : room.status === 'sealed'
          ? '<span class="room-tile-status text-emerald">' + ico('shield', 'xs') + '</span>'
          : room.status === 'lost'
          ? '<span class="room-tile-status text-red">' + ico('skull', 'xs') + '</span>'
          : '';
        return (
          '<div class="room-tile' + cls + '">' +
          '<div class="room-tile-top">' +
          '<span class="room-tile-name">' + esc(M.state.getRoomName(room, gs.difficulty)) + '</span>' +
          (room.code ? '<span class="room-tile-code tabular-nums">' + esc(room.code) + '</span>' : '') +
          '</div>' +
          '<div class="room-tile-bottom">' +
          '<span class="room-tile-art">' +
          artifactBadge(room.artifactId, artObj && artObj.symbol) +
          '<span class="room-tile-art-name">' + esc(M.state.getArtifactName(room.artifactId, gs)) + '</span>' +
          '</span>' +
          statusMark +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<div class="map-drawer-layer' + openCls + '" id="map-drawer-layer" aria-hidden="' + (M.app.mapDrawerOpen ? 'false' : 'true') + '">' +
      '<div class="map-drawer-backdrop" id="map-drawer-backdrop" data-act="close-map-drawer"></div>' +
      '<div class="map-drawer-panel" id="map-drawer-panel" role="dialog" aria-label="' + esc(terms.showPlan) + '">' +
      '<div class="map-drawer-grip-zone" id="map-drawer-grip">' +
      '<span class="map-drawer-grip" aria-hidden="true"></span>' +
      '<div class="map-drawer-head-row">' +
      '<span class="map-drawer-title">' + ico('map', 'sm') + ' ' + esc(terms.showPlan) + '</span>' +
      '<button type="button" class="sheet-close-btn" data-act="close-map-drawer" aria-label="' + esc(lang === 'ru' ? 'Закрыть карту' : 'Close Map') + '">' + ico('chevronDown', 'sm') + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="map-drawer-body">' +
      '<div class="map-drawer-grid">' + tiles + '</div>' +
      '<div class="map-drawer-foot-hint">' +
      esc(lang === 'ru' ? 'Потяните вниз, чтобы скрыть карту' : 'Swipe down to hide map') +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function setMapDrawerState(isOpen) {
    M.app.mapDrawerOpen = Boolean(isOpen);
    const layer = document.getElementById('map-drawer-layer');
    const panel = document.getElementById('map-drawer-panel');
    const backdrop = document.getElementById('map-drawer-backdrop');
    if (panel) panel.style.transform = '';
    if (backdrop) backdrop.style.opacity = '';
    if (layer) {
      layer.classList.remove('dragging');
      layer.classList.toggle('open', M.app.mapDrawerOpen);
      layer.setAttribute('aria-hidden', M.app.mapDrawerOpen ? 'false' : 'true');
    }
  }

  function bindSwipeMapGestures() {
    const handle = document.getElementById('swipe-map-handle');
    const layer = document.getElementById('map-drawer-layer');
    const panel = document.getElementById('map-drawer-panel');
    const backdrop = document.getElementById('map-drawer-backdrop');
    const grip = document.getElementById('map-drawer-grip');
    if (!layer || !panel) return;

    // 1. Swipe UP from bottom handle bar -> pull drawer smoothly upward
    if (handle) {
      let dragging = false;
      let startY = 0;
      let lastDelta = 0;
      let moved = false;

      const onDown = (e) => {
        if (e.type === 'pointerdown' && e.button !== 0 && e.pointerType === 'mouse') return;
        dragging = true;
        moved = false;
        startY = e.clientY;
        lastDelta = 0;
        try {
          handle.setPointerCapture(e.pointerId);
        } catch {}
      };

      const onMove = (e) => {
        if (!dragging) return;
        const dy = e.clientY - startY; // negative when swiping upward
        if (dy < -8) {
          moved = true;
          const h = panel.offsetHeight || window.innerHeight * 0.82;
          const clamped = Math.max(-h, Math.min(0, dy));
          const progress = Math.min(1, Math.abs(clamped) / h);
          lastDelta = dy;
          layer.classList.add('dragging');
          panel.style.transform = 'translateY(' + Math.max(0, h + clamped).toFixed(1) + 'px)';
          if (backdrop) backdrop.style.opacity = progress.toFixed(3);
        }
      };

      const onUp = (e) => {
        if (!dragging) return;
        dragging = false;
        try {
          handle.releasePointerCapture(e.pointerId);
        } catch {}
        if (!moved) return; // let regular click toggle it
        e.preventDefault();
        handle.dataset.suppressClick = '1';
        setTimeout(() => {
          if (handle) delete handle.dataset.suppressClick;
        }, 120);
        const h = panel.offsetHeight || window.innerHeight * 0.82;
        const shouldOpen = Math.abs(lastDelta) > Math.min(90, h * 0.16);
        if (shouldOpen) M.sound.playClick();
        setMapDrawerState(shouldOpen);
      };

      handle.addEventListener('pointerdown', onDown);
      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onUp);
      handle.addEventListener('pointercancel', onUp);
    }

    // 2. Swipe DOWN on open drawer grip/panel -> dismiss smoothly back to bottom
    const dragTarget = grip || panel;
    if (dragTarget) {
      let dragging = false;
      let startY = 0;
      let lastDelta = 0;
      let moved = false;

      const onDown = (e) => {
        if (!M.app.mapDrawerOpen) return;
        if (e.target && e.target.closest('button')) return;
        if (e.type === 'pointerdown' && e.button !== 0 && e.pointerType === 'mouse') return;
        dragging = true;
        moved = false;
        startY = e.clientY;
        lastDelta = 0;
        try {
          dragTarget.setPointerCapture(e.pointerId);
        } catch {}
      };

      const onMove = (e) => {
        if (!dragging) return;
        const dy = e.clientY - startY; // positive when swiping down
        if (dy > 6) {
          moved = true;
          const h = panel.offsetHeight || window.innerHeight * 0.82;
          const clamped = Math.max(0, Math.min(h, dy));
          const progress = Math.max(0, 1 - clamped / h);
          lastDelta = clamped;
          layer.classList.add('dragging');
          panel.style.transform = 'translateY(' + clamped.toFixed(1) + 'px)';
          if (backdrop) backdrop.style.opacity = progress.toFixed(3);
        }
      };

      const onUp = (e) => {
        if (!dragging) return;
        dragging = false;
        try {
          dragTarget.releasePointerCapture(e.pointerId);
        } catch {}
        if (!moved) return;
        const h = panel.offsetHeight || window.innerHeight * 0.82;
        const shouldClose = lastDelta > Math.min(110, h * 0.2);
        if (shouldClose) M.sound.playClick();
        setMapDrawerState(!shouldClose);
      };

      dragTarget.addEventListener('pointerdown', onDown);
      dragTarget.addEventListener('pointermove', onMove);
      dragTarget.addEventListener('pointerup', onUp);
      dragTarget.addEventListener('pointercancel', onUp);
    }
  }

  function bindSheetSwipeDismiss() {
    const handleZone = document.getElementById('sheet-drag-handle');
    const panel = handleZone && handleZone.closest('.sheet-panel');
    if (!handleZone || !panel) return;
    let dragging = false;
    let startY = 0;
    let lastDy = 0;

    handleZone.addEventListener('pointerdown', (e) => {
      if (e.type === 'pointerdown' && e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      startY = e.clientY;
      lastDy = 0;
      panel.style.transition = 'none';
      try {
        handleZone.setPointerCapture(e.pointerId);
      } catch {}
    });

    handleZone.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = Math.max(0, e.clientY - startY);
      lastDy = dy;
      panel.style.transform = 'translateY(' + dy.toFixed(1) + 'px)';
    });

    const finish = (e) => {
      if (!dragging) return;
      dragging = false;
      try {
        handleZone.releasePointerCapture(e.pointerId);
      } catch {}
      panel.style.transition = 'transform 0.2s ease';
      if (lastDy > 90) {
        M.sound.playClick();
        M.app.modal = null;
        M.ui.render();
      } else {
        panel.style.transform = '';
      }
    };

    handleZone.addEventListener('pointerup', finish);
    handleZone.addEventListener('pointercancel', finish);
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
      esc(M.app.lang === 'ru' ? 'Оффлайн' : 'Offline') +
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
    const DURATION = 500;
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

    const prevScrollEl = document.getElementById('sheet-scroll-body');
    const prevScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;

    const activeEl = document.activeElement;
    const preserveSearch = activeEl && activeEl.id === 'dict-search-input';
    const selStart = preserveSearch ? activeEl.selectionStart : null;

    const nextScreenKey = computeScreenKey();
    const screenChanged = nextScreenKey !== lastScreenKey;
    if (screenChanged) {
      M.app.mapDrawerOpen = false;
    }
    lastScreenKey = nextScreenKey;

    renderHeaderOnly();

    const mainEl = document.getElementById('app-main');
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

    const mapDrawerRoot = document.getElementById('map-drawer-root');
    if (mapDrawerRoot) {
      mapDrawerRoot.innerHTML = renderMapDrawerHTML();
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
    bindSwipeMapGestures();
    bindSheetSwipeDismiss();
  }

  M.ui.render = render;
  M.ui.renderHeaderOnly = renderHeaderOnly;
  M.ui.setMapDrawerState = setMapDrawerState;
})(window);
