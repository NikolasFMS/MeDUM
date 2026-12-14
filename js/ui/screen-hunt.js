/* ==========================================================================
   Hunt / Interception Screen (Step 3/4) — Timer, Flipping Clues, Active Rooms
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  M.ui = M.ui || {};

  function renderHuntScreen() {
    const gs = M.app.gameState;
    const app = M.app;
    const t = M.state.T();
    const lang = app.lang;
    const terms = M.state.getBoxTerms(gs.version);
    const { esc, formatTime } = M.utils;
    const { ico, artifactBadge } = M.icons;

    const hp = gs.huntProgress;
    if (!hp) return '';

    const remSec = M.engine.computeHuntRemaining(hp);
    const totalSec = hp.timerDuration || 120;
    const pct = Math.max(0, Math.min(100, (remSec / totalSec) * 100));
    const hasTg09 = M.telegrams.hasActive(gs, 'tg-09');
    const hasTg10 = M.telegrams.hasActive(gs, 'tg-10');
    const canEditTimer = !gs.modifiers.blitzTimer && !hasTg10;
    const activeTelegrams = Array.isArray(gs.activeTelegrams) ? gs.activeTelegrams : [];
    const roundPrefix = (t.round || (lang === 'ru' ? 'Раунд' : 'Round')) + ' ' + gs.currentRound;

    // Revealed Verdict View (Dramatic Single-Screen Result Card)
    if (hp.resultRevealed) {
      const targetRoom = gs.currentHideout
        ? gs.rooms.find((r) => r.id === gs.currentHideout.roomId)
        : null;
      const guessedRoom = hp.selectedRoomId
        ? gs.rooms.find((r) => r.id === hp.selectedRoomId)
        : null;
      const targetName = targetRoom ? M.state.getRoomName(targetRoom, gs.difficulty) : '—';
      const guessedName = guessedRoom ? M.state.getRoomName(guessedRoom, gs.difficulty) : '—';
      const isOk = Boolean(hp.lastResultCorrect);
      const sealedRooms = gs.rooms.filter((r) => r.status === 'sealed');
      const needsTg06Pick = Boolean(hp.tg06UnsealPending) && sealedRooms.length > 0;

      const decoyIds = new Set(
        gs.mode === 'duo'
          ? gs.duoSpiritClue
            ? [gs.duoSpiritClue.id]
            : []
          : (gs.ghostChosenClues || []).map((c) => c.id)
      );

      return (
        '<div class="screen-fit">' +
        M.ui.renderStepRail(3, 4, roundPrefix + ' · ' + (lang === 'ru' ? 'Вскрытие' : 'Reveal'), lang === 'ru' ? 'Этап 3 из 4' : 'Step 3 of 4') +
        '<div class="screen-center">' +
        '<div class="verdict-card ' +
        (isOk ? 'sealed anim-seal-stamp' : 'lost anim-breach-shake') +
        '">' +
        '<div class="verdict-icon ' + (isOk ? 'sealed' : 'lost') + '">' +
        ico(isOk ? 'shield' : 'skull', 'xl') +
        '</div>' +
        '<div>' +
        '<div class="text-xs fw-800 ' + (isOk ? 'text-emerald' : 'text-red') + '">' +
        esc(hp.violationTriggered ? (lang === 'ru' ? 'Нарушение телеграммы' : 'Telegram Violation') : terms.checkHideoutBadge) +
        '</div>' +
        '<h2 style="font-size:1.42rem;margin-top:0.2rem">' + esc(targetName) + '</h2>' +
        (!isOk && !hp.violationTriggered && guessedRoom
          ? '<div class="text-xs text-muted" style="margin-top:0.2rem">' + esc(terms.hunterPicked) + ' ' + esc(guessedName) + '</div>'
          : '') +
        '</div>' +
        '<p class="text-sm text-muted">' + esc(isOk ? terms.sealedResult : terms.lostResult) + '</p>' +

        '<div class="row-wrap" style="justify-content:center">' +
        gs.revealedClues
          .map((c) => {
            const isDecoy = decoyIds.has(c.id);
            return (
              '<span class="major-clue-chip' + (isDecoy ? ' stolen' : '') + '" style="text-decoration:none">' +
              esc(M.state.getClueLabel(c)) +
              (isDecoy ? ' · ' + esc(gs.mode === 'duo' ? terms.duoSpiritCardLabel : terms.ghostCardTag) : '') +
              '</span>'
            );
          })
          .join('') +
        '</div>' +

        (needsTg06Pick
          ? '<div class="info-block red" style="text-align:left">' +
            '<div class="info-block-title">' + esc(lang === 'ru' ? 'Телеграмма №6: снять печать' : 'Telegram #6: Unseal a Room') + '</div>' +
            '<div class="grid-2">' +
            sealedRooms
              .map((r) => {
                const picked = app.tg06UnsealRoomId === r.id;
                return (
                  '<button type="button" class="btn btn-xs ' + (picked ? 'btn-danger' : 'btn-sec') + '" data-act="pick-tg06-unseal" data-id="' + esc(r.id) + '">' +
                  esc(M.state.getRoomName(r, gs.difficulty)) +
                  '</button>'
                );
              })
              .join('') +
            '</div>' +
            '</div>'
          : '') +

        '<button type="button" class="btn ' + (isOk ? 'btn-emerald' : 'btn-danger') + ' btn-full" data-act="resolve-hunt">' +
        esc(lang === 'ru' ? 'Продолжить' : 'Continue') + ' ' + ico('arrowRight', 'sm') +
        '</button>' +
        '</div>' +
        '</div>' +
        '</div>'
      );
    }

    // Active Hunt View (Single-Screen Mobile Fit)
    const activeRooms = gs.rooms.filter((r) => r.status === 'active');

    const cluesHtml = gs.revealedClues
      .map((card, idx) => {
        const isDecoySel = hasTg09 && hp.selectedDecoyClueId === card.id;
        const flipCls = app.huntRevealAnim ? ' anim-flip-in' : '';
        const flipDelay = app.huntRevealAnim ? ' style="animation-delay:' + idx * 70 + 'ms"' : '';
        return (
          '<button type="button" class="hunt-clue-tile' +
          flipCls +
          (hasTg09 ? ' decoy-pickable' : '') +
          (isDecoySel ? ' decoy-selected' : '') +
          '"' +
          flipDelay +
          (hasTg09 ? ' data-act="select-hunt-decoy" data-id="' + esc(card.id) + '"' : ' disabled') +
          '>' +
          '<span>' + esc(M.state.getClueLabel(card)) + '</span>' +
          (isDecoySel ? '<span class="hunt-clue-sub">' + esc(lang === 'ru' ? 'Ложная' : 'Decoy') + '</span>' : '') +
          '</button>'
        );
      })
      .join('');

    const roomsHtml = activeRooms
      .map((room) => {
        const isSel = hp.selectedRoomId === room.id;
        const isFogged = gs.foggedRoomId === room.id;
        const roomName = M.state.getRoomName(room, gs.difficulty);
        const artObj = M.state.getArtifactObj(gs, room.artifactId);
        const artName = M.state.getArtifactName(room.artifactId, gs);
        return (
          '<button type="button" class="room-tile' +
          (isSel ? ' selected' : '') +
          (isFogged ? ' fogged' : '') +
          '" data-act="select-hunt-room" data-id="' + esc(room.id) + '">' +
          '<div class="room-tile-top">' +
          '<span class="room-tile-name">' + esc(roomName) + '</span>' +
          (room.code ? '<span class="room-tile-code tabular-nums">' + esc(room.code) + '</span>' : '') +
          '</div>' +
          '<div class="room-tile-bottom">' +
          '<span class="room-tile-art">' +
          artifactBadge(room.artifactId, artObj && artObj.symbol) +
          '<span class="room-tile-art-name">' + esc(artName) + '</span>' +
          '</span>' +
          (isFogged ? '<span class="room-tile-status text-sky">' + ico('fog', 'xs') + '</span>' : '') +
          '</div>' +
          '</button>'
        );
      })
      .join('');

    const canConfirm = Boolean(hp.selectedRoomId) && (!hasTg09 || Boolean(hp.selectedDecoyClueId));

    return (
      '<div class="screen-fit">' +
      M.ui.renderStepRail(3, 4, roundPrefix + ' · ' + terms.huntersRole, lang === 'ru' ? 'Этап 3 из 4' : 'Step 3 of 4') +

      // Timer Capsule + Right-aligned Controls
      '<div class="hunt-top-bar">' +
      '<div class="hunt-timer-row">' +
      '<button type="button" class="timer-trigger" data-act="open-timer"' + (canEditTimer ? '' : ' disabled') + ' title="' + esc(lang === 'ru' ? 'Время таймера' : 'Timer duration') + '">' +
      ico('timer', 'sm') +
      '<span id="hunt-timer-digits" class="timer-digits tabular-nums' +
      (remSec === 0 ? ' up' : remSec < 30 ? ' low' : '') +
      '">' +
      esc(remSec === 0 ? t.timesUp : formatTime(remSec)) +
      '</span>' +
      '</button>' +

      '<div class="timer-controls">' +
      (activeTelegrams.length > 0
        ? '<button type="button" class="hud-action-btn red" data-act="open-effects">' +
          ico('zap', 'xs') + ' <span class="tabular-nums">' + activeTelegrams.length + '</span>' +
          '</button>'
        : '') +
      '<button type="button" class="hud-action-btn" data-act="toggle-timer" aria-label="' + esc(hp.timerRunning ? 'Pause' : 'Resume') + '">' +
      ico(hp.timerRunning ? 'pause' : 'play', 'xs') +
      '</button>' +
      '<button type="button" class="hud-action-btn" data-act="reset-timer" aria-label="Reset">' +
      ico('rotate', 'xs') +
      '</button>' +
      '</div>' +
      '</div>' +
      '<div class="timer-bar-track">' +
      '<div id="hunt-timer-bar" class="timer-bar-fill' +
      (remSec === 0 ? ' up' : remSec < 30 ? ' low' : '') +
      '" style="transform:scaleX(' + (pct / 100).toFixed(4) + ')"></div>' +
      '</div>' +
      '</div>' +

      // Revealed Clues Deck
      '<div class="hunt-clues-deck">' + cluesHtml + '</div>' +

      (hasTg09
        ? '<div class="text-xs text-red fw-700" style="text-align:center">' +
          esc(lang === 'ru' ? 'Телеграмма №9: отметьте также ложную подсказку Шпиона' : 'Telegram #9: also tap the Spy’s decoy clue') +
          '</div>'
        : '') +

      // Active Rooms Grid
      '<div class="grid-rooms-fit">' + roomsHtml + '</div>' +

      // Bottom Dock
      '<div class="dock-bar">' +
      '<button type="button" class="btn btn-primary btn-grow" data-act="open-hunt-confirm"' + (canConfirm ? '' : ' disabled') + '>' +
      ico('check', 'sm') + ' ' +
      esc(
        hp.selectedRoomId
          ? (lang === 'ru' ? 'Проверить выбор' : 'Lock In Guess')
          : lang === 'ru'
          ? 'Выберите комнату'
          : 'Select a Room'
      ) +
      '</button>' +
      '</div>' +
      '</div>'
    );
  }

  M.ui.renderHuntScreen = renderHuntScreen;
})(window);
