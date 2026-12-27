// The alchemist laboratory's window, opened by pushing up beside the laboratory once the constructor
// has built it (see infra.js); the game pauses while it's open. It lists every recipe (alchemy.js):
// the ones you have and the laboratory is up to, each with what it needs, how many of each you have, and
// Make 1 / Make all; then the rest, dimmed, with where the recipe is sold and the level it needs.
// What you make goes into your bag, to sell at the traders.
import { progress } from './progress.js';
import { TRADE } from './config.js';
import { ITEMS } from './inventory.js';
import { RECIPES, SHOPS, labLevel, hasRecipe, knows, canMake, make } from './alchemy.js';
import { INFRA_KINDS, infraMax } from './infra.js';
import { toast } from './spellUI.js';

const ENERGY = '<i class="orb"></i>';
let el = null, open = false, openedAt = 0;

export const isLabOpen = () => open;

export function openLabMenu() {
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
  el = document.getElementById('lab');
  el.addEventListener('click', (e) => {
    if (fresh()) return;
    if (e.target === el) { close(); return; } // tap outside the panel
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    if (b.dataset.act === 'close') { close(); return; }
    const r = RECIPES.find((r) => r.id === b.dataset.item);
    const n = make(r, b.dataset.act === 'all' ? Infinity : 1);
    if (n) toast(`Made ${n} ${n === 1 ? ITEMS[r.id].name.toLowerCase() : ITEMS[r.id].plural.toLowerCase()} · ${progress.inventory[r.id]} in your bag`, 1800);
    // Keep the list where it was scrolled to.
    const scroll = el.querySelector('.grid')?.scrollTop ?? 0;
    render();
    el.querySelector('.grid').scrollTop = scroll;
  });
  addEventListener('keydown', (e) => { if (open && e.code === 'Escape') close(); });
}

// Item icons may hold gradients with ids; give these copies their own (see tradeMenu.js).
const ownIds = (svg) => svg.replace(/id="([^"]+)"/g, 'id="$1Lab"').replace(/url\(#([^)]+)\)/g, 'url(#$1Lab)');
const bestPrice = (id) => Math.max(0, ...Object.values(TRADE.prices).map((p) => p[id] ?? 0));

function card(r) {
  const it = ITEMS[r.id], known = knows(r), n = canMake(r);
  const needs = Object.entries(r.needs).map(([k, need]) => {
    const have = progress.inventory[k] ?? 0;
    return `<span class="need ${have >= need ? 'ok' : 'short'}" title="${ITEMS[k].name}">${ownIds(ITEMS[k].icon)}<span>${ITEMS[k].name} <b>${Math.min(have, 99)}/${need}</b></span></span>`;
  }).join('');
  const price = bestPrice(r.id);
  const buttons = known ? `<span class="sell">
      <button data-act="one" data-item="${r.id}" ${n ? '' : 'disabled'}>Make 1</button>
      <button data-act="all" data-item="${r.id}" ${n > 1 ? '' : 'disabled'}>All${n > 1 ? ` (${n})` : ''}</button></span>`
    : `<span class="locked-at">${[hasRecipe(r) ? '' : `Recipe sold in ${SHOPS[r.shop]}`, labLevel() >= r.level ? '' : `Needs laboratory level ${r.level}`].filter(Boolean).join('<br>')}</span>`;
  return `<div class="card recipe ${known ? '' : 'locked'}" style="--item:${it.color}">
    <span class="icon">${ownIds(it.icon)}</span>
    <span class="text"><b>${it.name}</b><small>${price ? `Worth around ${ENERGY}${price} to the right trader` : ''}${(progress.inventory[r.id] ?? 0) ? ` · you have ${progress.inventory[r.id]}` : ''}</small></span>
    ${buttons}
    <span class="needs">${needs}</span></div>`;
}

function render() {
  const L = labLevel(), lab = INFRA_KINDS.lab;
  const head = `<header><h2>${lab.name}</h2><span class="have">Level ${L} of ${infraMax('lab')}</span>
    <button class="close" data-act="close" aria-label="Close">✕</button></header>`;
  const known = RECIPES.filter(knows), later = RECIPES.filter((r) => !knows(r)).sort((a, b) => hasRecipe(b) - hasRecipe(a));
  const hint = later.length ? `<p class="empty">The alchemists in the cities sell recipes: look for a flask of light. ${L < infraMax('lab') ? 'The constructor can upgrade the laboratory for the strongest ones, made with pearls and drake eggs.' : ''}</p>` : '';
  el.innerHTML = `<div class="panel" role="dialog" aria-label="${lab.name}" style="--trader:${lab.color}">${head}
    <div class="grid">${known.map(card).join('')}${later.map(card).join('')}${hint}</div></div>`;
}
