# first_game

The start of a metroidvania that runs in the browser, with touch controls for phones.

Play it at https://ilavantar.github.io/first_game/

## Controls

- Touch: ◀ ▶ move, blue button jump, sword button swings, orange button shoots a fireball.
- Keyboard: arrows or A/D move, Space/W/Up jump, J or X sword, K or C fireball.

## Code layout

- `index.html`, `style.css`: page and on-screen buttons.
- `js/main.js`: canvas setup, game loop, collisions, camera.
- `js/input.js`: keyboard and touch input.
- `js/level.js`: square block hills (`HILLS`), water pools (`POOLS`), enemy spots, background.
- `js/player.js` also holds swimming and the oxygen bar (`MAX_OXYGEN` seconds of breath).
- `js/player.js`: movement, jumping, sword, fireball casting.
- `js/projectiles.js`: fireballs.
- `js/enemies.js`: flying enemies that circle in place.
- `js/effects.js`: particle bursts.

## Water

Swimming is slower than running. Tap jump under water to swim up; at the surface, jump leaps out.
The oxygen bar drains while your head is under water and refills in air. When it runs out you respawn at the start.
