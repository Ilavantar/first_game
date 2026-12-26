// The hunting grounds, west of the forest village. Built out of two regions (see levels/world.js for how they work):
//   grounds   the ground, from the forest path in the west to the giants in the east
//   heights   the high hunting grounds: islands floating far above it, for those who can fly
import { buildWorld } from '../world.js';
import grounds from './grounds.js';
import heights from './heights.js';

export const REGIONS = [grounds, heights];

export default buildWorld({
  name: 'Hunting grounds',
  title: 'The hunting grounds',
  // Dusk: [sky top, sky top when high up, sky bottom, far hills].
  sky: ['#33203e', '#120b1e', '#a0584a', '#4a2c44'],
  regions: REGIONS,
});
