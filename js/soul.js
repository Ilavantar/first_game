// Meditation and the soul palace.
//
// Meditation shrines stand in town and in every city (`shrines` in the level data: [column, ground
// row]). Push up at one to meditate: you sink into your own soul, the soul palace (levels/soul.js),
// a floating island in an ethereal sky where you build the temple and towers (buildings.js). You
// arrive on a lotus of light; push up on it to wake from meditation, back at the shrine you left.
// Meditating also heals you fully.
// The shrines stay still and dark until you wake the town obelisk, which opens your soul.
//
// The island is in layers round the temple (LAYERS in buildings.js), each walled off by a veil of
// light until the temple grows enough to awaken it. This file keeps the veils in step with the temple
// (setVeilLayers), and draws the shrines, the palace's sky, the lotus, the veils and the mist over
// the layers still asleep.
import { TILE, setVeilLayers } from './level.js';
import { PLAYER, SOUL } from './config.js';
import { input } from './input.js';
import { progress } from './progress.js';
import { boxOf } from './physics.js';
import { soulLayers } from './buildings.js';
import { onScreen } from './view.js';

let shrines = [], palace = null;
let back = null; // where to wake up: { map, at: [column, ground row, facing], form you meditated in }

// For saves (saveGame.js): you may stop playing while in the soul palace.
export const wakeSpot = () => back;
export const setWakeSpot = (spot) => { back = spot; };

// Called whenever a map is loaded.
export function setupSoul(level) {
  shrines = (level.shrines ?? []).map(([c, r]) => ({ x: c * TILE, y: r * TILE, near: false }));
  const S = level.soul;
  palace = S && {
    x: (S.centre[0] + 0.5) * TILE, y: S.centre[1] * TILE,
    lotus: { x: (S.lotus[0] + 0.5) * TILE, y: S.lotus[1] * TILE, near: false },
    roosts: S.roosts.map(([c, r]) => ({ x: (c + 0.5) * TILE, y: r * TILE })),
    veils: Object.entries(S.veils).map(([n, d]) => ({ layer: +n, d: (d + 0.5) * TILE })),
    reach: (S.reach + 0.5) * TILE,
  };
  setVeilLayers(soulLayers());
}

const isNear = (b, o) => Math.abs(b.x + b.w / 2 - o.x) < SOUL.near * TILE && b.y < o.y + 4 && b.y + b.h > o.y - 70;

// Each frame. Returns { note } to show a message, { go: [map, entry], form } to travel (and wake in
// that form: you come back from meditation as you went in, so a fish in the sea city doesn't drown), or null.
// mapId: the map you're in now (to come back to it).
export function updateSoul(p, mapId) {
  const b = boxOf(p), push = input.pressed('enter');
  let note = null;
  for (const s of shrines) {
    const near = isNear(b, s);
    if (near && push && !progress.obelisks.town) { s.near = near; return { note: 'The shrine is still: wake the town obelisk first to open your soul' }; }
    if (near && push) {
      back = { map: mapId, at: [s.x / TILE + 0.8, s.y / TILE, 1], form: p.form };
      const hurt = p.hp < PLAYER.maxHp;
      p.hp = PLAYER.maxHp;
      return { go: ['soul', 'arrive'], note: hurt ? 'You close your eyes and meditate... your wounds heal' : 'You close your eyes and meditate...' };
    }
    if (near && !s.near) {
      note = progress.obelisks.town ? 'A meditation shrine: push up to meditate, heal and enter your soul palace'
        : 'A meditation shrine, still and dark: wake the town obelisk to open your soul';
    }
    s.near = near;
  }
  if (!palace) return note && { note };
  const awake = soulLayers();
  if (awake !== palace.awake) {
    if (palace.awake && awake > palace.awake) note = 'A new layer of your soul awakens: the veil lifts';
    palace.awake = awake;
    setVeilLayers(awake);
  }
  const l = palace.lotus, near = isNear(b, l);
  if (near && push) return { go: back ? [back.map, back.at] : ['meadow'], form: back?.form };
  if (near && !l.near) note = 'The lotus: push up to wake from meditation';
  l.near = near;
  return note && { note };
}

// ---- Meditation shrines: a small arched niche of pale stone on a stepped base, a soul flame of
// violet light floating inside it, a lotus cushion in front and incense smoke curling up.
export function drawMeditationShrines(ctx, time) {
  for (const s of shrines) if (onScreen(s.x, s.y, 80, 140)) drawMeditationShrine(ctx, s, time);
}

function drawMeditationShrine(ctx, s, time) {
  const { x, y } = s, open = progress.obelisks.town, pulse = open ? 0.5 + 0.5 * Math.sin(time * 2 + x) : 0;
  if (s.near) {
    ctx.fillStyle = `rgba(190, 160, 255, ${0.12 + 0.08 * pulse})`;
    ctx.beginPath(); ctx.ellipse(x, y - 34, 40, 46, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Stepped base
  ctx.fillStyle = '#6d6688'; ctx.fillRect(x - 26, y - 6, 52, 6);
  ctx.fillStyle = '#8a83a8'; ctx.fillRect(x - 21, y - 11, 42, 5);
  // The niche: an arch with a dark hollow
  ctx.fillStyle = '#c9c2dc';
  ctx.beginPath(); ctx.moveTo(x - 17, y - 11); ctx.lineTo(x - 17, y - 48); ctx.arc(x, y - 48, 17, Math.PI, 0); ctx.lineTo(x + 17, y - 11); ctx.fill();
  ctx.fillStyle = '#a39cba';
  ctx.beginPath(); ctx.moveTo(x + 6, y - 11); ctx.lineTo(x + 6, y - 64); ctx.arc(x, y - 48, 17, -1.2, 0); ctx.lineTo(x + 17, y - 11); ctx.fill();
  ctx.fillStyle = '#251d3e';
  ctx.beginPath(); ctx.moveTo(x - 10, y - 11); ctx.lineTo(x - 10, y - 46); ctx.arc(x, y - 46, 10, Math.PI, 0); ctx.lineTo(x + 10, y - 11); ctx.fill();
  // A crescent on the keystone
  ctx.fillStyle = `rgba(220, 200, 255, ${0.6 + 0.3 * pulse})`;
  ctx.beginPath(); ctx.arc(x, y - 69, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9c2dc'; ctx.beginPath(); ctx.arc(x + 1.6, y - 70, 3, 0, Math.PI * 2); ctx.fill();
  // The soul flame, bobbing inside the niche (only a faint ember until the town obelisk wakes)
  if (open) {
    const fy = y - 33 + Math.sin(time * 1.8 + x) * 2;
    const g = ctx.createRadialGradient(x, fy, 0, x, fy, 16);
    g.addColorStop(0, `rgba(210, 190, 255, ${0.55 + 0.25 * pulse})`); g.addColorStop(1, 'rgba(150, 110, 255, 0)');
    ctx.fillStyle = g; ctx.fillRect(x - 16, fy - 16, 32, 32);
    ctx.fillStyle = '#e8e0ff';
    ctx.beginPath(); ctx.moveTo(x, fy - 9 - pulse * 2); ctx.quadraticCurveTo(x + 5, fy, x, fy + 4); ctx.quadraticCurveTo(x - 5, fy, x, fy - 9 - pulse * 2); ctx.fill();
    ctx.fillStyle = '#9fe8ff'; ctx.beginPath(); ctx.arc(x, fy + 0.5, 1.8, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(160, 140, 220, 0.35)'; ctx.beginPath(); ctx.arc(x, y - 30, 2, 0, Math.PI * 2); ctx.fill();
  }
  // Lotus cushion in front, and incense bowls with smoke
  drawLotus(ctx, x, y, time, 0.55, false);
  for (const d of [-1, 1]) {
    const bx = x + d * 22;
    ctx.fillStyle = '#5e5676'; ctx.fillRect(bx - 3, y - 15, 6, 4);
    ctx.strokeStyle = 'rgba(220, 215, 240, 0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bx, y - 15);
    for (let k = 1; k <= 5; k++) ctx.lineTo(bx + Math.sin(time * 1.5 + k + d) * 3, y - 15 - k * 6);
    ctx.stroke();
  }
}

// A lotus of light: petals round a glowing heart. `scale` 1 is the soul palace's lotus.
function drawLotus(ctx, x, y, time, scale, bright) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 2);
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  if (bright) {
    const g = ctx.createRadialGradient(0, -6, 0, 0, -6, 44);
    g.addColorStop(0, `rgba(200, 180, 255, ${0.35 + 0.15 * pulse})`); g.addColorStop(1, 'rgba(160, 120, 255, 0)');
    ctx.fillStyle = g; ctx.fillRect(-44, -50, 88, 60);
  }
  const petals = [[-1, '#8f7ad8'], [1, '#8f7ad8'], [-0.55, '#b4a2f0'], [0.55, '#b4a2f0'], [0, '#d6caff']];
  for (const [a, col] of petals) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.quadraticCurveTo(a * 18 - 8, -10 - (1 - Math.abs(a)) * 8, a * 22, -18 - (1 - Math.abs(a)) * 10);
    ctx.quadraticCurveTo(a * 18 + 8, -8, 0, -2);
    ctx.fill();
  }
  ctx.fillStyle = '#5a4a9a'; ctx.beginPath(); ctx.ellipse(0, -2, 22, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(240, 235, 255, ${0.7 + 0.3 * pulse})`;
  ctx.beginPath(); ctx.arc(0, -8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---- The soul palace.

// Behind the buildings: the animals' sleeping roosts, and crystals
// and rune stones floating round the island.
export function drawSoulScenery(ctx, time) {
  if (!palace) return;
  const P = palace;
  for (const r of P.roosts) if (onScreen(r.x, r.y, 60, 80)) drawRoost(ctx, r, time);
  // Shards of soul stone drifting round the island, above and below it
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1, d = 120 + ((i * 397) % (P.reach - 80));
    const fx = P.x + side * d, fy = P.y - 260 + ((i * 211) % 520) + Math.sin(time * 0.6 + i) * 8;
    if (!onScreen(fx, fy, 30, 30)) continue;
    const s = 4 + (i % 4) * 2;
    ctx.fillStyle = 'rgba(160, 130, 255, 0.18)';
    ctx.beginPath(); ctx.arc(fx, fy, s * 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 3 ? '#4b3d8c' : '#5f8fd0';
    ctx.beginPath(); ctx.moveTo(fx, fy - s * 1.4); ctx.lineTo(fx + s * 0.7, fy); ctx.lineTo(fx, fy + s * 1.6); ctx.lineTo(fx - s * 0.7, fy); ctx.fill();
    ctx.fillStyle = 'rgba(220, 240, 255, 0.6)'; ctx.fillRect(fx - 0.5, fy - s, 1, s);
  }
  // Crystals hanging from the island's underside
  for (let i = -9; i <= 9; i++) {
    const cx = P.x + i * 92 + ((i * 37) % 30), len = 30 + ((i * i * 13) % 50);
    const depth = 1 - Math.abs(i) / 11, cy = P.y + 70 + depth * 260;
    if (!onScreen(cx, cy, 30, 100)) continue;
    ctx.fillStyle = 'rgba(150, 220, 255, 0.14)';
    ctx.beginPath(); ctx.ellipse(cx, cy + len * 0.6, 10, len * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6d5cc4';
    ctx.beginPath(); ctx.moveTo(cx - 7, cy); ctx.lineTo(cx, cy + len); ctx.lineTo(cx + 7, cy); ctx.fill();
    ctx.fillStyle = '#9ee6ff';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + len); ctx.lineTo(cx + 7, cy); ctx.fill();
  }
}

// A roost for one of the spell-casting animals, in the 4th layer: a ring-shaped perch on a pillar,
// asleep for now (they will be built one day; see levels/soul.js).
function drawRoost(ctx, r, time) {
  const { x, y } = r;
  ctx.fillStyle = '#3a3068'; ctx.fillRect(x - 14, y - 4, 28, 4);
  ctx.fillStyle = '#463a7c'; ctx.fillRect(x - 4, y - 40, 8, 36);
  ctx.strokeStyle = '#5a4c98'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y - 50, 14, 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = `rgba(190, 170, 255, ${0.15 + 0.1 * Math.sin(time + x)})`;
  ctx.beginPath(); ctx.arc(x, y - 50, 3, 0, Math.PI * 2); ctx.fill();
}

// The lotus, drawn in front of the buildings so nothing hides it.
export function drawSoulLotus(ctx, time) {
  const l = palace?.lotus;
  if (!l || !onScreen(l.x, l.y, 60, 60)) return;
  drawLotus(ctx, l.x, l.y, time, 1, true);
  if (l.near) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 4; i++) {
      const t = (time * 0.6 + i / 4) % 1;
      ctx.fillRect(l.x - 12 + i * 8, l.y - 10 - t * 40, 2, 2);
    }
  }
}

// In front: the mist over the layers still asleep, and the veil of light at the edge of the awake ones.
export function drawSoulFront(ctx, cam, viewW, viewH, time) {
  if (!palace) return;
  const P = palace, awake = palace.awake ?? soulLayers();
  const shut = P.veils.find((v) => v.layer > awake); // the first veil still shut
  if (!shut) return;
  const top = cam.y - 10, h = viewH + 20;
  for (const d of [-1, 1]) {
    const vx = P.x + d * shut.d;
    // Mist over everything past the veil, thickening outwards
    const far = P.x + d * (P.reach + 400), near = vx - d * 40;
    const [a, b] = d < 0 ? [far, near] : [near, far];
    if (b < cam.x || a > cam.x + viewW) continue;
    const g = ctx.createLinearGradient(near, 0, vx + d * 260, 0);
    g.addColorStop(0, 'rgba(190, 175, 240, 0)'); g.addColorStop(0.14, 'rgba(190, 175, 240, 0.4)');
    g.addColorStop(0.4, 'rgba(150, 130, 220, 0.55)'); g.addColorStop(1, 'rgba(70, 50, 140, 0.85)');
    ctx.fillStyle = g; ctx.fillRect(a, top, b - a, h);
    // The veil: a shimmering curtain of light, a wall you can't pass yet
    const curtain = ctx.createLinearGradient(vx - 18, 0, vx + 18, 0);
    curtain.addColorStop(0, 'rgba(180, 150, 255, 0)');
    curtain.addColorStop(0.5, `rgba(200, 180, 255, ${0.35 + 0.12 * Math.sin(time * 2)})`);
    curtain.addColorStop(1, 'rgba(180, 150, 255, 0)');
    ctx.fillStyle = curtain; ctx.fillRect(vx - 18, top, 36, P.y - top);
    ctx.fillStyle = 'rgba(240, 230, 255, 0.6)';
    for (let i = 0; i < 4; i++) { // ripples running up the curtain
      const yy = P.y - ((time * 60 + i * 97) % (P.y - top));
      ctx.fillRect(vx - 1 + Math.sin(time * 3 + i) * 5, yy, 2, 14);
    }
  }
}

// ---- The sky of the soul: a violet night with drifting nebulae, a pale soul moon, ribbons of
// aurora, far-off floating islets and motes of light rising past. Drawn in screen space, over the
// sky gradient and stars (in place of the hills: see setBackdrop in level.js).
const nebulae = [
  [0.15, 0.25, 260, '120, 70, 200'], [0.7, 0.15, 320, '60, 120, 210'], [0.45, 0.6, 280, '190, 80, 170'], [1.1, 0.45, 300, '70, 160, 190'],
];
export function drawSoulBackdrop(ctx, cam, viewW, viewH, lift) {
  const time = performance.now() / 1000;
  ctx.save();
  for (const [fx, fy, r, rgb] of nebulae) {
    const span = viewW + 2 * r;
    const x = ((fx * span - cam.x * 0.05) % span + span) % span - r, y = fy * viewH + lift * 0.15;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb}, 0.28)`); g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // The soul moon
  const mx = viewW * 0.78 - cam.x * 0.02, my = 70 + lift * 0.1;
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 110);
  halo.addColorStop(0, 'rgba(230, 220, 255, 0.4)'); halo.addColorStop(1, 'rgba(200, 180, 255, 0)');
  ctx.fillStyle = halo; ctx.fillRect(mx - 110, my - 110, 220, 220);
  ctx.fillStyle = '#ece6ff'; ctx.beginPath(); ctx.arc(mx, my, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180, 165, 230, 0.5)';
  ctx.beginPath(); ctx.arc(mx - 8, my - 6, 6, 0, Math.PI * 2); ctx.arc(mx + 9, my + 8, 4, 0, Math.PI * 2); ctx.fill();
  // Aurora ribbons
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2; k++) {
    const base = 110 + k * 70 + lift * 0.2, rgb = k ? '120, 255, 220' : '170, 130, 255';
    ctx.fillStyle = `rgba(${rgb}, 0.07)`;
    for (let sx = -10; sx < viewW + 10; sx += 6) {
      const wx = sx + cam.x * 0.08;
      const yy = base + Math.sin(wx * 0.008 + time * 0.3 + k) * 24 + Math.sin(wx * 0.021 - time * 0.2) * 10;
      const hgt = 40 + 30 * (0.5 + 0.5 * Math.sin(wx * 0.013 + time * 0.5 + k * 2));
      ctx.fillRect(sx, yy - hgt, 6, hgt);
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  // Far-off floating islets, slow parallax
  for (let i = 0; i < 6; i++) {
    const span = viewW + 300;
    const x = ((i * 233 - cam.x * 0.25) % span + span) % span - 150;
    const y = 200 + ((i * 71) % 140) + lift * 0.3 + Math.sin(time * 0.4 + i) * 4, w = 30 + (i % 3) * 18;
    ctx.fillStyle = 'rgba(66, 46, 124, 0.8)';
    ctx.beginPath(); ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x - w * 0.6, y + w * 0.35, x - w * 0.1, y + w * 0.9);
    ctx.quadraticCurveTo(x + w * 0.5, y + w * 0.4, x + w, y);
    ctx.quadraticCurveTo(x, y - 4, x - w, y); ctx.fill();
    ctx.fillStyle = 'rgba(200, 190, 255, 0.45)';
    ctx.beginPath(); ctx.ellipse(x, y - 1, w, 2.5, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(160, 240, 255, 0.55)'; ctx.fillRect(x - 2 + (i % 2) * 10, y - 9 - (i % 3) * 3, 2, 7);
  }
  // Motes of light drifting upwards
  for (let i = 0; i < 36; i++) {
    const x = ((i * 89.7 - cam.x * (0.15 + (i % 3) * 0.1)) % (viewW + 20) + viewW + 20) % (viewW + 20) - 10;
    const y = viewH - ((time * (8 + (i % 5) * 4) + i * 53) % (viewH + 20)) + Math.sin(time + i) * 3;
    ctx.fillStyle = i % 4 ? 'rgba(210, 200, 255, 0.5)' : 'rgba(150, 255, 230, 0.6)';
    ctx.fillRect(x + Math.sin(time * 0.7 + i) * 6, y, 2, 2);
  }
  ctx.restore();
}
