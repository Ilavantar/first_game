// Languages: things you learn from a teacher for energy, like a spell, but that need no temple or towers. What you know
// is kept in progress.languages. Who teaches each, where, and the price are in lessons.js.
// To add one: a line in LANGUAGES in lessons.js, its look here, and a teacher (teachers.js) placed in the level data.
//
// Also the signs of the wolves' tongue, for whoever doesn't speak it: GLYPHS, strokes in a square from -1 to 1. On the
// canvas traceGlyph draws them, on a page (tradeMenu.js) glyphSvg.
import { LANGUAGES } from './lessons.js';
import { progress, spendEnergy } from './progress.js';

const LOOK = {
  wolf: {
    color: '170, 215, 255',
    about: 'Growls, ears and the set of a tail. Understand the giant wolves, and be understood.',
    icon: '<svg viewBox="0 0 24 24"><path d="M3 2l5 4h8l5-4-1 10-4 4-2 6h-4l-2-6-4-4zM8 10l1 2.500 2-.5zm8 0-3 2 2 .5z" fill-rule="evenodd"/></svg>',
    learned: 'You speak the wolves\' tongue now. Their guard keeps watch west of the great tree',
  },
};

export const knows = (id) => progress.languages[id] === true;
export const languagesOf = (teacher) => Object.entries(LANGUAGES).filter(([, l]) => l.teacher === teacher).map(([id, l]) => ({ id, ...l, ...LOOK[id] }));

// Pay for it. Returns why not, or null once it's learned.
export function learnLanguage(id) {
  const { price } = LANGUAGES[id];
  if (knows(id)) return 'You speak it already';
  if (!spendEnergy(price)) return `Needs ${price} energy (you have ${progress.energy})`;
  progress.languages[id] = true;
  return null;
}

// Each sign: lines, each a list of points; a single point is a dot.
export const GLYPHS = [
  [[[-0.8, -0.9], [-0.4, 0.9]], [[-0.1, -0.9], [0.3, 0.9]], [[0.6, -0.9], [1, 0.9]]],
  [[[-0.9, 0.8], [0, -0.9], [0.9, 0.8]], [[0, 0.2]]],
  [[[0.6, -0.9], [-0.5, -0.5], [-0.7, 0.3], [0, 0.9], [0.8, 0.6]], [[0.4, 0]]],
  [[[-0.9, -0.6], [-0.3, 0.7], [0.3, -0.6], [0.9, 0.7]], [[0, 0.95]]],
  [[[0, 0.9], [0, -0.2]], [[-0.8, -0.9], [0, -0.2], [0.8, -0.9]], [[0, -0.9]]],
  [[[-0.9, -0.2], [0.9, -0.2]], [[-0.5, -0.9], [-0.7, 0.9]], [[0.5, -0.9], [0.7, 0.9]]],
  [[[-0.6, -0.8]], [[0, -0.95]], [[0.6, -0.8]], [[-0.6, 0.5], [0, -0.3], [0.6, 0.5], [0, 0.9], [-0.6, 0.5]]],
  [[[-0.8, 0.9], [-0.8, -0.8], [0.2, -0.1], [0.9, -0.8]], [[0.3, 0.8]]],
  [[[0.7, -0.9], [-0.6, 0], [0.7, 0.9]], [[0.7, -0.3], [0.1, 0], [0.7, 0.3]]],
  [[[-0.9, 0.3], [-0.3, -0.7], [0, 0], [0.3, -0.7], [0.9, 0.3]], [[-0.3, 0.9], [0.3, 0.9]]],
];

export function traceGlyph(ctx, glyph, x, y, size) {
  const k = size / 2;
  ctx.lineWidth = size * 0.13; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const line of glyph) {
    ctx.moveTo(x + line[0][0] * k, y + line[0][1] * k);
    if (line.length === 1) ctx.lineTo(x + line[0][0] * k + 0.1, y + line[0][1] * k);
    for (const [px, py] of line.slice(1)) ctx.lineTo(x + px * k, y + py * k);
  }
  ctx.stroke();
}

const glyphSvg = (glyph) => `<svg viewBox="-1.3 -1.3 2.6 2.6" fill="none" stroke="currentColor" stroke-width=".26" stroke-linecap="round" stroke-linejoin="round"><path d="${
  glyph.map((line) => line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') + (line.length === 1 ? 'h.01' : '')).join('')}"/></svg>`;

// Lines of signs for a page, always the same ones: words of a few signs each.
export const signLines = () => [[3, 2, 4], [2, 4, 1, 3], [4, 3]].map((words, i) =>
  `<p class="signs" aria-label="Signs you can't read">${words.map((n, w) => `<span>${Array.from({ length: n }, (_, k) => glyphSvg(GLYPHS[(i * 7 + w * 3 + k * k + k * (i + 2)) % GLYPHS.length])).join('')}</span>`).join('')}</p>`);
