/* ==========================================================================
   Core Game Engine (Hook-Driven, Edition-Agnostic Phase Loop)
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  const { shuffleArray, formatTime } = M.utils;

  function selectRoomsForBoard(availableRooms, guaranteedPackIds) {
    const guaranteed = Array.from(new Set(guaranteedPackIds || []));
    const nonAdvancedCount = availableRooms.filter((r) => r.level !== 'advanced').length;
    const maxAdvancedAllowed = nonAdvancedCount >= 5 ? 5 : 10;
    const picked = [];
    const pickedIds = new Set();
    let advancedPicked = 0;

    function tryPick(room) {
      if (picked.length >= 10 || pickedIds.has(room.id)) return false;
      if (room.level === 'advanced' && advancedPicked >= maxAdvancedAllowed) return false;
      picked.push(room);
      pickedIds.add(room.id);
      if (room.level === 'advanced') advancedPicked += 1;
      return true;
    }

    if (guaranteed.length > 0) {
      const minPerWing = guaranteed.length === 1 ? 3 : guaranteed.length === 2 ? 2 : 1;
      guaranteed.forEach((packId) => {
        const fromPack = shuffleArray(
          availableRooms.filter((r) => r.packId === packId && !pickedIds.has(r.id))
        );
        let added = 0;
        for (let i = 0; i < fromPack.length && added < minPerWing && picked.length < 10; i++) {
          if (tryPick(fromPack[i])) added += 1;
        }
      });
    }

    const remainder = shuffleArray(availableRooms.filter((r) => !pickedIds.has(r.id)));
    for (let i = 0; i < remainder.length && picked.length < 10; i++) {
      tryPick(remainder[i]);
    }
    if (picked.length < 10) {
      for (let i = 0; i < remainder.length && picked.length < 10; i++) {
        if (!pickedIds.has(remainder[i].id)) {
          picked.push(remainder[i]);
          pickedIds.add(remainder[i].id);
        }
      }
    }
    return shuffleArray(picked);
  }

  function drawClueCards(deck, discard, count) {
    let curDeck = (deck || []).slice();
    let curDiscard = (discard || []).slice();
    const drawn = [];
    for (let i = 0; i < count; i++) {
      if (curDeck.length === 0) {
        if (curDiscard.length === 0) break;
        curDeck = shuffleArray(curDiscard);
        curDiscard = [];
      }
      const next = curDeck.shift();
      if (next) drawn.push(next);
    }
    if (curDeck.length === 0 && curDiscard.length > 0) {
      curDeck = shuffleArray(curDiscard);
      curDiscard = [];
    }
    return { drawn, nextDeck: curDeck, nextDiscard: curDiscard };
  }

  function computeEffectiveHuntDuration(baseSec, hp) {
    let sec = baseSec;
    if (hp && hp.feverActive) sec = Math.max(30, sec - 30);
    if (hp && hp.channelPenaltyActive) sec = Math.max(30, sec - 15);
    if (hp && hp.wallCollapseActive) sec = sec + 30;
    return sec;
  }

  function computeHuntRemaining(hp) {
    if (!hp) return M.app.timerPreset;
    if (hp.resultRevealed || !hp.timerRunning) return hp.timerSeconds;
    if (hp.timerEndsAt) return Math.max(0, Math.ceil((hp.timerEndsAt - Date.now()) / 1000));
    return hp.timerSeconds;
  }

  function startNewGame() {
    const DATA = root.MEDIUM_DATA;
    const SECRETS = root.SECRETS_DATA || null;
    const app = M.app;
    M.sound.playClick();

    const version = M.state.getActiveVersionKey();
    const profile = M.state.getActiveSetup();
    const mode = profile.mode;
    const difficulty = profile.difficulty;
    const targetSealedCount = mode === 'duo' ? Math.min(7, Math.max(5, profile.duoTarget)) : 5;

    let cfg = M.state.getActivePackConfig();
    let filtered = M.state.getFilteredGameData(cfg);
    if (filtered.rooms.length < 10 || filtered.artifacts.length < 10 || filtered.clues.length < 25) {
      cfg = M.state.migratePackConfig(null, M.state.getDefaultPackForBox(version));
      M.state.setActivePackConfig(cfg);
      filtered = M.state.getFilteredGameData(cfg);
    }

    const useTelegrams =
      mode === 'standard' && Boolean(profile.modifiers.enableTelegrams) && Boolean(SECRETS);
    const modifiers = Object.assign({}, DATA.DEFAULT_MODIFIERS, profile.modifiers, {
      ghostIllusionEnabled: mode === 'duo' ? false : Boolean(profile.modifiers.ghostIllusionEnabled),
      enableTelegrams: useTelegrams,
    });

    const chosenRooms = selectRoomsForBoard(filtered.rooms, cfg.guaranteedPackIds);

    let shuffledArtifacts;
    if (modifiers.mixCrossBoxArtifacts) {
      const mansionPool = filtered.artifacts.filter((a) => !a.packId.startsWith('pack-secrets'));
      const sovietPool = filtered.artifacts.filter((a) => a.packId.startsWith('pack-secrets'));
      const mSource =
        mansionPool.length >= 5
          ? mansionPool
          : DATA.ALL_ARTIFACTS.filter((a) => !a.packId.startsWith('pack-secrets'));
      const sSource =
        sovietPool.length >= 5
          ? sovietPool
          : DATA.ALL_ARTIFACTS.filter((a) => a.packId === 'pack-secrets-objects');
      shuffledArtifacts = shuffleArray(
        shuffleArray(mSource).slice(0, 5).concat(shuffleArray(sSource).slice(0, 5))
      );
    } else {
      shuffledArtifacts = shuffleArray(filtered.artifacts).slice(0, 10);
    }

    const sidesPool = modifiers.mixedDifficulty
      ? shuffleArray([
          'silver', 'silver', 'silver', 'silver', 'silver',
          'gold', 'gold', 'gold', 'gold', 'gold',
        ])
      : Array.from({ length: 10 }, () => difficulty);

    const selectedRooms = chosenRooms.map((r, idx) => {
      const side = sidesPool[idx] || difficulty;
      const roomObj = Object.assign({}, r, {
        artifactId: shuffledArtifacts[idx].id,
        status: 'active',
        side,
      });
      if (typeof r.number === 'number') {
        roomObj.code = r.number + (side === 'silver' ? 'А' : 'Б');
      }
      return roomObj;
    });

    const selectedRoomIds = new Set(selectedRooms.map((r) => r.id));
    const initialHideouts = shuffleArray(
      filtered.hideouts.filter((h) => selectedRoomIds.has(h.roomId))
    );
    const shuffledClues = shuffleArray(filtered.clues);
    const mediumHand = shuffledClues.slice(0, 10);
    const ghostHand = mode === 'standard' ? shuffledClues.slice(10, 15) : [];
    const deckClues = mode === 'standard' ? shuffledClues.slice(15) : shuffledClues.slice(10);

    const gs = {
      version,
      mode,
      difficulty,
      targetSealedCount,
      currentRound: 1,
      rooms: selectedRooms,
      artifacts: shuffledArtifacts,
      hideoutCards: initialHideouts,
      deckClues,
      discardClues: [],
      mediumHand,
      ghostHand,
      currentHideout: null,
      chosenClues: [],
      revealedClues: [],
      duoSpiritClue: null,
      visionStep: 'medium_privacy',
      ghostChosenClues: [],
      ghostIllusionActive: false,
      huntProgress: null,
      roundHistory: [],
      sealedCount: 0,
      lostCount: 0,
      winner: null,
      phase: 'setup',
      packConfig: cfg,
      modifiers,
      activeWingIds: [],
      occultTranceUsed: false,
      mediumInsightUsed: false,
      ghostIllusionUsed: false,
      medicalFeverPending: false,
      foggedRoomId: null,
      roundEventBanners: [],
      telegramDeck: [],
      telegramDiscard: [],
      spyTelegramHand: [],
      activeTelegrams: [],
      majorTelegramSwapUsedThisRound: false,
      pendingSpyTelegramChoice: false,
      stolenClueThisRound: null,
      pendingMediumSwaps: 0,
      pendingGhostSwaps: 0,
      pendingGhostBonusDraw: 0,
      pendingMediumCacheCount: 0,
      roundMediumSwapsLeft: 0,
      roundGhostSwapsLeft: 0,
      roundMediumSwapTags: [],
      roundGhostSwapTags: [],
      mediumChannelUsesLeft: modifiers.enableRiskActions ? 2 : 0,
      mediumChannelUsedThisRound: false,
      ghostWallCollapseUsed: false,
      wallCollapseThisRound: false,
      activeDeckCache: null,
    };

    // Let enabled mechanics & edition initialize their specific state
    M.registry.runHook(gs, 'onGameInit', {});

    app.gameState = gs;
    app.modal = null;
    app.visionWarning = null;
    app.selectedCacheCardId = null;
    app.stolenClueId = null;
    app.spyRespiteUnlocked = false;
    app.spyPickedTelegramId = null;
    app.spyDiscardSecond = false;
    app.tg06UnsealRoomId = null;
    app.confettiShownForRound = null;
    M.state.persistPrefs();
    M.state.persistGameState();
    M.state.ensureHistoryGuard();
    M.wakeLockMgr.sync();
    M.ui.render();
  }

  function advanceToVision() {
    const gs = M.app.gameState;
    if (!gs) return;
    M.sound.playClick();

    let deck = gs.deckClues.slice();
    let discard = (gs.discardClues || []).slice();
    let mHand = gs.mediumHand.slice();
    let gHand = gs.ghostHand.slice();

    if (deck.length === 0 && discard.length > 0) {
      deck = shuffleArray(discard);
      discard = [];
    }
    if (mHand.length === 0) {
      const res = drawClueCards(deck, discard, 2);
      mHand = res.drawn;
      deck = res.nextDeck;
      discard = res.nextDiscard;
    }
    if (gs.mode === 'standard' && gHand.length === 0) {
      const res = drawClueCards(deck, discard, 5);
      gHand = res.drawn;
      deck = res.nextDeck;
      discard = res.nextDiscard;
    }

    const activeIds = new Set(gs.rooms.filter((r) => r.status === 'active').map((r) => r.id));
    const hideout =
      gs.currentHideout ||
      gs.hideoutCards.find((h) => activeIds.has(h.roomId)) ||
      gs.hideoutCards[0] ||
      null;
    const targetRoom = hideout ? gs.rooms.find((r) => r.id === hideout.roomId) : null;

    const roundCtx = {
      targetRoom,
      mSwaps: gs.pendingMediumSwaps || 0,
      mTags: (gs.pendingMediumSwaps || 0) > 0 ? ['carried'] : [],
      gSwaps: gs.mode === 'standard' ? gs.pendingGhostSwaps || 0 : 0,
      gTags: gs.mode === 'standard' && (gs.pendingGhostSwaps || 0) > 0 ? ['carried'] : [],
    };
    M.registry.runHook(gs, 'onRoundStart', roundCtx);

    gs.deckClues = deck;
    gs.discardClues = discard;
    gs.mediumHand = mHand;
    gs.ghostHand = gHand;
    gs.currentHideout = hideout;
    gs.chosenClues = [];
    gs.duoSpiritClue = null;
    gs.visionStep = 'medium_privacy';
    gs.ghostChosenClues = [];
    gs.ghostIllusionActive = false;
    gs.huntProgress = null;
    gs.pendingMediumSwaps = 0;
    gs.pendingGhostSwaps = 0;
    gs.roundMediumSwapsLeft = roundCtx.mSwaps;
    gs.roundGhostSwapsLeft = roundCtx.gSwaps;
    gs.roundMediumSwapTags = roundCtx.mTags;
    gs.roundGhostSwapTags = roundCtx.gTags;
    gs.mediumChannelUsedThisRound = false;
    gs.wallCollapseThisRound = false;
    gs.activeDeckCache = null;
    gs.phase = 'vision';

    M.app.modal = null;
    M.app.visionWarning = null;
    M.app.selectedCacheCardId = null;
    M.app.stolenClueId = null;
    M.state.persistGameState();
    M.ui.render();
  }

  function replenishHands() {
    const gs = M.app.gameState;
    if (!gs) return;
    M.sound.playClick();
    let deck = gs.deckClues.slice();
    let discard = (gs.discardClues || []).slice();
    if (deck.length === 0 && discard.length === 0) {
      const inPlay = new Set(
        gs.mediumHand.concat(gs.ghostHand, gs.chosenClues, gs.revealedClues).map((c) => c.id)
      );
      const filtered = M.state.getFilteredGameData(
        gs.packConfig || M.state.getDefaultPackForBox(gs.version)
      );
      deck = shuffleArray(filtered.clues.filter((c) => !inPlay.has(c.id)));
    }
    if (gs.mediumHand.length === 0) {
      const res = drawClueCards(deck, discard, 2);
      gs.mediumHand = res.drawn;
      deck = res.nextDeck;
      discard = res.nextDiscard;
    }
    if (gs.mode === 'standard' && gs.ghostHand.length === 0) {
      const res = drawClueCards(deck, discard, 5);
      gs.ghostHand = res.drawn;
      deck = res.nextDeck;
      discard = res.nextDiscard;
    }
    gs.deckClues = deck;
    gs.discardClues = discard;
    M.state.persistGameState();
    M.ui.render();
  }

  function majorTelegramSwap() {
    const gs = M.app.gameState;
    if (
      !gs ||
      !M.telegrams.areTelegramsEnabled(gs) ||
      gs.majorTelegramSwapUsedThisRound ||
      gs.chosenClues.length === 0
    ) {
      return;
    }
    M.sound.playSelect();
    const swapIds = new Set(gs.chosenClues.map((c) => c.id));
    const discarded = gs.mediumHand.filter((c) => swapIds.has(c.id));
    const remain = gs.mediumHand.filter((c) => !swapIds.has(c.id));
    const drawRes = drawClueCards(
      gs.deckClues,
      (gs.discardClues || []).concat(discarded),
      discarded.length
    );
    gs.mediumHand = remain.concat(drawRes.drawn);
    gs.deckClues = drawRes.nextDeck;
    gs.discardClues = drawRes.nextDiscard;
    gs.chosenClues = [];
    gs.majorTelegramSwapUsedThisRound = true;

    const tgDraw = M.telegrams.drawTelegramCards(gs.telegramDeck, gs.telegramDiscard, 1);
    if (tgDraw.drawn.length > 0) {
      gs.activeTelegrams = (gs.activeTelegrams || []).concat(tgDraw.drawn);
    }
    gs.telegramDeck = tgDraw.nextDeck;
    gs.telegramDiscard = tgDraw.nextDiscard;
    M.app.visionWarning = null;
    M.app.modal = null;
    M.state.persistGameState();
    M.ui.render();
  }

  function resolveTelegramConflict(telegramId) {
    const gs = M.app.gameState;
    if (!gs || !Array.isArray(gs.activeTelegrams) || gs.activeTelegrams.length <= 1) return;
    const found = gs.activeTelegrams.find((x) => x.id === telegramId);
    if (!found) return;
    M.sound.playSelect();
    gs.activeTelegrams = gs.activeTelegrams.filter((x) => x.id !== telegramId);
    gs.telegramDiscard = (gs.telegramDiscard || []).concat(found);
    gs.ghostChosenClues = [];
    M.app.stolenClueId = null;
    M.app.visionWarning = null;
    M.state.persistGameState();
    M.ui.render();
  }

  function spyPlayTelegram() {
    const gs = M.app.gameState;
    const app = M.app;
    if (!gs || !gs.pendingSpyTelegramChoice) return;
    const hand = gs.spyTelegramHand || [];
    const chosen = hand.find((x) => x.id === app.spyPickedTelegramId) || hand[0];
    if (!chosen) {
      gs.pendingSpyTelegramChoice = false;
      app.spyRespiteUnlocked = false;
      M.state.persistGameState();
      M.ui.render();
      return;
    }
    M.sound.playSelect();
    const otherCards = hand.filter((x) => x.id !== chosen.id);
    let nextDiscard = (gs.telegramDiscard || []).slice();
    let keepHand = otherCards.slice();
    let drawCount = 1;
    if (app.spyDiscardSecond && otherCards.length > 0) {
      nextDiscard = nextDiscard.concat(otherCards);
      keepHand = [];
      drawCount = 2;
    }
    const drawRes = M.telegrams.drawTelegramCards(gs.telegramDeck, nextDiscard, drawCount);
    gs.activeTelegrams = (gs.activeTelegrams || []).concat(chosen);
    gs.spyTelegramHand = keepHand.concat(drawRes.drawn);
    gs.telegramDeck = drawRes.nextDeck;
    gs.telegramDiscard = drawRes.nextDiscard;
    gs.pendingSpyTelegramChoice = false;
    app.spyRespiteUnlocked = false;
    app.spyPickedTelegramId = null;
    app.spyDiscardSecond = false;
    M.state.persistGameState();
    M.ui.render();
  }

  function activateMediumInsight() {
    const gs = M.app.gameState;
    if (!gs || gs.mediumInsightUsed || !gs.modifiers.mediumInsightEnabled) return;
    M.sound.playSelect();
    const res = drawClueCards(gs.deckClues, gs.discardClues || [], 2);
    gs.mediumHand = gs.mediumHand.concat(res.drawn);
    gs.deckClues = res.nextDeck;
    gs.discardClues = res.nextDiscard;
    gs.mediumInsightUsed = true;
    M.app.modal = null;
    M.state.persistGameState();
    M.ui.render();
  }

  function activateOccultTrance() {
    const gs = M.app.gameState;
    if (
      !gs ||
      gs.occultTranceUsed ||
      !gs.modifiers.enableWingCurses ||
      !(gs.activeWingIds || []).includes('pack-occult') ||
      gs.chosenClues.length === 0 ||
      gs.chosenClues.length > 3
    ) {
      return;
    }
    M.sound.playSelect();
    const discardSet = new Set(gs.chosenClues.map((c) => c.id));
    const discarded = gs.mediumHand.filter((c) => discardSet.has(c.id));
    const remain = gs.mediumHand.filter((c) => !discardSet.has(c.id));
    let deck = gs.deckClues.slice();
    let discard = (gs.discardClues || []).concat(discarded);

    const mDraw = drawClueCards(deck, discard, discarded.length);
    gs.mediumHand = remain.concat(mDraw.drawn);
    deck = mDraw.nextDeck;
    discard = mDraw.nextDiscard;

    if (gs.mode === 'standard') {
      const gDraw = drawClueCards(deck, discard, 1);
      gs.ghostHand = gs.ghostHand.concat(gDraw.drawn);
      deck = gDraw.nextDeck;
      discard = gDraw.nextDiscard;
    }

    gs.deckClues = deck;
    gs.discardClues = discard;
    gs.chosenClues = [];
    gs.occultTranceUsed = true;
    M.app.modal = null;
    M.state.persistGameState();
    M.ui.render();
  }

  function swapMediumSelected() {
    const gs = M.app.gameState;
    const avail = gs ? gs.roundMediumSwapsLeft || 0 : 0;
    if (!gs || avail <= 0 || gs.chosenClues.length === 0 || gs.chosenClues.length > avail) return;
    M.sound.playSelect();
    const swapIds = new Set(gs.chosenClues.map((c) => c.id));
    const discarded = gs.mediumHand.filter((c) => swapIds.has(c.id));
    const remain = gs.mediumHand.filter((c) => !swapIds.has(c.id));
    const drawRes = drawClueCards(
      gs.deckClues,
      (gs.discardClues || []).concat(discarded),
      discarded.length
    );
    gs.mediumHand = remain.concat(drawRes.drawn);
    gs.deckClues = drawRes.nextDeck;
    gs.discardClues = drawRes.nextDiscard;
    gs.chosenClues = [];
    gs.roundMediumSwapsLeft = Math.max(0, avail - discarded.length);
    M.app.modal = null;
    M.state.persistGameState();
    M.ui.render();
  }

  function widenMediumChannel() {
    const gs = M.app.gameState;
    if (
      !gs ||
      !gs.modifiers.enableRiskActions ||
      (gs.mediumChannelUsesLeft || 0) <= 0 ||
      gs.mediumChannelUsedThisRound ||
      gs.chosenClues.length === 0 ||
      gs.chosenClues.length > 3
    ) {
      return;
    }
    M.sound.playSelect();
    const swapIds = new Set(gs.chosenClues.map((c) => c.id));
    const discarded = gs.mediumHand.filter((c) => swapIds.has(c.id));
    const remain = gs.mediumHand.filter((c) => !swapIds.has(c.id));
    const drawRes = drawClueCards(
      gs.deckClues,
      (gs.discardClues || []).concat(discarded),
      discarded.length
    );
    gs.mediumHand = remain.concat(drawRes.drawn);
    gs.deckClues = drawRes.nextDeck;
    gs.discardClues = drawRes.nextDiscard;
    gs.chosenClues = [];
    gs.mediumChannelUsesLeft = Math.max(0, (gs.mediumChannelUsesLeft || 0) - 1);
    gs.mediumChannelUsedThisRound = true;
    if (gs.mode === 'standard') {
      gs.roundGhostSwapsLeft = (gs.roundGhostSwapsLeft || 0) + 2;
      if (!Array.isArray(gs.roundGhostSwapTags)) gs.roundGhostSwapTags = [];
      if (!gs.roundGhostSwapTags.includes('channel')) gs.roundGhostSwapTags.push('channel');
    }
    M.app.modal = null;
    M.state.persistGameState();
    M.ui.render();
  }

  function openDeckCache() {
    const gs = M.app.gameState;
    if (!gs || (gs.pendingMediumCacheCount || 0) <= 0 || gs.activeDeckCache) return;
    M.sound.playSelect();
    const peekRes = drawClueCards(gs.deckClues, gs.discardClues || [], 3);
    if (peekRes.drawn.length === 0) return;
    gs.activeDeckCache = peekRes.drawn;
    gs.deckClues = peekRes.nextDeck;
    gs.discardClues = peekRes.nextDiscard;
    gs.chosenClues = gs.chosenClues.slice(0, 1);
    M.app.selectedCacheCardId = peekRes.drawn[0].id;
    M.state.persistGameState();
    M.ui.render();
  }

  function confirmDeckCacheSwap() {
    const gs = M.app.gameState;
    if (!gs || !Array.isArray(gs.activeDeckCache) || gs.activeDeckCache.length === 0) return;
    const pickedCache = gs.activeDeckCache.find((c) => c.id === M.app.selectedCacheCardId);
    if (!pickedCache || gs.chosenClues.length !== 1) return;
    M.sound.playSeal();
    const handDrop = gs.chosenClues[0];
    const remainingCache = gs.activeDeckCache.filter((c) => c.id !== pickedCache.id);
    gs.mediumHand = gs.mediumHand.filter((c) => c.id !== handDrop.id).concat(pickedCache);
    gs.discardClues = (gs.discardClues || []).concat(handDrop);
    gs.deckClues = remainingCache.concat(gs.deckClues);
    gs.activeDeckCache = null;
    gs.chosenClues = [];
    gs.pendingMediumCacheCount = Math.max(0, (gs.pendingMediumCacheCount || 0) - 1);
    M.app.selectedCacheCardId = null;
    M.app.modal = null;
    M.state.persistGameState();
    M.ui.render();
  }

  function skipDeckCache(silent) {
    const gs = M.app.gameState;
    if (!gs || !Array.isArray(gs.activeDeckCache)) return;
    if (!silent) M.sound.playClick();
    gs.deckClues = gs.activeDeckCache.concat(gs.deckClues);
    gs.activeDeckCache = null;
    M.app.selectedCacheCardId = null;
    if (!silent) {
      M.state.persistGameState();
      M.ui.render();
    }
  }

  function swapGhostSelected() {
    const gs = M.app.gameState;
    const avail = gs ? gs.roundGhostSwapsLeft || 0 : 0;
    const chosen = gs && Array.isArray(gs.ghostChosenClues) ? gs.ghostChosenClues : [];
    if (!gs || avail <= 0 || chosen.length === 0 || chosen.length > avail) return;
    M.sound.playSelect();
    const swapIds = new Set(chosen.map((c) => c.id));
    const discarded = gs.ghostHand.filter((c) => swapIds.has(c.id));
    const remain = gs.ghostHand.filter((c) => !swapIds.has(c.id));
    const drawRes = drawClueCards(
      gs.deckClues,
      (gs.discardClues || []).concat(discarded),
      discarded.length
    );
    gs.ghostHand = remain.concat(drawRes.drawn);
    gs.deckClues = drawRes.nextDeck;
    gs.discardClues = drawRes.nextDiscard;
    gs.ghostChosenClues = [];
    gs.roundGhostSwapsLeft = Math.max(0, avail - discarded.length);
    M.app.modal = null;
    M.state.persistGameState();
    M.ui.render();
  }

  function triggerWallCollapse() {
    const gs = M.app.gameState;
    if (
      !gs ||
      gs.mode !== 'standard' ||
      !gs.modifiers.enableRiskActions ||
      gs.ghostWallCollapseUsed ||
      gs.ghostHand.length === 0
    ) {
      return;
    }
    M.sound.playLoss();
    const discarded = gs.ghostHand.slice();
    const drawRes = drawClueCards(gs.deckClues, (gs.discardClues || []).concat(discarded), 5);
    gs.ghostHand = drawRes.drawn;
    gs.deckClues = drawRes.nextDeck;
    gs.discardClues = drawRes.nextDiscard;
    gs.ghostChosenClues = [];
    gs.ghostWallCollapseUsed = true;
    gs.wallCollapseThisRound = true;
    M.app.modal = null;
    M.state.persistGameState();
    M.ui.render();
  }

  function completeVision(extraClues, usedIllusion, stolenClueId) {
    const gs = M.app.gameState;
    if (!gs) return;
    const isFeverActive = Boolean(gs.medicalFeverPending);
    const isChannelPenalty = gs.mode === 'duo' && Boolean(gs.mediumChannelUsedThisRound);
    const isWallCollapse = Boolean(gs.wallCollapseThisRound);

    let finalChosen = gs.chosenClues.slice();
    let stolenCard = null;
    if (stolenClueId) {
      stolenCard = finalChosen.find((c) => c.id === stolenClueId) || null;
      if (stolenCard) {
        finalChosen = finalChosen.filter((c) => c.id !== stolenClueId);
        gs.mediumHand = gs.mediumHand.filter((c) => c.id !== stolenClueId);
        gs.ghostHand = gs.ghostHand.concat(stolenCard);
        gs.chosenClues = finalChosen;
      }
    }

    const visionCtx = { overrideDuration: null };
    M.registry.runHook(gs, 'onCompleteVision', visionCtx);

    const baseDuration =
      visionCtx.overrideDuration !== null
        ? visionCtx.overrideDuration
        : gs.modifiers.blitzTimer
        ? Math.max(30, 60 - gs.lostCount * 10)
        : M.app.timerPreset;
    const initialDuration =
      visionCtx.overrideDuration !== null
        ? visionCtx.overrideDuration
        : computeEffectiveHuntDuration(baseDuration, {
            feverActive: isFeverActive,
            channelPenaltyActive: isChannelPenalty,
            wallCollapseActive: isWallCollapse,
          });
    const revealed = shuffleArray(finalChosen.concat(extraClues));
    const now = Date.now();

    gs.revealedClues = revealed;
    gs.visionStep = null;
    gs.ghostChosenClues = gs.mode === 'standard' ? extraClues : [];
    gs.duoSpiritClue = gs.mode === 'duo' ? extraClues[0] || null : null;
    gs.stolenClueThisRound = stolenCard;
    gs.ghostIllusionUsed = gs.ghostIllusionUsed || Boolean(usedIllusion);
    gs.ghostIllusionActive = false;
    gs.medicalFeverPending = false;
    gs.roundEventBanners = [];
    gs.huntProgress = {
      selectedRoomId: null,
      selectedDecoyClueId: null,
      timerDuration: initialDuration,
      timerSeconds: initialDuration,
      timerRunning: true,
      timerEndsAt: now + initialDuration * 1000,
      resultRevealed: false,
      lastResultCorrect: null,
      violationTriggered: false,
      tg06UnsealPending: false,
      tg06UnsealedRoomId: null,
      feverActive: isFeverActive,
      channelPenaltyActive: isChannelPenalty,
      wallCollapseActive: isWallCollapse,
    };
    gs.phase = 'hunt';

    M.app.modal = null;
    M.app.stolenClueId = null;
    M.app.tg06UnsealRoomId = null;
    M.app.huntRevealAnim = true;
    M.sound.playFlip();
    M.state.persistGameState();
    M.ui.render();
    setTimeout(() => {
      M.app.huntRevealAnim = false;
    }, 900);
  }

  function confirmHuntGuess() {
    const gs = M.app.gameState;
    if (!gs || !gs.huntProgress || !gs.huntProgress.selectedRoomId || !gs.currentHideout) return;
    M.app.modal = null;

    const confirmCtx = {
      isCorrect: gs.huntProgress.selectedRoomId === gs.currentHideout.roomId,
      unsealPending: false,
    };
    M.registry.runHook(gs, 'onHuntConfirm', confirmCtx);

    const sealedRooms = gs.rooms.filter((r) => r.status === 'sealed');
    if (confirmCtx.unsealPending && sealedRooms.length > 0) {
      M.app.tg06UnsealRoomId = sealedRooms[0].id;
    }

    gs.huntProgress.timerRunning = false;
    gs.huntProgress.timerEndsAt = null;
    gs.huntProgress.resultRevealed = true;
    gs.huntProgress.lastResultCorrect = confirmCtx.isCorrect;
    gs.huntProgress.violationTriggered = false;
    gs.huntProgress.tg06UnsealPending = confirmCtx.unsealPending;

    if (confirmCtx.isCorrect) M.sound.playSeal();
    else M.sound.playLoss();

    M.state.persistGameState();
    M.ui.render();
  }

  function triggerTelegramViolation() {
    const gs = M.app.gameState;
    if (!gs || !gs.huntProgress || !gs.currentHideout) return;
    M.app.modal = null;
    const hasTg06 = M.telegrams.hasActive(gs, 'tg-06');
    const sealedRooms = gs.rooms.filter((r) => r.status === 'sealed');
    const unsealPending = hasTg06 && sealedRooms.length > 0;
    if (unsealPending) {
      M.app.tg06UnsealRoomId = sealedRooms[0].id;
    }

    gs.huntProgress.timerRunning = false;
    gs.huntProgress.timerEndsAt = null;
    gs.huntProgress.resultRevealed = true;
    gs.huntProgress.lastResultCorrect = false;
    gs.huntProgress.violationTriggered = true;
    gs.huntProgress.tg06UnsealPending = unsealPending;
    M.sound.playLoss();
    M.state.persistGameState();
    M.ui.render();
  }

  function resolveHunt() {
    const gs = M.app.gameState;
    const app = M.app;
    if (!gs || !gs.huntProgress) return;
    M.sound.playClick();

    const guessedRoomId = gs.huntProgress.selectedRoomId || (gs.currentHideout && gs.currentHideout.roomId);
    const isCorrect = Boolean(gs.huntProgress.lastResultCorrect);
    const hideoutRoomId = (gs.currentHideout && gs.currentHideout.roomId) || guessedRoomId;
    const hideoutRoom = gs.rooms.find((r) => r.id === hideoutRoomId);
    const violationTriggered = Boolean(gs.huntProgress.violationTriggered);

    const ctx = {
      app,
      isCorrect,
      hideoutRoom,
      updatedRooms: gs.rooms.map((r) =>
        r.id === hideoutRoomId ? Object.assign({}, r, { status: isCorrect ? 'sealed' : 'lost' }) : r
      ),
      remainingHideouts: gs.hideoutCards.filter(
        (h) => !gs.currentHideout || h.id !== gs.currentHideout.id
      ),
      newSealed: isCorrect ? gs.sealedCount + 1 : gs.sealedCount,
      newLost: !isCorrect ? gs.lostCount + 1 : gs.lostCount,
      winner: null,
      nextFever: false,
      nextFog: gs.foggedRoomId || null,
      nextBanners: [],
      nextDeck: gs.deckClues.slice(),
      nextDiscard: (gs.discardClues || []).slice(),
      nextMediumHand: gs.mediumHand.slice(),
      nextGhostHand: gs.ghostHand.slice(),
      nextPendingMediumSwaps: gs.pendingMediumSwaps || 0,
      nextPendingGhostSwaps: gs.pendingGhostSwaps || 0,
      nextPendingGhostBonusDraw: gs.pendingGhostBonusDraw || 0,
      nextPendingMediumCacheCount: gs.pendingMediumCacheCount || 0,
      historyEntry: null,
    };

    M.registry.runHook(gs, 'onHuntResolveBeforeWinCheck', ctx);

    const ed = M.state.getActiveEdition(gs.version);
    ctx.winner =
      ed && typeof ed.checkWinCondition === 'function'
        ? ed.checkWinCondition(gs, ctx.updatedRooms, ctx.newSealed, ctx.newLost)
        : ctx.newSealed >= 5
        ? 'hunters'
        : ctx.newLost >= 5
        ? 'ghost'
        : null;

    M.registry.runHook(gs, 'onHuntResolveEffects', ctx);

    const extraList =
      gs.mode === 'duo'
        ? gs.duoSpiritClue
          ? [gs.duoSpiritClue]
          : []
        : gs.ghostChosenClues.slice();

    ctx.historyEntry = {
      round: gs.currentRound,
      mediumClues: gs.chosenClues.slice(),
      extraClues: extraList,
      revealedClues: gs.revealedClues.slice(),
      targetRoomId: hideoutRoomId,
      guessedRoomId,
      isCorrect,
      telegramNumbers: [],
      stolenClue: gs.stolenClueThisRound || null,
      violationTriggered,
    };

    M.registry.runHook(gs, 'onHuntResolveAfterWinCheck', ctx);
    gs.roundHistory.push(ctx.historyEntry);

    gs.rooms = ctx.updatedRooms;
    gs.hideoutCards = ctx.remainingHideouts;
    gs.sealedCount = ctx.newSealed;
    gs.lostCount = ctx.newLost;
    gs.winner = ctx.winner;
    gs.deckClues = ctx.nextDeck;
    gs.discardClues = ctx.nextDiscard;
    gs.mediumHand = ctx.nextMediumHand;
    gs.ghostHand = ctx.nextGhostHand;
    gs.pendingMediumSwaps = ctx.nextPendingMediumSwaps;
    gs.pendingGhostSwaps = ctx.nextPendingGhostSwaps;
    gs.pendingGhostBonusDraw = ctx.nextPendingGhostBonusDraw;
    gs.pendingMediumCacheCount = ctx.nextPendingMediumCacheCount;
    gs.huntProgress = null;
    gs.ghostChosenClues = [];
    gs.ghostIllusionActive = false;
    gs.duoSpiritClue = null;
    gs.stolenClueThisRound = null;
    gs.medicalFeverPending = ctx.nextFever;
    gs.foggedRoomId = ctx.nextFog;
    gs.roundEventBanners = ctx.nextBanners;
    gs.phase = ctx.winner ? 'gameover' : 'respite';
    app.tg06UnsealRoomId = null;

    M.state.persistGameState();
    M.wakeLockMgr.sync();
    M.ui.render();

    if (ctx.winner === 'hunters' && app.confettiShownForRound !== gs.currentRound) {
      app.confettiShownForRound = gs.currentRound;
      M.launchConfetti();
    }
  }

  function completeRespite() {
    const gs = M.app.gameState;
    if (!gs) return;
    M.sound.playClick();

    const usedIds = new Set(gs.revealedClues.map((c) => c.id));
    const remMedium = gs.mediumHand.filter((c) => !usedIds.has(c.id));
    const remGhost = gs.ghostHand.filter((c) => !usedIds.has(c.id));
    let deck = gs.deckClues.filter((c) => !usedIds.has(c.id));
    const cleanDiscard = (gs.discardClues || []).filter((c) => !usedIds.has(c.id));
    const existingDiscardIds = new Set(cleanDiscard.map((c) => c.id));
    let discard = cleanDiscard.concat(
      gs.revealedClues.filter((c) => !existingDiscardIds.has(c.id))
    );

    const mDraw = drawClueCards(deck, discard, 2);
    gs.mediumHand = remMedium.concat(mDraw.drawn);
    deck = mDraw.nextDeck;
    discard = mDraw.nextDiscard;

    let nextGhost = remGhost;
    if (gs.mode === 'standard') {
      const drawCtx = { ghostDrawCount: Math.max(0, 5 - remGhost.length) };
      M.registry.runHook(gs, 'onRespiteGhostDraw', drawCtx);
      if (drawCtx.ghostDrawCount > 0) {
        const gDraw = drawClueCards(deck, discard, drawCtx.ghostDrawCount);
        nextGhost = remGhost.concat(gDraw.drawn);
        deck = gDraw.nextDeck;
        discard = gDraw.nextDiscard;
      }
      const bonusGhost = gs.pendingGhostBonusDraw || 0;
      if (bonusGhost > 0) {
        const gBonus = drawClueCards(deck, discard, bonusGhost);
        nextGhost = nextGhost.concat(gBonus.drawn);
        deck = gBonus.nextDeck;
        discard = gBonus.nextDiscard;
      }
    }

    gs.currentRound += 1;
    gs.ghostHand = nextGhost;
    gs.pendingGhostBonusDraw = 0;
    gs.deckClues = deck;
    gs.discardClues = discard;
    gs.chosenClues = [];
    gs.revealedClues = [];
    gs.duoSpiritClue = null;
    gs.currentHideout = null;
    gs.visionStep = null;
    gs.ghostChosenClues = [];
    gs.ghostIllusionActive = false;
    gs.huntProgress = null;
    gs.pendingSpyTelegramChoice = false;
    gs.stolenClueThisRound = null;
    gs.phase = 'setup';

    M.app.spyRespiteUnlocked = false;
    M.app.spyPickedTelegramId = null;
    M.app.spyDiscardSecond = false;
    M.state.persistGameState();
    M.ui.render();
  }

  function updateTimerDOM(sec, total) {
    const digitsEl = document.getElementById('hunt-timer-digits');
    if (digitsEl) {
      digitsEl.textContent = sec === 0 ? M.state.T().timesUp : formatTime(sec);
      digitsEl.className = 'timer-digits tabular-nums' + (sec === 0 ? ' up' : sec < 30 ? ' low' : '');
    }
    const barEl = document.getElementById('hunt-timer-bar');
    if (barEl && total > 0) {
      const pct = Math.max(0, Math.min(100, (sec / total) * 100));
      barEl.style.transform = 'scaleX(' + (pct / 100).toFixed(4) + ')';
      barEl.className = 'timer-bar-fill' + (sec === 0 ? ' up' : sec < 30 ? ' low' : '');
    }
  }

  function syncHuntTimerTick() {
    const gs = M.app && M.app.gameState;
    if (!gs || gs.phase !== 'hunt' || !gs.huntProgress) return;
    const hp = gs.huntProgress;
    if (!hp.timerRunning || hp.resultRevealed) return;

    const prev = hp.timerSeconds;
    const next = computeHuntRemaining(hp);
    if (next !== prev) {
      hp.timerSeconds = next;
      if (next === 0) {
        hp.timerRunning = false;
        hp.timerEndsAt = null;
        if (prev > 0) M.sound.playTimerEnd();
        M.state.persistGameState();
        M.ui.render();
        return;
      }
      M.state.persistGameState();
      updateTimerDOM(next, hp.timerDuration || 120);
    }
  }

  M.engine = {
    drawClueCards,
    computeEffectiveHuntDuration,
    computeHuntRemaining,
    startNewGame,
    advanceToVision,
    replenishHands,
    majorTelegramSwap,
    resolveTelegramConflict,
    spyPlayTelegram,
    activateMediumInsight,
    activateOccultTrance,
    swapMediumSelected,
    widenMediumChannel,
    openDeckCache,
    confirmDeckCacheSwap,
    skipDeckCache,
    swapGhostSelected,
    triggerWallCollapse,
    completeVision,
    confirmHuntGuess,
    triggerTelegramViolation,
    resolveHunt,
    completeRespite,
    syncHuntTimerTick,
  };
})(window);
