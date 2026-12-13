// Entry point: sets up the canvas, runs the game loop, and wires the modules together.
import { initInput, pollInput } from './input.js';
import { MIN_VIEW_W, VIEW_HEIGHT, CAMERA, PLAYER, WORLD, ENERGY } from './config.js';
import { drawLevel, drawWater, LEVEL_WIDTH } from './level.js';
import { createPlayer, updatePlayer, drawPlayer, drawMeters, swordBox, hurtPlayer, syncHealthBar } from './player.js';
import { boxOf } from './physics.js';
import { createEnemies, updateEnemies, updateRespawns, drawEnemies, killEnemy } from './enemies.js';
import { fireballs, updateFireballs, drawFireballs, FIREBALL_R } from './projectiles.js';
import { burst, updateEffects, drawEffects } from './effects.js';
import { updateGems, drawGems, syncGemCount, gems, dropEnergy, updateEnergyOrbs, drawEnergyOrbs } from './pickups.js';
import { progress, syncEnergyCount } from './progress.js';
import { updateLandmarks, drawLandmarks } from './landmarks.js';
import { initSpells, updateSpells, resetSpells, isPaused, toast } from './spellUI.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const cam = { x: 0, y: 0, snap: true };
let baseCamY = 0; // extra lift of the view in portrait, so the touch buttons don't cover the player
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
  cam.snap = true;
}
addEventListener('resize', resize);
resize();
initInput();
initSpells();

const player = createPlayer();
const enemies = createEnemies();
// The ground level the camera rests on. It follows the player down at once, but only
// follows them up after a big climb (a sky platform, a ledge), so jumps and hills don't bob the view.
let camGround = player.y;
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
    if (deadT <= 0) { Object.assign(player, createPlayer()); resetSpells(); camGround = player.y; cam.snap = true; } // respawn at the start
  } else {
    updatePlayer(player, dt);
    updateSpells(player, dt);
    if (updateGems(player)) {
      const n = gems.filter((g) => g.taken).length;
      toast(`${n === gems.length ? 'All gems found!' : `Gem ${n} of ${gems.length}`} · +${ENERGY.perGem} energy`);
    }
    const note = updateLandmarks(player);
    if (note) toast(note, 2600);
    if (player.hp <= 0) { // out of health: respawn at the start after a moment
      deadT = PLAYER.respawnDelay;
      burst(player.x, player.y - player.h / 2, player.headUnder ? '#bfe8ff' : '#ff7a7a', 24);
    }
  }
  // Only enemies near the player move and fight; the rest wait, however big the world is.
  const near = enemies.filter((e) => Math.abs(e.cx - player.x) < viewW + WORLD.activeMargin &&
                                     Math.abs(e.cy - player.y) < viewH + WORLD.activeMargin);
  updateEnemies(near, dt);
  // Defeated enemies come back only after a long wait, and only where you can't see them appear.
  updateRespawns(enemies, dt, (e) => {
    const m = e.orbit + e.r + 16;
    return e.cx + m < cam.x || e.cx - m > cam.x + viewW || e.cy + m < cam.y || e.cy - m > cam.y + viewH;
  });
  updateEnergyOrbs(player, dt, deadT <= 0);
  updateFireballs(dt);
  updateEffects(dt);

  const sb = swordBox(player);
  const body = boxOf(player);
  for (const e of near) {
    if (!e.alive) continue;
    if (deadT <= 0 && sb && circleHitsBox(e.x, e.y, e.r, sb)) {
      killEnemy(e); burst(e.x, e.y, '#c79bff'); dropEnergy(e.x, e.y); continue;
    }
    const f = fireballs.find((f) => !f.dead && (f.x - e.x) ** 2 + (f.y - e.y) ** 2 < (e.r + FIREBALL_R) ** 2);
    if (f) {
      f.dead = true; killEnemy(e); burst(e.x, e.y, '#ffb060'); dropEnergy(e.x, e.y); continue;
    }
    if (deadT <= 0 && circleHitsBox(e.x, e.y, e.r - 3, body)) hurtPlayer(player, e.x);
  }

  updateCamera(dt);
}

// Camera follows the player anywhere in the world, clamped to its left and right edges.
function updateCamera(dt) {
  if (player.inWater || (player.onGround && (player.y > camGround || camGround - player.y > CAMERA.climbToFollow))) {
    camGround = player.y;
  }
  const targetX = player.x - viewW / 2 + player.facing * CAMERA.lookAhead;
  // Vertically: rest with camGround near the bottom of the view, follow the player down when
  // they drop or dive below it, and scroll up when their head nears the top (flying, big jumps).
  const bottomMargin = baseCamY + viewH - VIEW_HEIGHT + CAMERA.bottomMargin; // gap under the feet (more in portrait)
  let targetY = Math.max(camGround, player.y) + bottomMargin - viewH;
  targetY = Math.min(targetY, player.y - player.h - CAMERA.topMargin);
  const kx = cam.snap ? 1 : Math.min(1, dt * CAMERA.followX), ky = cam.snap ? 1 : Math.min(1, dt * CAMERA.followY);
  cam.snap = false;
  cam.x += (targetX - cam.x) * kx;
  cam.y += (targetY - cam.y) * ky;
  cam.x = Math.max(0, Math.min(LEVEL_WIDTH - viewW, cam.x));
  if (viewW > LEVEL_WIDTH) cam.x = (LEVEL_WIDTH - viewW) / 2;
}

function draw() {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawLevel(ctx, cam, viewW, viewH);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawLandmarks(ctx, time);
  drawGems(ctx, time);
  drawEnemies(ctx, enemies, time);
  drawEnergyOrbs(ctx, time);
  drawFireballs(ctx);
  if (deadT <= 0) drawPlayer(ctx, player, time);
  drawWater(ctx, cam, viewW, viewH, time);
  drawEffects(ctx);
  if (deadT <= 0) drawMeters(ctx, player);
  ctx.restore();
  syncGemCount();
  syncEnergyCount();
  syncHealthBar(player);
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
window.game = { player, enemies, cam, gems, progress };
