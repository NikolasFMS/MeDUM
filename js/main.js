/* ==========================================================================
   Main Bootstrap & Delegated Interaction Controller
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});

  function handleHoldUnlock(action) {
    const gs = M.app.gameState;
    if (!gs) return;
    if (action === 'unlock-medium' && gs.phase === 'vision' && gs.visionStep === 'medium_privacy') {
      gs.visionStep = 'medium_select';
      M.state.persistGameState();
      M.ui.render();
    } else if (action === 'unlock-ghost' && gs.phase === 'vision' && gs.visionStep === 'ghost_privacy') {
      gs.visionStep = 'ghost_add';
      M.state.persistGameState();
      M.ui.render();
    } else if (action === 'unlock-spy-respite' && gs.phase === 'respite' && gs.pendingSpyTelegramChoice) {
      M.app.spyRespiteUnlocked = true;
      if (!M.app.spyPickedTelegramId && gs.spyTelegramHand && gs.spyTelegramHand[0]) {
        M.app.spyPickedTelegramId = gs.spyTelegramHand[0].id;
      }
      M.ui.render();
    }
  }

  function openPacksModal() {
    const cfg = M.state.getActivePackConfig();
    M.app.packsDraft = Object.assign(JSON.parse(JSON.stringify(cfg)), {
      tab: 'packs',
      wordFilter: 'all',
      wordSearch: '',
    });
    M.app.modal = 'packs';
    M.ui.render();
  }

  function exitToHome() {
    M.app.gameState = null;
    M.app.modal = null;
    M.app.visionWarning = null;
    M.app.setup.step = 'version';
    M.state.persistGameState();
    M.state.persistPrefs();
    M.wakeLockMgr.sync();
    M.ui.render();
  }

  function handleAction(act, el) {
    const app = M.app;
    const gs = app.gameState;
    const DATA = root.MEDIUM_DATA;
    const id = el.getAttribute('data-id');
    const val = el.getAttribute('data-val');

    switch (act) {
      /* ---------- Header Logo = Smart Home/Back ---------- */
      case 'logo-home': {
        M.sound.playClick();
        if (gs && gs.phase !== 'gameover') {
          app.modal = 'homeConfirm';
          M.ui.render();
        } else if (gs && gs.phase === 'gameover') {
          exitToHome();
        } else if (app.setup.step !== 'version') {
          app.setup.step = 'version';
          M.state.persistPrefs();
          M.ui.render();
        }
        return;
      }

      case 'confirm-go-home':
      case 'go-home-direct':
        M.sound.playClick();
        exitToHome();
        return;

      /* ---------- Modals & Sheets ---------- */
      case 'open-settings':
        M.sound.playClick();
        app.modal = 'settings';
        M.ui.render();
        return;
      case 'open-rules':
        M.sound.playClick();
        app.rulesTab =
          (M.state.getActiveEdition() && M.state.getActiveEdition().rulesDefaultTab) || 'rules';
        app.modal = 'rules';
        M.ui.render();
        return;
      case 'open-history':
        M.sound.playClick();
        app.modal = 'history';
        M.ui.render();
        return;
      case 'open-modifiers':
        M.sound.playClick();
        app.modal = 'modifiers';
        M.ui.render();
        return;
      case 'open-packs':
        M.sound.playClick();
        openPacksModal();
        return;
      case 'open-actions':
        M.sound.playClick();
        app.modal = 'actions';
        M.ui.render();
        return;
      case 'open-plan':
        M.sound.playClick();
        app.modal = 'plan';
        M.ui.render();
        return;
      case 'toggle-map-drawer':
        if (el && el.dataset && el.dataset.suppressClick === '1') return;
        M.sound.playClick();
        if (typeof M.ui.setMapDrawerState === 'function') {
          M.ui.setMapDrawerState(!app.mapDrawerOpen);
        }
        return;
      case 'close-map-drawer':
        M.sound.playClick();
        if (typeof M.ui.setMapDrawerState === 'function') {
          M.ui.setMapDrawerState(false);
        }
        return;
      case 'open-upcoming':
        M.sound.playClick();
        app.modal = 'upcoming';
        M.ui.render();
        return;
      case 'open-effects':
        M.sound.playClick();
        app.modal = 'effects';
        M.ui.render();
        return;
      case 'open-timer':
        M.sound.playClick();
        app.modal = 'timer';
        M.ui.render();
        return;
      case 'inspect-room':
        M.sound.playClick();
        app.inspectRoomId = id;
        app.modal = 'roomInfo';
        M.ui.render();
        return;
      case 'open-hunt-confirm':
        M.sound.playClick();
        app.modal = 'huntConfirm';
        M.ui.render();
        return;
      case 'open-violation-confirm':
        M.sound.playClick();
        app.modal = 'violationConfirm';
        M.ui.render();
        return;
      case 'open-reinstall-confirm':
        M.sound.playClick();
        app.modal = 'reinstallConfirm';
        M.ui.render();
        return;
      case 'open-clear-cache':
        M.sound.playClick();
        app.modal = 'clearCacheConfirm';
        M.ui.render();
        return;
      case 'close-modal':
        M.sound.playClick();
        app.modal = null;
        M.ui.render();
        return;

      /* ---------- Settings & Preferences ---------- */
      case 'toggle-lang':
        M.sound.playClick();
        app.lang = app.lang === 'ru' ? 'en' : 'ru';
        M.state.persistPrefs();
        M.ui.render();
        return;
      case 'set-theme':
        M.sound.playClick();
        app.themeMode = val === 'light' ? 'light' : 'dark';
        M.state.persistPrefs();
        M.ui.render();
        return;
      case 'set-style':
        M.sound.playClick();
        app.uiStyle = val;
        M.state.persistPrefs();
        M.ui.render();
        return;
      case 'set-font':
        M.sound.playClick();
        app.fontFamily = val;
        M.state.persistPrefs();
        M.ui.render();
        return;
      case 'set-font-size':
        M.sound.playClick();
        app.fontSize = val;
        M.state.persistPrefs();
        M.ui.render();
        return;
      case 'toggle-music':
        if (typeof M.sound.toggleMusic === 'function') M.sound.toggleMusic();
        else M.sound.toggleAmbient();
        M.ui.render();
        return;
      case 'toggle-sfx':
        if (typeof M.sound.toggleSfx === 'function') M.sound.toggleSfx();
        else M.sound.toggleMute();
        M.ui.render();
        return;
      case 'toggle-haptics':
        M.haptics.toggle();
        M.ui.render();
        return;
      case 'toggle-wakelock':
        M.sound.playClick();
        app.keepAwake = !app.keepAwake;
        M.state.persistPrefs();
        M.wakeLockMgr.sync();
        M.ui.render();
        return;
      case 'apply-sw-update':
        M.sound.playClick();
        M.pwa.applyAppUpdate();
        return;
      case 'install-pwa':
        M.sound.playClick();
        if (app.deferredInstallPrompt) {
          app.deferredInstallPrompt.prompt();
          app.deferredInstallPrompt.userChoice.finally(() => {
            app.deferredInstallPrompt = null;
            M.ui.render();
          });
        } else {
          app.modal = 'iosInstall';
          M.ui.render();
        }
        return;
      case 'confirm-reinstall-app':
        M.sound.playClick();
        app.isIntentionalReload = true;
        M.storage.reinstallAppPreserveSaves();
        return;
      case 'confirm-clear-cache':
        M.sound.playClick();
        app.isIntentionalReload = true;
        M.storage.clearAppCacheIsolated().finally(() => {
          window.location.reload();
        });
        return;

      /* ---------- 3-Step Setup Wizard Flow ---------- */
      case 'select-version':
        if (M.registry.hasEdition(id)) {
          M.sound.playSelect();
          app.setup.version = id;
          app.setup.step = 'mode';
          M.state.persistPrefs();
          M.ui.render();
        }
        return;
      case 'setup-next-step':
        M.sound.playClick();
        if (app.setup.step === 'version') app.setup.step = 'mode';
        else if (app.setup.step === 'mode') app.setup.step = 'rules';
        M.state.persistPrefs();
        M.ui.render();
        return;
      case 'setup-prev-step':
        M.sound.playClick();
        if (app.setup.step === 'rules') app.setup.step = 'mode';
        else app.setup.step = 'version';
        M.state.persistPrefs();
        M.ui.render();
        return;
      case 'back-to-versions':
        M.sound.playClick();
        app.setup.step = 'version';
        M.state.persistPrefs();
        M.ui.render();
        return;
      case 'toggle-upcoming':
        M.sound.playClick();
        app.setup.showUpcoming = !app.setup.showUpcoming;
        M.ui.render();
        return;
      case 'set-mode': {
        M.sound.playSelect();
        const s = M.state.getActiveSetup();
        s.mode = val === 'duo' ? 'duo' : 'standard';
        M.state.persistPrefs();
        M.ui.render();
        return;
      }
      case 'set-duo-target': {
        M.sound.playSelect();
        const s = M.state.getActiveSetup();
        s.duoTarget = Number(val) === 6 ? 6 : Number(val) === 7 ? 7 : 5;
        M.state.persistPrefs();
        M.ui.render();
        return;
      }
      case 'set-diff': {
        M.sound.playSelect();
        const s = M.state.getActiveSetup();
        if (val === 'mixed') {
          s.modifiers.mixedDifficulty = true;
        } else {
          s.modifiers.mixedDifficulty = false;
          s.difficulty = val === 'gold' ? 'gold' : 'silver';
        }
        M.state.persistPrefs();
        M.ui.render();
        return;
      }
      case 'toggle-modifier': {
        M.sound.playSelect();
        const s = M.state.getActiveSetup();
        s.modifiers[id] = !s.modifiers[id];
        M.state.persistPrefs();
        M.ui.render();
        return;
      }
      case 'apply-rule-preset': {
        const preset = (DATA.RULE_PRESETS || []).find((p) => p.id === id);
        if (!preset) return;
        M.sound.playSelect();
        const s = M.state.getActiveSetup();
        s.modifiers = Object.assign({}, DATA.DEFAULT_MODIFIERS, preset.modifiers);
        M.state.persistPrefs();
        M.ui.render();
        return;
      }
      case 'start-game':
      case 'play-again':
        M.engine.startNewGame();
        return;

      /* ---------- Packs Sheet Draft ---------- */
      case 'packs-tab':
        if (app.packsDraft) {
          M.sound.playClick();
          app.packsDraft.tab = val;
          M.ui.render();
        }
        return;
      case 'packs-word-filter':
        if (app.packsDraft) {
          M.sound.playClick();
          app.packsDraft.wordFilter = val;
          M.ui.render();
        }
        return;
      case 'draft-toggle-pack':
        if (app.packsDraft) {
          M.sound.playSelect();
          const list = app.packsDraft.selectedPackIds;
          const idx = list.indexOf(id);
          if (idx === -1) list.push(id);
          else if (list.length > 1) {
            list.splice(idx, 1);
            app.packsDraft.guaranteedPackIds = (app.packsDraft.guaranteedPackIds || []).filter((x) => x !== id);
          }
          M.ui.render();
        }
        return;
      case 'draft-toggle-pin':
        if (app.packsDraft) {
          M.sound.playSelect();
          const pins = app.packsDraft.guaranteedPackIds || [];
          const idx = pins.indexOf(id);
          if (idx === -1) pins.push(id);
          else pins.splice(idx, 1);
          app.packsDraft.guaranteedPackIds = pins;
          M.ui.render();
        }
        return;
      case 'draft-toggle-word-pack':
        if (app.packsDraft) {
          M.sound.playSelect();
          const list = app.packsDraft.selectedWordPackIds;
          const idx = list.indexOf(id);
          if (idx === -1) list.push(id);
          else if (list.length > 1) list.splice(idx, 1);
          M.ui.render();
        }
        return;
      case 'draft-toggle-room':
        if (app.packsDraft) {
          M.sound.playSelect();
          const list = app.packsDraft.disabledRoomIds;
          const idx = list.indexOf(id);
          if (idx === -1) list.push(id);
          else list.splice(idx, 1);
          M.ui.render();
        }
        return;
      case 'draft-toggle-artifact':
        if (app.packsDraft) {
          M.sound.playSelect();
          const list = app.packsDraft.disabledArtifactIds;
          const idx = list.indexOf(id);
          if (idx === -1) list.push(id);
          else list.splice(idx, 1);
          M.ui.render();
        }
        return;
      case 'apply-scenario': {
        const sc = (DATA.GAME_SCENARIOS || []).find((x) => x.id === id);
        if (!sc || !app.packsDraft) return;
        M.sound.playSelect();
        const s = M.state.getActiveSetup();
        s.difficulty = sc.difficulty;
        s.modifiers = Object.assign({}, DATA.DEFAULT_MODIFIERS, sc.modifiers);
        app.packsDraft.selectedPackIds = sc.packConfig.selectedPackIds.slice();
        app.packsDraft.selectedWordPackIds = sc.packConfig.selectedWordPackIds.slice();
        app.packsDraft.guaranteedPackIds = (sc.packConfig.guaranteedPackIds || []).slice();
        app.packsDraft.disabledRoomIds = [];
        app.packsDraft.disabledArtifactIds = [];
        M.state.persistPrefs();
        M.ui.render();
        return;
      }
      case 'packs-reset': {
        M.sound.playClick();
        const def = M.state.migratePackConfig(null, M.state.getDefaultPackForBox(M.state.getActiveVersionKey()));
        app.packsDraft = Object.assign(def, {
          tab: app.packsDraft ? app.packsDraft.tab : 'packs',
          wordFilter: 'all',
          wordSearch: '',
        });
        M.ui.render();
        return;
      }
      case 'packs-save':
        if (app.packsDraft) {
          M.sound.playSelect();
          const clean = M.state.migratePackConfig(app.packsDraft);
          M.state.setActivePackConfig(clean);
          app.packsDraft = null;
          app.modal = null;
          M.state.persistPrefs();
          M.ui.render();
        }
        return;

      /* ---------- Rules Tabs ---------- */
      case 'rules-tab':
        M.sound.playClick();
        app.rulesTab = val;
        M.ui.render();
        return;

      /* ---------- Board & Vision Gameplay ---------- */
      case 'start-vision':
        M.engine.advanceToVision();
        return;
      case 'replenish-hands':
        M.engine.replenishHands();
        return;
      case 'lock-privacy':
        if (gs && M.state.lockVisionStateForPrivacy(gs)) {
          M.sound.playClick();
          M.state.persistGameState();
          M.ui.render();
        }
        return;
      case 'toggle-medium-clue': {
        if (!gs || gs.visionStep !== 'medium_select') return;
        const card = gs.mediumHand.find((c) => c.id === id);
        if (!card) return;
        M.sound.playSelect();
        const idx = gs.chosenClues.findIndex((c) => c.id === id);
        if (idx !== -1) {
          gs.chosenClues.splice(idx, 1);
        } else {
          if (gs.activeDeckCache && gs.activeDeckCache.length > 0) {
            gs.chosenClues = [card];
          } else {
            gs.chosenClues.push(card);
          }
        }
        app.visionWarning = null;
        M.state.persistGameState();
        M.ui.render();
        return;
      }
      case 'medium-next': {
        if (!gs || gs.visionStep !== 'medium_select') return;
        const ev = M.telegrams.evaluateMediumClueRules(gs, gs.chosenClues, app.lang);
        if (!ev.ok) {
          app.visionWarning = ev.reason;
          M.sound.playLoss();
          M.ui.render();
          return;
        }
        if (gs.activeDeckCache) M.engine.skipDeckCache(true);
        M.sound.playClick();
        if (gs.mode === 'duo') {
          const draw = M.engine.drawClueCards(gs.deckClues, gs.discardClues || [], 1);
          gs.deckClues = draw.nextDeck;
          gs.discardClues = draw.nextDiscard;
          M.engine.completeVision(draw.drawn, false, null);
        } else {
          gs.visionStep = 'ghost_privacy';
          app.visionWarning = null;
          M.state.persistGameState();
          M.ui.render();
        }
        return;
      }
      case 'toggle-ghost-clue': {
        if (!gs || gs.visionStep !== 'ghost_add') return;
        const card = gs.ghostHand.find((c) => c.id === id);
        if (!card) return;
        M.sound.playSelect();
        const idx = gs.ghostChosenClues.findIndex((c) => c.id === id);
        if (idx !== -1) {
          gs.ghostChosenClues.splice(idx, 1);
        } else {
          const gEval = M.telegrams.evaluateGhostRules(gs, gs.ghostChosenClues, app.stolenClueId, app.lang);
          const maxPick = Math.max(gEval.maxGhostCount || gEval.requiredGhostCount || 1, gs.roundGhostSwapsLeft || 0);
          if (gs.ghostChosenClues.length >= maxPick && maxPick === 1) {
            gs.ghostChosenClues = [card];
          } else {
            gs.ghostChosenClues.push(card);
          }
        }
        app.visionWarning = null;
        M.state.persistGameState();
        M.ui.render();
        return;
      }
      case 'toggle-steal-clue':
        if (!gs || gs.visionStep !== 'ghost_add') return;
        M.sound.playSelect();
        app.stolenClueId = app.stolenClueId === id ? null : id;
        M.ui.render();
        return;
      case 'ghost-reveal': {
        if (!gs || gs.visionStep !== 'ghost_add') return;
        const gEval = M.telegrams.evaluateGhostRules(gs, gs.ghostChosenClues, app.stolenClueId, app.lang);
        if (!gEval.ok) {
          app.visionWarning = gEval.reason;
          M.sound.playLoss();
          M.ui.render();
          return;
        }
        if (gEval.autoFromDeck) {
          const draw = M.engine.drawClueCards(gs.deckClues, gs.discardClues || [], 1);
          gs.deckClues = draw.nextDeck;
          gs.discardClues = draw.nextDiscard;
          M.engine.completeVision(draw.drawn, false, app.stolenClueId);
        } else {
          M.engine.completeVision(gs.ghostChosenClues.slice(), gs.ghostIllusionActive, app.stolenClueId);
        }
        return;
      }

      /* ---------- Tactical Actions ---------- */
      case 'swap-medium-selected':
        M.engine.swapMediumSelected();
        return;
      case 'major-telegram-swap':
        M.engine.majorTelegramSwap();
        return;
      case 'activate-insight':
        M.engine.activateMediumInsight();
        return;
      case 'widen-channel':
        M.engine.widenMediumChannel();
        return;
      case 'activate-trance':
        M.engine.activateOccultTrance();
        return;
      case 'open-deck-cache':
        M.engine.openDeckCache();
        return;
      case 'pick-cache-card':
        M.sound.playSelect();
        app.selectedCacheCardId = id;
        M.ui.render();
        return;
      case 'confirm-deck-cache':
        M.engine.confirmDeckCacheSwap();
        return;
      case 'skip-deck-cache':
        M.engine.skipDeckCache(false);
        return;
      case 'swap-ghost-selected':
        M.engine.swapGhostSelected();
        return;
      case 'toggle-ghost-illusion':
        if (gs && gs.modifiers.ghostIllusionEnabled && !gs.ghostIllusionUsed) {
          M.sound.playSelect();
          gs.ghostIllusionActive = !gs.ghostIllusionActive;
          if (!gs.ghostIllusionActive && gs.ghostChosenClues.length > 1) {
            gs.ghostChosenClues = gs.ghostChosenClues.slice(0, 1);
          }
          M.state.persistGameState();
          M.ui.render();
        }
        return;
      case 'trigger-wall-collapse':
        M.engine.triggerWallCollapse();
        return;
      case 'dismiss-telegram':
        M.engine.resolveTelegramConflict(id);
        return;

      /* ---------- Hunt Phase ---------- */
      case 'select-hunt-room':
        if (gs && gs.huntProgress && !gs.huntProgress.resultRevealed) {
          M.sound.playSelect();
          gs.huntProgress.selectedRoomId = id;
          M.state.persistGameState();
          M.ui.render();
        }
        return;
      case 'select-hunt-decoy':
        if (gs && gs.huntProgress && !gs.huntProgress.resultRevealed) {
          M.sound.playSelect();
          gs.huntProgress.selectedDecoyClueId =
            gs.huntProgress.selectedDecoyClueId === id ? null : id;
          M.state.persistGameState();
          M.ui.render();
        }
        return;
      case 'toggle-timer':
        if (gs && gs.huntProgress && !gs.huntProgress.resultRevealed) {
          M.sound.playClick();
          const hp = gs.huntProgress;
          if (hp.timerRunning) {
            hp.timerSeconds = M.engine.computeHuntRemaining(hp);
            hp.timerRunning = false;
            hp.timerEndsAt = null;
          } else {
            if (hp.timerSeconds <= 0) hp.timerSeconds = hp.timerDuration || app.timerPreset;
            hp.timerRunning = true;
            hp.timerEndsAt = Date.now() + hp.timerSeconds * 1000;
          }
          M.state.persistGameState();
          M.ui.render();
        }
        return;
      case 'reset-timer':
        if (gs && gs.huntProgress && !gs.huntProgress.resultRevealed) {
          M.sound.playClick();
          const hp = gs.huntProgress;
          hp.timerSeconds = hp.timerDuration || app.timerPreset;
          hp.timerRunning = true;
          hp.timerEndsAt = Date.now() + hp.timerSeconds * 1000;
          M.state.persistGameState();
          M.ui.render();
        }
        return;
      case 'set-timer-preset': {
        const sec = Number(val);
        if (![60, 120, 180].includes(sec)) return;
        M.sound.playSelect();
        app.timerPreset = sec;
        if (gs && gs.huntProgress && !gs.huntProgress.resultRevealed) {
          const eff = M.engine.computeEffectiveHuntDuration(sec, gs.huntProgress);
          gs.huntProgress.timerDuration = eff;
          gs.huntProgress.timerSeconds = eff;
          gs.huntProgress.timerRunning = true;
          gs.huntProgress.timerEndsAt = Date.now() + eff * 1000;
          M.state.persistGameState();
        }
        app.modal = null;
        M.state.persistPrefs();
        M.ui.render();
        return;
      }
      case 'confirm-hunt':
        M.engine.confirmHuntGuess();
        return;
      case 'confirm-violation':
        M.engine.triggerTelegramViolation();
        return;
      case 'pick-tg06-unseal':
        M.sound.playSelect();
        app.tg06UnsealRoomId = id;
        M.ui.render();
        return;
      case 'resolve-hunt':
        M.engine.resolveHunt();
        return;

      /* ---------- Respite & Spy Telegram ---------- */
      case 'pick-spy-telegram':
        M.sound.playSelect();
        app.spyPickedTelegramId = id;
        M.ui.render();
        return;
      case 'toggle-spy-discard':
        M.sound.playSelect();
        app.spyDiscardSecond = !app.spyDiscardSecond;
        M.ui.render();
        return;
      case 'confirm-spy-telegram':
        M.engine.spyPlayTelegram();
        return;
      case 'complete-respite':
        M.engine.completeRespite();
        return;
    }
  }

  function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      // Backdrop click closes modal only if clicking directly on the overlay
      if (target.classList && target.classList.contains('sheet-overlay')) {
        M.sound.playClick();
        M.app.modal = null;
        M.ui.render();
        return;
      }

      const btn = target.closest('[data-act]');
      if (!btn || btn.disabled) return;
      const act = btn.getAttribute('data-act');
      if (act === 'close-modal-backdrop') return;
      handleAction(act, btn);
    });

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'dict-search-input' && M.app.packsDraft) {
        M.app.packsDraft.wordSearch = e.target.value;
        M.ui.render();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (M.app.mapDrawerOpen && typeof M.ui.setMapDrawerState === 'function') {
          M.ui.setMapDrawerState(false);
          return;
        }
        if (M.app.modal) {
          M.app.modal = null;
          M.ui.render();
          return;
        }
      }
      if (
        M.state.isGameActive() &&
        (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'r'))
      ) {
        e.preventDefault();
      }
    });

    window.addEventListener('beforeunload', (e) => {
      if (M.state.isGameActive() && !M.app.isIntentionalReload) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    window.addEventListener('popstate', () => {
      if (M.app.mapDrawerOpen && typeof M.ui.setMapDrawerState === 'function') {
        M.ui.setMapDrawerState(false);
        M.state.ensureHistoryGuard();
        return;
      }
      if (M.app.modal) {
        M.app.modal = null;
        M.state.ensureHistoryGuard();
        M.ui.render();
        return;
      }
      if (M.state.isGameActive()) {
        M.state.ensureHistoryGuard();
        M.app.modal = 'homeConfirm';
        M.ui.render();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        if (M.app.gameState && M.state.lockVisionStateForPrivacy(M.app.gameState)) {
          M.state.persistGameState();
        }
      } else {
        M.wakeLockMgr.sync();
        M.engine.syncHuntTimerTick();
        M.ui.render();
      }
    });
  }

  function boot() {
    // Strip ?reinstalled= query param cleanly after safe reinstall
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('reinstalled')) {
        url.searchParams.delete('reinstalled');
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      }
    } catch {}

    M.state.createAppState();
    M.state.applyDocumentPrefs();
    bindGlobalEvents();
    M.pwa.initPWA();
    M.storage.requestPersistentStorage();
    M.wakeLockMgr.sync();
    if (M.state.isGameActive()) M.state.ensureHistoryGuard();
    M.ui.render();
    setInterval(M.engine.syncHuntTimerTick, 250);
  }

  M.actions = { handleHoldUnlock };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
