/* ==========================================================================
   Mechanic Module: Wing Curses (Occult Trance, Medical Fever, Poltergeist, Fog)
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});
  const { shuffleArray } = M.utils;

  function isEnabled(gs) {
    return Boolean(gs && gs.modifiers && gs.modifiers.enableWingCurses);
  }

  M.registry.registerMechanic({
    id: 'wing-curses',
    modifierKey: 'enableWingCurses',
    isEnabled,

    getStatusBadges(gs, t) {
      const out = [];
      const wings = gs.activeWingIds || [];
      if (wings.includes('pack-occult')) out.push({ label: t.wingCurseOccultTitle, cls: 'purple' });
      if (wings.includes('pack-forgotten')) out.push({ label: t.wingCurseForgottenTitle, cls: '' });
      if (wings.includes('pack-medical')) {
        out.push({
          label: gs.medicalFeverPending ? t.feverBadge : t.wingCurseMedicalTitle,
          cls: gs.medicalFeverPending ? 'red' : '',
        });
      }
      if (wings.includes('pack-grounds') && gs.foggedRoomId) {
        out.push({ label: t.wingCurseGroundsTitle, cls: 'purple' });
      }
      return out;
    },

    countRoleActions(gs, role) {
      if (
        role === 'medium' &&
        (gs.activeWingIds || []).includes('pack-occult') &&
        !gs.occultTranceUsed
      ) {
        return 1;
      }
      return 0;
    },

    hooks: {
      onGameInit(gs) {
        const DATA = root.MEDIUM_DATA;
        const wingSet = new Set(DATA.WING_CURSE_PACK_IDS || []);
        gs.activeWingIds = Array.from(
          new Set(gs.rooms.map((r) => r.packId).filter((pid) => wingSet.has(pid)))
        );
        const groundsRooms = gs.rooms.filter((r) => r.packId === 'pack-grounds');
        gs.foggedRoomId = groundsRooms.length > 0 ? shuffleArray(groundsRooms)[0].id : null;
        gs.occultTranceUsed = false;
        gs.medicalFeverPending = false;
      },

      onHuntResolveEffects(gs, ctx) {
        if (ctx.winner) return;
        const DATA = root.MEDIUM_DATA;
        const remActiveRooms = ctx.updatedRooms.filter((r) => r.status === 'active');

        if (!ctx.isCorrect && ctx.hideoutRoom && ctx.hideoutRoom.packId === 'pack-medical') {
          ctx.nextFever = true;
          ctx.nextBanners.push({ type: 'fever' });
        }

        if (
          !ctx.isCorrect &&
          (gs.activeWingIds || []).includes('pack-forgotten') &&
          remActiveRooms.length >= 2
        ) {
          const pair = shuffleArray(remActiveRooms).slice(0, 2);
          const [a, b] = pair;
          ctx.updatedRooms = ctx.updatedRooms.map((r) => {
            if (r.id === a.id) return Object.assign({}, r, { artifactId: b.artifactId });
            if (r.id === b.id) return Object.assign({}, r, { artifactId: a.artifactId });
            return r;
          });
          const sideA = M.state.getRoomSide(a, gs.difficulty);
          const sideB = M.state.getRoomSide(b, gs.difficulty);
          const trA = DATA.ROOM_TRANSLATIONS[a.id];
          const trB = DATA.ROOM_TRANSLATIONS[b.id];
          ctx.nextBanners.push({
            type: 'poltergeist',
            roomNamesRu: [
              (trA && trA.ru[sideA]) || (sideA === 'silver' ? a.nameSilver : a.nameGold),
              (trB && trB.ru[sideB]) || (sideB === 'silver' ? b.nameSilver : b.nameGold),
            ],
            roomNamesEn: [
              (trA && trA.en[sideA]) || (sideA === 'silver' ? a.nameSilver : a.nameGold),
              (trB && trB.en[sideB]) || (sideB === 'silver' ? b.nameSilver : b.nameGold),
            ],
          });
        }

        if (ctx.nextFog) {
          const stillActive = ctx.updatedRooms.some(
            (r) => r.id === ctx.nextFog && r.status === 'active'
          );
          if (!stillActive || gs.currentRound + 1 >= 4 || remActiveRooms.length <= 5) {
            ctx.nextFog = null;
            if (stillActive) {
              ctx.nextBanners.push({ type: 'fog_cleared' });
            }
          }
        }
      },
    },
  });
})(window);
