// Turns a recording of one note into a sound of the game: silence at the start cut off, tuned to the nearest half step, short, faded and as loud as the others.
//   node tools/note.mjs <set> <seconds> <recording...>          named by the pitch it measures: assets/sound/<set><note>.mp3, 60 is middle C   (needs ffmpeg)
//   node tools/note.mjs <set> <seconds> <number>=<recording...>  for drums: no pitch, the number is the name
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { pathToFileURL } from 'node:url';
const RATE = 44100, OUT = fileURLToPath(new URL('../assets/sound/', import.meta.url)), { abs, max, min, sqrt, log2, round, floor } = Math;
const run = (args, input) => { const r = spawnSync('ffmpeg', ['-v', 'error', ...args], { input, maxBuffer: 4e8 }); if (r.status) throw Error(String(r.stderr)); return r.stdout; };
export const start = (d, part = 0.03) => { let top = 0; for (const v of d) top = max(top, abs(v)); let i = 0; while (i < d.length && abs(d[i]) < top * part) i++; return max(0, i - 40); }; // about a thousandth of a second before the sound begins
export function pitch(d, at = 0.12) { // how many times a second the wave repeats: the first strong peak when the sound is laid over itself
  const from = floor(at * RATE), n = 8192, lags = 1500, r = new Float64Array(lags); for (let l = 20; l < lags; l++) { let s = 0, e = 0; for (let i = from; i < from + n; i++) { const a = d[i] || 0, b = d[i + l] || 0; s += a * b; e += a * a + b * b; } r[l] = 2 * s / (e || 1); }
  let top = 0; for (let l = 21; l < lags - 1; l++) if (r[l] > r[l - 1] && r[l] >= r[l + 1]) top = max(top, r[l]); for (let l = 21; l < lags - 1; l++) if (r[l] > r[l - 1] && r[l] >= r[l + 1] && r[l] > top * 0.93) { const a = r[l - 1], b = r[l], c = r[l + 1]; return { hz: RATE / (l + (a - c) / (2 * (a - 2 * b + c))), sure: b }; } return { hz: 0, sure: 0 }; }
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [set, how, ...files] = process.argv.slice(2), [secs, part] = how.split(',').map(Number); // a breath that swells slowly starts later: 3,0.3 cuts up to 30 % of its loudest
  for (const f of files) {
    const [, name, path] = f.match(/^(\d+)=(.+)$/) || [, , f], raw = run(['-i', path, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-']), all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), d = all.subarray(start(all, part));
    let note = name, k = 1, tell = ''; if (!name) { const p = pitch(d), exact = 69 + 12 * log2(p.hz / 440); note = round(exact); k = 2 ** ((note - exact) / 12); tell = `${p.hz.toFixed(1)} Hz, was ${((exact - note) * 100).toFixed(0)} cents off, sure ${p.sure.toFixed(2)}`; }
    const n = min(floor(secs * RATE), floor((d.length - 1) / k)), o = new Float32Array(n), fade = n * 0.35; for (let i = 0; i < n; i++) { const x = i * k, j = floor(x); o[i] = (d[j] + ((d[j + 1] || 0) - d[j]) * (x - j)) * min(1, (n - i) / fade) ** 1.5 * min(1, i / (part ? 260 : 20)); }
    let loud = 0, top = 0; const W = 8820; for (let i = 0; i < n; i += W / 2) { let s = 0; for (let j = i; j < min(n, i + W); j++) { s += o[j] * o[j]; top = max(top, abs(o[j])); } loud = max(loud, sqrt(s / W)); } const g = min(0.2 / loud, 0.89 / top); for (let i = 0; i < n; i++) o[i] *= g;
    run(['-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '5', `${OUT}${set}${note}.mp3`], Buffer.from(o.buffer)); console.log(`${set}${note}  ${(n / RATE).toFixed(1)} s  gain ${g.toFixed(1)}  ${tell}  from ${path.split(/[\\/]/).pop()}`);
  }
}
