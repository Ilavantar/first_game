// The wolf who keeps watch at the border of the giant wolves' land (wolfLands.js): a kind of trader (traders.js) who
// neither buys nor teaches. If you don't speak the wolves' tongue, all you get is signs you can't read, over their head
// and in their window. If you do (languages.js), they come up to you and speak first, and then the pack lets you in
// for good: progress.friends.wolves.
// Walk past them unasked and they howl for the pack (giantWolves.js).
import { progress } from './progress.js';
import { knows, GLYPHS, traceGlyph } from './languages.js';
import { drawGiantWolf } from './wolfArt.js';
import { drawHowl } from './giantWolves.js';
import { intruding } from './wolfLands.js';

const COLOR = '170, 215, 255';
let howling = false; // someone is in their land who shouldn't be
export function updateWolfGuard(player) { howling = !!player && intruding(player); }

export const WOLF_KINDS = {
  wolfGuard: {
    name: 'Guard of the giant wolves',
    menu: 'none',
    near: 4.2,
    tall: 122,
    signs: () => !knows('wolf'),
    signsNote: 'You can\'t make out a single sign, but the growl is clear: not one step further. They say an old wolf lives in the court of the simurgh, at the very top of the great tree. Maybe they teach.',
    // They come up to you once you speak their tongue: from this far each side of their post (tiles), stopping this far from you.
    meets: () => knows('wolf') && !progress.friends.wolves,
    meetFrom: [-2, 9], meetAt: 2.7,
    met: () => {
      if (!knows('wolf') || progress.friends.wolves) return null;
      progress.friends.wolves = true;
      return 'The pack accepts you: the giant wolves will let you pass from now on';
    },
    intro: [
      'Not one step further, two-legs. This is... Wait. Your ears. Your shoulders. You are saying something. You are saying "good evening".',
      'Greymuzzle taught you, up at the top of the tree. I can hear it: you growl like an old wolf with no teeth. No two-legs has spoken to us in forty winters.',
      'Then hear the law. This forest is ours, and so is the den under the crag. Behind our leader a shaft goes down to the wolf road. It runs below the roots of the great tree, into the caves. We keep it shut.',
      'But whoever speaks to the pack like one of the pack may walk like one of the pack. They will know your scent. Go in, go down, come back. Nobody will touch you.',
    ],
    greeting: 'Good evening. Your accent is still terrible. Go on through.',
    talk: [
      'The den is due west, under the crag. The big black one in the throat of it is our leader. Step round her, not over her.',
      'The wolf road comes out in the worm galleries. Keep moving down there: what lives under that floor doesn\'t talk to anybody.',
      'The old bear in the amber den? He guards a way down too. We asked him once to share the watch. He fell asleep while we were talking.',
      'The shadow wolves in the deepwood are no kin of ours. They never learned to speak, only to shout.',
    ],
    light: (ctx, t, time) => { if (t.kind === 'wolfGuard' && !knows('wolf') && t.closeBy) drawSigns(ctx, t, time); },
    person: (ctx, t, time) => {
      const pose = howling ? 'howl' : t.moving ? 'run' : t.near && !knows('wolf') ? 'crouch' : knows('wolf') && progress.friends.wolves ? 'sit' : 'stand';
      drawGiantWolf(ctx, { x: t.x, y: t.y, dir: t.dir, look: 'guard', scale: 1.1, pose, step: t.x * 0.05 }, time);
      if (howling) drawHowl(ctx, t.x + t.dir * 46, t.y - 108, time);
    },
    color: COLOR,
  },
};

// A bubble of signs over their head, new ones every couple of seconds.
function drawSigns(ctx, t, time) {
  const beat = Math.floor(time / 2.2), k = (time / 2.2) % 1, show = Math.min(1, k * 6, (1 - k) * 8), n = 4 + (beat * 3) % 3;
  const w = n * 19 + 20, h = 33, x = t.x - w / 2, y = t.y - 166 - Math.sin(time * 2) * 2;
  ctx.save();
  ctx.fillStyle = 'rgba(14, 18, 34, 0.86)'; ctx.strokeStyle = `rgba(${COLOR}, 0.8)`; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 13); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(t.x + t.dir * 8 - 6, y + h - 0.5); ctx.lineTo(t.x + t.dir * 20, y + h + 11); ctx.lineTo(t.x + t.dir * 8 + 7, y + h - 0.5); ctx.fill();
  ctx.strokeStyle = `rgba(222, 240, 255, ${show})`;
  for (let i = 0; i < n; i++) traceGlyph(ctx, GLYPHS[(beat * 7 + i * 3 + (i >> 1)) % GLYPHS.length], x + 19.5 + i * 19, y + h / 2, 14);
  ctx.restore();
}
