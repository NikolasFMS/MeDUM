/* ==========================================================================
   Mechanic Module: Urgent Telegrams (tg-01 .. tg-10)
   Can be enabled in any game edition that supports Standard mode.
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  const { shuffleArray, countLocationWords } = M.utils;

  function areTelegramsEnabled(gs) {
    if (!gs || gs.mode !== 'standard') return false;
    return Boolean(
      (gs.modifiers && gs.modifiers.enableTelegrams) ||
        (gs.version === 'secrets' && gs.secretsConfig && gs.secretsConfig.enableTelegrams)
    );
  }

  function hasActive(gs, tgId) {
    return Boolean(gs && Array.isArray(gs.activeTelegrams) && gs.activeTelegrams.some((x) => x.id === tgId));
  }

  function drawTelegramCards(deck, discard, count) {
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

  function evaluateMediumClueRules(gs, chosenCluesOrRoomName, langOrT) {
    const lang = typeof langOrT === 'string' ? langOrT : (M.app && M.app.lang) || 'ru';
    const t = typeof langOrT === 'object' && langOrT ? langOrT : M.state.T();
    const chosen = Array.isArray(chosenCluesOrRoomName) ? chosenCluesOrRoomName : gs.chosenClues || [];
    const targetRoom = gs.currentHideout
      ? gs.rooms.find((r) => r.id === gs.currentHideout.roomId)
      : null;
    const roomName =
      typeof chosenCluesOrRoomName === 'string'
        ? chosenCluesOrRoomName
        : targetRoom
        ? M.state.getRoomName(targetRoom, gs.difficulty)
        : '';

    const hasTg01 = hasActive(gs, 'tg-01');
    const hasTg02 = hasActive(gs, 'tg-02');
    const hasTg03 = hasActive(gs, 'tg-03');
    const isLabyrinth =
      Boolean(gs.modifiers && gs.modifiers.enableRoomProperties && targetRoom && M.roomTraits) &&
      M.roomTraits.getRoomTrait(targetRoom) === 'labyrinth';

    const handLen = (gs.mediumHand || []).length;
    const locWordCount = Math.max(1, countLocationWords(roomName));
    const tg01Count = Math.min(4, handLen);
    const tg02Count = Math.min(locWordCount, handLen);

    let minClues = 1;
    let maxClues = isLabyrinth ? Math.min(3, handLen) : handLen;
    let ok = chosen.length >= 1 && chosen.length <= maxClues;
    const notes = [];

    if (isLabyrinth) {
      notes.push(
        lang === 'ru'
          ? 'Свойство комнаты «Лабиринт»: выберите не более 3 подсказок.'
          : 'Labyrinth room trait: select at most 3 clues.'
      );
    }

    if (hasTg01 && hasTg02) {
      minClues = Math.min(tg01Count, tg02Count);
      maxClues = Math.max(tg01Count, tg02Count);
      ok = chosen.length === tg01Count || chosen.length === tg02Count;
      notes.push(
        (t.tg01Requirement || (lang === 'ru' ? 'Ровно 4 подсказки' : 'Exactly 4 clues')) +
          ' / ' +
          (t.tg02Requirement || (lang === 'ru' ? 'По числу слов:' : 'Word count:')) +
          ' ' +
          tg02Count
      );
    } else if (hasTg01) {
      minClues = tg01Count;
      maxClues = tg01Count;
      ok = chosen.length === tg01Count;
      notes.push(
        t.tg01Requirement ||
          (lang === 'ru'
            ? 'Телеграмма №1: нужно выбрать ровно ' + tg01Count + ' подсказки.'
            : 'Telegram #1: select exactly ' + tg01Count + ' clues.')
      );
    } else if (hasTg02) {
      minClues = tg02Count;
      maxClues = tg02Count;
      ok = chosen.length === tg02Count;
      notes.push(
        (t.tg02Requirement || (lang === 'ru' ? 'Телеграмма №2: выберите ровно' : 'Telegram #2: select exactly')) +
          ' ' +
          tg02Count +
          ' ' +
          (t.tg02WordsSuffix || (lang === 'ru' ? 'подск.' : 'clue(s)'))
      );
    }

    if (hasTg03 && handLen >= 2) {
      if (minClues < 2) minClues = 2;
      if (chosen.length < 2) ok = false;
      notes.push(
        t.tg03Requirement ||
          (lang === 'ru'
            ? 'Телеграмма №3: выберите минимум 2 подсказки (Шпион украдёт одну).'
            : 'Telegram #3: select at least 2 clues (Spy will steal one).')
      );
    }

    const reason = ok
      ? ''
      : notes.length > 0
      ? notes.join(' ')
      : chosen.length === 0
      ? lang === 'ru'
        ? 'Выберите хотя бы 1 подсказку.'
        : 'Select at least 1 clue.'
      : lang === 'ru'
      ? 'Выбрано слишком много подсказок (макс. ' + maxClues + ').'
      : 'Too many clues selected (max ' + maxClues + ').';

    return { ok, minClues, maxClues, notes, reason };
  }

  function evaluateGhostRules(gs, chosenOrApp, stolenClueIdArg, langArg) {
    const lang = typeof langArg === 'string' ? langArg : (M.app && M.app.lang) || 'ru';
    const ghostChosen = Array.isArray(chosenOrApp) ? chosenOrApp : gs.ghostChosenClues || [];
    const stolenClueId =
      typeof stolenClueIdArg === 'string' || stolenClueIdArg === null
        ? stolenClueIdArg
        : chosenOrApp && typeof chosenOrApp === 'object' && !Array.isArray(chosenOrApp)
        ? chosenOrApp.stolenClueId
        : M.app && M.app.stolenClueId;

    const hasTg03 = hasActive(gs, 'tg-03');
    const hasTg04 = hasActive(gs, 'tg-04');
    const hasTg05 = hasActive(gs, 'tg-05');
    const hasTg06 = hasActive(gs, 'tg-06');
    const handLen = (gs.ghostHand || []).length;
    const majorCount = (gs.chosenClues || []).length;

    const isAutoDeckMode = !hasTg03 && (hasTg05 || hasTg06);
    const maxTg04 = Math.max(1, Math.min(majorCount || 1, handLen));

    let requiredGhostCount = 1;
    let maxGhostCount = 1;
    let ready = false;
    let reason = '';

    if (hasTg03) {
      requiredGhostCount = 0;
      maxGhostCount = 0;
      ready = majorCount <= 1 || Boolean(stolenClueId);
      if (!ready) {
        reason =
          lang === 'ru'
            ? 'Телеграмма №3: нажмите на 1 подсказку Майора выше, чтобы украсть её.'
            : 'Telegram #3: tap 1 of the Major’s clues above to steal it.';
      }
    } else if (isAutoDeckMode) {
      requiredGhostCount = 0;
      maxGhostCount = 0;
      ready = true;
    } else if (hasTg04) {
      requiredGhostCount = 1;
      maxGhostCount = maxTg04;
      ready = handLen === 0 || (ghostChosen.length >= 1 && ghostChosen.length <= maxTg04);
      if (!ready) {
        reason =
          lang === 'ru'
            ? 'Телеграмма №4: выберите от 1 до ' + maxTg04 + ' ложных подсказок.'
            : 'Telegram #4: select 1 to ' + maxTg04 + ' decoy clues.';
      }
    } else {
      requiredGhostCount = handLen === 0 ? 0 : gs.ghostIllusionActive ? Math.min(2, handLen) : 1;
      maxGhostCount = requiredGhostCount;
      ready = handLen === 0 || ghostChosen.length === requiredGhostCount;
      if (!ready) {
        reason =
          lang === 'ru'
            ? 'Выберите ровно ' + requiredGhostCount + ' ложную подсказку.'
            : 'Select exactly ' + requiredGhostCount + ' decoy clue(s).';
      }
    }

    return {
      ok: ready,
      ready,
      hasTg03,
      hasTg04,
      hasTg05,
      hasTg06,
      canSteal: hasTg03,
      autoFromDeck: isAutoDeckMode,
      isAutoDeckMode,
      requiredGhostCount,
      maxGhostCount,
      maxTg04,
      reason,
    };
  }

  M.registry.registerMechanic({
    id: 'telegrams',
    modifierKey: 'enableTelegrams',
    isEnabled: areTelegramsEnabled,

    getStatusBadges(gs, t) {
      const badges = [{ label: t.tabTelegramsList || 'Телеграммы', cls: 'red' }];
      if (gs.activeTelegrams && gs.activeTelegrams.length > 0) {
        gs.activeTelegrams.forEach((tg) => {
          badges.push({ label: '№' + tg.number, cls: 'red' });
        });
      }
      return badges;
    },

    countRoleActions(gs, role) {
      if (role === 'medium') {
        return !gs.majorTelegramSwapUsedThisRound && gs.mediumHand.length > 0 ? 1 : 0;
      }
      if (role === 'ghost') {
        return Array.isArray(gs.spyTelegramHand) && gs.spyTelegramHand.length > 0 ? 1 : 0;
      }
      return 0;
    },

    hooks: {
      onGameInit(gs) {
        const SECRETS = root.SECRETS_DATA;
        if (!SECRETS || !Array.isArray(SECRETS.SECRETS_TELEGRAMS)) return;
        const shuffled = shuffleArray(SECRETS.SECRETS_TELEGRAMS);
        gs.spyTelegramHand = shuffled.slice(0, 2);
        gs.telegramDeck = shuffled.slice(2);
        gs.telegramDiscard = [];
        gs.activeTelegrams = [];
        gs.majorTelegramSwapUsedThisRound = false;
        gs.pendingSpyTelegramChoice = false;
        gs.stolenClueThisRound = null;
      },

      onRoundStart(gs) {
        gs.majorTelegramSwapUsedThisRound = false;
        gs.stolenClueThisRound = null;
      },

      onCompleteVision(gs, ctx) {
        if (hasActive(gs, 'tg-10')) {
          ctx.overrideDuration = 60;
        }
      },

      onHuntConfirm(gs, ctx) {
        const hasTg09 = hasActive(gs, 'tg-09');
        const hasTg06 = hasActive(gs, 'tg-06');
        const decoyIds = new Set((gs.ghostChosenClues || []).map((c) => c.id));
        if (hasTg09 && decoyIds.size > 0) {
          ctx.isCorrect = ctx.isCorrect && decoyIds.has(gs.huntProgress.selectedDecoyClueId);
        }
        const sealedRooms = gs.rooms.filter((r) => r.status === 'sealed');
        ctx.unsealPending = !ctx.isCorrect && hasTg06 && sealedRooms.length > 0;
      },

      onHuntResolveBeforeWinCheck(gs, ctx) {
        if (gs.huntProgress.tg06UnsealPending && ctx.app.tg06UnsealRoomId) {
          const targetUnseal = ctx.updatedRooms.find(
            (r) => r.id === ctx.app.tg06UnsealRoomId && r.status === 'sealed'
          );
          if (targetUnseal) {
            ctx.updatedRooms = ctx.updatedRooms.map((r) =>
              r.id === targetUnseal.id ? Object.assign({}, r, { status: 'active' }) : r
            );
            ctx.newSealed = Math.max(0, ctx.newSealed - 1);
            if (!ctx.remainingHideouts.some((h) => h.roomId === targetUnseal.id)) {
              ctx.remainingHideouts = shuffleArray(
                ctx.remainingHideouts.concat({
                  id: 'hideout-' + targetUnseal.id,
                  roomId: targetUnseal.id,
                })
              );
            }
          }
        }
      },

      onHuntResolveAfterWinCheck(gs, ctx) {
        const usedTelegrams = (gs.activeTelegrams || []).slice();
        ctx.historyEntry.telegramNumbers = usedTelegrams.map((tg) => tg.number);
        if (usedTelegrams.length > 0) {
          gs.telegramDiscard = (gs.telegramDiscard || []).concat(usedTelegrams);
          gs.activeTelegrams = [];
        }
        const shouldPick =
          !ctx.winner &&
          ctx.isCorrect &&
          Array.isArray(gs.spyTelegramHand) &&
          gs.spyTelegramHand.length > 0;
        gs.pendingSpyTelegramChoice = Boolean(shouldPick);
        if (shouldPick) {
          ctx.app.spyRespiteUnlocked = false;
          ctx.app.spyPickedTelegramId = gs.spyTelegramHand[0].id;
          ctx.app.spyDiscardSecond = false;
        }
      },

      onRespiteGhostDraw(gs, ctx) {
        ctx.ghostDrawCount = 1;
      },
    },
  });

  M.telegrams = {
    areTelegramsEnabled,
    hasActive,
    drawTelegramCards,
    evaluateMediumClueRules,
    evaluateGhostRules,
  };
})(window);
