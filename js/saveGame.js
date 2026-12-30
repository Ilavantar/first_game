// The playthrough being played: turns the running game into a save and back, and saves by itself every
// few seconds, on dying, on changing maps and when the page is hidden or closed. Slots, versions and
// backup codes are in saves.js.
//
// Everything in `progress` is saved, so anything new kept there is too, without touching this file.
// Enemies aren't: they're all back when you load, as after a long wait. Test mode isn't saved at all.
import { SAVE, PLAYER } from './config.js';
import { VERSION, readSlot, writeSlot } from './saves.js';
import { progress } from './progress.js';
import { MAPS, FIRST_MAP } from './levels/index.js';
import { placeAt, findPlace } from './places.js';
import { TILE } from './level.js';
import { FORMS } from './forms/index.js';
import { SCHOOLS, SHRINE_MAX, SLOT_COUNT, TOWER_MAX } from './buildings.js';
import { infraMax, INFRA_KINDS } from './infra.js';
import { spellSlots, setSpellSlots } from './spellUI.js';
import { wakeSpot, setWakeSpot } from './soul.js';
import { savedDrops, setSavedDrops } from './deathDrops.js';

let slot = 0;       // the slot being played, 0 for none (the main menu, Test mode)
let sinceSave = 0;
let where = null;   // () => { map, player (null while dead) }, from main.js
let taken = null;   // called when another tab takes over this playthrough
let failed = null;  // called when the browser wouldn't store the save
let toldFailed = false;
// Marks saves made by this page, to notice another tab playing the same slot (see saveNow).
const owner = Math.random().toString(36).slice(2);

export const currentSlot = () => slot;

export function initSaveGame({ getWhere, onTaken, onFailed }) {
  where = getWhere; taken = onTaken; failed = onFailed;
  addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  addEventListener('pagehide', () => saveNow());
}

function snapshot() {
  const { testMode, ...kept } = progress;
  const { map, player: p } = where();
  return {
    v: VERSION, owner, savedAt: Date.now(),
    progress: kept,
    spells: spellSlots(),
    // Dead: you come back at the map's start, in full health.
    at: p ? { map, place: placeAt(map, p.x / TILE, p.y / TILE), facing: p.facing, form: p.form, hp: p.hp } : { map },
    wake: packWake(wakeSpot()),
    drops: savedDrops().map(({ map, x, y, ...d }) => ({ ...d, map, place: placeAt(map, x / TILE, y / TILE) })),
  };
}
const packWake = (w) => w && { map: w.map, place: placeAt(w.map, w.at[0], w.at[1]), facing: w.at[2], form: w.form };

// Saves right away. Returns false if the playthrough couldn't be saved.
export function saveNow() {
  if (!slot) return true;
  sinceSave = 0;
  // Opened (or deleted) in another tab since: that one goes on, and this one must not write over it.
  if (readSlot(slot).save?.owner !== owner) { slot = 0; taken(); return false; }
  if (writeSlot(slot, snapshot())) { toldFailed = false; return true; }
  if (!toldFailed) failed();
  toldFailed = true;
  return false;
}

// Call every frame the game isn't stopped at the main menu, with the seconds that passed.
export function updateSaveGame(dt) {
  sinceSave += dt;
  if (slot && sinceSave >= SAVE.every) saveNow();
}

// Starts playing in a slot: a save to go on from, or null for a new game. Call it before the
// game first runs. Returns where to put the player: { map, at: [column, row, facing], form, hp }.
export function startSlot(n, save) {
  const start = save ? restore(save) : { map: FIRST_MAP };
  slot = n;
  return start;
}

// Claims the slot for this page, once the player is in place.
export function claimSlot() {
  if (!writeSlot(slot, snapshot())) { toldFailed = true; failed(); }
  navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear it when space runs low
}

const count = (n, max = Infinity) => (Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0);
const whole = (n, max) => Math.floor(count(n, max));
const isObject = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const counts = (o) => Object.fromEntries(Object.entries(isObject(o) ? o : {}).map(([k, n]) => [k, whole(n)]).filter(([, n]) => n > 0));
const spot = (s) => {
  const at = isObject(s) && findPlace(s.map, s.place);
  return at ? [...at, s.facing === -1 ? -1 : 1] : null;
};
// Forms that no longer exist (or are only for Test mode) turn back into a human.
const form = (id) => (Object.hasOwn(FORMS, id) && !FORMS[id].immortal ? id : 'human');

// A save may be old, or a backup code someone changed by hand: whatever is missing or makes no sense
// keeps the value a new game starts with.
function restore(save) {
  const from = save.progress;
  for (const key of Object.keys(progress)) {
    if (key !== 'testMode' && typeof from[key] === typeof progress[key] && !isObject(progress[key]) && !Array.isArray(progress[key])) progress[key] = from[key];
  }
  for (const key of ['energy', 'earned', 'playTime']) progress[key] = count(from[key]);
  progress.shrine = whole(from.shrine, SHRINE_MAX);
  for (const id of Object.keys(progress.obelisks)) progress.obelisks[id] = from.obelisks?.[id] === true;
  progress.towers = Array.from({ length: SLOT_COUNT }, (_, i) => {
    const t = from.towers?.[i];
    return isObject(t) && Object.hasOwn(SCHOOLS, t.school) && whole(t.level) ? { school: t.school, level: whole(t.level, TOWER_MAX) } : null;
  });
  Object.assign(progress.inventory, counts(from.inventory));
  Object.assign(progress.chest, counts(from.chest));
  for (const id of Object.keys(INFRA_KINDS)) progress.infra[id] = whole(from.infra?.[id], infraMax(id));
  progress.taken = counts(from.taken);
  for (const key of ['beaten', 'learned', 'languages', 'friends', 'recipes', 'bags', 'opened']) progress[key] = Object.fromEntries(Object.entries(isObject(from[key]) ? from[key] : {}).filter(([, b]) => b === true));

  const m = isObject(from.market) ? from.market : {};
  const pairs = (o) => Object.fromEntries(Object.entries(isObject(o) ? o : {}).filter(([, v]) => Array.isArray(v) && count(v[0]) && Number.isFinite(v[1]) && v[1] >= 0).map(([k, v]) => [k, [v[0], v[1]]]));
  progress.market = { seed: whole(m.seed), glut: pairs(m.glut), rush: pairs(m.rush), taken: pairs(m.taken), notes: pairs(m.notes) };

  setSpellSlots(save.spells); // after `progress`: only learned spells fit in the slots
  const wake = spot(save.wake);
  setWakeSpot(wake && { map: save.wake.map, at: wake, form: form(save.wake.form) });
  setSavedDrops((Array.isArray(save.drops) ? save.drops : []).flatMap((d) => {
    const at = spot(d);
    return at && whole(d.n) && count(d.life) ? [{ map: d.map, kind: d.kind, n: whole(d.n), life: d.life, x: at[0] * TILE, y: at[1] * TILE }] : [];
  }));
  const at = isObject(save.at) ? save.at : {};
  return { map: Object.hasOwn(MAPS, at.map) ? at.map : FIRST_MAP, at: spot(at) ?? undefined, form: form(at.form), hp: count(at.hp, PLAYER.maxHp) || PLAYER.maxHp };
}
