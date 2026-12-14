/* ==========================================================================
   Application State, Migrations, Preferences & Data Helpers
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  const { KEYS, lsGet, lsSet, lsRemove, lsGetJSON } = M.storage;
  const { arraysEqualAsSets } = M.utils;

  function getDATA() {
    return root.MEDIUM_DATA;
  }

  function getSECRETS() {
    return root.SECRETS_DATA || null;
  }

  function getDefaultPackForBox(version) {
    const ed = M.registry.getEdition(version);
    if (ed && typeof ed.getDefaultPackConfig === 'function') {
      const cfg = ed.getDefaultPackConfig();
      if (cfg) return cfg;
    }
    const DATA = getDATA();
    if (DATA && typeof DATA.getDefaultPackConfigForVersion === 'function') {
      return DATA.getDefaultPackConfigForVersion(version);
    }
    return DATA.DEFAULT_PACK_CONFIG;
  }

  function migratePackConfig(cfg, fallbackDef) {
    const DATA = getDATA();
    const def = fallbackDef || DATA.DEFAULT_PACK_CONFIG;
    if (!cfg || typeof cfg !== 'object') return JSON.parse(JSON.stringify(def));
    const selectedPackIds =
      Array.isArray(cfg.selectedPackIds) && cfg.selectedPackIds.length > 0
        ? cfg.selectedPackIds
        : def.selectedPackIds.slice();
    return {
      selectedPackIds,
      selectedWordPackIds:
        Array.isArray(cfg.selectedWordPackIds) && cfg.selectedWordPackIds.length > 0
          ? cfg.selectedWordPackIds
          : def.selectedWordPackIds
          ? def.selectedWordPackIds.slice()
          : selectedPackIds.slice(),
      disabledRoomIds: Array.isArray(cfg.disabledRoomIds) ? cfg.disabledRoomIds : [],
      disabledArtifactIds: Array.isArray(cfg.disabledArtifactIds) ? cfg.disabledArtifactIds : [],
      guaranteedPackIds: Array.isArray(cfg.guaranteedPackIds) ? cfg.guaranteedPackIds : [],
    };
  }

  function migrateSecretsConfig(cfg) {
    const SECRETS = getSECRETS();
    const def = (SECRETS && SECRETS.DEFAULT_SECRETS_CONFIG) || {
      hookSide: 'object',
      locationSide: 'A',
      includeAdvancedLocations: false,
      maxAdvancedLocations: 5,
      enableTelegrams: true,
      selectedWordPackIds: ['pack-secrets-words'],
    };
    if (!cfg || typeof cfg !== 'object') return JSON.parse(JSON.stringify(def));
    const selectedWordPackIds =
      Array.isArray(cfg.selectedWordPackIds) && cfg.selectedWordPackIds.length > 0
        ? cfg.selectedWordPackIds
        : def.selectedWordPackIds.slice();
    return {
      hookSide: cfg.hookSide === 'informant' ? 'informant' : 'object',
      locationSide: cfg.locationSide === 'B' || cfg.locationSide === 'mixed' ? cfg.locationSide : 'A',
      includeAdvancedLocations: Boolean(cfg.includeAdvancedLocations),
      maxAdvancedLocations: typeof cfg.maxAdvancedLocations === 'number' ? cfg.maxAdvancedLocations : 5,
      enableTelegrams: cfg.enableTelegrams !== false,
      selectedWordPackIds,
    };
  }

  function getDefaultSetupProfile(version) {
    const DATA = getDATA();
    const ed = M.registry.getEdition(version);
    const edMods = (ed && ed.defaultModifiers) || {};
    return {
      mode: 'standard',
      difficulty: 'silver',
      duoTarget: 5,
      modifiers: Object.assign({}, DATA.DEFAULT_MODIFIERS, edMods),
    };
  }

  function sanitizeSetupProfile(raw, version) {
    const def = getDefaultSetupProfile(version);
    if (!raw || typeof raw !== 'object') return def;
    return {
      mode: raw.mode === 'duo' ? 'duo' : 'standard',
      difficulty: raw.difficulty === 'gold' ? 'gold' : 'silver',
      duoTarget: raw.duoTarget === 6 || raw.duoTarget === 7 ? raw.duoTarget : 5,
      modifiers: Object.assign({}, def.modifiers, raw.modifiers || {}),
    };
  }

  function loadInitialPackConfigs() {
    const SECRETS = getSECRETS();
    const allEditions = M.registry.getAllEditions();
    const stored = lsGetJSON(KEYS.packConfigsByVersion, null);
    const result = {};

    if (stored && typeof stored === 'object') {
      allEditions.forEach((ed) => {
        result[ed.id] = migratePackConfig(stored[ed.id], getDefaultPackForBox(ed.id));
      });
      return result;
    }

    const legacyMansion = lsGetJSON(KEYS.packConfig, null);
    const legacySecrets = lsGetJSON(KEYS.secretsConfig, null);
    let secretsPack = migratePackConfig(null, getDefaultPackForBox('secrets'));
    if (legacySecrets && typeof legacySecrets === 'object' && SECRETS) {
      const packs = [SECRETS.SECRETS_BASIC_PACK_ID];
      if (legacySecrets.includeAdvancedLocations) packs.push(SECRETS.SECRETS_ADVANCED_PACK_ID);
      packs.push(
        legacySecrets.hookSide === 'informant'
          ? SECRETS.SECRETS_INFORMANTS_PACK_ID
          : SECRETS.SECRETS_OBJECTS_PACK_ID
      );
      secretsPack = migratePackConfig(
        {
          selectedPackIds: packs,
          selectedWordPackIds:
            Array.isArray(legacySecrets.selectedWordPackIds) && legacySecrets.selectedWordPackIds.length > 0
              ? legacySecrets.selectedWordPackIds
              : [SECRETS.SECRETS_WORDS_PACK_ID],
          disabledRoomIds: [],
          disabledArtifactIds: [],
          guaranteedPackIds: [],
        },
        getDefaultPackForBox('secrets')
      );
    }

    allEditions.forEach((ed) => {
      if (ed.id === 'mansion') {
        result[ed.id] = migratePackConfig(legacyMansion, getDefaultPackForBox('mansion'));
      } else if (ed.id === 'secrets') {
        result[ed.id] = secretsPack;
      } else {
        result[ed.id] = migratePackConfig(null, getDefaultPackForBox(ed.id));
      }
    });
    return result;
  }

  function loadInitialSetupState() {
    const allEditions = M.registry.getAllEditions();
    const storedV2 = lsGetJSON(KEYS.setupPrefsV2, null);

    if (storedV2 && typeof storedV2 === 'object' && storedV2.byVersion) {
      const byVersion = {};
      allEditions.forEach((ed) => {
        byVersion[ed.id] = sanitizeSetupProfile(storedV2.byVersion[ed.id], ed.id);
      });
      const ver = M.registry.hasEdition(storedV2.version) ? storedV2.version : 'mansion';
      const step =
        storedV2.step === 'rules'
          ? 'rules'
          : storedV2.step === 'mode' || storedV2.step === 'parameters'
          ? 'mode'
          : 'version';
      return {
        version: ver,
        step,
        byVersion,
      };
    }

    const legacySetup = lsGetJSON(KEYS.setupPrefs, {}) || {};
    const legacySecrets = lsGetJSON(KEYS.secretsConfig, null);
    const byVersion = {};
    allEditions.forEach((ed) => {
      if (ed.id === 'mansion') {
        byVersion[ed.id] = sanitizeSetupProfile(legacySetup, 'mansion');
      } else if (ed.id === 'secrets') {
        const sp = getDefaultSetupProfile('secrets');
        if (legacySecrets && typeof legacySecrets === 'object') {
          if (legacySecrets.locationSide === 'B') {
            sp.difficulty = 'gold';
            sp.modifiers.mixedDifficulty = false;
          } else if (legacySecrets.locationSide === 'mixed') {
            sp.modifiers.mixedDifficulty = true;
          }
          sp.modifiers.enableTelegrams = legacySecrets.enableTelegrams !== false;
        }
        byVersion[ed.id] = sp;
      } else {
        byVersion[ed.id] = getDefaultSetupProfile(ed.id);
      }
    });

    const ver = M.registry.hasEdition(legacySetup.version) ? legacySetup.version : 'mansion';
    const legacyStep =
      legacySetup.step === 'rules'
        ? 'rules'
        : legacySetup.step === 'mode' || legacySetup.step === 'parameters'
        ? 'mode'
        : 'version';
    return {
      version: ver,
      step: legacyStep,
      byVersion,
    };
  }

  function lockVisionStateForPrivacy(gs) {
    if (!gs || gs.phase !== 'vision') return false;
    if (gs.visionStep === 'medium_select') {
      gs.visionStep = 'medium_privacy';
      return true;
    }
    if (gs.visionStep === 'ghost_add') {
      gs.visionStep = 'ghost_privacy';
      return true;
    }
    return false;
  }

  function loadInitialGameState() {
    const DATA = getDATA();
    const parsed = lsGetJSON(KEYS.gameState, null);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.rooms) ||
      parsed.rooms.length === 0 ||
      typeof parsed.phase !== 'string'
    ) {
      return null;
    }
    const fixArtId = (aid) =>
      typeof aid === 'string' && aid.startsWith('pack-gr-') ? aid.replace(/^pack-gr-/, 'art-gr-') : aid;
    const migratedRooms = parsed.rooms.map((r) =>
      Object.assign({}, r, { artifactId: fixArtId(r.artifactId) })
    );
    const migratedArtifacts = Array.isArray(parsed.artifacts)
      ? parsed.artifacts.map((a) => Object.assign({}, a, { id: fixArtId(a.id) }))
      : [];
    const migratedGhostChosen = Array.isArray(parsed.ghostChosenClues)
      ? parsed.ghostChosenClues
      : parsed.ghostChosenClue
      ? [parsed.ghostChosenClue]
      : [];
    const migratedBanners = Array.isArray(parsed.roundEventBanners)
      ? parsed.roundEventBanners
      : parsed.roundEventBanner
      ? [parsed.roundEventBanner]
      : [];
    const migratedHunt = parsed.huntProgress
      ? Object.assign({}, parsed.huntProgress, {
          feverActive: Boolean(parsed.huntProgress.feverActive),
          channelPenaltyActive: Boolean(parsed.huntProgress.channelPenaltyActive),
          wallCollapseActive: Boolean(parsed.huntProgress.wallCollapseActive),
          selectedDecoyClueId: parsed.huntProgress.selectedDecoyClueId || null,
          violationTriggered: Boolean(parsed.huntProgress.violationTriggered),
          tg06UnsealPending: Boolean(parsed.huntProgress.tg06UnsealPending),
          tg06UnsealedRoomId: parsed.huntProgress.tg06UnsealedRoomId || null,
        })
      : null;

    const restoredModifiers = Object.assign({}, DATA.DEFAULT_MODIFIERS, parsed.modifiers || {});
    const restored = Object.assign({}, parsed, {
      rooms: migratedRooms,
      artifacts: migratedArtifacts,
      targetSealedCount: typeof parsed.targetSealedCount === 'number' ? parsed.targetSealedCount : 5,
      roundHistory: Array.isArray(parsed.roundHistory) ? parsed.roundHistory : [],
      discardClues: Array.isArray(parsed.discardClues) ? parsed.discardClues : [],
      modifiers: restoredModifiers,
      activeWingIds: Array.isArray(parsed.activeWingIds) ? parsed.activeWingIds : [],
      ghostChosenClues: migratedGhostChosen,
      roundEventBanners: migratedBanners,
      huntProgress: migratedHunt,
      packConfig: migratePackConfig(parsed.packConfig, getDefaultPackForBox(parsed.version)),
      secretsConfig: parsed.secretsConfig ? migrateSecretsConfig(parsed.secretsConfig) : undefined,
      telegramDeck: Array.isArray(parsed.telegramDeck) ? parsed.telegramDeck : [],
      telegramDiscard: Array.isArray(parsed.telegramDiscard) ? parsed.telegramDiscard : [],
      spyTelegramHand: Array.isArray(parsed.spyTelegramHand) ? parsed.spyTelegramHand : [],
      activeTelegrams: Array.isArray(parsed.activeTelegrams) ? parsed.activeTelegrams : [],
      majorTelegramSwapUsedThisRound: Boolean(parsed.majorTelegramSwapUsedThisRound),
      pendingSpyTelegramChoice: Boolean(parsed.pendingSpyTelegramChoice),
      stolenClueThisRound: parsed.stolenClueThisRound || null,
      pendingMediumSwaps: typeof parsed.pendingMediumSwaps === 'number' ? parsed.pendingMediumSwaps : 0,
      pendingGhostSwaps: typeof parsed.pendingGhostSwaps === 'number' ? parsed.pendingGhostSwaps : 0,
      pendingGhostBonusDraw: typeof parsed.pendingGhostBonusDraw === 'number' ? parsed.pendingGhostBonusDraw : 0,
      pendingMediumCacheCount: typeof parsed.pendingMediumCacheCount === 'number' ? parsed.pendingMediumCacheCount : 0,
      roundMediumSwapsLeft: typeof parsed.roundMediumSwapsLeft === 'number' ? parsed.roundMediumSwapsLeft : 0,
      roundGhostSwapsLeft: typeof parsed.roundGhostSwapsLeft === 'number' ? parsed.roundGhostSwapsLeft : 0,
      roundMediumSwapTags: Array.isArray(parsed.roundMediumSwapTags) ? parsed.roundMediumSwapTags : [],
      roundGhostSwapTags: Array.isArray(parsed.roundGhostSwapTags) ? parsed.roundGhostSwapTags : [],
      mediumChannelUsesLeft:
        typeof parsed.mediumChannelUsesLeft === 'number'
          ? parsed.mediumChannelUsesLeft
          : restoredModifiers.enableRiskActions
          ? 2
          : 0,
      mediumChannelUsedThisRound: Boolean(parsed.mediumChannelUsedThisRound),
      ghostWallCollapseUsed: Boolean(parsed.ghostWallCollapseUsed),
      wallCollapseThisRound: Boolean(parsed.wallCollapseThisRound),
      activeDeckCache: Array.isArray(parsed.activeDeckCache) ? parsed.activeDeckCache : null,
    });
    lockVisionStateForPrivacy(restored);
    return restored;
  }

  function createAppState() {
    const initialSetupState = loadInitialSetupState();
    const initialPackConfigs = loadInitialPackConfigs();

    const app = {
      lang: lsGet(KEYS.lang, 'ru') === 'en' ? 'en' : 'ru',
      themeMode: lsGet(KEYS.themeMode, 'dark') === 'light' ? 'light' : 'dark',
      uiStyle: ['atmospheric', 'minimalist', 'classic'].includes(lsGet(KEYS.uiStyle, 'atmospheric'))
        ? lsGet(KEYS.uiStyle, 'atmospheric')
        : 'atmospheric',
      fontFamily: ['sans', 'system', 'rounded', 'serif'].includes(lsGet(KEYS.fontFamily, 'rounded'))
        ? lsGet(KEYS.fontFamily, 'rounded')
        : 'rounded',
      fontSize: ['sm', 'md', 'lg', 'xl'].includes(lsGet(KEYS.fontSize, 'md'))
        ? lsGet(KEYS.fontSize, 'md')
        : 'md',
      keepAwake: lsGet(KEYS.wakeLock, 'true') !== 'false',
      timerPreset: [60, 120, 180].includes(Number(lsGet(KEYS.timerDuration, '120')))
        ? Number(lsGet(KEYS.timerDuration, '120'))
        : 120,

      packConfigs: initialPackConfigs,
      setupByVersion: initialSetupState.byVersion,
      setup: {
        version: initialSetupState.version,
        step: initialSetupState.step,
        showUpcoming: false,
      },

      gameState: loadInitialGameState(),

      // Transient UI state (sheets / modals / drawers / animations)
      modal: null,
      mapDrawerOpen: false,
      rulesTab: 'rules',
      packsDraft: null,
      inspectRoomId: null,
      visionWarning: null,
      selectedCacheCardId: null,
      stolenClueId: null,
      spyRespiteUnlocked: false,
      spyPickedTelegramId: null,
      spyDiscardSecond: false,
      tg06UnsealRoomId: null,
      huntRevealAnim: false,
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      swReady: false,
      swUpdateAvailable: false,
      deferredInstallPrompt: null,
      isInstalled:
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        Boolean(window.navigator.standalone),
      isIOS:
        /iphone|ipad|ipod/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
      isIntentionalReload: false,
      confettiShownForRound: null,
    };

    M.app = app;
    return app;
  }

  function T() {
    return getDATA().translations[M.app.lang];
  }

  function getActiveVersionKey() {
    const v = M.app.setup.version;
    return M.registry.hasEdition(v) ? v : 'mansion';
  }

  function getActiveEdition(versionOverride) {
    const key = versionOverride || (M.app.gameState && M.app.gameState.version) || getActiveVersionKey();
    return M.registry.getEdition(key);
  }

  function getBoxTerms(version) {
    const ed = getActiveEdition(version);
    return ed.getTerms(M.app.lang, T());
  }

  function getActivePackConfig() {
    const key = getActiveVersionKey();
    if (!M.app.packConfigs[key]) {
      M.app.packConfigs[key] = migratePackConfig(null, getDefaultPackForBox(key));
    }
    return M.app.packConfigs[key];
  }

  function setActivePackConfig(cfg) {
    M.app.packConfigs[getActiveVersionKey()] = cfg;
  }

  function getActiveSetup() {
    const key = getActiveVersionKey();
    if (!M.app.setupByVersion[key]) {
      M.app.setupByVersion[key] = getDefaultSetupProfile(key);
    }
    return M.app.setupByVersion[key];
  }

  function applyDocumentPrefs() {
    const app = M.app;
    const d = document.documentElement;
    const ed = getActiveEdition();
    d.lang = app.lang;
    d.dataset.theme = app.themeMode;
    d.dataset.style = app.uiStyle;
    d.dataset.font = app.fontFamily;
    d.dataset.fontSize = app.fontSize;
    d.dataset.edition = (ed && ed.themeKey) || 'mansion';

    const bgHex =
      app.themeMode === 'light'
        ? app.uiStyle === 'minimalist'
          ? '#f4f6f9'
          : app.uiStyle === 'classic'
          ? '#f5ecd9'
          : '#f7f3eb'
        : app.uiStyle === 'classic'
        ? '#14100d'
        : '#0b0a0e';
    d.style.backgroundColor = bgHex;
    if (document.body) document.body.style.backgroundColor = bgHex;

    // Update theme-color for Safari toolbar / Android status bar
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', bgHex);
    }
  }

  function persistPrefs() {
    const app = M.app;
    lsSet(KEYS.lang, app.lang);
    lsSet(KEYS.themeMode, app.themeMode);
    lsSet(KEYS.uiStyle, app.uiStyle);
    lsSet(KEYS.fontFamily, app.fontFamily);
    lsSet(KEYS.fontSize, app.fontSize);
    lsSet(KEYS.wakeLock, String(app.keepAwake));
    lsSet(KEYS.timerDuration, String(app.timerPreset));
    lsSet(KEYS.packConfigsByVersion, JSON.stringify(app.packConfigs));
    if (app.packConfigs.mansion) {
      lsSet(KEYS.packConfig, JSON.stringify(app.packConfigs.mansion));
    }
    lsSet(
      KEYS.setupPrefsV2,
      JSON.stringify({
        version: app.setup.version,
        step: app.setup.step,
        byVersion: app.setupByVersion,
      })
    );
  }

  function persistGameState() {
    if (M.app.gameState) {
      lsSet(KEYS.gameState, JSON.stringify(M.app.gameState));
    } else {
      lsRemove(KEYS.gameState);
    }
  }

  function isGameActive() {
    return Boolean(M.app.gameState && M.app.gameState.phase !== 'gameover');
  }

  function getRoomSide(room, fallbackDifficulty) {
    return room.side || fallbackDifficulty;
  }

  function getRoomName(room, fallbackDifficulty) {
    const DATA = getDATA();
    const side = getRoomSide(room, fallbackDifficulty);
    const tr = DATA.ROOM_TRANSLATIONS[room.id];
    if (tr && tr[M.app.lang] && tr[M.app.lang][side]) return tr[M.app.lang][side];
    return side === 'silver' ? room.nameSilver : room.nameGold;
  }

  function getArtifactObj(gs, artifactId) {
    const DATA = getDATA();
    if (gs && Array.isArray(gs.artifacts)) {
      const found = gs.artifacts.find((a) => a.id === artifactId);
      if (found) return found;
    }
    return DATA.ALL_ARTIFACTS.find((a) => a.id === artifactId) || null;
  }

  function getArtifactName(artifactId, gs) {
    const DATA = getDATA();
    const artObj = getArtifactObj(gs, artifactId);
    const key = artObj && artObj.symbol === 'dossier' ? artifactId + '::informant' : artifactId;
    const tr = DATA.ARTIFACT_TRANSLATIONS[key] || DATA.ARTIFACT_TRANSLATIONS[artifactId];
    if (tr && tr[M.app.lang]) return tr[M.app.lang];
    return artObj ? artObj.name : artifactId;
  }

  function getClueLabel(card) {
    const DATA = getDATA();
    if (M.app.lang === 'en') {
      if (card.wordEn) return card.wordEn;
      if (DATA.CLUE_TRANSLATIONS_BY_ID && DATA.CLUE_TRANSLATIONS_BY_ID[card.id]) {
        return DATA.CLUE_TRANSLATIONS_BY_ID[card.id];
      }
      return (DATA.CLUE_TRANSLATIONS_EN && DATA.CLUE_TRANSLATIONS_EN[card.word]) || card.word;
    }
    return card.word;
  }

  let _packWordStatsCache = null;
  function getPackWordStats() {
    const DATA = getDATA();
    if (_packWordStatsCache && _packWordStatsCache.total === DATA.ALL_CLUES.length) {
      return _packWordStatsCache;
    }
    const counts = {};
    const samples = {};
    for (let i = 0; i < DATA.ALL_CLUES.length; i++) {
      const c = DATA.ALL_CLUES[i];
      counts[c.packId] = (counts[c.packId] || 0) + 1;
      if (!samples[c.packId]) samples[c.packId] = [];
      if (samples[c.packId].length < 5) samples[c.packId].push(c);
    }
    _packWordStatsCache = { total: DATA.ALL_CLUES.length, counts, samples };
    return _packWordStatsCache;
  }

  function isExternalDictPack(pack) {
    return Boolean(pack && pack.category && pack.category !== 'medium');
  }

  function filterWordPacks(packs, filter, search) {
    const q = String(search || '').trim().toLowerCase();
    return packs.filter((p) => {
      if (filter === 'medium' && isExternalDictPack(p)) return false;
      if (filter === 'games' && (!isExternalDictPack(p) || p.isAdult)) return false;
      if (filter === 'adult' && !p.isAdult) return false;
      if (q) {
        const hay = (
          (p.titleRu || '') +
          ' ' +
          (p.titleEn || '') +
          ' ' +
          (p.descRu || '') +
          ' ' +
          (p.descEn || '')
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getFilteredGameData(cfg) {
    const DATA = getDATA();
    const wordPackIds =
      cfg.selectedWordPackIds && cfg.selectedWordPackIds.length > 0
        ? cfg.selectedWordPackIds
        : cfg.selectedPackIds;
    const rooms = DATA.ALL_ROOMS.filter(
      (r) => cfg.selectedPackIds.includes(r.packId) && !cfg.disabledRoomIds.includes(r.id)
    );
    const artifacts = DATA.ALL_ARTIFACTS.filter(
      (a) => cfg.selectedPackIds.includes(a.packId) && !cfg.disabledArtifactIds.includes(a.id)
    );
    const roomIds = new Set(rooms.map((r) => r.id));
    const hideouts = Array.isArray(DATA.ALL_HIDEOUTS)
      ? DATA.ALL_HIDEOUTS.filter((h) => roomIds.has(h.roomId))
      : rooms.map((r) => ({ id: 'hideout-' + r.id, roomId: r.id }));
    const clues = DATA.ALL_CLUES.filter((c) => wordPackIds.includes(c.packId));
    return { rooms, artifacts, hideouts, clues };
  }

  function getMatchingRulePreset(modifiers, mode) {
    const DATA = getDATA();
    if (!Array.isArray(DATA.RULE_PRESETS)) return null;
    const keys = [
      'enableWingCurses',
      'mixedDifficulty',
      'mediumInsightEnabled',
      'blitzTimer',
      'enableArtifactCategories',
      'enableRoomProperties',
      'enableRiskActions',
      'enableCatchUp',
      'mixCrossBoxArtifacts',
    ];
    return (
      DATA.RULE_PRESETS.find((preset) => {
        const pm = preset.modifiers;
        if (mode !== 'duo' && Boolean(pm.ghostIllusionEnabled) !== Boolean(modifiers.ghostIllusionEnabled)) {
          return false;
        }
        if (mode !== 'duo' && Boolean(pm.enableTelegrams) !== Boolean(modifiers.enableTelegrams)) {
          return false;
        }
        return keys.every((k) => Boolean(pm[k]) === Boolean(modifiers[k]));
      }) || null
    );
  }

  function matchesScenario(scenario, difficulty, packConfig, modifiers) {
    if (scenario.modifiers.mixedDifficulty !== modifiers.mixedDifficulty) return false;
    if (!modifiers.mixedDifficulty && scenario.difficulty !== difficulty) return false;
    const modKeys = [
      'enableWingCurses',
      'ghostIllusionEnabled',
      'mediumInsightEnabled',
      'blitzTimer',
      'enableArtifactCategories',
      'enableRoomProperties',
      'enableRiskActions',
      'enableCatchUp',
      'enableTelegrams',
      'mixCrossBoxArtifacts',
    ];
    for (let i = 0; i < modKeys.length; i++) {
      const k = modKeys[i];
      if (Boolean(scenario.modifiers[k]) !== Boolean(modifiers[k])) return false;
    }
    const wordIds =
      packConfig.selectedWordPackIds && packConfig.selectedWordPackIds.length > 0
        ? packConfig.selectedWordPackIds
        : packConfig.selectedPackIds;
    return (
      arraysEqualAsSets(scenario.packConfig.selectedPackIds, packConfig.selectedPackIds) &&
      arraysEqualAsSets(scenario.packConfig.selectedWordPackIds, wordIds) &&
      arraysEqualAsSets(
        scenario.packConfig.guaranteedPackIds || [],
        packConfig.guaranteedPackIds || []
      ) &&
      packConfig.disabledRoomIds.length === 0 &&
      packConfig.disabledArtifactIds.length === 0
    );
  }

  function ensureHistoryGuard() {
    try {
      if (!window.history || !window.history.pushState) return;
      if (!window.history.state || !window.history.state.mediumVanillaGuard) {
        window.history.pushState({ mediumVanillaGuard: true }, '');
      }
    } catch {}
  }

  function formatEventBanner(banner) {
    if (!banner) return '';
    if (typeof banner === 'string') return banner;
    const lang = (M.app && M.app.lang) || 'ru';
    const t = T();
    switch (banner.type) {
      case 'fever':
        return (
          t.feverBanner ||
          (lang === 'ru'
            ? 'Медицинская лихорадка: в следующем раунде таймер Охоты сокращён на 30 сек.'
            : 'Medical Fever: next round’s Hunt timer is reduced by 30s.')
        );
      case 'poltergeist': {
        const names = lang === 'ru' ? banner.roomNamesRu : banner.roomNamesEn;
        const pair = Array.isArray(names) && names.length >= 2 ? names[0] + ' ⇄ ' + names[1] : '';
        return lang === 'ru'
          ? 'Полтергейст поменял местами артефакты' + (pair ? ': ' + pair : '.')
          : 'Poltergeist swapped artifacts' + (pair ? ': ' + pair : '.');
      }
      case 'fog_cleared':
        return (
          t.fogClearedBanner ||
          (lang === 'ru'
            ? 'Туман рассеялся — скрытая локация вновь открыта.'
            : 'The fog lifted — the obscured location is clear again.')
        );
      case 'occult_swap_medium':
        return lang === 'ru'
          ? 'Оккультный артефакт запечатан: Медиум получает +3 замены подсказок в следующем раунде.'
          : 'Occult artifact sealed: Medium gets +3 clue swaps next round.';
      case 'archive_draw_medium':
        return lang === 'ru'
          ? 'Архивный артефакт запечатан: Медиум добрал +1 карту и получил +1 замену.'
          : 'Archive artifact sealed: Medium drew +1 clue and gained +1 swap.';
      case 'tool_scout':
        return lang === 'ru'
          ? 'Инструмент запечатан: Медиуму доступен Тайник колоды (выбор 1 из 3 верхних карт).'
          : 'Tool sealed: Medium unlocked a Deck Cache (peek top 3, swap 1).';
      case 'eerie_swap_medium':
        return lang === 'ru'
          ? 'Жуткий артефакт запечатан: Медиум получает +2 замены подсказок в следующем раунде.'
          : 'Eerie artifact sealed: Medium gets +2 clue swaps next round.';
      case 'occult_swap_ghost':
        return lang === 'ru'
          ? 'Оккультный артефакт потерян: Призрак получает +2 замены подсказок.'
          : 'Occult artifact lost: Ghost gets +2 clue swaps next round.';
      case 'archive_draw_ghost':
        return lang === 'ru'
          ? 'Архивный артефакт потерян: Призрак доберёт +1 бонусную карту.'
          : 'Archive artifact lost: Ghost draws +1 bonus clue card.';
      case 'tool_swap_ghost':
        return lang === 'ru'
          ? 'Инструмент потерян: Призрак получает +3 замены подсказок.'
          : 'Tool lost: Ghost gets +3 clue swaps next round.';
      case 'room_archive_swap':
        return lang === 'ru'
          ? 'Свойство комнаты «Архив»: Медиум получает +2 замены в следующем раунде.'
          : 'Archive room trait: Medium gets +2 swaps next round.';
      case 'pillar_collapse':
        return lang === 'ru'
          ? 'Обрушение опоры: игроки сбросили по 2 случайные карты и добрали новые.'
          : 'Pillar collapse: hands shuffled — 2 random clues replaced.';
      default:
        return banner.text || banner.title || '';
    }
  }

  M.state = {
    createAppState,
    T,
    formatEventBanner,
    getDefaultPackForBox,
    migratePackConfig,
    getActiveVersionKey,
    getActiveEdition,
    getBoxTerms,
    getActivePackConfig,
    setActivePackConfig,
    getActiveSetup,
    applyDocumentPrefs,
    persistPrefs,
    persistGameState,
    isGameActive,
    lockVisionStateForPrivacy,
    getRoomSide,
    getRoomName,
    getArtifactObj,
    getArtifactName,
    getClueLabel,
    getPackWordStats,
    isExternalDictPack,
    filterWordPacks,
    getFilteredGameData,
    getMatchingRulePreset,
    matchesScenario,
    ensureHistoryGuard,
  };
})(window);
