// The storage chest's window, opened by pushing up beside the chest once the constructor has built it
// (see infra.js); the game pauses while it's open. Two tabs: what's in your bag, to store, and what's
// in the chest, to take out, each one at a time, a whole stack, or everything at once.
// What's in the chest stays there when you die (only the bag spills, see deathDrops.js), and there's
// no limit to how much fits. (There is one to what you can carry: trade goods too heavy for your bag stay in the chest.) Counts live in progress.chest.
import { progress } from './progress.js';
import { ITEMS, addItem, fits, loadText } from './inventory.js';
import { INFRA_KINDS } from './infra.js';
import { toast } from './spellUI.js';

let el = null, open = false, openedAt = 0;
let tab = 'bag'; // 'bag' (store things) or 'chest' (take them out)

export const isChestOpen = () => open;

const inBag = (id) => progress.inventory[id] ?? 0;
const inChest = (id) => progress.chest[id] ?? 0;
const total = (count) => Object.keys(ITEMS).reduce((sum, id) => sum + count(id), 0);

// Move up to n of an item from the bag to the chest, or back. Return how many moved.
export function store(id, n = Infinity) {
  n = Math.min(n, inBag(id));
  if (n <= 0) return 0;
  progress.inventory[id] -= n;
  progress.chest[id] = inChest(id) + n;
  return n;
}
export function takeOut(id, n = Infinity) {
  n = Math.min(n, inChest(id), fits(id)); // trade goods are heavy
  if (n <= 0) return 0;
  progress.chest[id] -= n;
  addItem(id, n);
  return n;
}

export function openChestMenu() {
  if (!el) init();
  tab = total(inBag) || !total(inChest) ? 'bag' : 'chest'; // with an empty bag, you've come to take something out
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
  el = document.getElementById('chest');
  el.addEventListener('click', (e) => {
    if (fresh()) return;
    if (e.target === el) { close(); return; } // tap outside the panel
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const { act, item } = b.dataset;
    if (act === 'close') { close(); return; }
    if (act === 'tab') { tab = b.dataset.tab; render(); return; }
    const move = tab === 'bag' ? store : takeOut;
    const n = act === 'everything' ? Object.keys(ITEMS).reduce((sum, id) => sum + move(id), 0) : move(item, act === 'one' ? 1 : Infinity);
    if (n) {
      const what = act === 'everything' ? (n === 1 ? 'thing' : 'things') : ITEMS[item][n === 1 ? 'name' : 'plural'].toLowerCase();
      toast(`${n} ${what} ${tab === 'bag' ? 'stored in the chest' : 'back in your bag'}${tab === 'chest' && act !== 'one' && Object.keys(ITEMS).some((id) => inChest(id) && !fits(id)) ? ' · the rest is too heavy' : ''}`, 1500);
    } else if (tab === 'chest') toast('Too heavy: your bag is full', 1800);
    // Keep the list where it was scrolled to.
    const scroll = el.querySelector('.grid').scrollTop;
    render();
    el.querySelector('.grid').scrollTop = scroll;
  });
  addEventListener('keydown', (e) => { if (open && e.code === 'Escape') close(); });
}

// Item icons may hold gradients with ids; give these copies their own (see tradeMenu.js).
const ownIds = (svg) => svg.replace(/id="([^"]+)"/g, 'id="$1Chest"').replace(/url\(#([^)]+)\)/g, 'url(#$1Chest)');

function render() {
  const storing = tab === 'bag', chest = INFRA_KINDS.chest;
  const here = storing ? inBag : inChest, there = storing ? inChest : inBag;
  const rows = Object.entries(ITEMS).filter(([id]) => here(id) > 0).map(([id, it]) => {
    const n = here(id), other = there(id);
    return `<div class="card" style="--item:${it.color}">
      <span class="icon">${ownIds(it.icon)}</span>
      <span class="text"><b>${it.plural} ×${n}</b>${other ? `<small>${other} ${storing ? 'in the chest' : 'in your bag'}</small>` : ''}</span>
      <span class="sell">
        <button data-act="one" data-item="${id}">${storing ? 'Store' : 'Take'} 1</button>
        <button data-act="all" data-item="${id}" ${n > 1 ? '' : 'disabled'}>All</button>
      </span></div>`;
  }).join('');
  const tabBtn = (id, label, n) => `<button class="tab ${tab === id ? 'selected' : ''}" data-act="tab" data-tab="${id}" aria-pressed="${tab === id}">${label} <b>${n}</b></button>`;
  const empty = storing ? 'Your bag is empty.' : 'The chest is empty. What you store here is safe, even when you die.';
  el.innerHTML = `<div class="panel" role="dialog" aria-label="${chest.name}" style="--trader:${chest.color}">
    <header><h2>${chest.name}</h2>${loadText()}<button class="close" data-act="close" aria-label="Close">✕</button></header>
    <div class="tabs">${tabBtn('bag', 'In your bag', total(inBag))}${tabBtn('chest', 'In the chest', total(inChest))}</div>
    <div class="grid">${rows || `<p class="empty">${empty}</p>`}</div>
    <div class="choices"><button class="choice" data-act="everything" ${rows ? '' : 'disabled'}>${storing ? 'Store everything' : 'Take everything'}</button></div></div>`;
}
