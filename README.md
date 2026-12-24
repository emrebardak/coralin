# Lagoon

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
| `view.js` | Light, water, sky and the final picture (smooth or pixel art) |
| `land.js`, `reef.js`, `wreck.js`, `shore.js` | Rock and sand, corals and kelp, the ship, the beach and the hands |
| `camp.js` | Campfire, hammock, the cat and fishing |
| `fishes.js`, `fish.js` | How each animal looks, how schools move, how some of them take notice of you |
| `motes.js` | Dust, bubbles, splashes, rain, glowing plankton |
| `mouse.js` | Drops the false mouse jumps some browsers report |
| `main.js`, `touch.js`, `book.js`, `guide.js`, `lang.js`, `sound.js` | Controls, phone controls, fish book, short lesson, texts, sound |
| `tools/bake.mjs` | Makes the small tiling pictures (needs ffmpeg) |

Add `#lite` to the address for the light version, `#real` for the realistic look (pixel art is the normal one).

## Credits

- Skies, surface pictures and models: [Poly Haven](https://polyhaven.com) (CC0)
- Surf and sea cave: AustralWaves CC0 Ambience Pack. Splashes, bubbles, gulls, steps and music: [OpenGameArt](https://opengameart.org) (CC0)
- Also from OpenGameArt, all CC0: [rain](https://opengameart.org/content/rain-loopable), [fire](https://opengameart.org/content/fireplace-sound-loop), [crickets](https://opengameart.org/content/crickets-ambient-noise-loopable) by Ted Kerr, [purring cat](https://opengameart.org/content/cat-purr-meow); radio: [ukulele](https://opengameart.org/content/happy-ukelele-island-surfing-theme) by Tarush Singhal, [reggae](https://opengameart.org/content/reggae), [lo-fi](https://opengameart.org/content/chill-lofi-inspired)
- Font: Jersey 10, SIL Open Font License (`assets/font/OFL.txt`)
- [Three.js](https://threejs.org), MIT (`lib/LICENSE.txt`)
- The pixel look follows [dotta-experiments](https://github.com/aimrdy/dotta-experiments) by aimrdy (MIT, `lib/dotta-LICENSE.txt`): the rule of tones and ramps, and several of its colour ramps
