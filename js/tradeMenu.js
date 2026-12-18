// A trader's stall: sell what's in your bag for energy. Opened by pushing up beside a trader
// (see traders.js); the game pauses while it's open. Each trader lists everything they buy,
// with how many you have and what they pay for one (TRADE in config.js).
import { progress, addEnergy } from './progress.js';
import { ITEMS } from './inventory.js';
import { toast } from './spellUI.js';

const ENERGY = '<i class="orb"></i>';
let el = null, open = false, openedAt = 0, trader = null;

export const isTradeOpen = () => open;

export function openTradeMenu(t) {
  if (!el) init();
  trader = t;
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
  el = document.getElementById('trade');
  el.addEventListener('click', (e) => {
    if (fresh()) return;
    if (e.target === el) { close(); return; } // tap outside the panel
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    if (b.dataset.act === 'close') { close(); return; }
    sell(b.dataset.item, b.dataset.act === 'all' ? Infinity : 1);
  });
  addEventListener('keydown', (e) => { if (open && e.code === 'Escape') close(); });
}

function sell(id, n) {
  const have = progress.inventory[id] ?? 0, price = trader.prices[id];
  n = Math.min(n, have);
  if (!n || !price) return;
  progress.inventory[id] = have - n;
  addEnergy(n * price);
  toast(`Sold ${n} ${n === 1 ? ITEMS[id].name.toLowerCase() : ITEMS[id].plural.toLowerCase()} · +${n * price} energy`, 1800);
  render();
}

// The item icons may hold gradients with ids; the bag has the same icons (hidden while this is
// open), so give these copies their own ids or the browser paints them from the hidden ones.
const ownIds = (svg) => svg.replace(/id="([^"]+)"/g, 'id="$1Trade"').replace(/url\(#([^)]+)\)/g, 'url(#$1Trade)');

function render() {
  // What they pay most for comes first.
  const rows = Object.entries(trader.prices).sort((a, b) => b[1] - a[1]).map(([id, price]) => {
    const it = ITEMS[id], have = progress.inventory[id] ?? 0;
    return `<div class="card" style="--item:${it.color}">
      <span class="icon">${ownIds(it.icon)}</span>
      <span class="text"><b>${it.plural}</b><small>${ENERGY}${price} each · you have ${have}</small></span>
      <span class="sell">
        <button data-act="one" data-item="${id}" ${have ? '' : 'disabled'}>Sell 1</button>
        <button data-act="all" data-item="${id}" ${have > 1 ? '' : 'disabled'}>All${have > 1 ? ` <span class="cost">${ENERGY}${have * price}</span>` : ''}</button>
      </span></div>`;
  }).join('');
  const any = Object.keys(trader.prices).some((id) => progress.inventory[id] > 0);
  el.innerHTML = `<div class="panel" role="dialog" aria-label="${trader.name}" style="--trader:${trader.color}">
    <header><h2>${trader.name}</h2><span class="have">${ENERGY}${progress.energy}</span>
    <button class="close" data-act="close" aria-label="Close">✕</button></header>
    <div class="grid">${rows}</div>
    ${any ? '' : '<p class="empty">You have nothing they want yet. Come back with something in your bag.</p>'}</div>`;
}
