// A trader's window, opened by pushing up beside a trader (see traders.js); the game pauses while
// it's open. It starts with their greeting and two choices:
//   Talk   hear what they have to say (their `talk` lines),
//   Sell   sell what's in your bag for energy: only the things you have (and they buy), with how
//          many you have and what they pay for the next one (prices move: see market.js),
//   Buy    a city's merchant sells trade goods of their own (goods.js), and a magic bag.
// Opening a merchant's pages writes the prices there into your trade notes (shown here, and in the bag).
// A trader with `menu: 'recipes'` (the alchemists, see shopkeepers.js) sells recipes for the laboratory (alchemy.js) instead.
// A trader with `menu: 'obelisks'` (Test mode's obelisk keeper) has an Obelisks page instead of
// Sell: every obelisk with whether it's awake, a Wake button for each, and Wake all, and Fill my bag
// (a handful of everything you can gather, to try out the alchemist laboratory).
// A trader with `menu: 'build'` (the constructor) has a Build page instead: the town's buildings
// (infra.js), each with its level, what the next level brings, and a button to build or upgrade it.
// A trader with `menu: 'learn'` (the teachers, see teachers.js) has a Learn page: the spells they teach (lessons.js),
// each with the level it needs or a button to pay for the lesson. The spirit guide starts with an introduction (`intro`)
// the first time, one page after another. A teacher can teach languages too (languages.js).
// A trader with `menu: 'none'` only talks; one with `signs()` true speaks a language you don't: you only see signs (wolfFolk.js).
import { progress } from './progress.js';
import { SCHOOLS, wakeForTest, isLearned, isReady, needsText, lessonPrice, learnSpell, learnForTest } from './buildings.js';
import { SPELL_BY_ID } from './spells/index.js';
import { LESSONS } from './lessons.js';
import { ITEMS, addItem, fits, loadText, kgText } from './inventory.js';
import { MARKETS, GOODS } from './goods.js';
import * as market from './market.js';
import { toast, notifyLearned } from './spellUI.js';
import { INFRA_KINDS, infraLevel, infraMax, infraCost, buildInfra } from './infra.js';
import { languagesOf, learnLanguage, knows, signLines } from './languages.js';
import { RECIPES, recipesAt, recipesOf, hasRecipe, buyRecipe, labLevel } from './alchemy.js';

const ENERGY = '<i class="orb"></i>';
let el = null, open = false, openedAt = 0, trader = null;
let page = 'hello'; // 'intro', 'hello', 'talk', 'sell', 'buy', 'recipes', 'obelisks', 'build' or 'learn'
let shown = '';     // the page drawn last
let line = 0;       // how far the introduction has got

export const isTradeOpen = () => open;

export function openTradeMenu(t) {
  if (!el) init();
  trader = t;
  page = t.signs?.() ? 'signs' : t.meets?.() ? 'intro' : 'hello';
  line = 0;
  open = true;
  openedAt = performance.now();
  el.classList.add('open');
  render();
}

function close() {
  const note = trader.met?.();
  if (note) toast(note, 4500);
  open = false;
  el.classList.remove('open');
}

const fresh = () => performance.now() - openedAt < 400; // the push that opened it isn't a tap

function init() {
  el = document.getElementById('trade');
  el.addEventListener('click', (e) => {
    if (fresh()) return;
    if (e.target === el) { if (page !== 'intro') close(); return; } // tap outside the panel (a stray one doesn't end the introduction)
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    if (b.dataset.act === 'close') { close(); return; }
    if (b.dataset.act === 'page') { page = b.dataset.page; render(); return; }
    if (b.dataset.act === 'wake') { wake(b.dataset.item ? [b.dataset.item] : Object.keys(OBELISKS)); return; }
    if (b.dataset.act === 'build') { build(b.dataset.item); return; }
    if (b.dataset.act === 'next') { line++; render(); return; }
    if (b.dataset.act === 'learn') { learn(SPELL_BY_ID[b.dataset.item]); return; }
    if (b.dataset.act === 'speak') { speak(b.dataset.item); return; }
    if (b.dataset.act === 'learn-all') { learnAll(); return; }
    if (b.dataset.act === 'fill') { fillBag(); return; }
    if (b.dataset.act === 'buy') { buy(b.dataset.item, Number(b.dataset.n)); return; }
    if (b.dataset.act === 'bag') { buyBag(b.dataset.item); return; }
    if (b.dataset.act === 'recipe') { recipe(b.dataset.item); return; }
    if (b.dataset.act === 'recipes-all') { allRecipes(); return; }
    sell(b.dataset.item, b.dataset.act === 'all' ? Infinity : 1);
  });
  addEventListener('keydown', (e) => { if (open && e.code === 'Escape') close(); });
}

const named = (id, n) => `${n} ${(n === 1 ? ITEMS[id].name : ITEMS[id].plural).toLowerCase()}`;

function sell(id, n) {
  const sold = market.sell(trader.kind, id, n);
  if (!sold) return;
  toast(`Sold ${named(id, sold.n)} · +${sold.energy} energy`, 1800);
  render();
}

function buy(id, n) {
  const got = market.buy(id, n);
  toast(got ? `Bought ${named(id, got.n)} for ${got.energy} energy` : !market.stock(id) ? 'Sold out' : fits(id) ? 'Not enough energy' : 'Too heavy: your bag is full', 1800);
  render();
}

function buyBag(id) {
  const fail = market.buyBag(id), b = market.bagsAt(trader.kind).find((b) => b.id === id);
  toast(fail ?? `${b.name}: you can carry ${b.kg} kg more from now on`, fail ? 1800 : 3000);
  render();
}

function recipe(id) {
  const r = RECIPES.find((r) => r.id === id), fail = buyRecipe(r);
  toast(fail ?? `You can make ${ITEMS[id].plural.toLowerCase()} now, ${labLevel() >= r.level ? 'in your laboratory' : `once your laboratory is level ${r.level}`}`, fail ? 1800 : 3400);
  render();
}

// Test mode: every recipe, without travelling to its alchemist.
function allRecipes() {
  for (const r of RECIPES) if (r.shop) progress.recipes[r.id] = true;
  toast('You have every recipe now', 1800);
}

// The obelisks the keeper can wake, in the order you meet them.
const TOWN_ICON = '<svg viewBox="0 0 24 24"><path d="M12 1 15 6 14 20H10L9 6zM6 21h12v2H6z"/></svg>';
const OBELISKS = {
  town: { name: 'Town obelisk', where: 'In town: opens your soul palace, to build the temple and towers', color: '255, 215, 120', icon: TOWN_ICON },
  nature: { name: 'Forest obelisk', where: 'In the village: nature towers', ...schoolLook(SCHOOLS.nature) },
  water: { name: 'Sunken obelisk', where: 'Under the lake: water towers', ...schoolLook(SCHOOLS.water) },
  skies: { name: 'Sky obelisk', where: 'In the flying city: sky towers', ...schoolLook(SCHOOLS.skies) },
};
function schoolLook(S) { return { color: S.color, icon: S.icon }; }

function wake(ids) {
  const woken = ids.filter(wakeForTest);
  if (woken.length) toast(woken.length === 1 ? `The ${OBELISKS[woken[0]].name.toLowerCase()} wakes` : `${woken.length} obelisks wake`, 1800);
  render();
}

// Test mode: every spell you're ready for, without travelling to its teacher.
function learnAll() {
  const fresh = learnForTest();
  if (fresh.length) notifyLearned(fresh);
  else toast('Nothing new: raise the temple and towers in your soul palace first', 2200);
}

function learn(s) {
  const fail = learnSpell(s);
  if (fail) toast(fail, 1800);
  else notifyLearned([s]);
  render();
}

function speak(id) {
  const fail = learnLanguage(id);
  toast(fail ?? languagesOf(trader.kind).find((l) => l.id === id).learned, fail ? 1800 : 4500);
  render();
}

// What this teacher teaches, the easiest first.
function learnPage() {
  const rows = (LESSONS[trader.kind]?.spells ?? []).map((id) => {
    const s = SPELL_BY_ID[id], price = lessonPrice(s), known = isLearned(s), ready = isReady(s);
    return `<div class="card lesson ${known || ready ? '' : 'locked'}" style="--item:${s.color}">
      <span class="icon spell-icon">${s.icon}</span>
      <span class="text"><b>${s.name}</b><small>${s.description}</small></span>
      <span class="sell">${known || ready ? '' : `<small class="next">Needs ${needsText(s)}</small>`}${known ? '<button disabled>Learned</button>'
        : `<button data-act="learn" data-item="${id}" ${ready && progress.energy >= price ? '' : 'disabled'}>Learn <span class="cost">${ENERGY}${price}</span></button>`}</span></div>`;
  }).join('');
  const tongues = languagesOf(trader.kind).map((l) => `<div class="card lesson" style="--item:${l.color}">
      <span class="icon spell-icon">${l.icon}</span>
      <span class="text"><b>${l.name}</b><small>${l.about}</small></span>
      <span class="sell">${knows(l.id) ? '<button disabled>Learned</button>'
        : `<button data-act="speak" data-item="${l.id}" ${progress.energy >= l.price ? '' : 'disabled'}>Learn <span class="cost">${ENERGY}${l.price}</span></button>`}</span></div>`).join('');
  return `<div class="grid">${rows}${tongues}</div><div class="choices">${choice('hello', 'Back')}</div>`;
}

// Test mode: a handful of everything that can be gathered (not what's made in the laboratory, or trade goods).
function fillBag() {
  for (const [id, it] of Object.entries(ITEMS)) if (!['crafted', 'goods'].includes(it.tier)) addItem(id, 10);
  toast('10 of everything you can gather are in your bag', 1800);
}

// The recipes you have that the laboratory's next level is the first to be up to (the other buildings have none).
const newRecipes = (id, level) => id === 'lab' ? recipesAt(level).filter(hasRecipe) : [];

function build(id) {
  const was = infraLevel(id), fail = buildInfra(id);
  if (fail) { toast(fail, 1800); render(); return; }
  const k = INFRA_KINDS[id], fresh = newRecipes(id, was + 1).length;
  toast(`${was ? `The ${k.name.toLowerCase()} is now level ${was + 1}` : `The ${k.name.toLowerCase()} is built: push up beside it to use it`}${fresh ? ` · ${fresh} ${fresh === 1 ? 'recipe' : 'recipes'} to make there` : ''}`, 3600);
  render();
}

function buildPage() {
  const rows = Object.entries(INFRA_KINDS).map(([id, k]) => {
    const L = infraLevel(id), cost = infraCost(id), max = infraMax(id);
    const recipes = cost == null ? [] : newRecipes(id, L + 1);
    const next = recipes.length > 6 ? `${recipes.length} recipes` : recipes.map((r) => ITEMS[r.id].name).join(', '); // a long list would push the other buildings off a phone's screen
    const state = !L ? 'Not built yet' : max > 1 ? `Level ${L} of ${max}` : 'Built';
    const strong = id === 'lab' && L + 1 === 2 ? ': for the strongest recipes, with pearls and drake eggs' : '';
    const what = cost == null ? (max > 1 ? 'As grand as it gets.' : 'Push up beside it to use it.') : `${L ? `Level ${L + 1}` : 'Build it'}${strong || (next ? `: make ${next}` : '')}.`;
    return `<div class="card" style="--item:${k.color}">
      <span class="icon build-icon">${k.icon}</span>
      <span class="text"><b>${k.name}</b><small>${state} · ${k.about}</small><small class="next">${what}</small></span>
      <span class="sell">${cost == null ? `<button disabled>${max > 1 ? 'Complete' : 'Built'}</button>`
        : `<button data-act="build" data-item="${id}" ${progress.energy < cost ? 'disabled' : ''}>${L ? 'Upgrade' : 'Build'} <span class="cost">${ENERGY}${cost}</span></button>`}</span></div>`;
  }).join('');
  return `<div class="grid">${rows}</div><div class="choices">${choice('hello', 'Back')}</div>`;
}

function obelisksPage() {
  const rows = Object.entries(OBELISKS).map(([id, o]) => {
    const awake = progress.obelisks[id];
    return `<div class="card" style="--item:${o.color}">
      <span class="icon">${o.icon}</span>
      <span class="text"><b>${o.name}</b><small>${awake ? 'Awake' : 'Asleep'} · ${o.where}</small></span>
      <span class="sell"><button data-act="wake" data-item="${id}" ${awake ? 'disabled' : ''}>${awake ? 'Awake' : 'Wake'}</button></span></div>`;
  }).join('');
  const allAwake = Object.keys(OBELISKS).every((id) => progress.obelisks[id]);
  return `<div class="grid">${rows}</div><div class="choices">
    <button class="choice" data-act="learn-all">Learn spells</button>
    <button class="choice" data-act="recipes-all">Learn recipes</button>
    <button class="choice" data-act="fill">Fill my bag</button>
    <button class="choice" data-act="wake" ${allAwake ? 'disabled' : ''}>Wake all</button>${choice('hello', 'Back')}</div>`;
}

// The item icons may hold gradients with ids; the bag has the same icons (hidden while this is
// open), so give these copies their own ids or the browser paints them from the hidden ones.
const ownIds = (svg) => svg.replace(/id="([^"]+)"/g, 'id="$1Trade"').replace(/url\(#([^)]+)\)/g, 'url(#$1Trade)');

const say = (lines) => `<div class="say">${lines.map((l) => `<p>${l}</p>`).join('')}</div>`;
const choice = (to, label) => `<button class="choice" data-act="page" data-page="${to}">${label}</button>`;

function render() {
  const head = `<header><h2>${trader.name}</h2>${page === 'sell' || page === 'buy' ? loadText() : ''}<span class="have">${ENERGY}${progress.energy}</span>
    <button class="close" data-act="close" aria-label="Close">✕</button></header>`;
  const second = trader.menu === 'none' ? '' : trader.menu === 'obelisks' ? choice('obelisks', 'Obelisks') : trader.menu === 'build' ? choice('build', 'Build') : trader.menu === 'learn' ? choice('learn', 'Learn') : trader.menu === 'recipes' ? choice('recipes', 'Recipes')
    : choice('sell', 'Sell') + (MARKETS[trader.kind] ? choice('buy', 'Buy') : '');
  let body;
  if (page === 'intro') {
    const last = line >= trader.intro.length - 1;
    body = say([trader.intro[line]]) + `<div class="choices">${last ? second + '<button class="choice" data-act="close">Thank you</button>' : '<button class="choice" data-act="next">Next</button>'}</div>`;
  } else if (page === 'signs') body = say([...signLines(), `<small>${trader.signsNote}</small>`]) + '<div class="choices"><button class="choice" data-act="close">Back away</button></div>';
  else if (page === 'learn') body = learnPage();
  else if (page === 'obelisks') body = obelisksPage();
  else if (page === 'build') body = buildPage();
  else if (page === 'recipes') body = recipesPage() + `<div class="choices">${choice('hello', 'Back')}</div>`;
  else if (page === 'sell') body = sellPage() + `<div class="choices">${MARKETS[trader.kind] ? choice('buy', 'Buy') : ''}${choice('hello', 'Back')}</div>`;
  else if (page === 'buy') body = buyPage() + `<div class="choices">${choice('sell', 'Sell')}${choice('hello', 'Back')}</div>`;
  else if (page === 'talk') body = say(trader.talk) + `<div class="choices">${second}${choice('hello', 'Back')}</div>`;
  else body = say([trader.greeting]) + `<div class="choices">${choice('talk', 'Talk')}${second}</div>`;
  const scroll = el.querySelector('.grid')?.scrollTop ?? 0, same = page === shown;
  shown = page;
  el.innerHTML = `<div class="panel" role="dialog" aria-label="${trader.name}" style="--trader:${trader.color}">${head}${body}</div>`;
  if (same && scroll) el.querySelector('.grid').scrollTop = scroll; // stay where you were in a long list
}

// What you know of a good's prices elsewhere: the best two you've seen.
function knownPrices(id, except) {
  const { asks, paid } = market.notesOn(id);
  const lines = paid.filter((p) => p.kind !== except).slice(0, 2).map((p) => `${p.city} pays ${ENERGY}${p.price} (${market.agoText(p.ago)})`);
  if (asks && asks.kind !== except) lines.push(`${asks.city} asks ${ENERGY}${asks.price}`);
  return lines.length ? `<small class="notes">${lines.join('<br>')}</small>` : '';
}

const MOODS = { wanted: '<em class="mood wanted">Wanted here</em>', fair: '', junk: '<em class="mood junk">Junk here</em>' };

function sellPage() {
  const isMarket = !!MARKETS[trader.kind];
  if (isMarket) market.notePrices(trader.kind);
  // Only what you have, what they pay most for first.
  const rows = Object.keys(ITEMS).filter((id) => progress.inventory[id] > 0).map((id) => [id, market.sellPrice(trader.kind, id)])
    .filter(([, price]) => price).sort((a, b) => b[1] - a[1]).map(([id, price]) => {
    const it = ITEMS[id], g = GOODS[id], have = progress.inventory[id];
    const mood = !g ? '' : g.from === trader.kind ? '<em class="mood junk">Made here</em>' : MOODS[market.mood(trader.kind, id)];
    return `<div class="card ${g ? 'ware' : ''}" style="--item:${it.color}">
      <span class="icon">${ownIds(it.icon)}</span>
      <span class="text"><b>${it.plural}${mood}</b><small>${ENERGY}${price} for the next · you have ${have}</small>${g ? knownPrices(id, trader.kind) : ''}</span>
      <span class="sell">
        <button data-act="one" data-item="${id}">Sell 1</button>
        <button data-act="all" data-item="${id}" ${have > 1 ? '' : 'disabled'}>All${have > 1 ? ` <span class="cost">${ENERGY}${market.sellTotal(trader.kind, id, have)}</span>` : ''}</button>
      </span></div>`;
  }).join('');
  const wanted = isMarket ? market.wantedIn(trader.kind).map((id) => GOODS[id].plural.toLowerCase()) : [];
  const news = wanted.length ? `<p class="news"><b>Wanted here now:</b> ${wanted.join(', ')}.</p>` : '';
  return `<div class="grid">${news}${rows}${rows ? '' : '<p class="empty">Nothing in your bag that they buy.</p>'}</div>`;
}

function buyPage() {
  market.notePrices(trader.kind);
  const rows = market.goodsOf(trader.kind).map((id) => {
    const it = ITEMS[id], n = market.canBuy(id), have = progress.inventory[id] ?? 0;
    const left = market.stock(id), wait = Math.ceil(market.restockIn(id) / 60);
    const why = n ? '' : !left ? `Sold out · more in about ${wait} min` : fits(id) ? 'Not enough energy' : 'Too heavy for your bag';
    const many = n > 5 ? 5 : n;
    const button = (k, label) => `<button data-act="buy" data-item="${id}" data-n="${k}">${label} <span class="cost">${ENERGY}${market.buyTotal(id, k)}</span></button>`;
    return `<div class="card ware" style="--item:${it.color}">
      <span class="icon">${ownIds(it.icon)}</span>
      <span class="text"><b>${it.name}</b><small>${ENERGY}${market.buyPrice(id)} · ${kgText(it.kg)} · ${left ? `${left} left` : 'none left'}${have ? ` · you have ${have}` : ''}</small><small>${it.description}</small>${knownPrices(id, trader.kind)}</span>
      <span class="sell">${n ? button(1, 'Buy 1') + (many > 1 ? button(many, `Buy ${many}`) : '') + (n > 5 ? button(n, `Buy ${n}`) : '') : `<small class="next">${why}</small><button disabled>Buy 1</button>`}</span></div>`;
  }).join('');
  const bags = market.bagsAt(trader.kind).map((b) => `<div class="card ware" style="--item:${b.color}">
      <span class="icon">${b.icon}</span>
      <span class="text"><b>${b.name}<em class="mood wanted">Magic bag</em></b><small>Carry ${b.kg} kg more, for good</small><small>${b.about}</small></span>
      <span class="sell">${progress.bags[b.id] ? '<button disabled>Yours</button>'
        : `<button data-act="bag" data-item="${b.id}" ${progress.energy >= b.price ? '' : 'disabled'}>Buy <span class="cost">${ENERGY}${b.price}</span></button>`}</span></div>`).join('');
  return `<div class="grid">${rows}${bags}</div>`;
}

// An alchemist's recipes, the cheapest first, each with what goes into it.
function recipesPage() {
  const rows = recipesOf(trader.kind).sort((a, b) => a.price - b.price).map((r) => {
    const it = ITEMS[r.id], mine = hasRecipe(r);
    const needs = Object.entries(r.needs).map(([k, n]) => `${n} ${(n === 1 ? ITEMS[k].name : ITEMS[k].plural).toLowerCase()}`).join(', ');
    return `<div class="card ware" style="--item:${it.color}">
      <span class="icon">${ownIds(it.icon)}</span>
      <span class="text"><b>${it.name}</b><small>From ${needs}</small>${labLevel() >= r.level ? '' : `<small class="next">Needs ${labLevel() || r.level > 1 ? `a level ${r.level} laboratory` : 'a laboratory'}</small>`}</span>
      <span class="sell">${mine ? '<button disabled>Yours</button>'
        : `<button data-act="recipe" data-item="${r.id}" ${progress.energy >= r.price ? '' : 'disabled'}>Buy recipe <span class="cost">${ENERGY}${r.price}</span></button>`}</span></div>`;
  }).join('');
  return `<div class="grid">${rows}</div>`;
}
