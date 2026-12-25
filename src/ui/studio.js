// The panel of the music corner: which instrument, its keys, the recorder, the layers of the song and the shelf of songs.
import { BAND, CHORD, LETTERS } from '../player/instruments.js'; import { MOST, ROUND, SLOTS } from '../player/loops.js'; import { drawGuitar } from '../player/guitar.js'; import { t } from './lang.js';
export function drawStudio(box, band, guitar, { played, choose, still }) {
  const L = band.looper, el = (tag, cls, ...kids) => { const e = document.createElement(tag); e.className = cls; e.append(...kids); return e; }, kbd = s => { const e = document.createElement('kbd'); e.textContent = s; return e; }, word = (tag, s) => { const e = document.createElement(tag); e.textContent = s; return e; };
  const tap = (b, f) => { b.type = 'button'; b.onpointerdown = e => { e.preventDefault(); f(e); played(); }; b.onclick = e => { if (!e.detail) { f(e); played(); } }; return b; }, name = (b, s) => { b.setAttribute('aria-label', t(s)); return b; }, on = (b, v) => { b.classList.toggle('on', !!v); b.setAttribute('aria-pressed', !!v); };
  // a key of an instrument: it sounds until the finger is lifted, wherever that happens
  const till = new Map(), lights = {}, flash = b => { if (!b) return; b.classList.add('hit'); clearTimeout(till.get(b)); till.set(b, setTimeout(() => b.classList.remove('hit'), 200)); };
  const note = (id, code, cls, label, key) => { const b = el('button', cls, word('b', label), kbd(key)); (lights[id] ??= {})[code] = b; tap(b, e => { const keyed = e.type === 'click', who = keyed ? 'enter' : 'p' + e.pointerId; band.press(code + (band.sharp && code < CHORD && !BAND.find(q => q.id === id).pads ? 1 : 0), who); if (keyed) setTimeout(() => band.release(who), 350); }); return b; }; for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => band.release('p' + e.pointerId));
  const tabs = el('div', 'tabs'), stage = el('div', 'stage', tabs), desk = el('div', 'desk'), parts = {}, tab = {}; box.append(stage, desk); let guitarLit;
  for (const b of BAND) {
    tabs.append(tab[b.id] = tap(el('button', 'tab', word('b', t(b.name))), () => choose(b.id))); const p = parts[b.id] = el('div', 'part ' + b.id); stage.append(p); if (b.id === 'guitar') { guitarLit = drawGuitar(p, guitar, played, still, () => band.sharp); continue; }
    if (b.pads) p.append(el('div', 'pads', ...b.pads.map(([n, c], i) => note(b.id, c, 'pad9', t(n), LETTERS[i]))));
    if (b.chords) p.append(el('div', 'cards', ...b.chords.map(([n], i) => note(b.id, CHORD + i, n.endsWith('m') ? 'card low' : 'card', n, i + 1))));
    for (const [k, keys] of [['low', '1234567'], ['high', LETTERS]]) if (b[k]) p.append(el('div', 'reeds ' + k, ...b[k].map(([n, c], i) => note(b.id, c, 'reed', n, keys[i]))));
  }
  guitar.on = guitarLit; band.lit = c => flash(lights[band.kind]?.[c]);
  // the recorder
  const cells = Array.from({ length: ROUND }, () => document.createElement('i')), beats = el('div', 'beats', ...cells), recT = word('b', ''), rec = tap(el('button', 'rec', word('i', ''), recT, kbd('R')), () => band.record()), playT = word('b', ''), play = tap(el('button', 'go', word('i', ''), playT, kbd('T')), () => { L.play(); redraw(); }), back = tap(el('button', 'back', word('b', t('Undo')), kbd('←')), () => L.undo()), half = name(tap(el('button', 'half', word('b', '#'), kbd('Shift')), () => { band.sharp = !band.sharp; }), 'Half a step higher');
  const mix = el('div', 'mix'), slots = Array.from({ length: SLOTS }, (_, i) => { const b = tap(el('button', 'slot', word('b', i + 1)), () => band.open(i)); b.setAttribute('aria-label', `${t('Song')} ${i + 1}`); return b; }), speeds = ['Slow', 'Medium', 'Fast'].map((s, i) => tap(el('button', '', word('b', t(s))), () => { L.speed = i; })), snap = tap(el('button', 'snap', word('b', t('Keep time'))), () => { L.snap = !L.song.snap; });
  desk.append(beats, el('div', 'line', rec, play, back, half), mix, el('div', 'line shelf', word('span', t('Songs')), ...slots), el('div', 'line speed', ...speeds, snap)); name(snap, 'Keep time: moves every note to the nearest beat');
  let chips = [], shownBeat = -9, shownState = '';
  const redraw = () => {
    for (const b of BAND) { on(tab[b.id], b.id === band.kind); parts[b.id].hidden = b.id !== band.kind; } half.disabled = band.kind === 'drums'; on(half, band.sharp); back.disabled = !L.canUndo; play.disabled = !L.on && !L.song.layers.length; speeds.forEach((b, i) => on(b, i === L.song.speed)); on(snap, L.song.snap); slots.forEach((b, i) => { on(b, i === band.slot); b.classList.toggle('full', band.filled(i)); });
    chips = L.song.layers.map((l, i) => { const n = t(BAND.find(b => b.id === l.inst).name), loud = tap(el('button', `chip v${l.vol} ${l.inst}`, word('b', n), el('i', ''), el('i', '')), () => L.loud(i)), away = tap(el('button', 'away', word('b', '×')), () => L.drop(i)); loud.setAttribute('aria-label', `${n}: ${t(['silent', 'quiet', 'loud'][l.vol])}`); away.setAttribute('aria-label', `${t('Throw away')}: ${n}`); return el('div', 'layer', loud, away); });
    mix.replaceChildren(...chips.length ? chips : [word('p', t('Press Record and play for four bars. It comes back by itself, then add the next instrument.'))]); mix.classList.toggle('many', chips.length > 0); shownState = ''; tick();
  };
  const tick = () => { // with every picture: only what changed
    const s = L.state, b = L.on ? Math.floor(L.at) : -9, key = s + (s === 'count' ? b : '') + (L.on ? 1 : 0); if (key !== shownState) { shownState = key; recT.textContent = s === 'count' ? String(-b) : t(s === 'wait' ? 'Play now' : s === 'record' ? 'Recording' : 'Record'); rec.className = 'rec ' + s; playT.textContent = t(L.on ? 'Stop' : 'Play the song'); play.classList.toggle('on', L.on); play.disabled = !L.on && !L.song.layers.length; beats.className = 'beats ' + s; }
    if (b !== shownBeat) { cells[((shownBeat % ROUND) + ROUND) % ROUND].className = ''; shownBeat = b; if (b >= 0) cells[b % ROUND].className = 'now'; }
  };
  band.redraw = redraw; band.tick = tick; band.beat = i => flash(chips[i]); redraw(); return redraw;
}
