/* ==========================================================================
   Mechanic Module: Room Properties, Artifact Categories & 3-Card Deck Cache
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  const { shuffleArray } = M.utils;

  function getArtifactCategory(artifactId) {
    const DATA = root.MEDIUM_DATA;
    return (DATA && DATA.ARTIFACT_CATEGORIES && DATA.ARTIFACT_CATEGORIES[artifactId]) || null;
  }

  function getRoomTrait(roomOrId) {
    const DATA = root.MEDIUM_DATA;
    const roomId = roomOrId && typeof roomOrId === 'object' ? roomOrId.id : roomOrId;
    return (DATA && DATA.ROOM_TRAITS && DATA.ROOM_TRAITS[roomId]) || null;
  }

  function resolveT(tOrLang) {
    if (tOrLang && typeof tOrLang === 'object') return tOrLang;
    const DATA = root.MEDIUM_DATA;
    const lang = typeof tOrLang === 'string' ? tOrLang : (M.app && M.app.lang) || 'ru';
    return (DATA && DATA.translations && DATA.translations[lang]) || {};
  }

  function getArtifactCatLabel(cat, tOrLang) {
    const t = resolveT(tOrLang);
    if (cat === 'occult') return t.artCatOccult || 'Оккультный';
    if (cat === 'archive') return t.artCatArchive || 'Архивный';
    if (cat === 'tool') return t.artCatTool || 'Инструмент';
    if (cat === 'eerie') return t.artCatEerie || 'Жуткий';
    return '';
  }

  function getRoomTraitLabel(trait, tOrLang) {
    const t = resolveT(tOrLang);
    if (trait === 'pillar') return t.roomTraitPillar || 'Опора';
    if (trait === 'quiet') return t.roomTraitQuiet || 'Тишина';
    if (trait === 'echo') return t.roomTraitEcho || 'Эхо';
    if (trait === 'archive') return t.roomTraitArchive || 'Архив';
    return '';
  }

  function getRoomTraitGlyph(trait) {
    if (trait === 'pillar') return '▲';
    if (trait === 'quiet') return '✦';
    if (trait === 'echo') return '≈';
    if (trait === 'archive') return '◆';
    return '';
  }

  M.registry.registerMechanic({
    id: 'room-traits',
    isEnabled(gs) {
      return Boolean(
        gs &&
          gs.modifiers &&
          (gs.modifiers.enableRoomProperties || gs.modifiers.enableArtifactCategories)
      );
    },

    getStatusBadges(gs, t) {
      const out = [];
      if (gs.modifiers.enableArtifactCategories) {
        out.push({ label: t.artifactCategoriesLabel.split(' (')[0], cls: '' });
      }
      if (gs.modifiers.enableRoomProperties) {
        out.push({ label: t.roomPropertiesLabel, cls: '' });
      }
      return out;
    },

    countRoleActions(gs, role) {
      if (role === 'medium') {
        let c = gs.roundMediumSwapsLeft || 0;
        if ((gs.pendingMediumCacheCount || 0) > 0 || Array.isArray(gs.activeDeckCache)) c += 1;
        return c;
      }
      if (role === 'ghost') {
        return gs.roundGhostSwapsLeft || 0;
      }
      return 0;
    },

    hooks: {
      onRoundStart(gs, ctx) {
        const targetRoom = ctx.targetRoom;
        if (gs.modifiers.enableRoomProperties && targetRoom && getRoomTrait(targetRoom.id) === 'quiet') {
          ctx.mSwaps += 1;
          ctx.mTags.push('quiet');
        }
        if (gs.mode === 'standard') {
          if (gs.modifiers.enableRoomProperties && targetRoom && getRoomTrait(targetRoom.id) === 'echo') {
            ctx.gSwaps += 2;
            ctx.gTags.push('echo');
          }
          if (
            gs.modifiers.enableArtifactCategories &&
            targetRoom &&
            getArtifactCategory(targetRoom.artifactId) === 'eerie'
          ) {
            ctx.gSwaps += 1;
            ctx.gTags.push('eerie');
          }
        }
      },

      onHuntResolveEffects(gs, ctx) {
        if (ctx.winner || !ctx.hideoutRoom) return;
        const drawClueCards = M.engine.drawClueCards;

        if (gs.modifiers.enableArtifactCategories) {
          const cat = getArtifactCategory(ctx.hideoutRoom.artifactId);
          if (ctx.isCorrect) {
            if (cat === 'occult') {
              ctx.nextPendingMediumSwaps += 3;
              ctx.nextBanners.push({ type: 'occult_swap_medium' });
            } else if (cat === 'archive') {
              const mRes = drawClueCards(ctx.nextDeck, ctx.nextDiscard, 1);
              ctx.nextMediumHand = ctx.nextMediumHand.concat(mRes.drawn);
              ctx.nextDeck = mRes.nextDeck;
              ctx.nextDiscard = mRes.nextDiscard;
              ctx.nextPendingMediumSwaps += 1;
              ctx.nextBanners.push({ type: 'archive_draw_medium' });
            } else if (cat === 'tool') {
              ctx.nextPendingMediumCacheCount += 1;
              ctx.nextBanners.push({ type: 'tool_scout' });
            } else if (cat === 'eerie') {
              ctx.nextPendingMediumSwaps += 2;
              ctx.nextBanners.push({ type: 'eerie_swap_medium' });
            }
          } else if (gs.mode === 'standard') {
            if (cat === 'occult') {
              ctx.nextPendingGhostSwaps += 2;
              ctx.nextBanners.push({ type: 'occult_swap_ghost' });
            } else if (cat === 'archive') {
              ctx.nextPendingGhostBonusDraw += 1;
              ctx.nextBanners.push({ type: 'archive_draw_ghost' });
            } else if (cat === 'tool') {
              ctx.nextPendingGhostSwaps += 3;
              ctx.nextBanners.push({ type: 'tool_swap_ghost' });
            }
          }
        }

        if (gs.modifiers.enableRoomProperties) {
          const trait = getRoomTrait(ctx.hideoutRoom.id);
          if (ctx.isCorrect && trait === 'archive') {
            ctx.nextPendingMediumSwaps += 2;
            ctx.nextBanners.push({ type: 'room_archive_swap' });
          } else if (!ctx.isCorrect && trait === 'pillar') {
            const usedOnTable = new Set((gs.revealedClues || []).map((c) => c.id));
            const availMed = ctx.nextMediumHand.filter((c) => !usedOnTable.has(c.id));
            const dropMed = shuffleArray(availMed).slice(0, Math.min(2, availMed.length));
            if (dropMed.length > 0) {
              const dropMedIds = new Set(dropMed.map((c) => c.id));
              ctx.nextMediumHand = ctx.nextMediumHand.filter((c) => !dropMedIds.has(c.id));
              ctx.nextDiscard = ctx.nextDiscard.concat(dropMed);
              const resM = drawClueCards(ctx.nextDeck, ctx.nextDiscard, dropMed.length);
              ctx.nextMediumHand = ctx.nextMediumHand.concat(resM.drawn);
              ctx.nextDeck = resM.nextDeck;
              ctx.nextDiscard = resM.nextDiscard;
            }
            if (gs.mode === 'standard') {
              const availGhost = ctx.nextGhostHand.filter((c) => !usedOnTable.has(c.id));
              const dropGhost = shuffleArray(availGhost).slice(0, Math.min(2, availGhost.length));
              if (dropGhost.length > 0) {
                const dropGhostIds = new Set(dropGhost.map((c) => c.id));
                ctx.nextGhostHand = ctx.nextGhostHand.filter((c) => !dropGhostIds.has(c.id));
                ctx.nextDiscard = ctx.nextDiscard.concat(dropGhost);
                const resG = drawClueCards(ctx.nextDeck, ctx.nextDiscard, dropGhost.length);
                ctx.nextGhostHand = ctx.nextGhostHand.concat(resG.drawn);
                ctx.nextDeck = resG.nextDeck;
                ctx.nextDiscard = resG.nextDiscard;
              }
            }
            ctx.nextBanners.push({ type: 'pillar_collapse' });
          }
        }
      },
    },
  });

  M.roomTraits = {
    getArtifactCategory,
    getRoomTrait,
    getArtifactCatLabel,
    getRoomTraitLabel,
    getRoomTraitGlyph,
  };
})(window);
