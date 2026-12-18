// A trader's window, opened by pushing up beside a trader (see traders.js); the game pauses while
// it's open. It starts with their greeting and two choices:
//   Talk   hear what they have to say (their `talk` lines),
//   Trade  sell what's in your bag for energy: everything they buy, with how many you have and
//          what they pay for one (TRADE in config.js).
import { progress, addEnergy } from './progress.js';
import { ITEMS } from './inventory.js';
import { toast } from './spellUI.js';

const ENERGY = '<i class="orb"></i>';
let el = null, open = false, openedAt = 0, trader = null;
let page = 'hello'; // 'hello', 'talk' or 'trade'

export const isTradeOpen = () => open;

export function openTradeMenu(t) {
  if (!el) init();
  trader = t;
  page = 'hello';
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
    if (b.dataset.act === 'page') { page = b.dataset.page; render(); return; }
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

const say = (lines) => `<div class="say">${lines.map((l) => `<p>${l}</p>`).join('')}</div>`;
const choice = (to, label) => `<button class="choice" data-act="page" data-page="${to}">${label}</button>`;

function render() {
  const head = `<header><h2>${trader.name}</h2><span class="have">${ENERGY}${progress.energy}</span>
    <button class="close" data-act="close" aria-label="Close">✕</button></header>`;
  let body;
  if (page === 'trade') body = tradePage() + `<div class="choices">${choice('hello', 'Back')}</div>`;
  else if (page === 'talk') body = say(trader.talk) + `<div class="choices">${choice('trade', 'Trade')}${choice('hello', 'Back')}</div>`;
  else body = say([trader.greeting]) + `<div class="choices">${choice('talk', 'Talk')}${choice('trade', 'Trade')}</div>`;
  el.innerHTML = `<div class="panel" role="dialog" aria-label="${trader.name}" style="--trader:${trader.color}">${head}${body}</div>`;
}

function tradePage() {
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
  return `<div class="grid">${rows}</div>
    ${any ? '' : '<p class="empty">You have nothing they want yet. Come back with something in your bag.</p>'}`;
}
