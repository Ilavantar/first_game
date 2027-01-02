// Entry point: sets up the canvas, runs the game loop, and wires the modules together.
import { initInput, pollInput } from './input.js';
import { MIN_VIEW_W, VIEW_HEIGHT, RENDER, CAMERA, PLAYER, WORLD, ENERGY, DEATH_DROP, GIANT, DRAKE, SHARK, SPITTER, THORNBACK, MAELSTROM, SENTINEL, LAVA, SWIM, MONSTERS } from './config.js';
import { drawLevel, drawWater, drawLava, lavaAt, loadLevel, setBackdrop, LEVEL_WIDTH, TILE } from './level.js';
import { MAPS, FIRST_MAP } from './levels/index.js';
import { createPlayer, setForm, updatePlayer, drawPlayer, drawPlayerLights, drawMeters, swordBox, swordPower, swordType, hurtPlayer, syncHealthBar, formOf, isImmune, onWings, catchInWeb } from './player.js';
import { FORMS } from './forms/index.js';
import { boxOf, roomFor } from './physics.js';
import { createEnemies, updateEnemies, updateRespawns, drawEnemies, hitEnemy, enemyHitPlayer, enemyTouch, enemyEnergy, isTouchable, enemyShots, clearEnemyShots } from './enemies.js';
import { fireballs, updateFireballs, drawFireballs, drawWaterMagic, strike, shotOn, shotOnBox, shotOnParts, clearFireballs } from './projectiles.js';
import { setFoes, thawed, thawAll, updateFrozen, drawFrozen, drawStunned, brittle, blow } from './foes.js';
import { updateTaming, drawTamed, letGo } from './taming.js';
import { isTamed, atPeace } from './tamed.js';
import { updatePoison } from './poison.js';
import { updateTunnels, drawTunnels, drawMoleSense, clearTunnels } from './tunnels.js';
import { updateInk, drawInk, clearInk } from './ink.js';
import { burst, label, updateEffects, drawEffects } from './effects.js';
import { TYPES, onEnemy, hitType, shotType } from './types.js';
import { updateGems, drawGems, gems, setupGems, dropEnergy, updateEnergyOrbs, drawEnergyOrbs, clearEnergyOrbs } from './pickups.js';
import { progress, syncEnergyCount } from './progress.js';
import { updateLandmarks, drawLandmarks, setupLandmarks, exitTaken, obeliskUsed } from './landmarks.js';
import { setupShrine, updateShrine, drawShrine } from './shrine.js';
import { setupSoul, updateSoul, drawMeditationShrines, drawSoulScenery, drawSoulFront, drawSoulBackdrop, drawSoulLotus } from './soul.js';
import { openBuildMenu, isMenuOpen } from './buildMenu.js';
import { updateVillage, drawVillage, villageNote, setupVillage } from './village.js';
import { drawTemple, drawTempleLights, templeNote, setupTemple } from './temple.js';
import { setupGiants, updateGiants, updateGiantRespawns, drawGiants, giants, giantHitBoxes, hitGiant } from './giants.js';
import { setupBeasts, updateBeasts, updateBeastRespawns, drawBeasts, drawBeastLights, beasts, quills, hitBeast, beastHitPlayer, beastDamage, beastReach, beastBody } from './beasts.js';
import { shocks, shockBox } from './deepBeasts.js';
import { amberhideBeaten, amberhideCatch } from './amberhide.js';
import { giantWolfCatch } from './giantWolves.js';
import { setupWolfLands, drawWolfLands, wolfLandsNote } from './wolfLands.js';
import { updateWolfGuard } from './wolfFolk.js';
import { setupDelve, drawDelve, drawDelveDark, drawDelveLights } from './delve.js';
import { setupDwarfCity, updateDwarfCity, drawDwarfCity, drawDwarfCityLights, dwarfCityNote } from './dwarfCity.js';
import { setupCamp, drawCamp, drawCampFront } from './camp.js';
import { setupDrakes, updateDrakes, updateDrakeRespawns, drawDrakes, drawDrakeNests, drakes, drakeFire, hitDrake, drakeHitPlayer, drakeDamage, drakeBites, drakeNote, takeDrakeEggs } from './drakes.js';
import { setupSharks, updateSharks, pullSharks, updateSharkRespawns, drawSharks, drawSharkLights, sharks, hitShark, sharkBites, sharkJaws, sharkHitPlayer } from './sharks.js';
import { setupMonsters, updateMonsters, updateMonsterRespawns, pullMonsters, monsters, inkShots, monsterParts, monsterBites, monsterHitPlayer, hitMonster } from './seaMonsters.js';
import { drawMonsters, drawMonsterLights } from './monsterArt.js';
import { setupAbyss, drawAbyss, drawAbyssDark, drawAbyssLights, abyssNote, depthBelow } from './abyss.js';
import { setupSeaGates, updateSeaGates, seaGatesNote, turnWheel, drawSeaGates, drawSeaGateLights } from './seaGates.js';
import { setupDeepCity, updateDeepCity, drawDeepCity, drawDeepCityLights, deepCityNote, inDeepCity } from './deepCity.js';
import { nets, drawWebbed } from './skyHunters.js';
import { setupSkyFoes, updateSkyFoes, updateSkyFoeRespawns, drawSkyFoes, skyFoes, bolts, boltBox, skyFoeBite, skyFoeHitPlayer, hitSkyFoe } from './skyFoes.js';
import { setupHeights, heightsNote } from './heights.js';
import { setupWind, windNote, drawWind } from './wind.js';
import { setupDragonKingdom, updateDragonKingdom, drawDragonKingdom, dragonKingdomNote, inDragonKingdom } from './dragonKingdom.js';
import { updateSight } from './sight.js';
import { setupGiantTree, updateGiantTree, drawGiantTree, giantTreeNote, inTreeHaven } from './giantTree.js';
import { setupSkyCity, updateSkyCity, drawSkyCity, skyCityNote } from './skyCity.js';
import { setupSteamCity, updateSteamCity, drawSteamCity, steamCityNote } from './steamCity.js';
import { setupSeaCity, updateSeaCity, drawSeaCity, drawSeaDark, drawSeaLights, seaCityNote } from './seaCity.js';
import { initMainMenu, isMainMenuOpen } from './mainMenu.js';
import { initPauseMenu, isPauseMenuOpen, showTaken } from './pauseMenu.js';
import { initSaveGame, startSlot, claimSlot, saveNow, updateSaveGame } from './saveGame.js';
import { setView } from './view.js';
import { initSpells, updateSpells, resetSpells, isPaused, toast } from './spellUI.js';
import { initInventory, isInventoryOpen, addItem, ITEMS } from './inventory.js';
import { setupTraders, updateTraders, drawTraders, drawTraderLights, drawTraderSigns } from './traders.js';
import { openTradeMenu, isTradeOpen } from './tradeMenu.js';
import { setupInfra, updateInfra, drawInfra, drawInfraSigns } from './infra.js';
import { openLabMenu, isLabOpen } from './labMenu.js';
import { openChestMenu, isChestOpen } from './chestMenu.js';
import { setupClams, updateClams, drawClams, drawClamLights } from './clams.js';
import { setupForage, updateForage, drawForage, drawForageLights } from './forage.js';
import { setupDeathDrops, spillBag, updateDeathDrops, drawDeathDrops } from './deathDrops.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const cam = { x: 0, y: 0, snap: true };
let baseCamY = 0; // extra lift of the view in portrait, so the touch buttons don't cover the player
let scale = 1, viewW = 640, viewH = VIEW_HEIGHT;
let sharpness = 0; // index into RENDER.steps: goes up (blurrier) on a phone that can't keep up
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, RENDER.steps[sharpness]);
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
initInventory();
initMainMenu(play);
initPauseMenu(() => isWindowOpen());
initSaveGame({
  getWhere: () => ({ map: mapId, player: deadT > 0 || player.hp <= 0 ? null : player }),
  onTaken: showTaken,
  onFailed: () => toast('The browser wouldn\'t save your progress. Its storage may be full.', 5000),
});

// Maps: only one is loaded at a time. Each map keeps its own enemies (and gems, in pickups.js),
// so whatever you defeated or picked up stays that way for a while, also when you come back.
let mapId = null;
let enemies = [];
const enemiesByMap = new Map();
function enterMap(id, entry, form = 'human') {
  const data = MAPS[id];
  letGo(); // a tamed creature stays in its own map
  mapId = id;
  loadLevel(data);
  setupSeaGates(data); // before anything that asks what's solid
  setupLandmarks(data);
  setupShrine(data);
  setupSoul(data);
  setBackdrop(data.soul ? drawSoulBackdrop : null);
  setupVillage(data);
  setupTemple(data);
  setupCamp(data);
  setupSkyCity(data);
  setupSteamCity(data);
  setupSeaCity(data);
  setupDwarfCity(data);
  setupDeepCity(data);
  setupAbyss(data);
  setupDragonKingdom(data);
  setupHeights(data); // after the dragon kingdom: both paint the far sky, each on its own map
  setupGiantTree(data);
  setupWind(data);
  setupDelve(data);
  setupWolfLands(data);
  setupGiants(id, data);
  setupBeasts(id, data);
  setupDrakes(id, data);
  setupSharks(id, data);
  setupMonsters(id, data);
  setupSkyFoes(id, data);
  setupClams(id, data);
  setupForage(id, data);
  setupTraders(data);
  setupInfra(data);
  setupGems(id);
  setupDeathDrops(id);
  clearEnergyOrbs();
  clearFireballs();
  thawAll();
  clearInk();
  clearTunnels();
  clearEnemyShots();
  if (!enemiesByMap.has(id)) enemiesByMap.set(id, createEnemies());
  enemies = enemiesByMap.get(id);
  setFoes(enemies);
  // entry: a named spot in the map's `entries`, or the spot itself ([column, ground row, facing]);
  // none means its start.
  // form: the form you arrive in at a spot, if it fits there. A spot from an old save may be inside rock
  // now that the map has changed: then you're at the start.
  const fits = (f) => roomFor(entry[0] * TILE, entry[1] * TILE - 0.5, FORMS[f].w - 1, FORMS[f].h - 1, !!FORMS[f].tiny, !!FORMS[f].digs);
  if (Array.isArray(entry)) {
    if (!fits(form)) form = 'human';
    if (!fits(form)) entry = null;
  } else form = 'human';
  const at = Array.isArray(entry) ? entry : entry ? data.entries[entry] : data.start;
  Object.assign(player, createPlayer(), { hp: player.hp ?? PLAYER.maxHp, waterBreath: player.waterBreath ?? 0,
    light: !!player.light, nightVision: player.nightVision ?? 0 }); // you arrive as a human, with the health and lasting spells you had
  player.x = at[0] * TILE; player.y = at[1] * TILE; player.fallTop = player.y;
  if (form !== 'human') { setForm(player, form); player.x = at[0] * TILE; player.y = player.fallTop = at[1] * TILE; }
  if (at[2]) player.facing = at[2];
  camGround = player.y;
  cam.snap = true;
}

// Play in a save slot, from the main menu: go on from a save, or (null) start a new game.
function play(slot, save) {
  const { map, at, form, hp } = startSlot(slot, save);
  if (save) {
    enterMap(map, at, form);
    player.hp = hp;
    bagShown = true;
  }
  claimSlot();
}

// Going through an exit: fade to black, switch maps, fade back in.
const FADE = 0.3;
let travel = null; // { t, to: [map, entry], switched, fade (seconds each way, FADE if not set) }
function updateTravel(dt) {
  travel.t += dt;
  if (!travel.switched && travel.t >= (travel.fade ?? FADE)) {
    enterMap(...travel.to);
    if (travel.form) setForm(player, travel.form); // you arrive as a human, unless the trip says otherwise
    travel.switched = true;
    saveNow();
    const name = MAPS[mapId].title;
    if (name) toast(name, 2200);
  }
  if (travel.t >= (travel.fade ?? FADE) * 2) travel = null;
}

const player = {};
// The ground level the camera rests on. It follows the player down at once, but only
// follows them up after a big climb (a sky platform, a ledge), so jumps and hills don't bob the view.
let camGround = 0;
let time = 0;
let deadT = 0; // > 0 while waiting to respawn

function circleHitsBox(cx, cy, r, b) {
  const nx = Math.max(b.x, Math.min(cx, b.x + b.w));
  const ny = Math.max(b.y, Math.min(cy, b.y + b.h));
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
}

// A blow of yours lands on enemy e of this kind: harder or softer by its attack type (types.js), and a word over its head says so.
// hit(power) does the rest. Returns what that returns, or 'blocked' when the type can't hurt it at all.
function land(e, kind, type, power, hit) {
  const k = onEnemy(kind, type), top = e.y - (e.h ?? e.r) - 32; // over its health bar
  if (k === 0) {
    if (e.hitT > 0) return null;
    e.hitT = 0.3;
    label(e, e.x, top, 'Immune', '170, 178, 196');
    return 'blocked';
  }
  const done = hit(power * k);
  if (done && done !== 'blocked' && k !== 1) label(e, e.x, top, k > 1 ? 'Effective!' : 'Resisted', k > 1 ? TYPES[type].color : '170, 178, 196');
  return done;
}

function update(dt) {
  time += dt;
  progress.playTime += dt;
  if (travel) { updateTravel(dt); return; }
  if (deadT > 0) {
    deadT -= dt;
    if (deadT <= 0) { player.hp = PLAYER.maxHp; player.waterBreath = player.nightVision = 0; player.light = false; enterMap(mapId); resetSpells(); } // respawn at the start of this map
  } else {
    updatePlayer(player, dt);
    if (inDeepCity(player)) player.oxygen = SWIM.maxOxygen; // the Heart of the Sea keeps the water there alive
    updateSight(player, dt);
    touchLava();
    updateTunnels(player, dt);
    updateSpells(player, dt);
    if (updateGems(player)) toast(`Gem! +${ENERGY.perGem} energy`);
    // Pearls and drake eggs go into the bag.
    const pearls = updateClams(player, dt), eggs = takeDrakeEggs(boxOf(player));
    if (pearls) toast(`Pearl! ${bagNote('pearl', pearls)}`, 2000);
    if (eggs) toast(`Drake egg! ${bagNote('drakeEgg', eggs)}`, 2000);
    // So do the mushrooms, herbs and other finds (see forage.js).
    const found = updateForage(player);
    if (found) for (const [kind, n] of Object.entries(found)) toast(`${ITEMS[kind].name}! ${bagNote(kind, n)}`, 2000);
    const note = updateLandmarks(player) ?? seaGatesNote(player) ?? villageNote(player) ?? templeNote(player) ?? skyCityNote(player) ?? steamCityNote(player) ?? seaCityNote(player) ?? dwarfCityNote(player) ?? deepCityNote(player) ?? abyssNote(player) ?? dragonKingdomNote(player) ?? heightsNote(player) ?? wolfLandsNote(player) ?? giantTreeNote(player) ?? windNote(player) ?? drakeNote(player);
    if (note) toast(note, 2600);
    if (turnWheel()) {
      toast('The wheel turns, and far above old gates grind open. The sea passage is open for good', 4500);
      saveNow();
    }
    const ob = obeliskUsed();
    if (ob === 'menu' && player.form === 'human') openBuildMenu();
    else if (ob === 'awake') toast('The town obelisk is awake: meditate at a shrine to enter your soul palace', 2600);
    // Meditating at a shrine takes you into the soul palace; the lotus there brings you back.
    const soul = updateSoul(player, mapId);
    if (soul?.note) toast(soul.note, 2600);
    if (soul?.go) { travel = { t: 0, to: soul.go, form: soul.form, switched: false, fade: 0.8 }; return; } // a slow, dreamy fade
    updateWolfGuard(player);
    const trader = updateTraders(player, dt);
    if (trader) openTradeMenu(trader);
    // The town's buildings (infra.js): push up beside the alchemist laboratory to brew, or the chest to store things.
    const infra = updateInfra(player, dt);
    if (infra?.note) toast(infra.note, 2600);
    if (infra?.use && player.form === 'human') (infra.use.kind === 'chest' ? openChestMenu : openLabMenu)();
    const exit = exitTaken(player);
    if (exit) { travel = { t: 0, to: exit.to, switched: false }; return; }
    if (player.hp <= 0) { // out of health: respawn at the start after a moment
      deadT = PLAYER.respawnDelay;
      burst(player.x, player.y - player.h / 2, player.headUnder ? '#bfe8ff' : '#ff7a7a', 24);
      // Like in Minecraft, your bag spills where you fell: go back to pick it up before it's gone.
      if (spillBag(player.x, player.y - player.h / 2)) {
        toast(`Your bag spilled where you fell: get back within ${Math.round(DEATH_DROP.despawn / 60)} minutes to pick it up`, 4500);
      }
      saveNow(); // so closing the game can't undo it
    }
  }
  // Only enemies near the player move and fight; the rest wait, however big the world is.
  const isNear = (x, y) => Math.abs(x - player.x) < viewW + WORLD.activeMargin && Math.abs(y - player.y) < viewH + WORLD.activeMargin;
  const near = enemies.filter((e) => isNear(e.cx, e.cy) || isNear(e.x, e.y));
  const noticed = deadT <= 0 && !(player.vanish > 0); // nothing sees you while invisible
  updateInk(dt); // the squid's ink stuns what it touches
  updateFrozen(dt); // enemies frozen by Deep freeze or stunned by ink don't move, and can't hurt you
  const shots = fireballs.filter((f) => !f.still && f.kind !== 'tame'); // what the clever ones dodge
  const enemyNote = updateEnemies(near.filter(thawed), dt, noticed ? { x: player.x, y: player.y - player.h / 2, vx: player.vx, vy: player.vy } : null, shots);
  if (enemyNote) toast(enemyNote, 3600);
  // Defeated enemies come back only after a long wait, and only where you can't see them appear.
  // Enemies in the maps you're not in count down too, and can come back any time.
  for (const [id, list] of enemiesByMap) {
    updateRespawns(list, dt, (e) => {
      if (id !== mapId) return true;
      const m = e.orbit + e.r + 16;
      return e.cx + m < cam.x || e.cx - m > cam.x + viewW || e.cy + m < cam.y || e.cy - m > cam.y + viewH;
    });
  }
  updateGiants(dt, noticed && !player.tiny ? boxOf(player) : null); // a mouse is beneath their notice
  updateGiantRespawns(dt, mapId, (g) => g.x + 120 < cam.x || g.x - 120 > cam.x + viewW);
  // Beasts walk the lands west of the hill and the caves under them; only the ones near you move.
  updateBeasts(dt, noticed ? { x: player.x, y: player.y, w: player.w, h: player.h, vx: player.vx, vy: player.vy } : null,
    (b) => thawed(b) && Math.abs(b.x - player.x) < viewW + WORLD.activeMargin && Math.abs(b.y - player.y) < viewH + WORLD.activeMargin);
  updateBeastRespawns(dt, mapId, (b) => {
    const away = (x, y) => x + 120 < cam.x || x - 120 > cam.x + viewW || y + 120 < cam.y || y - 120 > cam.y + viewH;
    return away(b.home, b.homeY) && away(b.x, b.y);
  });
  // Drakes hunt you (in any form) and dodge your spells; only the ones near you move. Nothing hunts you in the dragon kingdom, or in the great tree's city and court.
  const hunted = deadT <= 0 && !inDragonKingdom(player) && !inTreeHaven(player);
  updateDrakes(dt, hunted && noticed ? { x: player.x, y: player.y - player.h / 2, vx: player.vx, vy: player.vy } : null, shots,
    (d) => thawed(d) && Math.abs(d.x - player.x) < viewW + WORLD.activeMargin && Math.abs(d.y - player.y) < viewH + WORLD.activeMargin);
  updateDrakeRespawns(dt, mapId, (d) => {
    const mx = d.rx + 80, my = d.ry + 80;
    return d.hx + mx < cam.x || d.hx - mx > cam.x + viewW || d.hy + my < cam.y || d.hy - my > cam.y + viewH;
  });
  // The other beasts of the high skies: gargoyles, storm wyverns and wisps, and the great tree's eagles and hornets.
  const wings = onWings(player);
  const skyNote = updateSkyFoes(dt, hunted && noticed ? { x: player.x, y: player.y - player.h / 2, vx: player.vx, vy: player.vy, wings, aloft: wings && !player.onGround } : null,
    (e) => thawed(e) && Math.abs(e.x - player.x) < viewW + WORLD.activeMargin && Math.abs(e.y - player.y) < viewH + WORLD.activeMargin);
  if (skyNote) toast(skyNote, 3200);
  updateSkyFoeRespawns(dt, mapId, (e) => {
    const m = e.range + 80;
    return e.hx + m < cam.x || e.hx - m > cam.x + viewW || e.hy + 80 < cam.y || e.hy - 80 > cam.y + viewH;
  });
  // Sharks guard the deep sea; they only hunt you while you're in the water.
  for (const f of fireballs) if (f.kind === 'maelstrom') { pullSharks(f.x, f.y, MAELSTROM.pullRange, MAELSTROM.pull); pullMonsters(f.x, f.y, MAELSTROM.pullRange, MAELSTROM.pull); } // the Maelstrom spell's whirlpool
  const sharkNote = updateSharks(dt, noticed ? { x: player.x, y: player.y - player.h / 2, vx: player.vx, vy: player.vy,
    inWater: !!player.inWater, lit: player.light, rival: player.form === 'squid' } : null,
    (s) => thawed(s) && Math.abs(s.x - player.x) < viewW + WORLD.activeMargin && Math.abs(s.y - player.y) < viewH + WORLD.activeMargin, shots);
  if (sharkNote) toast(sharkNote, 3200);
  updateSharkRespawns(dt, mapId, (s) => {
    const m = s.half + 120;
    return s.hx + m < cam.x || s.hx - m > cam.x + viewW || s.hy + m < cam.y || s.hy - m > cam.y + viewH;
  });
  // The monsters of the abyss: a light draws them, a human without one they hardly notice, a kraken they take for a rival (seaHunt.js).
  const monsterNote = updateMonsters(dt, noticed ? { x: player.x, y: player.y - player.h / 2, vx: player.vx, vy: player.vy,
    inWater: !!player.inWater, lit: player.light, quiet: player.form === 'human', rival: player.form === 'squid' } : null,
    (m) => thawed(m) && Math.abs(m.x - player.x) < viewW + WORLD.activeMargin && Math.abs(m.y - player.y) < viewH + WORLD.activeMargin, shots);
  if (monsterNote) toast(monsterNote, 3200);
  updateMonsterRespawns(dt, mapId, (m) => {
    const far = m.reach + 700; // the longest of them, and its way
    return m.hx + far < cam.x || m.hx - far > cam.x + viewW || m.hy + 700 < cam.y || m.hy - 700 > cam.y + viewH;
  });
  updateVillage(dt);
  updateSkyCity(dt);
  updateSteamCity(dt);
  updateSeaCity(dt);
  updateDwarfCity(dt);
  updateDeepCity(dt);
  updateSeaGates(dt);
  updateDragonKingdom(dt);
  updateGiantTree(dt);
  updateShrine(dt);
  updateEnergyOrbs(player, dt, deadT <= 0);
  const regained = updateDeathDrops(player, dt, deadT <= 0);
  if (regained) toast(Object.entries(regained).map(([k, n]) => `${n} ${n === 1 ? ITEMS[k].name : ITEMS[k].plural}`).join(', ') + ' back in your bag', 2200);
  updateFireballs(dt);
  updatePoison(deadT <= 0 ? player : null);
  const tameNote = updateTaming(dt, deadT <= 0 ? player : null);
  if (tameNote) toast(tameNote, 3200);
  updateEffects(dt);

  const sb = swordBox(player);
  const sp = swordPower(player); // how hard the sword (or a magic blade, or a form's own attack) hits
  const st = swordType(player);  // ...and its attack type
  const body = boxOf(player);
  const immune = isImmune(player); // God mode, the paradise bird's Sun veil
  const shotProof = immune || !!formOf(player).shotProof; // the earth golem: shots fired at it bounce off
  for (const e of near) {
    if (!e.alive || isTamed(e) || !isTouchable(e)) continue;
    if (deadT <= 0 && sb && circleHitsBox(e.x, e.y, e.r, sb)) {
      const hit = land(e, e.kind, st, brittle(e, sp), (n) => hitEnemy(e, player.x, player.y - player.h / 2, n));
      if (hit === 'killed') { burst(e.x, e.y, '#c79bff'); dropEnergy(e.x, e.y, enemyEnergy(e)); }
      else if (hit === 'hurt') burst(e.x, e.y, '#bff5a0', 8); // a tough one: cracked, not beaten
      else if (hit === 'blocked') burst((e.x + player.x) / 2, e.y, '#d8f4ff', 6); // rings off its armour, or a ward
      continue;
    }
    const f = shotOn(e);
    if (f) {
      strike(f, e);
      const hit = land(e, e.kind, f.type, blow(e, f), (n) => hitEnemy(e, f.x, f.y, n));
      if (hit === 'killed') { burst(e.x, e.y, '#ffb060'); dropEnergy(e.x, e.y, enemyEnergy(e)); }
      else if (hit === 'hurt') burst(e.x, e.y, '#bff5a0', 8);
      else if (hit === 'blocked') burst(f.x, f.y, '#d8f4ff', 6);
      continue;
    }
    const harm = enemyTouch(e);
    if (deadT <= 0 && harm && thawed(e) && circleHitsBox(e.x, e.y, e.r - 3, body)) {
      if (player.hurtT <= 0) enemyHitPlayer(e);
      hurtPlayer(player, e.x, harm, hitType(e.kind));
    }
  }

  // Giants: a sword or fireball chips at their huge health; any touch of theirs is deadly.
  for (const g of giants) {
    if (!g.alive || isTamed(g)) continue;
    const gb = boxOf(g);
    let hit = null;
    if (deadT <= 0 && sb && overlapsBox(sb, gb)) hit = land(g, 'giant', st, brittle(g, sp), (n) => hitGiant(g, n));
    const f = shotOnBox(g, gb);
    if (f) { strike(f, g); hit = land(g, 'giant', f.type, blow(g, f), (n) => hitGiant(g, n)) ?? hit; }
    if (hit === 'killed') { burst(g.x, g.y - g.h / 2, '#e0402a', 40); dropEnergy(g.x, g.y - g.h / 2, GIANT.energy); continue; }
    if (hit === 'hurt') burst(f ? f.x : g.x, g.y - g.h * 0.6, '#d8d0c0', 5);
    if (hit === 'blocked') burst(f ? f.x : g.x, g.y - g.h * 0.6, '#9aa4b0', 3); // shrugged off
    if (deadT <= 0 && !player.tiny && giantHitBoxes(g).some((b) => overlapsBox(b, body))) { // a mouse slips between their feet
      if (g.state === 'smash' && !g.smashed) { g.smashed = true; burst(player.x, player.y - player.h / 2, '#ff7a5a', 20); }
      hurtPlayer(player, g.x, GIANT.damage);
    }
  }

  // Beasts: a sword or any spell hurts them; touching one hurts you (a wolf's pounce most of all).
  for (const b of beasts) {
    if (!b.alive || b.buried || isTamed(b) || atPeace(b)) continue; // a rockmaw under the floor
    const bb = beastBody(b), reach = beastReach(b);
    let hit = null, hx = player.x;
    if (deadT <= 0 && sb && overlapsBox(sb, bb)) hit = land(b, b.kind, st, brittle(b, sp), (n) => hitBeast(b, player.x, n));
    const f = shotOnBox(b, bb);
    if (f) { strike(f, b); hx = f.x; hit = land(b, b.kind, f.type, blow(b, f), (n) => hitBeast(b, f.x, n)) ?? hit; }
    if (hit === 'killed') { burst(b.x, b.y - b.h / 2, BEAST_BURST[b.kind] ?? '#ff7a5a', 22); dropEnergy(b.x, b.y - b.h / 2, b.K.energy); if (b.kind === 'amberhide') { toast(amberhideBeaten(), 4500); saveNow(); } continue; }
    if (hit === 'hurt') burst(hx, b.y - b.h * 0.6, '#d8d0c0', 8);
    if (hit === 'blocked') burst(b.x + b.facing * b.w * 0.6, b.y - b.h * 0.5, '#ffe0a0', 6); // rings off a sentinel's shield
    if (b.kind === 'amberhide') { if (deadT <= 0) amberhideCatch(b, player, dt); continue; } // it lets nobody by
    if (deadT <= 0 && b.K.throwSpeed) giantWolfCatch(b, player, dt);
    if (deadT <= 0 && thawed(b) && player.hurtT <= 0 && beastDamage(b) > 0 && (overlapsBox(boxOf(b), body) || (reach && overlapsBox(reach, body)))) {
      if (!immune) burst(player.x, player.y - player.h / 2, '#ff7a5a', 10);
      hurtPlayer(player, b.x, beastDamage(b), hitType(b.kind));
      beastHitPlayer(b);
    }
  }
  // The shockwaves of the sentinels' hammers: jump over them.
  for (const s of shocks) {
    if (s.dead || deadT > 0 || player.hurtT > 0 || !overlapsBox(shockBox(s), body)) continue;
    s.dead = true;
    burst(s.x, s.y - 8, '#d8ccb8', 12);
    hurtPlayer(player, s.x, SENTINEL.shockDamage, shotType('sentinel'));
  }
  // Thornbacks' quills: your sword cuts them out of the air.
  for (const q of quills) {
    if (q.dead || deadT > 0) continue;
    if (sb && circleHitsBox(q.x, q.y, q.r + 4, sb)) { q.dead = true; burst(q.x, q.y, '#ffe0a0', 6); continue; }
    if (circleHitsBox(q.x, q.y, q.r - 1, body)) {
      q.dead = true;
      if (shotProof) { burst(q.x, q.y, '#c8c0a8', 6); continue; } // bounces off the golem's stone (or the Sun veil)
      burst(q.x, q.y, '#ff8a5a', 10);
      hurtPlayer(player, q.x, THORNBACK.quillDamage, shotType('thornback'));
    }
  }

  // Drakes: the sword reaches a little further (their wings); any spell hits them, if it doesn't miss.
  for (const d of drakes) {
    if (!d.alive || isTamed(d)) continue;
    let hit = null, fx = player.x, fy = player.y - player.h / 2;
    if (deadT <= 0 && sb && circleHitsBox(d.x, d.y, d.r + 6, sb)) hit = land(d, 'drake', st, brittle(d, sp), (n) => hitDrake(d, fx, fy, true, n));
    const f = shotOn(d);
    if (f) { strike(f, d); fx = f.x; fy = f.y; hit = land(d, 'drake', f.type, blow(d, f), (n) => hitDrake(d, fx, fy, false, n)) ?? hit; }
    if (hit === 'killed') { burst(d.x, d.y, '#ffb060', 30); dropEnergy(d.x, d.y, DRAKE.energy); continue; }
    if (hit === 'hurt' || hit === 'parried') burst(d.x, d.y, '#d8e4f0', hit === 'parried' ? 16 : 8);
    if (deadT <= 0 && thawed(d) && drakeBites(d) && circleHitsBox(d.x, d.y, d.r - 4, body)) {
      if (player.hurtT <= 0) { hurtPlayer(player, d.x, drakeDamage(d), hitType('drake')); drakeHitPlayer(d); }
    }
  }
  // Sharks: a sword or a water bolt hurts them; only their lunge bites.
  for (const s of sharks) {
    if (!s.alive || isTamed(s)) continue;
    let hit = null;
    if (deadT <= 0 && sb && circleHitsBox(s.x, s.y, s.r + 6, sb)) hit = land(s, 'shark', st, brittle(s, sp), (n) => hitShark(s, player.x, player.y - player.h / 2, n));
    const f = shotOn(s);
    if (f) { strike(f, s); hit = land(s, 'shark', f.type, blow(s, f), (n) => hitShark(s, f.x, f.y, n)) ?? hit; }
    if (hit === 'killed') { burst(s.x, s.y, '#bfe8ff', 24); dropEnergy(s.x, s.y, SHARK.energy); continue; }
    if (hit === 'hurt') burst(s.x, s.y, '#d8e4f0', 8);
    const j = sharkJaws(s);
    if (deadT <= 0 && thawed(s) && sharkBites(s) && player.hurtT <= 0 && circleHitsBox(j.x, j.y, j.r, body)) {
      burst(j.x, j.y, '#ff6a6a', 12);
      hurtPlayer(player, s.x, SHARK.biteDamage, hitType('shark'));
      sharkHitPlayer(s);
    }
  }
  // The monsters of the abyss: the big ones have many parts to hit, and more than one way to hurt you.
  for (const m of monsters) {
    if (!m.alive || isTamed(m) || Math.abs(m.x - player.x) > viewW + WORLD.activeMargin || Math.abs(m.y - player.y) > viewH + WORLD.activeMargin) continue;
    const parts = monsterParts(m), mid = player.y - player.h / 2;
    let hit = null, at = m;
    const cut = deadT <= 0 && sb && parts.find((q) => circleHitsBox(q.x, q.y, q.r + 5, sb));
    if (cut) { at = cut; hit = land(m, m.kind, st, brittle(m, sp), (n) => hitMonster(m, player.x, mid, n)); }
    const f = shotOnParts(m, parts);
    if (f) { strike(f, m); at = f; hit = land(m, m.kind, f.type, blow(m, f), (n) => hitMonster(m, f.x, f.y, n)) ?? hit; }
    if (hit === 'killed') {
      for (const q of parts) burst(q.x, q.y, '#a8f0ff', m.K.huge ? 16 : 22);
      dropEnergy(at.x, at.y, m.K.energy);
      if (m.K.huge) toast(`${MONSTERS.names[m.kind]} is beaten!`, 3200);
      continue;
    }
    if (hit === 'hurt') burst(at.x, at.y, '#d8e4f0', 8);
    if (deadT > 0 || !thawed(m) || player.hurtT > 0) continue;
    const bite = monsterBites(m).find((q) => circleHitsBox(q.x, q.y, q.r, body));
    if (!bite) continue;
    if (!immune) burst(player.x, mid, '#ff6a6a', 12);
    hurtPlayer(player, bite.x, bite.damage, (bite.shock ? shotType : hitType)(m.kind));
    monsterHitPlayer(m);
  }
  // Gargoyles, storm wyverns and wisps.
  for (const e of skyFoes) {
    if (!e.alive || isTamed(e) || Math.abs(e.x - player.x) > viewW + WORLD.activeMargin || Math.abs(e.y - player.y) > viewH + WORLD.activeMargin) continue;
    const mid = player.y - player.h / 2;
    let hit = null;
    if (deadT <= 0 && sb && circleHitsBox(e.x, e.y, e.r + 5, sb)) hit = land(e, e.kind, st, brittle(e, sp), (n) => hitSkyFoe(e, player.x, mid, n));
    const f = shotOn(e);
    if (f) { strike(f, e); hit = land(e, e.kind, f.type, blow(e, f), (n) => hitSkyFoe(e, f.x, f.y, n)) ?? hit; }
    if (hit === 'killed') { burst(e.x, e.y, SKY_BURST[e.kind] ?? '#c8d8ff', 24); dropEnergy(e.x, e.y, e.K.energy); continue; }
    if (hit) burst(e.x, e.y, hit === 'blocked' ? '#d8d0c0' : '#d8e4f0', hit === 'blocked' ? 5 : 8);
    if (!hunted || !thawed(e) || player.hurtT > 0) continue;
    const bite = skyFoeBite(e, player.x, mid);
    if (!bite || !circleHitsBox(e.x, e.y, bite.r, body)) continue;
    if (!immune) burst(player.x, mid, '#ff7a6a', 10);
    hurtPlayer(player, e.x, bite.damage, hitType(e.kind));
    if (e.K.throwDown && !immune && formOf(player).flies) player.vy = e.K.throwDown;
    skyFoeHitPlayer(e);
  }
  // The weavers' nets: your sword cuts them too. They stick to wings (see skyHunters.js).
  for (const b of nets) {
    if (b.dead || deadT > 0) continue;
    if (sb && circleHitsBox(b.x, b.y, b.r + 4, sb)) { b.dead = true; burst(b.x, b.y, '#f2f6ff', 8); continue; }
    if (!hunted || !circleHitsBox(b.x, b.y, b.r - 2, body)) continue;
    b.dead = true;
    burst(b.x, b.y, '#f2f6ff', 12);
    if (immune || shotProof) continue;
    hurtPlayer(player, b.x, b.K.damage, hitType('weaver'));
    if (onWings(player)) catchInWeb(player, b.K);
  }
  // The storm wyverns' lightning, and the storm scholars' mystic bolts.
  for (const b of bolts) {
    if (b.mark > 0 || b.live <= 0 || !hunted || player.hurtT > 0 || !overlapsBox(boltBox(b), body)) continue;
    if (!immune) burst(player.x, player.y - player.h / 2, '#e8e0ff', 16);
    hurtPlayer(player, b.x, b.K.damage, b.K.bolt ?? 'electricity');
  }
  // The lantern squids' burning ink: your sword cuts it.
  for (const b of inkShots) {
    if (b.dead || deadT > 0) continue;
    if (sb && circleHitsBox(b.x, b.y, b.r + 4, sb)) { b.dead = true; burst(b.x, b.y, '#ff9ae0', 6); continue; }
    if (circleHitsBox(b.x, b.y, b.r - 1, body)) {
      b.dead = true;
      if (shotProof) { burst(b.x, b.y, '#c8c0a8', 6); continue; }
      burst(b.x, b.y, '#ff7ad0', 10);
      hurtPlayer(player, b.x, MONSTERS.squid.damage, shotType('squid'));
      monsterHitPlayer(b.from);
    }
  }
  // Spitters' globs: your sword cuts them too.
  for (const b of enemyShots) {
    if (b.dead || deadT > 0) continue;
    if (sb && circleHitsBox(b.x, b.y, b.r + 4, sb)) { b.dead = true; burst(b.x, b.y, '#ffe080', 6); continue; }
    if (circleHitsBox(b.x, b.y, b.r - 1, body)) {
      b.dead = true;
      if (shotProof) { burst(b.x, b.y, '#c8c0a8', 6); continue; }
      burst(b.x, b.y, '#ffb21a', 10);
      hurtPlayer(player, b.x, SPITTER.shotDamage, shotType('spitter'));
    }
  }
  // Their fire: your sword cuts it out of the air.
  for (const b of drakeFire) {
    if (b.dead || deadT > 0) continue;
    if (sb && circleHitsBox(b.x, b.y, b.r + 4, sb)) { b.dead = true; burst(b.x, b.y, '#ffd070', 6); continue; }
    if (circleHitsBox(b.x, b.y, b.r - 1, body)) {
      b.dead = true;
      if (shotProof) { burst(b.x, b.y, '#c8c0a8', 6); continue; }
      burst(b.x, b.y, '#ff8a3a', 10);
      hurtPlayer(player, b.x, DRAKE.fireDamage, shotType('drake'));
    }
  }

  updateCamera(dt);
}

const SKY_BURST = { gargoyle: '#aaa4b8', eagle: '#d8b47a', falcon: '#8a96c0', weaver: '#b87ab4', scholar: '#6ef0c8', hornet: '#e8a82a' };
const BEAST_BURST = { stalker: '#a8845c', snapjaw: '#7ac05a', crawler: '#9ff0ff', spider: '#c8a8e8', worm: '#c89a78', sentinel: '#8ad8ff', amberhide: '#ffb43c', giantWolf: '#c8ccd8', packLeader: '#8a8ca0' }; // the rest: red

// Lava burns, and throws you back up, the way you came. It catches a body by either foot.
function touchLava() {
  const p = player, half = p.w / 2 - 3;
  if (!lavaAt(p.x - half, p.y) && !lavaAt(p.x + half, p.y)) return;
  if (isImmune(p) || formOf(p).lavaProof) return;
  if (p.hurtT <= 0) hurtPlayer(p, p.x + (Math.sign(p.vx) || p.facing), LAVA.damage, 'fire');
  p.vy = -LAVA.throwUp;
  p.onGround = p.canCutJump = false;
  p.fallTop = p.y;
  burst(p.x, p.y, '#ffb040', 14);
}

// Puts what you picked up in the bag, and says how many you carry (the first time, where to look).
let bagShown = false;
function bagNote(id, n) {
  const have = addItem(id, n);
  if (bagShown) return `${have} in your bag`;
  bagShown = true;
  return 'In your bag: tap the bag button to see it';
}

const overlapsBox = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// Camera follows the player anywhere in the world, clamped to its left and right edges.
function updateCamera(dt) {
  if (player.inWater || player.digging || (player.onGround && (player.y > camGround || camGround - player.y > CAMERA.climbToFollow))) {
    camGround = player.y;
  }
  const targetX = player.x - viewW / 2 + player.facing * CAMERA.lookAhead;
  // Vertically: rest with camGround near the bottom of the view, follow the player down when
  // they drop or dive below it, and scroll up when their head nears the top (flying, big jumps).
  let bottomMargin = baseCamY + viewH - VIEW_HEIGHT + CAMERA.bottomMargin; // gap under the feet (more in portrait)
  bottomMargin = Math.max(bottomMargin, Math.min(viewH * CAMERA.diveMargin, player.digging || player.form === 'squid' ? Infinity : depthBelow(player))); // diving into the dark, digging, or a squid (hunted from every side): see what's below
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
  setView(cam, viewW, viewH);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawLevel(ctx, cam, viewW, viewH);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawVillage(ctx, cam, viewW, time);
  drawTemple(ctx, cam, viewW, time);
  drawCamp(ctx, cam, viewW, time);
  drawSkyCity(ctx, cam, viewW, time);
  drawSteamCity(ctx, cam, viewW, time);
  drawSeaCity(ctx, cam, viewW, time);
  drawDelve(ctx, time);
  drawDwarfCity(ctx, time);
  drawAbyss(ctx);
  drawDeepCity(ctx, time);
  drawSeaGates(ctx, time);
  drawDrakeNests(ctx, cam, viewW);
  drawDragonKingdom(ctx, time);
  drawGiantTree(ctx, time);
  drawWolfLands(ctx, time);
  drawSoulScenery(ctx, time);
  drawShrine(ctx, cam, viewW, time);
  drawMeditationShrines(ctx, time);
  drawSoulLotus(ctx, time);
  drawInfra(ctx, time);
  drawTraders(ctx, time);
  drawLandmarks(ctx, time);
  drawSoulFront(ctx, cam, viewW, viewH, time);
  drawGems(ctx, time);
  drawClams(ctx, time);
  drawForage(ctx, time);
  drawGiants(ctx, cam, viewW, time);
  drawBeasts(ctx, time);
  drawEnemies(ctx, enemies, time);
  drawDrakes(ctx, cam, viewW, time);
  drawSkyFoes(ctx, time);
  drawSharks(ctx, time);
  drawMonsters(ctx, time);
  drawEnergyOrbs(ctx, time);
  drawDeathDrops(ctx, time);
  drawFireballs(ctx);
  drawTunnels(ctx);
  if (deadT <= 0) { drawPlayer(ctx, player, time); drawWebbed(ctx, player, time); }
  drawCampFront(ctx, cam, viewW, time);
  drawWater(ctx, cam, viewW, viewH, time);
  // The abyss and the deep caves have a dark of their own.
  if (!drawAbyssDark(ctx, cam, viewW, viewH, player) && deadT <= 0 && !drawDelveDark(ctx, cam, viewW, viewH, player)) drawSeaDark(ctx, cam, viewW, viewH, player);
  drawLava(ctx, cam, viewW, viewH, time);
  drawDelveLights(ctx, time);
  if (deadT <= 0) drawMoleSense(ctx, player, time);
  drawDwarfCityLights(ctx, time);
  drawBeastLights(ctx, time);
  drawTempleLights(ctx, cam, viewW, time);
  drawSeaLights(ctx, cam, viewW, time);
  drawAbyssLights(ctx, time);
  drawDeepCityLights(ctx, time);
  drawSeaGateLights(ctx, time);
  drawTraderLights(ctx, time);
  if (deadT <= 0) drawPlayerLights(ctx, player, time);
  drawInk(ctx);
  drawWaterMagic(ctx);
  drawSharkLights(ctx, time);
  drawMonsterLights(ctx, time);
  drawFrozen(ctx, time);
  drawStunned(ctx, time);
  drawTamed(ctx, time);
  drawClamLights(ctx, time);
  drawForageLights(ctx, time);
  drawEffects(ctx);
  drawWind(ctx, cam, viewW, viewH, time);
  drawTraderSigns(ctx);
  drawInfraSigns(ctx);
  if (deadT <= 0) drawMeters(ctx, player);
  ctx.restore();
  if (travel) { // fade to black and back when changing maps
    const f = travel.fade ?? FADE;
    ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0, 1 - Math.abs(travel.t - f) / f)})`;
    ctx.fillRect(0, 0, viewW, viewH);
  }
  syncEnergyCount();
  syncHealthBar(player);
}

enterMap(FIRST_MAP);

// Watch the frame rate while playing: if it stays low, draw fewer pixels; once it runs smoothly
// again (say after a hard fight), try one step sharper (see RENDER in config.js).
const fps = { time: 0, frames: 0, upAfter: RENDER.sharpenAfter, sinceUp: Infinity };
function watchFrameRate(gap) {
  if (gap > 0.25) return; // a hiccup or a hidden tab
  fps.time += gap; fps.frames++; fps.sinceUp += gap;
  const rate = fps.frames / fps.time;
  const at = (i) => Math.min(devicePixelRatio || 1, RENDER.steps[i]);
  if (fps.time >= RENDER.checkEvery && rate < RENDER.minFps) {
    fps.time = 0; fps.frames = 0;
    // Step down to the next level that is actually blurrier on this screen, if there is one.
    let next = sharpness + 1;
    while (next < RENDER.steps.length - 1 && at(next) >= at(sharpness)) next++;
    if (next >= RENDER.steps.length || at(next) >= at(sharpness)) return; // as low as it goes
    sharpness = next; resize();
    // Slow again soon after stepping up: that level is too much here, so wait longer next time.
    if (fps.sinceUp < fps.upAfter * 2) fps.upAfter = Math.min(fps.upAfter * 2, RENDER.sharpenAfterMax);
    return;
  }
  if (fps.time >= fps.upAfter && rate >= RENDER.sharpenFps && sharpness > 0) {
    fps.time = 0; fps.frames = 0;
    let next = sharpness - 1;
    while (next > 0 && at(next) <= at(sharpness)) next--;
    if (at(next) > at(sharpness)) { sharpness = next; resize(); fps.sinceUp = 0; }
    return;
  }
  // Keep only the recent past, so one slow or smooth spell doesn't count for ever.
  if (fps.time >= Math.max(RENDER.checkEvery, fps.upAfter) || (fps.time >= RENDER.checkEvery && rate < RENDER.sharpenFps)) { fps.time = 0; fps.frames = 0; }
}

// The spellbook, the bag, the obelisk menu, a trader's stall, the laboratory and the chest pause the game too.
const isWindowOpen = () => isPaused() || isMenuOpen() || isInventoryOpen() || isTradeOpen() || isLabOpen() || isChestOpen();

let last = performance.now();
function frame(now) {
  // rAF timestamps can be slightly earlier than performance.now() at start-up: never step backwards.
  const gap = Math.max(0, (now - last) / 1000);
  const dt = Math.min(0.033, gap);
  last = now;
  pollInput();
  const playing = !isMainMenuOpen() && !isPauseMenuOpen() && !isWindowOpen();
  if (playing) update(dt);
  else if (isMainMenuOpen()) updateCamera(0); // the town, behind the menu
  updateSaveGame(gap);
  draw();
  if (playing && !travel) watchFrameRate(gap);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handy for debugging in the console.
window.game = { player, fireballs, cam, progress, enterMap, get sharpness() { return RENDER.steps[sharpness]; }, get map() { return mapId; }, get enemies() { return enemies; }, get gems() { return gems; }, get giants() { return giants; }, get beasts() { return beasts; }, get drakes() { return drakes; }, get sharks() { return sharks; }, get monsters() { return monsters; }, get skyFoes() { return skyFoes; } };
