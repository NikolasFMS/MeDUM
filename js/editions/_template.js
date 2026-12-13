/* ==========================================================================
   TEMPLATE: How to add a brand-new Game Edition (e.g. a 3rd box with custom mechanics)
   --------------------------------------------------------------------------
   1. Copy this file to js/editions/<your-edition>.js
   2. Add your data pack (rooms, artifacts, clues) in js/data/<your-edition>-data.js
   3. Register your edition with M.registry.registerEdition({ ... })
   4. Register any unique mechanic with M.registry.registerMechanic({ ... })
      using lifecycle hooks:
        - onGameInit(gs)
        - onRoundStart(gs, ctx)
        - onCompleteVision(gs, ctx)
        - onHuntConfirm(gs, ctx)
        - onHuntResolveBeforeWinCheck(gs, ctx)
        - onHuntResolveEffects(gs, ctx)
        - onHuntResolveAfterWinCheck(gs, ctx)
        - onRespiteGhostDraw(gs, ctx)
   5. Include your new <script defer src="./js/editions/<your-edition>.js"> in index.html
      and add its path to PRECACHE_ASSETS in sw.js (and bump APP_CACHE version).
   ========================================================================== */
(function (root) {
  'use strict';
  // Example blueprint (uncomment & customize to activate):
  // const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  // M.registry.registerEdition({
  //   id: 'my_new_box',
  //   order: 3,
  //   themeKey: 'mansion', // or custom data-edition CSS token set in css/tokens.css
  //   rulesDefaultTab: 'rules',
  //   icon: 'sparkles',
  //   defaultModifiers: { enableTelegrams: false },
  //   getDefaultPackConfig() { return { selectedPackIds: ['pack-my-box'], selectedWordPackIds: ['pack-my-box'], disabledRoomIds: [], disabledArtifactIds: [], guaranteedPackIds: [] }; },
  //   getSetupLabels(t) { return M.registry.getEdition('mansion').getSetupLabels(t); },
  //   getTerms(lang, t) { return M.registry.getEdition('mansion').getTerms(lang, t); },
  //   getStatusBadges(gs, t, lang) { return []; },
  //   checkWinCondition(gs, rooms, sealed, lost) { return sealed >= 5 ? 'hunters' : lost >= 5 ? 'ghost' : null; },
  //   hooks: {
  //     onRoundStart(gs, ctx) { /* custom round logic */ },
  //   },
  // });
})(window);
