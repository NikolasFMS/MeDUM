/* ==========================================================================
   Bottom Sheets & Dialog Modals
   settings, modifiers, actions, plan, effects, timer, roomInfo, packs,
   rules, history, homeConfirm, huntConfirm, violationConfirm,
   clearCacheConfirm, iosInstall
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  M.ui = M.ui || {};

  function wrapSheet(opts) {
    const { esc } = M.utils;
    const { ico } = M.icons;
    const overlayCls = 'sheet-overlay' + (opts.center ? ' dialog-center' : '');
    const panelCls = 'sheet-panel' + (opts.wide ? ' wide' : opts.compact ? ' compact' : '');
    return (
      '<div class="' + overlayCls + '" data-act="close-modal-backdrop">' +
      '<div class="' + panelCls + '" role="dialog" aria-modal="true">' +
      (opts.center ? '' : '<div class="sheet-handle-zone" id="sheet-drag-handle" aria-hidden="true"><div class="sheet-handle"></div></div>') +
      '<div class="sheet-header">' +
      '<h3 class="sheet-title">' + (opts.icon ? ico(opts.icon, 'sm') : '') + ' ' + esc(opts.title) + '</h3>' +
      '<button type="button" class="sheet-close-btn" data-act="close-modal" aria-label="Close">' + ico('close', 'sm') + '</button>' +
      '</div>' +
      '<div class="sheet-body" id="sheet-scroll-body">' + opts.body + '</div>' +
      (opts.footer ? '<div class="sheet-footer">' + opts.footer + '</div>' : '') +
      '</div>' +
      '</div>'
    );
  }

  function renderSettingsSheet() {
    const app = M.app;
    const lang = app.lang;
    const { esc } = M.utils;
    const { ico } = M.icons;
    const musicOn =
      typeof M.sound.isMusicEnabled === 'function'
        ? M.sound.isMusicEnabled()
        : Boolean(M.sound.isAmbientActive && M.sound.isAmbientActive());
    const sfxOn =
      typeof M.sound.isSfxEnabled === 'function' ? M.sound.isSfxEnabled() : !M.sound.muted;
    const hapticsOn =
      typeof M.haptics.isEnabled === 'function' ? M.haptics.isEnabled() : Boolean(M.haptics.enabled);
    const hasHistory = Boolean(app.gameState && app.gameState.roundHistory && app.gameState.roundHistory.length > 0);

    const body =
      // Quick Actions Grid (Replaces cluttered header buttons: Rules, Music, Lang, History/Install)
      '<div class="sheet-section">' +
      '<div class="sheet-section-title">' + esc(lang === 'ru' ? 'Быстрые действия' : 'Quick Actions') + '</div>' +
      '<div class="quick-menu-grid">' +
      '<button type="button" class="quick-tile" data-act="open-rules">' +
      ico('book', 'sm') +
      '<span class="quick-tile-text">' +
      '<span class="quick-tile-title">' + esc(lang === 'ru' ? 'Правила' : 'Rules') + '</span>' +
      '<span class="quick-tile-sub">' + esc(lang === 'ru' ? 'Справочник игры' : 'Game guide') + '</span>' +
      '</span>' +
      '</button>' +

      '<button type="button" class="quick-tile' + (musicOn ? ' active' : '') + '" data-act="toggle-music">' +
      ico('music', 'sm') +
      '<span class="quick-tile-text">' +
      '<span class="quick-tile-title">' + esc(lang === 'ru' ? 'Музыка' : 'Music') + '</span>' +
      '<span class="quick-tile-sub">' + esc(musicOn ? (lang === 'ru' ? 'Включена' : 'On') : (lang === 'ru' ? 'Выключена' : 'Off')) + '</span>' +
      '</span>' +
      '</button>' +

      '<button type="button" class="quick-tile" data-act="toggle-lang">' +
      ico('globe', 'sm') +
      '<span class="quick-tile-text">' +
      '<span class="quick-tile-title">' + esc(lang === 'ru' ? 'Язык: RU' : 'Lang: EN') + '</span>' +
      '<span class="quick-tile-sub">' + esc(lang === 'ru' ? 'Переключить на EN' : 'Switch to RU') + '</span>' +
      '</span>' +
      '</button>' +

      (hasHistory
        ? '<button type="button" class="quick-tile" data-act="open-history">' +
          ico('history', 'sm') +
          '<span class="quick-tile-text">' +
          '<span class="quick-tile-title">' + esc(lang === 'ru' ? 'История' : 'History') + '</span>' +
          '<span class="quick-tile-sub tabular-nums">' + app.gameState.roundHistory.length + ' ' + esc(lang === 'ru' ? 'раунд.' : 'rounds') + '</span>' +
          '</span>' +
          '</button>'
        : '<button type="button" class="quick-tile" data-act="install-pwa">' +
          ico('phone', 'sm') +
          '<span class="quick-tile-text">' +
          '<span class="quick-tile-title">' + esc(app.isInstalled ? (lang === 'ru' ? 'Установлено' : 'Installed') : (lang === 'ru' ? 'На экран' : 'Install App')) + '</span>' +
          '<span class="quick-tile-sub">' + esc(lang === 'ru' ? 'Автономный PWA' : 'Offline PWA') + '</span>' +
          '</span>' +
          '</button>') +
      '</div>' +
      '</div>' +

      // Appearance
      '<div class="sheet-section">' +
      '<div class="sheet-section-title">' + esc(lang === 'ru' ? 'Оформление' : 'Appearance') + '</div>' +
      '<div class="seg-control">' +
      '<button type="button" class="seg-btn' + (app.themeMode === 'dark' ? ' active' : '') + '" data-act="set-theme" data-val="dark">' +
      ico('moon', 'xs') + ' ' + esc(lang === 'ru' ? 'Тёмная' : 'Dark') +
      '</button>' +
      '<button type="button" class="seg-btn' + (app.themeMode === 'light' ? ' active' : '') + '" data-act="set-theme" data-val="light">' +
      ico('sun', 'xs') + ' ' + esc(lang === 'ru' ? 'Светлая' : 'Light') +
      '</button>' +
      '</div>' +

      '<div class="seg-control">' +
      [
        { id: 'atmospheric', ru: 'Атмосфера', en: 'Atmospheric' },
        { id: 'minimalist', ru: 'Минимализм', en: 'Minimal' },
        { id: 'classic', ru: 'Классика', en: 'Classic' },
      ]
        .map(
          (st) =>
            '<button type="button" class="seg-btn' + (app.uiStyle === st.id ? ' active' : '') + '" data-act="set-style" data-val="' + st.id + '">' +
            esc(lang === 'ru' ? st.ru : st.en) +
            '</button>'
        )
        .join('') +
      '</div>' +

      '<div class="grid-4">' +
      [
        { id: 'rounded', label: 'Philosopher' },
        { id: 'sans', label: 'Manrope' },
        { id: 'serif', label: 'Lora' },
        { id: 'system', label: 'System' },
      ]
        .map(
          (f) =>
            '<button type="button" class="btn btn-xs ' + (app.fontFamily === f.id ? 'btn-primary' : 'btn-sec') + '" data-act="set-font" data-val="' + f.id + '">' +
            esc(f.label) +
            '</button>'
        )
        .join('') +
      '</div>' +

      '<div class="grid-4">' +
      [
        { id: 'sm', label: 'S' },
        { id: 'md', label: 'M' },
        { id: 'lg', label: 'L' },
        { id: 'xl', label: 'XL' },
      ]
        .map(
          (sz) =>
            '<button type="button" class="btn btn-xs ' + (app.fontSize === sz.id ? 'btn-primary' : 'btn-sec') + '" data-act="set-font-size" data-val="' + sz.id + '">' +
            esc(sz.label) +
            '</button>'
        )
        .join('') +
      '</div>' +
      '</div>' +

      // Sound & Device
      '<div class="sheet-section">' +
      '<div class="sheet-section-title">' + esc(lang === 'ru' ? 'Звук и экран' : 'Sound & Device') + '</div>' +
      '<button type="button" class="toggle-row" data-act="toggle-sfx">' +
      '<span class="toggle-copy"><span class="toggle-title">' + esc(lang === 'ru' ? 'Звуковые эффекты' : 'Sound Effects') + '</span></span>' +
      '<span class="switch-pill' + (sfxOn ? ' on' : '') + '"></span>' +
      '</button>' +
      '<button type="button" class="toggle-row" data-act="toggle-haptics">' +
      '<span class="toggle-copy"><span class="toggle-title">' + esc(lang === 'ru' ? 'Тактильная вибрация' : 'Haptic Feedback') + '</span></span>' +
      '<span class="switch-pill' + (hapticsOn ? ' on' : '') + '"></span>' +
      '</button>' +
      '<button type="button" class="toggle-row" data-act="toggle-wakelock">' +
      '<span class="toggle-copy"><span class="toggle-title">' + esc(lang === 'ru' ? 'Не выключать экран в игре' : 'Keep Screen Awake') + '</span></span>' +
      '<span class="switch-pill' + (app.keepAwake ? ' on' : '') + '"></span>' +
      '</button>' +
      '</div>' +

      // Offline, Safe Reinstall & PWA Section
      '<div class="sheet-section">' +
      '<div class="sheet-section-title">' + esc(lang === 'ru' ? 'Приложение и обновления' : 'App & Updates') + '</div>' +
      '<div class="info-block emerald">' +
      '<div class="info-block-title">' +
      '<span>' + esc(lang === 'ru' ? 'Переустановка без потери сохранений' : 'Safe Reinstall (Keep Saves)') + '</span>' +
      '</div>' +
      '<div class="info-block-body">' +
      esc(
        lang === 'ru'
          ? 'Перезагрузит кэш, файлы и Service Worker с нуля. Текущая партия, выбранные наборы и настройки останутся в полной сохранности.'
          : 'Refreshes app files, cache, and Service Worker cleanly. Your active match, packs, and settings stay completely intact.'
      ) +
      '</div>' +
      '<div class="row-wrap" style="margin-top:0.25rem">' +
      '<button type="button" class="btn btn-sm btn-emerald btn-full" data-act="open-reinstall-confirm">' +
      ico('reinstall', 'sm') + ' ' + esc(lang === 'ru' ? 'Переустановить без потери сохранений' : 'Reinstall Without Losing Saves') +
      '</button>' +
      '</div>' +
      '</div>' +

      '<div class="info-block">' +
      '<div class="info-block-title">' +
      '<span>' + esc(app.swReady ? (lang === 'ru' ? 'Готово к работе без интернета' : 'Ready for Offline Play') : (lang === 'ru' ? 'Автономный режим активен' : 'Offline Mode Active')) + '</span>' +
      '</div>' +
      '<div class="row-wrap" style="margin-top:0.15rem">' +
      (app.swUpdateAvailable
        ? '<button type="button" class="btn btn-xs btn-primary" data-act="apply-sw-update">' +
          ico('download', 'xs') + ' ' + esc(lang === 'ru' ? 'Применить обновление' : 'Apply Update') +
          '</button>'
        : '') +
      (!app.isInstalled
        ? '<button type="button" class="btn btn-xs btn-sec" data-act="install-pwa">' +
          ico('phone', 'xs') + ' ' + esc(lang === 'ru' ? 'Установить на телефон' : 'Install on Phone') +
          '</button>'
        : '') +
      '<button type="button" class="btn btn-xs btn-ghost" data-act="open-clear-cache">' +
      ico('trash', 'xs') + ' ' + esc(lang === 'ru' ? 'Полный сброс данных' : 'Erase All Data') +
      '</button>' +
      '</div>' +
      '</div>' +
      '</div>';

    return wrapSheet({
      title: lang === 'ru' ? 'Меню и настройки' : 'Menu & Settings',
      icon: 'settings',
      body,
    });
  }

  function renderModifiersSheet() {
    const app = M.app;
    const DATA = root.MEDIUM_DATA;
    const lang = app.lang;
    const setup = M.state.getActiveSetup();
    const { esc } = M.utils;
    const activePreset = M.state.getMatchingRulePreset(setup.modifiers, setup.mode);

    const modItems = [
      {
        key: 'enableTelegrams',
        hideInDuo: true,
        ru: 'Телеграммы',
        en: 'Telegrams',
        descRu: 'Секретные условия раунда (№1–10), которые разыгрывает Шпион/Призрак.',
        descEn: 'Secret round rules (#1–10) played by the Spy/Ghost.',
      },
      {
        key: 'enableWingCurses',
        ru: 'Проклятия крыльев',
        en: 'Wing Curses',
        descRu: 'Уникальные эффекты Оккультного, Медицинского, Забытого крыльев и Территории.',
        descEn: 'Unique effects from Occult, Medical, Forgotten Wings, and Grounds.',
      },
      {
        key: 'enableRoomProperties',
        ru: 'Свойства комнат',
        en: 'Room Properties',
        descRu: 'Архив, Святилище, Зеркало и Лабиринт меняют ход раунда.',
        descEn: 'Archive, Sanctuary, Mirror, and Labyrinth alter round rules.',
      },
      {
        key: 'enableArtifactCategories',
        ru: 'Категории артефактов',
        en: 'Artifact Categories',
        descRu: 'Запечатывание даёт бонусы: Орудие, Реликвия, Знание, Предмет.',
        descEn: 'Sealing grants category bonuses: Tool, Relic, Knowledge, Object.',
      },
      {
        key: 'enableRiskActions',
        ru: 'Рискованные действия',
        en: 'Risk Actions',
        descRu: 'Расширение канала (Медиум) и Обвал стен (Призрак).',
        descEn: 'Widen Channel (Medium) and Wall Collapse (Ghost).',
      },
      {
        key: 'enableCatchUp',
        ru: 'Второе дыхание',
        en: 'Catch-Up (Second Wind)',
        descRu: 'При отставании 2+ команда получает бесплатные замены подсказок.',
        descEn: 'Trailing by 2+ grants free clue swaps to keep matches tense.',
      },
      {
        key: 'mediumInsightEnabled',
        ru: 'Озарение Медиума',
        en: 'Medium Insight',
        descRu: '1 раз за партию добрать 2 дополнительные карты подсказок.',
        descEn: 'Once per match, draw 2 extra clue cards.',
      },
      {
        key: 'ghostIllusionEnabled',
        hideInDuo: true,
        ru: 'Иллюзия Призрака',
        en: 'Ghost Illusion',
        descRu: '1 раз за партию подбросить 2 ложные подсказки вместо 1.',
        descEn: 'Once per match, plant 2 decoy clues instead of 1.',
      },
      {
        key: 'blitzTimer',
        ru: 'Блиц-таймер',
        en: 'Blitz Timer',
        descRu: '60 сек на обсуждение, минус 10 сек за каждую потерянную комнату.',
        descEn: '60s timer, minus 10s per lost room.',
      },
      {
        key: 'mixedDifficulty',
        ru: 'Смешанные стороны',
        en: 'Mixed Sides',
        descRu: '5 комнат простой стороны и 5 сложной в одной партии.',
        descEn: 'Mix 5 easy-side and 5 hard-side rooms on one board.',
      },
      {
        key: 'mixCrossBoxArtifacts',
        ru: 'Кроссовер артефактов',
        en: 'Cross-Box Artifacts',
        descRu: 'Смешать 5 артефактов Особняка и 5 зацепок Маяковского-404.',
        descEn: 'Mix 5 Mansion artifacts and 5 Mayakovsky-404 hooks.',
      },
    ];

    const body =
      (Array.isArray(DATA.RULE_PRESETS)
        ? '<div class="sheet-section">' +
          '<div class="sheet-section-title">' + esc(lang === 'ru' ? 'Готовые пресеты' : 'Rule Presets') + '</div>' +
          '<div class="preset-strip">' +
          DATA.RULE_PRESETS.map((p) => {
            const isAct = activePreset && activePreset.id === p.id;
            return (
              '<button type="button" class="preset-chip' + (isAct ? ' active' : '') + '" data-act="apply-rule-preset" data-id="' + esc(p.id) + '">' +
              esc(lang === 'ru' ? p.titleRu : p.titleEn) +
              '</button>'
            );
          }).join('') +
          '</div>' +
          '</div>'
        : '') +
      '<div class="stack-xs">' +
      modItems
        .filter((m) => !(m.hideInDuo && setup.mode === 'duo'))
        .map((m) => {
          const on = Boolean(setup.modifiers[m.key]);
          return (
            '<button type="button" class="toggle-row' + (on ? ' active' : '') + '" data-act="toggle-modifier" data-id="' + m.key + '">' +
            '<span class="toggle-copy">' +
            '<span class="toggle-title">' + esc(lang === 'ru' ? m.ru : m.en) + '</span>' +
            '<span class="toggle-desc">' + esc(lang === 'ru' ? m.descRu : m.descEn) + '</span>' +
            '</span>' +
            '<span class="switch-pill' + (on ? ' on' : '') + '"></span>' +
            '</button>'
          );
        })
        .join('') +
      '</div>';

    return wrapSheet({
      title: lang === 'ru' ? 'Модификаторы правил' : 'Rule Modifiers',
      icon: 'sliders',
      body,
      footer: '<button type="button" class="btn btn-primary btn-sm" data-act="close-modal">' + esc(lang === 'ru' ? 'Готово' : 'Done') + '</button>',
    });
  }

  function renderActionsSheet() {
    const gs = M.app.gameState;
    const app = M.app;
    const lang = app.lang;
    const { esc } = M.utils;
    if (!gs || gs.phase !== 'vision') return '';

    const blocks = [];

    if (gs.visionStep === 'medium_select') {
      const selCount = gs.chosenClues.length;

      // Deck Cache active picker
      if (Array.isArray(gs.activeDeckCache) && gs.activeDeckCache.length > 0) {
        const pickedId = app.selectedCacheCardId || gs.activeDeckCache[0].id;
        blocks.push(
          '<div class="info-block accent">' +
            '<div class="info-block-title">' + esc(lang === 'ru' ? 'Тайник колоды (выберите 1 карту)' : 'Deck Cache (pick 1 card)') + '</div>' +
            '<div class="grid-3">' +
            gs.activeDeckCache
              .map(
                (c) =>
                  '<button type="button" class="btn btn-xs ' +
                  (pickedId === c.id ? 'btn-primary' : 'btn-sec') +
                  '" data-act="pick-cache-card" data-id="' + esc(c.id) + '">' +
                  esc(M.state.getClueLabel(c)) +
                  '</button>'
              )
              .join('') +
            '</div>' +
            '<div class="info-block-body">' +
            esc(
              selCount === 1
                ? (lang === 'ru' ? 'Выбрана 1 карта с руки для обмена.' : '1 hand card selected to swap.')
                : lang === 'ru'
                ? 'Сначала выберите ровно 1 карту на руке для обмена.'
                : 'Select exactly 1 card in your hand first.'
            ) +
            '</div>' +
            '<div class="grid-2">' +
            '<button type="button" class="btn btn-xs btn-sec" data-act="skip-deck-cache">' + esc(lang === 'ru' ? 'Вернуть в колоду' : 'Return') + '</button>' +
            '<button type="button" class="btn btn-xs btn-primary" data-act="confirm-deck-cache"' + (selCount === 1 ? '' : ' disabled') + '>' + esc(lang === 'ru' ? 'Обменять' : 'Swap') + '</button>' +
            '</div>' +
            '</div>'
        );
      } else if ((gs.pendingMediumCacheCount || 0) > 0) {
        blocks.push(
          '<div class="info-block accent">' +
            '<div class="info-block-title"><span>' + esc(lang === 'ru' ? 'Тайник колоды' : 'Deck Cache') + '</span><span class="tabular-nums">×' + gs.pendingMediumCacheCount + '</span></div>' +
            '<div class="info-block-body">' + esc(lang === 'ru' ? 'Посмотрите 3 верхние карты колоды и обменяйте одну на карту с руки.' : 'Peek at top 3 deck cards and swap one with a hand card.') + '</div>' +
            '<button type="button" class="btn btn-sm btn-primary" data-act="open-deck-cache">' + esc(lang === 'ru' ? 'Открыть тайник' : 'Open Cache') + '</button>' +
            '</div>'
        );
      }

      if ((gs.roundMediumSwapsLeft || 0) > 0) {
        const canSwap = selCount > 0 && selCount <= gs.roundMediumSwapsLeft;
        blocks.push(
          '<div class="info-block">' +
            '<div class="info-block-title"><span>' + esc(lang === 'ru' ? 'Бесплатные замены' : 'Free Clue Swaps') + '</span><span class="text-accent tabular-nums">' + gs.roundMediumSwapsLeft + '</span></div>' +
            '<div class="info-block-body">' + esc(lang === 'ru' ? 'Выберите от 1 до ' + gs.roundMediumSwapsLeft + ' карт на руке и замените их из колоды.' : 'Select 1–' + gs.roundMediumSwapsLeft + ' cards in hand to swap.') + '</div>' +
            '<button type="button" class="btn btn-sm btn-primary" data-act="swap-medium-selected"' + (canSwap ? '' : ' disabled') + '>' +
            esc(lang === 'ru' ? 'Заменить выбранные (' + selCount + ')' : 'Swap Selected (' + selCount + ')') +
            '</button>' +
            '</div>'
        );
      }

      if (M.telegrams.areTelegramsEnabled(gs) && !gs.majorTelegramSwapUsedThisRound) {
        blocks.push(
          '<div class="info-block red">' +
            '<div class="info-block-title">' + esc(lang === 'ru' ? 'Срочный обмен за телеграмму' : 'Urgent Swap for Telegram') + '</div>' +
            '<div class="info-block-body">' + esc(lang === 'ru' ? 'Обменяйте любые выбранные карты с руки, но в раунде откроется случайная телеграмма.' : 'Swap selected hand cards, but draw 1 active Telegram.') + '</div>' +
            '<button type="button" class="btn btn-sm btn-danger" data-act="major-telegram-swap"' + (selCount > 0 ? '' : ' disabled') + '>' +
            esc(lang === 'ru' ? 'Обменять (' + selCount + ') + Телеграмма' : 'Swap (' + selCount + ') + Telegram') +
            '</button>' +
            '</div>'
        );
      }

      if (gs.modifiers.mediumInsightEnabled && !gs.mediumInsightUsed) {
        blocks.push(
          '<div class="info-block accent">' +
            '<div class="info-block-title">' + esc(lang === 'ru' ? 'Озарение (1 раз за игру)' : 'Insight (Once per match)') + '</div>' +
            '<div class="info-block-body">' + esc(lang === 'ru' ? 'Возьмите 2 дополнительные карты подсказок из колоды.' : 'Draw 2 extra clue cards from the deck.') + '</div>' +
            '<button type="button" class="btn btn-sm btn-primary" data-act="activate-insight">' + esc(lang === 'ru' ? 'Активировать Озарение (+2)' : 'Activate Insight (+2)') + '</button>' +
            '</div>'
        );
      }

      if (gs.modifiers.enableRiskActions && (gs.mediumChannelUsesLeft || 0) > 0 && !gs.mediumChannelUsedThisRound) {
        const canWiden = selCount > 0 && selCount <= 3;
        blocks.push(
          '<div class="info-block">' +
            '<div class="info-block-title"><span>' + esc(lang === 'ru' ? 'Расширить канал' : 'Widen Channel') + '</span><span class="tabular-nums">' + gs.mediumChannelUsesLeft + '/2</span></div>' +
            '<div class="info-block-body">' + esc(lang === 'ru' ? 'Сбросьте до 3 выбранных карт и доберите новые. Цена: Призрак получит 2 замены (в Дуэте −15 сек).' : 'Swap up to 3 chosen cards. Cost: Ghost gets 2 swaps (Duo: −15s).') + '</div>' +
            '<button type="button" class="btn btn-sm btn-primary" data-act="widen-channel"' + (canWiden ? '' : ' disabled') + '>' +
            esc(lang === 'ru' ? 'Расширить (' + selCount + '/3)' : 'Widen (' + selCount + '/3)') +
            '</button>' +
            '</div>'
        );
      }

      if (gs.modifiers.enableWingCurses && (gs.activeWingIds || []).includes('pack-occult') && !gs.occultTranceUsed) {
        const canTrance = selCount > 0 && selCount <= 3;
        blocks.push(
          '<div class="info-block purple">' +
            '<div class="info-block-title">' + esc(lang === 'ru' ? 'Оккультный транс' : 'Occult Trance') + '</div>' +
            '<div class="info-block-body">' + esc(lang === 'ru' ? 'Замените до 3 выбранных карт. Призрак получит +1 карту.' : 'Swap up to 3 selected cards. Ghost draws +1 card.') + '</div>' +
            '<button type="button" class="btn btn-sm btn-purple" data-act="activate-trance"' + (canTrance ? '' : ' disabled') + '>' +
            esc(lang === 'ru' ? 'Войти в транс (' + selCount + '/3)' : 'Enter Trance (' + selCount + '/3)') +
            '</button>' +
            '</div>'
        );
      }
    } else if (gs.visionStep === 'ghost_add') {
      const gSel = (gs.ghostChosenClues || []).length;

      if ((gs.roundGhostSwapsLeft || 0) > 0) {
        const canSwap = gSel > 0 && gSel <= gs.roundGhostSwapsLeft;
        blocks.push(
          '<div class="info-block purple">' +
            '<div class="info-block-title"><span>' + esc(lang === 'ru' ? 'Бесплатные замены' : 'Free Swaps') + '</span><span class="tabular-nums">' + gs.roundGhostSwapsLeft + '</span></div>' +
            '<div class="info-block-body">' + esc(lang === 'ru' ? 'Замените от 1 до ' + gs.roundGhostSwapsLeft + ' выбранных карт с руки.' : 'Swap 1–' + gs.roundGhostSwapsLeft + ' selected cards.') + '</div>' +
            '<button type="button" class="btn btn-sm btn-purple" data-act="swap-ghost-selected"' + (canSwap ? '' : ' disabled') + '>' +
            esc(lang === 'ru' ? 'Заменить (' + gSel + ')' : 'Swap (' + gSel + ')') +
            '</button>' +
            '</div>'
        );
      }

      if (gs.modifiers.ghostIllusionEnabled && !gs.ghostIllusionUsed) {
        blocks.push(
          '<button type="button" class="toggle-row' + (gs.ghostIllusionActive ? ' active' : '') + '" data-act="toggle-ghost-illusion">' +
            '<span class="toggle-copy">' +
            '<span class="toggle-title">' + esc(lang === 'ru' ? 'Иллюзия Призрака (2 ложные карты)' : 'Ghost Illusion (2 Decoys)') + '</span>' +
            '<span class="toggle-desc">' + esc(lang === 'ru' ? '1 раз за партию добавьте сразу 2 ложные подсказки.' : 'Once per game, add 2 decoy clues.') + '</span>' +
            '</span>' +
            '<span class="switch-pill' + (gs.ghostIllusionActive ? ' on' : '') + '"></span>' +
            '</button>'
        );
      }

      if (gs.modifiers.enableRiskActions && !gs.ghostWallCollapseUsed) {
        blocks.push(
          '<div class="info-block red">' +
            '<div class="info-block-title">' + esc(lang === 'ru' ? 'Обвал стен (1 раз за игру)' : 'Wall Collapse (Once per match)') + '</div>' +
            '<div class="info-block-body">' + esc(lang === 'ru' ? 'Сбросьте всю руку и возьмите 5 новых карт. Цена: +30 сек к таймеру Охотников.' : 'Discard entire hand and draw 5 new cards. Cost: +30s hunter timer.') + '</div>' +
            '<button type="button" class="btn btn-sm btn-danger" data-act="trigger-wall-collapse">' + esc(lang === 'ru' ? 'Обрушить стены' : 'Trigger Collapse') + '</button>' +
            '</div>'
        );
      }

      if (Array.isArray(gs.spyTelegramHand) && gs.spyTelegramHand.length > 0) {
        blocks.push(
          '<div class="sheet-section">' +
            '<div class="sheet-section-title">' + esc(lang === 'ru' ? 'Ваши телеграммы на руке' : 'Your Telegram Hand') + '</div>' +
            gs.spyTelegramHand
              .map(
                (tg) =>
                  '<div class="info-block">' +
                  '<div class="info-block-title">№' + esc(tg.number != null ? tg.number : '') + ' · ' + esc(lang === 'ru' ? tg.nameRu || '' : tg.nameEn || '') + '</div>' +
                  '<div class="info-block-body">' + esc(lang === 'ru' ? tg.textRu || '' : tg.textEn || '') + '</div>' +
                  '</div>'
              )
              .join('') +
            '</div>'
        );
      }
    }

    const body =
      blocks.length > 0
        ? blocks.join('')
        : '<div class="text-sm text-muted" style="text-align:center;padding:1rem 0">' +
          esc(lang === 'ru' ? 'Сейчас нет доступных особых действий.' : 'No special actions available right now.') +
          '</div>';

    return wrapSheet({
      title: lang === 'ru' ? 'Особые действия' : 'Tactical Actions',
      icon: 'wand',
      body,
    });
  }

  function renderPlanSheet() {
    const gs = M.app.gameState;
    const lang = M.app.lang;
    const terms = M.state.getBoxTerms(gs.version);
    const { esc } = M.utils;
    const { artifactBadge } = M.icons;
    const targetId = gs.currentHideout ? gs.currentHideout.roomId : null;

    const tiles = gs.rooms
      .map((room) => {
        const isTarget = targetId === room.id;
        const artObj = M.state.getArtifactObj(gs, room.artifactId);
        const cls =
          isTarget
            ? ' target-highlight'
            : room.status === 'sealed'
            ? ' sealed'
            : room.status === 'lost'
            ? ' lost'
            : '';
        return (
          '<div class="room-tile' + cls + '">' +
          '<div class="room-tile-top">' +
          '<span class="room-tile-name">' + esc(M.state.getRoomName(room, gs.difficulty)) + '</span>' +
          (room.code ? '<span class="room-tile-code tabular-nums">' + esc(room.code) + '</span>' : '') +
          '</div>' +
          '<div class="room-tile-bottom">' +
          '<span class="room-tile-art">' +
          artifactBadge(room.artifactId, artObj && artObj.symbol) +
          '<span class="room-tile-art-name">' + esc(M.state.getArtifactName(room.artifactId, gs)) + '</span>' +
          '</span>' +
          (isTarget ? '<span class="text-xs text-accent fw-800">★</span>' : '') +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    return wrapSheet({
      title: terms.showPlan,
      icon: 'map',
      wide: true,
      body: '<div class="grid-2">' + tiles + '</div>',
    });
  }

  function renderEffectsSheet() {
    const gs = M.app.gameState;
    const lang = M.app.lang;
    const t = M.state.T();
    const { esc } = M.utils;
    const { ico } = M.icons;
    const activeTelegrams = Array.isArray(gs.activeTelegrams) ? gs.activeTelegrams : [];
    const banners = Array.isArray(gs.roundEventBanners) ? gs.roundEventBanners : [];
    const badges = M.registry.collectStatusBadges(gs, t, lang);
    const canResolveConflict =
      gs.phase === 'vision' && gs.visionStep === 'ghost_add' && activeTelegrams.length > 1;
    const canReportViolation =
      gs.phase === 'hunt' && gs.huntProgress && !gs.huntProgress.resultRevealed && activeTelegrams.length > 0;

    let body = '';

    if (activeTelegrams.length > 0) {
      body +=
        '<div class="sheet-section">' +
        '<div class="sheet-section-title">' + esc(lang === 'ru' ? 'Активные телеграммы' : 'Active Telegrams') + '</div>' +
        activeTelegrams
          .map(
            (tg) =>
              '<div class="info-block red">' +
              '<div class="info-block-title">' +
              '<span>№' + esc(tg.number != null ? tg.number : '') + ' · ' + esc(lang === 'ru' ? tg.nameRu || '' : tg.nameEn || '') + '</span>' +
              (canResolveConflict
                ? '<button type="button" class="btn btn-xs btn-sec" data-act="dismiss-telegram" data-id="' + esc(tg.id) + '">' +
                  esc(lang === 'ru' ? 'Сбросить' : 'Dismiss') +
                  '</button>'
                : '') +
              '</div>' +
              '<div class="info-block-body">' + esc(lang === 'ru' ? tg.textRu || '' : tg.textEn || '') + '</div>' +
              '</div>'
          )
          .join('') +
        (canReportViolation
          ? '<button type="button" class="btn btn-sm btn-danger btn-full" data-act="open-violation-confirm">' +
            ico('alert', 'xs') + ' ' + esc(lang === 'ru' ? 'Зафиксировать нарушение телеграммы' : 'Report Telegram Violation') +
            '</button>'
          : '') +
        '</div>';
    }

    if (banners.length > 0) {
      body +=
        '<div class="sheet-section">' +
        '<div class="sheet-section-title">' + esc(lang === 'ru' ? 'События раунда' : 'Round Events') + '</div>' +
        banners
          .map((b) => M.state.formatEventBanner(b))
          .filter(Boolean)
          .map((text) => '<div class="info-block accent"><div class="info-block-body">' + esc(text) + '</div></div>')
          .join('') +
        '</div>';
    }

    if (badges.length > 0) {
      body +=
        '<div class="sheet-section">' +
        '<div class="sheet-section-title">' + esc(lang === 'ru' ? 'Активные механики партии' : 'Active Match Mechanics') + '</div>' +
        '<div class="row-wrap">' +
        badges
          .map((b) => '<span class="major-clue-chip" style="font-size:0.75rem">' + esc(b.label) + '</span>')
          .join('') +
        '</div>' +
        '</div>';
    }

    if (!body) {
      body = '<div class="text-sm text-muted" style="text-align:center;padding:1rem 0">' + esc(lang === 'ru' ? 'Особых эффектов сейчас нет.' : 'No active effects right now.') + '</div>';
    }

    return wrapSheet({
      title: lang === 'ru' ? 'Эффекты и телеграммы' : 'Effects & Telegrams',
      icon: 'zap',
      body,
    });
  }

  function renderTimerSheet() {
    const app = M.app;
    const lang = app.lang;
    const { esc } = M.utils;
    const body =
      '<div class="grid-3">' +
      [60, 120, 180]
        .map((sec) => {
          const isAct = app.timerPreset === sec;
          return (
            '<button type="button" class="btn ' + (isAct ? 'btn-primary' : 'btn-sec') + '" data-act="set-timer-preset" data-val="' + sec + '">' +
            (sec / 60) + ' ' + esc(lang === 'ru' ? 'мин' : 'min') +
            '</button>'
          );
        })
        .join('') +
      '</div>';

    return wrapSheet({
      title: lang === 'ru' ? 'Длительность таймера' : 'Timer Duration',
      icon: 'timer',
      compact: true,
      center: true,
      body,
    });
  }

  function renderRoomInfoSheet() {
    const gs = M.app.gameState;
    const lang = M.app.lang;
    const { esc } = M.utils;
    const { artifactBadge } = M.icons;
    const room = gs && gs.rooms.find((r) => r.id === M.app.inspectRoomId);
    if (!room) return '';

    const roomName = M.state.getRoomName(room, gs.difficulty);
    const artObj = M.state.getArtifactObj(gs, room.artifactId);
    const artName = M.state.getArtifactName(room.artifactId, gs);
    const side = M.state.getRoomSide(room, gs.difficulty);
    const terms = M.state.getBoxTerms(gs.version);
    const statusText =
      room.status === 'sealed'
        ? terms.sealed
        : room.status === 'lost'
        ? terms.lost
        : gs.foggedRoomId === room.id
        ? lang === 'ru'
          ? 'В тумане (Забытая территория)'
          : 'Fogged (Grounds)'
        : lang === 'ru'
        ? 'Активная локация'
        : 'Active location';

    const trait = gs.modifiers.enableRoomProperties ? M.roomTraits.getRoomTrait(room) : null;
    const cat = gs.modifiers.enableArtifactCategories ? M.roomTraits.getArtifactCategory(room.artifactId) : null;

    const body =
      '<div class="info-block">' +
      '<div class="info-block-title">' +
      '<span>' + artifactBadge(room.artifactId, artObj && artObj.symbol) + ' ' + esc(artName) + '</span>' +
      (room.code ? '<span class="text-xs text-muted tabular-nums">' + esc(room.code) + '</span>' : '') +
      '</div>' +
      '<div class="info-block-body">' +
      esc(statusText) + ' · ' + esc(side === 'silver' ? (lang === 'ru' ? 'Сторона А / Серебро' : 'Side A / Silver') : (lang === 'ru' ? 'Сторона Б / Золото' : 'Side B / Gold')) +
      '</div>' +
      '</div>' +
      (trait
        ? '<div class="info-block accent">' +
          '<div class="info-block-title">' + M.roomTraits.getRoomTraitGlyph(trait) + ' ' + esc(M.roomTraits.getRoomTraitLabel(trait, lang)) + '</div>' +
          '<div class="info-block-body">' +
          esc(
            trait === 'quiet'
              ? lang === 'ru'
                ? 'Если это цель раунда — Медиум получает +1 бесплатную замену.'
                : 'When targeted, Medium gets +1 free swap.'
              : trait === 'echo'
              ? lang === 'ru'
                ? 'Если это цель раунда — Призрак получает +2 бесплатные замены.'
                : 'When targeted, Ghost gets +2 free swaps.'
              : trait === 'archive'
              ? lang === 'ru'
                ? 'Успешное запечатывание даёт Медиуму +2 замены в следующем раунде.'
                : 'Sealing grants Medium +2 swaps next round.'
              : lang === 'ru'
              ? 'Потеря этой комнаты вызывает обрушение опоры (заменяются по 2 случайные карты).'
              : 'Losing this room triggers a pillar collapse (2 random clues replaced).'
          ) +
          '</div>' +
          '</div>'
        : '') +
      (cat
        ? '<div class="info-block">' +
          '<div class="info-block-title">' + esc((lang === 'ru' ? 'Категория: ' : 'Category: ') + M.roomTraits.getArtifactCatLabel(cat, lang)) + '</div>' +
          '<div class="info-block-body">' +
          esc(
            cat === 'occult'
              ? lang === 'ru'
                ? 'Запечатывание: +3 замены Медиуму. Потеря: +2 замены Призраку.'
                : 'Seal: +3 Medium swaps. Loss: +2 Ghost swaps.'
              : cat === 'archive'
              ? lang === 'ru'
                ? 'Запечатывание: +1 карта и +1 замена Медиуму. Потеря: +1 карта Призраку.'
                : 'Seal: +1 clue & +1 swap for Medium. Loss: +1 clue for Ghost.'
              : cat === 'tool'
              ? lang === 'ru'
                ? 'Запечатывание: Тайник колоды (1 из 3 верхних карт). Потеря: +3 замены Призраку.'
                : 'Seal: Deck Cache (peek 3, swap 1). Loss: +3 Ghost swaps.'
              : lang === 'ru'
              ? 'Если цель раунда: +1 замена Призраку. Запечатывание: +2 замены Медиуму.'
              : 'When targeted: +1 Ghost swap. Seal: +2 Medium swaps.'
          ) +
          '</div>' +
          '</div>'
        : '');

    return wrapSheet({
      title: roomName,
      icon: 'map',
      compact: true,
      body,
    });
  }

  function renderPacksSheet() {
    const app = M.app;
    const DATA = root.MEDIUM_DATA;
    const lang = app.lang;
    const { esc } = M.utils;
    const { ico, artifactBadge } = M.icons;
    const draft = app.packsDraft;
    if (!draft) return '';

    const tab = draft.tab || 'packs';
    const filtered = M.state.getFilteredGameData(draft);
    const wordStats = M.state.getPackWordStats();

    const tabs = [
      { id: 'packs', ru: 'Наборы', en: 'Packs' },
      { id: 'scenarios', ru: 'Сценарии', en: 'Scenarios' },
      { id: 'words', ru: 'Словари', en: 'Words' },
      { id: 'rooms', ru: 'Комнаты', en: 'Rooms' },
      { id: 'artifacts', ru: 'Артефакты', en: 'Artifacts' },
    ];

    const tabsHtml =
      '<div class="sheet-tabs">' +
      tabs
        .map(
          (tb) =>
            '<button type="button" class="sheet-tab' + (tab === tb.id ? ' active' : '') + '" data-act="packs-tab" data-val="' + tb.id + '">' +
            esc(lang === 'ru' ? tb.ru : tb.en) +
            '</button>'
        )
        .join('') +
      '</div>';

    let content = '';
    const boxPacks = (DATA.THEMATIC_PACKS || []).filter((p) => !M.state.isExternalDictPack(p));

    if (tab === 'packs') {
      content =
        '<div class="stack-xs">' +
        boxPacks
          .map((p) => {
            const on = draft.selectedPackIds.includes(p.id);
            const pinned = (draft.guaranteedPackIds || []).includes(p.id);
            const hasRooms = DATA.ALL_ROOMS.some((r) => r.packId === p.id);
            const title = lang === 'ru' ? p.titleRu : p.titleEn;
            const desc = lang === 'ru' ? p.descRu : p.descEn;
            return (
              '<div class="toggle-row' + (on ? ' active' : '') + '">' +
              '<button type="button" style="flex:1;display:flex;align-items:center;justify-content:space-between;background:none;border:none;padding:0;text-align:left;gap:0.6rem" data-act="draft-toggle-pack" data-id="' + esc(p.id) + '">' +
              '<span class="toggle-copy">' +
              '<span class="toggle-title">' + esc(title) + '</span>' +
              '<span class="toggle-desc">' + esc(desc) + '</span>' +
              '</span>' +
              '<span class="switch-pill' + (on ? ' on' : '') + '"></span>' +
              '</button>' +
              (on && hasRooms
                ? '<button type="button" class="btn btn-xs ' + (pinned ? 'btn-primary' : 'btn-sec') + '" data-act="draft-toggle-pin" data-id="' + esc(p.id) + '" title="' + esc(lang === 'ru' ? 'Гарантировать на столе' : 'Guarantee on board') + '">' +
                  ico('pin', 'xs') +
                  '</button>'
                : '') +
              '</div>'
            );
          })
          .join('') +
        '</div>';
    } else if (tab === 'scenarios') {
      const setup = M.state.getActiveSetup();
      content =
        '<div class="stack-xs">' +
        (DATA.GAME_SCENARIOS || [])
          .map((sc) => {
            const matched = M.state.matchesScenario(sc, setup.difficulty, draft, setup.modifiers);
            return (
              '<button type="button" class="toggle-row' + (matched ? ' active' : '') + '" data-act="apply-scenario" data-id="' + esc(sc.id) + '">' +
              '<span class="toggle-copy">' +
              '<span class="toggle-title">' + esc(lang === 'ru' ? sc.titleRu : sc.titleEn) + '</span>' +
              '<span class="toggle-desc">' + esc(lang === 'ru' ? sc.descRu : sc.descEn) + '</span>' +
              '</span>' +
              '<span class="text-accent">' + (matched ? ico('check', 'sm') : ico('chevronRight', 'sm')) + '</span>' +
              '</button>'
            );
          })
          .join('') +
        '</div>';
    } else if (tab === 'words') {
      const allWordPacks = (DATA.THEMATIC_PACKS || []).filter((p) => (wordStats.counts[p.id] || 0) > 0);
      const visible = M.state.filterWordPacks(allWordPacks, draft.wordFilter || 'all', draft.wordSearch || '');
      content =
        '<input type="search" id="dict-search-input" class="dict-search-input" placeholder="' +
        esc(lang === 'ru' ? 'Поиск словаря...' : 'Search dictionary...') +
        '" value="' + esc(draft.wordSearch || '') + '" />' +
        '<div class="sheet-tabs">' +
        [
          { id: 'all', ru: 'Все', en: 'All' },
          { id: 'medium', ru: 'Медиум', en: 'Medium' },
          { id: 'games', ru: 'Тематические', en: 'Themed' },
          { id: 'adult', ru: '18+', en: '18+' },
        ]
          .map(
            (f) =>
              '<button type="button" class="sheet-tab' + ((draft.wordFilter || 'all') === f.id ? ' active' : '') + '" data-act="packs-word-filter" data-val="' + f.id + '">' +
              esc(lang === 'ru' ? f.ru : f.en) +
              '</button>'
          )
          .join('') +
        '</div>' +
        '<div class="stack-xs">' +
        visible
          .map((p) => {
            const on = draft.selectedWordPackIds.includes(p.id);
            const cnt = wordStats.counts[p.id] || 0;
            return (
              '<button type="button" class="toggle-row' + (on ? ' active' : '') + '" data-act="draft-toggle-word-pack" data-id="' + esc(p.id) + '">' +
              '<span class="toggle-copy">' +
              '<span class="toggle-title">' + esc(lang === 'ru' ? p.titleRu : p.titleEn) + ' <span class="text-xs text-muted tabular-nums">(' + cnt + ')</span></span>' +
              '<span class="toggle-desc">' + esc(lang === 'ru' ? p.descRu : p.descEn) + '</span>' +
              '</span>' +
              '<span class="switch-pill' + (on ? ' on' : '') + '"></span>' +
              '</button>'
            );
          })
          .join('') +
        '</div>';
    } else if (tab === 'rooms') {
      const availRooms = DATA.ALL_ROOMS.filter((r) => draft.selectedPackIds.includes(r.packId));
      content =
        '<div class="grid-2">' +
        availRooms
          .map((r) => {
            const enabled = !draft.disabledRoomIds.includes(r.id);
            return (
              '<button type="button" class="btn btn-xs ' + (enabled ? 'btn-sec' : 'btn-ghost') + '" style="justify-content:space-between;' + (enabled ? '' : 'opacity:0.45;text-decoration:line-through') + '" data-act="draft-toggle-room" data-id="' + esc(r.id) + '">' +
              '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(M.state.getRoomName(r, 'silver')) + '</span>' +
              (enabled ? ico('check', 'xs') : '') +
              '</button>'
            );
          })
          .join('') +
        '</div>';
    } else if (tab === 'artifacts') {
      const availArts = DATA.ALL_ARTIFACTS.filter((a) => draft.selectedPackIds.includes(a.packId));
      content =
        '<div class="grid-2">' +
        availArts
          .map((a) => {
            const enabled = !draft.disabledArtifactIds.includes(a.id);
            return (
              '<button type="button" class="btn btn-xs ' + (enabled ? 'btn-sec' : 'btn-ghost') + '" style="justify-content:space-between;' + (enabled ? '' : 'opacity:0.45;text-decoration:line-through') + '" data-act="draft-toggle-artifact" data-id="' + esc(a.id) + '">' +
              '<span style="display:inline-flex;align-items:center;gap:0.25rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
              artifactBadge(a.id, a.symbol) + ' ' + esc(M.state.getArtifactName(a.id)) +
              '</span>' +
              (enabled ? ico('check', 'xs') : '') +
              '</button>'
            );
          })
          .join('') +
        '</div>';
    }

    const valid = filtered.rooms.length >= 10 && filtered.artifacts.length >= 10 && filtered.clues.length >= 25;

    const footer =
      '<span class="text-xs text-muted tabular-nums" style="margin-right:auto">' +
      filtered.rooms.length + ' / ' + filtered.artifacts.length + ' / ' + filtered.clues.length +
      '</span>' +
      '<button type="button" class="btn btn-xs btn-sec" data-act="packs-reset">' + esc(lang === 'ru' ? 'Сброс' : 'Reset') + '</button>' +
      '<button type="button" class="btn btn-sm btn-primary" data-act="packs-save"' + (valid ? '' : ' disabled') + '>' + esc(lang === 'ru' ? 'Сохранить' : 'Save') + '</button>';

    return wrapSheet({
      title: lang === 'ru' ? 'Наборы и словари' : 'Packs & Dictionaries',
      icon: 'layers',
      wide: true,
      body: tabsHtml + content,
      footer,
    });
  }

  function renderRulesSheet() {
    const app = M.app;
    const lang = app.lang;
    const SECRETS = root.SECRETS_DATA || null;
    const { esc } = M.utils;
    const tab = app.rulesTab || 'rules';

    const tabs = [
      { id: 'rules', ru: 'База', en: 'Core' },
      { id: 'secrets', ru: 'Тайны советов', en: 'Soviets' },
      { id: 'telegrams', ru: 'Телеграммы', en: 'Telegrams' },
      { id: 'duo', ru: 'Дуэт', en: 'Duo' },
      { id: 'modifiers', ru: 'Модификаторы', en: 'Modifiers' },
    ];

    const tabsHtml =
      '<div class="sheet-tabs">' +
      tabs
        .map(
          (tb) =>
            '<button type="button" class="sheet-tab' + (tab === tb.id ? ' active' : '') + '" data-act="rules-tab" data-val="' + tb.id + '">' +
            esc(lang === 'ru' ? tb.ru : tb.en) +
            '</button>'
        )
        .join('') +
      '</div>';

    let content = '';
    if (tab === 'rules') {
      content =
        '<div class="info-block"><div class="info-block-title">' + esc(lang === 'ru' ? 'Цель игры' : 'Objective') + '</div><div class="info-block-body">' +
        esc(lang === 'ru' ? 'Охотники и Медиум побеждают, запечатав 5 комнат. Призрак побеждает, если 5 комнат потеряны.' : 'Hunters & Medium win by sealing 5 rooms. The Ghost wins if 5 rooms are lost.') +
        '</div></div>' +
        '<div class="info-block"><div class="info-block-title">' + esc(lang === 'ru' ? 'Фаза I: Видение' : 'Phase I: Vision') + '</div><div class="info-block-body">' +
        esc(lang === 'ru' ? 'Медиум тайно видит целевую комнату и выбирает от 1 до 10 карт-подсказок. Затем Призрак видит цель и добавляет 1 ложную подсказку.' : 'Medium secretly sees the target room and plays clues. Ghost sees the target and mixes in 1 decoy clue.') +
        '</div></div>' +
        '<div class="info-block"><div class="info-block-title">' + esc(lang === 'ru' ? 'Фаза II: Охота' : 'Phase II: Hunt') + '</div><div class="info-block-body">' +
        esc(lang === 'ru' ? 'Все подсказки перемешиваются. Охотники обсуждают их до истечения таймера и указывают на 1 комнату. Угадали — комната запечатана, ошиблись — потеряна.' : 'Clues are shuffled. Hunters discuss before the timer expires and pick 1 room. Correct seals it; wrong loses it.') +
        '</div></div>' +
        '<div class="info-block"><div class="info-block-title">' + esc(lang === 'ru' ? 'Фаза III: Передышка' : 'Phase III: Respite') + '</div><div class="info-block-body">' +
        esc(lang === 'ru' ? 'Сыгранные подсказки уходят в сброс. Медиум добирает 2 карты, Призрак добирает до 5.' : 'Played clues are discarded. Medium draws 2 clues, Ghost refills to 5.') +
        '</div></div>';
    } else if (tab === 'secrets') {
      content =
        '<div class="info-block red"><div class="info-block-title">' + esc(lang === 'ru' ? 'Маяковский-404' : 'Mayakovsky-404') + '</div><div class="info-block-body">' +
        esc(lang === 'ru' ? 'Майор ведёт Пионеров против Шпиона. У каждой локации есть сторона А (проще) и Б (сложнее), а также зацепки или информаторы.' : 'Major leads Pioneers against the Spy across Side A/B locations with objects or informants.') +
        '</div></div>' +
        '<div class="info-block"><div class="info-block-title">' + esc(lang === 'ru' ? 'Особенность телеграмм' : 'Telegrams Twist') + '</div><div class="info-block-body">' +
        esc(lang === 'ru' ? 'В режиме с телеграммами Шпион держит 2 телеграммы и в конце раунда тайно активирует одну на следующий раунд. При игре с телеграммами Шпион добирает по 1 подсказке за раунд.' : 'With Telegrams enabled, the Spy holds 2 telegrams and plays 1 for the next round, drawing 1 clue per respite.') +
        '</div></div>';
    } else if (tab === 'telegrams') {
      const list = (SECRETS && SECRETS.SECRETS_TELEGRAMS) || [];
      content = list
        .map(
          (tg) =>
            '<div class="info-block"><div class="info-block-title">№' + esc(tg.number != null ? tg.number : '') + ' · ' + esc(lang === 'ru' ? tg.nameRu || '' : tg.nameEn || '') + '</div><div class="info-block-body">' +
            esc(lang === 'ru' ? tg.textRu || '' : tg.textEn || '') +
            '</div></div>'
        )
        .join('');
    } else if (tab === 'duo') {
      content =
        '<div class="info-block accent"><div class="info-block-title">' + esc(lang === 'ru' ? 'Кооперативный режим Дуэт' : 'Cooperative Duo Mode') + '</div><div class="info-block-body">' +
        esc(lang === 'ru' ? '2 игрока (Медиум и Охотник) играют против колоды. После выбора Медиума 1 случайная ложная карта автоматически добавляется из колоды. Победа — запечатать 5, 6 или 7 комнат.' : '2 players cooperate against the deck. 1 random decoy is automatically mixed in from the deck. Seal 5, 6, or 7 rooms to win.') +
        '</div></div>';
    } else {
      content =
        '<div class="info-block"><div class="info-block-title">' + esc(lang === 'ru' ? 'Проклятия крыльев' : 'Wing Curses') + '</div><div class="info-block-body">' +
        esc(lang === 'ru' ? 'Оккультное (Транс), Медицинское (Лихорадка −30 сек), Забытое (Полтергейст), Территория (Туман).' : 'Occult (Trance), Medical (Fever −30s), Forgotten (Poltergeist), Grounds (Fog).') +
        '</div></div>' +
        '<div class="info-block"><div class="info-block-title">' + esc(lang === 'ru' ? 'Свойства и категории' : 'Traits & Categories') + '</div><div class="info-block-body">' +
        esc(lang === 'ru' ? 'Свойства комнат и категории артефактов награждают за запечатывание бесплатными заменами, добором и Тайником колоды.' : 'Room traits and artifact categories award free swaps, extra draws, and Deck Cache peeks.') +
        '</div></div>';
    }

    return wrapSheet({
      title: lang === 'ru' ? 'Правила игры' : 'Game Rules',
      icon: 'book',
      wide: true,
      body: tabsHtml + content,
    });
  }

  function renderHistorySheet() {
    const gs = M.app.gameState;
    const lang = M.app.lang;
    const { esc } = M.utils;
    const list = (gs && gs.roundHistory) || [];
    const terms = gs ? M.state.getBoxTerms(gs.version) : null;

    const body =
      list.length === 0
        ? '<div class="text-sm text-muted" style="text-align:center;padding:1rem 0">' + esc(lang === 'ru' ? 'Пока нет завершённых раундов.' : 'No completed rounds yet.') + '</div>'
        : list
            .slice()
            .reverse()
            .map((entry) => {
              const targetR = gs.rooms.find((r) => r.id === entry.targetRoomId);
              const guessedR = gs.rooms.find((r) => r.id === entry.guessedRoomId);
              const tName = targetR ? M.state.getRoomName(targetR, gs.difficulty) : entry.targetRoomId;
              const gName = guessedR ? M.state.getRoomName(guessedR, gs.difficulty) : entry.guessedRoomId;
              const extraSet = new Set((entry.extraClues || []).map((c) => c.id));
              return (
                '<div class="info-block ' + (entry.isCorrect ? 'emerald' : 'red') + '">' +
                '<div class="info-block-title">' +
                '<span>' + esc((lang === 'ru' ? 'Раунд ' : 'Round ') + entry.round) + ' · ' + esc(tName) + '</span>' +
                '<span class="text-xs ' + (entry.isCorrect ? 'text-emerald' : 'text-red') + '">' +
                esc(entry.isCorrect ? terms.sealed : terms.lost) +
                '</span>' +
                '</div>' +
                (!entry.isCorrect && !entry.violationTriggered
                  ? '<div class="text-xs text-muted">' + esc(terms.hunterPicked) + ' ' + esc(gName) + '</div>'
                  : '') +
                '<div class="row-wrap" style="margin-top:0.2rem">' +
                (entry.revealedClues || [])
                  .map((c) => {
                    const isExtra = extraSet.has(c.id);
                    return (
                      '<span class="major-clue-chip' + (isExtra ? ' stolen' : '') + '" style="text-decoration:none;font-size:0.74rem">' +
                      esc(M.state.getClueLabel(c)) +
                      '</span>'
                    );
                  })
                  .join('') +
                '</div>' +
                '</div>'
              );
            })
            .join('');

    return wrapSheet({
      title: lang === 'ru' ? 'История раундов' : 'Round History',
      icon: 'history',
      body,
    });
  }

  function renderConfirmDialog(opts) {
    const { esc } = M.utils;
    return wrapSheet({
      title: opts.title,
      icon: opts.icon,
      compact: true,
      center: true,
      body: '<p class="text-sm text-muted">' + esc(opts.text) + '</p>',
      footer:
        '<button type="button" class="btn btn-sm btn-sec" data-act="close-modal">' + esc(opts.cancelLabel) + '</button>' +
        '<button type="button" class="btn btn-sm ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-act="' + opts.confirmAct + '">' + esc(opts.confirmLabel) + '</button>',
    });
  }

  function renderIOSInstallSheet() {
    const lang = M.app.lang;
    const { esc } = M.utils;
    const body =
      '<div class="info-block"><div class="info-block-title">1. ' + esc(lang === 'ru' ? 'Откройте в Safari' : 'Open in Safari') + '</div><div class="info-block-body">' +
      esc(lang === 'ru' ? 'На iPhone и iPad установка на экран «Домой» работает через стандартный Safari.' : 'On iPhone and iPad, Add to Home Screen is available in Safari.') +
      '</div></div>' +
      '<div class="info-block"><div class="info-block-title">2. ' + esc(lang === 'ru' ? 'Нажмите «Поделиться»' : 'Tap Share') + '</div><div class="info-block-body">' +
      esc(lang === 'ru' ? 'Нажмите кнопку со стрелкой вверх в нижней панели Safari.' : 'Tap the Share icon in Safari’s bottom toolbar.') +
      '</div></div>' +
      '<div class="info-block accent"><div class="info-block-title">3. ' + esc(lang === 'ru' ? '«На экран Домой»' : 'Add to Home Screen') + '</div><div class="info-block-body">' +
      esc(lang === 'ru' ? 'После установки приложение запускается на весь экран и полностью работает без интернета.' : 'Once added, it launches full-screen and works completely offline.') +
      '</div></div>';

    return wrapSheet({
      title: lang === 'ru' ? 'Установка на iPhone' : 'Install on iPhone',
      icon: 'phone',
      compact: true,
      body,
      footer: '<button type="button" class="btn btn-sm btn-primary" data-act="close-modal">' + esc(lang === 'ru' ? 'Понятно' : 'Got it') + '</button>',
    });
  }

  function renderUpcomingSheet() {
    const DATA = root.MEDIUM_DATA;
    const lang = M.app.lang;
    const t = M.state.T();
    const { esc } = M.utils;
    const upcomingList = (DATA.EXPANSIONS || []).filter((e) => !e.available);

    const body =
      '<div class="stack-xs">' +
      upcomingList
        .map((exp) => {
          const tr =
            DATA.EXPANSION_TRANSLATIONS &&
            DATA.EXPANSION_TRANSLATIONS[exp.id] &&
            DATA.EXPANSION_TRANSLATIONS[exp.id][lang];
          const name =
            typeof tr === 'string'
              ? tr
              : tr && typeof tr.title === 'string'
              ? tr.title
              : exp.title;
          return (
            '<div class="info-block">' +
            '<div class="info-block-title"><span>' + esc(name) + '</span><span class="text-xs text-muted">' + esc(t.comingSoon || (lang === 'ru' ? 'Скоро' : 'Soon')) + '</span></div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>';

    return wrapSheet({
      title: lang === 'ru' ? 'Другие коробки серии' : 'Upcoming Editions',
      icon: 'layers',
      compact: true,
      body,
    });
  }

  function renderActiveModal() {
    const modal = M.app.modal;
    if (!modal) return '';
    const lang = M.app.lang;
    const gs = M.app.gameState;
    const terms = gs ? M.state.getBoxTerms(gs.version) : null;

    switch (modal) {
      case 'settings':
        return renderSettingsSheet();
      case 'modifiers':
        return renderModifiersSheet();
      case 'actions':
        return renderActionsSheet();
      case 'plan':
        return renderPlanSheet();
      case 'effects':
        return renderEffectsSheet();
      case 'timer':
        return renderTimerSheet();
      case 'roomInfo':
        return renderRoomInfoSheet();
      case 'packs':
        return renderPacksSheet();
      case 'rules':
        return renderRulesSheet();
      case 'history':
        return renderHistorySheet();
      case 'iosInstall':
        return renderIOSInstallSheet();
      case 'upcoming':
        return renderUpcomingSheet();
      case 'reinstallConfirm':
        return renderConfirmDialog({
          title: lang === 'ru' ? 'Переустановить приложение?' : 'Reinstall App Safely?',
          icon: 'reinstall',
          text:
            lang === 'ru'
              ? 'Кэш и Service Worker будут переустановлены заново. Ваша текущая партия, настройки и выбранные колоды останутся полностью нетронутыми.'
              : 'App cache and Service Worker will be cleanly reinstalled. Your current game, packs, and settings will remain completely untouched.',
          cancelLabel: lang === 'ru' ? 'Отмена' : 'Cancel',
          confirmLabel: lang === 'ru' ? 'Переустановить' : 'Reinstall',
          confirmAct: 'confirm-reinstall-app',
          danger: false,
        });
      case 'homeConfirm':
        return renderConfirmDialog({
          title: lang === 'ru' ? 'Выйти в главное меню?' : 'Return to Main Menu?',
          icon: 'alert',
          text:
            lang === 'ru'
              ? 'Текущая партия будет завершена и сброшена.'
              : 'Your current match progress will be reset.',
          cancelLabel: lang === 'ru' ? 'Остаться' : 'Stay',
          confirmLabel: lang === 'ru' ? 'Выйти' : 'Exit',
          confirmAct: 'confirm-go-home',
          danger: true,
        });
      case 'huntConfirm': {
        const selRoom =
          gs && gs.huntProgress && gs.huntProgress.selectedRoomId
            ? gs.rooms.find((r) => r.id === gs.huntProgress.selectedRoomId)
            : null;
        const rName = selRoom ? M.state.getRoomName(selRoom, gs.difficulty) : '';
        return renderConfirmDialog({
          title: terms ? terms.confirmHuntTitle : lang === 'ru' ? 'Подтвердить выбор?' : 'Confirm Choice?',
          icon: 'check',
          text:
            (rName ? rName + ' — ' : '') +
            (terms ? terms.confirmHuntText : ''),
          cancelLabel: lang === 'ru' ? 'Назад' : 'Cancel',
          confirmLabel: lang === 'ru' ? 'Подтвердить' : 'Confirm',
          confirmAct: 'confirm-hunt',
          danger: false,
        });
      }
      case 'violationConfirm':
        return renderConfirmDialog({
          title: lang === 'ru' ? 'Нарушение телеграммы?' : 'Telegram Violation?',
          icon: 'alert',
          text:
            lang === 'ru'
              ? 'Если условие телеграммы нарушено, целевая локация раунда будет потеряна.'
              : 'If the telegram condition was broken, the target location is lost.',
          cancelLabel: lang === 'ru' ? 'Отмена' : 'Cancel',
          confirmLabel: lang === 'ru' ? 'Зафиксировать' : 'Confirm',
          confirmAct: 'confirm-violation',
          danger: true,
        });
      case 'clearCacheConfirm':
        return renderConfirmDialog({
          title: lang === 'ru' ? 'Стереть все данные?' : 'Erase All App Data?',
          icon: 'trash',
          text:
            lang === 'ru'
              ? 'Будут удалены и кэш, и текущая сохранённая партия с настройками Медиума. Если нужно только обновить приложение — используйте безопасную переустановку.'
              : 'This erases both cache and your saved match & preferences. To refresh without losing saves, use Safe Reinstall instead.',
          cancelLabel: lang === 'ru' ? 'Отмена' : 'Cancel',
          confirmLabel: lang === 'ru' ? 'Стереть всё' : 'Erase All',
          confirmAct: 'confirm-clear-cache',
          danger: true,
        });
      default:
        return '';
    }
  }

  M.ui.renderActiveModal = renderActiveModal;
})(window);
