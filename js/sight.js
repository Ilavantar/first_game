// How well you see in the dark. The deep sea (seaCity.js), the deep caves (delve.js) and the abyss (abyss.js) each
// have a dark of their own; they all draw it with drawDark, so the Light and Night vision spells, and the eyes of the lanternfish and the kraken (p.seesDark), help in all of them.
import { ABYSS, NIGHT_VISION } from './config.js';

let light = 0, night = 0; // how far each kind of sight has taken hold, 0 to 1: your eyes need a moment

export function updateSight(p, dt) {
  const ease = (from, to) => from + (to - from) * Math.min(1, dt * 5);
  // Night vision flickers for its last seconds, as a warning.
  const failing = p.nightVision < NIGHT_VISION.warn && Math.sin(p.nightVision * 9) > 0.55;
  light = ease(light, p.light ? 1 : 0);
  night = ease(night, p.seesDark ? 1 : p.nightVision > 0 ? (failing ? 0.35 : 1) : 0);
}

// Darkens the view round (x, y), the player's middle. rgb: the dark's colour. a: how dark it gets.
// inner and outer: from where to where, going away from you, that dark comes on.
export function drawDark(ctx, cam, viewW, viewH, x, y, rgb, a, inner, outer) {
  outer += Math.max(0, ABYSS.light - outer) * light;
  inner += Math.max(0, ABYSS.light * 0.4 - inner) * light;
  a += (Math.min(a, ABYSS.nightDark) - a) * night;
  const g = ctx.createRadialGradient(x, y, inner, x, y, outer);
  g.addColorStop(0, `rgba(${rgb}, 0)`);
  g.addColorStop(1, `rgba(${rgb}, ${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(cam.x, cam.y, viewW, viewH);
  if (night > 0.02) { // everything a shade of cat's-eye green
    ctx.fillStyle = `rgba(40, 190, 120, ${0.1 * night})`;
    ctx.fillRect(cam.x, cam.y, viewW, viewH);
  }
  if (light > 0.02) { // the warmth of your own light on the water
    const r = outer * 0.8, w = ctx.createRadialGradient(x, y, 0, x, y, r);
    w.addColorStop(0, `rgba(255, 236, 190, ${0.13 * light})`);
    w.addColorStop(1, 'rgba(255, 236, 190, 0)');
    ctx.fillStyle = w;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
