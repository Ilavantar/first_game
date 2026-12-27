// Is this creature on your side for now (the Taming charm, see taming.js)? On its own here so that every enemy's
// module can ask.
import { progress } from './progress.js';

export const isTamed = (e) => e.tamedT > 0;

// Is it at peace with you for good? Neither of you can hurt the other. The giant wolves, once their guard has let you in (wolfFolk.js).
export const atPeace = (e) => (e.kind === 'giantWolf' || e.kind === 'packLeader') && progress.friends.wolves === true;
