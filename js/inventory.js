// The bag: everything you've picked up that isn't energy (pearls from the giant clams, drake eggs
// from the nests). Its button sits on the spell bar next to the spellbook; tap it (or press I) to see
// what you carry. The game pauses while it's open. Counts live in progress.inventory.
import { progress } from './progress.js';

const PEARL_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="pearlG" cx=".38" cy=".35" r=".7">
  <stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ece4f4"/><stop offset="1" stop-color="#a99cc6"/></radialGradient></defs>
  <circle cx="12" cy="12" r="8" fill="url(#pearlG)"/></svg>`;
const EGG_ICON = `<svg viewBox="0 0 24 24"><path d="M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z" fill="#c8d8e8"/>
  <path d="M8 9c1-3 2-4 3-4" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/>
  <circle cx="10" cy="13" r="1.1" fill="#6a86a8"/><circle cx="14.5" cy="10.5" r=".9" fill="#6a86a8"/>
  <circle cx="13.5" cy="16" r="1.2" fill="#6a86a8"/><circle cx="9" cy="17.5" r=".8" fill="#6a86a8"/></svg>`;
const BAG_ICON = '<svg viewBox="0 0 24 24"><path d="M9 4h6l-1.5 3h-3zM8.5 8h7C19 10 21 14 20 17.5 19.3 20 16.5 21 12 21s-7.3-1-8-3.5C3 14 5 10 8.5 8z"/></svg>';

// Every kind of thing the bag can hold, in the order they're shown.
export const ITEMS = {
  pearl: { name: 'Pearl', plural: 'Pearls', icon: PEARL_ICON, color: '230, 220, 245',
    description: 'From the giant clams in the sharks\' waters. Take one while the clam is open.' },
  drakeEgg: { name: 'Drake egg', plural: 'Drake eggs', icon: EGG_ICON, color: '200, 216, 232',
    description: 'Taken from a drake nest in the ruins of the old sky city.' },
};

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
      <header><h2>Bag</h2><button class="close" aria-label="Close">✕</button></header>
      <div class="grid"></div>
      <p class="empty">Nothing here yet. Pearls hide in the giant clams under the sea, and drakes keep eggs in their nests.</p>
    </div>`;
  const grid = bag.querySelector('.grid');
  const cards = Object.entries(ITEMS).map(([id, it]) => {
    const el = document.createElement('div');
    el.className = 'card';
    el.style.setProperty('--item', it.color);
    el.innerHTML = `<span class="icon">${it.icon}</span><span class="text"><b>${it.plural}</b><small>${it.description}</small></span><span class="count"></span>`;
    grid.appendChild(el);
    return { id, el };
  });
  const fresh = () => performance.now() - openedAt < 400; // ignore the tap that opened it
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
  let any = false;
  for (const { id, el } of ui.cards) {
    const n = progress.inventory[id] ?? 0;
    el.hidden = n === 0;
    el.querySelector('.count').textContent = `×${n}`;
    any ||= n > 0;
  }
  ui.empty.hidden = any;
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
