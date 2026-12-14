/* ==========================================================================
   Respite (Step 4/4) & Game Over Screens (Including Spy Telegram Selection)
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  M.ui = M.ui || {};

  function renderRespiteScreen() {
    const gs = M.app.gameState;
    const app = M.app;
    const t = M.state.T();
    const lang = app.lang;
    const terms = M.state.getBoxTerms(gs.version);
    const { esc } = M.utils;
    const { ico } = M.icons;
    const roundPrefix = (t.round || (lang === 'ru' ? 'Раунд' : 'Round')) + ' ' + gs.currentRound;

    // Spy Telegram Selection sub-step (when Telegrams active)
    if (gs.pendingSpyTelegramChoice && Array.isArray(gs.spyTelegramHand) && gs.spyTelegramHand.length > 0) {
      if (!app.spyRespiteUnlocked) {
        return M.ui.renderPrivacySeal({
          stepRail: M.ui.renderStepRail(4, 4, roundPrefix + ' · ' + terms.respitePhase, lang === 'ru' ? 'Этап 4 из 4' : 'Step 4 of 4'),
          kicker: terms.respitePhase,
          title: terms.ghostRole + ' · ' + (lang === 'ru' ? 'Телеграмма' : 'Telegram'),
          hint:
            lang === 'ru'
              ? 'Передайте устройство Шпиону для выбора телеграммы на следующий раунд.'
              : 'Pass the device to the Spy to play a telegram for the next round.',
          holdLabel: lang === 'ru' ? 'Удерживайте' : 'Hold to unlock',
          action: 'unlock-spy-respite',
          icon: 'zap',
          purple: true,
        });
      }

      const selectedId = app.spyPickedTelegramId || gs.spyTelegramHand[0].id;
      const cardsHtml = gs.spyTelegramHand
        .map((tg) => {
          const isSel = selectedId === tg.id;
          const num = tg.number != null ? tg.number : tg.num || '';
          const title = lang === 'ru' ? tg.nameRu || tg.titleRu || '' : tg.nameEn || tg.titleEn || '';
          const desc = lang === 'ru' ? tg.textRu || tg.descRu || '' : tg.textEn || tg.descEn || '';
          return (
            '<button type="button" class="toggle-row' + (isSel ? ' active' : '') + '" data-act="pick-spy-telegram" data-id="' + esc(tg.id) + '">' +
            '<span class="toggle-copy">' +
            '<span class="toggle-title">№' + esc(num) + ' · ' + esc(title) + '</span>' +
            '<span class="toggle-desc">' + esc(desc) + '</span>' +
            '</span>' +
            '<span class="text-accent">' + (isSel ? ico('check', 'sm') : '') + '</span>' +
            '</button>'
          );
        })
        .join('');

      return (
        '<div class="screen-fit">' +
        M.ui.renderStepRail(4, 4, roundPrefix + ' · ' + (lang === 'ru' ? 'Телеграмма Шпиона' : 'Spy Telegram'), lang === 'ru' ? 'Этап 4 из 4' : 'Step 4 of 4') +

        '<div class="stack-sm" style="flex:1 1 auto;overflow-y:auto">' +
        cardsHtml +
        (gs.spyTelegramHand.length > 1
          ? '<button type="button" class="toggle-row' + (app.spyDiscardSecond ? ' active' : '') + '" data-act="toggle-spy-discard">' +
            '<span class="toggle-copy">' +
            '<span class="toggle-title">' + esc(lang === 'ru' ? 'Сбросить вторую и взять 2 новые' : 'Discard 2nd & draw 2 new') + '</span>' +
            '<span class="toggle-desc">' + esc(lang === 'ru' ? 'Обновите руку телеграмм перед следующим раундом.' : 'Refresh your telegram hand for the next round.') + '</span>' +
            '</span>' +
            '<span class="switch-pill' + (app.spyDiscardSecond ? ' on' : '') + '"></span>' +
            '</button>'
          : '') +
        '</div>' +

        '<div class="dock-bar">' +
        '<button type="button" class="btn btn-purple btn-full" data-act="confirm-spy-telegram">' +
        ico('zap', 'sm') + ' ' + esc(lang === 'ru' ? 'Отправить телеграмму' : 'Send Telegram') +
        '</button>' +
        '</div>' +
        '</div>'
      );
    }

    const useTg = M.telegrams.areTelegramsEnabled(gs);
    const desc =
      gs.mode === 'duo'
        ? terms.respiteDescDuo
        : useTg
        ? terms.respiteDescTelegrams
        : terms.respiteDesc;
    const banners = Array.isArray(gs.roundEventBanners) ? gs.roundEventBanners : [];
    const targetSealed = gs.mode === 'duo' ? gs.targetSealedCount || 5 : 5;

    return (
      '<div class="screen-fit">' +
      M.ui.renderStepRail(4, 4, roundPrefix + ' · ' + terms.respitePhase, lang === 'ru' ? 'Этап 4 из 4' : 'Step 4 of 4') +
      '<div class="screen-center">' +
      '<div class="verdict-card">' +
      '<div class="text-xs fw-800 text-accent">' + esc(terms.respitePhase) + '</div>' +
      '<h2 style="font-size:1.42rem">' + esc(roundPrefix + ' ' + (lang === 'ru' ? 'завершён' : 'Complete')) + '</h2>' +

      '<div class="verdict-stats tabular-nums">' +
      '<div class="verdict-stat-box">' +
      '<div class="verdict-stat-val text-emerald">' + gs.sealedCount + '/' + targetSealed + '</div>' +
      '<div class="verdict-stat-lbl">' + esc(terms.sealed) + '</div>' +
      '</div>' +
      '<div class="verdict-stat-box">' +
      '<div class="verdict-stat-val text-red">' + gs.lostCount + '</div>' +
      '<div class="verdict-stat-lbl">' + esc(terms.lost) + '</div>' +
      '</div>' +
      '</div>' +

      '<p class="text-sm text-muted">' + esc(desc) + '</p>' +

      (banners.length > 0
        ? '<div class="stack-xs" style="text-align:left">' +
          banners
            .map((b) => M.state.formatEventBanner(b))
            .filter(Boolean)
            .map(
              (text) =>
                '<div class="info-block accent"><div class="info-block-body">' + esc(text) + '</div></div>'
            )
            .join('') +
          '</div>'
        : '') +

      '<button type="button" class="btn btn-primary btn-full" data-act="complete-respite">' +
      esc(lang === 'ru' ? 'К раунду ' : 'Next Round ') + (gs.currentRound + 1) + ' ' + ico('arrowRight', 'sm') +
      '</button>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function renderGameOverScreen() {
    const gs = M.app.gameState;
    const lang = M.app.lang;
    const terms = M.state.getBoxTerms(gs.version);
    const { esc } = M.utils;
    const { ico } = M.icons;

    const huntersWon = gs.winner === 'hunters';
    const title = huntersWon ? terms.victoryHunters : terms.victoryGhost;
    const headline = huntersWon ? terms.ghostBanished : terms.huntersLost;
    const desc =
      gs.mode === 'duo'
        ? huntersWon
          ? terms.duoVictoryDesc
          : terms.duoDefeatDesc
        : huntersWon
        ? terms.victoryDesc
        : terms.defeatDesc;

    return (
      '<div class="screen-center">' +
      '<div class="verdict-card ' + (huntersWon ? 'sealed anim-seal-stamp' : 'lost anim-breach-shake') + '">' +
      '<div class="verdict-icon ' + (huntersWon ? 'sealed' : 'lost') + '">' +
      ico(huntersWon ? 'trophy' : 'skull', 'xl') +
      '</div>' +
      '<div>' +
      '<div class="text-xs fw-800 ' + (huntersWon ? 'text-emerald' : 'text-red') + '">' +
      esc(title) +
      '</div>' +
      '<h2 style="font-size:1.45rem;margin-top:0.2rem">' + esc(headline) + '</h2>' +
      '</div>' +
      '<p class="text-sm text-muted">' + esc(desc) + '</p>' +

      '<div class="verdict-stats tabular-nums">' +
      '<div class="verdict-stat-box">' +
      '<div class="verdict-stat-val text-emerald">' + gs.sealedCount + '</div>' +
      '<div class="verdict-stat-lbl">' + esc(terms.sealed) + '</div>' +
      '</div>' +
      '<div class="verdict-stat-box">' +
      '<div class="verdict-stat-val text-red">' + gs.lostCount + '</div>' +
      '<div class="verdict-stat-lbl">' + esc(terms.lost) + '</div>' +
      '</div>' +
      '</div>' +

      '<div class="stack-xs">' +
      '<button type="button" class="btn btn-primary btn-full" data-act="play-again">' +
      ico('refresh', 'sm') + ' ' + esc(lang === 'ru' ? 'Сыграть снова' : 'Play Again') +
      '</button>' +
      '<div class="grid-2">' +
      '<button type="button" class="btn btn-sec btn-sm" data-act="open-history">' +
      ico('history', 'xs') + ' ' + esc(lang === 'ru' ? 'История' : 'History') +
      '</button>' +
      '<button type="button" class="btn btn-sec btn-sm" data-act="go-home-direct">' +
      ico('arrowLeft', 'xs') + ' ' + esc(lang === 'ru' ? 'В меню' : 'Main Menu') +
      '</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  M.ui.renderRespiteScreen = renderRespiteScreen;
  M.ui.renderGameOverScreen = renderGameOverScreen;
})(window);
