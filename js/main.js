// Entry point: sets up the canvas, runs the game loop, and wires the modules together.
import { initInput, pollInput } from './input.js';
import { drawLevel, LEVEL_WIDTH, VIEW_HEIGHT } from './level.js';
import { createPlayer, updatePlayer, drawPlayer, swordBox, hurtPlayer } from './player.js';
import { createEnemies, updateEnemies, drawEnemies, killEnemy } from './enemies.js';
import { fireballs, updateFireballs, drawFireballs, FIREBALL_R } from './projectiles.js';
import { burst, updateEffects, drawEffects } from './effects.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const MIN_VIEW_W = 420; // keeps portrait phones from getting a tiny sliver of the level
const cam = { x: 0, y: 0 };
let scale = 1, viewW = 640, viewH = VIEW_HEIGHT;
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  // Always show VIEW_HEIGHT world units vertically; width follows the screen shape.
  scale = Math.min(canvas.height / VIEW_HEIGHT, canvas.width / MIN_VIEW_W);
  viewW = canvas.width / scale;
  viewH = canvas.height / scale;
  // Extra height (portrait) shows as sky above. In portrait, lift the ground
  // above the touch buttons so they don't cover the player.
  const padSpace = innerHeight > innerWidth ? (190 * dpr) / scale : 0;
  cam.y = Math.min(0, VIEW_HEIGHT - viewH + padSpace);
}
addEventListener('resize', resize);
resize();
initInput();

const player = createPlayer();
const enemies = createEnemies();
let time = 0;

function circleHitsBox(cx, cy, r, b) {
  const nx = Math.max(b.x, Math.min(cx, b.x + b.w));
  const ny = Math.max(b.y, Math.min(cy, b.y + b.h));
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
}

function update(dt) {
  time += dt;
  updatePlayer(player, dt);
  updateEnemies(enemies, dt);
  updateFireballs(dt);
  updateEffects(dt);

  const sb = swordBox(player);
  const body = { x: player.x - player.w / 2, y: player.y - player.h, w: player.w, h: player.h };
  for (const e of enemies) {
    if (!e.alive) continue;
    if (sb && circleHitsBox(e.x, e.y, e.r, sb)) {
      killEnemy(e); burst(e.x, e.y, '#c79bff'); continue;
    }
    const f = fireballs.find((f) => !f.dead && (f.x - e.x) ** 2 + (f.y - e.y) ** 2 < (e.r + FIREBALL_R) ** 2);
    if (f) {
      f.dead = true; killEnemy(e); burst(e.x, e.y, '#ffb060'); continue;
    }
    if (circleHitsBox(e.x, e.y, e.r - 3, body)) hurtPlayer(player, e.x);
  }

  // Camera follows the player, clamped to the level.
  const targetX = player.x - viewW / 2 + player.facing * 40;
  cam.x += (targetX - cam.x) * Math.min(1, dt * 6);
  cam.x = Math.max(0, Math.min(LEVEL_WIDTH - viewW, cam.x));
  if (viewW > LEVEL_WIDTH) cam.x = (LEVEL_WIDTH - viewW) / 2;
}

function draw() {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawLevel(ctx, cam, viewW, viewH);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawEnemies(ctx, enemies, time);
  drawFireballs(ctx);
  drawPlayer(ctx, player);
  drawEffects(ctx);
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  pollInput();
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

setTimeout(() => document.getElementById('help').classList.add('gone'), 6000);

// Handy for debugging in the console.
window.game = { player, enemies, cam };
