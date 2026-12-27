// The soul obelisk's menu: wake the obelisk, then upgrade the temple (the shrine in the code) and
// build towers. Opened by pushing up at the obelisk in the soul palace (see landmarks.js); the game
// pauses while it's open.
//
// Layout: a plan of the temple complex as it stands in the soul palace (three tower slots, the
// temple, three more slots). Tap one to see it below, with what it costs, which spells it makes you ready for, and which
// layer of the soul it lies in.
import { BUILD } from './config.js';
import { progress } from './progress.js';
import { SPELLS } from './spells/index.js';
import {
  SCHOOLS, SCHOOL_MAX, SLOT_COUNT, SHRINE_MAX, TOWER_MAX, isSlotOpen, slotOpensAt, openSlots, towerCap, towerCapped, wakeObelisk, shrineCost, upgradeShrine,
  cantBuild, buildTower, towerCost, upgradeTower, schoolLevel, isLearned, isReady, canBeTaught, spellsForShrine, spellsForSchool,
  LAYERS, SLOT_LAYER, soulLayers,
} from './buildings.js';
import { toast } from './spellUI.js';
import { obelisk } from './landmarks.js';
import { taughtIn } from './lessons.js';

const LOCK_ICON = '<svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h1v11H6V10zm2 0h6V7a3 3 0 0 0-6 0z" fill-rule="evenodd"/></svg>';
const PLUS_ICON = '<svg viewBox="0 0 24 24"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>';
const SHRINE_ICON = '<svg viewBox="0 0 24 24"><path d="M12 2 2 8h20zM4 10h2v8H4zm4 0h2v8H8zm6 0h2v8h-2zm4 0h2v8h-2zM2 19h20v3H2z"/></svg>';
const ENERGY = '<i class="orb"></i>';

let el = null, open = false, openedAt = 0;
let pick = 'shrine'; // 'shrine' or a slot number

export const isMenuOpen = () => open;

export function openBuildMenu() {
  if (!el) init();
  open = true;
  openedAt = performance.now();
  el.classList.add('open');
  render();
}

function close() {
  open = false;
  el.classList.remove('open');
}

const fresh = () => performance.now() - openedAt < 400; // the push that opened it isn't a tap

function init() {
  el = document.getElementById('build');
  el.addEventListener('click', (e) => {
    if (fresh()) return;
    if (e.target === el) { close(); return; } // tap outside the panel
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    act(b.dataset.act, b.dataset.arg);
  });
  addEventListener('keydown', (e) => { if (open && e.code === 'Escape') close(); });
}

// Do an action. It may make you ready for a spell: then say where it's taught.
function act(what, arg) {
  if (what === 'close') { close(); return; }
  if (what === 'pick') { pick = arg === 'shrine' ? 'shrine' : +arg; render(); return; }
  const before = new Set(SPELLS.filter(isReady));
  let fail = null;
  if (what === 'wake') { fail = wakeObelisk(); pick = 'shrine'; }
  else if (what === 'shrine') fail = upgradeShrine();
  else if (what === 'build') fail = buildTower(pick, arg);
  else if (what === 'tower') fail = upgradeTower(pick);
  if (fail) { toast(fail); render(); return; }
  // Waking the town obelisk only opens your soul: building happens in the soul palace, not here.
  if (what === 'wake' && !obelisk?.soul) {
    close();
    toast('The town obelisk wakes and your soul opens: meditate at a shrine to enter your soul palace and build', 3600);
    return;
  }
  const ready = SPELLS.filter((s) => canBeTaught(s) && !before.has(s));
  if (ready.length) toast(`You're ready to learn ${ready.map((s) => `${s.name} in ${taughtIn(s.id)}`).join(', and ')}`, 4200);
  render();
}

const costBtn = (act, arg, label, cost) =>
  `<button data-act="${act}" ${arg ? `data-arg="${arg}"` : ''} ${progress.energy < cost ? 'disabled' : ''}>${label}<span class="cost">${ENERGY}${cost}</span></button>`;
// The spells a level makes you ready for (not the ones you know already: old saves may).
const opens = (list) => list.some((s) => !isLearned(s))
  ? `<p class="teach">Ready to learn: ${list.filter((s) => !isLearned(s)).map((s) => `<b style="--spell:${s.color}">${s.icon}${s.name}</b>`).join(' ')}</p>` : '';
const pips = (n, max) => `<span class="pips">${'●'.repeat(n)}${'○'.repeat(max - n)}</span>`;

function render() {
  const head = `<header><h2>${progress.obelisks.town ? 'Soul obelisk' : 'Town obelisk'}</h2><span class="have">${ENERGY}${progress.energy}</span>
    <button class="close" data-act="close" aria-label="Close">✕</button></header>`;
  if (!progress.obelisks.town) {
    el.innerHTML = `<div class="panel" role="dialog" aria-label="Town obelisk">${head}
      <div class="detail"><h3>The town obelisk sleeps</h3>
      <p>Pour energy into it to wake it. It opens your soul: then meditate at any shrine to enter your soul palace, where a small temple rises and you can build.</p>
      <div class="actions">${costBtn('wake', '', 'Wake the obelisk', BUILD.activateCost)}</div></div></div>`;
    return;
  }
  const tile = (i) => {
    const t = progress.towers[i], openSlot = isSlotOpen(i);
    const cls = ['tile', pick === i ? 'picked' : '', t ? 'built' : openSlot ? 'empty' : 'locked'].join(' ');
    const color = t ? SCHOOLS[t.school].color : '200, 200, 220';
    const icon = t ? SCHOOLS[t.school].icon : openSlot ? PLUS_ICON : LOCK_ICON;
    return `<button class="${cls}" style="--c:${color}" data-act="pick" data-arg="${i}">${icon}${t ? `<small>${t.level}</small>` : ''}</button>`;
  };
  const left = [0, 1, 2].map(tile).join(''), right = [3, 4, 5].map(tile).join('');
  const shrineTile = `<button class="tile shrine ${pick === 'shrine' ? 'picked' : ''}" data-act="pick" data-arg="shrine">${SHRINE_ICON}<small>${progress.shrine}</small></button>`;
  el.innerHTML = `<div class="panel" role="dialog" aria-label="Soul obelisk">${head}
    <div class="plan">${left}${shrineTile}${right}</div>
    <div class="detail">${pick === 'shrine' ? shrineDetail() : slotDetail(pick)}</div></div>`;
}

function shrineDetail() {
  const L = progress.shrine, cost = shrineCost();
  const open = openSlots(), cap = towerCap();
  const layers = soulLayers();
  let html = `<h3>${L >= 10 ? 'Great temple' : 'Temple'} <span class="lv">level ${L} of ${SHRINE_MAX}</span></h3>
    <p>${open} of ${SLOT_COUNT} tower slots open. Towers can reach level ${cap} of ${TOWER_MAX}.</p>
    <p>Layers of your soul awake: ${Object.keys(LAYERS).filter((l) => l <= layers).map((l) => LAYERS[l].name.toLowerCase()).join(', ')}.</p>`;
  if (cost == null) return html + '<p class="done">The temple complex is as grand as it gets.</p>';
  const gains = [];
  if (soulLayers(L + 1) > layers) gains.push(`awakens ${LAYERS[soulLayers(L + 1)].name.toLowerCase()}, ${LAYERS[soulLayers(L + 1)].about}: your soul palace grows`);
  if (openSlots(L + 1) > open) gains.push('opens a tower slot');
  if (towerCap(L + 1) > cap) gains.push(`towers can reach level ${towerCap(L + 1)}`);
  html += `<p class="next">Level ${L + 1}: ${gains.length ? gains.join('; ') : 'a grander temple'}.</p>`;
  html += opens(spellsForShrine(L + 1));
  return html + `<div class="actions">${costBtn('shrine', '', 'Upgrade the temple', cost)}</div>`;
}

function slotDetail(i) {
  const t = progress.towers[i], layer = LAYERS[SLOT_LAYER[i]];
  const where = `<p class="layer">In ${layer.name.toLowerCase()}, ${layer.about}.</p>`;
  if (!isSlotOpen(i)) {
    return `<h3>Closed slot</h3>${where}<p>Upgrade the temple to level ${slotOpensAt(i)} to open it.</p>`;
  }
  if (!t) {
    const rows = Object.entries(SCHOOLS).map(([id, S]) => {
      const why = cantBuild(i, id);
      return `<div class="school" style="--c:${S.color}">
        <button data-act="build" data-arg="${id}" ${why ? 'disabled' : ''}>${S.icon}${S.name} tower<span class="cost">${ENERGY}${BUILD.towerCosts[0]}</span></button>
        ${why ? `<small>${why}</small>` : ''}${opens(spellsForSchool(id, schoolLevel(id) + 1))}</div>`;
    }).join('');
    return `<h3>Empty slot</h3>${where}<p>Choose a tower to build. Each school needs its obelisk woken.</p><div class="schools">${rows}</div>`;
  }
  const S = SCHOOLS[t.school], cost = towerCost(i);
  let html = `<h3 style="--c:${S.color}">${S.name} tower ${pips(t.level, TOWER_MAX)}</h3>${where}`;
  const known = SPELLS.filter((s) => s.unlock?.school === t.school && isLearned(s));
  const ready = SPELLS.filter((s) => s.unlock?.school === t.school && canBeTaught(s));
  html += `<p>${S.name} level (all its towers added up): ${schoolLevel(t.school)} of ${SCHOOL_MAX}.</p>`;
  html += `<p>${known.length ? `Spells learned: ${known.map((s) => s.name).join(', ')}.` : `As it grows, you become ready for ${S.name.toLowerCase()} spells. Teachers in the cities of the world teach them.`}</p>`;
  if (ready.length) html += `<p class="next">Find a teacher for: ${ready.map((s) => `${s.name} (${taughtIn(s.id)})`).join(', ')}.</p>`;
  const coming = SPELLS.filter((s) => s.unlock?.school === t.school && !isLearned(s) && !isReady(s)).sort((x, y) => x.unlock.level - y.unlock.level)[0];
  if (coming) html += `<p class="next">Next spell: ${coming.name}, at ${S.name.toLowerCase()} level ${coming.unlock.level}.</p>`;
  if (cost == null) return html + '<p class="done">This tower is complete.</p>';
  const capped = towerCapped(i);
  if (capped) return html + `<p class="next">Level ${t.level + 1}: ${capped.toLowerCase()} first.</p>`;
  const fresh = spellsForSchool(t.school, schoolLevel(t.school) + 1);
  html += fresh.some((s) => !isLearned(s)) ? opens(fresh) : `<p class="next">Level ${t.level + 1}: a taller tower, ${S.name.toLowerCase()} level ${schoolLevel(t.school) + 1}.</p>`;
  return html + `<div class="actions">${costBtn('tower', '', 'Upgrade the tower', cost)}</div>`;
}
