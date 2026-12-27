// The squid's Ink cloud (spells/inkCloud.js): it billows out through the water from where it was spilled, hangs
// there a moment, and stuns each enemy it touches once (stun in foes.js). Ink doesn't pass through rock or leave
// the water. Its numbers are in INK in config.js.
import { INK } from './config.js';
import { waterAt } from './level.js';
import { foesNear, stun } from './foes.js';

const clouds = []; // { x, y, t, hits }

export function spillInk(x, y) { clouds.push({ x, y, t: 0, hits: new Set() }); }
export function clearInk() { clouds.length = 0; }

const reach = (c) => INK.range * Math.sin((Math.min(1, c.t / INK.spread) * Math.PI) / 2); // fast at first

export function updateInk(dt) {
  for (const c of clouds) {
    c.t += dt;
    for (const o of foesNear(c.x, c.y, reach(c), true)) {
      if (c.hits.has(o.e) || !waterAt(o.x, o.y)) continue;
      c.hits.add(o.e);
      stun(o);
    }
  }
  for (let i = clouds.length - 1; i >= 0; i--) if (clouds[i].t > INK.life) clouds.splice(i, 1);
}

// Billows of dark ink, thinner in the middle so you can still see yourself. Only where there's water.
export function drawInk(ctx) {
  for (const c of clouds) {
    const R = reach(c), fade = Math.min(1, (INK.life - c.t) / 0.9);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4 + c.t * 0.25 * (i % 2 ? 1 : -1), d = R * (0.3 + 0.55 * ((i * 0.37) % 1));
      const x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d, r = R * (0.17 + 0.09 * ((i * 0.61) % 1));
      if (r < 1 || !waterAt(x, y)) continue;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(34, 10, 62, ${0.62 * fade})`);
      g.addColorStop(0.65, `rgba(66, 28, 112, ${0.42 * fade})`);
      g.addColorStop(1, 'rgba(130, 80, 190, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }
}
