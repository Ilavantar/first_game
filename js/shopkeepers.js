// More people of the cities to do business with: the merchants of the sky city and of the pearl city, and an
// alchemist's shop in every city, which sells recipes for the laboratory (alchemy.js says which, and for how much).
// They're kinds of trader (traders.js), placed in `traders` in the level data; here are their words and looks.
// An alchemist's window has a Recipes page (`menu: 'recipes'`, tradeMenu.js).
import { drawVillager } from './village.js';
import { drawFolk } from './steamCity.js';
import { drawSkyFolk } from './skyCity.js';
import { drawMerfolk } from './seaCity.js';
import { drawDwarf } from './dwarfCity.js';
import { drawDeepFolk } from './deepCity.js';
import { drawBrewDragon } from './dragonKingdom.js';
import { drawBoughFolk } from './giantTree.js';

const TAU = Math.PI * 2;
const alchemist = (o) => ({ menu: 'recipes', near: 2.2, light: (ctx, t, time) => drawFlaskSign(ctx, t.x, t.y - 88, t.color, time), ...o });

export const SHOP_KINDS = {
  sky: {
    name: 'Merchant of the sky city',
    near: 2.6,
    greeting: 'A customer! On foot! Look around, look around. Nothing here is heavier than it has to be, except the marble.',
    talk: [
      'My family used to carry drake eggs down to the forest. Then the drakes took the old ruins, and my family took up sitting down.',
      'A thing is worth little where it\'s made and more where it isn\'t. The further you carry it, the better. That\'s the whole trade.',
      'But not every city wants every thing. What\'s treasure in one place is a doorstop in the next, and next month it\'s the other way round. You have to go and see.',
      'And I only have what the last shipment brought. When it\'s gone, it\'s gone, until the next one. A good trader knows more than one road.',
      'Don\'t tip a whole load on one counter, either. By the tenth wind chime nobody hears them any more. Wait a while, and they\'ll miss them again.',
    ],
    stall: (ctx, t, time) => drawSkyStall(ctx, t, time),
    person: (ctx, t, time) => drawSkyFolk(ctx, { x: t.x, y: t.y, dir: t.dir, pause: 1, step: 0, phase: 2, robe: '#e8c8a0', sash: '#3a6ab0' }, time),
    color: '190, 215, 250',
  },
  sea: {
    name: 'Merchant of the pearl city',
    near: 2, // you swim past: pushing up nearby shouldn't open the window by accident
    greeting: 'You came all the way down with your hands full? Or do you mean to go up with them full?',
    talk: [
      'Everything from dry land is strange to us. Some of it is wonderful. Some of it goes soft and falls apart by evening.',
      'The sharks don\'t care for trade goods. They care for traders. Swim between the schools, not through them.',
      'If your bag is full, buy a bigger one. Every city makes its own kind, and they all fit inside each other. Don\'t ask me how.',
      'Our cousins at the bottom of the rift pay well for the right thing. The way there is long, and that\'s exactly why.',
    ],
    stall: (ctx, t, time) => drawSeaStall(ctx, t, time),
    person: (ctx, t, time) => drawMerfolk(ctx, { x: t.x, y: t.y - 26, dir: t.dir, pause: 1, t: time, tail: ['#c8783a', '#f0b060'], skin: '#d8b8a0', hair: '#5a2a3a', spear: false }),
    color: '250, 190, 170',
  },

  alchVillage: alchemist({
    name: 'Village herbalist',
    greeting: 'Mind the pot, it\'s thinking. Are you after a recipe?',
    talk: [
      'You\'ve a laboratory in town, or you will have. It comes with three little recipes. The good ones are kept by people like me, one or two in every city.',
      'I know the mushrooms, the truffles and what the drakes\' eggs do in hot water. For flowers from up high, ask up high.',
      'The amber down in the old burrows melts beautifully. I\'d fetch it myself if I were the size of a mouse.',
    ],
    stall: shop({ post: '#5a3a22', cloth: '#4f7a3a', trim: '#c8d890', top: '#9a6a3e', counter: '#7a5232', pot: '#4a4038', brew: '160, 220, 90' }),
    person: (ctx, t, time) => drawVillager(ctx, { x: t.x, y: t.y, dir: t.dir, size: 1.2, pause: 1, step: 0, home: t.x, hood: '#7a4a8a', cloak: '#5a6a3a' }, time),
    color: '180, 220, 110',
  }),
  alchHarbour: alchemist({
    name: 'Harbour chemist',
    greeting: 'Welcome! Goggles are on the hook. No? Your eyebrows, your business.',
    talk: [
      'Chemistry, please. Alchemy is what we called it before we had pipes.',
      'What the clouds are made of and what the tide is made of: I have both written down. The rest of the alphabet is spread over the world.',
      'If the constructor puts up a second still for you, you\'ll be able to dissolve pearls. Then come and see me about the tide.',
    ],
    stall: shop({ post: '#2e3038', cloth: '#2a6a74', trim: '#c89b4a', top: '#c89b4a', counter: '#4a4e58', pot: '#b8702c', brew: '90, 220, 200' }),
    person: (ctx, t) => drawFolk(ctx, { x: t.x, y: t.y, dir: t.dir, pause: 1, step: 0, coat: '#e8e4d8', hat: false }),
    color: '110, 220, 200',
  }),
  alchSky: alchemist({
    name: 'Cloud distiller',
    greeting: 'Shh. It\'s nearly rain. There. What can I do for you?',
    talk: [
      'Everything I make, I make out of weather. Glass that lightning left behind, orchids that only open for thunder.',
      'The lens is my own invention. I looked through it once and saw myself buying a coat. The next week, it snowed.',
      'A storm in a bottle needs a stronger still than most people have. Learn it anyway. Storms keep.',
    ],
    stall: shop({ post: '#e8eef8', cloth: '#5a7ac0', trim: '#f0d890', top: '#ffffff', counter: '#c4d0e8', pot: '#8a98c4', brew: '190, 160, 255' }),
    person: (ctx, t, time) => drawSkyFolk(ctx, { x: t.x, y: t.y, dir: t.dir, pause: 1, step: 0, phase: 3, robe: '#8a7ac8', sash: '#f0e0a0' }, time),
    color: '190, 170, 250',
  }),
  alchSea: alchemist({
    name: 'Coral apothecary', near: 1.8,
    greeting: 'Come in, come in. There\'s no door. There\'s hardly a roof.',
    talk: [
      'People ask how we boil anything down here. Very patiently.',
      'Coral for the skin, sea grapes for the spirits, and a charm for when neither helps.',
      'What grows in the dark under the rift I leave to the deep folk. They write their recipes in ink that never dries.',
    ],
    stall: shop({ post: '#d8a0b0', cloth: '#e8887a', trim: '#fff0e0', top: '#f4e4f0', counter: '#b0c8d8', pot: '#c878a0', brew: '255, 170, 130' }),
    person: (ctx, t, time) => drawMerfolk(ctx, { x: t.x, y: t.y - 26, dir: t.dir, pause: 1, t: time + 2, tail: ['#3a8a7a', '#7ad0b0'], skin: '#c8d0b8', hair: '#f0a0a0', spear: false }),
    color: '255, 175, 150',
  }),
  alchDwarf: alchemist({
    name: 'Dwarven smelter',
    greeting: 'Stand on the grating, not beside it. Now. Recipe?',
    talk: [
      'Potions are for people who can\'t weld. I make things you can drop.',
      'Silk, opal, moonsilver, runes: it all comes out of the same three galleries. The trick is the heat, and I\'ll write the heat down for you.',
      'The mountain heart was my great-aunt\'s recipe. She made one. It still beats, in the king\'s cellar. Nobody goes in the king\'s cellar.',
    ],
    stall: shop({ post: '#5c5866', cloth: '#a8582c', trim: '#e0b050', top: '#8c8696', counter: '#6a6474', pot: '#3a3642', brew: '255, 140, 60' }),
    person: (ctx, t) => drawDwarf(ctx, { x: t.x, y: t.y, dir: t.dir, pause: 1, step: 0, coat: '#3a5a6a', beard: '#e8e4e0', helm: false, tool: 'none' }),
    color: '255, 160, 90',
  }),
  alchDeep: alchemist({
    name: 'Brewer of the dark', near: 1.8,
    greeting: 'Swim slowly. If you stir the water, you stir the brew.',
    talk: [
      'Light can be pressed out of kelp like oil. Dark can be pressed out of pearls. I sell the way to do both.',
      'The leviathan has never asked for its scales back. We take that as a yes.',
      'There is one recipe I have only sold twice. A little sister of the Heart. Both of them came back to tell me it had sung to them.',
    ],
    stall: shop({ post: '#d8a848', cloth: '#3a2c66', trim: '#78f5e1', top: '#d8a848', counter: '#2f4a6c', pot: '#1c1c34', brew: '120, 245, 225' }),
    person: (ctx, t, time) => drawDeepFolk(ctx, { x: t.x, y: t.y - 24, dir: t.dir, t: time + 1, pause: 1, robe: '#1f7a7a', skin: '#c0a8e0', staff: false }),
    color: '140, 200, 255',
  }),
  alchBough: alchemist({
    name: 'Sap brewer',
    greeting: 'Taste this. No? Then buy the recipe and taste your own.',
    talk: [
      'The tree does most of the work. It has been boiling sap since before there were pots.',
      'Syrup, wine, a flute, a cloak, a totem for the roof. And two recipes that I only bring out for people who have been to the top.',
      'The simurgh reads over my shoulder sometimes. She corrected the elixir. I\'d had the feathers in upside down.',
    ],
    stall: shop({ post: '#6a4a34', cloth: '#8a9a3a', trim: '#ffd86a', top: '#a87850', counter: '#7a5438', pot: '#5a3e2e', brew: '255, 200, 70' }),
    person: (ctx, t, time) => drawBoughFolk(ctx, { x: t.x, y: t.y, dir: t.dir, home: t.home, pause: 1, step: 0, size: 1.1, robe: '#3a6a5a', sash: '#ffb04a', crest: '#f07a5a', skin: '#8a5a3c' }, time),
    color: '250, 205, 90',
  }),
  alchDragon: alchemist({
    name: 'Dragon of the crucible', near: 2.8,
    greeting: 'Other alchemists light a fire under the pot. How sweet. What would you like to learn?',
    talk: [
      'I breathe on it until it\'s done. For you I have written down how long that takes with coal.',
      'Star shards don\'t melt. They have to be talked into it. That part is in the recipe too.',
      'The king has asked me for the crown eleven times. I keep telling him I\'ve run out of shards. Don\'t look at that shelf, please.',
    ],
    stall: shop({ post: '#5e1f2a', cloth: '#8a2a34', trim: '#f2c040', top: '#f2c040', counter: '#6a2a34', pot: '#b88a30', brew: '255, 225, 130' }),
    person: (ctx, t, time) => drawBrewDragon(ctx, t, time),
    color: '255, 195, 120',
  }),
};

// The sign of an alchemist's shop: a round flask of light over the roof, seen in the dark too.
function drawFlaskSign(ctx, x, y, color, time) {
  const by = y + Math.sin(time * 1.6 + x) * 2, pulse = 0.5 + 0.5 * Math.sin(time * 2.1 + x);
  const g = ctx.createRadialGradient(x, by, 0, x, by, 20);
  g.addColorStop(0, `rgba(${color}, ${0.4 + 0.2 * pulse})`); g.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - 20, by - 20, 40, 40);
  ctx.fillStyle = 'rgba(235, 245, 255, 0.55)';
  ctx.beginPath(); ctx.arc(x, by + 2, 7, 0, TAU); ctx.fill(); ctx.fillRect(x - 2.2, by - 10, 4.4, 7);
  ctx.fillStyle = `rgb(${color})`;
  ctx.beginPath(); ctx.arc(x, by + 2, 5.8, 0.15, Math.PI - 0.15); ctx.fill();
  ctx.fillStyle = '#a87a4a'; ctx.fillRect(x - 2.8, by - 12, 5.6, 3);
  for (let i = 0; i < 3; i++) { // bubbles rising out of it
    const k = (time * 0.45 + i / 3) % 1;
    ctx.fillStyle = `rgba(${color}, ${1 - k})`;
    ctx.beginPath(); ctx.arc(x + Math.sin(time * 2 + i * 2) * 2.5, by - 13 - k * 12, 1.6 - k * 0.6, 0, TAU); ctx.fill();
  }
}

// An alchemist's stall in the colours of their city: a scalloped awning over a shelf of coloured bottles, a still on the
// left counter and a pot bubbling over a flame on the right.
function shop(C) {
  const BOTTLES = ['#e85a5a', '#5ac8ff', '#ffd05a', '#a87af0', '#6ae09a'];
  return (ctx, t, time) => {
    const { x, y } = t;
    ctx.fillStyle = C.post; ctx.fillRect(x - 43, y - 64, 4, 64); ctx.fillRect(x + 39, y - 64, 4, 64);
    // The shelf behind them, under the awning
    ctx.fillRect(x - 39, y - 40, 24, 2.5); ctx.fillRect(x + 15, y - 40, 24, 2.5);
    [-36, -29, -22, 19, 27, 34].forEach((dx, i) => {
      const h = 6 + (i * 5) % 4;
      ctx.fillStyle = BOTTLES[i % 5]; ctx.beginPath(); ctx.roundRect(x + dx - 2.4, y - 40 - h, 4.8, h, 1.6); ctx.fill();
      ctx.fillStyle = '#d8c8a8'; ctx.fillRect(x + dx - 1.1, y - 42.5 - h, 2.2, 2.8);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'; ctx.fillRect(x + dx - 1.5, y - 38.5 - h, 1, h - 3);
    });
    // Awning
    ctx.fillStyle = C.cloth;
    ctx.beginPath(); ctx.moveTo(x - 50, y - 58); ctx.lineTo(x - 38, y - 75); ctx.lineTo(x + 38, y - 75); ctx.lineTo(x + 50, y - 58);
    for (let i = 0; i < 5; i++) ctx.arc(x + 40 - i * 20, y - 58, 10, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = C.trim; ctx.fillRect(x - 39, y - 77, 78, 3);
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 40 + i * 20, y - 56, 2.6, 0, TAU); ctx.fill(); }
    // Counters
    for (const [l, w] of [[-46, 28], [16, 30]]) {
      ctx.fillStyle = C.counter; ctx.fillRect(x + l, y - 18, w, 18);
      ctx.fillStyle = C.top; ctx.fillRect(x + l - 2, y - 21, w + 4, 4);
    }
    // The still: a flask, and a curl of glass that drips into a phial
    ctx.fillStyle = `rgba(${C.brew}, 0.85)`; ctx.beginPath(); ctx.arc(x - 38, y - 27, 5.5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(235, 245, 255, 0.45)'; ctx.beginPath(); ctx.arc(x - 38, y - 27, 5.5, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 39.5, y - 37, 3, 6);
    ctx.strokeStyle = 'rgba(235, 245, 255, 0.75)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(x - 38, y - 37); ctx.quadraticCurveTo(x - 28, y - 39, x - 25, y - 28); ctx.stroke();
    ctx.fillStyle = 'rgba(235, 245, 255, 0.5)'; ctx.fillRect(x - 27.5, y - 27, 5, 6);
    ctx.fillStyle = `rgb(${C.brew})`; ctx.fillRect(x - 27, y - 23, 4, 2);
    // The pot over its flame
    const px = x + 31, f = Math.sin(time * 9) * 1.2;
    ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.moveTo(px - 5, y - 21); ctx.quadraticCurveTo(px, y - 28 - f, px + 5, y - 21); ctx.fill();
    ctx.fillStyle = C.pot; ctx.beginPath(); ctx.arc(px, y - 31, 7.5, 0, Math.PI); ctx.fill(); ctx.fillRect(px - 9, y - 33, 18, 2.5);
    ctx.fillStyle = `rgb(${C.brew})`; ctx.beginPath(); ctx.ellipse(px, y - 33, 7, 1.8, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 3; i++) {
      const k = (time * 0.7 + i / 3) % 1;
      ctx.fillStyle = `rgba(${C.brew}, ${0.8 * (1 - k)})`;
      ctx.beginPath(); ctx.arc(px - 4 + i * 4, y - 34 - k * 12, 1 + k * 1.5, 0, TAU); ctx.fill();
    }
  };
}

// The sky merchant's stall: a white awning on gilded posts that would rather be a sail, chimes, a bale of cloud and a roll of charts.
function drawSkyStall(ctx, t, time) {
  const { x, y } = t, lift = Math.sin(time * 1.3) * 2;
  ctx.fillStyle = '#d8b040'; ctx.fillRect(x - 42, y - 62, 3.5, 62); ctx.fillRect(x + 38, y - 62, 3.5, 62);
  ctx.fillStyle = '#f4f7fd';
  ctx.beginPath(); ctx.moveTo(x - 50, y - 54); ctx.quadraticCurveTo(x - 20, y - 84 - lift, x + 4, y - 70); ctx.quadraticCurveTo(x + 28, y - 84 + lift, x + 50, y - 54); ctx.quadraticCurveTo(x, y - 64, x - 50, y - 54); ctx.fill();
  ctx.fillStyle = '#5a7ac0';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 20, y - 74); ctx.lineTo(x + s * 30, y - 71); ctx.lineTo(x + s * 33, y - 57.5); ctx.lineTo(x + s * 21, y - 59.5); ctx.fill(); }
  for (const [l, w] of [[-46, 28], [16, 30]]) {
    ctx.fillStyle = '#c4d0e8'; ctx.fillRect(x + l, y - 20, w, 20); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + l - 2, y - 23, w + 4, 4);
    ctx.fillStyle = '#d8b040'; ctx.fillRect(x + l + w / 2 - 3, y - 13, 6, 6);
  }
  ctx.fillStyle = '#ffffff'; // a bale of cloud, tied down
  for (const [dx, dy, r] of [[-40, -28, 6], [-32, -30, 7], [-24, -28, 5.5]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#6a86c8'; ctx.fillRect(x - 34, y - 38, 2, 15);
  for (const [dx, dy] of [[22, -26], [30, -26], [26, -31]]) { // charts
    ctx.fillStyle = '#e8d8a8'; ctx.beginPath(); ctx.arc(x + dx, y + dy, 3.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#22306a'; ctx.beginPath(); ctx.arc(x + dx, y + dy, 1.4, 0, TAU); ctx.fill();
  }
  for (let i = 0; i < 4; i++) { // chimes
    const cx = x + 22 + i * 4.5, sw = Math.sin(time * 2.4 + i) * 1.4;
    ctx.strokeStyle = '#8aa8dc'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(cx, y - 56); ctx.lineTo(cx + sw, y - 47 + (i % 2) * 3); ctx.stroke();
  }
}

// The pearl city merchant's stall: a fan of a scallop shell for a roof, bowls of nacre, sacks of salt and rolls of kelp cloth.
function drawSeaStall(ctx, t, time) {
  const { x, y } = t;
  ctx.fillStyle = '#d8a0b0'; ctx.fillRect(x - 41, y - 60, 5, 60); ctx.fillRect(x + 36, y - 60, 5, 60);
  ctx.fillStyle = '#f4b8a8';
  ctx.beginPath(); ctx.moveTo(x - 52, y - 54);
  for (let i = 0; i < 7; i++) { const a = Math.PI + ((i + 0.5) / 7) * Math.PI; ctx.quadraticCurveTo(x + Math.cos(a) * 62, y - 54 + Math.sin(a) * 44, x + Math.cos(Math.PI + ((i + 1) / 7) * Math.PI) * 52, y - 54 + Math.sin(Math.PI + ((i + 1) / 7) * Math.PI) * 32); }
  ctx.fill();
  ctx.strokeStyle = '#c8705f'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 7; i++) { const a = Math.PI + (i / 7) * Math.PI; ctx.beginPath(); ctx.moveTo(x, y - 54); ctx.lineTo(x + Math.cos(a) * 50, y - 54 + Math.sin(a) * 31); ctx.stroke(); }
  for (const [l, w] of [[-46, 28], [14, 32]]) {
    ctx.fillStyle = '#7ab0c0'; ctx.fillRect(x + l, y - 20, w, 20); ctx.fillStyle = '#f4e4f0'; ctx.fillRect(x + l - 2, y - 23, w + 4, 4);
  }
  for (const dx of [-39, -26]) { ctx.fillStyle = '#e8c8e4'; ctx.beginPath(); ctx.arc(x + dx, y - 30, 6, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x + dx - 6, y - 31, 12, 1.5); }
  ctx.fillStyle = '#d8c49a'; ctx.beginPath(); ctx.ellipse(x + 23, y - 28, 6, 6, 0, 0, TAU); ctx.fill(); // salt
  ctx.fillStyle = '#8ac4f4'; ctx.beginPath(); ctx.ellipse(x + 23, y - 33, 4.5, 3, 0, 0, TAU); ctx.fill();
  for (const [dx, dy] of [[34, -26], [41, -26], [37.5, -32]]) { ctx.fillStyle = '#3f9a6a'; ctx.beginPath(); ctx.arc(x + dx, y + dy, 3.4, 0, TAU); ctx.fill(); ctx.fillStyle = '#d8c49a'; ctx.beginPath(); ctx.arc(x + dx, y + dy, 1.2, 0, TAU); ctx.fill(); }
  for (let i = 0; i < 3; i++) { const by = y - 46 + Math.sin(time * 1.3 + i) * 1.5; ctx.fillStyle = '#fff4e8'; ctx.beginPath(); ctx.arc(x - 26 + i * 26, by, 2.6, 0, TAU); ctx.fill(); }
}
