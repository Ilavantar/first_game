// Traders: people at a market stall who buy what's in your bag for energy. Walk up to one and a
// small "Push up to talk" sign shows over their head; push up to open their window (tradeMenu.js),
// where you can talk with them or trade. There's one in the forest people's village, one in the brass
// harbour, one in the city of the dwarves, one in the city of the deep folk, two in the dragon kingdom, one in the city of the bough folk and one, the simurgh herself, at the top of the great tree. They're placed in `traders` in the level data: [column, ground row, kind], and each
// kind (below) has its own look and words (and `near`, if you must come closer than usual or needn't come so close, and `tall`, how high the sign hangs over a big one). What they pay, and what the merchants among them sell, is worked out in market.js.
// Teachers, who teach spells instead of trading, are kinds too: see teachers.js. So are the guard of the giant wolves (wolfFolk.js), and two more merchants and the alchemists who sell recipes (shopkeepers.js). One with `meets` comes to you by themselves.
// A kind with `testOnly` is only there in Test mode (the obelisk keeper in town, whose window wakes
// the obelisks instead of trading: its `menu` names that page in tradeMenu.js).
import { TILE, TRADE } from './config.js';
import { progress } from './progress.js';
import { boxOf } from './physics.js';
import { input } from './input.js';
import { onScreen } from './view.js';
import { drawVillager } from './village.js';
import { drawFolk } from './steamCity.js';
import { drawDwarf } from './dwarfCity.js';
import { drawDeepFolk } from './deepCity.js';
import { drawKing, drawKingsHoard, drawHoardStall, drawHoardKeeper } from './dragonKingdom.js';
import { drawBoughFolk, drawBoughStall, drawSimurgh, drawSimurghNest } from './giantTree.js';
import { TEACHER_KINDS } from './teachers.js';
import { WOLF_KINDS } from './wolfFolk.js';
import { SHOP_KINDS } from './shopkeepers.js';

export const TRADER_KINDS = {
  ...TEACHER_KINDS,
  ...WOLF_KINDS,
  ...SHOP_KINDS,
  forest: {
    name: 'Forest trader',
    greeting: 'Welcome, traveller. Something to sell?',
    // What they say when you choose Talk, one paragraph each.
    talk: [
      'The merchants of the sky city used to come down to trade with me. They brought me drake eggs, baskets of them.',
      'But the sky people stopped coming to the forest, and now drake eggs have become a rare delicacy down here.',
      'If you find any, bring them to me. I\'ll pay you well.',
      'Potions too: our healers will buy every tonic you brew, and pay best for the herbal ones.',
    ],
    stall: (ctx, t, time) => drawForestStall(ctx, t, time),
    person: (ctx, t, time) => drawVillager(ctx, { x: t.x, y: t.y, dir: t.dir, size: 1.2, pause: 1, step: 0, home: t.x,
      hood: '#a8803a', cloak: '#6a4a2a' }, time),
    color: '160, 220, 120',
  },
  steam: {
    name: 'Harbour trader',
    greeting: 'Good day! Buying and selling, best prices in the harbour.',
    talk: [
      'Pearls, friend, that\'s what I\'m after. The ocean under us is full of them.',
      'Dive in and find the giant clams down in the deep. Bring me their pearls and I\'ll pay you for every one!',
      'And if that new laboratory in town makes anything from the sea, elixirs, charms, bring it here. Sailors pay handsomely.',
    ],
    stall: (ctx, t, time) => drawSteamStall(ctx, t, time),
    person: (ctx, t) => drawFolk(ctx, { x: t.x, y: t.y, dir: t.dir, pause: 1, step: 0, coat: '#3a4a6a', hat: true }),
    color: '232, 192, 112',
  },
  dwarf: {
    name: 'Dwarven trader',
    greeting: 'A surface walker! Come in from the dark. What have you dug up?',
    talk: [
      'You came down the old road? On foot? Ha! Nobody has done that since the rockmaws ate their way into the galleries.',
      'Bring me what the deep gives you: fire opals, moonsilver, rune stones, even spiders\' silk. I\'ll buy it raw, just as it is.',
      'The sentinels on the road don\'t know friend from foe any more. Don\'t knock on their shields: let the hammer come down, or get behind them.',
      'There\'s a lift by the great forge, if you\'ve had enough of climbing. It only goes up, mind. The way down has to be earned.',
      'And should your alchemists ever forge a mountain heart, bring it here first. Our king would empty his purse for one.',
    ],
    stall: (ctx, t, time) => drawDwarfStall(ctx, t, time),
    person: (ctx, t) => drawDwarf(ctx, { x: t.x, y: t.y, dir: t.dir, pause: 1, step: 0, coat: '#7a2e3a', beard: '#d8a040', helm: true, tool: 'none' }),
    color: '255, 190, 110',
  },
  deep: {
    name: 'Trader of the deep',
    near: 2, // you swim past this one: pushing up by the stall shouldn't open the window by accident
    greeting: 'A breather of air, down here! Swim closer. What did the dark give you?',
    talk: [
      'We felt your light on the water long before you came. So did everything else. A light in the deep is a dinner bell, traveller.',
      'Bring me what grows and lies in the dark: lantern kelp, ghost lilies, black pearls, the leviathan\'s old scales. I buy it all, just as it is.',
      'The sea people up in the pearl city are our cousins. They went up to look for the sun and never came home. Small houses they build, but we love them.',
      'The elder kraken? It has slept over our roof since before the Heart was lit. Swim past with no light and it may never know you were there.',
      'When you want to go home, take the rising tide in the east. And if your alchemists ever make a little heart of the sea, I would trade half my stall for it.',
    ],
    stall: (ctx, t, time) => drawDeepStall(ctx, t, time),
    person: (ctx, t, time) => drawDeepFolk(ctx, { x: t.x, y: t.y - 24, dir: t.dir, t: time, pause: 1, robe: '#6a4a9a', skin: '#a8b4e0', staff: false }),
    color: '120, 245, 225',
  },
  hoard: {
    name: 'Keeper of the hoard',
    greeting: 'Mind the tail. Mind the gold. Now, what does the small one bring?',
    talk: [
      'You climbed all the way up through the broken stair? The drakes there are our wild cousins. No manners, and no conversation.',
      'I buy what the high skies grow and drop: cloudglass, sunfire lilies, storm orchids. And whatever glitters. I\'m a dragon, after all.',
      'The gargoyles were our watchmen once. Since the sky broke they don\'t know who they\'re watching for. Hit them hard while they sleep, or fly by at a distance.',
      'This hoard belonged to eleven kings. I counted every coin of it for each of them. The twelfth has never asked me how much there is. He only looks up.',
      'You\'ll have seen the statues on the royal way. He had their heads taken off. Don\'t bring it up with him.',
      'When you want to go home, the king\'s wind blows east of here. It only blows down.',
    ],
    stall: (ctx, t) => drawHoardStall(ctx, t),
    person: (ctx, t, time) => drawHoardKeeper(ctx, t, time),
    color: '255, 200, 110',
  },
  king: {
    name: 'The usurper king',
    near: 5, // you talk to him from the foot of his hoard
    tall: 168,
    greeting: 'Come closer, little one. It has been long since anything flew up here that wasn\'t afraid of me.',
    talk: [
      'You see the gate above my hall? I was on the other side of it once. I carried the stars of the celestial realm to their places, every evening, for a thousand years.',
      'I said that one who carries the stars could as well rule them. They took my name, broke my halo and threw me out. I fell for nine days, and the sky broke where I went through it.',
      'The dragons had a king. He was old, and he laughed when I asked him for shelter. Now I lie where he lay. They call me a usurper when they think I sleep.',
      'Pieces of the realm fell with me: star shards. They lie in the thick of the ruins below, where I can\'t reach them. No great dragon can. But a small bird could slip in.',
      'Bring them to me. I pay better than anyone under the gate. And if your alchemists can make a celestial crown, a true one, I\'ll open my hoard for it.',
      'What I want them for? A key, little one. Every gate has a key. Now go, you stand in my light.',
    ],
    stall: (ctx, t) => drawKingsHoard(ctx, t),
    person: (ctx, t, time) => drawKing(ctx, t, time),
    color: '190, 200, 255',
  },
  bough: {
    name: 'Trader of the bough folk',
    greeting: 'You came up from below? On the outside? Sit down, sit down. What did you find on the way?',
    talk: [
      'Nobody climbs the tree from the ground any more. The boughs are far apart, and half of the dead branches out there aren\'t branches.',
      'I buy whatever the tree gives: golden sap, skyberries, eagle plumes, heartwood out of the hollow. And whatever your alchemists make of it.',
      'The eagles at our gate aren\'t wicked. They nest there, that\'s all, and you walked right through the nursery. When one draws in its wings, get out of the way.',
      'Go up by the hole in our roof, in the east, and you come to the high boughs. Over those is the storm hollow. Our young ones dare each other to put their heads in.',
      'The simurgh? She was here before the tree. She sits in her court at the very top, over the storm scholars. It takes wings and steady nerves, or a frog\'s legs: the boughs go up in the west. We send soup up for the old wolf who lives with her. The scholars spill half of it.',
      'If you\'ve had enough of climbing, step into the falling leaves by the west wall. They set you down as softly as a feather.',
    ],
    stall: (ctx, t, time) => drawBoughStall(ctx, t, time),
    person: (ctx, t, time) => drawBoughFolk(ctx, { x: t.x, y: t.y, dir: t.dir, home: t.home, pause: 1, step: 0, size: 1.1, robe: '#8a3f3a', sash: '#ffd86a', crest: '#6fd8cc', skin: '#a87450' }, time),
    color: '170, 230, 140',
  },
  simurgh: {
    name: 'The simurgh',
    near: 4, // you talk to her from the foot of her nest
    tall: 226,
    greeting: 'Little one. My scholars let few through, and you came through anyway. Rest. Nobody hunts here.',
    talk: [
      'I have seen the world end three times. Each time a seed was left over, and I carried it here in my beak. You\'re standing in the third.',
      'All birds come to this court sooner or later, to ask me who their king is. They cross seven valleys for it. Then I show them the pool over there, and they see.',
      'The storm scholars are my grandchildren\'s grandchildren. They study the old mystic arts, and nothing with wings likes the lessons. They\'re proud, they\'re loud, and they\'ve never let a dragon through. I\'m pleased you met them and lived.',
      'My old feathers lie about on the high perches. Take what you find. A physician once healed a prince with one. Two of them, with a storm in the cup, will heal nearly anything.',
      'The one who sits on the dragons\' throne sent me a messenger, asking for my wings. He thinks that\'s what the wind over us minds: wings. It minds what you want up there.',
      'If your alchemists can make a world seed, bring it to me. I\'m old, and there ought to be a fourth.',
    ],
    stall: (ctx, t) => drawSimurghNest(ctx, t),
    person: (ctx, t, time) => drawSimurgh(ctx, t, time),
    color: '255, 214, 120',
  },
  // An engineer from the brass harbour who builds the town's infrastructure (infra.js): their window
  // has a Build page instead of Sell (tradeMenu.js).
  constructor: {
    name: 'Constructor',
    menu: 'build',
    greeting: 'Ho there! Fresh from the brass harbour, with my tools and my plans. What shall we build?',
    talk: [
      'Up in the harbour we build everything out of brass and steam. Down here you\'ve got nothing but grass and an old stone!',
      'Give me the energy and I\'ll put up whatever this town needs. I\'m starting with an alchemist laboratory, right on that plot next to me.',
      'In a laboratory you can brew the mushrooms and herbs you find into potions, and make charms and lamps. The traders will pay good energy for those.',
      'It comes with three recipes. The rest you buy from the alchemists: there\'s one in every city, under a flask of light.',
      'Pearls and drake eggs make the strongest brews, but only a bigger laboratory can handle those. Come back and I\'ll upgrade it.',
      'Carrying a full bag around? Fall out there and it spills. Let me build you a good solid chest, and what you put in it stays put.',
    ],
    stall: (ctx, t, time) => drawWorkbench(ctx, t, time),
    person: (ctx, t, time) => drawConstructor(ctx, t, time),
    color: '232, 176, 96',
  },
  // Test mode only: a robed keeper in town who wakes every obelisk for you, so you can try out
  // the towers without travelling to each one first.
  keeper: {
    name: 'Obelisk keeper',
    testOnly: true,
    menu: 'obelisks',
    greeting: 'I keep the old stones. Shall I wake the obelisks for you?',
    talk: [
      'Four obelisks hold the old magic: the one here in town, which opens your soul, the forest obelisk in the village, the sunken obelisk under the lake, and the sky obelisk in the flying city.',
      'I can wake any of them from here. It\'s a trick only for testing, mind you.',
    ],
    stall: (ctx, t, time) => drawKeeperStones(ctx, t, time),
    person: (ctx, t, time) => drawKeeper(ctx, t, time),
    color: '190, 150, 255',
  },
};

// Kinds that are only there in Test mode stay hidden (and silent) in the normal game.
const present = (t) => !t.testOnly || progress.testMode;

export let traders = [];

// Called whenever a map is loaded (most maps have none).
export function setupTraders(level) {
  traders = (level.traders ?? []).map(([c, r, kind]) => ({
    x: c * TILE, y: r * TILE, home: c * TILE, kind, ...TRADER_KINDS[kind],
    reach: TRADER_KINDS[kind].near, dir: -1, near: false, sign: 0, // sign: how far the "Push up to talk" sign has faded in (0-1)
  }));
}

// Each frame: who's talking to the player. Returns the trader to trade with when the player
// pushes up beside one, otherwise null.
export function updateTraders(p, dt) {
  const b = boxOf(p);
  let used = null;
  for (const t of traders) {
    if (!present(t)) continue;
    if (t.meets && comeToMeet(t, p, dt)) used = t;
    t.near = Math.abs(p.x - t.x) < (t.reach ?? TRADE.near) * TILE && b.y < t.y && b.y + b.h > t.y - 3 * TILE;
    t.closeBy = Math.abs(p.x - t.x) < 11 * TILE && Math.abs(p.y - t.y) < 6 * TILE;
    if (t.near) t.dir = p.x < t.x ? -1 : 1;
    t.sign = Math.max(0, Math.min(1, t.sign + (t.near ? dt * 4 : -dt * 3)));
    if (t.near && input.pressed('enter')) used = t;
  }
  return used;
}

// The spirit guide glides up to a player they haven't met yet (faster than you can run), and back to their
// place afterwards. One with `meetFrom` (the giant wolves' guard) only goes to somebody that near their post. Returns true once they're beside you, to start the conversation.
function comeToMeet(t, p, dt) {
  const F = t.meetFrom, off = (p.x - t.home) / TILE;
  const meet = t.meets() && (!F || (off > F[0] && off < F[1] && Math.abs(p.y - t.y) < 4 * TILE));
  const goal = meet ? p.x + (t.x < p.x ? -1 : 1) * (t.meetAt ?? TRADE.meetAt) * TILE : t.home;
  const way = goal - t.x, step = (meet ? TRADE.meetSpeed : TRADE.meetSpeed / 4) * dt;
  t.x += Math.max(-step, Math.min(step, way));
  t.moving = Math.abs(way) > step;
  if (t.moving) t.dir = Math.sign(way);
  return meet && p.onGround && Math.abs(way) <= step;
}

// Drawn behind the player, in world coordinates.
export function drawTraders(ctx, time) {
  for (const t of traders) {
    if (!present(t) || !onScreen(t.x, t.y, t.tall ? 330 : 80, t.tall ? 330 : 120)) continue;
    t.stall?.(ctx, t, time);
    t.person(ctx, t, time);
  }
}

// What glows beside them (the teachers' books), drawn over the dark of the caves and the sea.
export function drawTraderLights(ctx, time) {
  for (const t of traders) if (t.light && present(t) && onScreen(t.x, t.y, 100, 120)) t.light(ctx, t, time);
}

// The "Push up to talk" signs, drawn over everything else in the world (after the player).
export function drawTraderSigns(ctx) {
  for (const t of traders) if (present(t) && t.sign > 0 && onScreen(t.x, t.y, 100, t.tall ?? 200)) drawSign(ctx, t);
}

function drawSign(ctx, t) {
  ctx.save();
  ctx.globalAlpha = t.sign;
  ctx.font = 'bold 10px system-ui, sans-serif';
  const text = 'Push up to talk';
  const w = ctx.measureText(text).width + 22, h = 17;
  const x = t.x - w / 2, y = t.y - (t.tall ?? (t.testOnly ? 70 : 78)) - (1 - t.sign) * 5; // over the stall's roof, rising as it fades in
  ctx.fillStyle = 'rgba(14, 18, 34, 0.82)';
  ctx.strokeStyle = `rgba(${t.color}, 0.8)`;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = `rgb(${t.color})`; // a little up arrow
  ctx.beginPath(); ctx.moveTo(x + 8, y + 11.5); ctx.lineTo(x + 11.5, y + 5.5); ctx.lineTo(x + 15, y + 11.5); ctx.fill();
  ctx.fillStyle = '#f2efe6';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 18, y + h / 2 + 0.5);
  ctx.restore();
}

// A wooden stall with a leaf-thatched roof, baskets of forest goods and an empty egg nest.
function drawForestStall(ctx, t, time) {
  const x = t.x, y = t.y;
  // Posts
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - 38, y - 60, 4, 60); ctx.fillRect(x + 34, y - 60, 4, 60);
  // Thatched roof, two layers of leaves
  ctx.fillStyle = '#3f6e34';
  ctx.beginPath(); ctx.moveTo(x - 48, y - 54); ctx.quadraticCurveTo(x, y - 82, x + 48, y - 54); ctx.lineTo(x + 44, y - 48); ctx.lineTo(x - 44, y - 48); ctx.fill();
  ctx.fillStyle = '#5c9e4a';
  for (let i = 0; i < 8; i++) {
    const lx = x - 42 + i * 12, ly = y - 52 + Math.sin(time * 1.5 + i) * 0.6;
    ctx.beginPath(); ctx.ellipse(lx, ly, 7, 3.5, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  // Counter (the trader stands behind it, so it's drawn low and the trader shows above)
  ctx.fillStyle = '#7a5232';
  ctx.fillRect(x + 10, y - 20, 34, 20);
  ctx.fillStyle = '#9a6a3e';
  ctx.fillRect(x + 8, y - 22, 38, 4);
  ctx.fillRect(x - 44, y - 22, 26, 4);
  ctx.fillStyle = '#7a5232';
  ctx.fillRect(x - 42, y - 18, 22, 18);
  // Goods: a basket of berries, a basket of mushrooms, and an empty twig nest waiting for eggs
  ctx.fillStyle = '#a8803a';
  ctx.beginPath(); ctx.ellipse(x + 18, y - 25, 7, 4, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#b8304a';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + 14 + i * 2.8, y - 26 - (i % 2), 2, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#c8b090';
  ctx.beginPath(); ctx.arc(x - 36, y - 25, 3.5, Math.PI, 0); ctx.arc(x - 29, y - 24, 3, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#6a4a2a';
  ctx.beginPath(); ctx.ellipse(x + 35, y - 24, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath(); ctx.ellipse(x + 35, y - 25, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
  // An egg painted on the front of the counter
  ctx.fillStyle = '#c8d8e8'; ctx.beginPath(); ctx.ellipse(x + 27, y - 10, 4, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6a86a8'; ctx.beginPath(); ctx.arc(x + 26, y - 9, 1, 0, Math.PI * 2); ctx.arc(x + 28.5, y - 12, 0.9, 0, Math.PI * 2); ctx.fill();
}

// A brass-and-iron kiosk with a striped awning, a pair of scales and a pearl on its counter.
function drawSteamStall(ctx, t, time) {
  const x = t.x, y = t.y;
  ctx.fillStyle = '#2e3038'; // iron posts
  ctx.fillRect(x - 40, y - 62, 4, 62); ctx.fillRect(x + 36, y - 62, 4, 62);
  // Striped awning
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#e8dcc0' : '#b8473a';
    ctx.beginPath(); ctx.moveTo(x - 46 + i * 11.5, y - 64); ctx.lineTo(x - 46 + (i + 1) * 11.5, y - 64);
    ctx.lineTo(x - 46 + (i + 1) * 11.5, y - 54); ctx.arc(x - 46 + (i + 0.5) * 11.5, y - 54, 5.75, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = '#c89b4a'; ctx.fillRect(x - 47, y - 66, 94, 3);
  // Counter
  ctx.fillStyle = '#4a4e58'; ctx.fillRect(x + 8, y - 20, 36, 20); ctx.fillRect(x - 44, y - 20, 26, 20);
  ctx.fillStyle = '#c89b4a'; ctx.fillRect(x + 6, y - 22, 40, 3); ctx.fillRect(x - 46, y - 22, 30, 3);
  ctx.fillStyle = '#8a6a30';
  for (const rx of [x + 12, x + 40, x - 40, x - 22]) { ctx.beginPath(); ctx.arc(rx, y - 12, 1.5, 0, Math.PI * 2); ctx.fill(); }
  // Brass scales, tipping gently
  const tip = Math.sin(time * 1.2) * 2;
  ctx.fillStyle = '#c89b4a';
  ctx.fillRect(x + 25, y - 38, 2, 16);
  ctx.strokeStyle = '#c89b4a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 16, y - 37 + tip); ctx.lineTo(x + 36, y - 37 - tip); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 16, y - 31 + tip, 5, 1.5, 0, 0, Math.PI * 2); ctx.ellipse(x + 36, y - 31 - tip, 5, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 16, y - 37 + tip); ctx.lineTo(x + 16, y - 32 + tip); ctx.moveTo(x + 36, y - 37 - tip); ctx.lineTo(x + 36, y - 32 - tip); ctx.stroke();
  ctx.fillStyle = '#f2ecf8'; ctx.beginPath(); ctx.arc(x + 36, y - 34 - tip, 2.2, 0, Math.PI * 2); ctx.fill();
  // A glass jar of pearls on the other counter
  ctx.fillStyle = 'rgba(180, 220, 230, 0.35)'; ctx.fillRect(x - 38, y - 36, 12, 14);
  ctx.fillStyle = '#c89b4a'; ctx.fillRect(x - 39, y - 38, 14, 3);
  ctx.fillStyle = '#ece4f4';
  for (const [px, py] of [[-35, -25], [-30, -25], [-33, -29], [-28, -29]]) { ctx.beginPath(); ctx.arc(x + px, y + py, 2, 0, Math.PI * 2); ctx.fill(); }
  // A brass plate on the counter with a pearl in a shell
  ctx.fillStyle = '#2e3038'; ctx.fillRect(x + 17, y - 17, 20, 13);
  ctx.strokeStyle = '#c89b4a'; ctx.lineWidth = 1; ctx.strokeRect(x + 17, y - 17, 20, 13);
  ctx.fillStyle = '#c8b090'; ctx.beginPath(); ctx.arc(x + 27, y - 7, 6, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f2ecf8'; ctx.beginPath(); ctx.arc(x + 27, y - 9, 2.5, 0, Math.PI * 2); ctx.fill();
}

// A counter of green marble under a giant clam's shell, with pearls of light hanging from it.
function drawDeepStall(ctx, t, time) {
  const x = t.x, y = t.y;
  ctx.fillStyle = '#d8a848'; ctx.fillRect(x - 41, y - 62, 5, 62); ctx.fillRect(x + 36, y - 62, 5, 62);
  ctx.fillStyle = '#b4e4de'; ctx.beginPath(); ctx.moveTo(x - 54, y - 56); ctx.quadraticCurveTo(x - 40, y - 88, x, y - 92); ctx.quadraticCurveTo(x + 40, y - 88, x + 54, y - 56);
  for (let i = 0; i < 6; i++) ctx.arc(x + 45 - i * 18, y - 56, 9, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = '#5fa8b2'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 18, y - 50); ctx.quadraticCurveTo(x + i * 13, y - 78, x + i * 4, y - 91); ctx.stroke(); }
  ctx.fillStyle = '#2f6a7c'; ctx.fillRect(x + 12, y - 20, 34, 20); ctx.fillRect(x - 46, y - 20, 28, 20);
  ctx.fillStyle = '#d8a848'; ctx.fillRect(x + 10, y - 23, 38, 4); ctx.fillRect(x - 48, y - 23, 32, 4);
  // A scale, black pearls and a jar of lantern kelp
  ctx.fillStyle = '#2fa89a'; ctx.beginPath(); ctx.ellipse(x - 38, y - 30, 7, 8, 0.2, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#3a2c66'; ctx.beginPath(); ctx.arc(x + 17 + i * 6, y - 26, 3, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#d8ccff'; ctx.fillRect(x + 16 + i * 6, y - 28, 1.5, 1.5); }
  for (const [dx, i] of [[-27, 0], [0, 1], [27, 2]]) {
    const by = y - 42 + (i % 2) * 5 + Math.sin(time * 1.3 + i) * 1.5;
    ctx.fillStyle = 'rgba(255, 236, 170, 0.25)'; ctx.beginPath(); ctx.arc(x + dx, by, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff4d0'; ctx.beginPath(); ctx.arc(x + dx, by, 3, 0, Math.PI * 2); ctx.fill();
  }
}

// A stone counter under a canopy of hide on two carved posts: ore in trays, a pair of scales, a lantern.
function drawDwarfStall(ctx, t, time) {
  const x = t.x, y = t.y;
  ctx.fillStyle = '#5c5866'; ctx.fillRect(x - 42, y - 62, 7, 62); ctx.fillRect(x + 35, y - 62, 7, 62);
  ctx.fillStyle = '#b88a40'; for (const px of [x - 43, x + 34]) { ctx.fillRect(px, y - 48, 9, 3); ctx.fillRect(px, y - 14, 9, 3); }
  ctx.fillStyle = '#7a2e3a'; ctx.beginPath(); ctx.moveTo(x - 50, y - 56); ctx.lineTo(x - 38, y - 72); ctx.lineTo(x + 38, y - 72); ctx.lineTo(x + 50, y - 56);
  for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(x + 40 - i * 20, y - 48, x + 30 - i * 20, y - 56);
  ctx.fill();
  ctx.fillStyle = '#e0b050'; ctx.fillRect(x - 38, y - 73, 76, 3);
  ctx.fillStyle = '#6a6474'; ctx.fillRect(x + 12, y - 20, 34, 20); ctx.fillRect(x - 46, y - 20, 28, 20);
  ctx.fillStyle = '#8c8696'; ctx.fillRect(x + 10, y - 23, 38, 4); ctx.fillRect(x - 48, y - 23, 32, 4);
  // Trays of opals and moonsilver
  ctx.fillStyle = '#ff7a3a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x - 42 + i * 6, y - 26 - (i % 2), 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#c8dcf4'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 15 + i * 7, y - 23); ctx.lineTo(x + 18 + i * 7, y - 31); ctx.lineTo(x + 22 + i * 7, y - 23); ctx.fill(); }
  // A lantern swinging from the canopy
  const sw = Math.sin(time * 1.4) * 1.5;
  ctx.fillStyle = 'rgba(255, 190, 100, 0.25)'; ctx.beginPath(); ctx.arc(x + 26 + sw, y - 44, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b88a40'; ctx.fillRect(x + 22 + sw, y - 50, 8, 2); ctx.fillStyle = '#ffd88a'; ctx.fillRect(x + 23 + sw, y - 48, 6, 7);
}

// The obelisk keeper: four little rune stones beside them, one for each obelisk, glowing in its
// school's colour once it's awake (the town one gold).
const KEEPER_STONES = [['town', '255, 215, 120'], ['nature', '160, 255, 130'], ['water', '120, 220, 255'], ['skies', '240, 220, 140']];
function drawKeeperStones(ctx, t, time) {
  KEEPER_STONES.forEach(([id, color], i) => {
    const x = t.x + 18 + i * 9 + (i > 1 ? 4 : 0), y = t.y, h = 12 + (i % 2) * 4, awake = progress.obelisks[id];
    ctx.fillStyle = '#6a6478';
    ctx.beginPath(); ctx.moveTo(x - 3.5, y); ctx.lineTo(x - 2.5, y - h); ctx.lineTo(x, y - h - 3); ctx.lineTo(x + 2.5, y - h); ctx.lineTo(x + 3.5, y); ctx.fill();
    const glow = awake ? 0.7 + 0.3 * Math.sin(time * 3 + i) : 0.25;
    ctx.fillStyle = `rgba(${color}, ${glow})`;
    ctx.fillRect(x - 1, y - h + 3, 2, 4);
    if (awake) {
      ctx.fillStyle = `rgba(${color}, 0.18)`;
      ctx.beginPath(); ctx.arc(x, y - h + 5, 6, 0, Math.PI * 2); ctx.fill();
    }
  });
}

// A tall figure in a violet hooded robe, leaning on a staff with a floating crystal.
function drawKeeper(ctx, t, time) {
  const x = t.x, y = t.y, d = t.dir, bob = Math.sin(time * 2) * 0.8;
  // Staff, in front of them
  const sx = x + d * 11;
  ctx.fillStyle = '#5a3e2a'; ctx.fillRect(sx - 1.2, y - 46, 2.4, 46);
  ctx.fillStyle = 'rgba(200, 160, 255, 0.25)';
  ctx.beginPath(); ctx.arc(sx, y - 52 + bob, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8c0ff';
  ctx.beginPath(); ctx.moveTo(sx, y - 58 + bob); ctx.lineTo(sx + 3.5, y - 52 + bob); ctx.lineTo(sx, y - 46 + bob); ctx.lineTo(sx - 3.5, y - 52 + bob); ctx.fill();
  // Robe
  ctx.fillStyle = '#4a3470';
  ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x - 7, y - 30); ctx.quadraticCurveTo(x, y - 38, x + 7, y - 30); ctx.lineTo(x + 10, y); ctx.fill();
  ctx.fillStyle = '#6a4c9a'; ctx.fillRect(x - 1, y - 30, 2, 30); // a lighter seam
  ctx.fillStyle = '#c8a24a'; ctx.fillRect(x - 7, y - 20, 14, 2); // golden sash
  // Hood with a shadowed face and two glowing eyes
  ctx.fillStyle = '#3a2858';
  ctx.beginPath(); ctx.arc(x, y - 38, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 7, y - 40); ctx.lineTo(x - d * 2, y - 49); ctx.lineTo(x + 7, y - 40); ctx.fill();
  ctx.fillStyle = '#140e22';
  ctx.beginPath(); ctx.ellipse(x + d * 2.5, y - 37, 4.5, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e0ccff';
  ctx.fillRect(x + d * 2.5 - 2.5, y - 38, 1.6, 1.6); ctx.fillRect(x + d * 2.5 + 1, y - 38, 1.6, 1.6);
  // Hand on the staff
  ctx.fillStyle = '#4a3470';
  ctx.beginPath(); ctx.ellipse(x + d * 7, y - 27, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8a890'; ctx.beginPath(); ctx.arc(sx, y - 27, 2, 0, Math.PI * 2); ctx.fill();
}

// The constructor's workbench: a drafting table with a blueprint pinned to it, a toolbox, a crate of
// gears and a little brass crane.
function drawWorkbench(ctx, t, time) {
  const x = t.x, y = t.y, BRASS = '#c89b4a', IRON = '#2e3038';
  // Crane: a mast, an arm, and a hook swinging on a chain
  ctx.fillStyle = IRON; ctx.fillRect(x - 40, y - 70, 4, 70);
  ctx.fillRect(x - 40, y - 70, 34, 3);
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - 38, y - 56); ctx.lineTo(x - 22, y - 68); ctx.stroke();
  const sw = Math.sin(time * 1.3) * 2;
  ctx.strokeStyle = '#8a8a96'; ctx.beginPath(); ctx.moveTo(x - 10, y - 67); ctx.lineTo(x - 10 + sw, y - 46); ctx.stroke();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x - 10 + sw, y - 43, 3, -Math.PI / 2, Math.PI * 0.9); ctx.stroke();
  // Crate of gears
  ctx.fillStyle = '#8a6a3e'; ctx.fillRect(x - 32, y - 14, 18, 14);
  ctx.strokeStyle = '#5a4428'; ctx.lineWidth = 1; ctx.strokeRect(x - 32, y - 14, 18, 14);
  ctx.beginPath(); ctx.moveTo(x - 32, y - 14); ctx.lineTo(x - 14, y); ctx.stroke();
  ctx.fillStyle = BRASS;
  for (const [gx, gy, r] of [[-27, -16, 4], [-19, -17, 3]]) {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = time * 0.5 + (i * Math.PI) / 8, rr = i % 2 ? r * 0.75 : r; ctx.lineTo(x + gx + Math.cos(a) * rr, y + gy + Math.sin(a) * rr); }
    ctx.fill();
  }
  // Drafting table with a blueprint
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(x + 14, y - 22, 2, 22); ctx.fillRect(x + 38, y - 22, 2, 22);
  ctx.save(); ctx.translate(x + 27, y - 26); ctx.rotate(-0.25);
  ctx.fillStyle = '#7a5232'; ctx.fillRect(-16, -2, 32, 5);
  ctx.fillStyle = '#3a6ab0'; ctx.fillRect(-14, -12, 28, 11);
  ctx.strokeStyle = '#cfe2ff'; ctx.lineWidth = 0.7;
  ctx.strokeRect(-11, -10, 9, 7); ctx.beginPath(); ctx.moveTo(-2, -3); ctx.lineTo(3, -9); ctx.lineTo(8, -3); ctx.moveTo(4, -6); ctx.lineTo(11, -6); ctx.stroke();
  ctx.restore();
  // Toolbox
  ctx.fillStyle = '#b8473a'; ctx.fillRect(x + 44, y - 8, 14, 8);
  ctx.strokeStyle = IRON; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 47, y - 8); ctx.lineTo(x + 47, y - 11); ctx.lineTo(x + 55, y - 11); ctx.lineTo(x + 55, y - 8); ctx.stroke();
}

// An engineer in a leather apron and a brass helmet, a big wrench over the shoulder.
function drawConstructor(ctx, t) {
  const x = t.x, y = t.y, d = t.dir;
  drawFolk(ctx, { x, y, dir: d, pause: 1, step: 0, coat: '#6a4a2e' });
  ctx.fillStyle = '#a8784a'; ctx.fillRect(x - 4, y - 18, 8, 12); // apron
  ctx.fillStyle = '#c89b4a'; // helmet
  ctx.beginPath(); ctx.arc(x, y - 31, 6.5, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 8, y - 32, 16, 2);
  ctx.save(); ctx.translate(x - d * 6, y - 22); ctx.rotate(d * -0.7); // the wrench
  ctx.fillStyle = '#9aa0ac'; ctx.fillRect(-1.5, -16, 3, 16);
  ctx.beginPath(); ctx.arc(0, -17, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6a4a2e'; ctx.fillRect(-1.5, -22, 3, 5);
  ctx.restore();
}
