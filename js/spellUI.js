// Spell controls: quick slots, the spellbook, and casting.
//
// The game can have any number of spells, but only SPELL_SLOTS of them sit on screen
// at a time. Tap a quick slot to pick which spell the big Cast button fires. Tap the
// book (or an empty slot) to open the spellbook: it lists every spell; tap a slot at
// the top, then a spell, to put that spell there. The game pauses while it's open.
// The chosen spells are remembered on this device. Spells not learned yet (see buildings.js)
// show in the book as locked, with what unlocks them.
//
// While transformed (fish, bird...) the Cast button turns you back into a human. A form with
// spells of its own (the blue phoenix, the sky dragon) swaps the quick slots for those plus a turn-back slot:
// tap one to pick what the Cast button does.
// The arrow at the start of the bar folds the quick slots away (the book stays), so the bar
// takes little room on a phone; the choice is remembered too.
// Keys: 1-9 pick a slot, Q cycles, K casts, B opens the spellbook, Esc closes it.
import { input } from './input.js';
import { setForm, roomForForm, formOf } from './player.js';
import { burst } from './effects.js';
import { SPELL_SLOTS } from './config.js';
import { FORMS } from './forms/index.js';
import { SPELLS, SPELL_BY_ID, RETURN_ICON, RETURN_COLOR } from './spells/index.js';
import { isUnlocked, unlockText } from './buildings.js';

const STORAGE_KEY = 'spellSlots';
const FOLDED_KEY = 'spellBarFolded';
const BUILD = document.querySelector('meta[name=build]')?.content || 'dev';
const BOOK_ICON = '<svg viewBox="0 0 24 24"><path d="M4 4c3-1 6-1 8 1 2-2 5-2 8-1v15c-3-1-6-1-8 1-2-2-5-2-8-1zm2 2v10c2-.4 4-.2 5 .5V6.6C10 6 8 5.7 6 6zm12 0c-2-.3-4 0-5 .6v9.9c1-.7 3-.9 5-.5z" fill-rule="evenodd"/></svg>';
const FOLD_ICON = '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7-1.6-1.6 5.4-5.4-5.4-5.4z"/></svg>';
const PLUS_ICON = '<svg viewBox="0 0 24 24"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>';

let slots = loadSlots();  // spell id or null for each quick slot
let selected = 0;         // the slot the Cast button fires
let target = 0;           // the slot the spellbook fills
let cooldown = 0;         // short lock on the Cast button after a failed cast or turning back
const recharge = {};      // seconds until each spell can be cast again, by spell id
let bookOpen = false;
let openedAt = 0;         // ignore the tap that opened the book landing on a card under the finger
let ui = null;
let formSlots = null;     // while in a form with its own spells: their ids, then 'return'
let formSel = 0;          // the form slot the Cast button fires
let formOfSlots = null;   // the form those slots belong to
let swordIcon = '';       // the sword button's own icon (a form that charges swaps it)
const CHARGE_ICON = '<svg viewBox="0 0 24 24"><path d="M2 9h9V5l11 7-11 7v-4H2z"/><path d="M2 9h5v6H2z" opacity=".5"/></svg>';

function loadSlots() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch {}
  const out = [];
  for (let i = 0; i < SPELL_SLOTS; i++) {
    const id = Array.isArray(saved) ? saved[i] : SPELLS[i]?.id;
    out.push(SPELL_BY_ID[id] && isUnlocked(SPELL_BY_ID[id]) && !out.includes(id) ? id : null);
  }
  return out;
}

function saveSlots() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(slots)); } catch {}
}

export const isPaused = () => bookOpen;

export function initSpells() {
  const bar = document.getElementById('spells');
  const fold = document.createElement('div');
  fold.className = 'fold-btn';
  fold.innerHTML = FOLD_ICON;
  const setFolded = (on) => {
    bar.classList.toggle('folded', on);
    fold.setAttribute('aria-label', on ? 'Show spell slots' : 'Hide spell slots');
    try { localStorage.setItem(FOLDED_KEY, on ? '1' : ''); } catch {}
  };
  let folded = false;
  try { folded = localStorage.getItem(FOLDED_KEY) === '1'; } catch {}
  setFolded(folded);
  fold.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    setFolded(!bar.classList.contains('folded'));
  });
  bar.appendChild(fold);
  const quick = [];
  for (let i = 0; i < SPELL_SLOTS; i++) {
    const el = slotEl(i);
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (formSlots) { if (i < formSlots.length) formSel = i; return; } // a form's own spells
      if (bar.classList.contains('locked')) return; // can't switch while transformed
      if (slots[i]) selected = i;
      else openBook(i);
    });
    bar.appendChild(el);
    quick.push(el);
  }
  const bookBtn = document.createElement('div');
  bookBtn.className = 'slot book-btn';
  bookBtn.setAttribute('aria-label', 'Spellbook');
  bookBtn.innerHTML = BOOK_ICON;
  bookBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (!bar.classList.contains('locked')) openBook(selected);
  });
  bar.appendChild(bookBtn);

  // Spellbook overlay
  const book = document.getElementById('book');
  book.innerHTML = `
    <div class="panel" role="dialog" aria-label="Spellbook">
      <header><h2>Spellbook</h2><button class="close" aria-label="Close">✕</button></header>
      <div class="loadout"></div>
      <p class="hint">Tap a slot, then a spell to put it there.</p>
      <div class="grid"></div>
      <p class="build">Build ${BUILD}</p>
    </div>`;
  const loadout = book.querySelector('.loadout');
  const bookSlots = [];
  for (let i = 0; i < SPELL_SLOTS; i++) {
    const el = slotEl(i);
    el.addEventListener('click', () => { if (fresh()) return; target = i; renderBook(); });
    loadout.appendChild(el);
    bookSlots.push(el);
  }
  const grid = book.querySelector('.grid');
  const cards = SPELLS.map((s) => {
    const el = document.createElement('button');
    el.className = s.testOnly ? 'card test-only' : 'card';
    el.style.setProperty('--spell', s.color);
    el.innerHTML = `<span class="icon">${s.icon}</span><span class="text"><b>${s.name}</b><small>${s.description}</small><small class="needs"></small></span><span class="badge"></span>`;
    el.addEventListener('click', () => { if (!fresh() && isUnlocked(s)) equip(s.id); });
    grid.appendChild(el);
    return el;
  });
  book.querySelector('.close').addEventListener('click', () => { if (!fresh()) closeBook(); });
  book.addEventListener('click', (e) => { if (e.target === book && !fresh()) closeBook(); }); // tap outside the panel

  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && bookOpen) closeBook();
    else if (e.code === 'KeyB' && !e.repeat) {
      if (bookOpen) closeBook();
      else if (!bar.classList.contains('locked')) openBook(selected);
    }
  });

  ui = {
    bar, quick, book, bookSlots, cards, bookBtn,
    cast: document.querySelector('#pad .btn.cast'),
    sword: document.querySelector('#pad .btn.sword'),
    toast: document.getElementById('toast'),
    state: '',
  };
  swordIcon = ui.sword.innerHTML;
  render();
}

function slotEl(i) {
  const el = document.createElement('div');
  el.className = 'slot';
  el.dataset.slot = i;
  return el;
}

function fillSlot(el, i) {
  const s = SPELL_BY_ID[slots[i]];
  el.classList.toggle('empty', !s);
  el.style.setProperty('--spell', s ? s.color : '200, 200, 220');
  el.setAttribute('aria-label', s ? s.name : 'Empty slot');
  el.innerHTML = (s ? s.icon : PLUS_ICON) + `<span class="num">${i + 1}</span>`;
}

// Put a spell in the target slot. If it was already in another slot, the two swap.
function equip(id) {
  const from = slots.indexOf(id);
  if (from >= 0) slots[from] = slots[target];
  slots[target] = id;
  selected = target;
  // Move on to the next empty slot, if any, so filling several is quick.
  const empty = slots.indexOf(null);
  if (empty >= 0) target = empty;
  saveSlots();
  render();
  renderBook();
}

const fresh = () => performance.now() - openedAt < 400;

function openBook(slot) {
  ui.bookBtn.classList.remove('attention');
  openedAt = performance.now();
  target = slot;
  bookOpen = true;
  ui.book.classList.add('open');
  renderBook();
}

function closeBook() {
  newSpells.clear();
  bookOpen = false;
  ui.book.classList.remove('open');
  if (!slots[selected]) selected = Math.max(0, slots.findIndex(Boolean));
  render();
}

function renderBook() {
  ui.bookSlots.forEach((el, i) => { fillSlot(el, i); el.classList.toggle('selected', i === target); });
  ui.cards.forEach((el, n) => {
    const s = SPELLS[n], at = slots.indexOf(s.id), locked = !isUnlocked(s);
    el.classList.toggle('equipped', at >= 0);
    el.classList.toggle('locked', locked);
    el.classList.toggle('new', newSpells.has(s.id));
    el.querySelector('.badge').textContent = locked ? '' : at >= 0 ? `Slot ${at + 1}` : newSpells.has(s.id) ? 'New!' : '';
    el.querySelector('.needs').textContent = locked ? `🔒 Needs: ${unlockText(s)}` : '';
  });
}

let toastTimer = 0;
export function toast(msg, ms = 1400) {
  ui.toast.textContent = msg;
  ui.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.toast.classList.remove('show'), ms);
}

export function resetSpells() { cooldown = 0; for (const id in recharge) delete recharge[id]; }

// Turn back into a human (the Cast button while transformed, or a form's turn-back slot).
function turnBack(p) {
  if (!roomForForm(p, 'human')) { toast('No room to turn back here'); cooldown = 0.3; return; }
  setForm(p, 'human');
  burst(p.x, p.y - p.h / 2, '#ffe0b0', 16);
  cooldown = 0.3;
}

// Cast a spell, unless it's still recharging or can't be cast right now (a short message says why).
function castSpell(p, s) {
  const fail = !s ? 'Empty slot: open the spellbook' : !isUnlocked(s) ? 'Not learned yet'
    : recharge[s.id] ? `${s.name} is recharging (${Math.ceil(recharge[s.id])}s)` : s.cast(p);
  if (fail) { toast(fail); burst(p.x, p.y - p.h / 2, '#888', 6); cooldown = 0.15; }
  else recharge[s.id] = s.cooldown;
}

// Spells were just learned (at the town obelisk): say so, and make the spellbook button glow
// until it's opened. The new spells are marked "New" in the book.
const newSpells = new Set();
export function notifyLearned(spells) {
  spells.forEach((s) => newSpells.add(s.id));
  ui.bookBtn.classList.add('attention');
  toast(`New spell${spells.length > 1 ? 's' : ''}: ${spells.map((s) => s.name).join(', ')}. Check the spellbook!`, 3200);
}

function cycle() {
  for (let k = 1; k <= SPELL_SLOTS; k++) {
    const i = (selected + k) % SPELL_SLOTS;
    if (slots[i]) { selected = i; return; }
  }
}

export function updateSpells(p, dt) {
  cooldown -= dt;
  for (const id in recharge) if ((recharge[id] -= dt) <= 0) delete recharge[id];
  const form = formOf(p);
  const transformed = p.form !== 'human';
  // A form with its own spells gets its own slots: its spells first, then turning back.
  if (form.spells) {
    if (formOfSlots !== p.form) { formSlots = [...form.spells, 'return']; formSel = 0; formOfSlots = p.form; }
  } else formSlots = formOfSlots = null;

  // Choosing a slot (only a form's own slots while transformed).
  if (formSlots) {
    for (let i = 0; i < formSlots.length; i++) if (input.pressed('spell' + (i + 1))) formSel = i;
    if (input.pressed('nextSpell')) formSel = (formSel + 1) % formSlots.length;
  } else if (!transformed) {
    for (let i = 0; i < SPELL_SLOTS; i++) if (input.pressed('spell' + (i + 1)) && slots[i]) selected = i;
    if (input.pressed('nextSpell')) cycle();
  }

  if (input.pressed('cast') && cooldown <= 0) {
    if (formSlots) {
      const id = formSlots[formSel];
      if (id === 'return') turnBack(p);
      else castSpell(p, SPELL_BY_ID[id]);
    } else if (transformed) turnBack(p);
    // Each spell recharges on its own, so healing with Mend doesn't block a High jump.
    else castSpell(p, SPELL_BY_ID[slots[selected]]);
  }

  render(transformed, !!form.canSword || !!form.canCharge, form.canCharge ? 'charge' : form.attackIcon ? p.form : '');
  // Dim the Cast button while the chosen spell recharges.
  const s = SPELL_BY_ID[formSlots ? formSlots[formSel] : transformed ? null : slots[selected]];
  ui.cast.classList.toggle('recharging', !!s && !!recharge[s.id]);
}

// Update the on-screen controls, touching the DOM only when something changed.
// attack: '' for the sword, 'charge' for the phoenix's charge, or the id of a form with its own
// sword-button attack (`attackIcon` and `attackName`, like the sky dragon's bite).
function render(transformed = false, canSword = !transformed, attack = '') {
  const state = `${selected}|${transformed}|${canSword}|${attack}|${slots.join()}|${formSlots?.join()}|${formSel}`;
  if (state === ui.state) return;
  ui.state = state;
  ui.bar.classList.toggle('form-mode', !!formSlots);
  ui.quick.forEach((el, i) => {
    if (formSlots) {
      el.classList.toggle('form-hidden', i >= formSlots.length);
      if (i < formSlots.length) fillFormSlot(el, i);
      el.classList.toggle('selected', i === formSel);
    } else {
      el.classList.remove('form-hidden');
      fillSlot(el, i);
      el.classList.toggle('selected', i === selected);
    }
  });
  ui.bar.classList.toggle('locked', transformed);
  if (formSlots && formSlots[formSel] !== 'return') {
    const s = SPELL_BY_ID[formSlots[formSel]];
    ui.cast.style.setProperty('--spell', s.color);
    ui.cast.innerHTML = s.icon;
    ui.cast.setAttribute('aria-label', 'Cast ' + s.name);
  } else {
    const s = SPELL_BY_ID[slots[selected]];
    ui.cast.style.setProperty('--spell', transformed ? RETURN_COLOR : s ? s.color : '200, 200, 220');
    ui.cast.innerHTML = transformed ? RETURN_ICON : s ? s.icon : PLUS_ICON;
    ui.cast.setAttribute('aria-label', transformed ? 'Turn back into a human' : s ? 'Cast ' + s.name : 'Empty slot');
  }
  ui.sword.classList.toggle('disabled', !canSword);
  const own = attack && attack !== 'charge' ? FORMS[attack] : null;
  ui.sword.innerHTML = own ? own.attackIcon : attack ? CHARGE_ICON : swordIcon;
  ui.sword.setAttribute('aria-label', own ? own.attackName : attack ? 'Charge' : 'Sword');
}

// A form's own slot: one of its spells, or turning back into a human.
function fillFormSlot(el, i) {
  const id = formSlots[i], s = SPELL_BY_ID[id];
  el.classList.remove('empty');
  el.style.setProperty('--spell', s ? s.color : RETURN_COLOR);
  el.setAttribute('aria-label', s ? s.name : 'Turn back into a human');
  el.innerHTML = (s ? s.icon : RETURN_ICON) + `<span class="num">${i + 1}</span>`;
}
