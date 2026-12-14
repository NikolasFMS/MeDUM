/* ==========================================================================
   Step-by-Step Setup Wizard (3 Single-Screen Mobile Pages)
   Step 1: Choose Edition (Full-Bleed Illustrated Cards)
   Step 2: Mode & Difficulty (Tactile Choice Cards)
   Step 3: Rule Preset, Packs & Start Match
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  M.ui = M.ui || {};

  const EDITION_ART = {
    mansion: './src/assets/images/edition_mansion_art_1797230972330.jpg',
    secrets: './src/assets/images/edition_secrets_art_1797230975357.jpg',
  };

  function renderStepRail(stepNum, totalSteps, label, rightMeta) {
    const { esc } = M.utils;
    let segs = '';
    for (let i = 1; i <= totalSteps; i++) {
      const cls = i < stepNum ? ' done' : i === stepNum ? ' active' : '';
      segs += '<span class="step-seg' + cls + '"></span>';
    }
    return (
      '<div class="step-rail">' +
      '<div class="step-rail-meta">' +
      '<span class="step-rail-current">' + esc(label) + '</span>' +
      '<span class="tabular-nums">' + esc(rightMeta || stepNum + ' / ' + totalSteps) + '</span>' +
      '</div>' +
      '<div class="step-segments" aria-hidden="true">' + segs + '</div>' +
      '</div>'
    );
  }

  function renderSetupScreen() {
    const app = M.app;
    const DATA = root.MEDIUM_DATA;
    const t = M.state.T();
    const lang = app.lang;
    const { esc } = M.utils;
    const { ico, brandLogo } = M.icons;

    function getExpansionTitle(expId, fallback) {
      const tr =
        DATA.EXPANSION_TRANSLATIONS &&
        DATA.EXPANSION_TRANSLATIONS[expId] &&
        DATA.EXPANSION_TRANSLATIONS[expId][lang];
      if (typeof tr === 'string') return tr;
      if (tr && typeof tr.title === 'string') return tr.title;
      return fallback;
    }

    const step = app.setup.step || 'version';

    // ========================================================================
    // STEP 1 / 3: Edition Showcase (Fits 100% in Single Mobile Screen)
    // ========================================================================
    if (step === 'version') {
      const mansionTitle = getExpansionTitle('mansion', lang === 'ru' ? 'Покинутый особняк' : 'Abandoned Mansion');
      const secretsTitle = getExpansionTitle('secrets', lang === 'ru' ? 'Секреты Советов' : 'Secrets of the Soviets');
      const upcomingList = (DATA.EXPANSIONS || []).filter((e) => !e.available);

      return (
        '<div class="screen-fit">' +
        renderStepRail(
          1,
          3,
          lang === 'ru' ? 'Шаг 1 · Выберите коробку' : 'Step 1 · Choose Edition',
          lang === 'ru' ? '1 из 3' : '1 of 3'
        ) +

        '<div class="edition-grid">' +
        // Mansion Card
        '<button type="button" class="edition-card edition-mansion" data-act="select-version" data-id="mansion">' +
        '<div class="edition-card-bg" aria-hidden="true">' +
        '<img class="edition-card-img" src="' + EDITION_ART.mansion + '" alt="' + esc(mansionTitle) + '" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'" />' +
        '</div>' +
        '<div class="edition-card-scrim" aria-hidden="true"></div>' +
        '<div class="edition-card-content">' +
        '<div class="edition-card-head">' +
        '<span class="edition-emblem">' + brandLogo('mansion') + '</span>' +
        '<div style="min-width:0">' +
        '<div class="edition-name">' + esc(mansionTitle) + '</div>' +
        '<div class="edition-meta">' + esc(lang === 'ru' ? 'Базовая коробка · 4 крыла' : 'Core Box · 4 Wings') + '</div>' +
        '</div>' +
        '</div>' +
        '<p class="edition-desc">' +
        esc(
          lang === 'ru'
            ? 'Медиум ведёт Охотников по призрачному особняку с артефактами, проклятиями крыльев и свойствами комнат.'
            : 'Guide Hunters through a haunted mansion with artifacts, wing curses, and room traits.'
        ) +
        '</p>' +
        '<div class="edition-cta-row">' +
        '<span>' + esc(lang === 'ru' ? '2–7 игроков · Оффлайн' : '2–7 players · Offline') + '</span>' +
        '<span class="row-wrap" style="gap:0.2rem">' + esc(lang === 'ru' ? 'Выбрать' : 'Select') + ico('chevronRight', 'xs') + '</span>' +
        '</div>' +
        '</div>' +
        '</button>' +

        // Secrets Card
        '<button type="button" class="edition-card edition-secrets" data-act="select-version" data-id="secrets">' +
        '<div class="edition-card-bg" aria-hidden="true">' +
        '<img class="edition-card-img" src="' + EDITION_ART.secrets + '" alt="' + esc(secretsTitle) + '" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'" />' +
        '</div>' +
        '<div class="edition-card-scrim" aria-hidden="true"></div>' +
        '<div class="edition-card-content">' +
        '<div class="edition-card-head">' +
        '<span class="edition-emblem">' + brandLogo('secrets') + '</span>' +
        '<div style="min-width:0">' +
        '<div class="edition-name">' + esc(secretsTitle) + '</div>' +
        '<div class="edition-meta">' + esc(lang === 'ru' ? 'Маяковский-404 · Телеграммы' : 'Mayakovsky-404 · Telegrams') + '</div>' +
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
        '<span class="row-wrap" style="gap:0.2rem">' + esc(lang === 'ru' ? 'Выбрать' : 'Select') + ico('chevronRight', 'xs') + '</span>' +
        '</div>' +
        '</div>' +
        '</button>' +
        '</div>' +

        // Compact single-row trigger for upcoming editions modal (preserves 1-screen fit)
        (upcomingList.length > 0
          ? '<button type="button" class="tap-row" style="min-height:2.85rem;padding:0.45rem 0.8rem" data-act="open-upcoming">' +
            '<span class="tap-row-left">' +
            '<span class="tap-row-icon" style="width:1.95rem;height:1.95rem">' + ico('layers', 'xs') + '</span>' +
            '<span class="tap-row-title" style="font-size:0.82rem">' + esc(lang === 'ru' ? 'Скоро в серии' : 'Upcoming Editions') + '</span>' +
            '</span>' +
            '<span class="tap-row-right tabular-nums">' + upcomingList.length + ico('chevronRight', 'xs') + '</span>' +
            '</button>'
          : '') +
        '</div>'
      );
    }

    const versionKey = M.state.getActiveVersionKey();
    const ed = M.state.getActiveEdition(versionKey);
    const setup = M.state.getActiveSetup();
    const labels = ed.getSetupLabels(t);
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

    // ========================================================================
    // STEP 2 / 3: Mode & Difficulty (Zero-Scroll Tactile Cards)
    // ========================================================================
    if (step === 'mode') {
      const diffValue = setup.modifiers.mixedDifficulty ? 'mixed' : setup.difficulty;

      return (
        '<div class="screen-fit">' +
        renderStepRail(
          2,
          3,
          lang === 'ru' ? 'Шаг 2 · Режим и сложность' : 'Step 2 · Mode & Difficulty',
          editionTitle
        ) +

        '<div class="wizard-body">' +
        // Mode Cards
        '<div class="wizard-block">' +
        '<div class="field-label">' +
        '<span>' + esc(t.gameMode || (lang === 'ru' ? 'Сколько игроков за столом?' : 'How many players?')) + '</span>' +
        '<span>' + esc(setup.mode === 'duo' ? (lang === 'ru' ? 'Кооператив' : 'Co-op') : (lang === 'ru' ? 'Команда vs Призрак' : 'Team vs Ghost')) + '</span>' +
        '</div>' +
        '<div class="choice-grid-2">' +
        '<button type="button" class="game-choice-card' + (setup.mode === 'standard' ? ' active' : '') + '" data-act="set-mode" data-val="standard">' +
        '<span class="game-choice-icon">' + ico('users', 'sm') + '</span>' +
        '<div class="game-choice-title">' + esc(t.standardMode || (lang === 'ru' ? 'Обычный' : 'Standard')) + '</div>' +
        '<div class="game-choice-desc">' + esc(lang === 'ru' ? '3–7 игроков · Соперничество' : '3–7 players · Classic vs') + '</div>' +
        '</button>' +
        '<button type="button" class="game-choice-card' + (setup.mode === 'duo' ? ' active' : '') + '" data-act="set-mode" data-val="duo">' +
        '<span class="game-choice-icon">' + ico('userCheck', 'sm') + '</span>' +
        '<div class="game-choice-title">' + esc(t.duoMode || (lang === 'ru' ? 'Дуэт' : 'Duo')) + '</div>' +
        '<div class="game-choice-desc">' + esc(lang === 'ru' ? '2 игрока · Против колоды' : '2 players · Vs the Deck') + '</div>' +
        '</button>' +
        '</div>' +
        (setup.mode === 'duo'
          ? '<div class="duo-inline">' +
            '<span>' + esc(lang === 'ru' ? 'Цель запечатывания' : 'Seal target') + '</span>' +
            '<div class="duo-pills">' +
            [5, 6, 7]
              .map(
                (n) =>
                  '<button type="button" class="duo-num-btn tabular-nums' +
                  (setup.duoTarget === n ? ' active' : '') +
                  '" data-act="set-duo-target" data-val="' + n + '">' + n + '</button>'
              )
              .join('') +
            '</div>' +
            '</div>'
          : '') +
        '</div>' +

        // Side / Difficulty Cards
        '<div class="wizard-block">' +
        '<div class="field-label"><span>' + esc(labels.diffLabel) + '</span></div>' +
        '<div class="choice-grid-3">' +
        '<button type="button" class="game-choice-card compact' + (diffValue === 'silver' ? ' active' : '') + '" data-act="set-diff" data-val="silver">' +
        '<span class="game-choice-icon">' + ico('shield', 'sm') + '</span>' +
        '<div class="game-choice-title">' + esc(labels.silverTitle) + '</div>' +
        '<div class="game-choice-desc">' + esc(lang === 'ru' ? 'Базовые' : 'Standard') + '</div>' +
        '</button>' +
        '<button type="button" class="game-choice-card compact' + (diffValue === 'gold' ? ' active' : '') + '" data-act="set-diff" data-val="gold">' +
        '<span class="game-choice-icon">' + ico('star', 'sm') + '</span>' +
        '<div class="game-choice-title">' + esc(labels.goldTitle) + '</div>' +
        '<div class="game-choice-desc">' + esc(lang === 'ru' ? 'Сложнее' : 'Harder') + '</div>' +
        '</button>' +
        '<button type="button" class="game-choice-card compact' + (diffValue === 'mixed' ? ' active' : '') + '" data-act="set-diff" data-val="mixed">' +
        '<span class="game-choice-icon">' + ico('shuffle', 'sm') + '</span>' +
        '<div class="game-choice-title">' + esc(labels.mixedTitle) + '</div>' +
        '<div class="game-choice-desc">' + esc(lang === 'ru' ? '5 + 5' : '5 + 5') + '</div>' +
        '</button>' +
        '</div>' +
        '</div>' +
        '</div>' +

        // Right-Hand Ergonomic Navigation Dock
        '<div class="dock-bar">' +
        '<button type="button" class="btn btn-sec btn-icon" data-act="setup-prev-step" aria-label="' + esc(t.back || 'Back') + '">' +
        ico('arrowLeft', 'sm') +
        '</button>' +
        '<button type="button" class="btn btn-primary btn-grow" data-act="setup-next-step">' +
        esc(lang === 'ru' ? 'Далее: Правила и колоды' : 'Next: Rules & Decks') + ' ' + ico('arrowRight', 'sm') +
        '</button>' +
        '</div>' +
        '</div>'
      );
    }

    // ========================================================================
    // STEP 3 / 3: Rule Presets, Packs, Modifiers & Launch (Zero Scroll)
    // ========================================================================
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

    return (
      '<div class="screen-fit">' +
      renderStepRail(
        3,
        3,
        lang === 'ru' ? 'Шаг 3 · Правила и колоды' : 'Step 3 · Rules & Decks',
        editionTitle
      ) +

      '<div class="wizard-body">' +
      // Rule Presets Grid
      (Array.isArray(DATA.RULE_PRESETS) && DATA.RULE_PRESETS.length > 0
        ? '<div class="wizard-block">' +
          '<div class="field-label"><span>' + esc(lang === 'ru' ? 'Стиль партии' : 'Rule Preset') + '</span></div>' +
          '<div class="preset-grid">' +
          DATA.RULE_PRESETS.map((p) => {
            const isAct = activePreset && activePreset.id === p.id;
            const title = lang === 'ru' ? p.titleRu : p.titleEn;
            const desc = lang === 'ru' ? p.descRu || '' : p.descEn || '';
            return (
              '<button type="button" class="preset-card' + (isAct ? ' active' : '') + '" data-act="apply-rule-preset" data-id="' + esc(p.id) + '">' +
              '<div class="preset-card-title">' + esc(title) + '</div>' +
              (desc ? '<div class="preset-card-sub">' + esc(desc) + '</div>' : '') +
              '</button>'
            );
          }).join('') +
          '</div>' +
          '</div>'
        : '') +

      // 2 Clean Summary Tap Rows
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
          ? (lang === 'ru' ? 'Активно модификаторов: ' : 'Active modifiers: ') + enabledModCount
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
      '</div>' +

      // Bottom Dock
      '<div class="dock-bar">' +
      '<button type="button" class="btn btn-sec btn-icon" data-act="setup-prev-step" aria-label="' + esc(t.back || 'Back') + '">' +
      ico('arrowLeft', 'sm') +
      '</button>' +
      '<button type="button" class="btn btn-primary btn-grow" data-act="start-game">' +
      ico('play', 'sm') + ' ' + esc(t.startInvestigation || (lang === 'ru' ? 'Начать партию' : 'Start Game')) +
      '</button>' +
      '</div>' +
      '</div>'
    );
  }

  M.ui.renderStepRail = renderStepRail;
  M.ui.renderSetupScreen = renderSetupScreen;
})(window);
