// The rules of the place: the shape of the land and the rock, the waves, and swimming. No graphics here, so Node can test it.
export const { PI, sin, cos, abs, min, max, hypot, sqrt, exp, floor, atan2 } = Math, TAU = PI * 2;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const rng = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

import { RUIN, stones } from './ruin.js'; export { RUIN };

// ---- noise ----------------------------------------------------------------------------
const P = new Uint8Array(512), V = new Float32Array(256); { const r = rng(11); for (let i = 0; i < 256; i++) { P[i] = i; V[i] = r() * 2 - 1; } for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [P[i], P[j]] = [P[j], P[i]]; } P.copyWithin(256, 0, 256); }
export function noise3(x, y, z) { // -1..1
  const X = floor(x), Y = floor(y), Z = floor(z); x -= X; y -= Y; z -= Z; const u = x * x * (3 - 2 * x), v = y * y * (3 - 2 * y), w = z * z * (3 - 2 * z), xi = X & 255, yi = Y & 255, zi = Z & 255, xj = (xi + 1) & 255, yj = (yi + 1) & 255, zj = (zi + 1) & 255;
  const a = P[xi], b = P[xj], aa = P[a + yi], ab = P[a + yj], ba = P[b + yi], bb = P[b + yj];
  const l = V[P[aa + zi]], m = V[P[ba + zi]], n = V[P[ab + zi]], o = V[P[bb + zi]], p = V[P[aa + zj]], q = V[P[ba + zj]], r = V[P[ab + zj]], s = V[P[bb + zj]];
  const c = l + (m - l) * u, d = n + (o - n) * u, e = p + (q - p) * u, f = r + (s - r) * u, g = c + (d - c) * v, h = e + (f - e) * v; return g + (h - g) * w;
}
export const noise = (x, z) => noise3(x, 7.3, z), fbm = (x, z) => noise(x, z) * 0.55 + noise(x * 2.1 + 9, z * 2.1) * 0.28 + noise(x * 4.3, z * 4.3 + 5) * 0.17;

// ---- the map: +z is land, -z is open sea, y = 0 is still water ----------------------------
export const EDGE = 104, FAR = 240; // how far left and right, and how far out, one can swim
export const shoreZ = x => 3 * sin(x * 0.045) + 1.5 * sin(x * 0.11 + 1), out = (x, z) => shoreZ(x) - z; // metres out from the waterline
export const ISLE = { x: -1, z: 12, rx: 34, rz: 23 }; // the island: a rounded patch of sand behind the reef's straight shoreline
export function coast(x, z) { // metres out from the island's own waterline, on every side; the same sum stands in GLSL below
  const d = out(x, z), a = (x - ISLE.x) / ISLE.rx, b = (z - ISLE.z) / ISLE.rz, k = hypot(a, b), e = k * (k - 1) / max(hypot(a / ISLE.rx, b / ISLE.rz), 1e-4) + 1.5 * sin(x * 0.19 + z * 0.13) + 0.8 * sin(z * 0.31 - x * 0.11), h = max(0, 8 - abs(d - e)); return max(d, e) + h * h / 32;
}
export const rim = x => 96 + 5 * sin(x * 0.052 + 0.6) + 2.4 * sin(x * 0.13 + 2) + 9 * exp(-(((x + 34) / 17) ** 2)), FLOOR = -30; // where the reef breaks off, and the deep sand below
export const ROCKS = { x0: -92, x1: 92, d0: 74, d1: 116 }; // inside this band the wall mesh replaces the ground sheet
export const WRECK = { x: 20, z: -139, y: FLOOR + 0.5, a: 2.72, roll: 0.26, trim: 0.05, k: 1.5 }, HULL = { holes: [[1.6, 0.6, 2.5, 1.75], [-4.2, 0.9, -2.4, 1.6], [6.4, 1.2, -2.2, 1.1]], cut: 7.2 }, KELP = { x: 66, d: 62, rx: 36, rd: 31 };
export const CAVE = { mouth: [-30, -21.5, -107], hall: [-33, -18.5, -91], sky: [-36, -9, -87] };
export const POOLS = [[22.4, 7.6, 1.75], [25.3, 9.4, 1.35], [25.1, 5.9, 1.15]]; // tide pools between the stones: x, z, size
export const poolAt = (x, z) => { let m = 9; POOLS.forEach(([a, b, r], i) => { const dx = x - a, dz = z - b, t = atan2(dz, dx); m = min(m, hypot(dx, dz * 1.12) / (r * (1 + 0.13 * sin(t * 3 + i * 2) + 0.07 * sin(t * 5 + i)))); }); return m; }; // 0 in the middle, 1 at the rim
const land = (x, d) => { const q = -d; return 0.105 * q - 0.028 * max(0, q - 17) + 1.9 * smooth(30, 52, q + 5 * noise(x * 0.05, 3)) + 0.16 * noise(x * 0.12, q * 0.12) * smooth(3, 12, q) + 0.7 * smooth(30, 46, q) * noise(x * 0.16, q * 0.16); };
export const BAR = { x: 11.5, z: 16.5, a: -0.42, y: 0.03 }; // y: its floor above the sand
const sand = (x, d, c) => land(x, c) + 1.3 * exp(-(((x - 2) / 13) ** 2) - ((shoreZ(x) - d - 25) / 5) ** 2) * smooth(0, -5, c); let level;
export function top(x, d) { // the sheet of sand and reef from the beach to the rim
  const c = d < 36 ? mix(d, coast(x, shoreZ(x) - d), smooth(36, 16, d)) : d; if (c < 0) { const p = x > 19 && x < 29 ? poolAt(x, shoreZ(x) - d) : 9, y = mix(sand(x, d, c), level ??= sand(BAR.x, out(BAR.x, BAR.z), coast(BAR.x, BAR.z)), smooth(6, 3.4, hypot(x - BAR.x, shoreZ(x) - d - BAR.z))); /* somebody levelled the sand for the bar */ return p > 1.5 ? y : mix(-0.36 + 0.1 * noise(x * 1.7, d * 1.7), y, smooth(0.2, 1.05, p)) + 0.1 * exp(-(((p - 1.18) / 0.16) ** 2)); } // close to land the island's round coast counts, further out only the reef
  const r = c < 14 ? -0.12 * c : c < 42 ? mix(-1.68, -4.6, smooth(8, 46, c) * 1.06 - 0.06 * smooth(8, 14, c)) : -4.6;
  let y = c < 14 ? r : min(r, -1.68) - 2.9 * smooth(42, 92, d);
  y += (0.9 * fbm(x * 0.06, d * 0.06) + 0.34 * noise(x * 0.21, d * 0.21)) * smooth(9, 34, c);
  y -= 5.4 * exp(-(((x - KELP.x) / KELP.rx) ** 2 + ((d - KELP.d) / KELP.rd) ** 2) * 1.35); // the kelp grows in a bowl
  return y - 1.2 * smooth(88, 104, abs(x)) * smooth(20, 40, d);
}
export const deep = (x, d) => d > 126 && d < 176 && abs(x - RUIN.x) < 26 ? mix(RUIN.y - 0.4 + 0.12 * noise(x * 0.3, d * 0.3), bed(x, d), smooth(15.5, 25, hypot(x - RUIN.x, (d - shoreZ(RUIN.x) + RUIN.z) * 1.4))) : bed(x, d); // the temple stands on level sand
const bed = (x, d) => FLOOR + 1.1 * fbm(x * 0.05, d * 0.05) + 0.2 * noise(x * 0.2, d * 0.2) - 0.035 * max(0, d - 118) - (d > 160 ? abyss(x, d) : 0);
const abyss = (x, d) => { const e = d + 7 * noise(x * 0.045, 41) + 2.5 * noise(x * 0.16, 12); return 45 * (0.3 * smooth(174, 184, e) + 0.7 * smooth(187, 209, e)) + 1.6 * noise(x * 0.17, d * 0.17 + 20) * smooth(172, 184, e) * smooth(216, 203, e); }; // the second drop: a step, a ledge, and then down into the dark
const wallAt = (x, y, d) => d - rim(x) + 3.2 * smooth(-8, -29, y) - 6.5 * smooth(-24, -31, y);
// the pier: planks from the sand out over the water, a wide end with a ladder, and a board to jump from
export const PIER = { x: 12.5, z0: 8.6, ramp: 5.2, wide: -27, end: -31, tip: -33.2, w: 0.95, W: 2.2, b: 0.34, y: 1.05, ladder: { x: 12.5 - 2.65, z: -29 } };
export function deck(x, z) { const a = abs(x - PIER.x); if (z > PIER.z0 || z < PIER.tip || a > PIER.W) return -99; if (z < PIER.end) return a < PIER.b ? PIER.y : -99; if (z < PIER.wide) return PIER.y; return a < PIER.w ? mix(PIER.y, 0.64, smooth(PIER.ramp - 1, PIER.z0, z)) : -99; }
export const PILES = [...Array.from({ length: 10 }, (_, i) => 3 - i * 3.2).flatMap(z => [[PIER.x - 0.86, z], [PIER.x + 0.86, z]]), ...[-27.2, -30.8].flatMap(z => [[PIER.x - 2.05, z], [PIER.x + 2.05, z]])];
export const LAMPS = [0, 1, 2, 3, 4].map(i => 3 - i * 6.4); // z of the lanterns; view.js lights the planks under them
const piles = (x, z) => { if (abs(x - PIER.x) > 4 || z > 6 || z < -34) return 9; let m = 9; for (const [a, b] of PILES) m = min(m, hypot(x - a, z - b) - 0.12); return m; };
export const footing = (x, z, feet) => { const g = ground(x, z), d = deck(x, z); return d > g && feet > d - 0.45 ? d : g; }; // what carries the feet: planks only for those who are not below them
export const ground = (x, z) => { const d = out(x, z); if (d < ROCKS.d0) return top(x, d); const r = rim(x), a = top(x, d), b = deep(x, d); return d < r - 1.5 ? a : mix(a, b, smooth(r - 1.5, r + 3.5, d)); };
const capsule = (x, y, z, a, b, r0, r1) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], t = clamp(((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / (bx * bx + by * by + bz * bz)); return hypot(x - a[0] - bx * t, y - a[1] - by * t, z - a[2] - bz * t) - mix(r0, r1, t); };
export const cave = (x, y, z) => { const h = hypot((x - CAVE.hall[0]) / 7.6, (y - CAVE.hall[1]) / 4.9, (z - CAVE.hall[2]) / 6.6), k = 4.9 * (h - 1), t = capsule(x, y, z, CAVE.mouth, CAVE.hall, 3.3, 2.6), s = capsule(x, y, z, CAVE.hall, [CAVE.sky[0], -4, CAVE.sky[2]], 2.7, 2.5), side = capsule(x, y, z, CAVE.hall, [-48, -23, -103], 1.8, 2.3); return min(k, t, s, side); };
export function rock(x, y, z) { // below zero is stone or sand; roughly metres to the surface
  const d = out(x, z), w = wallAt(x, y, d), t = y - top(x, d), k = 2.2, band = smooth(ROCKS.d0, ROCKS.d0 + 7, d) * smooth(ROCKS.d1, ROCKS.d1 - 7, d) * smooth(92, 84, abs(x));
  let f = max(w, t) + max(0, k - abs(w - t)) ** 2 / (4 * k); // a rounded rim
  if (band > 0) { const near = f < 5 && f > -5; if (near) f += band * (1.5 * noise3(x * 0.17, y * 0.24, z * 0.17) + 0.9 * noise3(x * 0.37 + 5, y * 0.52, z * 0.37) + 0.38 * noise3(x * 0.95, y * 1.1, z * 0.95) + 0.5 * sin(y * 0.85 + 2 * noise(x * 0.06, z * 0.06)) * smooth(-9, -12, y)) * smooth(0.5, -2.5, t); const c = cave(x, y, z) + 0.75 * noise3(x * 0.4, y * 0.4, z * 0.4 + 9) + 0.25 * noise3(x, y, z); f = max(f, -c); }
  const s = y - deep(x, d); return min(f, s) - max(0, 1.6 - abs(f - s)) ** 2 / 6.4;
}
export const inBand = (x, z) => { const d = out(x, z); return d > ROCKS.d0 && d < ROCKS.d1 && abs(x) < ROCKS.x1; };
// patches near the beach; further out long ridges of coral that run down to the edge, with sandy channels between them, the way an outer reef grows
export const reefy = (x, d) => smooth(25, 40, d) * mix(smooth(-0.2, 0.22, noise(x * 0.05 + 3, d * 0.062) + 0.5 * noise(x * 0.13, d * 0.13 + 7)), smooth(-0.34, -0.1, noise(x * 0.14 + 1.1 * noise(x * 0.04, d * 0.05), d * 0.016 + 30)), smooth(52, 70, d)) * (1 - 0.9 * smooth(0.35, 0.7, exp(-(((x - KELP.x) / KELP.rx) ** 2 + ((d - KELP.d) / KELP.rd) ** 2)))); // 1 where coral grows, 0 on the sandy paths between
export const HEADS = (() => { // coral heads: big round rocks on the garden floor and a few in the deep
  const r = rng(29), l = []; const put = (x, d, s, deepOne) => { const z = shoreZ(x) - d, y = ground(x, z), w = s * (0.85 + r() * 0.4), h = s * (0.75 + r() * 0.55), p = s * (0.85 + r() * 0.4); if (!deepOne && y + h * 1.1 > -1.5) return; if (l.some(q => hypot(q.x - x, q.z - z) < q.rx + w + 1.2)) return; l.push({ x, y: y + h * 0.18, z, rx: w, ry: h, rz: p, a: r() * TAU, v: r() * 4 | 0 }); };
  for (let i = 0; i < 900 && l.length < 84; i++) { const x = (r() - 0.5) * 190, d = min(30 + r() * 62, rim(x) - 7); if (reefy(x, d) > 0.55 + r() * 0.3) put(x, d, 0.9 + r() ** 2 * 2.3); }
  for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 170, d = 121 + r() * 44, z = shoreZ(x) - d; if (hypot(x - WRECK.x, z - WRECK.z) > 21 && hypot(x - RUIN.x, (z - RUIN.z - 5) * 1.1) > 22) put(x, d, 0.9 + r() * 1.8, true); } return l;
})();
export const heads = (x, y, z) => { let m = 9; for (const h of HEADS) { const dx = x - h.x, dz = z - h.z; if (dx * dx + dz * dz > 40) continue; const c = cos(h.a), s = sin(h.a), q = hypot((dx * c - dz * s) / h.rx, (y - h.y) / h.ry, (dx * s + dz * c) / h.rz); m = min(m, (q - 1) * min(h.rx, h.ry, h.rz)); } return m; };
export function toShip(x, y, z) { x -= WRECK.x; y -= WRECK.y; z -= WRECK.z; let c = cos(WRECK.a), s = sin(WRECK.a); [x, z] = [x * c - z * s, x * s + z * c]; c = cos(WRECK.roll); s = sin(WRECK.roll); [y, z] = [y * c + z * s, -y * s + z * c]; c = cos(WRECK.trim); s = sin(WRECK.trim); [x, y] = [x * c + y * s, -x * s + y * c]; const k = WRECK.k; return [x / k, y / k, z / k]; } // into the ship's own measure
const BEAM = [[-2, 0.5], [-1.5, 1.35], [-1, 2], [0, 2.42], [1, 2.38], [2, 2.2], [3.2, 1.7]];
export function hull(x, y, z) { // the ship's planks: sides, deck and ends, minus the broken places
  if (hypot(x - WRECK.x, z - WRECK.z) > 22 || y > -17) return 9; const [a, b, c] = toShip(x, y, z); if (b > 3.6 || b < -2.4 || a < -11 || a > 10.5) return 5; let i = 0; while (i < BEAM.length - 2 && b > BEAM[i + 1][0]) i++; const w = mix(BEAM[i][1], BEAM[i + 1][1], clamp((b - BEAM[i][0]) / (BEAM[i + 1][0] - BEAM[i][0]))) * sqrt(max(0.004, 1 - clamp(abs((a + 0.6) / 9.3)) ** 4)), top2 = 2.4 + 0.06 * a * a * 0.4;
  let d = max(abs(abs(c) - w) - 0.1, b - top2); d = min(d, max(abs(b - 1.62) - 0.12, abs(c) - w)); for (const [p, q, r, R] of HULL.holes) d = max(d, R * 0.92 - hypot(a - p, b - q, (c - r) * 0.8)); return d * WRECK.k;
}
export const solid = (x, y, z) => min(inBand(x, z) ? rock(x, y, z) * 0.8 : y - ground(x, z), heads(x, y, z), hull(x, y, z), piles(x, z), stones(x, y, z));

// ---- waves. The same sums are written again in GLSL below; the test compares the wording of the numbers -----------
export const SWELL = [[0.21, 0.98, 0.31, 0.125], [-0.42, 0.91, 0.46, 0.075], [0.62, 0.78, 0.74, 0.045], [-0.15, 0.99, 1.23, 0.026], [0.85, 0.53, 1.9, 0.013]]; // direction x, z, waves per metre * 2pi, height
export const SURF = { k: 0.42, w: 0.92 };
export function wave(x, z, t) {
  const d = coast(x, z), a = smooth(2, 38, d); let y = 0; for (const [dx, dz, k, h] of SWELL) y += h * sin((dx * x + dz * z) * k - t * sqrt(9.8 * k)); y *= a;
  const p = SURF.k * d + SURF.w * t + 0.5 * sin(x * 0.05 + 1), c = 0.5 + 0.5 * sin(p), m = 0.62 + 0.38 * sin(x * 0.083 + t * 0.11 + floor((p + PI / 2) / TAU) * 2.4);
  y += 0.62 * m * c * c * c * c * smooth(-1, 6, d) * (1 - smooth(12, 40, d));
  return y + (0.02 + 0.13 * sin(SURF.w * t + 0.5 * sin(x * 0.05 + 1) + 0.9) * smooth(-4, -2.4, d)) * (1 - smooth(1, 9, d));
}
export const GLSL = `
float shoreZ(float x){ return 3.0*sin(x*0.045)+1.5*sin(x*0.11+1.0); }
float coast(vec2 q){ float d = shoreZ(q.x) - q.y; vec2 R = vec2(${ISLE.rx}.0, ${ISLE.rz}.0), a = (q - vec2(${ISLE.x}.0, ${ISLE.z}.0)) / R; float k = length(a), e = k * (k - 1.0) / max(length(a / R), 1e-4) + 1.5*sin(q.x*0.19+q.y*0.13) + 0.8*sin(q.y*0.31-q.x*0.11), h = max(0.0, 8.0 - abs(d - e)); return max(d, e) + h*h/32.0; }
float waveY(vec2 q, float t, out float brk){
  float d = coast(q), a = smoothstep(2.0,38.0,d), y = 0.0;
  ${SWELL.map(([a, b, k, h]) => `y += ${h.toFixed(4)}*sin((${a.toFixed(3)}*q.x+${b.toFixed(3)}*q.y)*${k.toFixed(3)} - t*${sqrt(9.8 * k).toFixed(5)});`).join(' ')}
  y *= a; float s = 0.5*sin(q.x*0.05+1.0), p = ${SURF.k}*d + ${SURF.w}*t + s, c = 0.5+0.5*sin(p);
  float m = 0.62+0.38*sin(q.x*0.083+t*0.11+floor((p+1.5707963)/6.2831853)*2.4), e = smoothstep(-1.0,6.0,d)*(1.0-smoothstep(12.0,40.0,d));
  float u = 0.62*m*c*c*c*c*e; y += u; brk = u;
  return y + (0.02+0.13*sin(${SURF.w}*t+s+0.9)*smoothstep(-4.0,-2.4,d))*(1.0-smoothstep(1.0,9.0,d)); }
float waveY(vec2 q, float t){ float b; return waveY(q,t,b); }`;

// ---- the swimmer --------------------------------------------------------------------------
export const EYE = 1.66;
export const spawn = () => ({ x: 3, z: 17, y: 0, vx: 0, vy: 0, vz: 0, yaw: 0.1, pitch: -0.04, mode: 'walk', under: false, stroke: 0, blocked: '' });
// me.y is the eye. want: { f, s, up, fast } each -1..1
export function step(me, want, dt, t, bump = null) {
  const g = footing(me.x, me.z, me.y - EYE), w = wave(me.x, me.z, t), deepEnough = w - g; me.blocked = '';
  if (me.mode === 'walk' && deepEnough > 1.36 && me.y < w + 0.45) { me.mode = 'swim'; me.vy = min(me.vy, 0); } else if (me.mode === 'swim' && deepEnough < 1.12 && me.y - g < 1.75) me.mode = 'walk';
  const sy = sin(me.yaw), cy = cos(me.yaw), l = max(1, hypot(want.f, want.s)), f = want.f / l, s = want.s / l;
  if (me.mode === 'walk') {
    const x0 = me.x, z0 = me.z, wet = clamp((w - max(g, me.y - EYE)) / 1.3), v = (want.fast ? 4.6 : 2.7) * (1 - 0.62 * wet), k = 1 - exp(-dt * 9); me.vx += ((-sy * f + cy * s) * v - me.vx) * k; me.vz += ((-cy * f - sy * s) * v - me.vz) * k;
    me.x += me.vx * dt; me.z += me.vz * dt; const beam = (x, z) => { const d = deck(x, z); return d > -9 && me.y - EYE < d - 0.45 && me.y > d - 0.28 && ground(x, z) < d - 0.45; }; if (beam(me.x, me.z) && !beam(x0, z0)) { if (!beam(x0, me.z)) me.x = x0; else if (!beam(me.x, z0)) me.z = z0; else { me.x = x0; me.z = z0; } } /* no walking with the head through the planks */ const feet = footing(me.x, me.z, me.y - EYE) + EYE; me.vy = me.y > feet + 0.02 ? me.vy - 9.8 * dt : 0; if (want.up > 0 && me.y <= feet + 0.03 && wet < 0.5) me.vy = 3.4;
    me.y += me.vy * dt; if (me.y < feet) me.y += min((feet - me.y) * min(1, dt * 14), dt * (1.2 + 1.2 * hypot(me.vx, me.vz)) + max(0, feet - me.y - 1.75)); /* stand up at a human speed */
  } else {
    const v = 3.1 * (want.fast ? 1.65 : 1), cp = cos(me.pitch), sp = sin(me.pitch), surface = w + 0.17, atTop = me.y > surface - 0.4;
    let ux = (-sy * cp * f + cy * s) * v, uz = (-cy * cp * f - sy * s) * v, uy = sp * f * v + want.up * v * 0.8;
    if (atTop && uy < 0 && want.up >= 0 && me.pitch > -0.42) uy = 0; // looking a little down at the surface keeps swimming flat
    const k = 1 - exp(-dt * 2.3); me.vx += (ux - me.vx) * k; me.vy += (uy - me.vy) * k; me.vz += (uz - me.vz) * k;
    me.x += me.vx * dt; me.y += me.vy * dt; me.z += me.vz * dt;
    const s2 = wave(me.x, me.z, t) + 0.17; if (me.y > s2) { me.y -= min(me.y - s2, max(0, 5 + min(0, me.vy)) * dt); me.vy = min(me.vy, 0); } else if (me.y > s2 - 0.45 && uy >= -0.05) me.y += (s2 - me.y) * min(1, dt * 5); // float: ride up and down with the waves
    me.stroke += dt * (0.35 + hypot(me.vx, me.vy, me.vz) * 0.42);
  }
  // the edges of the world push back softly
  const d = out(me.x, me.z); if (abs(me.x) > EDGE) { me.x -= Math.sign(me.x) * min((abs(me.x) - EDGE) * 3, 5.5) * dt; me.blocked ||= 'edge'; } if (d > FAR) { me.z += min((d - FAR) * 3, 5.5) * dt; me.blocked ||= 'edge'; } const far = d < 10 ? coast(me.x, me.z) - 40 - 80 * smooth(-60, 10, d) : 0; if (far > 0) { const ax = me.x - ISLE.x, az = me.z - ISLE.z, n = hypot(ax, az), p = min(far * 3, 5.5) * dt; me.x -= ax / n * p; me.z -= az / n * p; me.blocked ||= 'edge'; }
  // stone and sand
  let left = 6 * dt; if (me.mode === 'swim') for (let i = 0; i < 3 && left > 0; i++) { /* pushed out firmly, never thrown */ const R = 0.55, q = solid(me.x, me.y, me.z); if (q > R) break; const e = 0.12, nx = solid(me.x + e, me.y, me.z) - solid(me.x - e, me.y, me.z), ny = solid(me.x, me.y + e, me.z) - solid(me.x, me.y - e, me.z), nz = solid(me.x, me.y, me.z + e) - solid(me.x, me.y, me.z - e), n = hypot(nx, ny, nz) || 1, p = min(R - q, left); left -= p; me.x += nx / n * p; me.y += ny / n * p; me.z += nz / n * p; const into = (me.vx * nx + me.vy * ny + me.vz * nz) / n; if (into < 0) { me.vx -= into * nx / n; me.vy -= into * ny / n; me.vz -= into * nz / n; } }
  bump?.(me); if (me.mode === 'walk' && abs(me.x - PIER.x) < 3) for (const [a, b] of PILES) { const dx = me.x - a, dz = me.z - b, l = hypot(dx, dz); if (l < 0.3 && me.y > ground(a, b)) { const side = a < PIER.x ? 1 : -1; me.x = a + (l > 0.01 ? dx / l : side) * 0.3 + side * 0.012; me.z = b + (l > 0.01 ? dz / l : 0) * 0.3; } } /* round the posts of the pier */;
  me.under = me.y < wave(me.x, me.z, t) - 0.02;
  return me;
}
