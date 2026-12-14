/* ==========================================================================
   Vision Screens (Step 2/4) — Privacy Seal, Right-Hand Action Dock &
   Bottom Swipe-Up Interactive Map Drawer Handle
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  M.ui = M.ui || {};

  function renderPrivacySeal(opts) {
    const { esc } = M.utils;
    const { ico } = M.icons;
    const isPurple = Boolean(opts.purple);
    const radius = 64;
    const circumference = (2 * Math.PI * radius).toFixed(2);

    return (
      '<div class="screen-fit">' +
      (opts.stepRail || '') +
      '<div class="privacy-stage">' +
      '<div class="privacy-role-label' + (isPurple ? ' purple' : '') + '">' + esc(opts.kicker) + '</div>' +
      '<h2 class="privacy-title">' + esc(opts.title) + '</h2>' +
      '<p class="privacy-hint">' + esc(opts.hint) + '</p>' +
      '<button type="button" class="seal-hold-btn' + (isPurple ? ' purple' : '') + '" id="privacy-hold-btn" data-hold-act="' + esc(opts.action) + '" data-circumference="' + circumference + '">' +
      '<svg class="seal-ring-svg" viewBox="0 0 140 140" aria-hidden="true">' +
      '<circle class="seal-ring-track" cx="70" cy="70" r="' + radius + '" />' +
      '<circle class="seal-ring-progress" id="privacy-ring-prog" cx="70" cy="70" r="' + radius + '" stroke-dasharray="' + circumference + '" stroke-dashoffset="' + circumference + '" />' +
      '</svg>' +
      ico(opts.icon || 'eye', 'xl') +
      '<span class="seal-hold-text">' + esc(opts.holdLabel) + '</span>' +
      '</button>' +
      '</div>' +
      '</div>'
    );
  }

  function renderSwipeMapBar(terms, lang) {
    const { esc } = M.utils;
    const { ico } = M.icons;
    return (
      '<button type="button" class="swipe-map-bar" id="swipe-map-handle" data-act="toggle-map-drawer" aria-label="' + esc(terms.showPlan) + '">' +
      '<span class="swipe-map-pill" aria-hidden="true"></span>' +
      '<span class="swipe-map-row">' +
      '<span class="swipe-map-left">' + ico('map', 'xs') + ' ' + esc(terms.showPlan) + '</span>' +
      '<span class="swipe-map-hint">' + esc(lang === 'ru' ? 'Свайп вверх' : 'Swipe up') + ' <span class="swipe-map-chevron">' + ico('swipeUp', 'xs') + '</span></span>' +
      '</span>' +
      '</button>'
    );
  }

  function renderVisionScreen() {
    const gs = M.app.gameState;
    const app = M.app;
    const t = M.state.T();
    const lang = app.lang;
    const terms = M.state.getBoxTerms(gs.version);
    const { esc } = M.utils;
    const { ico, artifactBadge } = M.icons;

    const targetRoom = gs.currentHideout
      ? gs.rooms.find((r) => r.id === gs.currentHideout.roomId)
      : null;
    const targetRoomName = targetRoom ? M.state.getRoomName(targetRoom, gs.difficulty) : '—';
    const targetArtObj = targetRoom ? M.state.getArtifactObj(gs, targetRoom.artifactId) : null;
    const targetArtName = targetRoom ? M.state.getArtifactName(targetRoom.artifactId, gs) : '';
    const holdLabel = lang === 'ru' ? 'Удерживайте' : 'Hold to unlock';
    const roundPrefix = (t.round || (lang === 'ru' ? 'Раунд' : 'Round')) + ' ' + gs.currentRound;

    // 1. Medium Privacy Seal
    if (gs.visionStep === 'medium_privacy') {
      return renderPrivacySeal({
        stepRail: M.ui.renderStepRail(2, 4, roundPrefix + ' · ' + terms.visionStep1, lang === 'ru' ? 'Этап 2 из 4' : 'Step 2 of 4'),
        kicker: terms.visionStep1,
        title: terms.mediumRole,
        hint:
          lang === 'ru'
            ? 'Передайте устройство. Другие игроки не должны смотреть на экран.'
            : 'Pass the device. Make sure other players cannot see the screen.',
        holdLabel,
        action: 'unlock-medium',
        icon: 'eye',
        purple: false,
      });
    }

    // 2. Ghost Privacy Seal
    if (gs.visionStep === 'ghost_privacy') {
      return renderPrivacySeal({
        stepRail: M.ui.renderStepRail(2, 4, roundPrefix + ' · ' + terms.ghostStep2, lang === 'ru' ? 'Этап 2 из 4' : 'Step 2 of 4'),
        kicker: terms.ghostStep2,
        title: terms.ghostRole,
        hint:
          lang === 'ru'
            ? 'Передайте устройство. Другие игроки не должны смотреть на экран.'
            : 'Pass the device. Make sure other players cannot see the screen.',
        holdLabel,
        action: 'unlock-ghost',
        icon: 'ghost',
        purple: true,
      });
    }

    const activeTelegrams = Array.isArray(gs.activeTelegrams) ? gs.activeTelegrams : [];

    // 3. Medium / Major Selection Screen (Right-Hand Action Dock + Bottom Swipe-Up Map)
    if (gs.visionStep === 'medium_select') {
      const ruleEval = M.telegrams.evaluateMediumClueRules(gs, gs.chosenClues, lang);
      const actionCount = M.registry.countRoleActions(gs, 'medium');
      const hasDeckCacheOpen = Array.isArray(gs.activeDeckCache) && gs.activeDeckCache.length > 0;
      const hasActions = actionCount > 0 || hasDeckCacheOpen;
      const needsReplenish = gs.mediumHand.length === 0;

      const cardsHtml = needsReplenish
        ? '<div class="info-block" style="grid-column:1/-1;text-align:center">' +
          '<div class="info-block-body">' + esc(lang === 'ru' ? 'На руке не осталось карт.' : 'No clue cards left in hand.') + '</div>' +
          '<button type="button" class="btn btn-sm btn-primary" data-act="replenish-hands">' + esc(lang === 'ru' ? 'Добрать карты' : 'Draw Cards') + '</button>' +
          '</div>'
        : gs.mediumHand
            .map((card) => {
              const idx = gs.chosenClues.findIndex((c) => c.id === card.id);
              const isSel = idx !== -1;
              return (
                '<button type="button" class="clue-card' + (isSel ? ' selected' : '') + '" data-act="toggle-medium-clue" data-id="' + esc(card.id) + '">' +
                (isSel ? '<span class="clue-card-num tabular-nums">' + (idx + 1) + '</span>' : '') +
                '<span>' + esc(M.state.getClueLabel(card)) + '</span>' +
                '</button>'
              );
            })
            .join('');

      const canProceed =
        !needsReplenish &&
        gs.chosenClues.length >= ruleEval.minClues &&
        gs.chosenClues.length <= ruleEval.maxClues &&
        ruleEval.ok;

      return (
        '<div class="screen-fit with-swipe-map">' +
        // Compact Target Strip (Right-side counter & Telegram trigger if active)
        '<div class="target-strip">' +
        '<div class="target-strip-info">' +
        '<div class="target-kicker">' + esc(terms.mediumSecretTitle) + (targetRoom && targetRoom.code ? ' · ' + esc(targetRoom.code) : '') + '</div>' +
        '<div class="target-room-title">' + esc(targetRoomName) + '</div>' +
        '<div class="target-art-line">' +
        (targetRoom ? artifactBadge(targetRoom.artifactId, targetArtObj && targetArtObj.symbol) : '') +
        '<span>' + esc(targetArtName) + '</span>' +
        '</div>' +
        '</div>' +
        '<div class="target-right-meta">' +
        '<span class="target-counter tabular-nums">' +
        gs.chosenClues.length + '/' + (ruleEval.maxClues === 99 ? gs.mediumHand.length : ruleEval.maxClues) +
        '</span>' +
        (activeTelegrams.length > 0
          ? '<button type="button" class="hud-action-btn red" data-act="open-effects" aria-label="' + esc(lang === 'ru' ? 'Телеграммы' : 'Telegrams') + '">' +
            ico('zap', 'xs') + ' <span class="tabular-nums">' + activeTelegrams.length + '</span>' +
            '</button>'
          : '') +
        '</div>' +
        '</div>' +

        (app.visionWarning
          ? '<div class="inline-warn">' + esc(app.visionWarning) + '</div>'
          : !ruleEval.ok && gs.chosenClues.length > 0
          ? '<div class="inline-warn">' + esc(ruleEval.reason) + '</div>'
          : '') +

        // Hand Grid filling center viewport
        '<div class="clue-hand-grid">' + cardsHtml + '</div>' +

        // Right-Hand Ergonomic Dock: Lock (Left) + Confirm (Center-Right) + Actions (Far Right Thumb!)
        '<div class="dock-bar">' +
        '<button type="button" class="btn btn-sec btn-icon" data-act="lock-privacy" aria-label="' + esc(lang === 'ru' ? 'Скрыть экран' : 'Hide screen') + '">' +
        ico('lock', 'sm') +
        '</button>' +
        '<button type="button" class="btn btn-primary btn-grow" data-act="medium-next"' + (canProceed ? '' : ' disabled') + '>' +
        esc(gs.mode === 'duo' ? (lang === 'ru' ? 'Открыть подсказки' : 'Reveal Clues') : terms.passToGhost) +
        ' <span class="tabular-nums">(' + gs.chosenClues.length + ')</span> ' +
        ico('arrowRight', 'sm') +
        '</button>' +
        (hasActions
          ? '<button type="button" class="right-action-btn" data-act="open-actions" aria-label="' + esc(lang === 'ru' ? 'Особые действия' : 'Actions') + '">' +
            ico('wand', 'sm') +
            '<span class="action-count-num tabular-nums">' + (hasDeckCacheOpen ? '!' : actionCount) + '</span>' +
            '</button>'
          : '') +
        '</div>' +

        // Bottom Swipe-Up Map Handle
        renderSwipeMapBar(terms, lang) +
        '</div>'
      );
    }

    // 4. Ghost / Spy Selection Screen (Right-Hand Action Dock + Bottom Swipe-Up Map)
    const ghostEval = M.telegrams.evaluateGhostRules(gs, gs.ghostChosenClues, app.stolenClueId, lang);
    const ghostActionCount = M.registry.countRoleActions(gs, 'ghost');
    const hasGhostActions = ghostActionCount > 0 || (gs.spyTelegramHand && gs.spyTelegramHand.length > 0);
    const canSteal = ghostEval.canSteal && gs.chosenClues.length > 1;
    const isAutoDeck = ghostEval.autoFromDeck;
    const requiredGhostCount = ghostEval.requiredGhostCount;
    const needsGhostReplenish = !isAutoDeck && gs.ghostHand.length < requiredGhostCount;

    const majorCluesHtml = gs.chosenClues
      .map((card) => {
        const isStolen = app.stolenClueId === card.id;
        return (
          '<button type="button" class="major-clue-chip' +
          (canSteal ? ' stealable' : '') +
          (isStolen ? ' stolen' : '') +
          '"' +
          (canSteal ? ' data-act="toggle-steal-clue" data-id="' + esc(card.id) + '"' : ' disabled') +
          '>' +
          esc(M.state.getClueLabel(card)) +
          (isStolen ? ' ✕' : '') +
          '</button>'
        );
      })
      .join('');

    const ghostCardsHtml = isAutoDeck
      ? '<div class="info-block purple" style="grid-column:1/-1;text-align:center">' +
        '<div class="info-block-title" style="justify-content:center">' + esc(lang === 'ru' ? 'Телеграмма №4: Диверсия из колоды' : 'Telegram #4: Deck Sabotage') + '</div>' +
        '<div class="info-block-body">' +
        esc(
          lang === 'ru'
            ? 'Ложная подсказка будет добавлена случайно из колоды при раскрытии.'
            : 'The decoy clue will be drawn randomly from the deck upon reveal.'
        ) +
        '</div>' +
        '</div>'
      : needsGhostReplenish
      ? '<div class="info-block" style="grid-column:1/-1;text-align:center">' +
        '<button type="button" class="btn btn-sm btn-purple" data-act="replenish-hands">' + esc(lang === 'ru' ? 'Добрать карты' : 'Draw Cards') + '</button>' +
        '</div>'
      : gs.ghostHand
          .map((card) => {
            const idx = gs.ghostChosenClues.findIndex((c) => c.id === card.id);
            const isSel = idx !== -1;
            return (
              '<button type="button" class="clue-card' + (isSel ? ' selected-purple' : '') + '" data-act="toggle-ghost-clue" data-id="' + esc(card.id) + '">' +
              (isSel ? '<span class="clue-card-num tabular-nums">' + (idx + 1) + '</span>' : '') +
              '<span>' + esc(M.state.getClueLabel(card)) + '</span>' +
              '</button>'
            );
          })
          .join('');

    const canReveal = !needsGhostReplenish && ghostEval.ok;

    return (
      '<div class="screen-fit with-swipe-map">' +
      // Compact Target Strip (Purple Ghost Accent + Right-aligned Telegrams trigger)
      '<div class="target-strip purple">' +
      '<div class="target-strip-info">' +
      '<div class="target-kicker">' + esc(terms.ghostSecretTitle) + (targetRoom && targetRoom.code ? ' · ' + esc(targetRoom.code) : '') + '</div>' +
      '<div class="target-room-title">' + esc(targetRoomName) + '</div>' +
      '<div class="target-art-line">' +
      (targetRoom ? artifactBadge(targetRoom.artifactId, targetArtObj && targetArtObj.symbol) : '') +
      '<span>' + esc(targetArtName) + '</span>' +
      '</div>' +
      '</div>' +
      '<div class="target-right-meta">' +
      '<span class="target-counter tabular-nums">' +
      (isAutoDeck
        ? 'AUTO'
        : canSteal
        ? (app.stolenClueId ? '1/1' : '0/1')
        : gs.ghostChosenClues.length + '/' + (ghostEval.maxGhostCount || requiredGhostCount || 1)) +
      '</span>' +
      (activeTelegrams.length > 0
        ? '<button type="button" class="hud-action-btn red" data-act="open-effects" aria-label="' + esc(lang === 'ru' ? 'Телеграммы' : 'Telegrams') + '">' +
          ico('zap', 'xs') + ' <span class="tabular-nums">' + activeTelegrams.length + '</span>' +
          '</button>'
        : '') +
      '</div>' +
      '</div>' +

      // Medium/Major Chosen Clues Row
      '<div class="major-clues-row">' +
      '<span class="text-xs text-muted fw-700">' +
      esc(canSteal ? (lang === 'ru' ? 'Нажмите, чтобы украсть:' : 'Tap to steal:') : terms.mediumSummary + ':') +
      '</span>' +
      majorCluesHtml +
      '</div>' +

      (app.visionWarning
        ? '<div class="inline-warn">' + esc(app.visionWarning) + '</div>'
        : '') +

      // Ghost Hand Grid
      '<div class="clue-hand-grid">' + ghostCardsHtml + '</div>' +

      // Right-Hand Ergonomic Dock: Lock (Left) + Shuffle & Reveal (Center-Right) + Actions (Far Right Thumb!)
      '<div class="dock-bar">' +
      '<button type="button" class="btn btn-sec btn-icon" data-act="lock-privacy" aria-label="' + esc(lang === 'ru' ? 'Скрыть экран' : 'Hide screen') + '">' +
      ico('lock', 'sm') +
      '</button>' +
      '<button type="button" class="btn btn-purple btn-grow" data-act="ghost-reveal"' + (canReveal ? '' : ' disabled') + '>' +
      ico('shuffle', 'sm') + ' ' + esc(lang === 'ru' ? 'Перемешать и открыть' : 'Shuffle & Reveal') +
      '</button>' +
      (hasGhostActions
        ? '<button type="button" class="right-action-btn purple" data-act="open-actions" aria-label="' + esc(lang === 'ru' ? 'Особые действия' : 'Actions') + '">' +
          ico('wand', 'sm') +
          (ghostActionCount > 0 ? '<span class="action-count-num tabular-nums">' + ghostActionCount + '</span>' : '') +
          '</button>'
        : '') +
      '</div>' +

      // Bottom Swipe-Up Map Handle
      renderSwipeMapBar(terms, lang) +
      '</div>'
    );
  }

  M.ui.renderPrivacySeal = renderPrivacySeal;
  M.ui.renderVisionScreen = renderVisionScreen;
})(window);
