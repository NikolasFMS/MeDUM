/* ==========================================================================
   Vision Screens — Circular SVG Privacy Seal, Medium/Major Turn, Ghost/Spy Turn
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
      '</div>'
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

    // 1. Medium Privacy Seal
    if (gs.visionStep === 'medium_privacy') {
      return renderPrivacySeal({
        kicker: terms.visionStep1 + ' · ' + (t.round || (lang === 'ru' ? 'Раунд' : 'Round')) + ' ' + gs.currentRound,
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
        kicker: terms.ghostStep2 + ' · ' + (t.round || (lang === 'ru' ? 'Раунд' : 'Round')) + ' ' + gs.currentRound,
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

    // 3. Medium / Major Selection Screen (Single-Screen Mobile Fit)
    if (gs.visionStep === 'medium_select') {
      const ruleEval = M.telegrams.evaluateMediumClueRules(gs, gs.chosenClues, lang);
      const actionCount = M.registry.countRoleActions(gs, 'medium');
      const hasDeckCacheOpen = Array.isArray(gs.activeDeckCache) && gs.activeDeckCache.length > 0;
      const chosenIds = new Set(gs.chosenClues.map((c) => c.id));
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
        '<div class="screen-fit">' +
        // Compact Target Strip
        '<div class="target-strip">' +
        '<div class="target-strip-info">' +
        '<div class="target-kicker">' + esc(terms.mediumSecretTitle) + (targetRoom && targetRoom.code ? ' · ' + esc(targetRoom.code) : '') + '</div>' +
        '<div class="target-room-title">' + esc(targetRoomName) + '</div>' +
        '<div class="target-art-line">' +
        (targetRoom ? artifactBadge(targetRoom.artifactId, targetArtObj && targetArtObj.symbol) : '') +
        '<span>' + esc(targetArtName) + '</span>' +
        '</div>' +
        '</div>' +
        '<span class="text-xs fw-700 text-muted tabular-nums">' +
        gs.chosenClues.length + '/' + (ruleEval.maxClues === 99 ? gs.mediumHand.length : ruleEval.maxClues) +
        '</span>' +
        '</div>' +

        // Compact Quick Tools Row (Map, Actions, Telegrams)
        '<div class="quick-tools-bar">' +
        '<button type="button" class="hud-action-btn" data-act="open-plan">' +
        ico('map', 'xs') + ' ' + esc(lang === 'ru' ? 'Карта' : 'Map') +
        '</button>' +
        (actionCount > 0 || hasDeckCacheOpen
          ? '<button type="button" class="hud-action-btn accent" data-act="open-actions">' +
            ico('wand', 'xs') + ' ' + esc(lang === 'ru' ? 'Действия' : 'Actions') +
            ' <span class="tabular-nums">(' + (hasDeckCacheOpen ? '!' : actionCount) + ')</span>' +
            '</button>'
          : '') +
        (activeTelegrams.length > 0
          ? '<button type="button" class="hud-action-btn red" data-act="open-effects">' +
            ico('zap', 'xs') + ' ' + esc(lang === 'ru' ? 'Телеграммы' : 'Telegrams') +
            ' <span class="tabular-nums">(' + activeTelegrams.length + ')</span>' +
            '</button>'
          : '') +
        '</div>' +

        (app.visionWarning
          ? '<div class="inline-warn">' + esc(app.visionWarning) + '</div>'
          : !ruleEval.ok && gs.chosenClues.length > 0
          ? '<div class="inline-warn">' + esc(ruleEval.reason) + '</div>'
          : '') +

        // Hand Grid filling remaining space
        '<div class="clue-hand-grid">' + cardsHtml + '</div>' +

        // Bottom Dock
        '<div class="dock-bar">' +
        '<button type="button" class="btn btn-sec" data-act="lock-privacy" aria-label="' + esc(lang === 'ru' ? 'Скрыть экран' : 'Hide screen') + '">' +
        ico('lock', 'sm') +
        '</button>' +
        '<button type="button" class="btn btn-primary btn-grow" data-act="medium-next"' + (canProceed ? '' : ' disabled') + '>' +
        esc(gs.mode === 'duo' ? (lang === 'ru' ? 'Открыть подсказки' : 'Reveal Clues') : terms.passToGhost) +
        ' <span class="tabular-nums">(' + gs.chosenClues.length + ')</span> ' +
        ico('arrowRight', 'sm') +
        '</button>' +
        '</div>' +
        '</div>'
      );
    }

    // 4. Ghost / Spy Selection Screen (Single-Screen Mobile Fit)
    const ghostEval = M.telegrams.evaluateGhostRules(gs, gs.ghostChosenClues, app.stolenClueId, lang);
    const ghostActionCount = M.registry.countRoleActions(gs, 'ghost');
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
      '<div class="screen-fit">' +
      // Compact Target Strip (Purple Ghost Accent)
      '<div class="target-strip purple">' +
      '<div class="target-strip-info">' +
      '<div class="target-kicker">' + esc(terms.ghostSecretTitle) + (targetRoom && targetRoom.code ? ' · ' + esc(targetRoom.code) : '') + '</div>' +
      '<div class="target-room-title">' + esc(targetRoomName) + '</div>' +
      '<div class="target-art-line">' +
      (targetRoom ? artifactBadge(targetRoom.artifactId, targetArtObj && targetArtObj.symbol) : '') +
      '<span>' + esc(targetArtName) + '</span>' +
      '</div>' +
      '</div>' +
      '<span class="text-xs fw-700 text-purple tabular-nums">' +
      (isAutoDeck
        ? 'AUTO'
        : canSteal
        ? (app.stolenClueId ? '1/1' : '0/1')
        : gs.ghostChosenClues.length + '/' + (ghostEval.maxGhostCount || requiredGhostCount || 1)) +
      '</span>' +
      '</div>' +

      // Medium/Major Chosen Clues Row (interactive if Telegram #3 allows stealing!)
      '<div class="major-clues-row">' +
      '<span class="text-xs text-muted fw-700">' +
      esc(canSteal ? (lang === 'ru' ? 'Нажмите, чтобы украсть:' : 'Tap to steal:') : terms.mediumSummary + ':') +
      '</span>' +
      majorCluesHtml +
      '</div>' +

      // Quick Tools Bar
      '<div class="quick-tools-bar">' +
      '<button type="button" class="hud-action-btn" data-act="open-plan">' +
      ico('map', 'xs') + ' ' + esc(lang === 'ru' ? 'Карта' : 'Map') +
      '</button>' +
      (ghostActionCount > 0 || (gs.spyTelegramHand && gs.spyTelegramHand.length > 0)
        ? '<button type="button" class="hud-action-btn purple" data-act="open-actions">' +
          ico('wand', 'xs') + ' ' + esc(lang === 'ru' ? 'Действия' : 'Actions') +
          (ghostActionCount > 0 ? ' <span class="tabular-nums">(' + ghostActionCount + ')</span>' : '') +
          '</button>'
        : '') +
      (activeTelegrams.length > 0
        ? '<button type="button" class="hud-action-btn red" data-act="open-effects">' +
          ico('zap', 'xs') + ' ' + esc(lang === 'ru' ? 'Телеграммы' : 'Telegrams') +
          ' <span class="tabular-nums">(' + activeTelegrams.length + ')</span>' +
          '</button>'
        : '') +
      '</div>' +

      (app.visionWarning
        ? '<div class="inline-warn">' + esc(app.visionWarning) + '</div>'
        : '') +

      // Ghost Hand Grid
      '<div class="clue-hand-grid">' + ghostCardsHtml + '</div>' +

      // Bottom Dock
      '<div class="dock-bar">' +
      '<button type="button" class="btn btn-sec" data-act="lock-privacy" aria-label="' + esc(lang === 'ru' ? 'Скрыть экран' : 'Hide screen') + '">' +
      ico('lock', 'sm') +
      '</button>' +
      '<button type="button" class="btn btn-purple btn-grow" data-act="ghost-reveal"' + (canReveal ? '' : ' disabled') + '>' +
      ico('shuffle', 'sm') + ' ' + esc(lang === 'ru' ? 'Перемешать и открыть' : 'Shuffle & Reveal') +
      '</button>' +
      '</div>' +
      '</div>'
    );
  }

  M.ui.renderPrivacySeal = renderPrivacySeal;
  M.ui.renderVisionScreen = renderVisionScreen;
})(window);
