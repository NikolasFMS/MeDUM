/* ==========================================================================
   Edition: «Медиум: Покинутый особняк» (mansion)
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});

  M.registry.registerEdition({
    id: 'mansion',
    order: 1,
    themeKey: 'mansion',
    rulesDefaultTab: 'rules',
    icon: 'ghost',
    defaultModifiers: {
      enableTelegrams: false,
    },

    getDefaultPackConfig() {
      const DATA = root.MEDIUM_DATA;
      if (DATA && typeof DATA.getDefaultPackConfigForVersion === 'function') {
        return DATA.getDefaultPackConfigForVersion('mansion');
      }
      return DATA && DATA.DEFAULT_PACK_CONFIG;
    },

    getSetupLabels(t) {
      return {
        subtitle: t.setupPartySubtitle,
        standardDesc: t.standardDesc,
        duoDesc: t.duoDesc,
        diffLabel: t.roomDifficulty,
        silverTitle: t.silver,
        silverDesc: t.silverDesc,
        goldTitle: t.gold,
        goldDesc: t.goldDesc,
        mixedTitle: t.mixedDifficultyShort,
        roomsLabel: t.roomsCount,
        artsLabel: t.artifactsCount,
        artsTabLabel: t.artifactsTab,
      };
    },

    getTerms(lang, t) {
      return {
        editionId: 'mansion',
        isSecrets: false,
        mediumRole: t.mediumRole,
        ghostRole: t.ghostRole,
        huntersRole: lang === 'ru' ? 'Охотники' : 'Hunters',
        sealed: t.sealed,
        lost: t.lost,
        startVision: t.startVision,
        showPlan: t.showMansionPlan,
        visionStep1: t.visionStep1,
        mediumSecretTitle: t.mediumSecretTitle,
        mediumPrivacyDesc: t.mediumPrivacyDesc,
        mediumHand: t.mediumHand,
        passToGhost: t.passToGhost,
        ghostStep2: t.ghostStep2,
        ghostSecretTitle: t.ghostSecretTitle,
        ghostPrivacyDesc: t.ghostPrivacyDesc,
        mediumSummary: t.mediumSummary,
        ghostHandPrompt: t.ghostHandPrompt,
        huntPhase: t.huntPhase,
        hunterDiscussion: t.hunterDiscussion,
        hunterPrompt: t.hunterPrompt,
        selectRoomPrompt: t.selectRoomPrompt,
        confirmHuntTitle: t.confirmHuntTitle,
        confirmHuntText: t.confirmHuntText,
        checkHideoutBadge: t.checkHideoutBadge,
        secretWas: t.secretWas,
        hunterPicked: t.hunterPicked,
        sealedResult: t.sealedResult,
        lostResult: t.lostResult,
        respitePhase: t.respitePhase,
        respiteDesc: t.respiteDesc,
        respiteDescTelegrams:
          lang === 'ru'
            ? 'Сыгранные подсказки уходят в сброс. Медиум добирает 2 карты, а Призрак при игре с телеграммами берёт 1 карту.'
            : 'Played clues go to discard. Medium draws 2 cards, and Ghost draws 1 card while Telegrams are active.',
        respiteDescDuo: t.respiteDescDuo,
        victoryHunters: t.victoryHunters,
        victoryGhost: t.victoryGhost,
        ghostBanished: t.ghostBanished,
        huntersLost: t.huntersLost,
        victoryDesc: t.victoryDesc,
        defeatDesc: t.defeatDesc,
        duoVictoryDesc: t.duoVictoryDesc,
        duoDefeatDesc: t.duoDefeatDesc,
        mediumCardTag: t.mediumCardsTag,
        ghostCardTag: t.ghostCardTag,
        duoSpiritCardLabel: t.duoSpiritCardLabel,
      };
    },

    getStatusBadges() {
      return [];
    },

    checkWinCondition(gs, updatedRooms, newSealed, newLost) {
      const targetSealed = gs.targetSealedCount || 5;
      if (gs.mode === 'duo') {
        if (newSealed >= targetSealed) return 'hunters';
        const remActive = updatedRooms.filter((r) => r.status === 'active').length;
        if (newSealed + remActive < targetSealed) return 'duo_lost';
        return null;
      }
      if (newSealed >= 5) return 'hunters';
      if (newLost >= 5) return 'ghost';
      return null;
    },
  });
})(window);
