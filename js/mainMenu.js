// The main menu, shown when the game starts. The world is drawn behind it but stands
// still until a button is picked:
//   Continue    the playthrough you played last (greyed out when there are none).
//   New game    starts in the first empty slot; when they're all full, you pick a save to replace.
//   Load game   every save: play one, get a backup code for it or delete it. Also loads a backup code.
//   Test mode   the same game, starting with ENERGY.testModeStart energy so you can try
//               building without collecting it first. A "TEST" tag shows next to the HUD, and
//               test-only spells (God mode) are in the spellbook from the start. It isn't saved.
// While it's open, <body> has the class main-menu, which hides the HUD and the touch controls.
import { ENERGY } from './config.js';
import { progress } from './progress.js';
import { notifyLearned } from './spellUI.js';
import { SPELLS } from './spells/index.js';
import { SLOTS, readSlot, writeSlot, deleteSlot, canStore, toCode, fromCode } from './saves.js';

let open = true;
let el = null, onPlay = null;
let page = 'home', slot = 0; // 'home', 'load', 'replace', or about one slot: 'overwrite', 'backup', 'restore', 'delete'
export const isMainMenuOpen = () => open;

export const playTimeText = (seconds) => {
  const min = Math.floor((Number(seconds) || 0) / 60);
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`;
};
const dateText = (t) => (Number.isFinite(t) ? new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
const allSlots = () => Array.from({ length: SLOTS }, (_, i) => ({ slot: i + 1, ...readSlot(i + 1) }));
const freeSlot = () => allSlots().find((s) => s.state === 'empty')?.slot;
const number = (n) => Math.floor(Number(n) || 0).toLocaleString('en');

// play(slot, save): starts the game in a slot, from a save or (null) a new one.
export function initMainMenu(play) {
  onPlay = play;
  el = document.getElementById('menu');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (open && b && !b.disabled) act(b.dataset.act, Number(b.dataset.slot));
  });
  el.classList.add('open');
  show('home');
}

function act(what, n) {
  // Slots are read again here: another tab may have changed them since the menu was drawn.
  if (what === 'play') {
    const { state, save } = readSlot(n);
    if (state === 'ok') start(n, save);
    else show('load');
  } else if (what === 'new') {
    const free = freeSlot();
    if (free) start(free, null);
    else show('replace');
  } else if (what === 'really-replace') {
    if (deleteSlot(slot)) start(slot, null);
    else show('replace', 0, 'The browser wouldn\'t replace it.');
  } else if (what === 'test') {
    close();
    progress.energy += ENERGY.testModeStart; // not counted in `earned`: it wasn't collected
    progress.testMode = true;
    document.body.classList.add('test-mode');
    notifyLearned(SPELLS.filter((s) => s.testOnly)); // God mode: flagged New in the spellbook
  } else if (what === 'copy') copy();
  else if (what === 'use-code') useCode();
  else if (what === 'really-delete') show('load', 0, deleteSlot(slot) ? '' : 'The browser wouldn\'t delete it.');
  else show(what, n);
}

function start(n, save) {
  close();
  onPlay(n, save);
}

function close() {
  open = false;
  document.body.classList.remove('main-menu');
  el.classList.remove('open');
}

const PAGES = { home, load, replace, overwrite, backup, restore, delete: remove };
function show(which, n = 0, message = '') {
  page = which; slot = n;
  el.innerHTML = `<div class="panel ${which}" role="dialog" aria-label="Main menu">${PAGES[which]()}<p class="hint message" role="status">${message}</p></div>`;
  el.querySelector('.play')?.focus({ preventScroll: true });
  if (which === 'backup') fillCode();
}

function home() {
  const last = allSlots().filter((s) => s.state === 'ok').sort((a, b) => (b.save.savedAt || 0) - (a.save.savedAt || 0))[0];
  return `<h1>Metroidvania</h1>
    ${last ? `<button class="play" data-act="play" data-slot="${last.slot}">Continue<small>Slot ${last.slot} · ${playTimeText(last.save.progress.playTime)}</small></button>` : '<button disabled>Continue</button>'}
    <button class="${last ? '' : 'play'}" data-act="new">New game</button>
    <button data-act="load">Load game</button>
    <button data-act="test">Test mode<small>${number(ENERGY.testModeStart)} energy, not saved</small></button>
    ${canStore() ? '' : '<p class="hint">This browser won\'t let the game save (a private window?), so progress will be lost.</p>'}`;
}

const back = (to, label = 'Back') => `<button data-act="${to}">${label}</button>`;

// The saves there are, each with the buttons that buttons(state, btn) gives it.
function saveList(buttons) {
  return allSlots().filter((s) => s.state !== 'empty').map(({ slot: n, state, save }) => {
    const btn = (what, label, cls = '') => `<button class="${cls}" data-act="${what}" data-slot="${n}" aria-label="${label}, slot ${n}">${label}</button>`;
    const about = state === 'ok'
      ? `<small>${playTimeText(save.progress.playTime)} · ${number(save.progress.energy)} energy · temple level ${number(save.progress.shrine)}</small><small>${dateText(save.savedAt)}</small>`
      : `<small>${state === 'newer' ? 'Saved by a newer version of the game: reload this page in a few minutes to play it.' : 'This save is damaged and can\'t be loaded.'}</small>`;
    return `<div class="save"><span class="text"><b>Slot ${n}</b>${about}</span><span class="acts">${buttons(state, btn)}</span></div>`;
  }).join('');
}

function load() {
  const cards = saveList((state, btn) => (state === 'ok' ? btn('play', 'Load', 'main') + btn('backup', 'Backup') : '') + btn('delete', 'Delete'));
  const free = freeSlot();
  return `<h1>Load game</h1>${cards ? `<div class="saves">${cards}</div>` : '<p>No saved games yet.</p>'}
    <button data-act="restore" data-slot="${free}" ${free ? '' : 'disabled'}>Use a backup code${free ? '' : '<small>Delete a save first to make room</small>'}</button>${back('home')}`;
}

function replace() {
  return `<h1>New game</h1><p>All ${SLOTS} slots are full. Pick a save to replace.</p>
    <div class="saves">${saveList((state, btn) => btn('overwrite', 'Replace'))}</div>${back('home')}`;
}

function overwrite() {
  return `<h1>Replace slot ${slot}?</h1><p>${lost()}</p>
    ${back('replace', 'Keep it')}<button class="danger" data-act="really-replace">Replace and start</button>`;
}

function lost() {
  const { save } = readSlot(slot);
  return `${save ? `${playTimeText(save.progress.playTime)} of play will be gone.` : 'This save will be gone.'} This can't be undone.`;
}

function remove() {
  return `<h1>Delete slot ${slot}?</h1><p>${lost()}</p>
    ${back('load', 'Keep it')}<button class="danger" data-act="really-delete">Delete</button>`;
}

function backup() {
  return `<h1>Backup of slot ${slot}</h1>
    <p>Keep this code somewhere safe, like your notes. To load it, on this device or another, pick Load game, then "Use a backup code".</p>
    <textarea readonly rows="3" aria-label="Backup code">...</textarea>
    <button class="play" data-act="copy" disabled>Copy the code</button>${back('load')}`;
}

async function fillCode() {
  const at = slot, box = el.querySelector('textarea'), { save } = readSlot(slot);
  if (!save) { show('load'); return; }
  const code = await toCode(save);
  if (page !== 'backup' || slot !== at) return; // gone elsewhere meanwhile
  box.value = code;
  el.querySelector('[data-act=copy]').disabled = false;
}

async function copy() {
  const box = el.querySelector('textarea'), message = el.querySelector('.message');
  try {
    await navigator.clipboard.writeText(box.value);
    message.textContent = 'Copied';
  } catch { // not allowed here: select it, so it can be copied by hand
    box.focus(); box.select();
    message.textContent = 'Couldn\'t copy by itself: the code is selected, so copy it from there';
  }
}

function restore() {
  return `<h1>Use a backup code</h1><p>Paste the code here. It goes into slot ${slot}.</p>
    <textarea rows="3" aria-label="Backup code" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
    <button class="play" data-act="use-code">Load it</button>${back('load')}`;
}

async function useCode() {
  const at = slot, message = el.querySelector('.message');
  const { state, save } = await fromCode(el.querySelector('textarea').value);
  if (page !== 'restore' || slot !== at) return;
  if (state === 'ok' && readSlot(at).state !== 'empty') show('load', 0, `Slot ${at} isn't empty any more.`);
  else if (state === 'ok') show('load', 0, writeSlot(at, save) ? `Loaded into slot ${at}` : 'The browser wouldn\'t save it.');
  else message.textContent = state === 'newer' ? 'This code is from a newer version of the game. Reload the page and try again.' : 'That code doesn\'t work. Check that you copied all of it.';
}
