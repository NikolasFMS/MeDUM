/* ==========================================================================
   Modular Edition & Mechanics Registry
   Allows adding new game editions (with completely different mechanics,
   terms, phases, win conditions, and themes) without modifying core engine.
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});

  const editions = new Map();
  const mechanics = new Map();

  function registerEdition(def) {
    if (!def || !def.id) return;
    editions.set(def.id, def);
  }

  function getEdition(id) {
    if (id && editions.has(id)) return editions.get(id);
    if (editions.has('mansion')) return editions.get('mansion');
    return editions.values().next().value || null;
  }

  function hasEdition(id) {
    return Boolean(id && editions.has(id));
  }

  function getAllEditions() {
    return Array.from(editions.values()).sort((a, b) => (a.order || 99) - (b.order || 99));
  }

  function registerMechanic(def) {
    if (!def || !def.id) return;
    mechanics.set(def.id, def);
  }

  function getMechanic(id) {
    return mechanics.get(id) || null;
  }

  function getAllMechanics() {
    return Array.from(mechanics.values());
  }

  // Runs a lifecycle hook across all enabled mechanics + active edition
  function runHook(gs, hookName, ctx) {
    if (!gs) return;
    const ed = getEdition(gs.version);
    const list = [];
    mechanics.forEach((mech) => {
      if (typeof mech.isEnabled === 'function' ? mech.isEnabled(gs) : true) {
        if (mech.hooks && typeof mech.hooks[hookName] === 'function') {
          list.push(mech.hooks[hookName]);
        }
      }
    });
    if (ed && ed.hooks && typeof ed.hooks[hookName] === 'function') {
      list.push(ed.hooks[hookName]);
    }
    for (let i = 0; i < list.length; i++) {
      list[i](gs, ctx);
    }
  }

  // Collects active status badges from all enabled mechanics + edition
  function collectStatusBadges(gs, t, lang) {
    const out = [];
    const ed = getEdition(gs.version);
    if (ed && typeof ed.getStatusBadges === 'function') {
      out.push(...ed.getStatusBadges(gs, t, lang));
    }
    mechanics.forEach((mech) => {
      if (
        (typeof mech.isEnabled !== 'function' || mech.isEnabled(gs)) &&
        typeof mech.getStatusBadges === 'function'
      ) {
        out.push(...mech.getStatusBadges(gs, t, lang));
      }
    });
    return out;
  }

  // Computes total actionable charges for Medium or Ghost in Vision phase
  function countRoleActions(gs, role) {
    let total = 0;
    mechanics.forEach((mech) => {
      if (
        (typeof mech.isEnabled !== 'function' || mech.isEnabled(gs)) &&
        typeof mech.countRoleActions === 'function'
      ) {
        total += mech.countRoleActions(gs, role) || 0;
      }
    });
    return total;
  }

  M.registry = {
    registerEdition,
    getEdition,
    hasEdition,
    getAllEditions,
    registerMechanic,
    getMechanic,
    getAllMechanics,
    runHook,
    collectStatusBadges,
    countRoleActions,
  };
})(window);
