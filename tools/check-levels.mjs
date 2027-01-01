// Checks the maps for mistakes that are easy to make when editing them by hand:
//   - regions that overlap, or a key the region builder doesn't know (levels/world.js throws for these)
//   - map rows of different lengths, or unknown tile letters
//   - something placed outside its own region, or off the map
//   - something buried in rock (a gem, an enemy, a drake...), or something that should stand on the
//     ground (a tree, a building, a lamp post...) floating in the air or sunk into the ground
//   - a spell or a language nobody teaches, or a teacher who isn't anywhere (lessons.js)
//
// Run it with: node tools/check-levels.mjs   (CI runs it too). It prints every problem it finds and
// exits with an error if there are any.
import { readFileSync, readdirSync } from 'node:fs';
import { RULES, placeRegions } from '../js/levels/world.js';

const problems = [];
const problem = (where, msg) => problems.push(`${where}: ${msg}`);

let MAPS, REGIONS, HUNTING;
try {
  ({ MAPS } = await import('../js/levels/index.js'));
  ({ REGIONS } = await import('../js/levels/meadow/index.js'));
  ({ REGIONS: HUNTING } = await import('../js/levels/hunting/index.js'));
} catch (e) {
  console.error(`The maps don't load: ${e.message}`);
  process.exit(1);
}

const TILES = '.,#gGB=~wmSPRCDLVOA234TKHWFJhl';
const SOLID = new Set('#gGB=mSPRCDVOATKHWFJ');

// Things that float (they must not be inside rock) and things that stand on something (the tile
// at their row is what they stand on, so it must be solid or water, with room above it).
// Anything not listed is only checked for being inside its region and on the map.
const FLOATS = new Set(['gems', 'enemies', 'drakes', 'sharks', 'seaCity.jellies', 'seaCity.fish', 'seaCity.folk', 'monsters', 'deepCity.heart', 'deepCity.folk', 'deepCity.riders', 'skyCity.lamps', 'dragonKingdom.flyers', 'dragonKingdom.seal', 'entries', 'start']);
const STANDS = new Set([
  'trees', 'obelisk', 'giants', 'beasts', 'camp', 'clams', 'forage', 'traders', 'infra', 'shrines',
  'village.huts', 'village.obelisk', 'village.fire', 'village.villagers',
  'temple.obelisk', 'temple.ruins', 'temple.seaweed', 'seaRuins.ruins', 'seaRuins.seaweed',
  'skyCity.obelisk', 'skyCity.buildings', 'skyCity.folk',
  'drakeSkies.ruins', 'drakeSkies.nests',
  'steamCity.buildings', 'steamCity.lamps', 'steamCity.folk',
  'dwarfCity.buildings', 'dwarfCity.lamps', 'dwarfCity.folk', 'delve.props',
  'dragonKingdom.buildings', 'dragonKingdom.braziers', 'dragonKingdom.dragons',
  'giantTree.buildings', 'giantTree.folk', 'giantTree.birds', 'wolfLands.props',
  'abyss.props', 'deepCity.buildings', 'deepCity.lamps', 'deepCity.coral',
  'seaCity.buildings', 'seaCity.lamps', 'seaCity.coral', 'seaCity.kelp', 'seaCity.vents',
]);

// Drawn behind the tiles, so they may stand a little back into a slope.
const BEHIND = new Set(['trees']);

// Calls fn(path, rule, value) for every value in `data` that has a rule.
function eachValue(data, rules, fn, path = '') {
  for (const [key, value] of Object.entries(data)) {
    const rule = rules[key];
    if (!rule) continue;
    const name = path + key;
    if (typeof rule === 'object') { eachValue(value, rule, fn, name + '.'); continue; }
    if (rule.isList) value.forEach((v, i) => fn(name, rule.item, v, i));
    else fn(name, rule, value);
  }
}
const show = (v) => JSON.stringify(v);

// 1. Every thing in a region sits inside that region.
for (const g of [...REGIONS, ...HUNTING]) {
  const w = g.map[0].length, h = g.map.length;
  g.map.forEach((row, r) => {
    if (row.length !== w) problem(`region '${g.id}'`, `map row ${r} has ${row.length} tiles, expected ${w}`);
    for (const [c, ch] of [...row].entries()) if (!TILES.includes(ch)) problem(`region '${g.id}'`, `unknown tile '${ch}' at column ${c}, row ${r}`);
  });
  if (g.ground !== undefined && (g.ground < 0 || g.ground >= h)) problem(`region '${g.id}'`, `ground row ${g.ground} isn't a row of its map (0-${h - 1})`);
  eachValue(g, RULES, (name, rule, v) => {
    for (const [c, r] of rule.spots?.(v) ?? []) {
      const offC = c !== null && (c < 0 || c >= w), offR = r !== null && (r < 0 || r >= h);
      if (offC || offR) {
        problem(`region '${g.id}'`, `${name} ${show(v)} is outside the region (columns 0-${w - 1}, rows 0-${h - 1}). Move it, or put it in the region it's in`);
      }
    }
  });
}

// 2. Nothing off the map, nothing buried, standing things on the ground. Checked on the built map,
// but told in the region's own positions, so you can find them in its file.
function checkThings(where, data, o, map) {
  const W = map[0].length, H = map.length;
  const tile = (c, r) => (c < 0 || c >= W || r >= H ? '#' : r < 0 ? '.' : map[Math.floor(r)][Math.floor(c)]);
  eachValue(data, RULES, (name, rule, v) => {
    const spots = (rule.spots?.(v) ?? []).map(([c, r]) => [c === null ? null : c + o.c, r === null ? null : r + o.r]);
    for (const [c, r] of spots) {
      if ((c !== null && (c < 0 || c >= W)) || (r !== null && r >= H)) problem(where, `${name} ${show(v)} is off the map`);
    }
    const [c, r] = spots[0] ?? [];
    if (c == null || r == null) return;
    if (FLOATS.has(name) && SOLID.has(tile(c, name === 'start' || name === 'entries' ? r - 1 : r))) {
      problem(where, `${name} ${show(v)} is buried in rock`);
    }
    // Of the beasts of the high skies, gargoyles perch on something and the others float.
    if (name === 'skyFoes' && v[2] !== 'gargoyle' && SOLID.has(tile(c, r))) problem(where, `${name} ${show(v)} is buried in rock`);
    if ((name === 'beasts' && v[2] === 'spider') || (name === 'delve.props' && v[2] === 'web') || (name === 'dwarfCity.buildings' && v[2] === 'chandelier') || (name === 'deepCity.buildings' && v[2] === 'hanging') || name === 'giantTree.lanterns' || (name === 'giantTree.buildings' && v[2] === 'pod') || (name === 'giantTree.nests' && v[2] === 'hornet')) {
      // These hang from the rock over them: their row is the first open one under it.
      if (SOLID.has(tile(c, r))) problem(where, `${name} ${show(v)} is buried in rock`);
      else if (!SOLID.has(tile(c, r - 1))) problem(where, `${name} ${show(v)} hangs from thin air (its row should be the first open row under the rock)`);
    } else if (STANDS.has(name) || (name === 'skyFoes' && v[2] === 'gargoyle')) {
      const floor = tile(c, r), above = tile(c, r - 1);
      const inTunnel = name === 'forage' && above === 'm'; // finds may grow in a tiny tunnel
      if (SOLID.has(above) && !BEHIND.has(name) && !inTunnel) problem(where, `${name} ${show(v)} is sunk into the ground (its row should be the row it stands on)`);
      else if (floor === '.' || floor === ',' || floor === 'L' || floor === 'h' || floor === 'l') problem(where, `${name} ${show(v)} stands on thin air (its row should be the row it stands on)`);
    }
  });
}
for (const [id, data] of Object.entries(MAPS)) {
  data.map.forEach((row, r) => {
    if (row.length !== data.map[0].length) problem(`map '${id}'`, `row ${r} has ${row.length} tiles, expected ${data.map[0].length}`);
  });
  const regions = { meadow: REGIONS, hunting: HUNTING }[id];
  if (regions) {
    const { pos } = placeRegions(regions);
    for (const g of regions) checkThings(`region '${g.id}'`, g, pos.get(g.id), data.map);
  } else {
    checkThings(`map '${id}'`, data, { c: 0, r: 0 }, data.map);
  }
}

// 3. The sharks close every way down to the sea city: no swim from the open sea (the top row of the
// region's water) into the city's area stays out of sight of every shark. Counted conservatively: a
// shark only counts where it sees you from both ends of its cruise, and a little margin is kept.
const { sharkHomes } = await import('../js/sharks.js');
const { SHARK, TILE } = await import('../js/config.js');
for (const g of REGIONS) {
  const area = g.seaCity?.area;
  if (!g.sharks || !area) continue;
  const W = g.map[0].length, H = g.map.length;
  const wet = (c, r) => c >= 0 && c < W && r >= 0 && r < H && (g.map[r][c] === '~' || g.map[r][c] === 'w');
  const sight = (SHARK.sightRange - SHARK.bob * TILE - 24) / TILE;
  const homes = sharkHomes(g.sharks);
  const seen = (c, r) => homes.some((h) => {
    const x = c + 0.5, y = r + 0.5;
    return Math.hypot(x - (h.c - h.half), y - h.r) < sight && Math.hypot(x - (h.c + h.half), y - h.r) < sight;
  });
  for (const h of homes) if (!wet(Math.floor(h.c), Math.floor(h.r))) problem(`region '${g.id}'`, `a shark of the school at row ${h.r} lives in rock, at column ${h.c.toFixed(1)}`);
  const inCity = (c, r) => c >= area[0] && c < area[0] + area[1] && r >= area[2];
  const done = new Uint8Array(W * H);
  const queue = [];
  for (let c = 0; c < W; c++) if (wet(c, 0) && !seen(c, 0)) { done[c] = 1; queue.push([c, 0]); }
  const from = new Map();
  let leak = null;
  while (queue.length && !leak) {
    const [c, r] = queue.shift();
    if (inCity(c, r)) { leak = [c, r]; break; }
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      const nc = c + dc, nr = r + dr;
      if (!wet(nc, nr) || done[nr * W + nc] || seen(nc, nr)) continue;
      if (dc && dr && !wet(c + dc, r) && !wet(c, r + dr)) continue; // no squeezing through a corner
      done[nr * W + nc] = 1;
      from.set(nr * W + nc, [c, r]);
      queue.push([nc, nr]);
    }
  }
  if (leak) {
    const path = [];
    for (let p = leak; p; p = from.get(p[1] * W + p[0])) path.unshift(p);
    const via = path.filter((_, i) => i % Math.max(1, Math.floor(path.length / 8)) === 0 || i === path.length - 1);
    problem(`region '${g.id}'`, `a swimmer can reach the sea city without passing a shark, e.g. via ${via.map(show).join(' ')}. Add a school (sharks) there`);
  }
}

// 4. The burrows can only be entered by a mouse, or past the guardian of the amber den, or by the wolf road (check 10; both count
// as shut here): every other way in from the open air passes a tiny tunnel ('m'). Checked on the built map: the cave tiles of the burrows that touch the open air (not counting
// the tunnels) may only make up a small notch, the burrow's mouth that you hop in and out of.
{
  const meadow = MAPS.meadow.map, { pos } = placeRegions(REGIONS);
  const g = REGIONS.find((x) => x.id === 'burrows'), o = pos.get('burrows');
  const H = meadow.length, W = meadow[0].length;
  const den = pos.get('mesas').c; // the columns west of here are the den's
  const at = (c, r) => (c < den || c >= W || r < 0 || r >= H ? '#' : meadow[r][c]);
  const cave = (c, r) => ',w'.includes(at(c, r));
  const seen = new Set();
  for (let r = o.r; r < o.r + g.map.length; r++) {
    for (let c = o.c; c < o.c + g.map[0].length; c++) {
      if (!cave(c, r) || seen.has(r * W + c)) continue;
      const part = [[c, r]];
      seen.add(r * W + c);
      let open = false;
      for (let i = 0; i < part.length; i++) {
        const [pc, pr] = part[i];
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nc = pc + dc, nr = pr + dr;
          if (at(nc, nr) === '.') open = true;
          if (cave(nc, nr) && !seen.has(nr * W + nc)) { seen.add(nr * W + nc); part.push([nc, nr]); }
        }
      }
      if (open && part.length > 4) {
        problem(`region 'burrows'`, `the caves open to the air without a tiny tunnel in the way, near column ${c - o.c}, row ${r - o.r}: only a mouse may get in`);
      }
    }
  }
}

// 4b. The wide tunnel: there's a way from the open mesas into the amber vault with room for a body
// 3 tiles wide and 2 tall (an elder dragon). Exactly one guardian
// stands in it, under a roof no more than 3 tiles up, and 4 wherever it can chase you: no room to sneak over it.
{
  const map = MAPS.meadow.map, W = map[0].length, { pos } = placeRegions(REGIONS);
  const mesas = pos.get('mesas'), den = pos.get('amberDen'), burrows = pos.get('burrows');
  const open = (c, r) => c >= 0 && c < W && r >= den.r && r < map.length && !SOLID.has(map[r][c]);
  const fits = (c, r) => [0, 1, 2].every((x) => open(c + x, r) && open(c + x, r + 1));
  const seen = new Set(), queue = [];
  const visit = (c, r) => { if (c < mesas.c + 9 && fits(c, r) && !seen.has(r * W + c)) { seen.add(r * W + c); queue.push([c, r]); } };
  visit(mesas.c + 6, mesas.r + 12);
  for (const [c, r] of queue) { visit(c + 1, r); visit(c - 1, r); visit(c, r + 1); visit(c, r - 1); }
  if (!queue.some(([c, r]) => c >= burrows.c && r >= burrows.r + 5)) problem(`region 'amberDen'`, 'there is no wide way through it from the mesas into the burrows');
  const guards = MAPS.meadow.beasts.filter((b) => b[2] === 'amberhide');
  if (guards.length !== 1) problem(`region 'amberDen'`, `there should be one amberhide guarding it, not ${guards.length}`);
  for (const [c, r] of guards) {
    for (let x = c - 7; x <= c + 15; x++) {
      const most = Math.abs(x - c) < 2 ? 3 : 4;
      if (open(Math.floor(x), r - most - 1)) problem(`region 'amberDen'`, `the roof is too high at map column ${Math.floor(x)}: you could sneak over the guardian`);
    }
  }
}

// 5. The city of the dwarves is safe: nothing that hunts you lives in it, or close enough to its gate to follow you in.
{
  const { pos } = placeRegions(REGIONS), o = pos.get('dwarfCity');
  const g = REGIONS.find((x) => x.id === 'dwarfCity'), GAP = 10; // columns kept clear in front of the gate
  for (const kind of ['beasts', 'enemies', 'giants', 'drakes', 'sharks']) {
    for (const v of MAPS.meadow[kind] ?? []) {
      if (v[0] > o.c - GAP && v[0] < o.c + g.map[0].length && v[1] >= o.r && v[1] <= o.r + g.map.length) {
        problem(`region 'dwarfCity'`, `${kind} ${show(v)} (map position) is in the city or at its gate, and the city is safe`);
      }
    }
  }
}

// 6. The way down to the city of the deep folk: a squid (the biggest form that swims) can get there from the open sea,
// every monster of the abyss has room for its body where it lives, and none lives in the city, which is safe.
{
  const { MONSTERS } = await import('../js/config.js');
  const map = MAPS.meadow.map, W = map[0].length, H = map.length, { pos } = placeRegions(REGIONS);
  const wet = (c, r) => c >= 0 && c < W && r >= 0 && r < H && '~w'.includes(map[r][c]);
  const sea = pos.get('sea'), city = MAPS.meadow.deepCity.area;
  const room = (c, r) => wet(c, r) && wet(c + 1, r) && wet(c, r + 1) && wet(c + 1, r + 1); // two tiles each way
  const seen = new Set(), queue = [];
  const visit = (c, r) => { if (room(c, r) && !seen.has(r * W + c)) { seen.add(r * W + c); queue.push([c, r]); } };
  for (let c = 0; c < W; c++) visit(c, sea.r);
  let arrived = false;
  for (let i = 0; i < queue.length && !arrived; i++) {
    const [c, r] = queue[i];
    arrived = r > city[2] + 10 && c > city[0] && c < city[0] + city[1];
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) visit(c + dc, r + dr);
  }
  if (!arrived) problem(`region 'deepCity'`, 'there is no way down to it from the sea wide enough for a squid');
  for (const v of MAPS.meadow.monsters) {
    const [c, r, kind] = v, K = MONSTERS[kind];
    if (!K?.radius) { problem('monsters', `${show(v)} (map position): unknown kind`); continue; }
    const m = K.radius / TILE;
    if (![[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([x, y]) => wet(Math.floor(c + x), Math.floor(r + y)))) problem('monsters', `${show(v)} (map position) has no room for its body there`);
    if (r >= city[2] && c >= sea.c) problem(`region 'deepCity'`, `monster ${show(v)} (map position) is in the city, and the city is safe`);
  }
}

// 7. The high skies: an elder dragon (the biggest form that flies) can get from the drake skies up to the dragon kingdom,
// which is safe, and every star shard lies where only a small bird can go: not that dragon, a sky dragon or someone on foot.
{
  const { SKY_FOES } = await import('../js/config.js');
  const meadow = MAPS.meadow, map = meadow.map, W = map[0].length, { pos } = placeRegions(REGIONS);
  const drakes = pos.get('drakeSkies'), kingdom = pos.get('dragonKingdom');
  const bottom = drakes.r + 20, left = drakes.c;
  const open = (c, r) => c >= left && c < W && r >= 0 && r < bottom && !SOLID.has(map[r][c]);
  // Every tile a body w x h tiles big can cover, coming from the open sky at the bottom.
  const reach = (w, h) => {
    const fits = (c, r) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!open(c + x, r + y)) return false; return true; };
    const seen = new Set(), covered = new Set(), queue = [];
    const visit = (c, r) => { if (!seen.has(r * W + c) && fits(c, r)) { seen.add(r * W + c); queue.push([c, r]); } };
    for (let c = left; c < W; c++) visit(c, bottom - h);
    for (const [c, r] of queue) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) covered.add((r + y) * W + c + x);
      visit(c + 1, r); visit(c - 1, r); visit(c, r + 1); visit(c, r - 1);
    }
    return covered;
  };
  const elder = reach(3, 2);
  if (![...elder].some((i) => i < (kingdom.r + 40) * W)) problem(`region 'dragonKingdom'`, 'there is no way up to it wide enough for an elder dragon');
  const bird = reach(1, 1), dragon = reach(2, 2), walker = reach(1, 2);
  for (const v of meadow.forage.filter((f) => f[2] === 'starShard')) {
    const i = (Math.floor(v[1]) - 1) * W + Math.floor(v[0]);
    if (!bird.has(i)) problem('forage', `${show(v)} (map position): a small bird can't get to this star shard`);
    else if (dragon.has(i) || walker.has(i)) problem('forage', `${show(v)} (map position): this star shard isn't only for small birds`);
  }
  for (const v of meadow.skyFoes) if (!SKY_FOES[v[2]]?.radius) problem('skyFoes', `${show(v)} (map position): unknown kind`);
  if (!(meadow.wind > 0)) problem(`region 'dragonKingdom'`, 'there is no wind at the top of the world');
  for (let r = kingdom.r; r < drakes.r; r++) if (!open(left, r)) problem('the high skies', `the west side is shut at map row ${r}: you should be able to fly in from there`);
  for (const kind of ['enemies', 'giants', 'beasts', 'drakes', 'skyFoes']) {
    for (const v of meadow[kind] ?? []) if (v[0] >= left && v[1] < kingdom.r + 46) problem(`region 'dragonKingdom'`, `${kind} ${show(v)} (map position) is in the kingdom, and the kingdom is safe`);
  }
}

// 8. The high hunting grounds are for flying only: nobody on foot can jump up to an island from the ground, or from one
// island to another at about its height or higher. Counted for the best jumpers: High jump, the lion, the wolf and the frog.
// Every kind of enemy there is known, and circles clear of the rock.
{
  const { HUMAN, HIGH_JUMP, FEATHER_LEAP, LION, WOLF_FORM, FROG, HIGH_FLYERS, ENEMY, TILE } = await import('../js/config.js');
  const map = MAPS.hunting.map, W = map[0].length, { pos } = placeRegions(HUNTING), o = pos.get('heights'), ground = pos.get('grounds').r;
  const solid = (c, r) => c < 0 || c >= W || r >= map.length || (r >= 0 && SOLID.has(map[r][c]));
  const tops = []; // everything you can stand on: { a, b (first and last column), r }
  map.forEach((row, r) => {
    for (let c = 0; c < W; c++) {
      if (!solid(c, r) || solid(c, r - 1)) continue;
      const a = c;
      while (c + 1 < W && solid(c + 1, r) && !solid(c + 1, r - 1)) c++;
      tops.push({ a, b: c, r });
    }
  });
  const jumpers = [[Math.max(HIGH_JUMP.speed, FEATHER_LEAP.speed), HUMAN.runSpeed, HUMAN.w], [LION.jumpSpeed, LION.runSpeed, LION.w], [WOLF_FORM.jumpSpeed, WOLF_FORM.runSpeed, WOLF_FORM.w], [FROG.jumpSpeed, FROG.runSpeed, FROG.w]];
  const G = HUMAN.gravity, DOWN = 8; // an island up to this many rows lower counts as about as high
  for (const to of tops.filter((t) => t.r < ground)) {
    for (const from of tops) {
      const up = (from.r - to.r) * TILE, gap = Math.max(0, to.a - from.b - 1, from.a - to.b - 1) * TILE;
      if (from === to || up < -DOWN * TILE) continue;
      const reach = jumpers.some(([jump, run, w]) => {
        const over = jump * jump / (2 * G) - up;
        return over >= 0 && gap <= run * (jump / G + Math.sqrt(2 * over / G)) + w;
      });
      if (reach) problem(`region 'heights'`, `the island at columns ${to.a}-${to.b}, row ${to.r - o.r} can be reached by jumping from columns ${from.a}-${from.b}, row ${from.r - o.r}: only flying should get there`);
    }
  }
  for (const [c, r, orbit, kind = 'bat'] of MAPS.hunting.enemies) {
    if (!['bat', 'hunter', 'green', 'spitter'].includes(kind) && !HIGH_FLYERS[kind]) problem('enemies', `[${c}, ${r}] (map position): unknown kind '${kind}'`);
    if (r >= ground) continue;
    const reach = (orbit + (HIGH_FLYERS[kind]?.radius ?? ENEMY.radius)) / TILE;
    for (let i = 0; i < 32; i++) {
      const x = c + Math.cos(i * Math.PI / 16) * reach, y = r - o.r + Math.sin(i * Math.PI / 16) * reach;
      if (solid(Math.floor(x), Math.floor(y + o.r))) { problem(`region 'heights'`, `the ${kind} at [${c}, ${r - o.r}] circles into rock`); break; }
    }
  }
}

// 9. The great tree. Climbing it from the forest at its foot to its city, and on to the last bough, takes High jump: plain
// jumps don't even get onto it. The boughs of the west crown are a climb for the frog (and whoever jumps as high), all the way to the
// court: no lion, wolf or plain jump gets into it. An elder dragon (the biggest form that flies) fits through both ways up to the court, by
// the boughs and by the storm gulf, and there's no third. Nothing in the gulf or the hollow to rest on, and nothing hunts in the city or the court.
{
  const { HUMAN, HIGH_JUMP, FEATHER_LEAP, LION, WOLF_FORM, FROG, TILE } = await import('../js/config.js');
  const meadow = MAPS.meadow, map = meadow.map, { pos } = placeRegions(REGIONS), east = pos.get('amberDen').c;
  const city = meadow.giantTree.havens.find((h) => h[4] === 'city'), court = meadow.giantTree.havens.find((h) => h[4] === 'court');
  const ground = pos.get('rootwood').r + 14, bough = pos.get('highBoughs').r + 25; // the last bough, under the storm hollow
  const solid = (c, r) => c < 0 || c >= east || r >= map.length || (r >= 0 && SOLID.has(map[r][c]));
  // Everywhere someone who jumps this well can stand, starting in the forest, worked out by jumping from every spot in every direction.
  const climb = ({ jump, run, w, h }) => {
    const G = HUMAN.gravity, dt = 1 / 60, half = w / 2 - 0.5, STEP = 10;
    const hits = (x, y) => { // a body standing with its feet at (x, y)
      for (let r = Math.floor((y - h) / TILE); r <= Math.floor((y - 0.01) / TILE); r++) if (solid(Math.floor((x - half) / TILE), r) || solid(Math.floor((x + half) / TILE), r)) return true;
      return false;
    };
    const seen = new Set(), queue = [];
    const stand = (x, r) => { x = Math.round(x / STEP) * STEP; const k = r * 10000 + x / STEP; if (!seen.has(k) && !hits(x, r * TILE) && hits(x, r * TILE + 1)) { seen.add(k); queue.push([x, r]); } };
    const fly = (x, y, vy, turns) => {
      for (let i = 0; i < 200; i++) {
        const dir = i * dt < turns[1] ? turns[0] : turns[2], nx = x + dir * run * dt;
        if (!hits(nx, y)) x = nx;
        vy = Math.min(900, vy + G * dt);
        const ny = y + vy * dt;
        if (!hits(x, ny)) { y = ny; continue; }
        if (vy > 0) { stand(x, Math.round((y + 16) / TILE)); return; }
        vy = 0;
      }
    };
    stand((pos.get('rootwood').c + 114) * TILE, ground);
    for (const [x, r] of queue) {
      const y = r * TILE;
      for (const d of [-1, 1]) {
        if (!hits(x + d * STEP, y)) { if (hits(x + d * STEP, y + 1)) stand(x + d * STEP, r); else fly(x + d * STEP, y, 0, [0, 9, 0]); }
        for (const t of [0.25, 0.5, 0.75, 1, 9]) for (const then of [0, -d]) if (t < 9 || !then) fly(x, y, -jump, [d, t, then]);
        fly(x, y, -jump, [0, 0.35, d]); fly(x, y, -jump, [0, 0.6, d]);
      }
    }
    return queue;
  };
  const human = { jump: HUMAN.jumpSpeed, run: HUMAN.runSpeed, w: HUMAN.w, h: HUMAN.h };
  const inside = ([x, r], a) => x / TILE > a[0] && x / TILE < a[0] + a[1] && r > a[2] && r <= a[3];
  const high = climb({ ...human, jump: Math.max(HIGH_JUMP.speed, FEATHER_LEAP.speed) });
  if (!high.some((s) => inside(s, city))) problem('the great tree', `High jump doesn't get you up to the city: only to map row ${Math.min(...high.map((s) => s[1]))}`);
  else if (!high.some((s) => s[1] === bough)) problem('the great tree', `High jump doesn't get you up to the last bough: only to map row ${Math.min(...high.map((s) => s[1]))}`);
  if (climb(human).some((s) => inside(s, city))) problem('the great tree', 'plain jumps get you up to the city: it should take High jump, a form or flying');
  const wing = pos.get('westCrown'), hollow = pos.get('highBoughs'), terrace = meadow.giantTree.havens.find((h) => h[4] === 'terrace');
  if (!climb({ jump: FROG.jumpSpeed, run: FROG.runSpeed, w: FROG.w, h: FROG.h }).some((s) => inside(s, court))) problem('the great tree', 'a frog can\'t climb the west crown up to the court');
  for (const [name, K] of [['lion', LION], ['wolf', WOLF_FORM], ['human', { jumpSpeed: HUMAN.jumpSpeed, ...HUMAN }]]) {
    if (climb({ jump: K.jumpSpeed, run: K.runSpeed, w: K.w, h: K.h }).some(([x, r]) => r < bough || (x / TILE < east && x / TILE < wing.c + 65 && r <= wing.r + 90))) problem('the great tree', `a ${name} can jump up into the west crown or past the last bough: those leaps should be the frog's`);
  }
  // Flying: every tile a body w x h tiles big can be in, coming from the open sky.
  const reach = (w, h, shut = () => false) => {
    const W = east, fits = (c, r) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (r + y < 0 || solid(c + x, r + y) || shut(c + x, r + y)) return false; return true; };
    const seen = new Set(), queue = [];
    const visit = (c, r) => { if (!seen.has(r * W + c) && fits(c, r)) { seen.add(r * W + c); queue.push([c, r]); } };
    visit(1, 200);
    for (const [c, r] of queue) { visit(c + 1, r); visit(c - 1, r); visit(c, r + 1); visit(c, r - 1); }
    return queue;
  };
  const within = (a) => ([c, r]) => c > a[0] + 20 && c < a[0] + a[1] - 20 && r > a[2] + 12 && r < a[3];
  const floor = terrace[3] + 1, byBoughs = (c, r) => r === floor && c < wing.c + 65, byGulf = (c, r) => r === floor && c >= wing.c + 65; // the two gaps in the terrace's floor
  if (!reach(3, 2, byGulf).some(within(court))) problem('the great tree', 'there is no way up to the court through the boughs of the west crown wide enough for an elder dragon');
  if (!reach(3, 2, byBoughs).some(within(court))) problem('the great tree', 'there is no way up to the court through the storm gulf wide enough for an elder dragon');
  if (reach(1, 1, (c, r) => byBoughs(c, r) || byGulf(c, r)).some(within(court))) problem('the great tree', 'there is a way into the court besides the two gaps in the terrace\'s floor');
  for (const [what, c0, c1, r0, r1] of [['storm gulf', wing.c + 67, wing.c + 104, wing.r, wing.r + 92], ['storm hollow', hollow.c + 12, hollow.c + 128, hollow.r, hollow.r + 21]]) {
    for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) if (solid(c, r)) { problem('the great tree', `something solid in the ${what}, at map column ${c}, row ${r}: there should be nothing to rest on`); r = r1; break; }
  }
  for (const kind of ['enemies', 'giants', 'beasts', 'drakes', 'skyFoes']) {
    for (const [c, r, what] of meadow[kind] ?? []) for (const a of [city, court, terrace]) if (c > a[0] + 8 && c < a[0] + a[1] - 8 && r > a[2] + 6 && r <= a[3]) problem('the great tree', `${kind} [${c}, ${r}, ${what}] (map position) is in the ${a[4]}, which is safe`);
  }
}

// 10. The wolf road: from the wolfwood into the worm galleries there's room for a body 3 tiles wide and 2 tall (an elder dragon),
// and the only way to it is through the throat of the den, where the pack leader lies. The pack lives inside its own land,
// and its one guard stands just outside, where you can talk to them in peace.
{
  const meadow = MAPS.meadow, map = meadow.map, W = map[0].length, { pos } = placeRegions(REGIONS);
  const wood = pos.get('wolfwood'), road = pos.get('rootways'), caves = pos.get('wormGalleries'), [left, wide, top, bottom] = meadow.wolfLands.area;
  const leaders = meadow.beasts.filter((b) => b[2] === 'packLeader'), guards = meadow.traders.filter((t) => t[2] === 'wolfGuard');
  const open = (c, r) => c >= 0 && c < W && r >= wood.r - 20 && r < map.length && !SOLID.has(map[r][c]);
  // Does a body w x h tiles big, coming from the border, get to where `there` says?
  const reach = (w, h, there, shut = -1) => {
    const fits = (c, r) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (c + x === shut || !open(c + x, r + y)) return false; return true; };
    const seen = new Set(), queue = [];
    const visit = (c, r) => { if (c < caves.c + 20 && !seen.has(r * W + c) && fits(c, r)) { seen.add(r * W + c); queue.push([c, r]); } };
    visit(left + wide + 1, wood.r + 17);
    for (const [c, r] of queue) { if (there(c, r)) return true; visit(c + 1, r); visit(c - 1, r); visit(c, r + 1); visit(c, r - 1); }
    return false;
  };
  if (leaders.length !== 1) problem(`region 'wolfwood'`, `there should be one packLeader, not ${leaders.length}`);
  if (!reach(3, 2, (c, r) => c >= caves.c + 4 && r >= caves.r)) problem(`region 'rootways'`, 'there is no wide way from the wolfwood into the worm galleries');
  for (const [c] of leaders) if (reach(1, 1, (x, r) => x < road.c + 60 && r >= road.r, Math.floor(c))) problem(`region 'wolfwood'`, 'there is a way to the wolf road round the pack leader');
  for (const [c, r, kind] of meadow.beasts) if (['giantWolf', 'packLeader'].includes(kind) && !(c > left && c < left + wide && r > top && r <= bottom)) problem(`region 'wolfwood'`, `${kind} [${c}, ${r}] (map position) lives outside the wolves' land`);
  if (guards.length !== 1 || guards[0][0] <= left + wide || guards[0][0] > left + wide + 8) problem(`region 'wolfwood'`, 'there should be one wolfGuard, just outside the border');
}

// 11. The ways to the city of the dwarves for nature magic and for swimmers. A mole (the magma mole is 2 tiles each way) can dig
// from the forest floor to the city's gate without touching lava, and the runs it digs through are for diggers only. A squid
// can swim from the quay of the drowned road to the open sea and down to the city of the deep folk, and nothing hunts near that quay.
{
  const meadow = MAPS.meadow, map = meadow.map, W = map[0].length, H = map.length, { pos } = placeRegions(REGIONS);
  const at = (c, r) => (c < 0 || c >= W || r < 0 || r >= H ? '#' : map[r][c]);
  // Every place (its top-left tile) a body 2 tiles each way gets to from [c, r], through tiles that pass `free`.
  const reach = (c, r, free) => {
    const fits = (x, y) => free(at(x, y)) && free(at(x + 1, y)) && free(at(x, y + 1)) && free(at(x + 1, y + 1));
    const seen = new Set(), queue = [];
    const visit = (x, y) => { if (!seen.has(y * W + x) && fits(x, y)) { seen.add(y * W + x); queue.push([x, y]); } };
    visit(c, r);
    for (const [x, y] of queue) { visit(x + 1, y); visit(x - 1, y); visit(x, y + 1); visit(x, y - 1); }
    return queue;
  };
  const woods = pos.get('woods'), runs = pos.get('moleRuns'), city = pos.get('dwarfCity'), road = pos.get('drownedRoad'), sea = pos.get('sea');
  const under = (ch) => 'g,'.includes(ch) || ch === '.';
  const dug = reach(woods.c + 19, woods.r + 12, under);
  if (!dug.some(([c, r]) => c >= city.c && r >= city.r)) problem(`region 'moleRuns'`, 'a mole can\'t dig from the forest to the city of the dwarves');
  const inRuns = ([c, r]) => c >= runs.c && c < runs.c + 22 && r >= runs.r + 2 && r < runs.r + 52;
  const walked = new Set(reach(woods.c + 19, woods.r + 12, (ch) => under(ch) && ch !== 'g').map(String));
  if (dug.filter(inRuns).some((p) => walked.has(String(p)))) problem(`region 'moleRuns'`, 'you can get into them without digging');
  // Through cave water alone, so not round by the open sea. The gates (`G`, see seaGates.js) count as open here.
  const swum = reach(road.c + 14, road.r + 54, (ch) => 'wG'.includes(ch)), deep = pos.get('deepCity');
  if (!swum.some(([c, r]) => c >= sea.c && r < road.r + 20)) problem(`region 'drownedRoad'`, 'there is no way through it to the open sea wide enough for a squid');
  if (!swum.some(([c, r]) => c >= deep.c && c < deep.c + 8 && r >= deep.r)) problem(`region 'blindDeep'`, 'there is no way through it to the city of the deep folk wide enough for a squid');
  for (const v of meadow.monsters) if (v[0] < road.c + 40 && v[0] >= city.c && v[1] >= road.r) problem(`region 'drownedRoad'`, `monster ${show(v)} (map position) is too near the quay, which is safe`);
  // Shut, the gates leave no way in: not from the quay, the sea or the city, for a body of any size.
  const wet = (c, r) => 'w~,.'.includes(at(c, r)), seen = new Set(), queue = [];
  const visit = (c, r) => { if (r >= sea.r && !seen.has(r * W + c) && wet(c, r)) { seen.add(r * W + c); queue.push([c, r]); } };
  const from = (c, r) => { seen.clear(); queue.length = 0; visit(c, r); for (const [x, y] of queue) { visit(x + 1, y); visit(x - 1, y); visit(x, y + 1); visit(x, y - 1); } return new Set(seen); };
  const quay = from(road.c + 14, road.r + 54), open = from(sea.c + 12, sea.r + 42), blind = pos.get('blindDeep');
  const inside = [[road.c + 40, road.r + 60], [blind.c + 20, blind.r + 2]], { gates, wheel } = meadow.seaGates;
  for (const [c, r] of inside) for (const [set, where] of [[quay, 'the quay'], [open, 'the sea']]) if (!wet(c, r) || set.has(r * W + c)) problem(`region 'drownedRoad'`, `you can get past its gates while they're shut, from ${where}`);
  const byWheel = (Math.floor(wheel[1]) - 2) * W + Math.floor(wheel[0]);
  if (!open.has(byWheel)) problem(`region 'deepCity'`, 'the wheel of the sea passage can\'t be reached from the sea');
  if (quay.has(byWheel)) problem(`region 'deepCity'`, 'the wheel of the sea passage can be reached from the quay while the gates are shut');
  const tiles = gates.flatMap(([c, w, top, bottom]) => Array.from({ length: w * (bottom - top) }, (_, i) => [c + i % w, top + Math.floor(i / w)]));
  if (gates.length !== 3 || tiles.some(([c, r]) => at(c, r) !== 'G') || map.join('').split('G').length - 1 !== tiles.length) problem('seaGates', 'the gates and the `G` tiles of the map should be in the same places');
}

// Every spell that must be earned has one teacher and a price (lessons.js), and every teacher stands somewhere.
// Spell files need a browser to load, so their ids are read from the source.
{
  const { LESSONS, LESSON_PRICES, LANGUAGES } = await import('../js/lessons.js');
  const dir = new URL('../js/spells/', import.meta.url);
  const earned = readdirSync(dir).map((f) => readFileSync(new URL(f, dir), 'utf8')).filter((s) => /^  unlock: \{/m.test(s)).map((s) => /^  id: '(\w+)'/m.exec(s)[1]);
  const taught = Object.values(LESSONS).flatMap((t) => t.spells);
  for (const id of earned) {
    const n = taught.filter((t) => t === id).length;
    if (n !== 1) problem('lessons.js', `${n ? 'more than one teacher' : 'nobody'} teaches '${id}'`);
    if (!(LESSON_PRICES[id] > 0)) problem('lessons.js', `'${id}' has no price`);
  }
  for (const id of taught) if (!earned.includes(id)) problem('lessons.js', `'${id}' isn't a spell that can be learned`);
  const placed = Object.values(MAPS).flatMap((m) => (m.traders ?? []).map(([, , kind]) => kind));
  for (const kind of Object.keys(LESSONS)) if (!placed.includes(kind)) problem('lessons.js', `the teacher '${kind}' isn't placed in any map`);
  for (const [id, l] of Object.entries(LANGUAGES)) {
    if (!placed.includes(l.teacher)) problem('lessons.js', `'${l.teacher}', who teaches the language '${id}', isn't placed in any map`);
    if (!(l.price > 0)) problem('lessons.js', `the language '${id}' has no price`);
  }
}

// Every market has goods, a magic bag and a place in the world, every recipe can be found somewhere, and what an alchemist
// or a trader is said to deal in exists.
{
  const { MARKETS, GOODS, BAGS } = await import('../js/goods.js');
  const { SHOPS, RECIPES } = await import('../js/alchemy.js');
  const { ITEMS } = await import('../js/inventory.js');
  const { TRADE } = await import('../js/config.js');
  const placed = MAPS.meadow.traders.map(([, , kind]) => kind);
  for (const kind of [...Object.keys(MARKETS), ...Object.keys(SHOPS)]) if (placed.filter((k) => k === kind).length !== 1) problem('markets', `'${kind}' should stand in the first map, once`);
  for (const kind of Object.keys(MARKETS)) {
    if (!Object.values(GOODS).some((g) => g.from === kind)) problem('goods.js', `the market '${kind}' sells nothing`);
    if (!Object.values(BAGS).some((b) => b.at === kind)) problem('goods.js', `the market '${kind}' has no magic bag`);
  }
  for (const [id, g] of Object.entries(GOODS)) if (!MARKETS[g.from] || !(g.price > 0) || !(g.kg > 0)) problem('goods.js', `'${id}' needs a market, a price and a weight`);
  for (const kind of Object.keys(SHOPS)) if (!RECIPES.some((r) => r.shop === kind)) problem('alchemy.js', `the alchemist '${kind}' sells no recipe`);
  for (const [kind, prices] of Object.entries(TRADE.prices)) for (const id of Object.keys(prices)) if (!ITEMS[id]) problem('config.js', `the trader '${kind}' buys '${id}', which doesn't exist`);
}

if (problems.length) {
  console.error(`${problems.length} problem${problems.length > 1 ? 's' : ''} in the maps:\n` + problems.map((p) => '  ' + p).join('\n'));
  process.exit(1);
}
console.log(`Maps look fine: ${Object.keys(MAPS).join(', ')} (${REGIONS.length + HUNTING.length} regions).`);
