<div align="center">

# Coralin

**A small, calm sea in your browser.**

Lie on the sand, jump off the pier, dive down to a reef full of colour, and watch the stars come out by the fire.<br>
Nothing to win, nothing to lose.

![The beach from noon to night](docs/pictures/day-to-night.webp)

</div>

|  |  |  |
|---|---|---|
| ![Coral garden](docs/pictures/reef.webp) | ![Sea turtle](docs/pictures/turtle.webp) | ![Manta ray](docs/pictures/manta.webp) |
| ![Paddle boat at sunset](docs/pictures/boat.webp) | ![Sunken temple](docs/pictures/temple.webp) | ![Dumbo octopus in the deep](docs/pictures/deep.webp) |
| ![Beach bar](docs/pictures/bar.webp) | ![Campfire and guitar](docs/pictures/fire.webp) | ![Comet over the sea](docs/pictures/night.webp) |

## What is there

- **Under water:** a coral garden, a reef wall, a kelp forest, a sunken ship and a cave with light from above. 80 animals and corals to meet, and a fish book that fills as you meet them and tells you where to look. Some of them take notice of you.
- **The deep:** past the reef the ground drops a second time, down to 80 metres. No daylight gets there. Bring your torch, and look for the animals that make their own light.
- **A sunken temple:** turn old mirrors to bring the sunlight from room to room and open its doors. No clock, and nothing to get wrong.
- **Things that take days:** a turtle lays her eggs on the beach at night. Days later the little ones hatch and follow you to the sea, and one of them comes back. Plant broken pieces of coral on bare rocks, and they grow, and new fish move in.
- **They live their own lives:** cleaner wrasses treat big fish at their station, trevallies hunt in a ring, a titan triggerfish digs while small fish wait for scraps, and at night the crown-of-thorns starfish comes out with a triton snail on its trail.
- **A paddle boat** at the pier. Go round the island and jump in anywhere. Or float on your back and let the sea carry you.
- **A camera** for above and below the water, with zoom, four looks and an album. Your own photos go into the fish book. They stay on your device.
- **On the beach:** a bar with drinks and a radio, sun beds, a hammock, a sleeping cat, tide pools, crabs, and a pier with a ladder and a jump board.
- **The day moves by itself:** noon, sunset, night with twinkling stars, a comet and shooting stars, then sunrise. Rain when you want it, sometimes with a rainbow.
- **A guitar by the fire** that you can really play. It also knows two old songs, Greensleeves and Pachelbel's Canon, and plays them by itself.
- **Make your own songs:** drums, bass, marimba, piano and flute stand round the fire too. Play four bars, they repeat, add the next instrument on top. Six songs are kept in your browser, and song 6 is *Embers*, a finished one made in the game, to listen to or change. [How it works](docs/MUSIC.md).
- First person, on a computer or a phone, in English and Turkish.

## Play

Needs [Node](https://nodejs.org) 22 or newer. There is nothing to install and nothing to build.

```
npm run dev          # then open http://localhost:8124
npm run dev lan      # also for phones on the same Wi-Fi
```

| Key | What it does | Key | What it does |
|---|---|---|---|
| `W` `A` `S` `D` | Walk and swim | `B` | Fish book |
| `Shift` | Faster | `T` | Later in the day |
| `Space` / `C` | Swim up / down | `R` | Rain |
| `E` | Use | `F` | Torch |
| `V` | Camera (`E` takes the picture) | `G` or click under water | Bubble ring |
| `X` | Sit, lie down, float, stand up | `U` | Hide everything |
| `Z` or right mouse button | Zoom | `M` / `N` | Sound / music |

Guitar: `1` to `7` chords, `A` to `L` notes, `Space` repeats the chord, `8` and `9` play a whole song. All instruments: `R` record, `T` play or stop, `Backspace` undo, `←` `→` other instrument, `Shift` half a step higher.

You can dive to the bottom and stay as long as you like. The menu has two panels. **Settings** holds the general volume, the volume of music and instruments, whether the day moves on, the style (pixel art, or fine pixels: sharper far away, needs a stronger graphics chip) and the detail. **Keys** lists every key. Add `#lite` to the address for a light version.

## How it is made

Plain JavaScript and [Three.js](https://threejs.org), no build step. Light never mixes colours here: each surface has a ramp of seven hand-picked tones, and light only chooses which one. Outlines and dots come last, on whole pixels.

```
index.html          the page: menu, fish book, everything on the screen
src/
  main.js           controls, the day, what happens when
  sound.js          sea, animals, radio, music
  days.js           the slow calendar for things that take days
  world/            sea.js (map, waves, swimming), land, reef, wreck, shore, pier, camp, boat, ruin.js and temple.js (the light puzzles: rules, looks)
  life/             fish.js (who lives where, how they move), fishes.js and species.js (what they look like), abyss.js (the deep), nest.js (turtle life), garden.js (living reef), life.js (crabs, shrimps, boats, skipping stones)
  look/             view.js (light, water, sky), pixel.js (colours, outlines), motes.js (bubbles, rain)
  player/           hands, guitar and its songs, the other instruments and the recorder, bubble rings, mouse, touch
  ui/               fish book, camera and album, short lesson, languages
assets/             textures, models, fish pictures, sounds, font
lib/                Three.js
tests/              npm test
tools/              local server, and the scripts that made some of the pictures
docs/               pictures and ideas for later
```

## Credits

Game by Emre Bardak, made with [Claude Code](https://claude.com/claude-code).

**Music**

| What | By |
|---|---|
| *Sun-Warmed Calm* (day), *Low Tide Lullaby* (night) | Emre Bardak |
| *Greensleeves* and *Canon in D* on the guitar | 16th century tune; Johann Pachelbel. Both free of rights, notes written out for this game |
| Deep water: [Deep Sea](https://opengameart.org/content/deep-sea) | Umplix, CC0 |
| Radio: [Feel Good Island Loop](https://opengameart.org/content/feel-good-island-loop) | Brandon Morris, loop by AntumDeluge, CC0 |
| Radio: [Happy Ukelele Island Surfing Theme](https://opengameart.org/content/happy-ukelele-island-surfing-theme) | Tarush Singhal, CC0 |
| Radio: [Reggae](https://opengameart.org/content/reggae) | Pro Sensory, CC0 |
| Radio: [Chill lofi inspired](https://opengameart.org/content/chill-lofi-inspired) | omfgdude, CC0 |

**Sounds** (real recordings, all CC0)

| What | By |
|---|---|
| Surf and under water: [AustralWaves ambience pack](https://opengameart.org/content/cc0-nature-rain-water-ambiences-11-long-field-recordings-%C2%B7-52-min) | yorgen |
| Splashes: [Water Splash and sand footsteps](https://opengameart.org/content/water-splash-and-sand-footsteps) | Peludo |
| Swimming: [Skippy Fish Water Sound Collection](https://opengameart.org/content/skippy-fish-water-sound-collection), [40 CC0 water / splash / slime SFX](https://opengameart.org/content/40-cc0-water-splash-slime-sfx) | jcpmcdonald, rubberduck |
| Bubbles: [Bubble Sound Effects](https://opengameart.org/content/bubble-sound-effects) | BMacZero |
| Steps in the sand: [Fantozzi's Footsteps](https://opengameart.org/content/fantozzis-footsteps-grasssand-stone) | Fantozzi, shared by qubodup |
| Gulls: [Solo Seagull Sound Effects](https://opengameart.org/content/solo-seagull-sound-effects) | Rango Mango |
| Rain: [Rain (loopable)](https://opengameart.org/content/rain-loopable) | Ylmir |
| Fire: [Fireplace Sound loop](https://opengameart.org/content/fireplace-sound-loop) | PagDev |
| Night: [Crickets Ambient Noise](https://opengameart.org/content/crickets-ambient-noise-loopable) | Ted Kerr, shared by Wolfgang_ |
| Cat: [Cat Purr & Meow](https://opengameart.org/content/cat-purr-meow) | Kerzoven |
| Guitar: [FreePats Spanish classical guitar](https://freepats.zenvoid.org/Guitar/acoustic-guitar.html) | roberto@zenvoid.org |
| Drums, marimba, piano: [Versilian Community Sample Library](https://github.com/sgossner/VCSL) | Versilian Studios |
| Flute: [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) | Versilian Studios |
| Bass: [FreePats clean electric bass](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html) | Andrea Biasior |

**Models**

| What | By | Licence |
|---|---|---|
| [Sleeping Cat On The Bed 1 - 3D scan](https://sketchfab.com/3d-models/sleeping-cat-on-the-bed-1-3d-scan-ae07a741be6944e8ba5e2657069d3aaf) | [Alben Tan](https://sketchfab.com/albentan2012) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), made simpler and shown in the game's own colours |
| [Acoustic Guitar](https://sketchfab.com/3d-models/acoustic-guitar-0f4e0e54644e4fa1b96eaf033e17db6f) | [mig26](https://sketchfab.com/mig26) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), texture made smaller, shown in the game's own colours |
| Hand from [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles) | its authors | [MIT](assets/models/hand/LICENSE.txt), with an arm, nails and a watch added |
| [Dutch Ship Medium](https://polyhaven.com/a/dutch_ship_medium) | James Ray Cock, Rico Cilliers, Nicolò Zubbini | CC0 |
| [Bar Chair Round 01](https://polyhaven.com/a/bar_chair_round_01) | Dairon Sanchez | CC0 |
| [Lambis Shell](https://polyhaven.com/a/lambis_shell) | Kuutti Siitonen | CC0 |
| [Lifebuoy](https://polyhaven.com/a/lifebuoy) | Hank Kaamura | CC0 |
| [Wine Barrel 01](https://polyhaven.com/a/wine_barrel_01) | James Ray Cock | CC0 |

**Skies and surfaces** ([Poly Haven](https://polyhaven.com), all CC0)

| What | By |
|---|---|
| [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), [Qwantani Sunset](https://polyhaven.com/a/qwantani_sunset_puresky) | Greg Zaal, Jarod Guest |
| [Coast Sand 01](https://polyhaven.com/a/coast_sand_01), [Coral Ground 02](https://polyhaven.com/a/coral_ground_02) | Rob Tuytel |
| [Aerial Beach 01](https://polyhaven.com/a/aerial_beach_01) | Rob Tuytel |
| [Coral Fort Wall 03](https://polyhaven.com/a/coral_fort_wall_03), [Palm Tree Bark](https://polyhaven.com/a/palm_tree_bark) | Dimitrios Savva, Rico Cilliers |
| [Thatch Roof Angled](https://polyhaven.com/a/thatch_roof_angled) | Dimitrios Savva, Rob Tuytel |
| [Weathered Planks](https://polyhaven.com/a/weathered_planks) | Dimitrios Savva, Dario Barresi |
| [Bamboo Wall](https://polyhaven.com/a/bamboo_wall) | Amal Kumar |

Corals, plants, fish and the other animals are drawn by the game's own code.

**Look, letters and library**

- The pixel look follows [dotta-experiments](https://github.com/aimrdy/dotta-experiments) by aimrdy ([MIT](lib/dotta-LICENSE.txt)): the rule of tones and ramps, and several of its colour ramps.
- Font: [Jersey 10](https://github.com/scfried/soft-type-jersey) by Sarah Cadigan-Fried, [SIL Open Font License](assets/font/OFL.txt)
- [Three.js](https://threejs.org), [MIT](lib/LICENSE.txt)
- Visits to the live page are counted with [GoatCounter](https://www.goatcounter.com), without cookies. It counts nothing on your own computer.
