// The teachers: people in the cities of the world who teach spells for energy, and the spirit guide in the
// soul palace, who teaches the temple's own. They're kinds of trader (traders.js), whose window has a Learn
// page (tradeMenu.js). What each one teaches, and for how much, is in lessons.js; here are their words and looks.
//
// `light` is drawn over the dark of the deep, so they can be found there.
//
// The guide has two extras: `meets()` is true until you've met, and then they glide up to you as soon as you
// enter the palace and open the conversation themselves; `intro` is what they say then, one page at a time.
import { progress } from './progress.js';
import { drawVillager } from './village.js';
import { drawSkyFolk } from './skyCity.js';
import { drawFolk } from './steamCity.js';
import { drawMerfolk } from './seaCity.js';
import { drawDwarf } from './dwarfCity.js';
import { drawDeepFolk } from './deepCity.js';
import { drawBoughFolk } from './giantTree.js';
import { drawFlameKeeper } from './dragonKingdom.js';
import { drawGiantWolf } from './wolfArt.js';

const TAU = Math.PI * 2;
const NATURE = '150, 220, 110', WATER = '110, 190, 255', SKIES = '240, 210, 130', SOUL = '200, 180, 255';

// A teacher's mark, over the shoulder of every one of them: an open book hovering in the light of their school.
function drawBook(ctx, x, y, color, time) {
  const by = y + Math.sin(time * 1.7 + x) * 2.5, pulse = 0.5 + 0.5 * Math.sin(time * 2.2 + x);
  const g = ctx.createRadialGradient(x, by, 0, x, by, 18);
  g.addColorStop(0, `rgba(${color}, ${0.4 + 0.2 * pulse})`); g.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - 18, by - 18, 36, 36);
  for (const d of [-1, 1]) {
    ctx.fillStyle = '#5a3a2a';
    ctx.beginPath(); ctx.moveTo(x, by + 4); ctx.lineTo(x + d * 9.5, by + 1); ctx.lineTo(x + d * 9.5, by - 6); ctx.lineTo(x, by - 3); ctx.fill();
    ctx.fillStyle = '#f6f0dc';
    ctx.beginPath(); ctx.moveTo(x, by + 2.5); ctx.quadraticCurveTo(x + d * 4, by - 1.5, x + d * 8.5, by); ctx.lineTo(x + d * 8.5, by - 7); ctx.quadraticCurveTo(x + d * 4, by - 8.5, x, by - 4.5); ctx.fill();
    ctx.fillStyle = `rgba(${color}, 0.95)`;
    ctx.fillRect(x + d * 5 - 2, by - 5.5, 4, 1); ctx.fillRect(x + d * 5 - 2, by - 3.2, 4, 1);
  }
  for (let i = 0; i < 3; i++) { // letters of light rising from the pages
    const k = (time * 0.5 + i / 3) % 1;
    ctx.fillStyle = `rgba(${color}, ${1 - k})`;
    ctx.fillRect(x - 6 + i * 5 + Math.sin(time * 2 + i) * 1.5, by - 8 - k * 14, 1.8, 1.8);
  }
}
const book = (color, dx = 20, dy = 40) => (ctx, t, time) => drawBook(ctx, t.x + dx, t.y - dy, color, time);

export const TEACHER_KINDS = {
  guide: {
    name: 'Spirit guide',
    menu: 'learn',
    near: 1.8, // the lotus and the soul obelisk aren't far
    meets: () => !progress.metGuide,
    met: () => { progress.metGuide = true; },
    intro: [
      'There you are. Don\'t be afraid: I have been here for as long as you have. I am the guide of your soul, and this is your soul palace.',
      'Push up at the obelisk in its heart, and your energy raises the temple and the towers around it. The greater they stand, the greater the spells your soul can hold.',
      'But a strong soul knows no spell by itself. Each one has to be taught, and a teacher asks for energy in return.',
      'The temple\'s own spells you can learn from me: fire to throw, wounds to mend, a leap as high as the clouds. Let the temple grow, then come and talk to me.',
      'The spells of nature, water and the skies are kept by teachers in the cities of the world. Raise a school\'s towers here, then find who teaches it. Look for an open book of light beside them.',
      'Two of them live in the forest village, west of your town. For the others, your spellbook knows in which city to look. Go well. I am always here.',
    ],
    greeting: 'Welcome back to yourself. Shall we see what your soul is ready for?',
    talk: [
      'The temple and the towers make your soul strong enough to hold a spell. Then someone has to teach it to you, for energy.',
      'I teach the temple\'s own spells. Each needs the temple at a certain level: push up at the soul obelisk to raise it.',
      'The spells of nature, water and the skies are taught in the cities of the world. A school\'s level is the levels of all its towers added up.',
      'Your spellbook shows what every spell needs, and in which city its teacher lives. They keep an open book of light beside them.',
    ],
    light: book(SOUL, 22, 44),
    person: (ctx, t, time) => drawGuide(ctx, t, time),
    color: SOUL,
  },
  sage: {
    name: 'Forest sage',
    menu: 'learn',
    near: 2.4,
    greeting: 'Hush, and listen. The forest is speaking. Do you want to learn what it says?',
    talk: [
      'Every beast lends its shape to one who asks politely. The mouse was the first to teach me. Small feet, big secrets.',
      'There are tunnels west of here that only a mouse can pass. Past the hill, the deepwood. Take the wolf\'s teeth with you.',
      'Wake the forest obelisk and raise nature towers in your soul. I can\'t pour a lake into a cup.',
      'Pale, crumbling soil: that\'s loose ground. In the woods, just west of here, it goes all the way down to the dwarves. It takes a mole to dig there, and only the dwarves know that shape. You\'ll have to walk to them once, the long way.',
      'The great thorns I never mastered. One of us went up to the sky city to tend its garden, and she did.',
    ],
    light: book(NATURE),
    person: (ctx, t, time) => drawVillager(ctx, { x: t.x, y: t.y, dir: t.dir, size: 1.25, pause: 1, step: 0, home: t.x, hood: '#e4dcb4', cloak: '#3a6a3a' }, time),
    color: NATURE,
  },
  fisher: {
    name: 'Old lake fisher',
    menu: 'learn',
    near: 2.2,
    greeting: 'Sit, sit. The fish aren\'t biting, so I\'ve time for a pupil.',
    talk: [
      'Forty years I fished the lake past the town. One day I got tired of waiting and went in to ask the fish myself.',
      'There\'s an old temple down there, and an obelisk that still remembers the water magic. You can reach it on one breath. Wake it first.',
      'As a fish you\'ll never run out of breath. Swim deep enough under the sea and you\'ll find a whole city. They know far more than I do.',
      'If you\'d rather keep your hands, the folk of the brass harbour have a trick for breathing down there.',
    ],
    stall: (ctx, t, time) => drawRod(ctx, t, time),
    light: book(WATER, 24, 40),
    person: (ctx, t, time) => drawVillager(ctx, { x: t.x, y: t.y, dir: t.dir, size: 1.15, pause: 1, step: 0, home: t.x, hood: '#4a7aa0', cloak: '#35506a' }, time),
    color: WATER,
  },
  windsage: {
    name: 'Sage of the winds',
    menu: 'learn',
    near: 3,
    greeting: 'You came up here without wings? Then you have already begun. What shall the wind teach you?',
    talk: [
      'The wind carries whoever doesn\'t fight it. First it lifts a wave of light, then a raven, then you.',
      'The sky obelisk stands on the plaza. Wake it, raise sky towers in your soul, and the wind will know your name.',
      'Lightning and whirlwinds we leave to the engineers of the brass harbour. They have no respect for the sky, but they do have copper.',
      'The highest art of the skies is to be a dragon. Only dragons teach it. They live at the top of the world, and they don\'t come down.',
    ],
    light: book(SKIES, 22, 46),
    person: (ctx, t, time) => drawSkyFolk(ctx, { x: t.x, y: t.y, dir: t.dir, pause: 1, step: 0, phase: 1, robe: '#cfe0f2', sash: '#d8b040' }, time),
    color: SKIES,
  },
  gardener: {
    name: 'Gardener of thorns',
    menu: 'learn',
    near: 2.4,
    greeting: 'Careful where you step! That one bites. Oh, you came to learn?',
    talk: [
      'I was born in the forest village. The sky people had a garden and nobody who could make it grow, so I climbed up here with a sack of seeds.',
      'A bramble is only a rose that has made up its mind. Ask it firmly and it will stand as a wall.',
      'And thorns can fly, if you teach them whom to look for. That takes the strongest nature towers you can raise.',
    ],
    stall: (ctx, t, time) => drawBramblePot(ctx, t, time),
    light: book(NATURE, 22, 44),
    person: (ctx, t, time) => drawVillager(ctx, { x: t.x, y: t.y, dir: t.dir, size: 1.2, pause: 1, step: 0, home: t.x, hood: '#b05a7a', cloak: '#4a6a3a' }, time),
    color: NATURE,
  },
  engineer: {
    name: 'Storm engineer',
    menu: 'learn',
    near: 3,
    greeting: 'Don\'t touch the coil! Well, now you know. Here to learn how the trick works?',
    talk: [
      'Magic, they call it. Air in a bubble, light in a globe, a cloak that bends the rays around you: that\'s engineering without the rivets.',
      'Going down into the sea under us? Take air and a light. Mind you, what lives down there comes to a light.',
      'Lightning always takes the shortest way. I just tell it where that is. You\'ll need strong sky towers for that one.',
      'It travels well in water, lightning. Ask a shark, if you can find one that has met me. Stone is another matter: throw it at a rockmaw and you only amuse it.',
      'And a whirlwind is a propeller with the propeller left out. Lost two airships working that out.',
    ],
    stall: (ctx, t, time) => drawCoil(ctx, t, time),
    light: book(SKIES, 22, 42),
    person: (ctx, t) => drawFolk(ctx, { x: t.x, y: t.y, dir: t.dir, pause: 1, step: 0, coat: '#5a3a6a' }),
    color: SKIES,
  },
  tidesinger: {
    name: 'Tide singer',
    menu: 'learn',
    near: 2, // you swim past: pushing up nearby shouldn't open the window by accident
    greeting: 'You swam past the sharks to hear me sing? Then I will sing slowly, so you can learn it.',
    talk: [
      'Every creature of the sea has a song. Sing it well enough and you wear its shape.',
      'The lanternfish sings the quietest of all, and nobody ever hears it leave. The squid\'s song is all elbows.',
      'East of here the floor is split. Our cousins live at the bottom of that dark. If you go, learn to see without a light.',
      'They know how to still the water to ice, and how to make it turn. I only know how to make it rise.',
    ],
    light: book(WATER, 26, 52),
    person: (ctx, t, time) => drawMerfolk(ctx, { x: t.x, y: t.y - 26, dir: t.dir, pause: 1, t: time, tail: ['#7a5aa8', '#a88ad8'], skin: '#b8c8e0', hair: '#e0e8f0', spear: false }),
    color: WATER,
  },
  runesmith: {
    name: 'Runesmith',
    menu: 'learn',
    near: 2.4,
    greeting: 'Hm! Soft hands. Never mind, the hammer sorts that out. What\'ll it be?',
    talk: [
      'A rune is a word that stays where you put it. Put the right one in a stone and the stone gets up and walks.',
      'The golem is slow and it can\'t jump. It doesn\'t need to. Let them come to you.',
      'Who do you think dug the first of our halls? Not us. The giant moles did, and we moved in behind them. Learn that shape, and loose ground opens for you like a door.',
      'The mole\'s great cousin swims in the lava as if it were a bath. I can carve you that shape too, once your nature towers add up to ten.',
    ],
    stall: (ctx, t, time) => drawRuneStone(ctx, t, time),
    light: book(NATURE, 24, 40),
    person: (ctx, t) => drawDwarf(ctx, { x: t.x, y: t.y, dir: t.dir, pause: 1, step: 0, coat: '#3a5a4a', beard: '#d8d4dc', helm: false, tool: 'pick' }),
    color: '255, 190, 110',
  },
  seer: {
    name: 'Seer of the still water',
    menu: 'learn',
    near: 2,
    greeting: 'I saw you arrive, long before you set out. You will want to learn something. You always do.',
    talk: [
      'Up there the water is always moving. Down here we learned to make it stop. Whatever is in it stops too.',
      'And when still water wakes, it turns. Slowly, then not slowly. Stand well away from the middle.',
      'The Heart of the Sea holds this city\'s breath for it. While its light reaches you, you may rest.',
    ],
    light: book(WATER, 26, 56),
    person: (ctx, t, time) => drawDeepFolk(ctx, { x: t.x, y: t.y - 24, dir: t.dir, t: time, pause: 1, robe: '#2f6a8a', skin: '#c8d8f0', staff: true }),
    color: '120, 245, 225',
  },
  shaman: {
    name: 'Shaman of the bough folk',
    menu: 'learn',
    near: 2.2,
    greeting: 'The tree told me somebody was climbing. It also told me how often you fell. Sit by my drum.',
    talk: [
      'A leaf falls from the top of the tree and is never hurt. It doesn\'t fight the fall. That is the whole secret of the Feather leap.',
      'My grandmother was a frog every summer. She climbed from the roots to the high boughs before breakfast, and nothing dared to bite her twice.',
      'As a frog you may fall a long way and laugh about it. Not from the top of the tree. Grandmother tried.',
      'Every creature will walk with you for a while, if your soul is green enough. A bat asks for little. A storm scholar wants to see nature towers as tall as this tree.',
      'The tree doesn\'t care for sky magic. Waves of light and lightning run off its creatures like rain, and the old mystic arts up there were made to bring wings down. Come on foot, little one, and bring a good blade.',
      'A tamed creature is a guest, not a servant. When the charm fades it goes home. Some guests don\'t come at all: the old bear in the amber den, for one.',
    ],
    stall: (ctx, t, time) => drawDrum(ctx, t, time),
    light: book(NATURE, 22, 46),
    person: (ctx, t, time) => drawShaman(ctx, t, time),
    color: NATURE,
  },
  // Teaches no spell but a language (languages.js): the giant wolves', who guard the wolfwood (wolfFolk.js).
  greymuzzle: {
    name: 'Greymuzzle, the old wolf',
    menu: 'learn',
    near: 3,
    tall: 116,
    greeting: 'Don\'t run. I\'m too old to chase you, and we\'re both guests here. Sit.',
    talk: [
      'I was born in the wolfwood, west of this tree. I kept the border there for twenty winters. Then my teeth went, and the simurgh sent two eagles to fetch me. I kept my eyes shut the whole way up.',
      'She collects old things that remember. The bough folk send up soup. It\'s a good court to be old in.',
      'My pack guards a den, and behind the den an old road into the caves. Don\'t try to fight your way in. Don\'t try to run, or fly. Better than you have tried, and I buried what was left.',
      'They aren\'t cruel. They just can\'t understand a word you say. All they hear is squeaking, and what squeaks is supper.',
      'I can teach you our tongue. It takes no towers and no temple, only patience, and something for the soup.',
      'When you speak it, go to the guard at the standing stones first, and let them talk to you. Walk past a guard without a word and no language in the world will help you.',
    ],
    stall: (ctx, t) => drawWolfRug(ctx, t),
    light: (ctx, t, time) => drawBook(ctx, t.x - t.dir * 50, t.y - 64, '170, 215, 255', time), // over the tail, clear of the snout
    person: (ctx, t, time) => drawGiantWolf(ctx, { x: t.x, y: t.y, dir: t.dir, look: 'old', pose: 'sit', step: 0 }, time),
    color: '170, 215, 255',
  },
  elder: {
    name: 'Keeper of the first flame',
    menu: 'learn',
    near: 3.6,
    tall: 104,
    greeting: 'Small, and warm, and it wants to learn. Good. The last one who asked me was a king.',
    talk: [
      'The serpent dragon rides the wind and never tires. Learn that shape first. It forgives mistakes.',
      'The other shape is mine. Heavy, old, and full of fire. Your soul must be all sky to hold it: three towers, each as high as it can go.',
      'The sky folk swing a pretty little blade of light. Ours is cut from a whole storm. Seventeen levels of sky towers, and your arm will be strong enough to lift it.',
      'Between the two shapes there is the rain of fire. We used it once, over the ruins below. That is why they are ruins.',
      'I don\'t need your energy, little one. But what costs nothing is forgotten by the evening.',
    ],
    light: book(SKIES, -52, 58),
    person: (ctx, t, time) => drawFlameKeeper(ctx, t, time),
    color: '255, 170, 90',
  },
};

// The guide: a tall, hovering figure of pale light with a trailing veil, a crescent halo and closed eyes.
function drawGuide(ctx, t, time) {
  const y = t.y - 7 + Math.sin(time * 1.4) * 3, pulse = 0.5 + 0.5 * Math.sin(time * 1.8), sway = Math.sin(time * 1.1) * 3;
  ctx.save();
  ctx.translate(t.x, y);
  const g = ctx.createRadialGradient(0, -28, 4, 0, -28, 48);
  g.addColorStop(0, `rgba(225, 210, 255, ${0.45 + 0.12 * pulse})`); g.addColorStop(1, 'rgba(170, 140, 255, 0)');
  ctx.fillStyle = g; ctx.fillRect(-48, -76, 96, 96);
  ctx.scale(t.dir, 1);
  // The halo, a thin crescent behind the head, with three motes going round it
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.9)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, -48, 12, 0.75 * Math.PI, 2.25 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#fff6d8';
  for (let i = 0; i < 3; i++) { const a = time * 0.8 + (i * TAU) / 3; ctx.beginPath(); ctx.arc(Math.cos(a) * 17, -48 + Math.sin(a) * 17, 1.4, 0, TAU); ctx.fill(); }
  // The robe, thinning into wisps instead of feet
  const robe = ctx.createLinearGradient(0, -42, 0, 6);
  robe.addColorStop(0, '#f4eeff'); robe.addColorStop(0.55, '#b9a4f4'); robe.addColorStop(1, 'rgba(120, 90, 220, 0)');
  ctx.fillStyle = robe;
  ctx.beginPath(); ctx.moveTo(-5, -41); ctx.quadraticCurveTo(-9, -20, -13 - sway, 2); ctx.quadraticCurveTo(-7 - sway, -4, -3 - sway * 0.5, 6);
  ctx.quadraticCurveTo(2, -4, 6 - sway * 0.5, 4); ctx.quadraticCurveTo(9, -4, 11 - sway, 0); ctx.quadraticCurveTo(8, -20, 5, -41); ctx.fill();
  ctx.fillStyle = 'rgba(255, 235, 180, 0.9)'; ctx.fillRect(-6, -28, 12, 1.6);
  // Sleeves, hands held together round a small flame
  ctx.strokeStyle = '#d8caff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -37); ctx.quadraticCurveTo(-2, -27, 8, -26); ctx.moveTo(4, -37); ctx.lineTo(9, -27); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = `rgba(160, 235, 255, ${0.7 + 0.3 * pulse})`;
  ctx.beginPath(); ctx.moveTo(12, -38 - pulse * 2); ctx.quadraticCurveTo(16, -31, 12, -28); ctx.quadraticCurveTo(8, -31, 12, -38 - pulse * 2); ctx.fill();
  // Head, veil and closed eyes
  ctx.fillStyle = 'rgba(190, 170, 250, 0.85)';
  ctx.beginPath(); ctx.moveTo(5, -54); ctx.quadraticCurveTo(-8, -59, -8, -46); ctx.quadraticCurveTo(-9, -34, -15 - sway, -24); ctx.quadraticCurveTo(-4, -30, -2, -42); ctx.fill();
  ctx.fillStyle = '#fbf6ff'; ctx.beginPath(); ctx.ellipse(1, -47, 5.4, 6.4, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#6a58b0'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(0.2, -47.5, 1.4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.moveTo(5.4, -47.2); ctx.arc(4, -47.5, 1.4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.restore();
}

// ---- What stands beside each of them.

// A fishing rod stuck in the ground, its line swaying, and a basket.
function drawRod(ctx, t, time) {
  const x = t.x - 22, y = t.y, sway = Math.sin(time * 1.3) * 2;
  ctx.strokeStyle = '#7a5232'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 4, y); ctx.quadraticCurveTo(x, y - 34, x - 14, y - 52); ctx.stroke();
  ctx.strokeStyle = 'rgba(230, 240, 255, 0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - 14, y - 52); ctx.lineTo(x - 16 + sway, y - 22); ctx.stroke();
  ctx.fillStyle = '#d84a3a'; ctx.beginPath(); ctx.arc(x - 16 + sway, y - 21, 2.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#a8803a'; ctx.fillRect(x + 6, y - 9, 13, 9); ctx.fillStyle = '#7a5a28'; ctx.fillRect(x + 5, y - 10, 15, 2.5); ctx.fillRect(x + 6, y - 5, 13, 1);
}

// A big clay pot with a bramble that sways, and doesn't look friendly.
function drawBramblePot(ctx, t, time) {
  const x = t.x - 24, y = t.y, s = Math.sin(time * 1.2) * 2;
  ctx.strokeStyle = '#4a7a34'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.bezierCurveTo(x - 14, y - 26, x + 12 + s, y - 34, x - 4 + s, y - 48); ctx.moveTo(x + 1, y - 14); ctx.quadraticCurveTo(x + 10, y - 24, x + 10 + s, y - 34); ctx.stroke();
  ctx.fillStyle = '#dcd0a0';
  for (const [dx, dy, d] of [[-5, -23, -1], [4, -31, 1], [3, -40, 1], [8, -26, 1]]) { ctx.beginPath(); ctx.moveTo(x + dx, y + dy - 2); ctx.lineTo(x + dx + d * 6, y + dy); ctx.lineTo(x + dx, y + dy + 2); ctx.fill(); }
  ctx.fillStyle = '#d8507a'; for (const [dx, dy] of [[-4, -49], [10, -35]]) { ctx.beginPath(); ctx.arc(x + dx + s, y + dy, 3.4, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#b0643a'; ctx.beginPath(); ctx.moveTo(x - 9, y - 14); ctx.lineTo(x + 9, y - 14); ctx.lineTo(x + 6, y); ctx.lineTo(x - 6, y); ctx.fill();
  ctx.fillStyle = '#c87a4a'; ctx.fillRect(x - 10, y - 16, 20, 4);
}

// A copper coil on an iron foot, with a spark jumping from its ball now and then.
function drawCoil(ctx, t, time) {
  const x = t.x - 26, y = t.y;
  ctx.fillStyle = '#2e3038'; ctx.fillRect(x - 11, y - 6, 22, 6); ctx.fillRect(x - 3, y - 40, 6, 36);
  ctx.fillStyle = '#c87a3a'; for (let i = 0; i < 7; i++) ctx.fillRect(x - 8 + i * 0.6, y - 11 - i * 4, 16 - i * 1.2, 2.4);
  ctx.fillStyle = '#e0c070'; ctx.beginPath(); ctx.arc(x, y - 44, 6, 0, TAU); ctx.fill();
  const k = Math.floor(time * 12);
  if (k % 9 < 3) {
    ctx.strokeStyle = '#d8ecff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y - 50);
    for (let i = 1; i <= 4; i++) ctx.lineTo(x + ((k * 7 + i * 5) % 9) - 4 - i * 2, y - 50 - i * 5);
    ctx.stroke();
  }
}

// A standing stone with a rune that glows as if it breathed.
function drawRuneStone(ctx, t, time) {
  const x = t.x - 24, y = t.y;
  ctx.fillStyle = '#5c5866'; ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x - 9, y - 30); ctx.lineTo(x - 1, y - 37); ctx.lineTo(x + 8, y - 31); ctx.lineTo(x + 11, y); ctx.fill();
  ctx.fillStyle = '#6f6a7a'; ctx.beginPath(); ctx.moveTo(x - 9, y - 30); ctx.lineTo(x - 1, y - 37); ctx.lineTo(x + 1, y); ctx.lineTo(x - 11, y); ctx.fill();
  ctx.strokeStyle = `rgba(140, 255, 150, ${0.6 + 0.35 * Math.sin(time * 1.6)})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 9); ctx.moveTo(x, y - 25); ctx.lineTo(x + 5, y - 20); ctx.lineTo(x, y - 16); ctx.moveTo(x, y - 14); ctx.lineTo(x - 5, y - 10); ctx.stroke();
}

// The shaman's place: a painted drum on three legs, and a tree frog sitting on it.
function drawDrum(ctx, t, time) {
  const x = t.x - 34, y = t.y;
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3;
  for (const d of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(x + d * 0.7, y - 8); ctx.lineTo(x + d * 1.2, y); ctx.stroke(); }
  ctx.fillStyle = '#7a4a2c'; ctx.fillRect(x - 13, y - 24, 26, 17);
  ctx.strokeStyle = '#e8c070'; ctx.lineWidth = 1.5;
  ctx.beginPath(); for (let i = 0; i <= 6; i++) ctx[i ? 'lineTo' : 'moveTo'](x - 13 + i * 26 / 6, y - (i % 2 ? 9 : 21)); ctx.stroke();
  ctx.fillStyle = '#f0dfb8'; ctx.beginPath(); ctx.ellipse(x, y - 24, 13, 3.6, 0, 0, TAU); ctx.fill();
  const puff = 1 + 0.35 * Math.max(0, Math.sin(time * 2.4)); // its throat
  ctx.fillStyle = '#f2e88a'; ctx.beginPath(); ctx.ellipse(x + 4, y - 27, 3.6 * puff, 2.6 * puff, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#58b03c'; ctx.beginPath(); ctx.ellipse(x, y - 29, 7, 4.4, -0.25, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e0602a'; ctx.beginPath(); ctx.arc(x + 4, y - 33, 2.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1a1210'; ctx.fillRect(x + 3.6, y - 34, 1, 2.4);
}

// The old wolf's place: a woven rug, and a big bowl of soup, steaming.
function drawWolfRug(ctx, t) {
  const x = t.x, y = t.y;
  ctx.fillStyle = '#8c4038'; ctx.fillRect(x - 58, y - 3, 116, 4);
  ctx.fillStyle = '#e8c070'; for (let i = 0; i < 12; i++) ctx.fillRect(x - 54 + i * 9.6, y - 3, 4, 4);
  ctx.fillStyle = '#6a4630'; ctx.beginPath(); ctx.moveTo(x + 62, y - 13); ctx.lineTo(x + 90, y - 13); ctx.quadraticCurveTo(x + 88, y, x + 82, y); ctx.lineTo(x + 70, y); ctx.quadraticCurveTo(x + 64, y, x + 62, y - 13); ctx.fill();
  ctx.fillStyle = '#d8963c'; ctx.beginPath(); ctx.ellipse(x + 76, y - 13, 13, 2.6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#6fae58'; ctx.fillRect(x + 71, y - 14, 3, 1.5); ctx.fillRect(x + 79, y - 13.5, 3, 1.5);
}

// One of the bough folk in moss green, with antlers of twigs and a staff hung with leaves and a glowing seed.
function drawShaman(ctx, t, time) {
  const d = t.dir, x = t.x, y = t.y, sway = Math.sin(time * 1.6) * 1.2;
  drawBoughFolk(ctx, { x, y, dir: d, home: t.home ?? t.x, pause: 1, step: 0, size: 1.2, robe: '#3f6a3c', sash: '#e8c070', crest: '#9ce070', skin: '#8a5a3c' }, time);
  ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); ctx.lineCap = 'round';
  ctx.strokeStyle = '#c8a878'; ctx.lineWidth = 2.2;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(1 + s * 3, -40); ctx.quadraticCurveTo(1 + s * 9, -44, 1 + s * 9, -54); ctx.moveTo(1 + s * 7.5, -46); ctx.lineTo(1 + s * 13, -50); ctx.stroke(); }
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(13, -42); ctx.quadraticCurveTo(13, -54, 20, -53); ctx.quadraticCurveTo(25, -50, 21, -46); ctx.stroke();
  const g = ctx.createRadialGradient(20, -40, 0, 20, -40, 12), k = 0.6 + 0.25 * Math.sin(time * 2.5);
  g.addColorStop(0, `rgba(200, 255, 150, ${k})`); g.addColorStop(1, 'rgba(150, 230, 100, 0)');
  ctx.fillStyle = g; ctx.fillRect(8, -52, 24, 24);
  ctx.fillStyle = '#eaffc8'; ctx.beginPath(); ctx.arc(20 + sway * 0.4, -40, 2.8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7ac05a';
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(10 - i, -36 + i * 7, 4.5, 2, 0.8 + sway * 0.1, 0, TAU); ctx.fill(); }
  ctx.restore();
}
