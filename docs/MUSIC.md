# The music corner

Players can make their own songs. Six instruments stand round the campfire. You play something, the game remembers it, it repeats, and you play the next instrument on top.

Branch: `music-corner`. It already contains `main` up to commit `edaa147`.

## What was done

- **Six instruments:** guitar (as before), drums, bass, marimba, piano and flute. Each stands on the beach as an object, and each has its own seat and keys.
- **A recorder:** press Record and four clicks count you in. Play for four bars and your part repeats by itself. For the next part the recorder waits for your first note, so there is no hurry. A song holds eight parts.
- **Control over the parts:** tap one to make it loud, quiet or silent, × throws it away, Undo brings it back.
- **Keep time:** moves each note to the nearest quarter of a beat. It only changes what you hear, so it can be turned off again later.
- **Six songs, saved by themselves** in the player's browser (`localStorage`). There is no save button to forget.
- **The song stays by the fire:** walk away and it gets quieter, come back and it is still playing. It stops while the menu is open.
- **English and Turkish**, computer and phone, upright and sideways.

| Key | What it does |
|---|---|
| `1` to `7` | Chords (guitar, piano) or low notes (marimba, flute) |
| `A` to `L` | Notes, or the nine drums |
| `Shift` | Half a step higher |
| `R` | Record. Again: stop early and keep what was played |
| `T` | Play or stop the song |
| `Backspace` | Undo, a second time brings it back |
| `←` `→` | Other instrument |
| `E` | Stand up |

## Choices made for you

You had not decided these yet. All are easy to change.

| Choice | Why | Where to change it |
|---|---|---|
| All instruments together by the fire | Quick to switch while the song plays | `PLACE` in `src/player/band.js` |
| Marimba instead of steel drum | No free steel drum recording was found | see "Add an instrument" |
| No microphone | You said so | |
| Songs are four bars long | Easiest to play along with | `ROUND` in `src/player/loops.js` (the panel's 16 marks follow) |
| No sharing yet | Not asked for | see "Not done" |

## Add it to the game

In the main folder, with nothing uncommitted there:

```powershell
git merge music-corner
```

```powershell
npm test
```

```powershell
npm run dev
```

If `main` changed again and Git reports a conflict, it will be in the files with very long lines. Keep **both** sides. This is everything the music corner needs in them:

| File | What must be in it |
|---|---|
| `src/main.js` | imports of `createBand`, `drawStudio`, `BAND`; `createBand` and `drawStudio` before `createPier`; `band.live = live`; `jam(id)`; the `for (const b of BAND) can(...)` line; `band.leave()` in `stand`; `band.quiet()` in `pause`; `band.key` and `band.keyup`; `band.update`; `band` in `ambience(...)` |
| `index.html` | the CSS block that starts with `/* the music corner`, and the credit line |
| `src/ui/lang.js` | the block after `// the music corner` |
| `tests/lang.test.mjs`, `package.json` | the two new files in the list and the `BAND` line; `tests/band.test.mjs` in `test` |

When it is in `main` and you are happy with it, the copy of the folder can go:

```powershell
git worktree remove .claude/worktrees/music-corner
```

## How it works

| File | Job |
|---|---|
| `src/player/loops.js` | The recorder. Pure logic: no screen, no sound, so it can be tested without a browser |
| `src/player/instruments.js` | One line for each instrument: its name, notes, keys and loudness |
| `src/player/band.js` | Shapes on the beach, seats, live playing, saving |
| `src/ui/studio.js` | The panel |
| `src/sound.js` | `tone()` plays one note of any instrument; the guitar uses it too |
| `tests/band.test.mjs` | Recorder and sound files |
| `tools/note.mjs` | Turns a recording into a game sound |

A song is saved as notes, not as sound: `[beat, note, length]`. A whole song is a few kilobytes at most. Note 60 is middle C, and 100 and up are chords.

The recorder keeps time with the sound clock and its own timer, not with the pictures, so a slow phone does not make the music late. A saved song is checked when it is read, and anything broken is left out.

The new sounds are about 500 KB. Each instrument loads when somebody first sits down with it, so the game starts as fast as before.

## Add an instrument

1. Get recordings of single notes, three or four half steps apart, free to use (CC0).
2. Make them ready. This cuts the silence, tunes them, evens the loudness and names them by their measured note:
   ```powershell
   node tools/note.mjs st 2.5 path/to/one.wav path/to/two.wav
   ```
   For an instrument that starts slowly, such as a flute, write `2.5,0.4` instead of `2.5`.
3. In `src/player/instruments.js`, add the notes to `TONES` and a line to `BAND`.
4. In `src/player/band.js`, add a place to `PLACE` and build a shape with `at('its-id')`.
5. In `src/ui/lang.js`, add its Turkish name and its "Play the ..." text.
6. Run `npm test`. It tells you if a sound file, a note or a translation is missing.

## Where the sounds come from

All CC0: free to use, also in something you sell, without naming anybody.

| Instrument | Source |
|---|---|
| Drums, marimba, piano | [Versilian Community Sample Library](https://github.com/sgossner/VCSL) |
| Flute | [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) |
| Bass | [FreePats, Yamaha RBX by Andrea Biasior](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html) |

## Checked, and not checked

Checked in the game: recording with keys, mouse and simulated touch, layers, undo, songs coming back after a reload, menu, standing up, three screen sizes, Turkish, and that eight parts together do not crackle. Pitch, loudness and start of every sound were measured. The recorder is also tested with pictures that come up to two seconds late.

**Not checked:**

- **Nobody has listened to it.** The numbers are right, but only ears can say if it sounds good. Loudness is `vol` for each instrument in `instruments.js`.
- **No real phone was used.** Bluetooth headphones are the hardest case: they play late, and not every browser says by how much. If parts land late there, turn on Keep time.
- The test browser drew only about two pictures a second, so nothing can be said here about speed.

## Not done

- Sharing a song by link, or saving it as a sound file.
- Songs longer than four bars, or a verse and a chorus.
- Hands on the drums, marimba, piano and flute. Only guitar and bass are held by hands.
