/* ==========================================================================
   Bespoke Duotone Tabletop Game Icons, Edition Crests & Artifact Tokens
   Zero External Dependencies — Unified Geometric Brass & Velvet Aesthetic
   ========================================================================== */
(function (root) {
  'use strict';

  const M = (root.MEDIUM_APP = root.MEDIUM_APP || {});

  // Duotone inline SVG icon paths (24x24 grid, refined tabletop contours + soft fills)
  const ICONS = {
    ghost:
      '<path d="M12 2.5a7.5 7.5 0 0 0-7.5 7.5v10.5l2.6-2.2 2.4 2.2 2.5-2.2 2.5 2.2 2.4-2.2 2.6 2.2V10A7.5 7.5 0 0 0 12 2.5Z" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M12 2.5a7.5 7.5 0 0 0-7.5 7.5v10.5l2.6-2.2 2.4 2.2 2.5-2.2 2.5 2.2 2.4-2.2 2.6 2.2V10A7.5 7.5 0 0 0 12 2.5Z"/>' +
      '<circle cx="9.5" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="14.5" cy="10.2" r="1.15" fill="currentColor" stroke="none"/>',
    home:
      '<path d="M4 10.5 12 3.5l8 7V20a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20v-9.5Z" fill="currentColor" fill-opacity="0.15"/>' +
      '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6.5a2.5 2.5 0 0 1 5 0V21"/>',
    book:
      '<path d="M3 4.5h5.5A3.5 3.5 0 0 1 12 8v12.5a2.5 2.5 0 0 0-2.5-2.5H3V4.5Z" fill="currentColor" fill-opacity="0.14"/>' +
      '<path d="M21 4.5h-5.5A3.5 3.5 0 0 0 12 8v12.5a2.5 2.5 0 0 1 2.5-2.5H21V4.5Z" fill="currentColor" fill-opacity="0.08"/>' +
      '<path d="M3 4.5h5.5A3.5 3.5 0 0 1 12 8v12.5a2.5 2.5 0 0 0-2.5-2.5H3V4.5Z"/><path d="M21 4.5h-5.5A3.5 3.5 0 0 0 12 8v12.5a2.5 2.5 0 0 1 2.5-2.5H21V4.5Z"/>',
    history:
      '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12"/>' +
      '<path d="M3.8 10.5a8.5 8.5 0 1 1 1.4 6.5"/><path d="M3.5 5v5.5H9"/><path d="M12 7.5V12l3.2 2"/>',
    music:
      '<circle cx="6.5" cy="17.5" r="2.8" fill="currentColor" fill-opacity="0.22"/><circle cx="17.5" cy="15.5" r="2.8" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M9.3 17.5V5.5l11-2v12"/><circle cx="6.5" cy="17.5" r="2.8"/><circle cx="17.5" cy="15.5" r="2.8"/>',
    menu:
      '<rect x="3.5" y="5.5" width="17" height="2" rx="1" fill="currentColor" stroke="none"/>' +
      '<rect x="3.5" y="11" width="13" height="2" rx="1" fill="currentColor" stroke="none"/>' +
      '<rect x="3.5" y="16.5" width="17" height="2" rx="1" fill="currentColor" stroke="none"/>',
    settings:
      '<circle cx="12" cy="12" r="3.2" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="12" r="3.2"/>' +
      '<path d="M19.2 15a1.6 1.6 0 0 0 .32 1.76l.06.06a1.9 1.9 0 1 1-2.69 2.69l-.06-.06a1.6 1.6 0 0 0-1.76-.32 1.6 1.6 0 0 0-.97 1.46V21a1.9 1.9 0 1 1-3.8 0v-.1a1.6 1.6 0 0 0-1.04-1.46 1.6 1.6 0 0 0-1.76.32l-.06.06a1.9 1.9 0 1 1-2.69-2.69l.06-.06a1.6 1.6 0 0 0 .32-1.76 1.6 1.6 0 0 0-1.46-.97H3a1.9 1.9 0 1 1 0-3.8h.1a1.6 1.6 0 0 0 1.46-1.04 1.6 1.6 0 0 0-.32-1.76l-.06-.06a1.9 1.9 0 1 1 2.69-2.69l.06.06a1.6 1.6 0 0 0 1.76.32h.08a1.6 1.6 0 0 0 .97-1.46V3a1.9 1.9 0 1 1 3.8 0v.1a1.6 1.6 0 0 0 .97 1.46 1.6 1.6 0 0 0 1.76-.32l.06-.06a1.9 1.9 0 1 1 2.69 2.69l-.06.06a1.6 1.6 0 0 0-.32 1.76v.08a1.6 1.6 0 0 0 1.46.97H21a1.9 1.9 0 1 1 0 3.8h-.1a1.6 1.6 0 0 0-1.7.97Z"/>',
    sliders:
      '<line x1="4" y1="20" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="4"/>' +
      '<line x1="12" y1="20" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="4"/>' +
      '<line x1="20" y1="20" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="4"/>' +
      '<circle cx="4" cy="12" r="2" fill="currentColor" fill-opacity="0.25"/><circle cx="12" cy="10" r="2" fill="currentColor" fill-opacity="0.25"/><circle cx="20" cy="14" r="2" fill="currentColor" fill-opacity="0.25"/>',
    close: '<path d="M17.5 6.5 6.5 17.5M6.5 6.5l11 11"/>',
    eye:
      '<path d="M2.2 12S5.8 5.5 12 5.5 21.8 12 21.8 12 18.2 18.5 12 18.5 2.2 12 2.2 12Z" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M2.2 12S5.8 5.5 12 5.5 21.8 12 21.8 12 18.2 18.5 12 18.5 2.2 12 2.2 12Z"/>' +
      '<circle cx="12" cy="12" r="3.2" fill="currentColor" fill-opacity="0.25"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
    eyeOff:
      '<path d="M9.9 9.9a3 3 0 1 0 4.2 4.2"/><path d="M10.7 5.2A10 10 0 0 1 12 5c6.5 0 9.8 7 9.8 7a13 13 0 0 1-1.9 2.9"/><path d="M6.6 6.6A13 13 0 0 0 2.2 12s3.3 7 9.8 7a9.7 9.7 0 0 0 5.4-1.6"/><line x1="3" y1="3" x2="21" y2="21"/>',
    shield:
      '<path d="M12 21.5s7.5-3.8 7.5-9.8V5.5L12 2.5l-7.5 3v6.2c0 6 7.5 9.8 7.5 9.8Z" fill="currentColor" fill-opacity="0.18"/>' +
      '<path d="M12 21.5s7.5-3.8 7.5-9.8V5.5L12 2.5l-7.5 3v6.2c0 6 7.5 9.8 7.5 9.8Z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
    skull:
      '<path d="M12 3a7.5 7.5 0 0 0-5.4 12.7c.4.4.6.9.6 1.5V19a1.5 1.5 0 0 0 1.5 1.5h6.6a1.5 1.5 0 0 0 1.5-1.5v-1.8c0-.6.2-1.1.6-1.5A7.5 7.5 0 0 0 12 3Z" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M12 3a7.5 7.5 0 0 0-5.4 12.7c.4.4.6.9.6 1.5V19a1.5 1.5 0 0 0 1.5 1.5h6.6a1.5 1.5 0 0 0 1.5-1.5v-1.8c0-.6.2-1.1.6-1.5A7.5 7.5 0 0 0 12 3Z"/>' +
      '<circle cx="9.4" cy="11.2" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.6" cy="11.2" r="1.2" fill="currentColor" stroke="none"/><path d="M10 17.5v3M14 17.5v3"/>',
    layers:
      '<polygon points="12 2.8 2.8 7.5 12 12.2 21.2 7.5 12 2.8" fill="currentColor" fill-opacity="0.2"/>' +
      '<polygon points="12 2.8 2.8 7.5 12 12.2 21.2 7.5 12 2.8"/><polyline points="2.8 12.2 12 16.8 21.2 12.2"/><polyline points="2.8 16.8 12 21.4 21.2 16.8"/>',
    timer:
      '<circle cx="12" cy="13.5" r="7.5" fill="currentColor" fill-opacity="0.15"/>' +
      '<line x1="9.5" y1="2.5" x2="14.5" y2="2.5"/><line x1="12" y1="2.5" x2="12" y2="6"/><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5 15.2 10.3"/>',
    play:
      '<polygon points="6.5 4.2 19.5 12 6.5 19.8 6.5 4.2" fill="currentColor" fill-opacity="0.22"/><polygon points="6.5 4.2 19.5 12 6.5 19.8 6.5 4.2"/>',
    pause:
      '<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" fill-opacity="0.22"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" fill-opacity="0.22"/>',
    rotate: '<path d="M3.8 12a8.2 8.2 0 1 0 8.2-8.2 8.8 8.8 0 0 0-6 2.4L3.8 8.4"/><path d="M3.8 3.5v5h5"/>',
    sparkles:
      '<path d="m12 2.8-2 5.7a2 2 0 0 1-1.5 1.5L2.8 12l5.7 2a2 2 0 0 1 1.5 1.5l2 5.7 2-5.7a2 2 0 0 1 1.5-1.5l5.7-2-5.7-2a2 2 0 0 1-1.5-1.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="m12 2.8-2 5.7a2 2 0 0 1-1.5 1.5L2.8 12l5.7 2a2 2 0 0 1 1.5 1.5l2 5.7 2-5.7a2 2 0 0 1 1.5-1.5l5.7-2-5.7-2a2 2 0 0 1-1.5-1.5Z"/>',
    flame:
      '<path d="M12 2.8c2 2.7 6.5 6.4 6.5 11.4a6.5 6.5 0 1 1-13 0c0-2.8 1.5-5.3 3.2-7 .2 1.8 1.2 3 2.5 3.3-.6-2.8-.2-5.4.8-7.7Z" fill="currentColor" fill-opacity="0.2"/>' +
      '<path d="M12 2.8c2 2.7 6.5 6.4 6.5 11.4a6.5 6.5 0 1 1-13 0c0-2.8 1.5-5.3 3.2-7 .2 1.8 1.2 3 2.5 3.3-.6-2.8-.2-5.4.8-7.7Z"/>',
    fog:
      '<path d="M5 14.2a5.5 5.5 0 1 1 10.2-2.7h1.6a3.7 3.7 0 0 1 1.7 7H5a3.5 3.5 0 0 1 0-4.3Z" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M5 14.2a5.5 5.5 0 1 1 10.2-2.7h1.6a3.7 3.7 0 0 1 2.2 6.7"/><path d="M6 17.5h11M8 21h8"/>',
    shuffle:
      '<polyline points="16 3.5 20.5 3.5 20.5 8"/><path d="M4 19.5 20.5 3.5"/><polyline points="20.5 16 20.5 20.5 16 20.5"/><path d="m14.8 14.8 5.7 5.7"/><path d="m4 4.5 5.2 5.2"/>',
    zap:
      '<polygon points="13.2 2.5 4 13.5 11.5 13.5 10.5 21.5 20 10.5 12.5 10.5 13.2 2.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="13.2 2.5 4 13.5 11.5 13.5 10.5 21.5 20 10.5 12.5 10.5 13.2 2.5"/>',
    wand:
      '<path d="m19.8 4.2-1.8-1.8a1.2 1.2 0 0 0-1.7 0L3.4 15.3a1.2 1.2 0 0 0 0 1.7l1.8 1.8a1.2 1.2 0 0 0 1.7 0L19.8 5.9a1.2 1.2 0 0 0 0-1.7Z" fill="currentColor" fill-opacity="0.18"/>' +
      '<path d="m19.8 4.2-1.8-1.8a1.2 1.2 0 0 0-1.7 0L3.4 15.3a1.2 1.2 0 0 0 0 1.7l1.8 1.8a1.2 1.2 0 0 0 1.7 0L19.8 5.9a1.2 1.2 0 0 0 0-1.7Z"/><path d="m13.5 6.8 3.7 3.7"/><path d="M6 4v2.5M4.8 5.2h2.5M19 16v2.5M17.8 17.2h2.5"/>',
    key:
      '<circle cx="7.8" cy="15.8" r="4.8" fill="currentColor" fill-opacity="0.18"/><circle cx="7.8" cy="15.8" r="4.8"/><path d="m20.5 3.5-9.2 9.2"/><path d="m15.5 8.5 2.8 2.8 2.8-2.8-2.8-2.8"/>',
    lock:
      '<rect x="4" y="10.8" width="16" height="10.2" rx="2.5" fill="currentColor" fill-opacity="0.18"/><rect x="4" y="10.8" width="16" height="10.2" rx="2.5"/><path d="M7.5 10.8V7.4a4.5 4.5 0 0 1 9 0v3.4"/><circle cx="12" cy="15.8" r="1.2" fill="currentColor" stroke="none"/>',
    alert:
      '<path d="M10.4 3.8 2.7 17.4A1.8 1.8 0 0 0 4.3 20h15.4a1.8 1.8 0 0 0 1.6-2.6L13.6 3.8a1.8 1.8 0 0 0-3.2 0Z" fill="currentColor" fill-opacity="0.18"/>' +
      '<path d="M10.4 3.8 2.7 17.4A1.8 1.8 0 0 0 4.3 20h15.4a1.8 1.8 0 0 0 1.6-2.6L13.6 3.8a1.8 1.8 0 0 0-3.2 0Z"/><line x1="12" y1="9.2" x2="12" y2="13.4"/><circle cx="12" cy="16.6" r="1" fill="currentColor" stroke="none"/>',
    trophy:
      '<path d="M17.5 3H6.5v6a5.5 5.5 0 0 0 11 0V3Z" fill="currentColor" fill-opacity="0.2"/>' +
      '<path d="M6.5 9.5H5a2.5 2.5 0 0 1 0-5h1.5"/><path d="M17.5 9.5H19a2.5 2.5 0 0 0 0-5h-1.5"/><path d="M17.5 3H6.5v6a5.5 5.5 0 0 0 11 0V3Z"/><path d="M12 14.5v6M7.5 21h9"/>',
    wifiOff:
      '<line x1="2.5" y1="2.5" x2="21.5" y2="21.5"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.8a15 15 0 0 1 4.2-2.6"/><path d="M10.7 5a13.5 13.5 0 0 1 11.3 3.8"/><path d="M16.9 11.3a10 10 0 0 1 2.2 1.7"/><path d="M5 13a10 10 0 0 1 5.2-2.8"/><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/>',
    check: '<polyline points="19.5 6.5 9.5 16.8 4.5 12"/>',
    download:
      '<path d="M20.5 15v3.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V15"/><polyline points="7.5 10.5 12 15 16.5 10.5"/><line x1="12" y1="15" x2="12" y2="3.5"/>',
    phone:
      '<rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="currentColor" fill-opacity="0.14"/><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><line x1="10.5" y1="18" x2="13.5" y2="18"/>',
    map:
      '<polygon points="3 6.2 9 3.5 15 6.2 21 3.5 21 17.8 15 20.5 9 17.8 3 20.5" fill="currentColor" fill-opacity="0.16"/>' +
      '<polygon points="3 6.2 9 3.5 15 6.2 21 3.5 21 17.8 15 20.5 9 17.8 3 20.5"/><line x1="9" y1="3.5" x2="9" y2="17.8"/><line x1="15" y1="6.2" x2="15" y2="20.5"/>',
    gem:
      '<polygon points="6.5 3.5 17.5 3.5 21.5 9 12 20.5 2.5 9" fill="currentColor" fill-opacity="0.18"/>' +
      '<polygon points="6.5 3.5 17.5 3.5 21.5 9 12 20.5 2.5 9"/><path d="M11 3.5 8.5 9 12 20.5 15.5 9 13 3.5"/>',
    users:
      '<circle cx="9.2" cy="7.5" r="3.4" fill="currentColor" fill-opacity="0.18"/><circle cx="9.2" cy="7.5" r="3.4"/>' +
      '<path d="M3 19.5v-1.2a4.3 4.3 0 0 1 4.3-4.3h3.8a4.3 4.3 0 0 1 4.3 4.3v1.2"/><path d="M16 4.2a3.3 3.3 0 0 1 0 6.5"/><path d="M21 19.5v-1.2a4 4 0 0 0-3-3.9"/>',
    userCheck:
      '<circle cx="9.2" cy="7.5" r="3.4" fill="currentColor" fill-opacity="0.18"/><circle cx="9.2" cy="7.5" r="3.4"/>' +
      '<path d="M3 19.5v-1.2a4.3 4.3 0 0 1 4.3-4.3h3.8a4.3 4.3 0 0 1 4.3 4.3v1.2"/><polyline points="16.2 11 18.2 13 21.8 9.2"/>',
    sun:
      '<circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity="0.22"/><circle cx="12" cy="12" r="4"/>' +
      '<path d="M12 2.5v2M12 19.5v2M4.8 4.8l1.5 1.5M17.7 17.7l1.5 1.5M2.5 12h2M19.5 12h2M4.8 19.2l1.5-1.5M17.7 6.3l1.5-1.5"/>',
    moon:
      '<path d="M12.5 3.2a6.8 6.8 0 0 0 8.3 8.3 8.5 8.5 0 1 1-8.3-8.3Z" fill="currentColor" fill-opacity="0.2"/>' +
      '<path d="M12.5 3.2a6.8 6.8 0 0 0 8.3 8.3 8.5 8.5 0 1 1-8.3-8.3Z"/>',
    globe:
      '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.14"/><circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a13.5 13.5 0 0 1 3.6 9A13.5 13.5 0 0 1 12 21a13.5 13.5 0 0 1-3.6-9A13.5 13.5 0 0 1 12 3Z"/>',
    trash:
      '<path d="M18.5 6.5v13a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-13" fill="currentColor" fill-opacity="0.14"/>' +
      '<polyline points="3.5 6.5 20.5 6.5"/><path d="M18.5 6.5v13a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-13"/><path d="M9 6.5V4.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 4.5v2"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12.5 5.5 19 12 12.5 18.5"/>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="11.5 18.5 5 12 11.5 5.5"/>',
    pin:
      '<path d="M6 16.5h12v-1.6a2 2 0 0 0-1.1-1.8l-1.5-.8A2 2 0 0 1 14.5 10.6V6h1a1.5 1.5 0 0 0 0-3h-7a1.5 1.5 0 0 0 0 3h1v4.6a2 2 0 0 1-.9 1.7l-1.5.8A2 2 0 0 0 6 14.9v1.6Z" fill="currentColor" fill-opacity="0.18"/>' +
      '<line x1="12" y1="16.5" x2="12" y2="21.5"/><path d="M6 16.5h12v-1.6a2 2 0 0 0-1.1-1.8l-1.5-.8A2 2 0 0 1 14.5 10.6V6h1a1.5 1.5 0 0 0 0-3h-7a1.5 1.5 0 0 0 0 3h1v4.6a2 2 0 0 1-.9 1.7l-1.5.8A2 2 0 0 0 6 14.9v1.6Z"/>',
    chevronDown: '<polyline points="6 9 12 15 18 9"/>',
    chevronUp: '<polyline points="18 15 12 9 6 15"/>',
    chevronRight: '<polyline points="9 18 15 12 9 6"/>',
    refresh: '<polyline points="21.5 4.5 21.5 10 16 10"/><path d="M19.8 14.8a8.5 8.5 0 1 1-2-8.8L21.5 10"/>',
    reinstall:
      '<path d="M12 21.5s7.2-3.4 7.2-9.2V5.8L12 3 4.8 5.8v6.5c0 5.8 7.2 9.2 7.2 9.2Z" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M12 21.5s7.2-3.4 7.2-9.2V5.8L12 3 4.8 5.8v6.5c0 5.8 7.2 9.2 7.2 9.2Z"/>' +
      '<path d="M15.2 10.4a3.4 3.4 0 1 0 .4 3.1"/><polyline points="15.6 8.2 15.6 10.8 13 10.8"/>',
    swipeUp:
      '<polyline points="7 14.5 12 9.5 17 14.5"/><polyline points="8.5 18.5 12 15 15.5 18.5" opacity="0.55"/>',
    star:
      '<polygon points="12 2.6 14.9 8.5 21.4 9.5 16.7 14 17.8 20.5 12 17.4 6.2 20.5 7.3 14 2.6 9.5 9.1 8.5 12 2.6" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="12 2.6 14.9 8.5 21.4 9.5 16.7 14 17.8 20.5 12 17.4 6.2 20.5 7.3 14 2.6 9.5 9.1 8.5 12 2.6"/>',
  };

  function ico(name, size) {
    const cls = size ? 'svg-ico ' + size : 'svg-ico';
    const path = ICONS[name] || ICONS.gem;
    return (
      '<svg class="' +
      cls +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      path +
      '</svg>'
    );
  }

  // Bespoke Edition-Aware Brand Crest Logo (matches icon.svg)
  function brandLogo(editionId, sizeClass) {
    const cls = 'brand-crest-svg' + (sizeClass ? ' ' + sizeClass : '');
    if (editionId === 'secrets') {
      return (
        '<svg class="' + cls + '" viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
        '<polygon points="18,2.5 29,7 33.5,18 29,29 18,33.5 7,29 2.5,18 7,7" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>' +
        '<circle cx="18" cy="18" r="10.2" stroke="currentColor" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2.5 2.5"/>' +
        '<polygon points="18,8.5 20.6,14.4 27,15.1 22.1,19.2 23.6,25.5 18,22.1 12.4,25.5 13.9,19.2 9,15.1 15.4,14.4" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<circle cx="18" cy="17.8" r="2.3" fill="currentColor"/>' +
        '</svg>'
      );
    }
    return (
      '<svg class="' + cls + '" viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
      '<polygon points="18,2.5 29,7 33.5,18 29,29 18,33.5 7,29 2.5,18 7,7" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M6.8 18C10.2 12.2 14.2 10.2 18 10.2S25.8 12.2 29.2 18C25.8 23.8 21.8 25.8 18 25.8S10.2 23.8 6.8 18Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<circle cx="18" cy="18" r="4.6" stroke="currentColor" stroke-width="1.4"/>' +
      '<circle cx="18" cy="17.1" r="1.8" fill="currentColor"/>' +
      '<path d="M17.1 18.4h1.8l.5 2.8h-2.8l.5-2.8Z" fill="currentColor"/>' +
      '<path d="M18 5.2l.7 1.7 1.7.7-1.7.7L18 10l-.7-1.7-1.7-.7 1.7-.7.7-1.7Z" fill="currentColor"/>' +
      '</svg>'
    );
  }

  // Unified Custom SVG Mini-Tokens for Artifacts & Hooks (replaces clashing OS emojis)
  const ART_SHAPES = {
    flame: '<path d="M12 3c2 2.6 6 6 6 10.6a6 6 0 1 1-12 0c0-2.6 1.4-4.8 3-6.4.2 1.6 1.1 2.6 2.2 2.9-.5-2.5-.1-4.8.8-7.1Z" fill="currentColor" fill-opacity="0.22"/>',
    blade: '<path d="M18 4 6 16l2 2L20 6l-2-2Z" fill="currentColor" fill-opacity="0.22"/><path d="M5 17 3.5 20.5 7 19"/><path d="m14 8 2 2"/>',
    chair: '<path d="M7 4v16M17 11v9M7 12h10M7 16h10M7 6h6a2 2 0 0 1 2 2v4" fill="none"/>',
    mirror: '<ellipse cx="12" cy="11" rx="6" ry="8" fill="currentColor" fill-opacity="0.2"/><path d="m9.5 8.5 3.5-3M9 12.5l5.5-5"/><path d="M9 21h6"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor" fill-opacity="0.25"/><circle cx="16.5" cy="16" r="2.5" fill="currentColor" fill-opacity="0.25"/>',
    toy: '<circle cx="8" cy="7" r="2.5" fill="currentColor" fill-opacity="0.2"/><circle cx="16" cy="7" r="2.5" fill="currentColor" fill-opacity="0.2"/><circle cx="12" cy="11" r="4.5" fill="currentColor" fill-opacity="0.18"/><path d="M7.5 19.5a4.5 4.5 0 0 1 9 0"/>',
    camera: '<rect x="3.5" y="7" width="17" height="12" rx="2.2" fill="currentColor" fill-opacity="0.18"/><path d="M8.5 7 10 4.5h4L15.5 7"/><circle cx="12" cy="13" r="3"/>',
    frame: '<rect x="4" y="4" width="16" height="16" rx="2" fill="currentColor" fill-opacity="0.14"/><circle cx="9.5" cy="9.5" r="1.5"/><path d="m20 15.5-4.5-4.5-7 7"/>',
    shield: '<path d="M12 20.5s7-3.4 7-9V6l-7-2.8L5 6v5.5c0 5.6 7 9 7 9Z" fill="currentColor" fill-opacity="0.2"/>',
    toolbox: '<rect x="3.5" y="8" width="17" height="11.5" rx="2" fill="currentColor" fill-opacity="0.18"/><path d="M9 8V5.8A1.3 1.3 0 0 1 10.3 4.5h3.4A1.3 1.3 0 0 1 15 5.8V8M3.5 13h17"/>',
    clock: '<circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity="0.16"/><path d="M12 7.5V12l3 2"/>',
    radio: '<rect x="3.5" y="8" width="17" height="11.5" rx="2" fill="currentColor" fill-opacity="0.16"/><path d="M6 8 16.5 3.5"/><circle cx="15.5" cy="14" r="2.2"/><path d="M7 12h4M7 15.5h4"/>',
    leaf: '<path d="M19.5 4.5C12 4.5 5.5 9.5 5.5 18.5c9 0 14-6.5 14-14Z" fill="currentColor" fill-opacity="0.22"/><path d="M5.5 18.5 14 10"/>',
    book: '<path d="M4.5 5h12a2.5 2.5 0 0 1 2.5 2.5V19H7a2.5 2.5 0 0 0-2.5 2V5Z" fill="currentColor" fill-opacity="0.18"/><path d="M4.5 19A2.5 2.5 0 0 1 7 16.5h12"/>',
    skull: '<circle cx="12" cy="10.5" r="6.5" fill="currentColor" fill-opacity="0.18"/><path d="M8.5 16.5V20h7v-3.5"/><circle cx="9.8" cy="10.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.2" cy="10.5" r="1.1" fill="currentColor" stroke="none"/>',
    candle: '<rect x="9" y="10.5" width="6" height="9.5" rx="1" fill="currentColor" fill-opacity="0.2"/><path d="M12 3.5c1.5 1.8 2 3.2 2 4.2a2 2 0 0 1-4 0c0-1 .5-2.4 2-4.2Z" fill="currentColor" fill-opacity="0.35"/><path d="M7 20h10"/>',
    target: '<circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity="0.12"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    orb: '<circle cx="12" cy="10.5" r="6.5" fill="currentColor" fill-opacity="0.22"/><path d="M7.5 19.5h9l-1.5-2.5H9l-1.5 2.5Z" fill="currentColor" fill-opacity="0.25"/>',
    mask: '<path d="M4 6.5c2.5-1.5 13.5-1.5 16 0v5.5c0 4.8-3.6 8.2-8 9-4.4-.8-8-4.2-8-9V6.5Z" fill="currentColor" fill-opacity="0.18"/><circle cx="9.2" cy="11.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.8" cy="11.5" r="1.1" fill="currentColor" stroke="none"/>',
    key: '<circle cx="8" cy="15.5" r="4.2" fill="currentColor" fill-opacity="0.2"/><path d="m20 4-9 9M15.5 8.5l2.5 2.5M18 6l2.5 2.5"/>',
    lantern: '<rect x="7.5" y="7" width="9" height="11" rx="2.5" fill="currentColor" fill-opacity="0.2"/><path d="M9.5 7V5a2.5 2.5 0 0 1 5 0v2M6 20h12M12 10.5v4"/>',
    crown: '<path d="m3.5 17 2-9 4.5 4.5L12 6l2 6.5L18.5 8l2 9h-17Z" fill="currentColor" fill-opacity="0.22"/>',
    medical: '<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fill-opacity="0.16"/><path d="M12 8v8M8 12h8"/>',
    flask: '<path d="M9.5 3.5h5M10.5 3.5v5.2L5.5 17.5A2 2 0 0 0 7.2 20.5h9.6a2 2 0 0 0 1.7-3l-5-8.8V3.5" fill="currentColor" fill-opacity="0.2"/>',
    compass: '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.15"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" fill="currentColor" fill-opacity="0.35"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4M8.5 14.5A5.5 5.5 0 1 1 15.5 14.5c-.8.7-1.3 1.7-1.5 3h-4c-.2-1.3-.7-2.3-1.5-3Z" fill="currentColor" fill-opacity="0.2"/>',
    hourglass: '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 4.5 4.5 6.5 4.5 8.5s-4.5 4-4.5 8.5M16.5 3.5c0 4.5-4.5 6.5-4.5 8.5s4.5 4 4.5 8.5" fill="currentColor" fill-opacity="0.15"/>',
    anchor: '<circle cx="12" cy="5.5" r="2"/><path d="M12 7.5v13M5.5 13.5a6.5 6.5 0 0 0 13 0M8 10.5h8"/>',
    dossier: '<path d="M6 3.5h8l4 4v13H6v-17Z" fill="currentColor" fill-opacity="0.18"/><path d="M14 3.5v4h4"/><circle cx="12" cy="12.5" r="2.2"/><path d="M9 17.5a3 3 0 0 1 6 0"/>',
    screen: '<rect x="3.5" y="5.5" width="17" height="12" rx="2" fill="currentColor" fill-opacity="0.18"/><path d="M8.5 20.5h7M12 17.5v3"/>',
    phoneOld: '<path d="M5.5 8.5c2-2.2 11-2.2 13 0l1.5 3.5h-4l-1-2H9l-1 2H4l1.5-3.5Z" fill="currentColor" fill-opacity="0.2"/><rect x="6" y="13" width="12" height="6.5" rx="2" fill="currentColor" fill-opacity="0.16"/><circle cx="12" cy="16.2" r="1.5"/>',
    star: '<polygon points="12 3.5 14.6 8.8 20.5 9.6 16.2 13.8 17.2 19.6 12 16.8 6.8 19.6 7.8 13.8 3.5 9.6 9.4 8.8" fill="currentColor" fill-opacity="0.22"/>',
    gear: '<circle cx="12" cy="12" r="3.2" fill="currentColor" fill-opacity="0.25"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
    briefcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="2" fill="currentColor" fill-opacity="0.18"/><path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2M3.5 13h17"/>',
    mic: '<rect x="9" y="3.5" width="6" height="10" rx="3" fill="currentColor" fill-opacity="0.22"/><path d="M6 10.5a6 6 0 0 0 12 0M12 16.5v4M9 20.5h6"/>',
    globe: '<circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity="0.15"/><path d="M4 12h16M12 4a11 11 0 0 1 3 8 11 11 0 0 1-3 8 11 11 0 0 1-3-8 11 11 0 0 1 3-8Z"/>',
    rocket: '<path d="M12 3c3.2 2.2 4.5 6 4.5 10.5l-4.5 3-4.5-3C7.5 9 8.8 5.2 12 3Z" fill="currentColor" fill-opacity="0.22"/><circle cx="12" cy="9.5" r="1.4"/><path d="M9.5 17.5 12 21l2.5-3.5"/>',
    gem: '<polygon points="7 4 17 4 21 9.5 12 20 3 9.5" fill="currentColor" fill-opacity="0.2"/>',
  };

  const ARTIFACT_SHAPE_MAP = {
    'art-1': 'flame', 'art-2': 'blade', 'art-3': 'chair', 'art-4': 'mirror', 'art-5': 'music', 'art-6': 'toy',
    'art-7': 'camera', 'art-8': 'frame', 'art-9': 'shield', 'art-10': 'toolbox', 'art-11': 'clock', 'art-12': 'radio',
    'art-13': 'leaf', 'art-14': 'book', 'art-15': 'skull', 'art-16': 'candle', 'art-17': 'lantern', 'art-18': 'target',
    'art-occ-1': 'mask', 'art-occ-2': 'star', 'art-occ-3': 'orb', 'art-occ-4': 'blade', 'art-occ-5': 'mask', 'art-occ-6': 'book',
    'art-for-1': 'music', 'art-for-2': 'key', 'art-for-3': 'lantern', 'art-for-4': 'flask', 'art-for-5': 'shield', 'art-for-6': 'crown',
    'art-med-1': 'blade', 'art-med-2': 'medical', 'art-med-3': 'flask', 'art-med-4': 'gear', 'art-med-5': 'medical', 'art-med-6': 'dossier',
    'art-gr-1': 'toolbox', 'art-gr-2': 'compass', 'art-gr-3': 'leaf', 'art-gr-4': 'bulb', 'art-gr-5': 'hourglass', 'art-gr-6': 'anchor',
    'sec-hook-01': 'star', 'sec-hook-02': 'flask', 'sec-hook-03': 'bulb', 'sec-hook-04': 'target', 'sec-hook-05': 'toolbox',
    'sec-hook-06': 'crown', 'sec-hook-07': 'gear', 'sec-hook-08': 'screen', 'sec-hook-09': 'radio', 'sec-hook-10': 'book',
    'sec-hook-11': 'flame', 'sec-hook-12': 'lantern', 'sec-hook-13': 'rocket', 'sec-hook-14': 'compass', 'sec-hook-15': 'briefcase',
    'sec-hook-16': 'flask', 'sec-hook-17': 'radio', 'sec-hook-18': 'globe', 'sec-hook-19': 'flame', 'sec-hook-20': 'book',
    'sec-hook-21': 'mic', 'sec-hook-22': 'gear', 'sec-hook-23': 'briefcase', 'sec-hook-24': 'target', 'sec-hook-25': 'mic',
    'sec-hook-26': 'medical', 'sec-hook-27': 'mask', 'sec-hook-28': 'phoneOld', 'sec-hook-29': 'compass', 'sec-hook-30': 'music',
    'sec-hook-31': 'compass', 'sec-hook-32': 'briefcase',
  };

  function artifactBadge(artifactId, symbol) {
    const isDossier =
      symbol === 'dossier' || (typeof artifactId === 'string' && artifactId.startsWith('sec-inf-'));
    const shapeKey = isDossier ? 'dossier' : ARTIFACT_SHAPE_MAP[artifactId] || 'gem';
    const path = ART_SHAPES[shapeKey] || ART_SHAPES.gem;
    return (
      '<span class="art-token" aria-hidden="true">' +
      '<svg class="art-token-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
      path +
      '</svg>' +
      '</span>'
    );
  }

  M.icons = { ICONS, ico, brandLogo, ARTIFACT_SHAPE_MAP, artifactBadge };
})(window);
