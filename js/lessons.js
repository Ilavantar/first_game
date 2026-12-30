// Who teaches which spell, in which city, and what each lesson costs. Growing the temple and the towers
// only makes you ready for a spell (its `unlock`, see spells/index.js); then you find its teacher and pay.
//
// Each teacher is a kind of trader (their looks and words are in teachers.js), placed in `traders` in the
// level data. The temple's (shrine's) own spells are taught by the spirit guide in the soul palace.
// Only plain data here, so tools/check-levels.mjs can check that every spell can be learned somewhere.
//
// Mind the road when you move a spell: what you need to reach a city must be taught before it. High jump
// (the guide) or Bird form (the village) lead to the sky city and the harbour, Fish form (the village) or
// Water breathing (the harbour) to the sea people, Mouse form (the village) to the deep caves,
// High jump or wings to the bough folk, and only wings to the court of the simurgh and the dragon kingdom.
export const LESSONS = {
  guide: { place: 'your soul palace', spells: ['fireball', 'mend', 'highJump', 'comet', 'meteorStorm'] },
  sage: { place: 'the forest village', spells: ['thorn', 'mouse', 'wolfForm', 'bird', 'lionForm'] },
  fisher: { place: 'the forest village', spells: ['waterBolt', 'fish'] },
  windsage: { place: 'the sky city', spells: ['wave', 'raven', 'skyBlade', 'levitation', 'phoenix', 'paradise'] },
  gardener: { place: 'the sky city', spells: ['brambleWall', 'thornSwarm'] },
  engineer: { place: 'the brass harbour', spells: ['waterBreathing', 'light', 'invisibility', 'thunderbolt', 'tornado'] },
  tidesinger: { place: 'the city of the sea people', spells: ['nightVision', 'squidForm', 'lanternfish', 'tidalWave'] },
  runesmith: { place: 'the city of the dwarves', spells: ['moleForm', 'golemForm', 'magmaMoleForm'] },
  seer: { place: 'the city of the deep folk', spells: ['deepFreeze', 'maelstrom'] },
  shaman: { place: 'the city of the bough folk', spells: ['featherLeap', 'tame', 'frogForm'] },
  elder: { place: 'the dragon kingdom', spells: ['dragon', 'stormBlade', 'fireRain', 'elderDragon'] },
};

// What a lesson costs, in energy, by spell id.
export const LESSON_PRICES = {
  // The temple's own
  fireball: 20, mend: 40, highJump: 60, comet: 150, meteorStorm: 320,
  // Nature
  thorn: 20, mouse: 30, wolfForm: 45, featherLeap: 60, tame: 80, bird: 70, lionForm: 90, frogForm: 110, moleForm: 120, golemForm: 140, magmaMoleForm: 210, brambleWall: 180, thornSwarm: 240,
  // Water
  waterBolt: 20, fish: 30, waterBreathing: 45, light: 50, nightVision: 80, invisibility: 90, squidForm: 130, lanternfish: 120,
  tidalWave: 180, deepFreeze: 240, maelstrom: 320,
  // The skies
  wave: 20, raven: 40, skyBlade: 50, levitation: 70, phoenix: 130, thunderbolt: 150, paradise: 200, tornado: 240,
  dragon: 400, stormBlade: 420, fireRain: 450, elderDragon: 800,
};

// Languages (languages.js): who teaches each, where, and what it costs. They need no temple or towers.
export const LANGUAGES = {
  wolf: { name: 'The wolves\' tongue', teacher: 'greymuzzle', place: 'the court of the simurgh', price: 200 },
};

const PLACE = Object.fromEntries(Object.values(LESSONS).flatMap((t) => t.spells.map((id) => [id, t.place])));
export const taughtIn = (id) => PLACE[id];
