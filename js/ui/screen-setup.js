/* ==========================================================================
   Setup Screens — Step 1 (Edition Showcase) & Step 2 (Clean Single-Screen Setup)
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  M.ui = M.ui || {};

  function renderSetupScreen() {
    const app = M.app;
    const DATA = root.MEDIUM_DATA;
    const t = M.state.T();
    const lang = app.lang;
    const { esc } = M.utils;
    const { ico } = M.icons;

    function getExpansionTitle(expId, fallback) {
      const tr = DATA.EXPANSION_TRANSLATIONS && DATA.EXPANSION_TRANSLATIONS[expId] && DATA.EXPANSION_TRANSLATIONS[expId][lang];
      if (typeof tr === 'string') return tr;
      if (tr && typeof tr.title === 'string') return tr.title;
      return fallback;
    }

    if (app.setup.step !== 'parameters') {
      const mansionTitle = getExpansionTitle('mansion', lang === 'ru' ? 'Покинутый особняк' : 'Abandoned Mansion');
      const secretsTitle = getExpansionTitle('secrets', lang === 'ru' ? 'Секреты Советов' : 'Secrets of the Soviets');

      const upcomingList = (DATA.EXPANSIONS || []).filter((e) => !e.available);

      return (
        '<div class="screen-fit">' +
        '<div class="setup-hero">' +
        '<h1>' + esc(t.chooseVersion || (lang === 'ru' ? 'Выберите версию игры' : 'Choose Game Edition')) + '</h1>' +
        '<p>' + esc(lang === 'ru' ? 'Выберите коробку, чтобы настроить партию' : 'Pick a box to configure your match') + '</p>' +
        '</div>' +

        '<div class="edition-grid">' +
        // Mansion Card
        '<button type="button" class="edition-card edition-mansion" data-act="select-version" data-id="mansion">' +
        '<div class="edition-card-top">' +
        '<div class="row-wrap" style="flex-wrap:nowrap;gap:0.75rem;min-width:0">' +
        '<span class="edition-emblem">' + ico('ghost', 'lg') + '</span>' +
        '<div style="min-width:0">' +
        '<div class="edition-name">' + esc(mansionTitle) + '</div>' +
        '<div class="edition-meta">' + esc(lang === 'ru' ? 'Базовая коробка + 4 крыла' : 'Core Box + 4 Wings') + '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<p class="edition-desc">' +
        esc(
          lang === 'ru'
            ? 'Медиум ведёт Охотников через призрачный особняк с артефактами, проклятиями крыльев и свойствами комнат.'
            : 'The Medium guides Hunters through a haunted mansion with artifacts, wing curses, and room traits.'
        ) +
        '</p>' +
        '<div class="edition-cta-row">' +
        '<span>' + esc(lang === 'ru' ? '2–7 игроков · Оффлайн' : '2–7 players · Offline') + '</span>' +
        '<span class="row-wrap" style="gap:0.25rem">' + esc(lang === 'ru' ? 'Выбрать' : 'Select') + ico('chevronRight', 'xs') + '</span>' +
        '</div>' +
        '</button>' +

        // Secrets Card
        '<button type="button" class="edition-card edition-secrets" data-act="select-version" data-id="secrets">' +
        '<div class="edition-card-top">' +
        '<div class="row-wrap" style="flex-wrap:nowrap;gap:0.75rem;min-width:0">' +
        '<span class="edition-emblem">' + ico('star', 'lg') + '</span>' +
        '<div style="min-width:0">' +
        '<div class="edition-name">' + esc(secretsTitle) + '</div>' +
        '<div class="edition-meta">' + esc(lang === 'ru' ? 'Маяковский-404 · Телеграммы' : 'Mayakovsky-404 · Telegrams') + '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<p class="edition-desc">' +
        esc(
          lang === 'ru'
            ? 'Майор и Пионеры против Шпиона: секретные локации, зацепки, информаторы и срочные телеграммы.'
            : 'Major & Pioneers vs. Spy: covert locations, hooks, informants, and urgent telegram twists.'
        ) +
        '</p>' +
        '<div class="edition-cta-row">' +
        '<span>' + esc(lang === 'ru' ? '2–7 игроков · Телеграммы' : '2–7 players · Telegrams') + '</span>' +
        '<span class="row-wrap" style="gap:0.25rem">' + esc(lang === 'ru' ? 'Выбрать' : 'Select') + ico('chevronRight', 'xs') + '</span>' +
        '</div>' +
        '</button>' +
        '</div>' +

        // Upcoming editions toggle (clean collapsible)
        (upcomingList.length > 0
          ? '<div style="margin-top:auto;padding-top:0.35rem">' +
            '<button type="button" class="tap-row" data-act="toggle-upcoming">' +
            '<span class="tap-row-left">' +
            '<span class="tap-row-icon">' + ico('layers', 'sm') + '</span>' +
            '<span>' +
            '<div class="tap-row-title">' + esc(lang === 'ru' ? 'Другие коробки серии' : 'More Editions in Series') + '</div>' +
            '<div class="tap-row-sub">' + esc(upcomingList.length + (lang === 'ru' ? ' скоро появятся' : ' coming soon')) + '</div>' +
            '</span>' +
            '</span>' +
            '<span class="tap-row-right">' + ico(app.setup.showUpcoming ? 'chevronUp' : 'chevronDown', 'sm') + '</span>' +
            '</button>' +
            (app.setup.showUpcoming
              ? '<div class="stack-xs" style="margin-top:0.45rem">' +
                upcomingList
                  .map((exp) => {
                    const name = getExpansionTitle(exp.id, exp.title);
                    return (
                      '<div class="info-block" style="opacity:0.74">' +
                      '<div class="info-block-title"><span>' + esc(name) + '</span><span class="text-xs text-muted">' + esc(t.comingSoon || (lang === 'ru' ? 'Скоро' : 'Soon')) + '</span></div>' +
                      '</div>'
                    );
                  })
                  .join('') +
                '</div>'
              : '') +
            '</div>'
          : '') +
        '</div>'
      );
    }

    // Step 2: Single-Screen Parameters
    const versionKey = M.state.getActiveVersionKey();
    const ed = M.state.getActiveEdition(versionKey);
    const setup = M.state.getActiveSetup();
    const labels = ed.getSetupLabels(t);
    const packCfg = M.state.getActivePackConfig();
    const filtered = M.state.getFilteredGameData(packCfg);
    const activePreset = M.state.getMatchingRulePreset(setup.modifiers, setup.mode);

    const modKeys = [
      'enableWingCurses',
      'mixedDifficulty',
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
    const enabledModCount = modKeys.filter((k) => {
      if (setup.mode === 'duo' && (k === 'ghostIllusionEnabled' || k === 'enableTelegrams')) return false;
      return Boolean(setup.modifiers[k]);
    }).length;

    const editionTitle = getExpansionTitle(
      versionKey,
      versionKey === 'secrets'
        ? lang === 'ru'
          ? 'Секреты Советов'
          : 'Secrets of the Soviets'
        : lang === 'ru'
        ? 'Покинутый особняк'
        : 'Abandoned Mansion'
    );

    const diffValue = setup.modifiers.mixedDifficulty ? 'mixed' : setup.difficulty;

    return (
      '<div class="screen-fit">' +
      // Active edition strip
      '<div class="setup-edition-bar">' +
      '<div class="row-wrap" style="gap:0.55rem;min-width:0;flex-wrap:nowrap">' +
      '<span class="tap-row-icon" style="width:2rem;height:2rem">' + ico(ed.icon || 'ghost', 'sm') + '</span>' +
      '<div style="min-width:0">' +
      '<div class="tap-row-title">' + esc(editionTitle) + '</div>' +
      '<div class="tap-row-sub">' + esc(labels.subtitle) + '</div>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="btn btn-xs btn-sec" data-act="back-to-versions">' +
      esc(lang === 'ru' ? 'Сменить' : 'Change') +
      '</button>' +
      '</div>' +

      // Mode selector (Segmented)
      '<div>' +
      '<div class="field-label">' +
      '<span>' + esc(t.gameMode || (lang === 'ru' ? 'Режим игры' : 'Game Mode')) + '</span>' +
      '<span>' + esc(setup.mode === 'duo' ? (lang === 'ru' ? '2 игрока' : '2 players') : (lang === 'ru' ? '3–7 игроков' : '3–7 players')) + '</span>' +
      '</div>' +
      '<div class="seg-control">' +
      '<button type="button" class="seg-btn' + (setup.mode === 'standard' ? ' active' : '') + '" data-act="set-mode" data-val="standard">' +
      ico('users', 'xs') + ' ' + esc(t.standardMode || (lang === 'ru' ? 'Обычный' : 'Standard')) +
      '</button>' +
      '<button type="button" class="seg-btn' + (setup.mode === 'duo' ? ' active' : '') + '" data-act="set-mode" data-val="duo">' +
      ico('userCheck', 'xs') + ' ' + esc(t.duoMode || (lang === 'ru' ? 'Дуэт' : 'Duo')) +
      '</button>' +
      '</div>' +
      (setup.mode === 'duo'
        ? '<div class="duo-inline">' +
          '<span>' + esc(lang === 'ru' ? 'Цель запечатывания' : 'Seal target') + '</span>' +
          '<div class="duo-pills">' +
          [5, 6, 7]
            .map(
              (n) =>
                '<button type="button" class="duo-num-btn' +
                (setup.duoTarget === n ? ' active' : '') +
                '" data-act="set-duo-target" data-val="' + n + '">' + n + '</button>'
            )
            .join('') +
          '</div>' +
          '</div>'
        : '') +
      '</div>' +

      // Side / Difficulty (Segmented)
      '<div>' +
      '<div class="field-label"><span>' + esc(labels.diffLabel) + '</span></div>' +
      '<div class="seg-control">' +
      '<button type="button" class="seg-btn' + (diffValue === 'silver' ? ' active' : '') + '" data-act="set-diff" data-val="silver">' +
      esc(labels.silverTitle) +
      '</button>' +
      '<button type="button" class="seg-btn' + (diffValue === 'gold' ? ' active' : '') + '" data-act="set-diff" data-val="gold">' +
      esc(labels.goldTitle) +
      '</button>' +
      '<button type="button" class="seg-btn' + (diffValue === 'mixed' ? ' active' : '') + '" data-act="set-diff" data-val="mixed">' +
      esc(labels.mixedTitle) +
      '</button>' +
      '</div>' +
      '</div>' +

      // Rule Presets (Compact horizontal scroll strip)
      (Array.isArray(DATA.RULE_PRESETS) && DATA.RULE_PRESETS.length > 0
        ? '<div>' +
          '<div class="field-label"><span>' + esc(lang === 'ru' ? 'Стиль партии' : 'Rule Preset') + '</span></div>' +
          '<div class="preset-strip">' +
          DATA.RULE_PRESETS.map((p) => {
            const isAct = activePreset && activePreset.id === p.id;
            const title = lang === 'ru' ? p.titleRu : p.titleEn;
            return (
              '<button type="button" class="preset-chip' + (isAct ? ' active' : '') + '" data-act="apply-rule-preset" data-id="' + esc(p.id) + '">' +
              esc(title) +
              '</button>'
            );
          }).join('') +
          '</div>' +
          '</div>'
        : '') +

      // 2 Clean Tap Rows: Packs/Decks & Modifiers
      '<div class="stack-xs">' +
      '<button type="button" class="tap-row" data-act="open-packs">' +
      '<span class="tap-row-left">' +
      '<span class="tap-row-icon">' + ico('layers', 'sm') + '</span>' +
      '<span style="min-width:0">' +
      '<div class="tap-row-title">' + esc(lang === 'ru' ? 'Наборы и словари' : 'Packs & Dictionaries') + '</div>' +
      '<div class="tap-row-sub tabular-nums">' +
      esc(filtered.rooms.length) + ' ' + esc(labels.roomsLabel.toLowerCase()) + ' · ' +
      esc(filtered.artifacts.length) + ' ' + esc(labels.artsLabel.toLowerCase()) + ' · ' +
      esc(filtered.clues.length) + ' ' + esc(lang === 'ru' ? 'слов' : 'words') +
      '</div>' +
      '</span>' +
      '</span>' +
      '<span class="tap-row-right">' + ico('chevronRight', 'sm') + '</span>' +
      '</button>' +

      '<button type="button" class="tap-row" data-act="open-modifiers">' +
      '<span class="tap-row-left">' +
      '<span class="tap-row-icon">' + ico('sliders', 'sm') + '</span>' +
      '<span style="min-width:0">' +
      '<div class="tap-row-title">' + esc(lang === 'ru' ? 'Модификаторы правил' : 'Rule Modifiers') + '</div>' +
      '<div class="tap-row-sub">' +
      esc(
        enabledModCount > 0
          ? (lang === 'ru' ? 'Активно: ' : 'Active: ') + enabledModCount
          : lang === 'ru'
          ? 'Классические правила'
          : 'Classic rules'
      ) +
      '</div>' +
      '</span>' +
      '</span>' +
      '<span class="tap-row-right">' +
      (enabledModCount > 0 ? '<span class="text-accent tabular-nums">' + enabledModCount + '</span>' : '') +
      ico('chevronRight', 'sm') +
      '</span>' +
      '</button>' +
      '</div>' +

      // Bottom Dock
      '<div class="dock-bar">' +
      '<button type="button" class="btn btn-sec" data-act="back-to-versions" aria-label="' + esc(t.back || 'Back') + '">' +
      ico('arrowLeft', 'sm') +
      '</button>' +
      '<button type="button" class="btn btn-primary btn-grow" data-act="start-game">' +
      ico('play', 'sm') + ' ' + esc(t.startInvestigation || (lang === 'ru' ? 'Начать игру' : 'Start Game')) +
      '</button>' +
      '</div>' +
      '</div>'
    );
  }

  M.ui.renderSetupScreen = renderSetupScreen;
})(window);
