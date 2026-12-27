// Checks that saves from every version of the game so far still load. tools/saves/ holds one save per
// version of the format (v1.json, v2.json...), from a playthrough that has been everywhere and has
// everything. Each must come out at today's version, and everything it names must still exist: a map, region,
// item, spell or form that was renamed or removed would silently vanish from people's saves.
//
// If this fails, raise VERSION in js/saves.js, add a step to MIGRATIONS that turns the old names into the
// new ones, and add a save of the new version here. Never edit the old saves.
//
// Run it with: node tools/check-saves.mjs   (CI runs it too).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION, upgrade, toCode, fromCode } from '../js/saves.js';
import { MAPS } from '../js/levels/index.js';
import { findPlace } from '../js/places.js';
import { ITEMS } from '../js/inventory.js';
import { RECIPES } from '../js/alchemy.js';
import { BAGS, MARKETS } from '../js/goods.js';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'saves');
// Spell and form files need a browser to load, so their ids are read from the source.
const source = (f) => readFileSync(join(dir, '../../js', f), 'utf8');
const ids = (folder) => new Set([...source(`${folder}/index.js`).matchAll(/from '\.\/(\w+)\.js'/g)]
  .flatMap(([, f]) => [...source(`${folder}/${f}.js`).matchAll(/\bid: '(\w+)'/g)].map((m) => m[1])));
const SPELL_IDS = ids('spells'), FORM_IDS = ids('forms');

const problems = [];
for (let v = 1; v <= VERSION; v++) {
  const file = join(dir, `v${v}.json`);
  const problem = (msg) => problems.push(`v${v}.json: ${msg}`);
  if (!existsSync(file)) { problem('missing: add a save of this version'); continue; }
  const old = JSON.parse(readFileSync(file, 'utf8'));
  if (old.v !== v) problem(`says it's version ${old.v}`);
  const { state, save } = upgrade(old);
  if (state !== 'ok') { problem(`doesn't load (${state})`); continue; }
  const p = save.progress;
  for (const s of [save.at, save.wake, ...save.drops]) if (!findPlace(s.map, s.place)) problem(`no such place: ${s.map} ${s.place}`);
  for (const s of [save.at, save.wake]) if (!FORM_IDS.has(s.form)) problem(`no such form: ${s.form}`);
  for (const id of save.spells) if (id && !SPELL_IDS.has(id)) problem(`no such spell: ${id}`);
  for (const id of Object.keys(p.learned)) if (!SPELL_IDS.has(id)) problem(`no such spell: ${id}`);
  for (const id of [...Object.keys(p.inventory), ...Object.keys(p.chest), ...save.drops.map((d) => d.kind)]) if (!Object.hasOwn(ITEMS, id)) problem(`no such item: ${id}`);
  for (const id of Object.keys(p.recipes)) if (!RECIPES.some((r) => r.id === id)) problem(`no such recipe: ${id}`);
  for (const id of Object.keys(p.bags ?? {})) if (!Object.hasOwn(BAGS, id)) problem(`no such magic bag: ${id}`);
  for (const key of Object.keys(p.market?.notes ?? {})) {
    const [city, id] = key.split('/');
    if (!Object.hasOwn(MARKETS, city) || !Object.hasOwn(ITEMS, id)) problem(`no such market or item: ${key}`);
  }
  for (const key of Object.keys(p.taken)) {
    const [map, kind, place] = key.split('/');
    if (!Object.hasOwn(MAPS, map) || !findPlace(map, place)) problem(`no such place: ${key}`);
    else if (!/^(gem|pearl|egg\d)$/.test(kind) && !Object.hasOwn(ITEMS, kind)) problem(`no such item: ${key}`);
  }
  const back = await fromCode((await toCode(save)).replace(/(.{40})/g, '$1\n'));
  if (back.state !== 'ok' || JSON.stringify(back.save) !== JSON.stringify(save)) problem('changes when it goes through a backup code');
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Saves of every version load (${VERSION} so far).`);
