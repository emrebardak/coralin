// The instruments of the music corner, one line each. A new one needs its sounds in assets/sound (tools/note.mjs makes them), its recorded notes in TONES, a line in BAND, its shape in band.js and its name in Turkish.
export const TONES = { gt: [40, 45, 50, 54, 57, 60, 64, 67, 71, 76], dr: [0, 1, 2, 3, 4, 5, 6, 7, 8], bs: [28, 31, 34, 37, 39], mr: [48, 55, 59, 65, 72, 79], pn: [45, 53, 57, 61, 65, 69, 73, 77], fl: [60, 64, 69, 72, 76, 81, 84, 88] }; // which notes were recorded, 60 is middle C; the notes between are the nearest one, played faster or slower
const row = (from, n) => Array.from({ length: n }, (_, i) => { const k = from + i, s = [0, 2, 4, 5, 7, 9, 11][k % 7]; return ['CDEFGAB'[k % 7], 12 * Math.floor(k / 7) + s]; }), oct = n => (n + 1) * 7; // white keys only, as [name, note]; oct(4) is middle C
// low: keys 1 to 7, high: keys A to L, Shift one half step up. hold: sounds as long as the key is down. one: a new note ends the one before. vol: how loud, so that all fit together
export const BAND = [
  { id: 'guitar', name: 'Guitar', act: 'Play the guitar', set: 'gt', vol: 0.62 }, // its chords, notes and songs are in guitar.js
  { id: 'drums', name: 'Drums', act: 'Play the drums', set: 'dr', vol: 0.5, pads: [['Deep', 0], ['Middle', 1], ['High', 2], ['Short', 3], ['Bongo', 4], ['Small bongo', 5], ['Clap', 6], ['Shaker', 7], ['Tambourine', 8]] },
  { id: 'bass', name: 'Bass', act: 'Play the bass', set: 'bs', vol: 0.85, one: true, high: row(oct(1) + 2, 9) },
  { id: 'marimba', name: 'Marimba', act: 'Play the marimba', set: 'mr', vol: 0.8, low: row(oct(3), 7), high: row(oct(4), 9) },
  { id: 'piano', name: 'Piano', act: 'Play the piano', set: 'pn', vol: 0.62, hold: true, chords: [['C', [48, 55, 60, 64]], ['Dm', [50, 57, 62, 65]], ['Em', [52, 59, 64, 67]], ['F', [53, 57, 60, 65]], ['G', [43, 55, 59, 62]], ['Am', [45, 57, 60, 64]], ['E', [52, 56, 59, 64]]], high: row(oct(4), 9) },
  { id: 'flute', name: 'Flute', act: 'Play the flute', set: 'fl', vol: 0.6, hold: true, one: true, low: row(oct(4), 7), high: row(oct(5), 9) },
];
export const CHORD = 100, LETTERS = 'ASDFGHJKL'; // in a recording, 100 and up are the chords
const note = n => Number.isInteger(n) && n >= 24 && n <= 90, chord = n => Number.isInteger(n) && n >= CHORD && n < CHORD + 7;
export const KNOWN = Object.fromEntries(BAND.map(b => [b.id, b.pads ? n => b.pads.some(p => p[1] === n) : b.id === 'guitar' || b.chords ? n => note(n) || chord(n) : note]));
