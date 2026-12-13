/* ==========================================================================
   Mechanic Module: Risk Actions, Catch-Up, Insight, Illusion & Blitz Timer
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});

  M.registry.registerMechanic({
    id: 'risk-and-powers',
    isEnabled(gs) {
      return Boolean(gs && gs.modifiers);
    },

    getStatusBadges(gs, t, lang) {
      const out = [];
      if (gs.modifiers.mixCrossBoxArtifacts) {
        out.push({ label: lang === 'ru' ? 'Микс 5+5' : '5+5 Mix', cls: 'purple' });
      }
      if (gs.modifiers.enableRiskActions) {
        out.push({ label: t.riskActionsLabel.split(' (')[0], cls: 'purple' });
      }
      if (gs.modifiers.enableCatchUp) {
        out.push({ label: t.catchUpLabel.split(' (')[0], cls: 'emerald' });
      }
      if (gs.modifiers.mediumInsightEnabled && !gs.mediumInsightUsed) {
        out.push({ label: t.activateInsight, cls: '' });
      }
      if (gs.mode === 'standard' && gs.modifiers.ghostIllusionEnabled && !gs.ghostIllusionUsed) {
        out.push({ label: t.ghostIllusionLabel.split(' (')[0], cls: 'purple' });
      }
      if (gs.modifiers.blitzTimer) {
        out.push({ label: t.blitzBadge, cls: 'red' });
      }
      return out;
    },

    countRoleActions(gs, role) {
      let c = 0;
      if (role === 'medium') {
        if (gs.modifiers.mediumInsightEnabled && !gs.mediumInsightUsed) c += 1;
        if (
          gs.modifiers.enableRiskActions &&
          (gs.mediumChannelUsesLeft || 0) > 0 &&
          !gs.mediumChannelUsedThisRound
        ) {
          c += 1;
        }
      } else if (role === 'ghost' && gs.mode === 'standard') {
        if (gs.modifiers.ghostIllusionEnabled && !gs.ghostIllusionUsed && gs.ghostHand.length >= 2) {
          c += 1;
        }
        if (gs.modifiers.enableRiskActions && !gs.ghostWallCollapseUsed && gs.ghostHand.length > 0) {
          c += 1;
        }
      }
      return c;
    },

    hooks: {
      onRoundStart(gs, ctx) {
        if (gs.modifiers.enableCatchUp && gs.lostCount >= 3) {
          ctx.mSwaps += 1;
          ctx.mTags.push('second_wind');
        }
        if (gs.mode === 'standard' && gs.modifiers.enableCatchUp && gs.sealedCount >= 3) {
          ctx.gSwaps += 2;
          ctx.gTags.push('second_wind');
        }
      },
    },
  });
})(window);
