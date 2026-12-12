// Entry point: sets up the canvas, runs the game loop, and wires the modules together.
import { initInput, pollInput } from './input.js';
import { MIN_VIEW_W, VIEW_HEIGHT, CAMERA, PLAYER } from './config.js';
import { drawLevel, drawWater, LEVEL_WIDTH } from './level.js';
import { createPlayer, updatePlayer, drawPlayer, drawMeters, swordBox, hurtPlayer } from './player.js';
import { boxOf } from './physics.js';
import { createEnemies, updateEnemies, drawEnemies, killEnemy } from './enemies.js';
import { fireballs, updateFireballs, drawFireballs, FIREBALL_R } from './projectiles.js';
import { burst, updateEffects, drawEffects } from './effects.js';
import { updateGems, drawGems, syncGemCount, gems } from './pickups.js';
import { updateLandmarks, drawLandmarks } from './landmarks.js';
import { initSpells, updateSpells, resetSpells, isPaused, toast } from './spellUI.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const cam = { x: 0, y: 0 };
let baseCamY = 0;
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
  baseCamY = Math.min(0, VIEW_HEIGHT - viewH + padSpace);
  cam.y = baseCamY;
}
addEventListener('resize', resize);
resize();
initInput();
initSpells();

const player = createPlayer();
const enemies = createEnemies();
let time = 0;
let deadT = 0; // > 0 while waiting to respawn

function circleHitsBox(cx, cy, r, b) {
  const nx = Math.max(b.x, Math.min(cx, b.x + b.w));
  const ny = Math.max(b.y, Math.min(cy, b.y + b.h));
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
}

function update(dt) {
  time += dt;
  if (deadT > 0) {
    deadT -= dt;
    if (deadT <= 0) { Object.assign(player, createPlayer()); resetSpells(); } // respawn at the start
  } else {
    updatePlayer(player, dt);
    updateSpells(player, dt);
    if (updateGems(player)) {
      const n = gems.filter((g) => g.taken).length;
      toast(n === gems.length ? 'All gems found!' : `Gem ${n} of ${gems.length}`);
    }
    const note = updateLandmarks(player);
    if (note) toast(note, 2600);
    if (player.oxygen <= 0) {
      deadT = PLAYER.respawnDelay;
      burst(player.x, player.y - player.h / 2, '#bfe8ff', 24);
    }
  }
  updateEnemies(enemies, dt);
  updateFireballs(dt);
  updateEffects(dt);

  const sb = swordBox(player);
  const body = boxOf(player);
  for (const e of enemies) {
    if (!e.alive) continue;
    if (deadT <= 0 && sb && circleHitsBox(e.x, e.y, e.r, sb)) {
      killEnemy(e); burst(e.x, e.y, '#c79bff'); continue;
    }
    const f = fireballs.find((f) => !f.dead && (f.x - e.x) ** 2 + (f.y - e.y) ** 2 < (e.r + FIREBALL_R) ** 2);
    if (f) {
      f.dead = true; killEnemy(e); burst(e.x, e.y, '#ffb060'); continue;
    }
    if (deadT <= 0 && circleHitsBox(e.x, e.y, e.r - 3, body)) hurtPlayer(player, e.x);
  }

  // Camera follows the player, clamped to the level.
  const targetX = player.x - viewW / 2 + player.facing * CAMERA.lookAhead;
  cam.x += (targetX - cam.x) * Math.min(1, dt * CAMERA.followX);
  cam.x = Math.max(0, Math.min(LEVEL_WIDTH - viewW, cam.x));
  if (viewW > LEVEL_WIDTH) cam.x = (LEVEL_WIDTH - viewW) / 2;
  // Vertically the camera rests at its usual spot, scrolls down when the player
  // dives (e.g. into a pool) and up when they fly high.
  const bottomMargin = baseCamY + viewH - VIEW_HEIGHT + CAMERA.bottomMargin; // same gap as on flat ground (more in portrait)
  let targetY = Math.max(baseCamY, player.y + bottomMargin - viewH);
  targetY = Math.min(targetY, player.y - player.h - CAMERA.topMargin);
  cam.y += (targetY - cam.y) * Math.min(1, dt * CAMERA.followY);
}

function draw() {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawLevel(ctx, cam, viewW, viewH);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawLandmarks(ctx, time);
  drawGems(ctx, time);
  drawEnemies(ctx, enemies, time);
  drawFireballs(ctx);
  if (deadT <= 0) drawPlayer(ctx, player, time);
  drawWater(ctx, time);
  drawEffects(ctx);
  if (deadT <= 0) drawMeters(ctx, player);
  ctx.restore();
  syncGemCount();
}

let last = performance.now();
function frame(now) {
  // rAF timestamps can be slightly earlier than performance.now() at start-up: never step backwards.
  const dt = Math.max(0, Math.min(0.033, (now - last) / 1000));
  last = now;
  pollInput();
  if (!isPaused()) update(dt); // the spellbook pauses the game
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Show which build is running, so a stale cached version is easy to spot.
const build = document.querySelector('meta[name=build]')?.content;
if (build) document.getElementById('help').insertAdjacentHTML('beforeend', `<span class="build"> · build ${build}</span>`);
setTimeout(() => document.getElementById('help').classList.add('gone'), 6000);

// Handy for debugging in the console.
window.game = { player, enemies, cam, gems };
