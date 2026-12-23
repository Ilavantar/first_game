// The main menu, shown when the game starts. The world is drawn behind it but stands
// still until a button is picked:
//   Continue    the playthrough you played last (Play, a new game in the first empty slot, when there are none).
//   Save slots  every slot: go on with a playthrough, start a new one in an empty slot, get a backup code
//               for one, load one from a code, or delete one.
//   Test mode   the same game, starting with ENERGY.testModeStart energy so you can try
//               building without collecting it first. A "TEST" tag shows next to the HUD, and
//               test-only spells (God mode) are in the spellbook from the start. It isn't saved.
import { ENERGY } from './config.js';
import { progress } from './progress.js';
import { notifyLearned } from './spellUI.js';
import { SPELLS } from './spells/index.js';
import { SLOTS, readSlot, writeSlot, deleteSlot, canStore, toCode, fromCode } from './saves.js';

let open = true;
let el = null, onPlay = null;
let page = 'home', slot = 0; // 'home', 'slots', or about one slot: 'backup', 'restore', 'delete'
export const isMainMenuOpen = () => open;

export const playTimeText = (seconds) => {
  const min = Math.floor((Number(seconds) || 0) / 60);
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`;
};
const dateText = (t) => (Number.isFinite(t) ? new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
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
  if (what === 'play') {
    const { state, save } = readSlot(n); // read again: another tab may have changed it since the menu was drawn
    if (state !== 'ok' && state !== 'empty') { show('slots'); return; }
    close();
    onPlay(n, save ?? null);
  } else if (what === 'test') {
    close();
    progress.energy += ENERGY.testModeStart; // not counted in `earned`: it wasn't collected
    progress.testMode = true;
    document.body.classList.add('test-mode');
    notifyLearned(SPELLS.filter((s) => s.testOnly)); // God mode: flagged New in the spellbook
  } else if (what === 'copy') copy();
  else if (what === 'use-code') useCode();
  else if (what === 'really-delete') show('slots', 0, deleteSlot(slot) ? '' : 'The browser wouldn\'t delete it.');
  else show(what, n);
}

function close() {
  open = false;
  el.classList.remove('open');
}

const PAGES = { home, slots: slotList, backup, restore, delete: remove };
function show(which, n = 0, message = '') {
  page = which; slot = n;
  el.innerHTML = `<div class="panel ${which}" role="dialog" aria-label="Main menu">${PAGES[which]()}<p class="hint message" role="status">${message}</p></div>`;
  el.querySelector('.play')?.focus({ preventScroll: true });
  if (which === 'backup') fillCode();
}

function home() {
  const saves = Array.from({ length: SLOTS }, (_, i) => ({ slot: i + 1, ...readSlot(i + 1) }));
  const last = saves.filter((s) => s.state === 'ok').sort((a, b) => (b.save.savedAt || 0) - (a.save.savedAt || 0))[0];
  const free = saves.find((s) => s.state === 'empty');
  const first = last ? `<button class="play" data-act="play" data-slot="${last.slot}">Continue<small>Slot ${last.slot} · ${playTimeText(last.save.progress.playTime)}</small></button>`
    : free ? `<button class="play" data-act="play" data-slot="${free.slot}">Play</button>` : '';
  return `<h1>Metroidvania</h1>${first}
    <button data-act="slots">Save slots</button>
    <button data-act="test">Test mode</button>
    <p class="hint">${canStore() ? '' : 'This browser won\'t let the game save (a private window?), so progress will be lost. '}Test mode starts with ${number(ENERGY.testModeStart)} energy and isn't saved</p>`;
}

const back = (to, label = 'Back') => `<button data-act="${to}">${label}</button>`;

function slotList() {
  const cards = Array.from({ length: SLOTS }, (_, i) => {
    const n = i + 1, { state, save } = readSlot(n);
    const btn = (what, label, cls = '') => `<button class="${cls}" data-act="${what}" data-slot="${n}" aria-label="${label}, slot ${n}">${label}</button>`;
    if (state === 'empty') {
      return `<div class="save empty"><span class="text"><b>Slot ${n}</b><small>Empty</small></span>
        <span class="acts">${btn('play', 'New game', 'main')}${btn('restore', 'Use a code')}</span></div>`;
    }
    if (state !== 'ok') {
      return `<div class="save"><span class="text"><b>Slot ${n}</b><small>${state === 'newer' ? 'Saved by a newer version of the game: reload this page in a few minutes to play it.' : 'This save is damaged and can\'t be loaded.'}</small></span>
        <span class="acts">${btn('delete', 'Delete')}</span></div>`;
    }
    const p = save.progress;
    return `<div class="save"><span class="text"><b>Slot ${n}</b><small>${playTimeText(p.playTime)} · ${number(p.energy)} energy · temple level ${number(p.shrine)}</small><small>${dateText(save.savedAt)}</small></span>
      <span class="acts">${btn('play', 'Play', 'main')}${btn('backup', 'Backup')}${btn('delete', 'Delete')}</span></div>`;
  }).join('');
  return `<h1>Save slots</h1><div class="saves">${cards}</div>${back('home')}`;
}

function remove() {
  const { save } = readSlot(slot);
  return `<h1>Delete slot ${slot}?</h1><p>${save ? `${playTimeText(save.progress.playTime)} of play will be gone.` : 'This save will be gone.'} This can't be undone.</p>
    ${back('slots', 'Keep it')}<button class="danger" data-act="really-delete">Delete</button>`;
}

function backup() {
  return `<h1>Backup of slot ${slot}</h1>
    <p>Keep this code somewhere safe, like your notes. To load it, on this device or another, pick "Use a code" in an empty slot.</p>
    <textarea readonly rows="3" aria-label="Backup code">...</textarea>
    <button class="play" data-act="copy" disabled>Copy the code</button>${back('slots')}`;
}

async function fillCode() {
  const at = slot, box = el.querySelector('textarea'), { save } = readSlot(slot);
  if (!save) { show('slots'); return; }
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
  return `<h1>Load into slot ${slot}</h1><p>Paste a backup code here.</p>
    <textarea rows="3" aria-label="Backup code" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
    <button class="play" data-act="use-code">Load it</button>${back('slots')}`;
}

async function useCode() {
  const at = slot, message = el.querySelector('.message');
  const { state, save } = await fromCode(el.querySelector('textarea').value);
  if (page !== 'restore' || slot !== at) return;
  if (state === 'ok' && readSlot(at).state !== 'empty') show('slots', 0, `Slot ${at} isn't empty any more.`);
  else if (state === 'ok') show('slots', 0, writeSlot(at, save) ? `Loaded into slot ${at}` : 'The browser wouldn\'t save it.');
  else message.textContent = state === 'newer' ? 'This code is from a newer version of the game. Reload the page and try again.' : 'That code doesn\'t work. Check that you copied all of it.';
}
