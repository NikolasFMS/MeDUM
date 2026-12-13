/* ==========================================================================
   Edition: «Медиум: Тайны советов» / Маяковский-404 (secrets)
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});

  M.registry.registerEdition({
    id: 'secrets',
    order: 2,
    themeKey: 'secrets',
    rulesDefaultTab: 'secrets',
    icon: 'star',
    defaultModifiers: {
      enableTelegrams: true,
    },

    getDefaultPackConfig() {
      const DATA = root.MEDIUM_DATA;
      if (DATA && typeof DATA.getDefaultPackConfigForVersion === 'function') {
        return DATA.getDefaultPackConfigForVersion('secrets');
      }
      return (DATA && DATA.DEFAULT_SECRETS_PACK_CONFIG) || (DATA && DATA.DEFAULT_PACK_CONFIG);
    },

    getSetupLabels(t) {
      return {
        subtitle: t.secretsSetupSubtitle,
        standardDesc: t.secretsStandardDesc,
        duoDesc: t.secretsDuoDesc,
        diffLabel: t.secretsLocationsSideLabel,
        silverTitle: t.secretsSideA,
        silverDesc: t.secretsSideADesc,
        goldTitle: t.secretsSideB,
        goldDesc: t.secretsSideBDesc,
        mixedTitle: t.secretsSideMixed,
        roomsLabel: t.locationsCount,
        artsLabel: t.hooksCount,
        artsTabLabel: t.hooksCount,
      };
    },

    getTerms(lang, t) {
      if (lang === 'ru') {
        return {
          editionId: 'secrets',
          isSecrets: true,
          mediumRole: 'Майор',
          ghostRole: 'Шпион',
          huntersRole: 'Пионеры',
          sealed: 'Обесшпионенная среда',
          lost: 'Закрыто на учёт',
          startVision: 'Начать Наблюдение',
          showPlan: 'План Маяковского-404',
          visionStep1: 'Ход Майора',
          mediumSecretTitle: 'Карта направления',
          mediumPrivacyDesc: 'Карта направления и рука Майора.',
          mediumHand: 'Подсказки Майора',
          passToGhost: 'Передать Шпиону',
          ghostStep2: 'Ход Шпиона',
          ghostSecretTitle: 'Целевая локация',
          ghostPrivacyDesc: 'Подсказки Майора и рука Шпиона.',
          mediumSummary: 'Подсказки Майора',
          ghostHandPrompt: 'Выберите 1 ложную подсказку:',
          huntPhase: 'Фаза II • Перехват',
          hunterDiscussion: 'Совещание пионеров',
          hunterPrompt: 'Пионеры обсуждают подсказки и выбирают локацию.',
          selectRoomPrompt: 'Выберите локацию, на которую указал Майор:',
          confirmHuntTitle: 'Утвердить выбор локации?',
          confirmHuntText: 'После подтверждения будет вскрыта карта направления.',
          checkHideoutBadge: 'Проверка карты направления',
          secretWas: 'Целевая локация была:',
          hunterPicked: 'Пионеры выбрали:',
          sealedResult: 'Локация отмечена как «Обесшпионенная среда»! Карта зацепки перевёрнута, направление убрано.',
          lostResult: 'Целевая локация «Закрыта на учёт»! Шпион перехватил след, зацепка убрана.',
          respitePhase: 'Фаза III • Доклад',
          respiteDesc: 'Выложенные подсказки уходят в сброс. Майор добирает 2 карты, Шпион — до 5 карт на руке.',
          respiteDescTelegrams: 'Выложенные подсказки уходят в сброс. Майор добирает 2 карты, Шпион — 1 карту (по правилам с телеграммами).',
          respiteDescDuo: 'Выложенные подсказки уходят в сброс. Майор добирает 2 новые карты из колоды.',
          victoryHunters: 'Победа пионеров и майора',
          victoryGhost: 'Победа шпиона',
          ghostBanished: 'Шпион депортирован из Маяковского-404!',
          huntersLost: 'Чертежи гравицаппы похищены!',
          victoryDesc: 'Вы обеспечили 5 «Обесшпионенных сред» и сорвали диверсию империалистического агента.',
          defeatDesc: '5 локаций «Закрыты на учёт». Шпион замел следы и скрылся с секретными чертежами.',
          duoVictoryDesc: 'Майор и Пионер успешно очистили нужное число локаций в Маяковском-404.',
          duoDefeatDesc: 'Осталось слишком мало открытых локаций, чтобы завершить операцию.',
          mediumCardTag: 'Майор',
          ghostCardTag: 'Шпион',
          duoSpiritCardLabel: 'Подсказка из колоды',
        };
      }
      return {
        editionId: 'secrets',
        isSecrets: true,
        mediumRole: 'Major',
        ghostRole: 'Spy',
        huntersRole: 'Pioneers',
        sealed: 'De-Spied Zone',
        lost: 'Closed for Audit',
        startVision: 'Start Observation',
        showPlan: 'Mayakovsky-404 Map',
        visionStep1: 'Major’s Turn',
        mediumSecretTitle: 'Direction',
        mediumPrivacyDesc: 'Direction card and Major’s hand.',
        mediumHand: 'Major’s Hand',
        passToGhost: 'Pass to Spy',
        ghostStep2: 'Spy’s Turn',
        ghostSecretTitle: 'Target Location',
        ghostPrivacyDesc: 'Major’s clues and Spy’s hand.',
        mediumSummary: 'Major’s Clues',
        ghostHandPrompt: 'Select 1 decoy clue:',
        huntPhase: 'Phase II • Interception',
        hunterDiscussion: 'Pioneer Discussion',
        hunterPrompt: 'Pioneers discuss clues and choose a location.',
        selectRoomPrompt: 'Select the location the Major is pointing to:',
        confirmHuntTitle: 'Lock In Choice?',
        confirmHuntText: 'Confirming will reveal the direction card for this round.',
        checkHideoutBadge: 'Checking Direction Card',
        secretWas: 'The target location was:',
        hunterPicked: 'Pioneers chose:',
        sealedResult: 'Marked as a “De-Spied Zone”! Hook cleared and direction card removed.',
        lostResult: 'Target location is “Closed for Audit”! The Spy slipped past the Pioneers.',
        respitePhase: 'Phase III • Debrief',
        respiteDesc: 'Revealed clues are discarded. Major draws 2 clues; Spy refills hand to 5.',
        respiteDescTelegrams: 'Revealed clues are discarded. Major draws 2 clues; Spy draws 1 clue (Telegrams rule).',
        respiteDescDuo: 'Revealed clues are discarded. Major draws 2 new clues from the deck.',
        victoryHunters: 'Pioneers & Major Victory',
        victoryGhost: 'Spy Victory',
        ghostBanished: 'The Spy has been deported!',
        huntersLost: 'Gravitsappa blueprints stolen!',
        victoryDesc: 'You secured 5 De-Spied Zones and foiled the imperialist conspiracy in Mayakovsky-404.',
        defeatDesc: '5 locations were Closed for Audit. The Spy escaped with the classified blueprints.',
        duoVictoryDesc: 'Major and Pioneer secured the target number of locations in Mayakovsky-404.',
        duoDefeatDesc: 'Too few active locations remain to complete the operation.',
        mediumCardTag: 'Major',
        ghostCardTag: 'Spy',
        duoSpiritCardLabel: 'Deck Decoy',
      };
    },

    getStatusBadges(gs, t, lang) {
      const out = [];
      if (gs.rooms.some((r) => r.level === 'advanced')) {
        out.push({ label: lang === 'ru' ? 'Локации 13–24' : 'Locs 13–24', cls: 'emerald' });
      }
      if (gs.artifacts && gs.artifacts.some((a) => a.symbol === 'dossier' || a.id.startsWith('sec-inf-'))) {
        out.push({ label: t.secretsHookInformants, cls: '' });
      }
      return out;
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
