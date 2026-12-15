// White raven form: flies like the bird, but its wings tire far more slowly (RAVEN in config.js).
import { makeFlyer } from './bird.js';
import { RAVEN } from '../config.js';

export default makeFlyer({
  id: 'raven',
  flightTime: RAVEN.flightTime,
  colors: {
    tail: '#c9d3e0', farWing: '#b9c4d4', body: '#f4f7fb', tired: '#ffd9a0',
    belly: '#ffffff', beak: '#3a3f4a', eye: '#4fb8ff', nearWing: '#dfe6f0', feet: '#3a3f4a',
  },
  // A raven's wedge-shaped tail.
  tail(ctx) {
    ctx.beginPath();
    ctx.moveTo(-9, -1); ctx.lineTo(-17, -4); ctx.lineTo(-21, 0.5); ctx.lineTo(-17, 5); ctx.lineTo(-9, 3);
    ctx.fill();
  },
});
