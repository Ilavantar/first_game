// Every map in the world, by id. Exits name the map and entry they lead to (see `to` in exits).
import meadow from './meadow/index.js';
import hunting from './hunting/index.js';
import soul from './soul.js';

export const MAPS = { meadow, hunting, soul };
export const FIRST_MAP = 'meadow';
