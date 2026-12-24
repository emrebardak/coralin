# Coralin

A calm beach and a colourful reef to dive in. First person, in the browser, on a computer or a phone. English and Turkish.

## Run it

    node dev.mjs          # http://localhost:8124
    node dev.mjs lan      # also for phones on the same Wi-Fi
    npm test              # rules of the sea, shapes, languages

No build step and nothing to install. Needs Node 22 or newer for the local server.

## Files

| File | What it does |
|---|---|
| `sea.js` | The map, waves and swimming. No graphics, tested in Node |
| `view.js` | Light, water, sky and the final picture in pixel art |
| `land.js`, `reef.js`, `wreck.js`, `shore.js` | Rock and sand, corals and kelp, the ship, the beach |
| `camp.js` | Campfire, hammock and the cat |
| `fishes.js`, `fish.js` | How each animal looks, how schools move, how some of them take notice of you |
| `hands.js` | The swimmer's hands and what they hold |
| `pier.js` | The wooden pier with lanterns, ladder and jump board |
| `life.js` | Crabs, cleaner shrimps, jumping fish, pool fish, sailing boats, buoys, skipping stones |
| `guitar.js` | The guitar by the fire: 1 to 7 chords, A to L notes, Space repeats the chord |
| `motes.js` | Dust, bubbles, splashes, rain |
| `mouse.js` | Drops the false mouse jumps some browsers report |
| `main.js`, `touch.js`, `book.js`, `guide.js`, `lang.js`, `sound.js` | Controls, phone controls, fish book, short lesson, texts, sound |
| `tools/bake.mjs` | Makes the small tiling pictures (needs ffmpeg) |

Hold the right mouse button or Z to zoom. U hides everything on the screen except the game itself. Style in the menu: pixel art or fine pixels (sharper far away, needs a stronger graphics chip).

Add `#lite` to the address for the light version.

## Credits

- Skies, surface pictures and models: [Poly Haven](https://polyhaven.com) (CC0)
- Surf and sea cave: AustralWaves CC0 Ambience Pack. Splashes, bubbles, gulls, steps and music: [OpenGameArt](https://opengameart.org) (CC0)
- Also from OpenGameArt, all CC0: [rain](https://opengameart.org/content/rain-loopable), [fire](https://opengameart.org/content/fireplace-sound-loop), [crickets](https://opengameart.org/content/crickets-ambient-noise-loopable) by Ted Kerr, [purring cat](https://opengameart.org/content/cat-purr-meow); radio: [ukulele](https://opengameart.org/content/happy-ukelele-island-surfing-theme) by Tarush Singhal, [reggae](https://opengameart.org/content/reggae), [lo-fi](https://opengameart.org/content/chill-lofi-inspired)
- Cat on the counter: [Sleeping Cat On The Bed 1 - 3D scan](https://sketchfab.com/3d-models/sleeping-cat-on-the-bed-1-3d-scan-ae07a741be6944e8ba5e2657069d3aaf) by [Alben Tan](https://sketchfab.com/albentan2012), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Shown in the game's own colours
- Guitar: [Acoustic Guitar](https://sketchfab.com/3d-models/acoustic-guitar-0f4e0e54644e4fa1b96eaf033e17db6f) by [mig26](https://sketchfab.com/mig26), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Picture made smaller, shown in the game's own colours. Its sound: ten notes of the [FreePats Spanish classical guitar](https://freepats.zenvoid.org/Guitar/acoustic-guitar.html) by roberto@zenvoid.org (CC0)
- Hands: generic hand of the [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles), MIT (`assets/models/hand/LICENSE.txt`), with an arm, nails and a watch added
- Music of the day (*Sun-Warmed Calm*) and of the night (*Low Tide Lullaby*): made by the owner of this game
- Font: Jersey 10, SIL Open Font License (`assets/font/OFL.txt`)
- [Three.js](https://threejs.org), MIT (`lib/LICENSE.txt`)
- The pixel look follows [dotta-experiments](https://github.com/aimrdy/dotta-experiments) by aimrdy (MIT, `lib/dotta-LICENSE.txt`): the rule of tones and ramps, and several of its colour ramps
