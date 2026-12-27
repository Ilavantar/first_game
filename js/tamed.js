// Is this creature on your side for now (the Taming charm, see taming.js)? On its own here so that every enemy's
// module can ask.
export const isTamed = (e) => e.tamedT > 0;
