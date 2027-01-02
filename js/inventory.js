// The bag: everything you've picked up that isn't energy (pearls from the giant clams, drake eggs
// from the nests, and the plants and other finds of forage.js). Its button sits on the spell bar
// next to the spellbook; tap it (or press I) to see what you carry.
// The game pauses while it's open. Counts live in progress.inventory. The bar under its name shows how full it is, and
// under that are your magic bags. A second tab, Trade notes, has the prices you've seen for trade goods (market.js).
import { progress } from './progress.js';
import { CARRY } from './config.js';
import { GOODS, BAGS, MARKETS } from './goods.js';
import { notesOn, agoText } from './market.js';

const PEARL_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="pearlG" cx=".38" cy=".35" r=".7">
  <stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ece4f4"/><stop offset="1" stop-color="#a99cc6"/></radialGradient></defs>
  <circle cx="12" cy="12" r="8" fill="url(#pearlG)"/></svg>`;
const EGG_ICON = `<svg viewBox="0 0 24 24"><path d="M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z" fill="#c8d8e8"/>
  <path d="M8 9c1-3 2-4 3-4" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/>
  <circle cx="10" cy="13" r="1.1" fill="#6a86a8"/><circle cx="14.5" cy="10.5" r=".9" fill="#6a86a8"/>
  <circle cx="13.5" cy="16" r="1.2" fill="#6a86a8"/><circle cx="9" cy="17.5" r=".8" fill="#6a86a8"/></svg>`;
const BAG_ICON = '<svg viewBox="0 0 24 24"><path d="M9 4h6l-1.5 3h-3zM8.5 8h7C19 10 21 14 20 17.5 19.3 20 16.5 21 12 21s-7.3-1-8-3.5C3 14 5 10 8.5 8z"/></svg>';

// Things that grow (or lie) out in the world, picked up by touch (see forage.js). Each icon is drawn
// on a 24 x 24 grid with its foot on the bottom edge: forage.js draws the same picture in the world.
const REDCAP_ICON = `<svg viewBox="0 0 24 24"><path d="M10 13h4l1 10H9z" fill="#f2e8d6"/>
  <path d="M2.5 14C3 7 7.5 3.5 12 3.5S21 7 21.5 14z" fill="#d23a2c"/><path d="M2.5 14h19" stroke="#8e2018" stroke-width="1.4"/>
  <circle cx="8" cy="9" r="1.6" fill="#fff4e8"/><circle cx="13.5" cy="6.5" r="1.3" fill="#fff4e8"/><circle cx="16.5" cy="11" r="1.5" fill="#fff4e8"/>
  <circle cx="11.5" cy="11.5" r="1" fill="#fff4e8"/></svg>`;
const SAGE_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24V6" stroke="#6f8a5a" stroke-width="1.6"/>
  <g fill="#9cb58a"><ellipse cx="8" cy="18" rx="4.5" ry="2.2" transform="rotate(-30 8 18)"/><ellipse cx="16" cy="17" rx="4.5" ry="2.2" transform="rotate(30 16 17)"/>
  <ellipse cx="8.5" cy="12" rx="3.8" ry="2" transform="rotate(-35 8.5 12)"/><ellipse cx="15.5" cy="11" rx="3.8" ry="2" transform="rotate(35 15.5 11)"/>
  <ellipse cx="12" cy="5" rx="2" ry="3.4"/></g><g fill="#b39ad8"><circle cx="12" cy="2.6" r="1.2"/><circle cx="10.8" cy="7" r=".9"/><circle cx="13.2" cy="7.6" r=".9"/></g></svg>`;
const MINT_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24V5M12 18l-5-3M12 13l5-3" stroke="#3f8a52" stroke-width="1.6" fill="none"/>
  <g fill="#5cc07a"><ellipse cx="6" cy="14.5" rx="4" ry="2.8" transform="rotate(25 6 14.5)"/><ellipse cx="17.5" cy="9.5" rx="4" ry="2.8" transform="rotate(-25 17.5 9.5)"/>
  <ellipse cx="17" cy="19" rx="3.6" ry="2.5" transform="rotate(-20 17 19)"/></g>
  <g fill="#c9a6f0"><circle cx="12" cy="2.5" r="1.4"/><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="7.6" r="1.5"/></g></svg>`;
const LETTUCE_ICON = `<svg viewBox="0 0 24 24"><g fill="#4fcf6e" stroke="#2c9a4a" stroke-width=".8">
  <path d="M12 24C6 22 3 15 5 9c2 3 3 6 4 9 0-5 0-10 3-15 3 5 3 10 3 15 1-3 2-6 4-9 2 6-1 13-7 15z"/></g>
  <path d="M12 23V6M12 19l-4-6M12 18l4-6" stroke="#b8f5c4" stroke-width=".9" fill="none" opacity=".8"/></svg>`;
const GLOWCAP_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="glowcapG" cx=".5" cy=".7" r=".7">
  <stop offset="0" stop-color="#d4fff4"/><stop offset="1" stop-color="#36d0b8"/></radialGradient></defs>
  <path d="M7 15h2l.6 9H6.4zM15.2 12h2.2l.7 12h-3.6z" fill="#cdeee6"/>
  <path d="M2.5 16c0-4 2.5-6.5 5.5-6.5s5.5 2.5 5.5 6.5z" fill="url(#glowcapG)"/>
  <path d="M10 13c0-5 3-8.5 6.3-8.5S22.5 8 22.5 13z" fill="url(#glowcapG)"/>
  <circle cx="14" cy="8.5" r="1" fill="#fff"/><circle cx="18.5" cy="7.6" r=".8" fill="#fff"/><circle cx="6.5" cy="12.5" r=".8" fill="#fff"/></svg>`;
const CLOUDBELL_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24V8C12 5 9 3.5 6.5 4M12 9c0-3 3-4.5 5.5-4" stroke="#7aa77e" stroke-width="1.4" fill="none"/>
  <path d="M13 21c-3-1-6 0-7.5 2M12 18c3-1 5.5 0 7 2" stroke="#7aa77e" stroke-width="1.3" fill="none"/>
  <g fill="#dcecff" stroke="#9ec0ec" stroke-width=".7"><path d="M3 12c0-4 1.5-6.5 3.5-6.5S10 8 10 12l-1.2-1-1.1 1-1.2-1-1.2 1-1.1-1z"/>
  <path d="M14 13c0-4 1.5-6.5 3.5-6.5S21 9 21 13l-1.2-1-1.1 1-1.2-1-1.2 1-1.1-1z"/></g>
  <circle cx="6.5" cy="12.3" r=".9" fill="#ffe8a0"/><circle cx="17.5" cy="13.3" r=".9" fill="#ffe8a0"/></svg>`;
const FEATHER_ICON = `<svg viewBox="0 0 24 24"><path d="M6 23C8 15 12 7 20 2c1 6-2 13-9 17z" fill="#eef1f5" stroke="#aab4c2" stroke-width=".8"/>
  <path d="M6 23C10 15 14 9 19 4" stroke="#8a96a8" stroke-width="1.1" fill="none"/>
  <path d="M15 5l2 3M12.5 9l2.4 2.4M10.5 13l2.3 2" stroke="#c4ccd8" stroke-width=".8"/><path d="M17.5 3.2c1 .5 2 .3 2.5-1.2" stroke="#6b7486" stroke-width="1.2" fill="none"/></svg>`;
const GRAPES_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="grapeG" cx=".35" cy=".35" r=".7">
  <stop offset="0" stop-color="#dcffd0"/><stop offset=".6" stop-color="#5fd38a"/><stop offset="1" stop-color="#2d8a5a"/></radialGradient></defs>
  <path d="M12 24V4M12 12 7 8M12 16l5-4M12 20l-5-3" stroke="#3e7a52" stroke-width="1.3" fill="none"/>
  <g fill="url(#grapeG)"><circle cx="12" cy="3.5" r="2.2"/><circle cx="7" cy="7.5" r="2.2"/><circle cx="9.5" cy="10" r="2"/>
  <circle cx="17" cy="11.5" r="2.2"/><circle cx="14.6" cy="14" r="2"/><circle cx="6.5" cy="16.5" r="2.2"/><circle cx="9.3" cy="19" r="2"/></g></svg>`;
const TRUFFLE_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="truffleG" cx=".4" cy=".35" r=".75">
  <stop offset="0" stop-color="#8a6448"/><stop offset="1" stop-color="#2e1c14"/></radialGradient></defs>
  <path d="M3 18c-1-5 2-9 5-10 1-3 6-4 8-1 4 0 6 4 5 8 1 4-2 8-6 8H8c-3 0-5-2-5-5z" fill="url(#truffleG)"/>
  <g fill="#e8c060"><circle cx="9" cy="12" r=".9"/><circle cx="14" cy="10" r=".8"/><circle cx="16.5" cy="15" r="1"/><circle cx="11" cy="17" r=".8"/>
  <circle cx="6.5" cy="17.5" r=".7"/></g><g fill="#5a3e2e"><circle cx="12" cy="13.5" r="1.4"/><circle cx="18" cy="11" r="1.1"/><circle cx="8" cy="20.5" r="1.1"/></g></svg>`;
const CORAL_ICON = `<svg viewBox="0 0 24 24"><g stroke="#ff8a5c" stroke-width="2.6" stroke-linecap="round" fill="none">
  <path d="M12 24V11M12 17 6 12V7M12 14l6-5V4M6 12 3 10M18 9l3-1"/></g>
  <g fill="#ffe27a"><path d="M6 2.5l1 2.2 2.3.3-1.7 1.6.5 2.3L6 7.8 3.9 8.9l.5-2.3L2.7 5l2.3-.3z"/>
  <path d="M18 .5l.8 1.8 1.9.2-1.4 1.3.4 1.9-1.7-1-1.7 1 .4-1.9L15.3 2.5l1.9-.2z"/><circle cx="12" cy="10.5" r="1.6"/><circle cx="3" cy="10" r="1.2"/><circle cx="21" cy="8" r="1.2"/></g></svg>`;
const ORCHID_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24c0-5 1-8 0-12" stroke="#4e7a5a" stroke-width="1.5" fill="none"/>
  <path d="M12 22c-4 0-7-2-8-4 3 0 6 1 8 4zM12 21c3-1 6-1 8 0-2 2-5 2-8 0z" fill="#5f9a6a"/>
  <g fill="#9a6ae8"><ellipse cx="12" cy="4.5" rx="2.6" ry="4"/><ellipse cx="6" cy="9" rx="4.2" ry="2.4" transform="rotate(-20 6 9)"/>
  <ellipse cx="18" cy="9" rx="4.2" ry="2.4" transform="rotate(20 18 9)"/></g>
  <path d="M8.5 11c1 4 6 4 7 0-1.5 1-5.5 1-7 0z" fill="#e2c8ff"/><path d="M12.6 6 10.8 9.4h1.8l-1.2 3 3-4.2h-1.9l1.2-2.2z" fill="#ffe25a"/></svg>`;

const AMBER_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="amberG" cx=".4" cy=".35" r=".75">
  <stop offset="0" stop-color="#ffe9a0"/><stop offset=".55" stop-color="#f0a020"/><stop offset="1" stop-color="#a85a08"/></radialGradient></defs>
  <path d="M5 23c-2-4-1-9 2-13 2-3 5-5 8-4 4 1 6 5 5 10-1 4-3 7-6 7z" fill="url(#amberG)" stroke="#8a4806" stroke-width=".8"/>
  <path d="M10.5 15.5c1-1.5 2.6-1.8 3.6-.8M12 14.6l-1.6-2.2M13.2 14.4l.8-2.6M11.4 16.6l-2.2 1M14 15.6l2 1.4" stroke="#5a2e04" stroke-width="1" fill="none" stroke-linecap="round"/>
  <ellipse cx="12.4" cy="15.6" rx="1.9" ry="1.2" fill="#5a2e04"/>
  <path d="M8 13c.6-2.4 2-4 3.6-4.6" stroke="#fff6d0" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".85"/></svg>`;

const SILK_ICON = `<svg viewBox="0 0 24 24"><path d="M4 23c-2-5 0-13 8-14s11 8 8 14z" fill="#d8d6ea"/>
  <path d="M4.5 21c5-1 10-1 15 0M4 17.5c5-1.5 11-1.5 16 0M5.5 14c4-1.5 9-1.5 13 0M8.5 11c2.5-.8 4.5-.8 7 0" stroke="#9a96b8" stroke-width="1" fill="none"/>
  <path d="M12 9c0-3-1-5 1-8M15 10c1-3 4-3 5-6" stroke="#f4f2ff" stroke-width="1" fill="none"/><path d="M7 19c.4-3 1.6-5 3.6-6" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/></svg>`;
const OPAL_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="opalG" cx=".4" cy=".35" r=".8">
  <stop offset="0" stop-color="#fff0a8"/><stop offset=".4" stop-color="#ff8a34"/><stop offset="1" stop-color="#a81c2c"/></radialGradient></defs>
  <path d="M2 23l3-6 4 2 3-1 4 1 3-3 3 7z" fill="#4a3a40"/><path d="M12 4l6 5-1.5 9-4.5 3-4.5-3L6 9z" fill="url(#opalG)"/>
  <path d="M12 4l-2 6 2 11 2-11zM6 9l4 1M18 9l-4 1" stroke="#ffe0a0" stroke-width=".7" fill="none" opacity=".8"/><circle cx="9.6" cy="13.5" r="1" fill="#7af0c8"/><circle cx="14.2" cy="8.2" r=".8" fill="#ffd0f0"/></svg>`;
const MOONSILVER_ICON = `<svg viewBox="0 0 24 24"><path d="M2 23c0-5 3-9 6-10l3 2 4-3c4 1 7 6 7 11z" fill="#4c5468"/>
  <path d="M7 14l2-9 4 3-1 8zM13 13l4-8 3 5-3 7zM4 19l1-5 3 2v4z" fill="#cfe2fa"/><path d="M9 5l1 10M17 5l-1 11" stroke="#fff" stroke-width=".9"/>
  <path d="M13 8l-1 8M20 10l-3 7M8 16v4" stroke="#8aa8d0" stroke-width=".9"/></svg>`;
const RUNE_ICON = `<svg viewBox="0 0 24 24"><path d="M5 23 4 8l4-5 9-1 4 6-1 9 1 6z" fill="#6c6878"/><path d="M5 23 4 8l4-5 1 20z" fill="#8a8698"/>
  <path d="M12.5 5.5v13M12.5 6.5l4 3.5-4 3.5M12.5 13.5l4 4.5" stroke="#7ae0ff" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
const LANTERN_KELP_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24C9 19 15 15 12 10 10 7 12 4 14 2" stroke="#3a7a4a" stroke-width="2" fill="none"/>
  <g fill="#4f9a58"><ellipse cx="7.5" cy="19" rx="4.5" ry="1.9" transform="rotate(25 7.5 19)"/><ellipse cx="17" cy="15.5" rx="4.5" ry="1.9" transform="rotate(-25 17 15.5)"/><ellipse cx="7.5" cy="9.5" rx="4" ry="1.7" transform="rotate(25 7.5 9.5)"/></g>
  <g fill="#ffe27a" stroke="#d89a2a" stroke-width=".7"><circle cx="16.5" cy="10.5" r="2.5"/><circle cx="8" cy="14" r="2.5"/><circle cx="14.5" cy="3.5" r="2.8"/></g>
  <g fill="#fffbe0"><circle cx="15.8" cy="9.8" r=".9"/><circle cx="7.3" cy="13.3" r=".9"/><circle cx="13.7" cy="2.7" r="1"/></g></svg>`;
const GHOST_LILY_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24c-1-5 1-7 0-12" stroke="#6a8ab0" stroke-width="1.5" fill="none"/>
  <path d="M12 22c-4 .5-7-1-8-3 3-.8 6 .2 8 3zM12 20c3-2.5 6-2.5 8-1-2 2-5 2.5-8 1z" fill="#5a7aa0"/>
  <g fill="#e8f0ff" stroke="#9ab4e8" stroke-width=".7"><path d="M12 13C6 13 2.5 9 2 5c4 0 8 2 10 8zM12 13c6 0 9.5-4 10-8-4 0-8 2-10 8z"/><path d="M12 13C8 10 7 5 8.5 1.5 11 4 12.5 8 12 13zM12 13c4-3 5-8 3.5-11.5C13 4 11.5 8 12 13z"/></g>
  <g fill="#8ab8ff"><circle cx="10" cy="7.5" r=".9"/><circle cx="14" cy="7.5" r=".9"/><circle cx="12" cy="9.8" r="1.2"/></g></svg>`;
const BLACK_PEARL_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="blackPearlG" cx=".36" cy=".32" r=".75">
  <stop offset="0" stop-color="#e8e0ff"/><stop offset=".3" stop-color="#7a6ab0"/><stop offset=".75" stop-color="#241c44"/><stop offset="1" stop-color="#4a8a9a"/></radialGradient></defs>
  <path d="M1.5 17c2 5 6 7 10.5 7s8.5-2 10.5-7c-3 1.5-18 1.5-21 0z" fill="#8a8498"/><path d="M5 19l1 3M9 20l.5 3.5M15 20l-.5 3.5M19 19l-1 3" stroke="#5c566c" stroke-width="1"/>
  <circle cx="12" cy="12" r="7.5" fill="url(#blackPearlG)"/><path d="M7.5 15.5c2 2.5 6 3 8.5.5" stroke="#6ad0d8" stroke-width="1" fill="none" opacity=".7"/></svg>`;
const SCALE_ICON = `<svg viewBox="0 0 24 24"><defs><linearGradient id="scaleG" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#b8fff0"/><stop offset=".45" stop-color="#2fa89a"/><stop offset="1" stop-color="#134a5c"/></linearGradient></defs>
  <path d="M12 1.5c6 1 9.5 5 9.5 10.5S17 22 12 23.5C7 22 2.5 17.5 2.5 12S6 2.5 12 1.5z" fill="url(#scaleG)" stroke="#0e3a48" stroke-width=".9"/>
  <path d="M5.5 12c0-4 2.5-6.5 6.5-7.2 4 .7 6.5 3.2 6.5 7.2M8.5 13.5c0-3 1.3-4.7 3.5-5.2 2.2.5 3.5 2.2 3.5 5.2M12 13v8" stroke="#d8fff8" stroke-width="1" fill="none" opacity=".75"/></svg>`;

const CLOUDGLASS_ICON = `<svg viewBox="0 0 24 24"><defs><linearGradient id="cloudglassG" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#a8dcf4"/><stop offset="1" stop-color="#7a8ce0"/></linearGradient></defs>
  <path d="M3 23c-1-3 2-4 4-3 1-3 6-3 7 0 3-2 7 0 6 3z" fill="#dfe6f6"/><path d="M11 21 8 9l4-8 4 7-1 13zM8 21l-4-7 1-5 3 4zM15 21l1-8 4-3v6z" fill="url(#cloudglassG)" stroke="#6a86c8" stroke-width=".7"/>
  <path d="M12 1l-.6 20M4.6 10 8 21M20 10l-4 11" stroke="#fff" stroke-width=".8" opacity=".8" fill="none"/></svg>`;
const SUNFIRE_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24c0-5-1-7 0-12" stroke="#6a7a3a" stroke-width="1.6" fill="none"/><path d="M12 22c-4 0-7-2-8-5 4 0 7 2 8 5zM12 20c3-3 6-3 8-2-2 2-5 3-8 2z" fill="#7f9a44"/>
  <g stroke="#b83a10" stroke-width=".6"><path d="M12 14C6 14 2 10 2 5c4 1 8 4 10 9zM12 14c6 0 10-4 10-9-4 1-8 4-10 9z" fill="#ff7a24"/><path d="M12 14C8 11 6 6 8 1c3 3 5 8 4 13zM12 14c4-3 6-8 4-13-3 3-5 8-4 13z" fill="#ffa632"/><path d="M12 14c-2-4-2-9 0-13 2 4 2 9 0 13z" fill="#ffd85a"/></g>
  <g fill="#fff6c8"><circle cx="10" cy="8" r=".9"/><circle cx="14" cy="8" r=".9"/><circle cx="12" cy="5.5" r=".9"/></g></svg>`;
const STAR_SHARD_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="starShardG" cx=".45" cy=".4" r=".7">
  <stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#fff0a8"/><stop offset="1" stop-color="#e0a028"/></radialGradient></defs>
  <circle cx="12" cy="12" r="11" fill="#fff0b0" opacity=".25"/><path d="M12 1l3 7.4 8 .6-6 5.2 1.6 4L15 23l-3-5-5.5 4 1.7-7.4L1 9l8-.6z" fill="url(#starShardG)" stroke="#a86a10" stroke-width=".8"/>
  <path d="M12 1v17M1 9l11 3 11-3M15 23l-3-11-5.5 10" stroke="#fffbe0" stroke-width=".8" fill="none" opacity=".85"/><path d="M16.6 18.2 15 23l-1.2-2z" fill="#8a5a10"/></svg>`;

// What grows and falls in the great tree.
const SAP_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="sapG" cx=".4" cy=".3" r=".8">
  <stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffc23a"/><stop offset="1" stop-color="#c8740e"/></radialGradient></defs>
  <path d="M4 24c0-4 1-9 3-11l10-1c3 3 3 8 3 12z" fill="#5f4532"/><path d="M7 14c2 1 3 0 4 1s3 0 5-2" stroke="#8a664a" stroke-width="1.2" fill="none"/>
  <path d="M12 2c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z" fill="url(#sapG)"/><path d="M8.5 21c0-1.5 2-1.5 2 0v3h-2z" fill="#ffc23a"/><path d="M9 12c.2-2 1-3.2 2-4.5" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".85"/></svg>`;
const SKYBERRY_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24c-1-6 0-10 1-15M12.5 14c-3-1-5-3-6-6M12.5 12c3-1 4-3 5-6" stroke="#4f7a4a" stroke-width="1.5" fill="none"/>
  <path d="M12 21c-4 0-7-1.5-8-4 4-.5 7 1 8 4zM12.5 19c2-3 5-4 8-3.5-1 2.5-4 4-8 3.500z" fill="#6fae58"/>
  <g fill="#5a68e0" stroke="#343c9c" stroke-width=".7"><circle cx="6" cy="8" r="3.3"/><circle cx="17.5" cy="6" r="3.3"/><circle cx="12.5" cy="5" r="3.5"/><circle cx="10" cy="11.5" r="3"/><circle cx="15.5" cy="11.5" r="3"/></g>
  <g fill="#d8e0ff"><circle cx="5" cy="7" r=".9"/><circle cx="16.5" cy="5" r=".9"/><circle cx="11.5" cy="4" r="1"/><circle cx="9.2" cy="10.6" r=".8"/><circle cx="14.7" cy="10.6" r=".8"/></g></svg>`;
const plume = (a, b, tip, quill, extra = '') => `<svg viewBox="0 0 24 24"><path d="M5 24C6 15 10 6 20 1c2 7-1 15-10 20z" fill="${a}"/><path d="M12 9c2-4 5-6.5 8-8 1.5 4.5.8 8.5-2 12.500z" fill="${b}"/>
  <path d="M16.5 4.500C18 3 19 1.8 20 1c.8 2.5.9 4.8.3 7z" fill="${tip}"/><path d="M5 24C8 15 13 8 19 2.5" stroke="${quill}" stroke-width="1.2" fill="none"/><path d="M9 14l1 3.500M12 10l1.5 3.500M15 7l1.8 3" stroke="${quill}" stroke-width=".8" fill="none" opacity=".7"/>${extra}</svg>`;
const EAGLE_PLUME_ICON = plume('#8a5a34', '#b9854c', '#f4ead2', '#4e3020');
const THUNDER_PLUME_ICON = plume('#3a4a86', '#6a86d0', '#ffe27a', '#e8f0ff', '<path d="M5.5 3 2.5 9h2.500L3.5 14 9 7H6.300L8 3z" fill="#ffe25a"/>');
const SIMURGH_FEATHER_ICON = `<svg viewBox="0 0 24 24"><circle cx="13" cy="8" r="10.5" fill="#ffe08c" opacity=".25"/><path d="M4 24C6 18 9 14 12 11" stroke="#d8a03c" stroke-width="1.6" fill="none"/>
  <path d="M8 18c-3 0-5-1-6-3 3-.6 5.5.5 6 3zM8.5 17.500c0-3 .5-5 2.5-6.5 1 2.5 0 5-2.5 6.500zM10 15.500c3 1 5 .6 7-1-2-1.7-5-1.3-7 1z" fill="#c8583a"/>
  <path d="M10 14C6 8 9 1 16 1c6 1 7 9 2 12-3 1.8-6 1.5-8 1z" fill="#c8583a"/><path d="M11 12.500C8.5 8 11 3 16 3c4.5 1 5 6.5 1.5 8.8-2 1.3-4.5 1.2-6.5.7z" fill="#ffd05a"/><ellipse cx="15" cy="7.8" rx="4" ry="3.3" fill="#2f9c98" transform="rotate(-30 15 7.8)"/><circle cx="15.3" cy="7.6" r="1.8" fill="#2c4a8c"/><circle cx="14.7" cy="7" r=".6" fill="#fff"/></svg>`;
const HEARTWOOD_ICON = `<svg viewBox="0 0 24 24"><path d="M3 23 5 8l6-5 9 3 1 13-7 4z" fill="#6e4634"/><path d="M5 8l6-5 9 3-7 5z" fill="#a06a48"/><path d="M13 11l7-5 1 13-7 4z" fill="#54342a"/>
  <path d="M8 7.500l3.5-2.5 4 1.3-3.5 2.700z" fill="#ff9a4a"/><path d="M6 12l.5 8M9 11l.5 11M16 11.500l.5 9" stroke="#ff9a4a" stroke-width="1.2" fill="none" opacity=".9"/><path d="M7.5 14v4" stroke="#ffe0a0" stroke-width=".8"/></svg>`;

// Things brewed and made in the alchemist laboratory (see alchemy.js). A potion is a round flask
// with a cork, in the colour of what's inside.
const potion = (liquid, glow, extra = '') => `<svg viewBox="0 0 24 24">
  <path d="M10 2h4v2h-.5v4.2c3.6 1.1 6 4.3 6 8 0 4.4-3.4 6.8-7.5 6.8S4.5 20.6 4.5 16.2c0-3.7 2.4-6.9 6-8V4H10z" fill="#dfeaf2" opacity=".35"/>
  <path d="M6 15.5c1.8-1 3.8-.6 6 0s4.2 1 6 0c.3 4-2.6 6-6 6s-6.3-2-6-6z" fill="${liquid}"/>
  <circle cx="9.5" cy="17" r="1" fill="${glow}"/><circle cx="14" cy="18.6" r=".7" fill="${glow}"/><circle cx="12.5" cy="12.8" r=".6" fill="${glow}"/>
  <path d="M10 2h4v2.4h-4z" fill="#a87a4a"/>${extra}
  <path d="M7.2 12.5c.6-1.6 1.8-2.6 3-3" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;
const TONIC_ICON = potion('#d8443a', '#ffb0a0');
const DRAUGHT_ICON = potion('#9cc8f4', '#ffffff', '<path d="M8 6.5c-1.5-1-3.5-.5-4 1 1.6-.4 2.6 0 4 1M16 6.5c1.5-1 3.5-.5 4 1-1.6-.4-2.6 0-4 1" fill="#eef4fa"/>');
const TIDE_ICON = potion('#2fb89a', '#c8fff0');
const EMBER_ICON = potion('#ff8a1e', '#ffe27a', '<path d="M12 9.5c1.5 1.4 1.8 2.8.4 4 .1-1.1-.7-1.7-1.3-1.9.4 1-.3 1.6-.9 1.8-.9-1.6.3-2.9 1.8-3.9z" fill="#ffd24a"/>');
const AMBER_ELIXIR_ICON = potion('#f0a020', '#fff0b0', '<path d="M11 14.5c.8-.9 2-.9 2.6 0M12.3 14.3l-.6-1.2M12.9 14.2l.6-1.2" stroke="#6a3604" stroke-width=".8" fill="none"/>');
const STORM_ICON = potion('#8a58e0', '#e8d8ff', '<path d="M12.8 11 10.6 15h1.8l-1.2 3.2 3.2-4.4h-1.8l1.4-2.8z" fill="#ffe25a"/>');
const CORDIAL_ICON = potion('#7ccf5a', '#eaffd8', '<g fill="#5fd38a" stroke="#2d8a5a" stroke-width=".5"><circle cx="17.5" cy="5" r="2"/><circle cx="20.5" cy="7.5" r="2"/><circle cx="17.3" cy="8.7" r="1.8"/></g>');
const PERFUME_ICON = `<svg viewBox="0 0 24 24"><path d="M6 12h12l1.5 8c.2 1.2-.7 2-1.8 2H6.3c-1.1 0-2-.8-1.8-2z" fill="#e2c8ff" opacity=".45"/>
  <path d="M5.6 15.5h12.8l.8 4.6c.1.7-.4 1.1-1 1.1H5.8c-.6 0-1.1-.4-1-1.1z" fill="#9a6ae8"/>
  <path d="M10 8.5h4V12h-4z" fill="#c89b4a"/><path d="M14 9.5c3-1 4-3 6-2.5" stroke="#c89b4a" stroke-width="1" fill="none"/><circle cx="20.5" cy="6.5" r="2" fill="#8a58e0"/>
  <g fill="#c49af4"><ellipse cx="12" cy="3.6" rx="1.7" ry="2.6"/><ellipse cx="8.8" cy="6.5" rx="2.7" ry="1.5"/><ellipse cx="15.2" cy="6.5" rx="2.7" ry="1.5"/></g><circle cx="12" cy="6.6" r="1.2" fill="#ffe25a"/></svg>`;
const BALM_ICON = `<svg viewBox="0 0 24 24"><path d="M3 13h18l-1.5 7c-.3 1.3-1.2 2-2.5 2H7c-1.3 0-2.2-.7-2.5-2z" fill="#f4eefa"/>
  <path d="M4 16.5h16" stroke="#ff9a5c" stroke-width="1.4"/><ellipse cx="12" cy="13" rx="9" ry="2.6" fill="#ff9a7a"/><path d="M8 13c1.5-1 3-.8 4 0s2.5.8 4 0" stroke="#ffd8c4" stroke-width="1" fill="none"/>
  <path d="M12 11V4M12 8 8.5 6V3M12 7l3.5-2V2" stroke="#ff8a5c" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`;
const BROTH_ICON = `<svg viewBox="0 0 24 24"><path d="M2.5 12h19c0 5-3.5 9-7 9.5h-5C6 21 2.5 17 2.5 12z" fill="#8a5a34"/><path d="M8 21h8v1.5H8z" fill="#5a3a22"/>
  <ellipse cx="12" cy="12" rx="9.5" ry="2.8" fill="#5a3a22"/><ellipse cx="12" cy="12.2" rx="8.2" ry="2" fill="#d8a050"/>
  <circle cx="9" cy="12" r="1.3" fill="#3e281c"/><circle cx="13.5" cy="12.6" r="1.1" fill="#3e281c"/><ellipse cx="16" cy="11.8" rx="1.3" ry=".6" fill="#9cb58a"/>
  <path d="M8 8c-1.5-2 1.5-3 0-5M12 7.5c-1.5-2 1.5-3 0-5M16 8c-1.5-2 1.5-3 0-5" stroke="#f2e8d6" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".75"/></svg>`;
const GIANT_BREW_ICON = `<svg viewBox="0 0 24 24"><path d="M5 7h14l-1.4 14.5c-.1.9-.9 1.5-1.8 1.5H8.2c-.9 0-1.7-.6-1.8-1.5z" fill="#7a4e2e"/>
  <path d="M5.3 10h13.4M5.9 16h12.2" stroke="#4a2e1a" stroke-width="1.4"/><path d="M19 9.5h1.5a2.5 2.5 0 0 1 0 5H18.6" stroke="#7a4e2e" stroke-width="1.8" fill="none"/>
  <path d="M4.5 7.5c0-2 2-3.5 3.5-2.8C8.6 3 10.5 2.4 12 3.4c1.4-1 3.6-.6 4.2 1 1.8-.4 3.5 1 3.3 3.1z" fill="#c8e05a"/>
  <circle cx="9" cy="5.2" r="1" fill="#eaf6b0"/><circle cx="15" cy="5.6" r=".8" fill="#eaf6b0"/></svg>`;
const SALVE_ICON = `<svg viewBox="0 0 24 24"><path d="M4 11h16v8.5c0 1.4-1.1 2.5-2.5 2.5h-11C5.1 22 4 20.9 4 19.5z" fill="#cfe8dc" opacity=".55"/>
  <path d="M5 13h14v6.3c0 1-.8 1.7-1.7 1.7H6.7c-1 0-1.7-.8-1.7-1.7z" fill="#6ed090"/>
  <rect x="3" y="7.5" width="18" height="4" rx="1.2" fill="#a87a4a"/><path d="M8 16.5c1.2-1.5 2.8-1.5 4 0s2.8 1.5 4 0" stroke="#d8ffe4" stroke-width="1.2" fill="none"/></svg>`;
const LAMP_ICON = `<svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="8" fill="#5ae0c8" opacity=".25"/>
  <path d="M9 3h6M12 3v2.5" stroke="#c89b4a" stroke-width="1.6"/><path d="M8 6h8l-1 2H9z" fill="#c89b4a"/>
  <path d="M8.5 8h7l1 10h-9z" fill="#bff5ea" opacity=".6"/><path d="M9.8 14c0-2 1-3.2 2.2-3.2s2.2 1.2 2.2 3.2z" fill="#5ae0c8"/>
  <path d="M11.4 14h1.2l.3 3h-1.8z" fill="#e8fff8"/><path d="M7 18h10l-1 2.5H8z" fill="#c89b4a"/></svg>`;
const CHARM_ICON = `<svg viewBox="0 0 24 24"><path d="M5 2c0 5 3 8 7 8s7-3 7-8" stroke="#c89b4a" stroke-width="1.3" fill="none"/>
  <path d="M12 9.5 17.5 15 12 22.5 6.5 15z" fill="#ff9a5c"/><path d="M12 9.5 17.5 15H6.5z" fill="#ffc08a"/>
  <circle cx="12" cy="15.5" r="2.4" fill="#f4eefa"/><circle cx="11.3" cy="14.8" r=".8" fill="#fff"/></svg>`;
const STONE_ICON = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffd86a" opacity=".22"/>
  <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" stroke="#ffd86a" stroke-width="1.3"/>
  <circle cx="12" cy="12" r="6.5" fill="#f2c64a"/><circle cx="12" cy="12" r="4.5" fill="#ffe9a8"/>
  <circle cx="10.4" cy="10.4" r="1.6" fill="#fff"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#b8862a" stroke-width="1"/></svg>`;

const BANDAGE_ICON = `<svg viewBox="0 0 24 24"><ellipse cx="9.5" cy="13" rx="7" ry="8.5" fill="#efeef8"/><ellipse cx="9.5" cy="13" rx="4.4" ry="5.6" fill="#cfcce2"/><ellipse cx="9.5" cy="13" rx="1.8" ry="2.4" fill="#9a96b8"/>
  <path d="M9.5 21.5H21v-4.6l-5-.4" fill="#efeef8"/><path d="M16 17v4.4M18.5 17v4.4" stroke="#cfcce2" stroke-width=".8"/><path d="M12 6.5c2-.4 3.4-2 3.6-4 1.6 1.6 1 4.4-3.6 4z" fill="#6ed090"/></svg>`;
const OPAL_LANTERN_ICON = `<svg viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="9" fill="#ff8a34" opacity=".25"/><path d="M8.5 5.5C8.5 1 15.5 1 15.5 5.5" stroke="#c89b4a" stroke-width="1.4" fill="none"/>
  <path d="M7 5.5h10l1 2.5H6zM6 19.5h12l1 2.5H5z" fill="#b88a40"/><path d="M7 8h10v11.5H7z" fill="#5a2a1c" opacity=".55"/><path d="M12 9l3.6 4-3.6 5.5L8.4 13z" fill="#ff8a34"/><path d="M12 9l1.2 4-1.2 5.5L10.6 13z" fill="#fff0a8"/>
  <path d="M7 8v11.5M17 8v11.5" stroke="#b88a40" stroke-width="1.3"/></svg>`;
const BELL_ICON = `<svg viewBox="0 0 24 24"><path d="M10 4a2 2 0 1 1 4 0" stroke="#9a96b8" stroke-width="1.4" fill="none"/>
  <path d="M12 4.5c5 0 6 5 6.4 9 .2 2 1.1 3.4 2.6 4.5H3c1.5-1.1 2.4-2.5 2.6-4.5.4-4 1.4-9 6.4-9z" fill="#cfe2fa"/><path d="M3 18h18v1.8H3z" fill="#8aa8d0"/><circle cx="12" cy="21" r="1.8" fill="#8aa8d0"/>
  <path d="M8.6 8.5c-.8 2-1 4-1.3 6" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M15.5 9.5a3 3 0 1 0 0 5 3.6 3.6 0 0 1 0-5z" fill="#6a86b8"/></svg>`;
const RUNE_CHARM_ICON = `<svg viewBox="0 0 24 24"><path d="M5 1.5c0 5 3 7 7 7s7-2 7-7" stroke="#cfe2fa" stroke-width="1.3" fill="none"/><path d="M7 9.5 12 7.5l5 2 1.5 6.5L12 22.5 5.5 16z" fill="#6c6878"/>
  <path d="M7 9.5 12 7.5l5 2 1.5 6.5L12 22.5 5.5 16z" fill="none" stroke="#cfe2fa" stroke-width="1.1"/><path d="M11 10.5v8M11 11l3.5 2.5L11 16" stroke="#7ae0ff" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="12" cy="7.8" r="1.7" fill="#ff8a34"/></svg>`;
const HEART_ICON = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12.5" r="11" fill="#ff7a34" opacity=".2"/><path d="M12 22 3 12.5 5 5l5-1.5L12 6l2-2.5L19 5l2 7.5z" fill="#a82430"/>
  <path d="M12 22 8 12l4-6 4 6z" fill="#ff9a3a"/><path d="M12 19l-2-7 2-3.5L14 12z" fill="#fff0b0"/><path d="M3 12.5 8 12 5 5M21 12.5 16 12l3-7" stroke="#ff8a6a" stroke-width=".8" fill="none"/>
  <path d="M12 22 3 12.5 5 5l5-1.5L12 6l2-2.5L19 5l2 7.5z" fill="none" stroke="#cfe2fa" stroke-width="1.1"/></svg>`;
const LANTERN_OIL_ICON = potion('#f2b830', '#fff4b8', '<circle cx="12" cy="15.5" r="2.3" fill="#fffbe0"/><path d="M12 11.5v1M8.6 13.5l.9.6M15.4 13.5l-.9.6" stroke="#fffbe0" stroke-width=".9"/>');
const SKY_LENS_ICON = `<svg viewBox="0 0 24 24"><path d="M14.5 15.5 21 22" stroke="#8a5a2c" stroke-width="3.4" stroke-linecap="round"/><circle cx="10" cy="10" r="8.5" fill="#d8a848"/><circle cx="10" cy="10" r="6.6" fill="#bfe8fa"/>
  <path d="M4.5 12c2-2 3-.5 4.5-1.500s3-1 4 .5 2 .5 3 .5a6.6 6.6 0 0 1-11.5.5z" fill="#fff"/><path d="M6 8c.8-1.8 2-2.6 3.6-2.8" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>`;
const SUNFIRE_TONIC_ICON = potion('#ff7a24', '#fff0a0', '<path d="M12 9.500c2.6 2.4 2.8 5 0 7-2.8-2-2.6-4.6 0-7z" fill="#ffd85a"/><path d="M8 6c-2-.4-3-2-3-3.600C7 2.6 8.6 3.8 8 6zM16 6c2-.4 3-2 3-3.600C17 2.6 15.4 3.8 16 6z" fill="#ffa632"/>');
const STAR_COMPASS_ICON = `<svg viewBox="0 0 24 24"><path d="M10 1h4v3h-4z" fill="#8aa8d0"/><circle cx="12" cy="13" r="10" fill="#cfe2fa"/><circle cx="12" cy="13" r="8" fill="#1e2a5a"/>
  <g fill="#cfe2fa"><circle cx="12" cy="6.6" r=".8"/><circle cx="18.4" cy="13" r=".8"/><circle cx="12" cy="19.4" r=".8"/><circle cx="5.6" cy="13" r=".8"/></g><path d="M16.5 7.5 13.6 14.6 7.5 18.500l2.9-7.100z" fill="#fff0a8"/><path d="M16.5 7.5 13.6 14.6 10.4 11.400z" fill="#f0b030"/><circle cx="12" cy="13" r="1.3" fill="#fff"/></svg>`;
const CROWN_ICON = `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="10" ry="3" fill="none" stroke="#fff0a8" stroke-width="1.4"/><path d="M3 20 1.5 9l5.5 4.500L12 5l5 8.500L22.5 9 21 20z" fill="#f2c040" stroke="#9a6a10" stroke-width=".8"/><path d="M3 20h18v2.500H3z" fill="#d89a28"/>
  <path d="M12 8.500l1.3 3.2 3.2.3-2.5 2 .8 3.2-2.8-1.7-2.8 1.7.8-3.2-2.5-2 3.2-.3z" fill="#fffbe0"/><circle cx="1.8" cy="8.6" r="1.4" fill="#ff7a24"/><circle cx="22.2" cy="8.6" r="1.4" fill="#ff7a24"/><circle cx="12" cy="4.5" r="1.6" fill="#bfe8fa"/></svg>`;
const GHOST_PERFUME_ICON = `<svg viewBox="0 0 24 24"><circle cx="12" cy="16" r="7.5" fill="#cfe0ff" opacity=".45"/><path d="M5 17.5c3-1.5 5 1 7.5 0s4.5-1 6.5 0a7.2 7.2 0 0 1-14 0z" fill="#8ab0f0"/>
  <circle cx="12" cy="16" r="7.5" fill="none" stroke="#b8ccf4" stroke-width="1"/><path d="M10 6h4v3h-4z" fill="#d8a848"/>
  <g fill="#f2f6ff" stroke="#9ab4e8" stroke-width=".5"><path d="M12 6C9 6 7 4 7 1.8 9.5 1.8 11.5 3 12 6zM12 6c3 0 5-2 5-4.2C14.5 1.8 12.5 3 12 6z"/><path d="M12 6c-1.5-1.5-1.5-4 0-5.5C13.5 2 13.5 4.5 12 6z"/></g></svg>`;
const NIGHT_BROOCH_ICON = `<svg viewBox="0 0 24 24"><path d="M12 1l2.6 4.5L20 4l-1.5 5.4L23 12l-4.5 2.6L20 20l-5.4-1.5L12 23l-2.6-4.5L4 20l1.5-5.4L1 12l4.5-2.6L4 4l5.4 1.5z" fill="#cfe2fa" stroke="#7a94bc" stroke-width=".7"/>
  <circle cx="12" cy="12" r="5.6" fill="#3a4a6c"/><circle cx="12" cy="12" r="4.6" fill="#2a2050"/><path d="M8.8 13.6c1.2 2 4 2.6 5.8 1" stroke="#6ad0d8" stroke-width=".9" fill="none"/><circle cx="10.4" cy="10.3" r="1.4" fill="#e8e0ff"/></svg>`;
const AEGIS_ICON = `<svg viewBox="0 0 24 24"><path d="M12 1.5l9 3V12c0 5.5-4 9.3-9 11-5-1.7-9-5.5-9-11V4.5z" fill="#d8a848"/><path d="M12 3.5l7.2 2.4V12c0 4.5-3.2 7.5-7.2 9-4-1.5-7.2-4.5-7.2-9V5.9z" fill="#1c6a72"/>
  <g fill="#3fb8aa" stroke="#134a5c" stroke-width=".6"><path d="M5 8a3 3 0 0 0 4.7 0A3 3 0 0 0 14.3 8 3 3 0 0 0 19 8V6L12 3.6 5 6z"/><path d="M5.2 13a3 3 0 0 0 4.5 0 3 3 0 0 0 4.6 0 3 3 0 0 0 4.5 0c.3-1.3.2-2.3.2-3.5a3 3 0 0 1-4.7 0 3 3 0 0 1-4.6 0 3 3 0 0 1-4.7 0c0 1.2 0 2.2.2 3.5z"/></g>
  <circle cx="12" cy="12" r="2.5" fill="#b8fff0"/></svg>`;
const SEA_HEART_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="seaHeartG" cx=".38" cy=".34" r=".75">
  <stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#8af0ea"/><stop offset="1" stop-color="#2a5ac0"/></radialGradient></defs>
  <circle cx="12" cy="12" r="11" fill="#6af0e0" opacity=".22"/><path d="M12 21C6 16.5 3.5 13 3.5 9.5a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2C20.5 13 18 16.5 12 21z" fill="url(#seaHeartG)"/>
  <ellipse cx="12" cy="12" rx="11" ry="3.4" fill="none" stroke="#e0b050" stroke-width="1.3" transform="rotate(-20 12 12)"/><path d="M6.5 9c.2-1.3 1-2 2.2-2.2" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>`;

const SYRUP_ICON = `<svg viewBox="0 0 24 24"><path d="M8 2h8v4c2.5 1.5 3.5 4 3.5 7v7c0 1.7-1 3-3 3h-9c-2 0-3-1.3-3-3v-7c0-3 1-5.5 3.5-7z" fill="#dfeaf2" opacity=".4"/><path d="M6 11h12c.4 3 .3 6 .3 8.7 0 1.2-.8 2-2 2H7.700c-1.2 0-2-.8-2-2C5.7 17 5.6 14 6 11z" fill="#f2a828"/>
  <path d="M7.5 1.500h9v3.500h-9z" fill="#a87a4a"/><circle cx="12" cy="16.5" r="3" fill="#fff0b8"/><path d="M12 14.200c1.4 1.6 1.4 3 0 4.5-1.4-1.5-1.4-2.9 0-4.500z" fill="#e08a1a"/><path d="M8 13v5" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".7"/></svg>`;
const WINE_ICON = `<svg viewBox="0 0 24 24"><path d="M10 1h4v6c3 1.5 4 3.5 4 6v8c0 1.2-.8 2-2 2H8c-1.2 0-2-.8-2-2v-8c0-2.5 1-4.5 4-6z" fill="#3a448c"/><path d="M9.5 1h5v3h-5z" fill="#c8a050"/><path d="M6 13h12v6.500H6z" fill="#f4ead2"/>
  <g fill="#5a68e0"><circle cx="10.5" cy="15.5" r="1.5"/><circle cx="13.5" cy="15.5" r="1.5"/><circle cx="12" cy="17.7" r="1.5"/></g><path d="M8 11c.3-1.2 1-2 2-2.7" stroke="#c8d0ff" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>`;
const FLUTE_ICON = `<svg viewBox="0 0 24 24"><path d="M2.5 19 18 3.500l3 3L5.5 22z" fill="#8a563a"/><path d="M2.5 19 18 3.500l1 1L3.5 20z" fill="#c08258"/><g fill="#2c1a14"><circle cx="8" cy="16.5" r="1.1"/><circle cx="10.7" cy="13.8" r="1.1"/><circle cx="13.4" cy="11.1" r="1.1"/><circle cx="17" cy="7.5" r="1.3"/></g>
  <path d="M5 17l3 3M15.3 6.200l3 3" stroke="#ffc23a" stroke-width="1.5"/><path d="M19 13c2 1.5 2.5 4 1 6-.5-1.5-1.5-2.2-3-2.5 1.2-1 1.9-2 2-3.500z" fill="#6fae58"/></svg>`;
const CLOAK_ICON = `<svg viewBox="0 0 24 24"><path d="M9 2h6l6 18c-3 2.5-15 2.5-18 0z" fill="#7a4e2e"/><g fill="#b9854c"><path d="M4 18c0 3 3 4 3.5.5C8 22 11.5 22 12 19c.5 3 4 3 4.5-.5.5 3.5 3.5 2.5 3.5-.5l-1-3H5z"/><path d="M6 13c0 3 3 3 3 .5 0 3 3 3 3 0 0 3 3 3 3 0 0 2.5 3 2.5 3-.5l-1-3H7z" fill="#d8b47a"/></g>
  <path d="M8 8c0 2.5 2 2.5 2.5.5.5 2 2.5 2 3 0 .5 2 2.5 2 2.5-.5l-1-3H9z" fill="#f4ead2"/><path d="M9 2h6v2.500H9z" fill="#efeef8"/><circle cx="12" cy="4.5" r="1.5" fill="#ffc23a"/></svg>`;
const TOTEM_ICON = `<svg viewBox="0 0 24 24"><path d="M12 3 1 0l3.5 5L1.5 6l6 4zM12 3l11-3-3.5 5 3 1-6 4z" fill="#6a86d0"/><path d="M8 5h8v18H8z" fill="#8a563a"/><path d="M8 13h8v1.500H8zM8 21h8v2H8z" fill="#54342a"/><circle cx="10" cy="8.5" r="1.5" fill="#ffe27a"/><circle cx="14" cy="8.5" r="1.5" fill="#ffe27a"/><path d="M10.5 10.500h3L12 13z" fill="#ffc83a"/>
  <path d="M13 15l-3 3.500h1.800L11 21l3-3.500h-1.800L13.5 15z" fill="#ffe25a"/></svg>`;
const WORLD_SEED_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="seedG" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#eaffc8"/><stop offset=".5" stop-color="#8ac850"/><stop offset="1" stop-color="#2f6e3e"/></radialGradient></defs>
  <circle cx="12" cy="14" r="10" fill="#a8f08a" opacity=".22"/><path d="M12 22c-5 0-7.5-3.5-7.5-7 0-4 4-6.5 7.5-8 3.5 1.5 7.5 4 7.5 8 0 3.5-2.5 7-7.5 7z" fill="url(#seedG)"/><path d="M12 21c0-5-1-7-3.5-9M12 18c1-3 2-4 4-5" stroke="#fffbe0" stroke-width="1.1" fill="none" opacity=".9"/>
  <path d="M12 7V3" stroke="#6a4a2e" stroke-width="1.6"/><path d="M12 4C9 4 7 2.5 6.5.5 9.5.3 11.5 1.5 12 4zM12 4.500c1-2.5 3-3.5 6-3.2-.8 2.2-3 3.4-6 3.200z" fill="#6fae58"/></svg>`;
const SIMURGH_ELIXIR_ICON = potion('#d8683a', '#ffe9a0', '<path d="M10 20c0-3 1-5.5 4-7.5 1.5 3 0 5.5-3 6.500z" fill="#ffd05a"/><circle cx="13" cy="15.5" r="1.3" fill="#2f9c98"/><path d="M8 7C5 7 3 5 3 2.5 6 2.5 8 4 8 7zM16 7c3 0 5-2 5-4.5-3 0-5 1.5-5 4.500z" fill="#c8583a"/>');

// Every kind of thing the bag can hold, in the order they're shown. tier: how rare it is, shown in
// the bag ('common' things grow where anyone can walk or dive, 'uncommon' ones need a spell or a form
// to reach, 'rare' ones grow by the most dangerous places, 'crafted' ones are made in the alchemist
// laboratory: see RECIPES in alchemy.js), and 'legendary' ones lie in the hardest places of all: where only a small bird fits, high in the shattered sky, or in the court of the simurgh.
export const ITEMS = {
  ...GOODS, // what the merchants sell, to trade between the cities
  pearl: { name: 'Pearl', plural: 'Pearls', icon: PEARL_ICON, color: '230, 220, 245',
    description: 'From the giant clams in the sharks\' waters. Take one while the clam is open.' },
  drakeEgg: { name: 'Drake egg', plural: 'Drake eggs', icon: EGG_ICON, color: '200, 216, 232',
    description: 'Taken from a drake nest in the ruins of the old sky city.' },
  redcap: { name: 'Redcap', plural: 'Redcaps', icon: REDCAP_ICON, color: '220, 90, 70', tier: 'common',
    description: 'A red-capped mushroom from the forest floor.' },
  sage: { name: 'Wild sage', plural: 'Wild sage', icon: SAGE_ICON, color: '160, 190, 140', tier: 'common',
    description: 'A fragrant herb that grows in open ground.' },
  waterMint: { name: 'Water mint', plural: 'Water mint', icon: MINT_ICON, color: '110, 200, 140', tier: 'common',
    description: 'Grows on the bottom of the lake and in quiet pools.' },
  seaLettuce: { name: 'Sea lettuce', plural: 'Sea lettuce', icon: LETTUCE_ICON, color: '90, 210, 120', tier: 'common',
    description: 'Frilly green weed from the shallow sea by the shore.' },
  glowcap: { name: 'Glowcap', plural: 'Glowcaps', icon: GLOWCAP_ICON, color: '80, 220, 200', tier: 'uncommon',
    description: 'A softly glowing mushroom that only grows in the dark, in caves and tiny tunnels.' },
  cloudbell: { name: 'Cloudbell', plural: 'Cloudbells', icon: CLOUDBELL_ICON, color: '170, 200, 245', tier: 'uncommon',
    description: 'A pale flower that grows high up, where the wind blows clouds past.' },
  gullFeather: { name: 'Gull feather', plural: 'Gull feathers', icon: FEATHER_ICON, color: '210, 216, 226', tier: 'uncommon',
    description: 'Found up on the brass harbour\'s airships and towers.' },
  seaGrapes: { name: 'Sea grapes', plural: 'Sea grapes', icon: GRAPES_ICON, color: '100, 210, 140', tier: 'uncommon',
    description: 'Bubbly sea weed from the deep caves and ledges, too deep for one breath.' },
  starCoral: { name: 'Star coral', plural: 'Star coral', icon: CORAL_ICON, color: '255, 160, 90', tier: 'rare',
    description: 'Glowing coral from around the city of the sea people, where the sharks swim.' },
  giantTruffle: { name: 'Giant\'s truffle', plural: 'Giant\'s truffles', icon: TRUFFLE_ICON, color: '170, 120, 80', tier: 'rare',
    description: 'Grows only in the ground the giants tread. Good luck digging it up.' },
  stormOrchid: { name: 'Storm orchid', plural: 'Storm orchids', icon: ORCHID_ICON, color: '170, 120, 240', tier: 'rare',
    description: 'Blooms on the ruins of the old sky city, among the drakes.' },
  caveAmber: { name: 'Cave amber', plural: 'Cave amber', icon: AMBER_ICON, color: '240, 160, 40', tier: 'rare',
    description: 'Glowing amber from the burrows under the deepwood, with a tiny creature caught inside. Only a mouse can get there.' },
  caveSilk: { name: 'Cave silk', plural: 'Cave silk', icon: SILK_ICON, color: '216, 214, 234', tier: 'uncommon',
    description: 'A bundle of spiders\' silk, light and stronger than rope. The spiders of the deep shafts won\'t miss it. Probably.' },
  fireOpal: { name: 'Fire opal', plural: 'Fire opals', icon: OPAL_ICON, color: '255, 138, 52', tier: 'rare',
    description: 'A gem still warm from the lava caves where it grew, with a flame turning inside.' },
  moonsilver: { name: 'Moonsilver ore', plural: 'Moonsilver ore', icon: MOONSILVER_ICON, color: '190, 215, 250', tier: 'rare',
    description: 'Pale ore that shines with a light of its own. The dwarves dug their deepest mines for it.' },
  runeStone: { name: 'Rune stone', plural: 'Rune stones', icon: RUNE_ICON, color: '122, 224, 255', tier: 'rare',
    description: 'A piece of the old dwarven road with a rune on it, still glowing. The sentinels guard what\'s left of them.' },
  lanternKelp: { name: 'Lantern kelp', plural: 'Lantern kelp', icon: LANTERN_KELP_ICON, color: '255, 220, 110', tier: 'uncommon',
    description: 'Kelp that never saw the sun, so it grew little lights of its own. From the dark under the sea.' },
  ghostLily: { name: 'Ghost lily', plural: 'Ghost lilies', icon: GHOST_LILY_ICON, color: '200, 220, 255', tier: 'rare',
    description: 'A pale sea lily of the lantern caves, where the anglerfish wait. It opens only in complete darkness.' },
  blackPearl: { name: 'Black pearl', plural: 'Black pearls', icon: BLACK_PEARL_ICON, color: '150, 130, 220', tier: 'rare',
    description: 'From the bone trench, where the great whales come to rest. It holds the dark like a white pearl holds the light.' },
  leviathanScale: { name: 'Leviathan scale', plural: 'Leviathan scales', icon: SCALE_ICON, color: '80, 220, 200', tier: 'rare',
    description: 'As big as a plate and harder than steel. The leviathan sheds them along its way. Best picked up while it\'s elsewhere.' },
  cloudglass: { name: 'Cloudglass', plural: 'Cloudglass', icon: CLOUDGLASS_ICON, color: '170, 220, 245', tier: 'uncommon',
    description: 'Lightning struck a cloud, and the cloud froze to glass. It lies on the ruins above the drake skies.' },
  sunfireLily: { name: 'Sunfire lily', plural: 'Sunfire lilies', icon: SUNFIRE_ICON, color: '255, 140, 50', tier: 'rare',
    description: 'A flower that opens like a flame, high in the shattered sky and in the gardens of the dragon kingdom. Dragons are fond of the smell.' },
  starShard: { name: 'Star shard', plural: 'Star shards', icon: STAR_SHARD_ICON, color: '255, 232, 150', tier: 'legendary',
    description: 'A piece of the celestial realm, broken off when the dragon king was thrown out of it. They came to rest deep among the ruins, where only a small bird can go.' },
  goldenSap: { name: 'Golden sap', plural: 'Golden sap', icon: SAP_ICON, color: '255, 194, 58', tier: 'uncommon',
    description: 'The great tree\'s own blood, slow and warm. It wells up where the bark is cracked.' },
  skyberry: { name: 'Skyberry', plural: 'Skyberries', icon: SKYBERRY_ICON, color: '110, 124, 240', tier: 'uncommon',
    description: 'Grows on the great tree\'s boughs and nowhere else. It tastes of rain. The hornets know that too.' },
  eaglePlume: { name: 'Eagle plume', plural: 'Eagle plumes', icon: EAGLE_PLUME_ICON, color: '185, 133, 76', tier: 'rare',
    description: 'As long as your arm. From the nests of the giant eagles, who would rather you left it there.' },
  heartwood: { name: 'Heartwood', plural: 'Heartwood', icon: HEARTWOOD_ICON, color: '255, 154, 74', tier: 'rare',
    description: 'A piece from the inside of the great tree, still glowing. It\'s as old as the forest and as hard as iron.' },
  thunderPlume: { name: 'Thunder plume', plural: 'Thunder plumes', icon: THUNDER_PLUME_ICON, color: '130, 160, 240', tier: 'rare',
    description: 'Shed by a storm scholar over the storm gulf, with the margins full of notes. Hold it by the quill. Only by the quill.' },
  simurghFeather: { name: 'Simurgh feather', plural: 'Simurgh feathers', icon: SIMURGH_FEATHER_ICON, color: '255, 208, 90', tier: 'legendary',
    description: 'One of hers, from the high perches of her court. They say that if you burn it, she comes. Better not to try that indoors.' },
  // Made in the alchemist laboratory (alchemy.js), to sell to the traders.
  healingTonic: { name: 'Healing tonic', plural: 'Healing tonics', icon: TONIC_ICON, color: '230, 90, 80', tier: 'crafted',
    description: 'A red tonic of redcaps and sage. Every village healer wants a few.' },
  mintSalve: { name: 'Mint salve', plural: 'Mint salves', icon: SALVE_ICON, color: '110, 208, 144', tier: 'crafted',
    description: 'A cooling salve of water mint and sea lettuce, for sore feet and sunburn.' },
  glowLamp: { name: 'Glow lamp', plural: 'Glow lamps', icon: LAMP_ICON, color: '90, 224, 200', tier: 'crafted',
    description: 'A brass lamp lit by glowcap spores. It never needs oil.' },
  cloudDraught: { name: 'Cloud draught', plural: 'Cloud draughts', icon: DRAUGHT_ICON, color: '156, 200, 244', tier: 'crafted',
    description: 'Light as air: brewed from cloudbells with a gull feather stirred in.' },
  grapeCordial: { name: 'Sea grape cordial', plural: 'Sea grape cordials', icon: CORDIAL_ICON, color: '124, 207, 90', tier: 'crafted',
    description: 'Sea grapes pressed with sea lettuce. Salty, sweet and full of bubbles.' },
  coralBalm: { name: 'Coral balm', plural: 'Coral balms', icon: BALM_ICON, color: '255, 154, 122', tier: 'crafted',
    description: 'Star coral ground fine into water mint. It leaves a faint glow on the skin.' },
  stormPerfume: { name: 'Storm perfume', plural: 'Storm perfumes', icon: PERFUME_ICON, color: '180, 136, 244', tier: 'crafted',
    description: 'Storm orchids and wild sage. It smells of the air just before thunder.' },
  truffleBroth: { name: 'Truffle broth', plural: 'Truffle broths', icon: BROTH_ICON, color: '216, 160, 80', tier: 'crafted',
    description: 'A whole giant\'s truffle simmered with sage. One bowl feeds a family.' },
  tideElixir: { name: 'Tide elixir', plural: 'Tide elixirs', icon: TIDE_ICON, color: '47, 184, 154', tier: 'crafted',
    description: 'Sea grapes steeped over a dissolved pearl. The harbour folk swear by it.' },
  emberDraught: { name: 'Ember draught', plural: 'Ember draughts', icon: EMBER_ICON, color: '255, 138, 30', tier: 'crafted',
    description: 'Warm as a hearth, made with a drake egg. It glows in the dark.' },
  coralCharm: { name: 'Coral charm', plural: 'Coral charms', icon: CHARM_ICON, color: '255, 154, 92', tier: 'crafted',
    description: 'An amulet of star coral set with a pearl, on a brass chain.' },
  stormPhial: { name: 'Storm phial', plural: 'Storm phials', icon: STORM_ICON, color: '138, 88, 224', tier: 'crafted',
    description: 'A captured spark of the storm, from storm orchids and a drake egg.' },
  amberElixir: { name: 'Amber elixir', plural: 'Amber elixirs', icon: AMBER_ELIXIR_ICON, color: '240, 160, 32', tier: 'crafted',
    description: 'Cave amber melted down with glowcaps. It glows like a lantern, and the creature inside still swims.' },
  silkBandage: { name: 'Silk bandage', plural: 'Silk bandages', icon: BANDAGE_ICON, color: '226, 224, 244', tier: 'crafted',
    description: 'Cave silk steeped in water mint. Wounds close under it overnight.' },
  opalLantern: { name: 'Opal lantern', plural: 'Opal lanterns', icon: OPAL_LANTERN_ICON, color: '255, 150, 70', tier: 'crafted',
    description: 'Fire opals set over glowcap spores. It lights a whole mine shaft, and warms it too.' },
  moonsilverBell: { name: 'Moonsilver bell', plural: 'Moonsilver bells', icon: BELL_ICON, color: '200, 224, 250', tier: 'crafted',
    description: 'Cast from moonsilver, with a clapper hung on cave silk. You feel its note more than you hear it.' },
  runeCharm: { name: 'Rune charm', plural: 'Rune charms', icon: RUNE_CHARM_ICON, color: '122, 224, 255', tier: 'crafted',
    description: 'A rune stone bound in moonsilver with a fire opal to wake it. The dwarves wear them into the deep.' },
  lanternOil: { name: 'Lantern oil', plural: 'Flasks of lantern oil', icon: LANTERN_OIL_ICON, color: '242, 190, 60', tier: 'crafted',
    description: 'Pressed from lantern kelp and glowcaps. One flask burns all winter, even under water.' },
  ghostPerfume: { name: 'Ghost perfume', plural: 'Ghost perfumes', icon: GHOST_PERFUME_ICON, color: '170, 200, 255', tier: 'crafted',
    description: 'Ghost lilies in sea grape juice. Cold, sweet, and gone the moment you notice it.' },
  nightBrooch: { name: 'Night brooch', plural: 'Night brooches', icon: NIGHT_BROOCH_ICON, color: '170, 160, 230', tier: 'crafted',
    description: 'A black pearl in a star of moonsilver. The deep folk say it brings you home in the dark.' },
  scaleAegis: { name: 'Scale aegis', plural: 'Scale aegises', icon: AEGIS_ICON, color: '80, 200, 190', tier: 'crafted',
    description: 'A shield of leviathan scales bound with cave silk. Light as a leaf, and nothing has ever bitten through one.' },
  skyLens: { name: 'Sky lens', plural: 'Sky lenses', icon: SKY_LENS_ICON, color: '160, 215, 240', tier: 'crafted',
    description: 'Cloudglass ground smooth, with a cloudbell pressed inside. Look through it and the weather a week from now looks back.' },
  sunfireTonic: { name: 'Sunfire tonic', plural: 'Sunfire tonics', icon: SUNFIRE_TONIC_ICON, color: '255, 130, 50', tier: 'crafted',
    description: 'Sunfire lilies steeped with a redcap. One sip and you breathe a little smoke.' },
  starCompass: { name: 'Star compass', plural: 'Star compasses', icon: STAR_COMPASS_ICON, color: '240, 220, 140', tier: 'crafted',
    description: 'A star shard for a needle, in moonsilver, under cloudglass. It doesn\'t point north. It points up.' },
  celestialCrown: { name: 'Celestial crown', plural: 'Celestial crowns', icon: CROWN_ICON, color: '255, 214, 100', tier: 'crafted',
    description: 'Star shards set in sunfire and cloudglass, like the crowns they wear beyond the sealed gate. Somebody up there would give half a hoard for it.' },
  sapSyrup: { name: 'Sap syrup', plural: 'Jars of sap syrup', icon: SYRUP_ICON, color: '242, 168, 40', tier: 'crafted',
    description: 'Golden sap boiled down with skyberries. A spoonful keeps you climbing all day.' },
  skyberryWine: { name: 'Skyberry wine', plural: 'Bottles of skyberry wine', icon: WINE_ICON, color: '110, 124, 240', tier: 'crafted',
    description: 'Skyberries and cloudbells. The bough folk drink it sitting down, a long way from the edge.' },
  heartwoodFlute: { name: 'Heartwood flute', plural: 'Heartwood flutes', icon: FLUTE_ICON, color: '200, 130, 88', tier: 'crafted',
    description: 'Carved from heartwood and sealed with sap. When you play it, birds come to listen.' },
  featherCloak: { name: 'Feather cloak', plural: 'Feather cloaks', icon: CLOAK_ICON, color: '185, 133, 76', tier: 'crafted',
    description: 'Eagle plumes sewn with cave silk. It won\'t make you fly, but you\'ll fall in style.' },
  thunderTotem: { name: 'Thunder totem', plural: 'Thunder totems', icon: TOTEM_ICON, color: '130, 160, 240', tier: 'crafted',
    description: 'Heartwood with a storm scholar\'s wings. Put it on your roof and lightning goes next door.' },
  worldSeed: { name: 'World seed', plural: 'World seeds', icon: WORLD_SEED_ICON, color: '150, 220, 110', tier: 'crafted',
    description: 'Heartwood, sap and skyberries closed up in a pearl. In a thousand years it will reach the sky.' },
  simurghElixir: { name: 'Simurgh elixir', plural: 'Simurgh elixirs', icon: SIMURGH_ELIXIR_ICON, color: '240, 130, 70', tier: 'crafted',
    description: 'The simurgh\'s feathers over a drake egg\'s fire. It heals what nothing else heals, and it hums a little.' },
  heartOfTheSea: { name: 'Heart of the sea', plural: 'Hearts of the sea', icon: SEA_HEART_ICON, color: '120, 240, 230', tier: 'crafted',
    description: 'A small sister of the great Heart in the city of the deep folk: every treasure of the deep around a drake egg\'s fire. Hold it to your ear.' },
  mountainHeart: { name: 'Mountain heart', plural: 'Mountain hearts', icon: HEART_ICON, color: '255, 110, 70', tier: 'crafted',
    description: 'Everything the deep holds, fused over a drake egg and a pearl. It beats, very slowly.' },
  giantsBrew: { name: 'Giant\'s brew', plural: 'Giant\'s brews', icon: GIANT_BREW_ICON, color: '200, 224, 90', tier: 'crafted',
    description: 'A frothing mug of truffle and drake egg. Strong enough for a giant.' },
  sunPearl: { name: 'Sun pearl', plural: 'Sun pearls', icon: STONE_ICON, color: '255, 216, 106', tier: 'crafted',
    description: 'The alchemist\'s masterpiece: pearls and drake eggs fused into a little sun.' },
};
const TIER_NAMES = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary', crafted: 'Crafted', goods: 'Goods' };

// ---- Weight. Trade goods are heavy; what you gather and brew hardly counts. A full bag only keeps out more trade
// goods: a mushroom or a potion always fits.
export const weightOf = (id) => ITEMS[id].kg ?? (ITEMS[id].tier === 'crafted' ? CARRY.crafted : CARRY.find);
export const carried = () => Object.keys(ITEMS).reduce((sum, id) => sum + (progress.inventory[id] ?? 0) * weightOf(id), 0);
export const capacity = () => Object.entries(BAGS).reduce((sum, [id, b]) => sum + (progress.bags[id] ? b.kg : 0), CARRY.base);
// How many more of something fit in the bag.
export const fits = (id) => ITEMS[id].kg ? Math.max(0, Math.floor((capacity() - carried()) / ITEMS[id].kg + 1e-6)) : Infinity;
export const kgText = (kg) => `${kg < 100 ? Math.round(kg * 10) / 10 : Math.round(kg)} kg`;
// "12.4 / 30 kg" for a window's header, red when there's hardly room.
export const loadText = () => `<span class="load ${carried() > capacity() * 0.9 ? 'full' : ''}">${kgText(carried()).replace(' kg', '')} / ${kgText(capacity())}</span>`;

let ui = null;
let open = false;
let openedAt = 0;
export const isInventoryOpen = () => open;

export function initInventory() {
  const bar = document.getElementById('spells');
  const btn = document.createElement('div');
  btn.className = 'slot bag-btn';
  btn.setAttribute('aria-label', 'Bag');
  btn.innerHTML = BAG_ICON;
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); openBag(); });
  bar.appendChild(btn);

  const bag = document.getElementById('bag');
  bag.innerHTML = `
    <div class="panel" role="dialog" aria-label="Bag">
      <header><h2>Bag</h2><span class="weight"></span><button class="close" aria-label="Close">✕</button></header>
      <div class="bar"><i></i></div>
      <div class="bags"></div>
      <div class="tabs"><button class="tab" data-tab="things">Carrying</button><button class="tab" data-tab="notes">Trade notes</button></div>
      <div class="grid things"></div>
      <div class="grid notes"></div>
      <p class="empty">Nothing here yet. Mushrooms and herbs grow all over the land, pearls hide in the giant clams under the sea, and drakes keep eggs in their nests.</p>
    </div>`;
  const grid = bag.querySelector('.grid');
  const cards = Object.entries(ITEMS).map(([id, it]) => {
    const el = document.createElement('div');
    el.className = 'card';
    el.style.setProperty('--item', it.color);
    const tier = it.tier ? ` <em class="tier ${it.tier}">${TIER_NAMES[it.tier]}</em>` : '';
    el.innerHTML = `<span class="icon">${it.icon}</span><span class="text"><b>${it.plural}${tier}</b><small>${it.description}</small></span><span class="kg"></span><span class="count"></span>`;
    grid.appendChild(el);
    return { id, el };
  });
  const fresh = () => performance.now() - openedAt < 400; // ignore the tap that opened it
  bag.querySelector('.tabs').addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (t) showTab(t.dataset.tab); });
  bag.querySelector('.close').addEventListener('click', () => { if (!fresh()) closeBag(); });
  bag.addEventListener('click', (e) => { if (e.target === bag && !fresh()) closeBag(); });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && open) closeBag();
    else if (e.code === 'KeyI' && !e.repeat) open ? closeBag() : openBag();
  });
  ui = { btn, bag, cards, empty: bag.querySelector('.empty') };
}

function openBag() {
  openedAt = performance.now();
  open = true;
  ui.btn.classList.remove('attention');
  ui.bag.classList.add('open');
  const has = carried(), can = capacity();
  ui.bag.querySelector('.weight').innerHTML = loadText();
  ui.bag.querySelector('.bar i').style.width = `${Math.min(100, (has / can) * 100)}%`;
  const bags = Object.entries(BAGS).filter(([id]) => progress.bags[id]);
  ui.bag.querySelector('.bags').innerHTML = bags.map(([, b]) => `<span style="--item:${b.color}" title="${b.name}">${b.icon}<b>+${b.kg} kg</b></span>`).join('');
  for (const { id, el } of ui.cards) {
    const n = progress.inventory[id] ?? 0;
    el.hidden = n === 0;
    el.querySelector('.count').textContent = `×${n}`;
    el.querySelector('.kg').textContent = ITEMS[id].kg ? kgText(n * ITEMS[id].kg) : '';
  }
  ui.bag.querySelector('.grid.notes').innerHTML = notesPage();
  ui.bag.querySelector('.tabs').hidden = !Object.keys(progress.market.notes).length; // nothing to tell until you've been to a market
  showTab('things');
}

function showTab(tab) {
  for (const t of ui.bag.querySelectorAll('.tab')) t.classList.toggle('selected', t.dataset.tab === tab);
  for (const g of ui.bag.querySelectorAll('.grid')) g.hidden = !g.classList.contains(tab);
  ui.empty.hidden = tab !== 'things' || ui.cards.some(({ el }) => !el.hidden);
}

// Every trade good you've seen a price for: what it cost at home, and what each city paid when you last looked.
function notesPage() {
  const orb = '<i class="orb"></i>';
  return Object.entries(GOODS).map(([id, g]) => {
    const { asks, paid } = notesOn(id);
    if (!asks && !paid.length) return '';
    const chips = paid.map((p) => `<span class="${asks ? (p.price > asks.price ? 'up' : 'down') : ''}">${p.city} ${orb}<b>${p.price}</b> <small>${agoText(p.ago)}</small></span>`).join('');
    return `<div class="card" style="--item:${g.color}"><span class="icon">${g.icon}</span><span class="text"><b>${g.name}</b>
      <small>${MARKETS[g.from].city}${asks ? ` asks ${orb}${asks.price} (${agoText(asks.ago)})` : ''} · ${kgText(g.kg)}</small>
      <span class="chips">${chips || '<small>Not offered anywhere else yet</small>'}</span></span></div>`;
  }).join('');
}

function closeBag() {
  open = false;
  ui.bag.classList.remove('open');
}

// Puts n of an item in the bag and makes the bag button glow. Returns how many you have now.
export function addItem(id, n = 1) {
  progress.inventory[id] = (progress.inventory[id] ?? 0) + n;
  ui?.btn.classList.add('attention');
  return progress.inventory[id];
}
