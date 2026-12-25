// The recorder of the music corner. A song is a round of four bars that repeats, made of layers; a layer is what somebody played on one instrument. Notes are kept, never sound.
// It knows nothing of the screen or the sounds: whoever makes it hands over a clock in seconds and what to do when a note is due.
export const ROUND = 16, SPEEDS = [84, 104, 126], MOST = 8, SLOTS = 6, LONGEST = 600; // beats in a round, beats a minute, layers in a song, songs on the shelf, notes in a layer
const { round, max, min, ceil, floor } = Math, wrap = b => ((b % ROUND) + ROUND) % ROUND;
export const empty = () => ({ speed: 1, snap: true, layers: [] });
export const place = (at, snap) => wrap(snap ? round(at * 4) / 4 : at); // the timing help moves a note to the nearest quarter of a beat, only when it is heard: what was played stays as it was
// a saved song may be old, broken or changed by hand: keep only what makes sense. known: { instrument: is this note one of its notes? }
export function clean(raw, known) {
  const s = empty(); if (!raw || typeof raw !== 'object') return s; if (SPEEDS[raw.speed]) s.speed = +raw.speed; s.snap = raw.snap !== false;
  for (const l of Array.isArray(raw.layers) ? raw.layers : []) { if (s.layers.length === MOST || !Object.hasOwn(known, l?.inst) || !Array.isArray(l.notes)) continue; const notes = l.notes.filter(n => Array.isArray(n) && n.length === 3 && n.every(Number.isFinite) && n[0] >= 0 && n[0] < ROUND && n[2] >= 0 && n[2] <= ROUND && known[l.inst](n[1])).slice(0, LONGEST).map(n => [...n]); if (notes.length) s.layers.push({ inst: l.inst, vol: [0, 1, 2].includes(l.vol) ? l.vol : 2, notes }); }
  return s;
}
// sound(instrument, note, seconds from now, length in seconds or 0 to ring out, 0 to 2 loudness, layer), click(first beat of a bar?, seconds from now), lag(): how late the speaker is
export function createLooper({ clock, sound, click = () => {}, changed = () => {}, lag = () => 0 }) {
  const AHEAD = 0.2, STALL = 0.5; let song = empty(), back = null, on = false, zero = 0, sent = 0, seen = 0, take = null;
  const beat = () => 60 / SPEEDS[song.speed], at = () => (clock() - zero) / beat(), copy = l => structuredClone(l);
  const start = from => { on = true; seen = clock(); zero = seen + 0.08 - from * beat(); sent = from; }, edit = f => { back = copy(song.layers); f(song.layers); changed(); };
  const each = (p, from, to, f) => { for (let b = ceil((from - p) / ROUND) * ROUND + p; b < to; b += ROUND) if (b >= from && b >= 0) f(b); };
  const finish = () => { const t = take; take = null; if (!t?.notes.length) { if (!song.layers.length) on = false; return false; } const now = at(), had = new Set(), notes = []; for (const [b, code, len] of t.notes) { const k = place(b, song.snap) + '/' + code; if (song.snap && had.has(k)) continue; had.add(k); notes.push([wrap(b), code, min(ROUND, len < 0 ? max(0.1, now - b) : len)]); } edit(l => l.push({ inst: t.inst, vol: 2, notes })); return true; };
  const api = {
    get song() { return song; }, get on() { return on; }, get at() { return on ? at() : 0; }, get canUndo() { return !!back; },
    get state() { return !on ? 'off' : !take ? 'play' : at() < 0 ? 'count' : take.from === null ? 'wait' : 'record'; }, get left() { return take && take.from !== null ? take.from + ROUND - at() : ROUND; }, get taking() { return take?.inst; },
    load(s) { api.stop(); song = s; back = null; }, play() { if (on) return api.stop(); if (song.layers.length) start(0); }, stop() { if (take) finish(); on = false; },
    // Record: from silence it counts four beats and starts with the first; over a running song it waits for the first note, whenever that comes. One round later it is a layer. Pressed again it ends early
    record(inst) { if (take) return finish(); if (song.layers.length >= MOST) return false; if (!on) start(-4); take = { inst, from: song.layers.length ? null : 0, notes: [] }; return true; },
    // somebody played a note. held: it sounds until up(); returns what up() needs
    hear(inst, code, held) { if (!on || take?.inst !== inst || take.notes.length >= LONGEST) return null; let b = at() - lag() / beat(); if (b < -0.5) return null; b = max(0, b); if (take.from === null) take.from = b; if (b < take.from || b >= take.from + ROUND) return null; const n = [b, code, held ? -1 : 0]; take.notes.push(n); return n; },
    up(n) { if (n && n[2] < 0) n[2] = min(ROUND, max(0.1, at() - lag() / beat() - n[0])); },
    undo() { if (!back) return; [song.layers, back] = [back, song.layers]; if (!song.layers.length && !take) on = false; changed(); }, // twice brings it back
    loud(i) { const l = song.layers[i]; if (!l) return; l.vol = (l.vol + 2) % 3; changed(); }, drop(i) { if (!song.layers[i]) return; edit(l => l.splice(i, 1)); if (!song.layers.length && !take) on = false; },
    set speed(v) { const b = at(); song.speed = v; if (on) zero = clock() - b * beat(); changed(); }, set snap(v) { song.snap = v; changed(); },
    // call it many times a second. Notes are handed over a little early; after a stop (menu, book, another tab) the song goes on from where it was
    update() {
      if (!on) return; const now = clock(); if (now - seen > STALL) zero += now - seen; seen = now; const from = sent, to = max(sent, at() + AHEAD / beat()), after = b => max(0, zero + b * beat() - now); sent = to;
      song.layers.forEach(({ inst, vol, notes }, i) => { if (vol) for (const [b, code, len] of notes) each(place(b, song.snap), from, to, q => sound(inst, code, after(q), len * beat(), vol, i)); });
      if (take) for (const [b, code, len] of take.notes) each(place(b, song.snap), from, to, q => { if (q > b + ROUND / 2) sound(take.inst, code, after(q), max(0, len) * beat(), 2, song.layers.length); }); // the round comes again while the last notes are still being played
      if (take) for (let b = ceil(from); b < to; b++) if (b < 0 || !song.layers.length && b < take.from + ROUND) click(b % 4 === 0, after(b));
      if (take && take.from !== null && at() >= take.from + ROUND) finish();
    },
  }; return api;
}
