/* ==========================================================================
   Game Table Screen (Phase 1/4: Стол) — Zero-Scroll 2x5 Board View
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  M.ui = M.ui || {};

  function renderScorePips(count, total, cls) {
    let html = '<span class="score-pips" aria-hidden="true">';
    for (let i = 0; i < total; i++) {
      html += '<span class="pip' + (i < count ? ' ' + cls : '') + '"></span>';
    }
    html += '</span>';
    return html;
  }

  function renderBoardScreen() {
    const gs = M.app.gameState;
    const t = M.state.T();
    const lang = M.app.lang;
    const terms = M.state.getBoxTerms(gs.version);
    const { esc } = M.utils;
    const { ico, artifactBadge } = M.icons;

    const targetSealed = gs.mode === 'duo' ? gs.targetSealedCount || 5 : 5;
    const targetLost = gs.mode === 'duo' ? 10 - targetSealed + 1 : 5;
    const badges = M.registry.collectStatusBadges(gs, t, lang);
    const bannersCount = Array.isArray(gs.roundEventBanners) ? gs.roundEventBanners.length : 0;
    const activeTelegramsCount = Array.isArray(gs.activeTelegrams) ? gs.activeTelegrams.length : 0;
    const effectsTotal = badges.length + bannersCount + activeTelegramsCount;
    const hasHistory = Array.isArray(gs.roundHistory) && gs.roundHistory.length > 0;

    const tilesHtml = gs.rooms
      .map((room) => {
        const roomName = M.state.getRoomName(room, gs.difficulty);
        const artObj = M.state.getArtifactObj(gs, room.artifactId);
        const artName = M.state.getArtifactName(room.artifactId, gs);
        const isFogged = gs.foggedRoomId === room.id && room.status === 'active';
        const trait = gs.modifiers.enableRoomProperties ? M.roomTraits.getRoomTrait(room) : null;
        const traitGlyph = trait ? M.roomTraits.getRoomTraitGlyph(trait) : '';
        const statusCls =
          room.status === 'sealed'
            ? ' sealed'
            : room.status === 'lost'
            ? ' lost'
            : isFogged
            ? ' fogged'
            : '';
        const statusIcon =
          room.status === 'sealed'
            ? '<span class="text-emerald">' + ico('shield', 'xs') + '</span>'
            : room.status === 'lost'
            ? '<span class="text-red">' + ico('skull', 'xs') + '</span>'
            : isFogged
            ? '<span class="text-sky">' + ico('fog', 'xs') + '</span>'
            : traitGlyph
            ? '<span title="' + esc(M.roomTraits.getRoomTraitLabel(trait, lang)) + '">' + traitGlyph + '</span>'
            : '';

        return (
          '<button type="button" class="room-tile' + statusCls + '" data-act="inspect-room" data-id="' + esc(room.id) + '">' +
          '<div class="room-tile-top">' +
          '<span class="room-tile-name">' + esc(roomName) + '</span>' +
          (room.code ? '<span class="room-tile-code tabular-nums">' + esc(room.code) + '</span>' : '') +
          '</div>' +
          '<div class="room-tile-bottom">' +
          '<span class="room-tile-art">' +
          artifactBadge(room.artifactId, artObj && artObj.symbol) +
          '<span class="room-tile-art-name">' + esc(artName) + '</span>' +
          '</span>' +
          '<span class="room-tile-status">' + statusIcon + '</span>' +
          '</div>' +
          '</button>'
        );
      })
      .join('');

    return (
      '<div class="screen-fit">' +
      // Round Step Progress Rail
      M.ui.renderStepRail(
        1,
        4,
        (t.round || (lang === 'ru' ? 'Раунд' : 'Round')) + ' ' + gs.currentRound + ' · ' + (lang === 'ru' ? 'Обзор стола' : 'Table Overview'),
        lang === 'ru' ? 'Этап 1 из 4' : 'Step 1 of 4'
      ) +

      // Compact Score Strip (Right-aligned Effects trigger)
      '<div class="hud-strip">' +
      '<div class="hud-left">' +
      '<div class="hud-score tabular-nums">' +
      '<span class="score-item sealed" title="' + esc(terms.sealed) + '">' +
      ico('shield', 'xs') + ' ' + gs.sealedCount + '/' + targetSealed +
      ' ' + renderScorePips(gs.sealedCount, targetSealed, 'sealed') +
      '</span>' +
      (gs.mode === 'standard'
        ? '<span class="hud-sep">·</span>' +
          '<span class="score-item lost" title="' + esc(terms.lost) + '">' +
          ico('skull', 'xs') + ' ' + gs.lostCount + '/' + targetLost +
          '</span>'
        : '') +
      '</div>' +
      '</div>' +
      (effectsTotal > 0
        ? '<button type="button" class="hud-action-btn' + (activeTelegramsCount > 0 ? ' red' : ' accent') + '" data-act="open-effects">' +
          ico('zap', 'xs') + ' ' +
          esc(lang === 'ru' ? 'Эффекты' : 'Effects') +
          ' <span class="tabular-nums">(' + effectsTotal + ')</span>' +
          '</button>'
        : '') +
      '</div>' +

      // Full-Viewport 2x5 Board Grid
      '<div class="grid-rooms-fit">' + tilesHtml + '</div>' +

      // Right-Hand Ergonomic Action Dock
      '<div class="dock-bar">' +
      (hasHistory
        ? '<button type="button" class="btn btn-sec btn-icon" data-act="open-history" aria-label="' + esc(t.roundHistory || 'History') + '">' +
          ico('history', 'sm') +
          '</button>'
        : '') +
      '<button type="button" class="btn btn-primary btn-grow" data-act="start-vision">' +
      ico('eye', 'sm') + ' ' + esc(terms.startVision) +
      '</button>' +
      '</div>' +
      '</div>'
    );
  }

  M.ui.renderBoardScreen = renderBoardScreen;
})(window);
