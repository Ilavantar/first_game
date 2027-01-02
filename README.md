# first_game

The start of a metroidvania that runs in the browser, with touch controls for phones.

Play it at https://ilavantar.github.io/first_game/

## Main menu

The game opens on a main menu (the world waits behind it):

- **Continue**: goes on with the playthrough you played last (greyed out when there are no saves yet).
- **New game**: starts a new playthrough in the first empty slot. When all five are full, you pick a save to replace.
- **Load game**: lists your saves, to play, back up or delete one, or to load a backup code (see Saves below).
- **Test mode**: the same game, but you start with 10,000 energy (`ENERGY.testModeStart` in `js/config.js`) to try out building. A TEST tag shows next to the energy counter, and you have the **God mode** spell from the start (see Spells).
  An **obelisk keeper** (a robed figure with a crystal staff) also stands at the west end of town, a few steps left of where you start. Push up beside them to open their window: **Obelisks** lists the four obelisks (town, forest, sunken and sky), each asleep or awake, with a **Wake** button for each and **Wake all**, free of charge. Waking the town one opens your soul palace and raises its temple, just like paying to wake it. **Learn spells** teaches you every spell your temple and towers are ready for, without going to its teacher. **Learn recipes** gives you every recipe. **Fill my bag** puts 10 of everything you can gather (plants, pearls, drake eggs...) in your bag, to try out the alchemist laboratory. The keeper isn't there in the normal game. Test mode isn't saved.

The menu lives in `js/mainMenu.js`. While playing, the menu button in the top-left corner (or P) pauses the game and takes you back here (`js/pauseMenu.js`).

## Saves

The game saves by itself, in the browser: every 10 seconds (`SAVE` in `js/config.js`), when you die or change maps, and when you leave the page. Each of the five slots is its own playthrough. A save holds your energy, buildings, obelisks, bag, chest, spell slots, health, everything you've picked up, where you are, and a bag you dropped on dying. Enemies are all back when you load.

Saves belong to one browser on one device, and clearing its data deletes them. **Backup** (under Load game) gives a code to copy; **Use a backup code** there loads it into an empty slot, on any device.

A playthrough only runs in one tab: opening it in another stops the first, so they don't write over each other.

How saves survive upgrades:

- Everything in `progress` (`js/progress.js`) is saved. Something new kept there is saved too, and old saves start with its default. A new object or list there also needs a line in `restore` in `js/saveGame.js`.
- Things in the world are remembered by region and place inside it (`js/places.js`), so maps can grow and regions can move. If you saved somewhere that is now rock, you start at the map's start.
- Renaming a region, map, item, spell or form breaks old saves unless you raise `VERSION` in `js/saves.js` and add a step to `MIGRATIONS` there. `node tools/check-saves.mjs` (CI runs it) loads a save of every version so far (`tools/saves/`) and says what's missing.

## Controls

- Touch: joystick on the left moves (and steers up/down as a fish or bird). On the right: jump, sword, and the big spell button.
- Spells: tap a quick slot to pick the spell the spell button casts. Tap the book (or an empty slot) to open the spellbook, which lists every spell in sections, one per magic school (Shrine, Nature, Water, Skies; tabs at the top pick one, and a dot marks a school with a new spell; spells run from the lowest level needed to the highest): tap a slot, then a spell, to put it there. The game pauses while the book is open, and your slots are saved with your playthrough. The arrow at the start of the spell bar folds the quick slots away to save space (the book stays); tap it again to bring them back.
- While transformed, the spell button turns you back into a human.
- Push up (to use an obelisk or go through an exit): push the joystick firmly almost straight up. Running with the stick tilted a little up doesn't count. On a keyboard, the up arrow.
- Bag: the bag button, at the end of the spell bar after the book, shows what you carry (pearls, drake eggs and the plants and other things you gather, see The bag below). It glows when something new goes in. The game pauses while it's open.
- Keyboard: arrows/WASD move, Space jump, J sword, 1-4 or Q pick spell, K cast, B spellbook, I bag, Esc close.

## Spells

You start with no spells. Each one takes two things: your soul must be ready for it (the temple or the school's towers in your soul palace at the level below, see The soul palace), and then a teacher teaches it to you for energy (see Teachers).

| Spell | Needs |
|---|---|
| Fireball: shoots forward | temple level 2 |
| Mend: heals 40 | temple level 4 |
| High jump: leap up to 10 blocks from solid ground (hold the spell button for the full height, let go to stop rising). No protection from falls | temple level 5 |
| Comet: a huge fireball that explodes on what it hits | temple level 7 |
| Meteor storm: ten exploding meteors rain on the ground ahead | temple level 10 |
| Water bolt: a ball of water that also flies under water | water level 1 |
| Fish form | water level 2 |
| Water breathing: breathe under water as a human for 60 seconds | water level 3 |
| Light: a warm light that shows everything round you in the dark, but wakes what lives there | water level 4 |
| Lanternfish: the fastest swimmer, in water only, and it sees in the dark; it can't attack, but it can turn invisible | water level 9 |
| Night vision: see clearly in the dark for 2 minutes, unnoticed by most of what hunts there; human form only | water level 6 |
| Invisibility: nothing notices you for 10 seconds, until you attack; human form only | water level 6 |
| Squid: a spell-casting creature of the deep, in water only, with a tentacle lash and two spells of its own, and it sees in the dark | water level 7 |
| Tidal wave: a towering wave that rolls along the ground, over water or the sea floor, through everything | water level 10 |
| Deep freeze: freezes every enemy around you for 5 seconds | water level 12 |
| Maelstrom: a whirlpool that drags in sea creatures and batters them, in water only | water level 15 |
| Thorn dart: a fast thorn that flies through 2 enemies | nature level 1 |
| Mouse form: tiny, fits through tiny tunnels, and giants don't notice it (no swimming: water turns you back) | nature level 2 |
| Wolf: runs much faster than a human and bites | nature level 3 |
| Feather leap: High jump's leap, and landing never hurts, however far you fall | nature level 4 |
| Bird form | nature level 5 |
| Taming charm: tames the creature it hits, which then fights for you for 45 seconds; higher nature levels tame stronger creatures | nature level 5 |
| Mountain lion: fast, jumps higher than a human and hits harder than the wolf | nature level 6 |
| Giant mole: digs through loose ground, the short way down to the deep caves; it can't attack | nature level 7 |
| Earth golem: a hulking golem of mossy stone, slow and earthbound but hard to hurt and immune to shots, with its own stone fist and two spells | nature level 7 |
| Frog: jumps nearly as high as High jump, survives long falls, strikes with its tongue and hurts what touches it | nature level 8 |
| Magma mole: a bigger mole that also swims in lava unharmed and fights with its claws | nature level 10 |
| Bramble wall: a thicket of giant thorns ahead of you that hurts enemies and stops shots | nature level 10 |
| Thorn swarm: twelve thorns that seek out enemies by themselves | nature level 12 |
| Magic wave: a tall wave of sky magic, much bigger (easier to hit with) than a fireball | skies level 1 |
| White raven: a bird form whose wings last 4 times longer | skies level 2 |
| Sky blade: one broad swing of a magic sword more than twice as long as your own | skies level 3 |
| Levitation: float in any direction as a human, with sword and spells, for 2 seconds per skies level (10 at level 5, up to 36 at level 18) | skies level 5 |
| Blue phoenix: a flying form whose wings last twice as long as the raven's, with its own charge and spell | skies level 7 |
| Thunderbolt: lightning strikes the 5 nearest enemies in sight | skies level 8 |
| Paradise bird: a swift flying form that can't attack, with three spells for getting around and staying safe | skies level 10 |
| Tornado: a whirlwind that sweeps up enemies and batters them | skies level 12 |
| Sky dragon: a huge, tough serpent dragon that flies without ever tiring, with its own bite and two spells | skies level 15 |
| Storm blade: the Sky blade grown gigantic, with a far longer reach | skies level 17 |
| Fire rain: the sky rains exploding fire all round you | skies level 17 |
| Elder dragon: an enormous winged dragon that flies without tiring, shrugs off knockback and hits many times harder than anything else, with its own claws and two spells | skies level 18 (three level-6 sky towers) |

A school's level is the levels of all its towers added up (see below).

- Fish form: only in water. Swim in any direction at full speed, no gravity, no oxygen limit. Jump at the surface to leap out as a human.
- Lanternfish: a small, plump, harmless-looking fish, silver and violet, with huge golden eyes and a row of little lights glowing along its belly. Only in water. It swims in any direction at 330 (`LANTERNFISH` in `js/config.js`; the fish: 200, the squid: 215), faster than anything that chases you down there, though not than a lunge. Its eyes **see in the dark** for as long as you stay a lanternfish, just like Night vision (but what hunts there notices it from the usual distance, not a human's 30%). Turning into one puts out your Light, which it doesn't need. It never runs out of breath and fits wherever the fish does, but it **can't attack** (the sword button does nothing). Its spell bar holds **Vanish**, which makes it invisible for 10 seconds (`VANISH`, 20 second recharge from casting it): nothing notices it, and whatever was hunting it gives up and swims home. Bumping into something still hurts. A bar shows the time left, and it flickers for the last 2 seconds. The other slot turns you back into a human, which ends it. Jump at the surface to leap out as a human. It lives in `js/forms/lanternfish.js`.
- Water breathing: for 60 seconds (`WATER_BREATHING` in `js/config.js`) you don't use up breath as a human, so you can explore and fight under water with your sword and Water bolt. A bubble of air sits round your head and a green bar shows the time left; the bubble flickers for the last 5 seconds, and then your normal breath starts to run down. Cast it again any time to start over. You still swim at a human's slow pace.
- Light: a globe of light over your shoulder that lights up everything within about ten blocks, in the dark sea and the deep caves alike. Cast it again to put it out. It stays with you when you change form, so a fish can carry it (only the lanternfish and the squid, which see in the dark, put it out). The catch: everything that hunts in the dark sea notices you from two to three times as far away (sharks from 1.6 times), and follows you longer. Putting it out can shake them off. Its reach is `ABYSS.light` in `js/config.js`.
- Night vision: the dark lifts for you alone, for 120 seconds (cast it again to start the time over; it flickers for the last 6, and the bar with the eye shows what's left). Without a light you're nearly invisible down there: monsters notice you from only 30% of the usual distance and lose you sooner. It works only in human form, so bring Water breathing; turning into anything else ends it. Light and Night vision don't go together: casting one ends the other. Its numbers are in `NIGHT_VISION` and `MONSTERS.quiet` in `js/config.js`.
- Invisibility: a human's version of Vanish, on land and in water: for 10 seconds (`INVISIBILITY` in `js/config.js`, 20 second recharge from casting it) nothing notices you, and whatever was hunting you gives up. Bumping into an enemy still hurts, and the amberhide still blocks its tunnel. **Attacking ends it**, whether or not you hit: the sword, a magic blade or any attack spell. Spells marked `calm` (Mend, High jump, Light, Night vision, Water breathing, Levitation) don't. A **melee swing from hiding** (the sword, Sky blade or Storm blade) deals **double damage** to everything it hits. Transforming ends it too.
- Squid: the water school's magical creature, the counterpart of the earth golem and the blue phoenix: a young violet squid with golden eyes and a glowing trident rune on its mantle, which light up the dark of the deep. It **sees in the dark** for as long as you stay a squid, just like the lanternfish. Only in water: it swims in any direction with its eight tentacles streaming behind (215, a little faster than the fish but slower than a circling shark), hangs upright when it stops, and never runs out of breath; jump at the surface to leap out as a human. It takes 35% of any hit's damage, but the hunters of the sea take it for a rival and come after it much harder than after anyone else (see Sharks and Sea monsters). The sword button (now a tentacle) **lashes** its two long arms in front of it for 3 sword hits. Its spell bar holds **Water lance**, a fast jet of water that flies where the joystick points, on through 2 enemies and even out of the water, for 2 hits (`WATER_LANCE`); **Ink cloud**, a burst of ink all round it (about 6 blocks) that does no damage but stuns every sea creature it touches for 2.5 seconds, time to attack or get away; the megalodon, the leviathan and the elder kraken shake it off after 1.2 (`INK`, 7 second recharge; `js/ink.js`, and `stun` in `js/foes.js`); and turning back into a human. Its numbers are in `SQUID` in `js/config.js`; it lives in `js/forms/squid.js`.
- Bird form: fly in any direction (jump also flaps up). Wings tire after a few seconds in the air (yellow bar); land on anything to rest them. Touching water turns you back.
- God mode (Test mode only, hidden in the normal game; `GOD` in `js/config.js`): fly in any direction for as long as you like (you hover when you let go of the stick), go under water without needing air, and take no damage or knockback from anything (enemies, giants, drakes, falls, drowning). Casting it heals you fully, and the sword still works. The spell button turns you back into a human, like the other forms; going through an exit to another map does too.
- White raven: flies just like the bird form and uses the same stamina bar, but it drains 4 times more slowly (24 seconds of flight instead of 6; `RAVEN.flightTime` in `js/config.js`).
- Levitation: you stay human, so your sword and spells work in the air (the bird forms are faster but have neither). Steer with the joystick (jump rises too); you hover when you let go. It lasts 2 seconds for each level of the sky school (`LEVITATION` in `js/config.js`): 10 seconds when you learn it, 36 with three level-6 sky towers; the spellbook shows the time you have now. A violet bar shows the time left, and the glow flickers for the last 3 seconds: be near the ground by then, because the fall still hurts. Cast it again to let go early. You can cast it in mid-air, for instance at the top of a High jump, but only once until you touch the ground or water. Water and changing form end it.
- Magic wave: slower than a fireball, but its hitbox is about three times as big (`WAVE` in `js/config.js`).
- Blue phoenix: flies like the raven on the same stamina bar, but for twice as long (48 seconds; `PHOENIX` in `js/config.js`). It has no sword: the sword button (now an arrow) makes it **charge**, a short rush (about 5 blocks) in the direction you face, or diagonally if you hold the stick up or down, that hits whatever it flies through like a sword blow (it also knocks a diving drake out of the air). While you're a phoenix the spell bar holds just two slots: **Phoenix flame**, its own long-range bolt of blue fire that flies where the joystick points (any angle; straight ahead if you don't touch it) and on through 1 enemy, and turning back into a human. Tap a slot to choose what the spell button does (keys 1 and 2, or Q). Phoenix flame isn't in the spellbook.
- Paradise bird: a bird of paradise with a cascade of golden plumes. It **can't attack** (the sword button does nothing), but it flies a little faster than the other birds, its wings last longest (60 seconds), and its spell bar holds three spells of its own (`PARADISE` in `js/config.js`): **Rainbow dash**, a long rush (about 9 blocks) where the joystick points that hurts nothing (1.6 second recharge); **Tailwind**, which makes it fly at nearly twice the bird's speed for 6 seconds without tiring its wings (14 second recharge); **Sun veil**, a shell of sunlight in which nothing can hurt it for 4 seconds, not even a giant's club, and shots glance off (14 second recharge; it flickers for the last second); and turning back into a human, which ends all three. Bars over its head show the time Tailwind and Sun veil have left. Touching water turns it back. It lives in `js/forms/paradise.js`.
- Sky dragon: a huge wingless serpent dragon, long like the dragons of Chinese paintings and the wyrms of European tales (about 7 blocks from snout to tail; azure with a smooth golden belly marked by faint plate lines, white mane and crest, golden antlers and whiskers, and four short clawed legs). It rides the wind: it flies in any direction for as long as you like, hovers when you let go of the stick, and has no stamina bar. Push down to land. Only its head and neck are its body (what bumps into things and gets hit); the rest trails behind along the path its head took, rippling as it flies, and when you turn round in the air its head swims a half-loop up and over (only the drawing: the dragon itself turns at once), with the body following it round, its belly always underneath. Hold still on the ground and it settles: it raises its head on an S-bent neck and bends its body into arches with the tail curled at the end; hover still in the air and it floats in a lazy S. When it moves off, the body uncoils along that shape. The sword button (now jaws) **bites**, a sword blow with a longer reach. It's tough: every hit does under a third of the damage it would to a human (`DRAGON.damageTaken`), so it lasts about 3 times as long. Its spell bar holds **Lightning breath**, a fast, wide bolt of lightning that flies where the joystick points and on through 2 enemies; **Dragon fire**, a dense fan of 9 fire bolts aimed with the joystick, like a drake's fire breath but far thicker (`DRAGON_FIRE`); and turning back into a human. Touching water turns it back, like the other flying forms. Its numbers are in `DRAGON`, `LIGHTNING` and `DRAGON_FIRE` in `js/config.js`; it lives in `js/forms/dragon.js`.
- Elder dragon: the sky school's last and mightiest spell, and the sky dragon's opposite: not a serpent but a huge, heavy western dragon (dark crimson with a golden plated belly, great bat wings, swept-back horns, a spiked tail with a spade tip and a fire glowing in its chest). Its whole body counts (84 x 60, nearly 3 blocks wide and 2 tall, `ELDER` in `js/config.js`), so it needs room to change and can't squeeze through gaps. It flies on slow wing beats for as long as you like (no stamina bar) and hovers when you let go; on the ground it stalks on all fours with its wings folded along its back (they unfold as it takes off). It takes only 12% of any hit's damage (about 8 times a human's health; a giant's blow still fells it) and is never knocked back. Everything it does hits far harder: the sword button (now claws) rakes a huge sweep in front of it that counts as 8 sword hits, enough to fell a drake in one blow. Its spell bar holds **Inferno**, a cone of 11 huge fire bolts aimed with the joystick, each flying on through 2 enemies and hitting 4 times as hard as a fireball (`INFERNO`); **Dragon roar**, a ring of fiery force that blasts out all round it (reaching about 9 blocks), hits everything it reaches 4 times as hard and burns spitters' globs and drakes' fire out of the air (`ROAR`, 3 second recharge); and turning back into a human. Touching water turns it back. It lives in `js/forms/elder.js`. Hits from any attack or spell can count as more than one (`power` on projectiles, `attackPower` on forms): enemies, giants, drakes and sharks all lose that many hits of health.
- Wolf: a silver wolf (the enemy shadow wolves are near-black). It runs at 340 (a human: 200), jumps as high as a human but much further, and bounds up ledges one block high without slowing down. The sword button (now jaws) **bites** for 2 sword hits. It has no spells: the spell button turns you back. Falls don't hurt it, and it can wade through shallow water, but deeper water turns it back. Its numbers are in `WOLF_FORM` in `js/config.js`.
- Mountain lion: a tawny cougar. It runs at 300 and bounds up ledges like the wolf, jumps about 6 blocks high (a human: 3.7; let go of jump early for a shorter one), and the sword button (now claws) **swipes** for 4 sword hits. It has no spells either, and falls and water work as for the wolf. Its numbers are in `LION` in `js/config.js`. How both move is in `js/forms/runner.js`; how each looks is in `js/forms/wolf.js` and `js/forms/lion.js`.
- Feather leap: the same leap as High jump (`FEATHER_LEAP` in `js/config.js`), hold for height, let go to stop rising. From casting it until you next touch the ground or water, no fall hurts you, however deep.
- Frog: a giant tree frog, made for climbing the great tree (`FROG` in `js/config.js`). It jumps about 9 blocks high, again and again, runs as fast as a human and swims faster than one (with a human's breath). Only falls of more than 30 blocks hurt it (a human: 5). The sword button flicks out its **tongue** where the joystick points, up to about 4 blocks away and as hard as 3 sword hits; walls stop it, and it catches shots like a sword does. Its **poison skin** hits whatever touches it for 2 sword hits, over and over (`js/poison.js`), but being touched still hurts you too. It takes 80% of the damage a human takes, and has no spells.
- Taming charm: throw it where you aim; it bends a little toward a creature it would just miss. The creature it hits **follows you and fights for you** for 45 seconds: a green ring and a bar over its head show that it's tame and how long. It can't hurt you, and nothing hurts it. One at a time: taming another lets the first go. It goes for enemies near you, but it won't pick a fight with a giant or a huge sea monster that isn't after you. Left behind, it appears at your side; when its time is up, or you leave the map, it's back at its home. It recharges in 6 seconds. Which creatures it works on depends on your **nature level** (`TAME.kinds` in `js/config.js`; the spellbook shows where you are):

  | Nature level | Creatures you can tame from there |
  |---|---|
  | 5 | bat, glimmer, red hunter, cave crawler, leaf hornet |
  | 6 | shadow wolf, stinging jelly |
  | 7 | spitter, storm wisp |
  | 8 | green hunter, shark |
  | 9 | bark stalker, giant eagle, lantern squid |
  | 10 | gargoyle, storm falcon, shade, gulper eel |
  | 11 | ironwing |
  | 12 | thornback, warden, anglerfish |
  | 13 | drake |
  | 15 | storm wyvern |
  | 16 | stone sentinel |
  | 17 | storm scholar |
  | 18 | giant |

  The giant wolves, the amberhide, cave spiders, rockmaws, snapjaws, weavers and the huge monsters of the deep can't be tamed.
- Earth golem: the nature school's greatest form, a hulking golem of mossy stone with glowing green runes on its chest and a little yellow flower growing out of the moss on its back. It's big (44 x 66, about 1.5 blocks wide and 2 tall, `GOLEM` in `js/config.js`), so it needs room to change. It plods along at about half a human's speed and **can't jump**: the jump button does nothing, though it heaves itself up a ledge one block high as it walks into it (no higher). It takes only 15% of any hit's damage (almost 7 times a human's health; a giant's blow still fells it), is never knocked back, and **shots bounce off its stone**: thornback quills, spitter globs and drake fire do it no harm. Everything it does hits hard: the sword button (now a stone fist) slams a punch in front of it that counts as 6 sword hits. Its spell bar holds **Earthquake**, which pounds the ground and sends a shockwave rolling away along it each way (about 9 blocks, stopping at a wall or a drop), hitting everything on its way 4 times as hard as a fireball (`QUAKE`, needs ground underfoot); **Boulder**, a boulder hurled where the joystick points that flies in an arc, crashes on through 2 enemies and hits 6 times as hard as a fireball (`BOULDER`); and turning back into a human. Touching water turns it back. It lives in `js/forms/golem.js`.
- Giant mole: a big velvety mole with pink digging hands (44 x 28, `MOLE` in `js/config.js`). It **digs**: loose ground (`g` tiles, see The first level) is solid to everyone else, but the mole pushes into it and moves through it any way you steer, at 190, with the soil falling in again behind it. Loose ground carries its weight until you push down, and it smells it through the dark: the tiles near it glint. It **can't attack**, walks slower than you run, jumps about 2 blocks and scrambles up ledges one block high. Hits do it 60% of their damage and falls none. There's no turning back inside the soil: dig out first. Water turns it back.
- Magma mole: twice the mole, with plates of cooled rock over a glowing hide (60 x 46, `MAGMA_MOLE` in `js/config.js`). It digs faster (225), takes 30% of a hit's damage, and is **immune to lava**: it swims in it, back out of the melt, dives if you push down and climbs out over the bank. The sword button (now claws) hits 7 times as hard as a sword, and whatever touches its hide burns. Water turns it back too. Both moles are made by `makeDigger` in `js/forms/digger.js`.

### Great spells

Each school has two great spells (water and the skies have a third, Maelstrom and Fire rain), learned late and cast as a human. They hit much harder than its first ones, but take a few seconds to recharge. "Power" is how many ordinary hits a blow counts as. Their numbers are in `js/config.js` (`COMET`, `METEOR`, `BRAMBLE`, `SWARM`, `TIDAL`, `FREEZE`, `MAELSTROM`, `THUNDER`, `TORNADO`); how they move and look is in `js/greatSpells.js`.

- **Comet** (shrine; power 5, recharge 2.5 seconds): flies straight ahead and explodes on the first enemy or wall, hitting everything within about 2.5 blocks. Burns out in water.
- **Meteor storm** (shrine; power 4, 12 seconds): ten meteors fall one after another on the ground ahead, up to about 10 blocks away, each exploding. In a cave they start right under the roof.
- **Bramble wall** (nature; power 2 again and again, 9 seconds): giant thorns shoot up along the 6 blocks ahead and stand for 6 seconds. They follow steps in the ground, tear at whatever touches them and stop quills, globs and fire. You can walk through them. Needs ground underfoot.
- **Thorn swarm** (nature; power 3 each, 7 seconds): twelve thorns fan out overhead, then turn after the enemies they can see, sharing them out. Not under water.
- **Tidal wave** (water; power 4, 5 seconds): a wave 3 blocks tall rolls about 22 blocks along the ground, up ledges of 2 blocks and down drops, through every enemy and shot. It also runs over the top of water, and straight ahead when cast under water.
- **Deep freeze** (water; 16 seconds): a ring of cold reaches about 9 blocks, freezes enemies in blocks of ice for 5 seconds (they can't move or hurt you) and shatters their shots. It hardly hurts by itself (power 1), but any hit on a frozen enemy counts 3 times. Works under water. Giants are too big to freeze.
- **Maelstrom** (water; power 1 twice a second, 12 seconds): a whirlpool that drifts off where the joystick points and stays for 4 seconds in all, dragging in sharks and the smaller sea monsters (too dizzy to strike) and battering everything inside. Only in water.
- **Thunderbolt** (skies; power 4, 4 seconds): strikes the 5 nearest enemies at once, no aiming needed: only ones on screen, with no rock in between. Cast under water it strikes what's in the water with you, cast out of it only what isn't.
- **Tornado** (skies; power 2 again and again, 12 seconds): wanders ahead for 5 seconds, turning back at walls, and pulls in hunters, spitters, drakes, wolves and crawlers, who can't attack while it whirls them round. It swallows shots too. Giants and thornbacks are too heavy to lift, but it still batters them.
- **Fire rain** (skies; power 5, 20 seconds): sixty drops of fire fall over about 4 seconds, up to 12 blocks away on both sides of where you cast it, each exploding. In a cave they start right under the roof (`FIRE_RAIN` in `js/config.js`).

The skies' two **magic blades** work alike: one cast is one swing, from behind your head down to the ground in front of you, that hits everything it passes and cuts shots out of the air like your sword. The **Sky blade** reaches 84 (your sword: 38) and counts as 2 sword hits; the **Storm blade** reaches 200 (about 6 blocks) and counts as 5. Their numbers are in `BLADES` in `js/config.js`; they live in `js/blades.js`.

Spells that look for enemies use `foesNear` in `js/foes.js`, which lists every kind of enemy; freezing lives there too.

## The first level

From left to right:

- **The wolfwood**: the forest at the west edge of the world, left of the great tree. It belongs to the **giant wolves** (see Beasts below). Two standing stones mark their border, with a **wolf guard** beside them.
  - If you don't speak the wolves' tongue, all you get from the guard is signs you can't read, and once you set foot past the stones the whole pack hunts you.
  - If you do (Greymuzzle, an old wolf in the court of the simurgh, teaches it: see Teachers), the guard comes up to you and speaks first. Hear them out and the pack accepts you **for good** (`progress.friends.wolves`): no giant wolf touches you again, and you can't hurt them either. Knowing the language isn't enough: until you've talked to the guard you're still an intruder.
  - In the west, under a crag, is their **den**: two wolves in the hall, the **pack leader** in the low throat behind it, and behind the leader a shaft down to the wolf road. Awake, they throw back whatever tries to get past, even what can't be hurt. The only way through without their leave is **Invisibility**: they don't notice you and you can brush past them, but the run from the border to the shaft takes nearly all of its ten seconds.
- **The wolf road** (`rootways`): the second way into the caves for those without mouse form. It runs from the giant wolves' den under the roots of the great tree and the amber den to the worm galleries, with a pool, two gems, crawlers and spiders on the way. `node tools/check-levels.mjs` checks that every form fits through and that nothing leads round the pack leader.
- **The rootwood**: deep forest east of the wolfwood, all round the foot of the **great tree**. **Bark stalkers** pass for fallen branches here, and **snapjaws** grow between the roots (see Beasts below). In the east, steps of earth lead over the cliff to the amber den and the mesas.
- **The great tree**: a tree so big that it's a land of its own, from the forest floor up to just under the celestial wind. You can see it from far off. You can't get onto it with ordinary jumps: it takes **High jump**, a form that jumps far, or wings. From the ground up:
  - **The great trunk**: from bough to bough up the outside, in through a knothole, up the ledges of the hollow heart of the tree, and out again onto the windy boughs, with stalkers, snapjaws and **leaf hornets** in the way. A miss costs you: falls hurt, and it's a long way back. Side boughs hold gems, heartwood and eagle plumes. At the top, a gap in the leaves is the **gate** of the city, and **giant eagles** nest round it.
  - **The city of the bough folk**: decks and round leaf-roofed houses on the boughs, rope lanterns, a font of golden sap, the hall of the elders cut into the trunk itself, a meditation shrine, a **trader** and, by the totem near the gate, the **shaman**, who teaches spells for getting around the tree. Nothing hunts you here. The way on is a hole in the roof, in the east.
  - **The high boughs**: harder leaps over the city's roof, and a last bough where the climb ends. Over it is the **storm hollow**, right under the court and empty but for **storm scholars**: whoever flies can cross it to its mouth in the west. A gap in the leaves in the east lets flyers in.
  - **The west crown** (`westCrown`): the left half of the tree, over the wolfwood, on a limb of its own. It isn't closed: sky shows through the leaves, and there are gaps to fly in by. Two ways lead up to the court:
    - **The boughs**, a climb for the **frog**: from the gate of the city down to the west, over the supporting boughs, in through the hole in the leaves and up from side to side. Every leap is seven or eight blocks up, too high for the lion; High jump makes them too. Leaves catch a fall. Flyers can use it as well, and rest there, but **weavers** and **storm falcons** wait for them.
    - **The storm gulf**, the open air between the two halves of the crown, straight under the court: fly round to the left of the trunk and up, a hundred blocks with nothing to rest on, past the storm scholars. Small birds seldom get through; dragons do.
  - **The court of the simurgh**: at the top, entered from its **terrace** in the west, where both ways up through the west crown end. Inside: a hall of turquoise and gold, a mirror pool, singing birds, a meditation shrine, **Greymuzzle**, the old wolf who teaches the wolves' tongue, and the **simurgh** herself on her nest. She talks, and she buys a few very special things. Her feathers lie on the high perches. Nothing hunts you here either.
  - **Falling leaves** in the city and in the court carry you gently down to the foot of the tree: push up in them.

  `node tools/check-levels.mjs` climbs the tree with simulated jumps: High jump has to reach the city and the last bough, plain jumps mustn't get to the city, the frog has to reach the court by the west crown, the lion and the wolf mustn't get into it, an elder dragon must fit through both ways up, there may be no third, and the storm gulf and the storm hollow must stay empty.
- **The amber den**: a wide cave in the cliff between the rootwood and the mesas, past all the thornbacks if you come from the east. It's one of two ways into the caves for those without mouse form (the other is the wolf road). Where it narrows sleeps the **amberhide**, a huge old cave bear (see Beasts below), under a roof too low to sneak over it. Beat it and it's gone for good (it's saved). Past it, a shaft with ledges leads down, and a tunnel runs back east into the amber vault. You can walk it both ways, in any form.
- **The mesas**: forest broken by tall mesas of rock, with the great tree behind it in the distance. **Thornbacks** keep watch from the high ground and pelt you with quills (see Beasts below). A gem sits on the middle mesa, right under one's nose. A **burrow** at the foot of the rock pillar leads down into the burrows (mouse form only).
- **The deepwood**: an old, dark forest where two packs of **shadow wolves** hunt (see Beasts below), with a gem over a mossy mound. A **burrow** opens between the roots at its west edge (mouse form only). You can't walk here from the village: get over the hill with **High jump** or a flying form, or run through the hill's tiny tunnel as a **mouse**. Going back is easier: on the deepwood's east side a ridge steps up to the top of the hill (mind the drop on the other side).
- **The burrows**, under the deepwood and the mesas: caves that **only a mouse can get into**, or whoever beats the guardian of the amber den, or comes up from the worm galleries by the wolf road. Three tiny tunnels step down into them: the hill's tunnel, which carries on west under the deepwood's ridge; the burrow between the deepwood's roots; and the burrow in the mesas. Inside, the caves are tall enough to turn back into a human (and you'll want to, to fight):
  - the **root hollow** under the deepwood, where both deepwood tunnels come out, with a gem on a ledge,
  - the **amber vault** under the mesas, where the mesas' tunnel and the wide tunnel from the amber den come out, with a gem over the floor,
  - the **crystal deep**, a long cavern below the vault, joined to it by a shaft with ledges. It has a pool, and a gem on a ledge above it.

  The hollow's half and the vault's half aren't joined up here. Each has a **hole in its floor** that leads further down, into the deep caves.

  **Cave crawlers** patrol their floors (see Beasts below), and lumps of glowing **cave amber** lie about. To leave, turn back into a mouse and take a tunnel up, or walk out through the amber den past its guardian. `node tools/check-levels.mjs` checks that every other way in is a tiny tunnel.
- **The deep caves**, under the burrows: a long way down that gets harder as it goes, dark but for a pool of light around you and whatever glows. No spell or form is needed past the burrows, only careful jumping. Three new beasts live here (see Beasts below).
  - **Loose ground**: crumbly, lighter soil with pebbles in it (`g` tiles). It's as solid as rock, except to the **giant mole** and the **magma mole**, who dig right through it. It's all over the deep caves, wherever it saves a mole a detour: past the rockmaws' galleries, round the dive in the spider shafts, under the lava of the ember deep, through the rockfall on the dwarven road, and under its last sentinels and the chasm.
  - The **mole runs** (`moleRuns`): the short way down, for moles only. A vein of loose ground opens in the woods just west of the village (a sign marks it) and winds down through three dens, with crawlers and a gem, into the ember deep right above the gate of the dwarves. A mole gets from the forest to the city in under half a minute. A side vein leads to the spider shafts. `node tools/check-levels.mjs` checks that it's open all the way for a mole, and shut to everyone else.
  - The **worm galleries**, under the crystal deep: long tunnels one below another, joined by shafts, where **rockmaws** swim under the floor. At the bottom, a nook behind a tiny tunnel (mouse form) hides a gem.
  - The **spider shafts**, under the root hollow's east cave: a shaft of ledges, then web-hung galleries full of **cave spiders**, with a short dive under a wall in between (one breath is enough). A gem hides in their larder.
  - The **meeting of the ways**: both roads come out in one great cavern, by a dwarven waymark that points on down.
  - The **ember deep**: a tunnel of ever wider **lava** pits, with fire opals in a side cave, then back west over a lava lake on stepping stones, with spiders and bats overhead. Lava burns (30) and throws you back up out of it (`LAVA` in `js/config.js`).
  - The **dwarven road**, paved and lined with broken pillars. West lies an abandoned moonsilver mine, a dead end with a gem. East, **stone sentinels** still stand guard; a rockfall forces you down through the drains and up again, then over a chasm of lava, to the great gate between its statues.
- **The city of the dwarves**, through the gate, at the heart of the deep: one enormous carved cavern lit by braziers and falls of molten metal in its far walls. A court with a meditation shrine, a market with an alehouse and the **dwarven trader**, the king's hall between two colossi, a great forge, and balconies and a high bridge above them all, with two gems. It's **safe**: nothing hunts you here. The dwarves' **lift**, past the forge, carries you up to a **hatch** at the west edge of the woods, so you don't have to climb back. It only goes up: the hatch won't open from above.
- **The drowned road** (`drownedRoad`): the dwarves' underwater way to the sea. A door past the lift opens onto a quay with a fisher and a statue; swim down the lock from there and it leads east, over 200 blocks, to the crystal grotto under the sea. It's **dark** all the way (bring Light or Night vision, or go as a lanternfish or a squid) and full of sea monsters: jellies and a gulper eel in the pillared hall; then the high road, short, past an anglerfish, or the low road, longer, past a lantern squid and another eel, with a gem; a **megalodon** in the great sump; and a shaft up, with a nest beside it that hides a gem. The third gem hangs under the roof of the sump. It takes a form that swims, or Water breathing; four bells of air hang under the roofs to rest in. The quay itself is safe.
  - It starts **shut**. Bronze gates bar it at every end: in the lock below the quay, in the crystal grotto and at the city of the deep folk. Only the **wheel** on the upper terrace of that city, by its west wall, opens them (push up at it), all at once and for good (`progress.opened.seaPassage`). So you have to get down there by the dark depths first. `node tools/check-levels.mjs` checks that nothing gets round the gates. They're `js/seaGates.js`, and `G` tiles in the maps.
  - One tunnel joins it: the **blind deep** (`blindDeep`), behind the same gates: from the floor of the low road all the way down to the west side of the city of the deep folk, about 300 blocks to swim. It misses out the bone trench and the elder kraken, but it's dark and crowded: a first cave of jellies, a great hollow with a **megalodon** and lantern squids, two ways on (west past a nest with a gem and ghost lilies, or east past an anglerfish), eels where they meet, and a last shaft. The end, paved by the deep folk, is quiet.
- **Hill**: 9 blocks tall and far too high to jump onto from the woods. A **tiny tunnel** runs through its base; only **mouse form** fits through it. It leads to the deepwood, and on down into the burrows.
- **Woods**, where a **forest path** turns away between the trees, deeper into the forest, at the village's left edge. Stand in it and push up (joystick up, or the up arrow) to go to the hunting grounds.
- **Village** of the forest people: huts (round, on stilts, and one built around a huge old tree), a green **forest obelisk** in the middle (a mossy standing stone with a glowing rune and a crystal on top; push up at it to wake it for nature towers), a campfire, strings of lanterns, and masked villagers with yellow eyes who wander about. They don't talk yet, except the **forest trader** at their market stall (see Traders below).
- **Forest** between the village and town.
- **Town**: open ground with the **town obelisk** and, a few steps east of it, a **meditation shrine**, the way into your soul palace, where you build your temple complex (see below). Further east, the **constructor** from the brass harbour has set up a workbench beside the plots of the **alchemist laboratory** (see Crafting below) and the **storage chest**. You start here.
- **Lake**: a big, deep lake with sky platforms above it that only a flying form, Levitation or the High jump spell can reach (with High jump, leap from the shore onto the lowest one, then from platform to platform; a full leap that lands low hurts, so let go early on shorter hops). A **sky gate** stands on the highest platform. In the bottom right corner, an underwater tunnel leads into the **caves under the plains** (see below). The tunnel is too long to swim on one breath as a human, so you need fish form. On the lake floor lie the ruins of a **sunken temple** (columns, a gateway, broken walls, a great stone head) around the third obelisk, the **sunken obelisk**: a spiralling pearl spire with rings of light rising around it. Push up at it to wake it for water towers: it's a short dive from the surface right above it, so you can reach it as a human before you have fish form.

- **Caves under the plains**: the lake's underwater tunnel comes up in a flooded grotto with an air pocket over it. Leap out of the water onto the ledge and walk on east through dry passages to a cavern where **bats** circle among glowing violet crystals (a gem floats over its highest rock). Past it the passage drops into a sinkhole pool, and from its bottom a flooded passage runs east under the shore into the cave of the **drowned shrine** in the deep sea (see below), so you can swim on down to the city of the sea people. You'll want fish form again for the flooded part.

- **Plains under the sky city**: past the lake the cliff steps down to open plains, and far above them floats the **flying city of the sky people**: islands of pale rock with crystals hanging from their undersides and clouds drifting below. It floats high, well out of reach from the ground. Get there with **High jump** or **bird form**: from the sky gate's platform, climb a stair of floating stones (leap up and east onto the first, then up and west onto the second, then up and east round the tip of the gate island), about 6 blocks each. West to east: the **gate island** (a winged gateway, a house and a tower), a bridge to the **central plaza** (the great hall with its golden dome, a tall tower, and the **sky obelisk**: a crystal spire floating over a marble dais, ringed by turning bands of light; push up at it to wake it for sky towers), a stepped bridge down to the **garden island** (a windmill, blossom trees, a fountain and a winged statue), and a lone islet high above with a gem. Robed **sky people** in golden beaked masks drift about on small wings. They don't talk yet.

- **The brass harbour**: past the plains lies the open sea, and well to the east, high above the water, floats a **steampunk city**: iron platforms held up by spinning propellers, with brick workshops, a clock tower, a boiler house, a factory, a gasometer, a beacon and a lookout tower, lit by gas lamps, where engineers in goggles stroll about (they don't talk yet). A **harbour trader** keeps a stall on the boiler-house platform (see Traders below). It floats about 30 blocks above the water, well clear of both the sea and the drakes. **Airships** (wooden decks under striped balloons) are moored lower down in three tiers, making staircases between the platforms and the sea. Swim out from the shore to the pontoons just above the water, then High jump from airship to airship, up and east (about 7 blocks each), and onto the platforms, or fly.
- **The drake skies**: just up and to the right of the sky city's lone islet, the scattered **ruins of an older sky city** begin: broken platforms with toppled columns, half-fallen arches and a headless statue, strung across the skies to the east edge, well above the harbour. The drakes' **nests** sit on them (a gem lies in one; each nest holds three **drake eggs**: touch one to take it into your bag), and the **storm gate** stands on the last, with a gem beside it. Eight **drakes** patrol the skies over the ruins (see below); you can spot them from the lone islet, and they come for you once you step onto the ruins. To get there, High jump from the garden island to a floating stone, then up to the lone islet, up two stepping stones and onto the first ruin, then from ruin to ruin (the tall lookout tower at the harbour's east end also leads up), or fly. Higher still, the **upper right corner of the sky** belongs to the drakes too: a second layer of ruins floats far above the sky city and on to the east edge, with more nests (a gem lies in one, above the sky city) and eight more drakes. These high ruins are out of High jump's reach: only a flying form or **Levitation** can get there.
- **The broken stair**: over the drake skies, as far up again. Wide platforms with columns, arches and nests at the bottom, then smaller and further apart, with thirteen more **drakes** in their own patches and the first **gargoyles** (see The high skies below).
- **The shattered sky**: over the stair, four belts of **thundercloud** lie across the sky (open sky at their west ends), with five, three, two and at last a single way through, always wide enough for an elder dragon. In between, storm wyverns, gargoyles and more drakes hunt. In five places the ruins hang so **densely** that only a one-block gap is left: no great dragon fits, so turn into a small bird (any bird form) and thread through, past the **storm wisps**, to the **star shards** in the pockets. You can always fly round them.
- **The dragon kingdom**: at the very top of the world, in a golden evening. From west to east: the gate of two stone dragons, dens, the treasury with the **keeper of the hoard**, a meditation shrine, the royal way with the beheaded statues of the old kings, and up the steps the great hall of the **usurper king**, who was thrown out of the celestial realm and lies under its sealed gate. Dragons walk, doze and fly everywhere. It's **safe**: nothing hunts here. The **king's wind** carries you down to the sky city (it only blows down). Three gems lie on the high balconies. It's open to the west, over the sky city, too. Over it all, and across the whole map from end to end, blows the **celestial wind**, which pushes back anything that flies up into it: no form or spell can cross it yet.

- **The deep sea**: the sea under the harbour is deep. Dive down and the light fades:
  - Under the shelf by the shore, a shaft leads into a cave with a **drowned shrine** (an arch, a column and a great stone head) and a gem. It opens onto the cliff past the shelf.
  - The floor drops away down a cliff of ledges with **drowned ruins** on them. Inside the cliff, a shaft from the second ledge leads to the **crystal grotto**, lit by violet crystals, with old steps and a gem, and on through a tunnel to the city.
  - At the very bottom, 66 rows under the surface and right below the brass harbour, lies the **city of the sea people**: domed houses and spiral shell towers of pearly nacre on terraces, a coral gate, pearl lamps, kelp and coral, a statue of a sea king with a glowing trident, and a palace with three domes and a great glowing pearl (a gem waits in its doorway). Merfolk swim about (they don't talk yet) and jellyfish drift overhead. East of the city lies a **ruin field** (a gem by the stone head), and a grotto in the east wall hides one more gem.
  - **Sharks** guard the city: schools of them patrol a ring round it (see Sharks below), so every way down to it crosses one.
  - Out in the sharks' waters, seven **stone ledges** float over the city and the ruin field, each with a **giant clam** on it. A clam opens and shuts slowly on its own rhythm, a pearl glowing inside; swim into it while it's open to take the **pearl** (it goes into your bag). A clam with its pearl still in it gleams faintly even while shut, so you can spot them in the dark. Timing is in `CLAM` in `js/config.js`.
  - It's far too deep for one breath: you need **fish form**, **Water breathing**, the lanternfish or the squid (or God mode). Deep down it gets dark except for a pool of light around you, less so in the city, which glows.
- **The dark depths**: in the floor of the ruin field, east of the city of the sea people, gapes a rift. It's the start of a long way down, about 260 rows to the floor of the last city and up to 240 blocks wide, more dangerous the deeper you go. The last light is gone a little way in: from there you see nothing but what glows, unless you bring **Light** or **Night vision** (see Spells). What hunts there is under Sea monsters below.
  - **The great rift**: a winding crack with a side grotto on either hand (a gem in each), lantern kelp, stinging jellies and the first gulper eels.
  - **The lantern caves**: the way splits. The long road goes west through three caverns, the short one straight down through the anglers' nest. Side caves hide ghost lilies and three gems. Not every little light is a friendly one.
  - **The bone trench**: one enormous open dark, 200 blocks from end to end, with whale skeletons, black smokers and wrecks. Two **megalodons** cruise it and the **leviathan** winds through the middle. You come in through the roof in the west; the way on is a hole in the floor in the far east. Black pearls, leviathan scales and three gems lie here.
  - **The hall of the elder kraken**: swim through its cavern (a gem lies under it), or take the narrow old water-way over its roof. Both lead to the gate in the west.
  - **The city of the deep folk**: at the bottom of the world, a cavern as wide as the sea above it. An avenue runs past towers of nacre and gold and through great gates, up the steps between two colossi to the throne of the deep under the **Heart of the Sea**, whose light fills the cavern. Spires hang from the roof, robed deep folk swim about, ray riders and a whale of light pass overhead. It's **safe**: nothing hunts here, and the Heart lets anyone breathe in the water. The blind deep comes in through the west wall, behind a gate, with the wheel that opens the drowned road beside it. There's a meditation shrine, the **trader of the deep** and three gems. The **rising tide** in the east carries you up to a pontoon under the brass harbour. It only goes up.

The gates only say where they lead for now. There are seventy-seven gems: two on the wolf road, two in the rootwood, three on the great trunk, two in the city of the bough folk, two on the high boughs, two in the court of the simurgh, one on its terrace, one in the west crown, one on a mesa, one in the deepwood, three in the burrows, four on sky platforms, one in the underwater tunnel, one in the cave cavern under the plains, one under the sky city, one on its high islet, one in a drake's nest, one by the storm gate and one in a nest in the high ruins above the sky city, and five in the deep sea (the drowned shrine, the crystal grotto, the ruin field, the east grotto and the palace doorway), and ten in the deep caves (two each in the worm galleries, the spider shafts, the ember deep, the dwarven road and the city of the dwarves), one in the mole runs, three on the drowned road, one in the blind deep, and thirteen in the dark depths (two in the rift, three in the lantern caves, three in the bone trench, two in the kraken's hall and three in the city of the deep folk), and thirteen over the drake skies (two on the broken stair, eight in the shattered sky and three in the dragon kingdom).

## The hunting grounds

Through the forest path, under a dusk sky. You arrive at the west end, at the forest edge, where the same path leads back to the village. Heading east:

- open grass and a lookout, with a **lone red hunter** that shows you what they do,
- a **dip** with stones in it, guarded by a **pair**,
- a **high ridge** with a pack of **three**,
- the **hunters' camp** (hide tents, a campfire, drying racks and a lookout) with another **three**,
- a rock outcrop, then a low hill with a pack of **four**,
- a **pond** with a gem on its floor, guarded by a **pair**,
- stepping stones up onto a **forest cliff**, with a gem on top,
- past the cliff, the **green hunters' woods**: a lone **green hunter**, a pair over a **creek** (with a gem in it), a mixed pack of two red and two green on a rise, and three greens before
- the **giants' ground**: dead flat, so there's no hill to shoot from. Three **giants** guard the way east, with a gem at the far end.

**Red hunters** circle their spot until you come close. Then they flash, call the rest of their pack, and hunt you: they hover around you, mostly above and just out of sword reach, weaving up and down, then shake and glow (your cue) and lunge fast and straight at where you're heading. Dodge and they shoot past, swing round and hover again; or time your sword for the moment they arrive. Between lunges they're slower than you run, so running away works. **Green hunters** take two hits and drop 6 energy, warn you more briefly, lunge faster, turn straight round for a second lunge after the first, and sidestep spells flying at them. Their numbers are in `HUNTER` in `js/config.js`; they live in `js/enemies.js`. **Spitters**, amber and striped with buzzing wings, fly with the packs from the ridge on (one per pack at first, then two, and three in the last pack before the giants). They fly higher than the hunters and see further, and one spotting you calls its pack. They never lunge: they hang back above you and to one side, backing off as you come, then puff up with a glowing snout (your cue) and spit a glob of amber at where you're going. Keep moving, or cut the glob out of the air with your sword. They're slower than you run, so you can chase one down, and one hit beats it. Their numbers are in `SPITTER` in `js/config.js`.

**Giants** pace up and down their patch of ground and come after you when you get near (slower than you run). Up close they raise their club (that's your warning to back off) and smash it down in front of them, sweeping high enough to catch a low-flying bird. One hit from a giant, club or body, takes all your health. Each has a long health bar of 400 hits (a sword hit or a fireball takes 1), and they slowly heal when you leave them alone, so beating one is all but hopeless. No cheap tricks either: shoot one from out of its reach and it charges at you faster than you can run, and if you get far enough away it walks back home, shrugging off every hit and healing fully on the way. A mouse, though, is beneath their notice: in **mouse form** you can run right between their feet. Their numbers are in `GIANT` in `js/config.js`; they're placed in `giants` in the level data and live in `js/giants.js`.

### The high hunting grounds

Far above the hunting grounds, under a huge moon, float islands of earth torn out of the ground. **Only flying gets you there**, and from one island to the next: no jump reaches them (`node tools/check-levels.mjs` checks it). They're places to rest your wings, or to turn back into a human and fight; the first one is low enough for a plain bird. There are two broad lanes of sky between three layers of islands, with packs in both, and four gems on the islands. The **celestial wind** shuts the sky over it, so you can't fly over the top of everything.

The further east, the harder. It begins with bats, a lone red hunter and pairs; then packs with spitters and greens; then its own flyers:

- **Glimmerwings** (all along it): golden moths that never fight and do no harm. One that sees you flees, faster than a bird, and slips round you when it's far from home, but it tires every couple of seconds and flutters slowly for a moment. Catch it then, or shoot it down. 1 hit, 10 energy.
- **Ironwings** (from about a third of the way): armoured beetles. Blows from the front glance off, unless they're mighty (power 4 and up). One lines up with you, rears up with a glowing horn (your warning), and charges straight ahead (28). It's slow to turn, so strike its soft back once it has shot past; or stand in front of an island and let it crash: it hangs there dazed, open from every side. 5 hits, 12 energy.
- **Shades** (from about 180 columns in): mist with two pale eyes. While it's mist nothing touches it and it does no harm. It turns solid with glowing claws (your warning), then strikes (24), and stays solid for about a second: that's when to hit it. A Deep freeze makes it solid too. 3 hits, 14 energy.
- **Wardens** (the last third): pale lanterns that hang back and never fight, but every hunter in their light is shielded from any blow (all but the mightiest, power 6 and up). A thread of light shows who shields whom. Beat the warden first; hitting it once breaks its wards for a moment. 3 hits, 16 energy.

Their numbers are in `HIGH_FLYERS` in `js/config.js`; they live in `js/highFlyers.js` and are placed in `enemies` in `js/levels/hunting/heights.js`.

## Attack types

Every blow, yours or an enemy's, is **physical**, **electricity**, **fire**, **magic** or **mystic**. What an enemy is weak to hurts it twice as much, what it's strong against half as much, and what it's immune to not at all. A word over its head says which: "Effective!", "Resisted" or "Immune". Armour and shields that only a mighty blow breaks go by the power after this. Your forms have weaknesses and strengths too: a weakness makes a hit 1.75 times as bad, a strength halves it (on top of what the form takes anyway). In human form you have neither.

The spellbook shows the type of every attack spell, and each form's attacks, weaknesses and strengths; its **Types** tab lists what each type works on. Everything is in `js/types.js`, the numbers in `TYPE_FACTOR` in `js/config.js`.

- **Nature is hard on sky creatures.** In the west (the great tree, the caves, the city of the dwarves' road) nearly everything resists electricity and magic, the sky school's own types, and much of it strikes with mystic magic, which every sky form is weak to. The dragons and the phoenix are weak to physical blows too. Nature's own forms (frog, golem, moles) are strong against mystic magic.
- **The sea is weak to electricity**: bring the Thunderbolt or the Storm blade down with Water breathing.
- **The skies vary**: drakes resist fire but are weak to electricity and physical blows, storm wyverns the other way round with electricity and fire. All of them are weak to mystic magic.

Your spells: fire for the shrine's attacks, the phoenix, Fire rain and the dragons' breath; electricity for Thunderbolt, Storm blade and Lightning breath; magic for the water school, Magic wave, Sky blade and Tornado; physical for swords, claws, fists, thorns, brambles and boulders; mystic for Thorn swarm. A tamed creature strikes with its own type.

| Enemy | Attacks with | Weak to | Strong against | Immune to |
|---|---|---|---|---|
| Bats | physical | electricity | - | - |
| Red hunters | physical | magic | fire | - |
| Green hunters | physical | fire | magic | - |
| Spitters | physical, magic | fire | electricity | - |
| Glimmerwings | physical | mystic | magic | - |
| Ironwings | physical | electricity | physical | - |
| Shades | magic | magic, mystic | physical | - |
| Wardens | physical | physical, mystic | magic, fire | - |
| Giants | physical | - | electricity | - |
| Shadow wolves | physical | fire | magic | - |
| Thornbacks | physical | fire | electricity | - |
| The amberhide | physical | - | electricity, magic | - |
| Giant wolves | physical | - | electricity, magic, fire | - |
| Their pack leader | physical | - | electricity, magic, fire | - |
| Bark stalkers | physical | fire | electricity, magic | - |
| Snapjaws | physical | fire | electricity, magic | - |
| Leaf hornets | mystic | fire | magic, mystic | - |
| Giant eagles | physical | physical | electricity, magic | - |
| Storm scholars | mystic | physical | electricity, magic, mystic | - |
| Storm falcons | mystic | physical | electricity, mystic | - |
| Weavers | mystic | fire | electricity, magic, mystic | - |
| Cave crawlers | physical | physical | electricity, magic | - |
| Cave spiders | mystic | physical | electricity, magic, mystic | - |
| Rockmaws | physical | physical | fire, magic | electricity |
| Stone sentinels | mystic | physical | fire, magic, mystic | electricity |
| Drakes | physical, fire | electricity, physical, mystic | fire | - |
| Gargoyles | physical | magic, mystic | fire, electricity | - |
| Storm wyverns | electricity | fire, mystic | electricity, magic | - |
| Storm wisps | electricity | magic, mystic | physical | electricity |
| Sharks | physical | electricity | - | - |
| Stinging jellies | electricity | electricity | - | - |
| Gulper eels | physical | electricity | - | - |
| Anglerfish | physical | electricity | - | - |
| Lantern squid | physical, magic | electricity | - | - |
| Megalodons | physical | electricity | - | - |
| The leviathan | physical | electricity | physical | - |
| The elder kraken | physical, magic | electricity | magic | - |

| Your form | Weak to | Strong against |
|---|---|---|
| Bird | mystic | - |
| White raven | mystic | magic |
| Paradise bird | mystic | magic |
| Blue phoenix | mystic, physical | fire |
| Sky dragon | mystic, physical | electricity |
| Elder dragon | mystic, physical, electricity | fire |
| Fish | electricity | - |
| Lanternfish | electricity | - |
| Squid | electricity | - |
| Frog | fire | mystic |
| Earth golem | magic | electricity, mystic |
| Giant mole | - | electricity, mystic |
| Magma mole | - | electricity, mystic, fire |

## Beasts

Enemies that walk the ground, in the lands west of the hill and in the caves under them. They can't fly, and they never walk off a drop or into water. Each paces its patch until it notices you, comes after you on foot, and goes home when you get far enough away or it loses you for a few seconds. A beaten beast comes back after a couple of minutes, out of sight. A sword hit or a spell takes 1 of their health (more from the elder dragon).

- **Cave crawlers** (the burrows): pale, armoured, many-legged crawlers with glowing spots and feelers. They're blind: they feel you through the ground, so they only notice you near their own level. One that feels you rattles, its feelers flaring (your warning), then charges along the floor faster than you can run and bites (20). It can't turn mid-charge: jump over it, then hit it while it gets its breath back. A mouse is prey to them too. 3 hits, 4 energy.
- **Shadow wolves** (the deepwood): fast, near-black wolves with glowing eyes, in packs, and they hunt anything, mice included. One that sees you throws its head back and howls (your warning), and its pack comes. They run faster than you, leap up steps to follow you, then crouch (your cue) and pounce, leaping up at you even on a ledge. A pounce bites hard (28), a bump less (15). 3 hits each, 5 energy.
- **Thornbacks** (the mesas): huge, slow, armoured beasts with a back full of long red quills. They hold their ground and see far: their quills rise and glow (your warning), then they lob a volley of three quills high through the air to land where you're going (16 each). Keep moving, or cut the quills out of the air with your sword. Get close and they bristle and spray quills all round. 8 hits (a health bar shows once they're hurt), 10 energy.

- **Cave spiders** (the spider shafts, the ember deep): they hang from the roof on a thread. Pass underneath and one shakes, its eyes flaring red (your warning), then drops on you (20), dangles there snapping for a moment (hit it now) and climbs back up. 3 hits, 5 energy.
- **Rockmaws** (the worm galleries, the ember deep, the mine): huge armoured worms that swim through the floor of their own stretch of ground. They feel your steps and come after you, a little slower than you run, with dust jumping over them. Where one stops, the ground cracks and glows (your warning: get off that spot), and it bursts up jaws first (28). It's slow to go back down: that's when to hit it. 6 hits, 9 energy.
- **Stone sentinels** (the dwarven road): old dwarven guardians behind tower shields that turn aside swords and all but the mightiest spells (power 3 and up) from the front. They raise their hammer (your warning) and slam it down (34), sending a shockwave along the ground (18: jump over it). Then the hammer sticks for a moment and the shield is down. They're also slow to turn, so get behind them. 10 hits, 16 energy.
- **The amberhide** (the amber den, only one): a huge old cave bear with amber growing out of its back. It sleeps until you come close or hit it, then roars and hunts you through its hall. It rises on its hind legs and swipes (34), raises both paws and slams them down, sending a shockwave each way (18: jump over them); or, from further off, paws the ground and charges (38: jump over it). Once it has run past you it skids to a stop, **stunned** for a moment: hit it then. It lets nobody by: anyone in the air close to it makes it rear up to the roof at once, and if you do slip past, it wheels round and runs you down, faster than anything flies. Whoever it catches is thrown back toward the way in. Below half its health it's enraged and faster. Leave its den and it goes back to sleep and heals. 50 hits, 60 energy, and it never comes back.
- **Giant wolves** (the wolfwood): taller than you are, and they hunt together. Set foot in their land uninvited and they howl (your warning), then all come at once, faster than you run, whether they've seen you or not. They crouch (eyes burning) and leap up to ten blocks, high enough to pull a flyer down (42), or snarl and bite up close (36). Too big to freeze or to sweep up. Wounds heal once they're back home. Hit one from outside the border and the pack comes out after you for a while. 40 energy. The **pack leader** is bigger, bites for 50, never leaves the throat of the den, and is worth 120. You're not meant to win: learn their language.
- **Bark stalkers** (the rootwood, the great tree): long-legged things that look just like a dead branch until you're close. Then they unfold and hunt you, faster than most, raise their scythes (your warning) and slash as they dash (24). 5 hits, 8 energy.
- **Snapjaws** (the rootwood, the great tree): plants with a mouth. They never leave their spot, but the head draws back (your warning) and shoots out on a long neck (22) to where you were a moment ago. It lies there for a moment afterwards: hit it then. 4 hits, 7 energy.

The numbers are in `CRAWLER`, `WOLF`, `THORNBACK`, `SPIDER`, `ROCKMAW`, `SENTINEL`, `STALKER`, `SNAPJAW`, `GIANT_WOLF`, `PACK_LEADER` and `AMBERHIDE` in `js/config.js`; they're placed in `beasts` in the level data ([column, row of the ground, kind, how far they pace each way]) and live in `js/beasts.js` (the three of the deep caves in `js/deepBeasts.js`, the two of the great tree in `js/treeBeasts.js`, the giant wolves in `js/giantWolves.js`, the amberhide in `js/amberhide.js`; a spider's row is the first open row under the rock it hangs from).

## Drakes

Big horned flying beasts that rule the skies to the upper right of the sky city, round the ruins of an older sky city. They fly lazy figure-eights over their patch of sky until you come near, and they are faster than you can run or fly, so you can't just outpace them. A drake that spots you rears up and roars (your warning) and calls the other drakes nearby. Then it hunts:

- **Stalking**: it circles you a little above and to one side. Two drakes take opposite sides of you.
- **Dive**: it hangs still with a red glow, then dives at where you're *going* to be (it reads how you're moving), and can barely turn once it's diving: sidestep at the last moment. Only one drake dives at a time.
- **Fire breath**: its mouth glows orange, then it breathes a fan of three fire bolts aimed ahead of you. Your sword cuts fire bolts out of the air.
- It sees your spells coming and flicks aside, but only every couple of seconds, so a quick second shot can catch it. It can't dodge while winding up an attack, and a hit during the wind-up stops the attack.
- **Fight back**: meet a dive with your sword to knock it out of the air, dazed. A dive that slams into rock dazes it too (lure it into a wall or the ground). Stars over its head mean it's dazed and harmless for a moment. After each dive it also climbs away for a moment.
- Below half health it gets **angry** (red eyes): faster, with shorter warnings. Get far enough away and it flies home, but its wounds heal slowly: one hit every 10 seconds, so about a minute to heal fully. Come back soon and it's still hurt.

A drake takes 6 hits, hits for 20 (30 when diving, 15 for a fire bolt), and drops 10 energy. The numbers are in `DRAKE` in `js/config.js`; they're placed in `drakes` in the level data and live in `js/drakes.js`.

## The high skies

What hunts above the drake skies, besides more drakes. The numbers are in `SKY_FOES` in `js/config.js`; they're placed in `skyFoes` in the level data ([column, row, kind, how far it ranges to each side]) and live in `js/skyFoes.js`.

- **Gargoyle** (6 hits): looks like one more broken statue until you come near. Its eyes light up and the stone cracks (your warning), then it chases you, stops to aim with a red glow and swoops (24). Lose it and it flies home and turns to stone. Asleep, ordinary hits glance off: only a blow of power 3 or more gets through.
- **Storm wyvern** (12 hits): keeps to one side and above, rears up, and calls lightning down where you're going (26). A thin **line of light** shows where it will strike: get out of it. Below half health it calls three at once. It can't aim at you through rock.
- **Storm wisp** (2 hits): drifts back and forth, mostly in the narrow passages, and ignores you. It swells, with a dashed ring showing how far (your warning), then lets off a shock all round (15), and is harmless until the next. Wait, then slip past.

What flies round the great tree is placed the same way, and lives in `js/treeFlyers.js`:

- **Giant eagle** (6 hits): hangs over you, draws in its wings (your warning) and dives (18). They nest round the gate of the city.
- **Storm scholar** (18 hits): great eagles in golden spectacles, learned in **mystic** magic, and the guards of the simurgh, always several at once. A row of **lines of light** shows where its bolts of mystic light will fall, one after another in the way you're going (34 each: turn back or stop). When it glows it's about to charge. Come too close and it raises both wings and claps them, with a shock all round (24). Below half health it's faster and calls more bolts. Your blows don't break its aim. All it does is mystic, which every sky form is weak to. It's weak to physical blows, and strong against electricity, magic and mystic magic.
- **Leaf hornet** (2 hits): small and quick, circles you and stings (9). There's never just one.

Two more, in `js/skyHunters.js`, hunt only what flies (the sky forms, and you while you levitate). Anyone on foot can pass them:

- **Storm falcon** (5 hits): climbs over you, folds its wings (your warning, with a line to where it's looking) and drops on you (18, mystic: every sky form is weak to it). The blow throws small birds down a few blocks. Sit down somewhere and it waits. It needs a moment to get its breath: hit it then.
- **Weaver** (9 hits): a big spider hanging on its thread. It spits **nets** where you're going (8). A net sticks to wings: for two seconds they can't lift you, and they tire fast. Cut it with a blow, or tear free with the phoenix's charge or Rainbow dash. Dragons tear right through. Touching it hurts anyone (10).

## Sharks

The guards of the deep sea. Schools of sharks patrol a ring round the city of the sea people: a line over the city from the cliff to the ruin field, a wall down to the floor between the city and the ruin field, and a school in the mouth of the tunnel from the crystal grotto. So whichever way you swim down (straight from the surface, through the crystal grotto, or along the floor from the east grotto), you cross one. `node tools/check-levels.mjs` checks that: it fails if any swim from the surface into the city stays out of every shark's sight.

- They cruise back and forth along their lane. Swim within about 8 blocks and one turns to face you and shakes (your warning), and its whole school comes.
- They **circle** you faster than a fish can swim (235 against 200), so only a lanternfish (330) outswims them, then hold still while their eyes flare red and **lunge** straight at you. Only the lunge bites (25): swerve out of its way and it shoots past. A hit while it lines up stops the lunge.
- Fish form can't fight, and a human can't hold their breath down there for long, so getting past them takes stronger magic under water: Water breathing (to fight as a human) or the squid. A water bolt or a sword hit does 1 of their 3 hits.
- Leave the water, get far enough away, or lure one too far from home and it swims back. Their eyes glow, so you see them coming in the dark.

- **A squid is a rival, not prey**, and they hunt it as a pack. They notice it from about 12 blocks, and the schools nearby come too. They swim faster than it (300 against 215), close a ring round where it's heading with one always in front, and lunge at where it's going to be, two at a time from opposite sides. They also swerve out of the way of a Water lance, though not twice in a row and not while they line up. Turn sharply when their eyes flare red, ink the ring to break out, or strike while they line up. After a bite the pack draws back for a second.

A shark drops 5 energy. The numbers are in `SHARK` (and `SHARK_RIVAL`, against a squid) in `js/config.js`; the schools are `sharks` in the level data ([column, row of the lane, how far it reaches to each side, how many sharks]) and live in `js/sharks.js`.

## Sea monsters

What hunts in the dark depths. In the dark they hardly notice you, least of all a human without a light, but the Light spell brings them from far off. Each gives a warning before it strikes, goes home when you get far enough away, and never enters the city of the deep folk. A beaten one comes back after a few minutes, out of sight.

- **Stinging jellies** (the rift, the lantern caves): they drift after you, swell and brighten (your warning), then let off a shock all round (16, electricity: the fish, the lanternfish and the squid are weak to it). 2 hits, 4 energy.
- **Gulper eels** (everywhere on the way down): all mouth, with a red light at the tip of the tail. The jaws open (swerve now), then it lunges (24). 4 hits, 7 energy.
- **Anglerfish** (from the lantern caves down): you see only a small golden light. The jaws are right behind it (32). 6 hits, 10 energy.
- **Lantern squid** (from the lantern caves down): they keep their distance and spit burning ink where you're going (14). Your sword cuts it. 3 hits, 8 energy.
- **Megalodons** (the bone trench): sharks as long as a house. They line up, then charge from far off, straight as an arrow (42). 45 hits, 45 energy.
- **The leviathan** (the bone trench): a sea serpent twenty blocks long. When the lights down its sides turn red, move: its lunge bends after you (40). 80 hits, 80 energy.
- **The elder kraken** (its hall): it never leaves. Its arms strike one after another along lines that glow first (38), and it lets off a cloud of burning ink when you come too close (30). 130 hits, 150 energy.

**Against a squid** they are all fiercer (`rival` in `MONSTERS`): they notice it from 1.7 times as far, rouse the others nearby, chase about half as fast again, cut it off instead of trailing behind it, aim at where it's going to be and need less time between attacks. The small ones swerve out of the way of a Water lance, jellies drift faster and shock wider, lantern squid spit a fan of three, the megalodons and the leviathan may wheel round and lunge again when they miss, and the elder kraken strikes with two arms at a time, one of them ahead of you. The warnings look the same, only a little shorter, so a sharp turn still gets you clear. Whatever has just hit you hangs back for about 2 seconds, so nothing can hold you in a narrow passage. What the hunters of the sea share about this is in `js/seaHunt.js`. In any other form they hunt as described above.

The three huge ones have a health bar, can't be frozen, swept up or knocked back, and heal slowly once they've lost you. You never have to beat them: slipping past is the easier way. The numbers are in `MONSTERS` in `js/config.js`; they're placed in `monsters` in the level data ([column, row, kind, how far it patrols to each side]) and live in `js/seaMonsters.js`, drawn by `js/monsterArt.js`.

## The bag

Your bag holds what you pick up that isn't energy: **pearls** from the giant clams in the sharks' waters, **drake eggs** from the nests in the drake skies and above (three in each of the twenty-four nests), and everything you gather (see Things to gather below). Each kind shows with its count; kinds you have none of yet are hidden. What you've taken comes back after a while (see Coming back below). It lives in `js/inventory.js` (the item list is `ITEMS`: add an entry there for a new kind), the counts in `progress.inventory`.

When you die, your bag spills, like in Minecraft: everything in it bursts out where you fell, one glowing, slowly spinning stack for each kind (a second copy shows behind it when there's more than one), and the bag is empty when you respawn. Go back and touch the stacks (they slide to you when you're close) to put everything back in your bag. They fall and rest on the ground, hover where they are in water, and wait 5 minutes, counted only while you're on that map, blinking for the last 15 seconds before they're gone for good. Die again on the way and the first spill stays where it is. Your energy isn't spilled. The numbers are in `DEATH_DROP` in `js/config.js`; it lives in `js/deathDrops.js`.

### Weight

Your bag holds 30 kg. Trade goods (see Trading below) weigh 1.5 to 15 kg each; what you gather weighs next to nothing (0.02 kg) and what you brew hardly more (0.2 kg). A full bag only keeps out more trade goods, so a mushroom or a potion always fits. The bar at the top of the bag shows how full it is. **Magic bags** let you carry more, for good: each city's merchant sells one, once, from the fern satchel in the forest village (+10 kg, 60 energy) to the pocket hoard in the dragon kingdom (+75 kg, 2,400 energy). With all eight you carry 300 kg. You never lose them, not even when you die. The numbers are in `CARRY` in `js/config.js` and `BAGS` in `js/goods.js`.

## Coming back

Everything you pick up in the world comes back in the same place, but slowly, and only while that place is out of view. The wait is counted in time played, so it stands still while the game is paused or closed, and it's saved (`progress.taken` holds the play time each thing was taken at):

| What | Comes back after |
| --- | --- |
| Common finds | 10 minutes |
| Uncommon finds, gems | 15 minutes |
| Pearls | 20 minutes |
| Rare finds, drake eggs | 30 minutes |
| Legendary finds (star shards) | 45 minutes |

The numbers are in `REGROW` in `js/config.js`.

## Things to gather

Mushrooms, herbs, water plants, coral and feathers grow all over the first map and the hunting grounds, for crafting and trade later. Touch one to pick it: it goes into your bag, and each kind shows how rare it is there. The rarer the kind, the harder the place it grows, and every one twinkles now and then so you can spot it (rarer ones more often; glowing ones shine through the dark of caves and the deep sea).

| Kind | Rarity | Where |
|---|---|---|
| Redcap | common | the deepwood, the woods, the village, the forest, the hunting grounds' forest edge and cliff |
| Wild sage | common | the mesas, the village, town, the plains, the hunting grounds' grass |
| Water mint | common | the lake floor (one breath is enough), the hunting grounds' pond and creek |
| Sea lettuce | common | the shallow shelf of the sea by the shore |
| Glowcap | uncommon | inside the tiny tunnel under the hill (mouse form), the burrows, the caves under the plains |
| Cloudbell | uncommon | on top of the hill, the lake's sky platforms, the sky city and its lone islet |
| Gull feather | uncommon | the top of the brass harbour's lookout tower and two of its airships |
| Sea grapes | uncommon | the drowned shrine's cave, the cliff ledges and the crystal grotto (fish form) |
| Star coral | rare | around the city of the sea people, the ruin field and the east grotto, past the sharks |
| Giant's truffle | rare | right where each of the three giants stands (mouse form slips under their noses) |
| Storm orchid | rare | on the ruins of the drake skies, more on the high ruins than the lower ones |
| Cloudglass | uncommon | on the ruins of the broken stair and the shattered sky, and the west edge of the dragon kingdom |
| Sunfire lily | rare | the shattered sky, and the gardens of the dragon kingdom |
| Star shard | legendary | fourteen, in the pockets of the dense ruins of the shattered sky (a small bird form to get in) |
| Cave amber | rare | the burrows under the deepwood and the mesas (mouse form to get in; crawlers inside). Brewed into amber elixir |
| Cave silk | uncommon | the spider shafts, under the webs |
| Fire opal | rare | the ember deep, between the lava pits and in the side cave |
| Moonsilver ore | rare | the abandoned dwarven mine, and the mouse nook in the worm galleries, the drowned road |
| Rune stone | rare | the dwarven road, near the sentinels, and the drowned road |
| Golden sap | uncommon | cracks in the bark all over the great tree, and the rootwood round its foot |
| Skyberry | uncommon | the boughs of the great tree, and the gardens of its city |
| Eagle plume | rare | round the giant eagles' nests |
| Heartwood | rare | the hollow heart of the great tree, and dead ends on its boughs |
| Thunder plume | rare | the west crown, near the storm gulf |
| Simurgh feather | legendary | the high perches of the court of the simurgh |
| Lantern kelp | uncommon | the rift, the lantern caves and the bone trench |
| Ghost lily | rare | the side caves of the lantern caves, the kraken's hall and the water-way over it |
| Black pearl | rare | the bone trench, near the fallen whales, and by the kraken's hall |
| Leviathan scale | rare | along the leviathan's way through the bone trench, and under the elder kraken |

They're placed in `forage` in the level data ([column, row of the ground it grows on, kind, size]; a small size fits in a tiny tunnel) and live in `js/forage.js`; each kind's name, picture and rarity are in `ITEMS` in `js/inventory.js`. What you've picked grows back after a while (see Coming back below). The forest and harbour traders don't buy them as they are (the dwarven trader does buy what comes out of the deep caves, and the trader of the deep what comes from the dark depths): brew them into potions in the alchemist laboratory first (see Crafting).

## Crafting

East of where you start in town, an engineer from the brass harbour, the **constructor**, stands at a workbench with a little brass crane, next to a roped-off building site. Push up beside them: besides **Talk**, their window has **Build**, the town's infrastructure. There are two things to build: the **storage chest** (see The storage chest below) and the **alchemist laboratory**. Build the laboratory for 60 energy, then upgrade it to level 2 for 240. The upgrade adds a copper still, a glass greenhouse, and a brass tower with a second chimney and a floating crystal.

Push up beside the built laboratory to brew (the game pauses). Every recipe is listed with what it needs and how many of each you have; **Make 1** or **All** turns them into a potion or item in your bag. Most recipes have to be bought first (see Recipes below). Level 1 uses everything you can gather, common or rare; level 2 adds the stronger recipes, which need pearls or drake eggs:

| Laboratory level | Makes | From |
|---|---|---|
| 1 | Healing tonic | 2 redcaps, 1 wild sage |
| 1 | Mint salve | 2 water mint, 1 sea lettuce |
| 1 | Glow lamp | 2 glowcaps, 1 water mint |
| 1 | Cloud draught | 2 cloudbells, 1 gull feather |
| 1 | Sea grape cordial | 2 sea grapes, 1 sea lettuce |
| 1 | Coral balm | 2 star coral, 1 water mint |
| 1 | Storm perfume | 2 storm orchids, 1 wild sage |
| 1 | Truffle broth | 1 giant's truffle, 2 wild sage |
| 1 | Amber elixir | 2 cave amber, 2 glowcaps |
| 1 | Silk bandage | 2 cave silk, 1 water mint |
| 1 | Opal lantern | 2 fire opals, 1 glowcap |
| 1 | Moonsilver bell | 2 moonsilver ore, 1 cave silk |
| 1 | Rune charm | 1 rune stone, 1 moonsilver ore, 1 fire opal |
| 1 | Lantern oil | 2 lantern kelp, 1 glowcap |
| 1 | Ghost perfume | 2 ghost lilies, 1 sea grapes |
| 1 | Night brooch | 2 black pearls, 1 moonsilver ore |
| 1 | Scale aegis | 2 leviathan scales, 1 cave silk |
| 1 | Sky lens | 2 cloudglass, 1 cloudbell |
| 1 | Sunfire tonic | 2 sunfire lilies, 1 redcap |
| 1 | Star compass | 1 star shard, 1 cloudglass, 1 moonsilver ore |
| 1 | Sap syrup | 2 golden sap, 1 skyberry |
| 1 | Skyberry wine | 2 skyberries, 1 cloudbell |
| 1 | Heartwood flute | 2 heartwood, 1 golden sap |
| 1 | Feather cloak | 2 eagle plumes, 1 cave silk |
| 1 | Thunder totem | 2 thunder plumes, 1 heartwood |
| 2 | Ember draught | 1 drake egg, 2 redcaps, 1 wild sage |
| 2 | Tide elixir | 2 sea grapes, 1 pearl |
| 2 | Storm phial | 2 storm orchids, 1 drake egg, 1 cloudbell |
| 2 | Coral charm | 2 star coral, 1 pearl |
| 2 | Giant's brew | 1 giant's truffle, 2 drake eggs, 2 redcaps |
| 2 | Sun pearl | 2 pearls, 2 drake eggs, 1 star coral, 1 storm orchid, 2 glowcaps |
| 2 | Mountain heart | 2 rune stones, 2 moonsilver ore, 2 fire opals, 1 drake egg, 1 pearl |
| 2 | Heart of the sea | 2 black pearls, 2 leviathan scales, 2 ghost lilies, 1 pearl, 1 drake egg |
| 2 | Celestial crown | 3 star shards, 2 sunfire lilies, 2 cloudglass, 1 drake egg, 1 pearl |
| 2 | World seed | 2 heartwood, 2 skyberries, 1 golden sap, 1 pearl |
| 2 | Simurgh elixir | 2 simurgh feathers, 1 thunder plume, 2 golden sap, 1 drake egg, 1 pearl |

The forest and harbour traders buy everything the laboratory makes, each worth more than what went into it: the forest trader pays more for the herbal ones, the harbour trader for the ones from the sea. The dwarven trader pays best for anything made from the ores, silk and stones of the deep caves, and the trader of the deep for anything made from the finds of the dark depths. What's made from the finds of the high skies sells best in the dragon kingdom, and what's made from the finds of the great tree up in the tree itself.

Recipes are `RECIPES` in `js/alchemy.js` (add the product to `ITEMS` in `js/inventory.js` with `tier: 'crafted'`, and its price to `TRADE.prices`). Building costs are `INFRA` in `js/config.js`. The buildings and their plots are `js/infra.js` (`infra` in the level data: [column, ground row, kind]); the laboratory's window is `js/labMenu.js`.

### Recipes

The laboratory comes with three recipes: healing tonic, mint salve and glow lamp. The others are sold by the **alchemists**: each of the eight cities has an alchemist's shop, a stall under a floating flask of light, which sells the recipes for what's found around there (their window's **Recipes** page). A level 2 recipe also needs the level 2 laboratory. In the laboratory, the recipes you don't have yet are dimmed, with the city that sells each. Who sells what, and for how much, is `shop` and `price` in `RECIPES` in `js/alchemy.js`; the alchemists' looks and words are in `js/shopkeepers.js`. What you've bought is in `progress.recipes`. Saves from before there were alchemists keep every recipe their laboratory had taught them.

## The storage chest

The constructor also builds a **storage chest** for 40 energy, on the small plot just east of the laboratory. Push up beside it to open it (the game pauses): one tab lists what's in your bag, to store, and the other what's in the chest, to take out, with buttons for one, a whole stack, or everything (trade goods too heavy for your bag stay in the chest). What's in the chest is safe when you die, while your bag spills. Any amount fits. Traders and the laboratory only use what's in your bag, so take things out first. Like your energy, it lasts for the session.

The counts are in `progress.chest`, the cost is `INFRA.chest` in `js/config.js`, the window is `js/chestMenu.js`, and the chest itself is drawn in `js/infra.js`.

## Traders

Ten traders buy what's in your bag for energy: the **forest trader** at a leaf-roofed stall in the forest people's village, the **harbour trader** at a striped kiosk in the brass harbour, the **dwarven trader** in the market of the city of the dwarves, the **trader of the deep** under a giant clam's shell in the city of the deep folk, and in the dragon kingdom the **keeper of the hoard** by the treasury and the **usurper king** himself, the **merchant of the sky city** and the **merchant of the pearl city** (the sea people's), and in the great tree the **trader of the bough folk** in their city and the **simurgh** at the top. Walk up to one and a small "Push up to talk" sign shows over their head. Push up to open their window (the game pauses): they greet you, and you choose:

- **Talk**: hear what they have to say. The forest trader remembers when the merchants of the sky city came down to trade and brought drake eggs; the sky people stopped coming to the forest, and drake eggs have become a rare delicacy there. The harbour trader tells you to dive into the ocean for the giant clams' pearls.
- **Sell**: lists only the things you have that they buy, each with what they pay and how many you have, and **Sell 1** and **All** (with nothing in your bag the list is empty). The forest and harbour traders buy **drake eggs**, **pearls** and everything made in the alchemist laboratory, but not plants as they are. The dwarven trader buys raw finds from the deep caves, what's made from them, and a few strong brews and lamps. The trader of the deep buys the finds of the dark depths as they are, what's made from them, pearls and fire opals, and a few things from the sea and the mountains. The keeper of the hoard buys the finds of the high skies as they are and whatever glitters; the usurper king wants only star shards, star compasses and the celestial crown, and pays more for them than anyone. The bough folk buy the finds of the great tree as they are, what's made from them, and a few things from the caves and the sky; the simurgh takes heartwood flutes, sun pearls, star compasses, world seeds and simurgh elixirs, and pays best for the last two. The forest trader pays most for drake eggs and herbal potions, the harbour trader for pearls and things from the sea.

A kind marked `testOnly` (the obelisk keeper, see Main menu) is only there in Test mode, and its `menu: 'obelisks'` swaps Sell for the Obelisks page. The constructor's `menu: 'build'` swaps it for the Build page (see Crafting). Prices are in `TRADE` in `js/config.js`. Traders are placed in `traders` in the level data ([column, ground row, kind]); each kind's look and words (`greeting`, `talk`) are in `js/traders.js`, and the window is `js/tradeMenu.js`.

## Trading

The merchant of each of the eight cities (forest village, brass harbour, sky city, pearl city, city of the dwarves, city of the deep folk, bough city, dragon kingdom) sells four **trade goods** that only that city makes, under **Buy** in their window, and buys everybody else's under **Sell**. Buy cheap, carry it somewhere else, and sell it for more:

- **Distance pays**: the further apart the two cities, the better the price (up and down counts double).
- **Not everything is wanted**: each city wants about a quarter of the goods from elsewhere (1.5 to 3 times the price at home, by distance), takes others (0.8 to 1.7 times) and finds a third of them junk (next to nothing). The Sell page names what's wanted there now, but the prices you only see for what you're carrying.
- **Every playthrough is different**: who wants what is random, and each city changes its mind about each good every 45 minutes of play or so. All prices also drift slowly up and down by 15%.
- **Selling a lot lowers the price**: 7% for each one sold (2% for potions and finds, which follow the same rules), and buying a lot raises it by 5% each. Half of that is forgotten after 8 minutes of play.

- **Stock is limited**: a merchant only has a few of each good, from about 2 of the dearest to 9 of the cheapest. When they're gone, more come with the next shipment, about every 20 minutes of play (each good has its own rhythm, and each shipment its own size). The Buy page says how many are left, and when a sold-out good comes back. So look for more than one good route.

The prices you've seen are kept in your **trade notes**, a tab in the bag, with how long ago you saw each.

The goods are `GOODS` in `js/goods.js`, the rules are in `js/market.js` and the numbers in `MARKET` in `js/config.js`. Everything is worked out from a random seed and the time played, so `progress.market` only holds the seed, what you've lately sold and bought, what you've taken from each shipment, and the notes.

## Teachers

Growing the temple and the towers only makes you ready for a spell. To learn it, find its teacher and pay. They stand in the cities of the world, each with an open book of light hovering beside them. Push up to talk to them: **Learn** lists what they teach, with the price, or the level you still need.

| Teacher | Where | Teaches (price in energy) |
|---|---|---|
| Spirit guide | the soul palace | Fireball (20), Mend (40), High jump (60), Comet (150), Meteor storm (320) |
| Forest sage | the forest village, by the campfire | Thorn dart (20), Mouse form (30), Wolf (45), Bird form (70), Mountain lion (90) |
| Old lake fisher | the forest village, east end | Water bolt (20), Fish form (30) |
| Sage of the winds | the sky city, by the great hall | Magic wave (20), White raven (40), Sky blade (50), Levitation (70), Blue phoenix (130), Paradise bird (200) |
| Gardener of thorns | the sky city, by the windmill | Bramble wall (180), Thorn swarm (240) |
| Storm engineer | the brass harbour, by the gasometer | Water breathing (45), Light (50), Invisibility (90), Thunderbolt (150), Tornado (240) |
| Tide singer | the city of the sea people, by the palace | Night vision (80), Squid (130), Lanternfish (120), Tidal wave (180) |
| Runesmith | the city of the dwarves, by the forge | Giant mole (120), Earth golem (140), Magma mole (210) |
| Seer of the still water | the city of the deep folk, by the throne | Deep freeze (240), Maelstrom (320) |
| Shaman of the bough folk | the city of the bough folk, by the totem near the gate | Feather leap (60), Taming charm (80), Frog (110) |
| Greymuzzle, the old wolf | the court of the simurgh, at the foot of the steps to her nest | The wolves' tongue, a language (200) |
| Keeper of the first flame | the dragon kingdom, below the king's hall | Sky dragon (400), Storm blade (420), Fire rain (450), Elder dragon (800) |

A **language** needs no temple and no towers, only the energy. There's one so far, the wolves' tongue, for the giant wolves of the wolfwood. What you speak is in `progress.languages`, and languages live in `js/languages.js`.

The first time you enter the soul palace, the **spirit guide** glides up to you and explains all this. The spells you know are in `progress.learned`. Saves from before there were teachers keep every spell they had.

Who teaches what, where, and the prices are in `js/lessons.js`; the teachers' looks and words are in `js/teachers.js`. They're kinds of trader, placed in `traders` in the level data. When you move a spell to another teacher, make sure that what you need to get to a city is taught before it. `node tools/check-levels.mjs` checks that every spell has one teacher and a price, and that every teacher stands somewhere.

## Code layout

The game is built so new content is added, not rewritten:

- `js/config.js`: every tuning number (speeds, jump height, flight time, cooldowns...).
- `js/levels/index.js`: every map by id. An exit with `to: [map id, entry]` leads to that map's named entry spot (`entries`).
- `js/levels/meadow/`: the first map, built out of **regions**, one file each: `wolfwood`, `rootwood`, `amberDen`, `mesas`, `deepwood`, `hill`, `woods`, `village`, `forest`, `town`, `lake`, `plains` and `deepSea` run west to east along the ground (each starts where the one before ends, with their ground rows lined up), `greatTrunk`, `boughCity`, `highBoughs` and `simurghCourt` are stacked on top of `rootwood` (the great tree), with `westCrown` and `courtTerrace` west of them over the `wolfwood`, `skyCity`, `harbour` and `drakeSkies` float above them, with `brokenStair`, `shatteredSky` and `dragonKingdom` stacked on top of `drakeSkies`, `caves` hangs under the plains and `burrows` under the mesas and the deepwood, with `rootways` west of it under the great tree and `wormGalleries`, `spiderShafts`, `emberDeep`, `dwarfRoad` and `dwarfCity` further down below it (`moleRuns` drops from the woods to `emberDeep`, `drownedRoad` joins `dwarfCity` to `deepSea`, and `blindDeep` goes from it down to `deepCity`), and under `deepSea` lie `rift`, `lanternCaves`, `boneTrench`, `krakenHall` and `deepCity`, one below another. Each region has its own `map`, a grid of tiles drawn as text, one string per row (`.` air, `,` cave air, `#` earth, `B` earth block, `g` loose ground, solid except for the moles, `=` floating stone, `~` water, `w` cave water, `m` tiny tunnel, solid except for mouse form, `S` sky stone: the sky city's islands, a bridge where it's one row thick, `P` the brass harbour's iron platforms, a wooden deck where it's one row thick, `R` the ruined platforms of an older sky city, `C` the sea people's nacre terraces, `L` lava, `D` dwarven masonry, a chained bridge where it's one row thick, `V` abyss rock, `O` the deep folk's dark marble, a bridge where it's one row thick, `T` thundercloud, `K` the dragons' keep stone, a ledge where it's one row thick), and lists its gems, enemies, trees, buildings, exits and so on as `[column, row]` positions counted from **its own top-left tile**. So you can widen, deepen or move one region without changing a single number in any other: widen the village and everything east of it moves along. `meadow/index.js` lists the regions and explains how they fit together; between them the world is open sky above ground level and earth below. `js/levels/world.js` builds the regions into the one big map the game plays.
- `tools/check-levels.mjs`: run `node tools/check-levels.mjs` after changing a map (CI runs it too). It finds regions that overlap, gaps in the sharks' ring round the sea city, a way into the burrows bigger than a tiny tunnel (other than the amber den's, which must be wide enough for every form, with a low roof over its guardian), an enemy in the city of the dwarves, mole runs a mole can't dig through or others can walk into, a drowned road (or a tunnel from it to the sea or the city of the deep folk) too narrow for a squid or with a monster by its quay, a way past its gates while they're shut or to their wheel without going down through the dark depths, a way down through the dark depths too narrow for a squid, sea monsters out of the water or in the city of the deep folk, a way up to the dragon kingdom too narrow for an elder dragon, star shards that anything but a small bird can reach, an enemy in the dragon kingdom, a great tree that can't be climbed (or climbed too easily: see The first level), an enemy in its city or court, an island of the high hunting grounds that a jump can reach, things placed outside their region or off the map, gems, enemies and drakes buried in rock, and trees, buildings or lamps floating in the air or sunk into the ground, and says which region and which entry.
- `js/levels/hunting/`: the hunting grounds, in two regions: `grounds`, and `heights` high above it (its islands are `H` tiles). Enemies take a 4th value, `'hunter'` for the red ones (`'green'`, `'spitter'`, and in the heights `'glimmer'`, `'ironwing'`, `'shade'`, `'warden'` for the others). A map can set its own `sky` colours.
- `js/level.js`: builds the tile grid of the loaded map (`loadLevel`) and draws it. Collision, water checks and drawing only look at the tiles near the player or on screen, and enemies away from the screen pause, so the world can grow without slowing the game down.
- `js/landmarks.js`: the town obelisk (push up to wake it) and the soul obelisk in the soul palace (push up to open the building menu) and the exits to other maps (drawn, and named when you touch them).
- `js/buildings.js`: the rules of the temple complex: waking the obelisk, temple (`shrine` in the code) and tower levels, which slots are open, the layers of the soul (`LAYERS`, `SLOT_LAYER`, `soulLayers()`), which spells you're ready for (`isReady`) and know (`isLearned`), and learning them. Costs are in `BUILD` in `js/config.js`.
- `js/buildMenu.js`: the obelisk's menu. `js/shrine.js`: draws the temple, its obelisk markings and the towers in the soul palace, bigger than life (`SOUL` in `js/config.js`; tower slot columns are `towerSlots` in the level data).
- `js/soul.js`: meditation shrines (`shrines` in the level data: [column, ground row]), travelling into the soul palace and back, and the palace's scenery: its sky, the lotus, the veils and the mist over sleeping layers.
- `js/levels/soul.js`: the soul palace map, built from a few numbers (centre, ground row, how far each layer's veil stands). Its own tiles: `A` soul stone, and `2` `3` `4` veils that stay solid until that layer of the soul is awake (`setVeilLayers` in `js/level.js`); `roof: true` closes the top of the map.
- `js/temple.js`: the sunken temple ruins and obelisk, listed in `temple` in the level data.
- `js/skyCity.js`: the flying city's buildings, lanterns, clouds, sky people and the sky obelisk, listed in `skyCity` in the level data (the islands themselves are `S` tiles in the map).
- `js/giants.js`: the giants: patrol, club smash, health bar.
- `js/beasts.js`: the beasts that walk the ground west of the hill (cave crawlers, shadow wolves, thornbacks and their quills), listed in `beasts` in the level data.
- `js/deepBeasts.js`: the beasts of the deep caves (cave spiders, rockmaws, stone sentinels and their shockwaves). Each kind is a set of functions that `beasts.js` calls. `js/beastMoves.js`: how beasts walk, see and go home, shared by both.
- `js/giantTree.js`: who and what is in the great tree (houses, lanterns, bough folk, birds, nests, the court, the simurgh, the falling leaves), listed in `giantTree` in the level data, and where nothing hunts you (`havens`). `js/treeArt.js` paints the tree itself: its trunk and boughs behind the climb (`trunk`, `boughs`), its tiles (`W` wood, `F` leaves, `J` deck, `h` the hollow, `l` the air inside the crown), and its shape in the distance.
- `js/treeBeasts.js`, `js/treeFlyers.js` and `js/skyHunters.js` (falcons, weavers and their nets): what hunts there. Each kind is a set of functions that `beasts.js` and `skyFoes.js` call. `js/skyMoves.js`: how the flyers move, aim and call lightning, shared by both.
- `js/wolfLands.js`: the giant wolves' land: where it is, what you're told on the way in, and its scenery (`wolfLands` in the level data). `js/giantWolves.js`: the pack. `js/wolfFolk.js`: the guard at the border. `js/wolfArt.js`: how all giant wolves are drawn. `js/languages.js`: what languages you speak, how you learn one, and the signs you see when you don't.
- `js/amberhide.js`: the guardian of the amber den, and how it throws back whoever tries to pass until it's beaten (`progress.beaten`).
- `js/delve.js`: the deep caves' dark and scenery (bones, webs, mushrooms, mine carts, pillars, the gate...), listed in `delve` in the level data.
- `js/tunnels.js`: what digging looks like: the tunnel closing behind a mole, the crumbs, and the glints of loose ground it smells. How the moles move is in `js/forms/digger.js`; the `g` tile is `LOOSE` in `js/level.js`.
- `js/dwarfCity.js`: the city of the dwarves: its far walls, buildings, colossi, forge, lift, braziers and folk, listed in `dwarfCity` in the level data.
- `js/steamCity.js`: the brass harbour's buildings, airships, propellers, lamps and engineers, listed in `steamCity` in the level data (the platforms and decks themselves are `P` tiles in the map).
- `js/seaCity.js`: the city of the sea people and the deep sea round it: buildings, palace, lamps, kelp, coral, crystals, jellyfish, fish, merfolk, and the darkness of the deep with the glowing things drawn over it, listed in `seaCity` in the level data. The drowned ruins on the way down are `seaRuins`, drawn by `js/temple.js` with the sunken temple's pieces; `deep` sets where the water starts to darken.
- `js/abyss.js`: the dark depths' far rock walls and scenery (glowing coral, tube worms, idols, wrecks, whale skeletons, smokers), listed in `abyss` in the level data (`flooded` lists flooded caves apart from the way down, which are just as dark). `js/sight.js`: the dark itself, shared by the sea, the deep caves and the depths, and what Light, Night vision and the eyes of the lanternfish and the squid do to it.
- `js/deepCity.js`: the city of the deep folk: its far city, buildings, throne, Heart of the Sea, lamps, coral, folk and ray riders, and the rising tide, listed in `deepCity` in the level data.
- `js/seaMonsters.js`: the sea monsters: patrol, noticing you, hunting, the leviathan's body and the elder kraken's arms (`monsters` in the level data). `js/monsterArt.js` draws them.
- `js/clams.js`: the giant clams and their pearls (`clams` in the level data: [column, row of the ledge]).
- `js/inventory.js`: the bag: its button, its panel and `addItem(id, n)`.
- `js/deathDrops.js`: what spills out of the bag when you die, and picking it back up.
- `js/traders.js`: the traders, their stalls and words (`traders` in the level data). `js/tradeMenu.js`: a trader's window, to talk or sell (or build, for the constructor, or learn, for a teacher).
- `js/goods.js`: the trade goods, the markets and the magic bags. `js/market.js`: the economy, every price. `js/shopkeepers.js`: the alchemists and the merchants of the sky city and the pearl city.
- `js/infra.js`: the town's buildings that the constructor builds (`infra` in the level data), drawn as a building site until built. `js/alchemy.js`: the recipes. `js/labMenu.js`: the alchemist laboratory's window. `js/chestMenu.js`: the storage chest's window, and moving things in and out.
- `js/seaHunt.js`: how sharks and sea monsters aim ahead of a squid and dodge its lance.
- `js/seaGates.js`: the gates of the drowned road and the wheel that opens them (`seaGates` in the level data).
- `js/sharks.js`: the sharks that guard the sea city: patrol, hunting (circle, lunge), and the check-levels helper that says where each shark of a school lives (`sharks` in the level data).
- `js/drakes.js`: the drakes: patrol, hunting AI (stalk, dive, fire breath, dodging), their fire bolts, and the ruins and nests they live in, with the eggs you can take (`drakes` and `drakeSkies` in the level data).
- `js/skyFoes.js`: the gargoyles, storm wyverns (and their lightning) and storm wisps of the high skies (`skyFoes` in the level data).
- `js/wind.js`: the celestial wind across the top of the first map and the high hunting grounds (`wind` in the level data: the lowest row it reaches, `WIND` in `js/config.js`). To let something cross it, give the player seconds of `windproof`, or a form `windproof: true`.
- `js/dragonKingdom.js`: the dragon kingdom: its buildings, sealed gate, braziers, dragons, the king and the keeper of the hoard, the king's wind, and the far sky up there (`dragonKingdom` and `highSkies` in the level data). The dragons are drawn by `drawDragon` in `js/forms/elder.js`, each in its own colours.
- `js/heights.js`: the far sky of the high hunting grounds (`heights` in the level data).
- `js/camp.js`: the hunting grounds' scenery (tents, fire, racks, lookouts, skulls, tall grass), listed in `camp` in the level data.
- `js/village.js`: the forest people's village. Its huts, obelisk, campfire, lanterns and villagers are listed in `village` in the level data.
- `js/spells/`: one file per spell, listed in `spells/index.js`. A spell is `{ id, name, description, color, icon, cooldown, cast(player) }`. Add a file, one line to the list, and a teacher and price in `js/lessons.js`; the spellbook and slots pick it up. The spellbook files a spell under the school in its `unlock` (shrine spells under Shrine).
- `js/types.js`: the attack types: who is weak to, strong against or immune to what, and the type of every blow (see Attack types). A new enemy, form or attack spell needs a line there.
- `js/forms/`: one file per player form (human, fish, lanternfish, squid, bird, mouse, wolf, mountain lion, frog, white raven, blue phoenix...), listed in `forms/index.js`. A form is `{ id, w, h, update, draw, ... }`. A shape-shift spell just calls `setForm(player, 'id')`. A form can have spells of its own (`spells: [...]`, listed in `FORM_SPELLS` in `js/spells/index.js`), which replace the quick slots while in that form.
- `js/physics.js`: shared body physics. Any body `{ x, y, w, h, vx, vy }` can move and collide with the level.
- `js/spellUI.js`: quick slots, spellbook, casting.
- `js/taming.js`: the Taming charm: what it works on, and how a tamed creature follows you and fights. A new kind of enemy needs a line in `TAME.kinds` in `js/config.js` (and its drawing states in `POSES`), or one in `UNTAMED`. `js/tamed.js`: is this creature tame? `js/poison.js`: the frog's skin.
- `js/player.js`: player state, form switching, hits, breath and wing stamina bars.
- `js/main.js`: canvas, game loop, collisions, camera. It also watches the frame rate: on a phone too slow to keep up, it draws the game a little less sharp (fewer pixels to fill each frame), step by step, until it runs smoothly (`RENDER` in `js/config.js`). Once it runs smoothly again for a while (say after a fight), it tries one step sharper; if that's too slow again it waits longer before the next try. Fast phones never notice. `game.sharpness` in the browser console shows the level in use.
- `js/sprites.js`: `stamp()` draws something that looks the same every frame (a tree, a wolf in one pose) once into a small picture and then stamps it, which is much cheaper on a phone than filling all its shapes each frame. Use it for scenery or creatures that appear many times on screen.
- `js/view.js`: the part of the world on screen this frame. Every module that draws scenery asks `onScreen(x, y, ...)` and skips what's off screen, above or below as well as to the sides, since the world stacks areas on top of each other (the drake skies over the harbour over the sea city). Use it for anything new you draw.
- `tools/stamp.mjs`: run `node tools/stamp.mjs` after changing any JS or CSS. It adds content-hash URLs in `index.html` so phones always load the latest code instead of a cached mix.
- `js/input.js`: keyboard, touch buttons and joystick.
- `js/highFlyers.js`: the high hunting grounds' own flyers, called by `js/enemies.js`. `js/flyerMoves.js`: how flying enemies move, shared by both.
- `js/enemies.js`, `js/projectiles.js`, `js/pickups.js`, `js/effects.js`: enemies, fireballs, gems and energy orbs, particles.
- `js/progress.js`: what the player has earned (`progress.energy`, the `inventory`, what's in the `chest`, the woken `obelisks`, the `shrine` (temple) level, the `towers` and the town's buildings, `infra`), with `addEnergy` and `spendEnergy`.

## The soul palace

Your temple and towers aren't built in the world: they stand in your own soul. **Meditation shrines** (a pale stone niche with a violet soul flame, a lotus cushion and incense) stand in town, in the forest people's village, in the sky city, in the brass harbour, in the city of the sea people, in the city of the dwarves and in the city of the deep folk. They stay still and dark until you wake the **town obelisk** (push up at it in town, 30 energy), which opens your soul. Then push up at one to meditate: it heals you fully, the world fades and you wake inside the **soul palace**, a floating island of glowing violet crystal under a sky of nebulae, aurora and drifting motes of light, with far-off islets and a pale soul moon. You arrive on a **lotus** of light; push up on it to wake from meditation, back at the shrine you left, in the form you were in.

The island is built in **layers of the soul** round the temple, each holding two tower slots, one on each side: **the heart** (open from the start), **the spirit**, and **the outer soul**, which only the most powerful mages awaken. A layer still asleep lies behind a shimmering **veil** of light, a wall you can't pass, in thick mist. Upgrading the temple until a layer's first slot opens awakens it: the veil lifts and the ground you can walk on grows (the spirit at temple level 5, the outer soul at 9). Everything here is built of moonstone and light: the temple is a sanctum of slender crystal pillars under a floating lintel and a translucent crystal dome, its parts hovering apart on seams of light (floating tiers, a free-hanging spire crystal, halo rings and orbiting shards as it grows), and each tower is a spire of floating crystal blocks with a rune ring turning round it and its school's crystal, orb or seed of leaves over the tip. Past the outer soul there is a 4th ring of the island, with sleeping **roosts**: it's kept for the spell-casting animals (the phoenix, the dragons...) and their own buildings, to come.

## The temple complex

Push up at the **town obelisk** in town to wake it for 30 energy. It opens your soul, and a small **temple** rises in your soul palace. At the palace's heart, in front of the temple, stands the **soul obelisk**: push up at it to open the building menu (the game pauses).

The temple carries the **markings of the woken obelisks** on the beam above its columns: four sigils, one for each obelisk (the forest's green leaf, the town obelisk's gold eye, the sunken obelisk's blue drop and the sky obelisk's wind). A sleeping obelisk's sigil is only faintly carved; a woken one glows in its colour, with a line of energy flowing down the column below it, and the lit sigils are joined by a thread of light.

All costs and limits are in `BUILD` in `js/config.js`, to tune freely.
- **Upgrade the temple** (levels 2 to 12). It opens the **tower slots** one at a time, from the middle outward (layer by layer): the 1st at temple level 1, then at levels 2, 5, 7, 9 and 10. It also caps tower levels: towers can reach level 2 at temple level 3, then level 3 at 5, level 4 at 7, level 5 at 9 and level 6 at 11. Each level may also make you ready for one of the temple's spells (Fireball at 2, Mend at 4), which the spirit guide teaches. The temple changes look at levels 3, 6 and 10 (the great temple), and levels 11 and 12 each add a halo ring over it.
- **Build towers** in open slots (40 energy), three on each side of the temple. There are three schools, each needing its own obelisk woken first: **nature** (the forest obelisk in the village), **water** (the sunken obelisk in the lake) and **skies** (the sky obelisk in the flying city). Up to three towers of one school; with six slots you can't max every school, so you choose which to develop.
- **Upgrade towers** (levels 2 to 6, up to the temple's cap); they grow taller. A school's **level** is the levels of all its towers added up: two level-2 towers count the same as one level-4 tower, and three level-6 towers make 18, the most, which makes you ready for every spell of the school (see Spells and Teachers).

When a new level makes you ready for a spell, a message says in which city it's taught. When a spell is learned, a message tells you to check the spellbook, and the spellbook button glows until you open it; new spells are marked "New!" there. Spells not learned yet show in the spellbook as locked, with the temple level or school level they need (and the school level you have now), or their price once you're ready, and the city where they're taught. What you build lasts for the session, like your energy.

## Enemies and energy

Defeated enemies burst into golden energy orbs (3 for most, more for tougher ones) that fly to you when you come near. Each gem gives 10 energy. The gold counter in the top-left shows your energy, which pays for the temple complex. You keep it when you die.

A defeated enemy stays gone for 2 minutes, and then only comes back while its spot is out of view. The numbers are in `ENEMY` and `ENERGY` in `js/config.js`.

## Health

The red bar in the top-left corner is your health (100). You lose it:

- 20 when an enemy hits you,
- from long falls as a human: falls of up to 5 blocks are safe, then it's 10 per extra block (water, the other forms and Feather leap break a fall; a frog is hurt only by falls of more than 30 blocks),
- 15 per second while drowning, once the oxygen bar is empty.

At 0 you respawn at the start with full health, and your bag spills where you fell (see The bag). The amounts are in `PLAYER` in `js/config.js`.

## Water

Swimming is slower than running. Tap jump under water to swim up; at the surface, jump leaps out.
The oxygen bar drains while your head is under water and refills in air. When it runs out you start losing health.
