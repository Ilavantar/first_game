// The economy: what every trader pays for everything today, and what the merchants ask for their own goods.
//
// Trade goods (goods.js) are sold in one city and bought in all the others. What a city pays for one depends on
//   - how far it has come: the further apart the two cities, the more it's worth,
//   - what the city makes of it: each city wants some of the goods, takes most, and finds the rest junk. Who
//     wants what is rolled anew for each playthrough (progress.market.seed) and changes now and then,
//   - the day: every price drifts slowly up and down,
//   - how many you've sold there: each one brings the price down, and it takes a while to come back.
// Everything else the traders buy (finds, potions: TRADE.prices in config.js) drifts and sags too, but less.
// What a merchant asks for their own goods drifts as well, and goes up as you buy. They have only a few of each: once
// those are gone, you wait for the next shipment, or look for something else to trade.
//
// All of it is worked out from the seed and the time played, so a save only holds the seed, what you've lately
// sold and bought, what you've taken from each merchant's shipment, and your trade notes: the last price you saw for everything, everywhere. Numbers: MARKET in config.js.
import { MARKET, TRADE } from './config.js';
import { MARKETS, GOODS, BAGS } from './goods.js';
import { MAPS } from './levels/index.js';
import { progress, addEnergy, spendEnergy } from './progress.js';
import { addItem, fits } from './inventory.js';

const market = () => progress.market;
export const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);

// A number from 0 up to 1 that is always the same for the same words in the same playthrough.
function roll(...words) {
  market().seed ||= newSeed();
  let h = 2166136261;
  for (const c of `${market().seed}/${words.join('/')}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// How far apart two markets are, from 0 to 1. Up and down counts double: it's the harder way to travel.
let places = null;
export function distance(a, b) {
  places ??= Object.fromEntries(MAPS.meadow.traders.map(([c, r, kind]) => [kind, [c, r]]));
  const [ac, ar] = places[a], [bc, br] = places[b];
  return Math.min(1, Math.hypot(ac - bc, (ar - br) * 2) / MARKET.farthest);
}

// What a city makes of a good from elsewhere at the moment: 'wanted', 'fair' or 'junk'. Each pair changes its mind in its own time.
export function mood(kind, id) {
  const every = MARKET.moodTime * (0.75 + 0.5 * roll('pace', kind, id));
  const turn = Math.floor(progress.playTime / every + roll('start', kind, id));
  const r = roll('mood', kind, id, turn);
  return r < MARKET.wanted ? 'wanted' : r < MARKET.wanted + MARKET.junk ? 'junk' : 'fair';
}

// Slow waves around 1.
function drift(...words) {
  const wave = (n, period) => Math.sin((progress.playTime / period + roll('wave', n, ...words)) * 2 * Math.PI);
  return 1 + MARKET.drift * (0.6 * wave(1, MARKET.driftTime) + 0.4 * wave(2, MARKET.driftTime * 2.7));
}

// How many you've sold (`glut`) or bought (`rush`) somewhere that still weigh on the price: half of it is forgotten every MARKET.recover seconds.
function pressure(book, key) {
  const [n, at] = market()[book][key] ?? [0, 0];
  return n * 0.5 ** (Math.max(0, progress.playTime - at) / MARKET.recover);
}
const press = (book, key, n) => { market()[book][key] = [pressure(book, key) + n, progress.playTime]; };

// What this trader pays for the next one, if you've just sold `already` more of them. 0: they don't buy it.
export function sellPrice(kind, id, already = 0) {
  const g = GOODS[id];
  let worth, drop = MARKET.drop;
  if (!g) { worth = TRADE.prices[kind]?.[id]; drop = MARKET.dropFinds; }
  else if (!MARKETS[kind]) return 0; // only the markets deal in trade goods
  else if (g.from === kind) worth = g.price * MARKET.atHome;
  else {
    const m = mood(kind, id), [near, far] = MARKET.pays[m];
    worth = g.price * (near + (far - near) * distance(kind, g.from));
  }
  if (!worth) return 0;
  const sag = Math.max(MARKET.floor, (1 - drop) ** (pressure('glut', `${kind}/${id}`) + already));
  // A city's own goods never fetch more than they cost there: no drift.
  return Math.max(1, Math.round(worth * (g?.from === kind ? 1 : drift('sell', kind, id)) * sag));
}
export function sellTotal(kind, id, n) {
  let sum = 0;
  for (let i = 0; i < n; i++) sum += sellPrice(kind, id, i);
  return sum;
}

// What the merchant asks for the next one, if you've just bought `already` more.
export function buyPrice(id, already = 0) {
  const g = GOODS[id];
  const rise = Math.min(MARKET.ceiling, (1 + MARKET.rise) ** (pressure('rush', id) + already));
  return Math.ceil(g.price * drift('buy', id) * rise);
}
export function buyTotal(id, n) {
  let sum = 0;
  for (let i = 0; i < n; i++) sum += buyPrice(id, i);
  return sum;
}
// The shipment of a good its merchant has now, how many came with it, and how many of those are left. Each good has its own rhythm.
function shipment(id) {
  const every = MARKET.restock * (0.75 + 0.5 * roll('ship pace', id));
  const at = progress.playTime / every + roll('ship start', id), number = Math.floor(at);
  const { most, least, perPrice } = MARKET.stock, usual = Math.max(least, most - GOODS[id].price * perPrice);
  const size = Math.max(1, Math.round(usual * (1 + MARKET.stockVaries * (2 * roll('ship size', id, number) - 1))));
  const [n, from] = market().taken[id] ?? [0, 0];
  return { number, left: Math.max(0, size - (from === number ? n : 0)), next: (number + 1 - at) * every };
}
export const stock = (id) => shipment(id).left;
export const restockIn = (id) => shipment(id).next; // seconds of play

// How many you could buy now, with your energy, the room in your bag and what the merchant has left.
export function canBuy(id) {
  const room = Math.min(fits(id), stock(id));
  let n = 0, sum = 0;
  while (n < room && (sum += buyPrice(id, n)) <= progress.energy) n++;
  return n;
}

// Sell up to n. Returns { n, energy } or null.
export function sell(kind, id, n) {
  n = Math.min(n, progress.inventory[id] ?? 0);
  if (n <= 0 || !sellPrice(kind, id)) return null;
  const energy = sellTotal(kind, id, n);
  progress.inventory[id] -= n;
  addEnergy(energy);
  press('glut', `${kind}/${id}`, n);
  return { n, energy };
}
// Buy up to n of a merchant's goods. Returns { n, energy } or null.
export function buy(id, n) {
  n = Math.min(n, canBuy(id));
  if (n <= 0) return null;
  const energy = buyTotal(id, n);
  spendEnergy(energy);
  addItem(id, n);
  press('rush', id, n);
  const { number } = shipment(id), [had, from] = market().taken[id] ?? [0, 0];
  market().taken[id] = [(from === number ? had : 0) + n, number];
  return { n, energy };
}

export const goodsOf = (kind) => Object.keys(GOODS).filter((id) => GOODS[id].from === kind);
export const wantedIn = (kind) => Object.keys(GOODS).filter((id) => GOODS[id].from !== kind && mood(kind, id) === 'wanted');

// ---- Magic bags
export const bagsAt = (kind) => Object.entries(BAGS).filter(([, b]) => b.at === kind).map(([id, b]) => ({ id, ...b }));
// Returns why not, or null once it's yours.
export function buyBag(id) {
  if (progress.bags[id]) return 'You have one already';
  if (!spendEnergy(BAGS[id].price)) return `Needs ${BAGS[id].price} energy (you have ${progress.energy})`;
  progress.bags[id] = true;
  return null;
}

// ---- Trade notes: what you saw a good go for. The merchant's own price is noted under their own market.
const noteDown = (kind, id, price) => { market().notes[`${kind}/${id}`] = [price, Math.floor(progress.playTime)]; };
export function notePrices(kind) {
  for (const id of Object.keys(GOODS)) {
    if (GOODS[id].from === kind) noteDown(kind, id, buyPrice(id));
    else if ((progress.inventory[id] ?? 0) > 0) noteDown(kind, id, sellPrice(kind, id));
  }
}
// What you know about a good: { asks: what it cost at home, paid: [{ kind, city, price, ago }], the best first }.
export function notesOn(id) {
  const seen = (kind) => {
    const note = market().notes[`${kind}/${id}`];
    return note && { kind, city: MARKETS[kind].city, price: note[0], ago: Math.max(0, progress.playTime - note[1]) };
  };
  const { from } = GOODS[id];
  return { asks: seen(from), paid: Object.keys(MARKETS).filter((k) => k !== from).map(seen).filter(Boolean).sort((a, b) => b.price - a.price) };
}
export const agoText = (s) => s < 60 ? 'just now' : s < 3600 ? `${Math.floor(s / 60)} min ago` : `${Math.floor(s / 3600)} h ago`;
