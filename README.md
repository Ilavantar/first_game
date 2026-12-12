# first_game

The start of a metroidvania that runs in the browser, with touch controls for phones.

Play it at https://ilavantar.github.io/first_game/

## Controls

- Touch: joystick on the left moves (up/down steer when you're a fish). On the right: jump, sword, and the big spell button.
- Spells: tap a spell on the spell bar to pick it, then press the spell button to cast it. While you're a fish the spell button turns you back into a human.
- Keyboard: arrows/WASD move, Space jump, J sword, 1-2 or Q pick spell, K cast.

## Spells

- Fireball: shoots forward.
- Fish form: only in water. Swim in any direction at full speed, no gravity, no oxygen limit. Jump at the surface to leap out as a human.

## Code layout

- `index.html`, `style.css`: page and on-screen buttons.
- `js/main.js`: canvas setup, game loop, collisions, camera.
- `js/input.js`: keyboard, touch buttons and joystick.
- `js/spells.js`: spell list, spell bar, casting. Add a new spell to `SPELLS`.
- `js/level.js`: square block hills (`HILLS`), water pools (`POOLS`), enemy spots, background.
- `js/player.js` also holds swimming, fish form and the oxygen bar (`MAX_OXYGEN` seconds of breath).
- `js/player.js`: movement, jumping, sword, fireball casting.
- `js/projectiles.js`: fireballs.
- `js/enemies.js`: flying enemies that circle in place.
- `js/effects.js`: particle bursts.

## Water

Swimming is slower than running. Tap jump under water to swim up; at the surface, jump leaps out.
The oxygen bar drains while your head is under water and refills in air. When it runs out you respawn at the start.
