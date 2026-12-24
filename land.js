// Sand, reef floor, the wall with its cave, and the coral heads.
import * as THREE from './lib/three.module.min.js';
import { wet, tex, U } from './view.js';
import { top, deep, rock, shoreZ, ROCKS, HEADS, reefy, noise3, noise, fbm, smooth, clamp, hypot, abs, min, max, sin, cos, sqrt } from './sea.js';

// turns "below zero is solid" into triangles. at(i,j,k) gives the place of a grid corner
export function carve(nx, ny, nz, at, f) {
  const v = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], sx = 1, sy = nx, sz = nx * ny, q = [0, 0, 0];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { at(i, j, k, q); v[i + j * sy + k * sz] = f(q[0], q[1], q[2]); }
  const off = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const c = i + j * sy + k * sz; let m = 0; for (let n = 0; n < 8; n++) if (v[c + off[n]] < 0) m |= 1 << n; if (m === 0 || m === 255) continue; let a = 0, b = 0, d = 0, n = 0; for (const [p, r] of E) { if ((m >> p & 1) === (m >> r & 1)) continue; const g = v[c + off[p]], h = v[c + off[r]], t = g / (g - h); a += (p & 1) + ((r & 1) - (p & 1)) * t; b += (p >> 1 & 1) + ((r >> 1 & 1) - (p >> 1 & 1)) * t; d += (p >> 2) + ((r >> 2) - (p >> 2)) * t; n++; } at(i + a / n, j + b / n, k + d / n, q); id[c] = P.length / 3; P.push(q[0], q[1], q[2]); }
  const face = (c, a, b, flip) => { const p = id[c], r = id[c - a], s = id[c - a - b], t = id[c - b]; if (p < 0 || r < 0 || s < 0 || t < 0) return; flip ? I.push(p, s, r, p, t, s) : I.push(p, r, s, p, s, t); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const c = i + j * sy + k * sz, s = v[c] < 0; if (s !== v[c + sx] < 0) face(c, sy, sz, !s); if (s !== v[c + sy] < 0) face(c, sz, sx, !s); if (s !== v[c + sz] < 0) face(c, sx, sy, !s); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
}
export const flipIfInside = g => { g.computeVertexNormals(); return g; };

export const TRI = `
vec3 triW(vec3 n){ vec3 b = pow(abs(n), vec3(5.0)); return b / (b.x + b.y + b.z); }
vec3 triC(sampler2D t, vec3 p, vec3 b, float s){ return texture2D(t, p.zy * s).rgb * b.x + texture2D(t, p.xz * s).rgb * b.y + texture2D(t, p.xy * s).rgb * b.z; }
vec3 triN(sampler2D t, vec3 p, vec3 n, vec3 b, float s, float k){ vec3 x = texture2D(t, p.zy * s).xyz * 2.0 - 1.0, y = texture2D(t, p.xz * s).xyz * 2.0 - 1.0, z = texture2D(t, p.xy * s).xyz * 2.0 - 1.0; x.xy *= k; y.xy *= k; z.xy *= k; return normalize(vec3(abs(x.z) * n.x, x.y + n.y, x.x + n.z) * b.x + vec3(y.x + n.x, abs(y.z) * n.y, y.y + n.z) * b.y + vec3(z.x + n.x, z.y + n.y, abs(z.z) * n.z) * b.z); }
vec3 crust(vec3 p, vec3 n, vec3 base){ // living colours that cover bare rock
  float a = texture2D(uNoise, p.xz * 0.11 + p.y * 0.07).r, b = texture2D(uNoise, p.zy * 0.13 + p.x * 0.05).r, c = texture2D(uNoise, p.xy * 0.31 + p.z * 0.21).r, l = dot(base, vec3(0.33)) * 2.3; vec3 o = base * vec3(1.02, 0.94, 0.82);
  o = mix(o, l * vec3(0.62, 0.2, 0.36), smoothstep(0.5, 0.62, a * 0.6 + c * 0.45) * 0.85); o = mix(o, l * vec3(0.78, 0.34, 0.07), smoothstep(0.6, 0.67, b * 0.65 + c * 0.42) * 0.85); o = mix(o, l * vec3(0.22, 0.42, 0.14), smoothstep(0.52, 0.66, (1.0 - a) * 0.6 + c * 0.4) * 0.7 * smoothstep(-0.1, 0.6, n.y)); o = mix(o, l * vec3(0.36, 0.2, 0.62), smoothstep(0.6, 0.68, (1.0 - b) * 0.62 + (1.0 - c) * 0.4) * 0.75); return o; }
`;
export async function createLand(scene, { lite }) {
  const [sandD, sandN, rippleN, reefD, reefN, crustD] = await Promise.all([tex('sand_d.webp', true), tex('sand_n.webp'), tex('ripple_n.webp'), tex('reef_d.webp', true), tex('reef_n.webp'), tex('crust_d.webp', true)]);
  const T = { tSand: { value: sandD }, tSandN: { value: sandN }, tRip: { value: rippleN }, tReef: { value: reefD }, tReefN: { value: reefN }, tCrust: { value: crustD } }, SAM = 'uniform sampler2D tSand, tSandN, tRip, tReef, tReefN, tCrust;';
  const ground = wet(new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: 1 }), { key: 'ground', uniforms: T, vars: 'varying vec3 vNw; varying float vR;', vhead: 'attribute float reef;', after: 'vNw = objectNormal; vR = reef;', head: SAM + TRI + 'float gRub, gWet; vec3 gB;',
    color: `vec3 nw = normalize(vNw); gB = triW(nw); float n1 = texture2D(uNoise, vW.xz * 0.035).r, n2 = texture2D(uNoise, vW.xz * 0.21).r; vec3 sa = mix(texture2D(tSand, vW.xz * 0.31).rgb, texture2D(tSand, vW.zx * 0.083 + 0.3).rgb, 0.4); sa = mix(vec3(dot(sa, vec3(0.33))), sa, 0.55) * vec3(2.85, 2.56, 2.08) * (0.86 + 0.24 * n1);
      gRub = smoothstep(0.42, 0.62, vR * 0.75 + (n2 - 0.5) * 0.7 + (n1 - 0.5) * 0.35); float fine = dot(texture2D(tSand, vW.xz * 1.35).rgb, vec3(0.33)); sa *= 0.62 + 1.25 * fine; vec3 cr = triC(tCrust, vW, gB, 1.45); vec3 ru = crust(vW, nw, triC(tCrust, vW, gB, 0.34) * (0.75 + 2.5 * dot(cr, vec3(0.33))) + 0.03); diffuseColor.rgb = mix(sa, ru, gRub);
      float hi = 0.17 + 0.07 * n1 + 0.03 * n2; gWet = smoothstep(hi + 0.05, hi - 0.03, vW.y) * step(-20.0, vW.z); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.56, 0.53, 0.5), gWet * (1.0 - 0.45 * smoothstep(0.0, -1.2, vW.y)));`,
    rough: 'roughnessFactor = mix(0.96, 0.3 + 0.3 * smoothstep(0.02, 0.24, vW.y), gWet * step(uSea - 0.3, vW.y));',
    normal: `{ float under = smoothstep(-0.3, -1.6, vW.y); vec3 a = triN(tSandN, vW, nw, gB, 0.42, 0.75 * (1.0 - 0.75 * gWet)); vec2 rp = texture2D(tRip, vW.zx * 0.16 + n1 * 0.12).xy * 2.0 - 1.0; a = normalize(a + vec3(rp.y, 0.0, rp.x) * under * 0.75); vec3 b = triN(tReefN, vW, triN(tReefN, vW, nw, gB, 0.5, 1.0), gB, 1.7, 0.8); normal = normalize((viewMatrix * vec4(normalize(mix(a, b, gRub)), 0.0)).xyz); }` });
  const stone = o => wet(new THREE.MeshStandardMaterial({ roughness: 0.95 }), { key: 'stone' + (o || ''), uniforms: T, vars: 'varying vec3 vNw;', after: o ? 'vNw = mat3(instanceMatrix) * (objectNormal / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));' : 'vNw = objectNormal;', head: SAM + TRI + 'vec3 gB; float gDust;',
    color: `vec3 nw = normalize(vNw); gB = triW(nw); vec3 ba = mix(triC(tReef, vW, gB, 0.23), triC(tCrust, vW, gB, 0.41), 0.45) * 1.55; ba *= 0.55 + 1.75 * dot(triC(tReef, vW, gB, 1.25), vec3(0.33)); ba = crust(vW, nw, ba); gDust = smoothstep(0.72, 0.95, nw.y + (texture2D(uNoise, vW.xz * 0.16).r - 0.5) * 0.5) * 0.6; diffuseColor.rgb = mix(ba, texture2D(tSand, vW.xz * 0.31).rgb * vec3(2.2, 2.0, 1.75), gDust);`,
    normal: `normal = normalize((viewMatrix * vec4(triN(tReefN, vW, triN(tReefN, vW, nw, gB, 0.3, 1.2), gB, 1.25, 0.9), 0.0)).xyz);` });

  { // the sheet: rows run along the shore, so its hole fits the wall exactly
    const X = [], D = []; for (let x = -190; x < -100; x += 6) X.push(x); for (let x = -100; x <= 100; x += lite ? 1.5 : 1) X.push(x); for (let x = 106; x <= 190; x += 6) X.push(x); for (let i = 0; i < X.length; i++) if (abs(abs(X[i]) - ROCKS.x1) < 0.76) X[i] = Math.sign(X[i]) * ROCKS.x1;
    for (let d = -90; d < -30; d += 4) D.push(d); for (let d = -30; d < 26; d += lite ? 0.8 : 0.5) D.push(d); for (let d = 26; d < ROCKS.d0 - 0.4; d += lite ? 1.4 : 0.9) D.push(d); D.push(ROCKS.d0); const cut0 = D.length - 1; for (let d = ROCKS.d0 + 1.2; d < ROCKS.d1 - 0.5; d += 1.2) D.push(d); D.push(ROCKS.d1); const cut1 = D.length - 1; for (let d = ROCKS.d1 + 1.3; d < 190; d += 1.3) D.push(d); D.push(230, 300, 420);
    const n = X.length, m = D.length, p = new Float32Array(n * m * 3), rf = new Float32Array(n * m), I = []; const h = (x, d) => { if (d < 86) return top(x, d); return Math.max(-60, d >= ROCKS.d1 || abs(x) < ROCKS.x1 ? deep(x, d) : top(x, d) + (deep(x, d) - top(x, d)) * smooth(94, 101, d)); };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = X[i], d = D[j]; p[k * 3] = x; p[k * 3 + 1] = h(x, d); p[k * 3 + 2] = shoreZ(x) - d; rf[k] = d > 110 ? 0.25 : reefy(x, d); if (i < n - 1 && j < m - 1 && !(j >= cut0 && j < cut1 && X[i] >= ROCKS.x0 && X[i + 1] <= ROCKS.x1)) I.push(k, k + 1, k + n, k + 1, k + n + 1, k + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('reef', new THREE.BufferAttribute(rf, 1)); g.setIndex(I); g.computeVertexNormals(); const o = new THREE.Mesh(g, ground); o.receiveShadow = true; scene.add(o);
  }
  const s = lite ? 0.8 : 0.5, nx = Math.round((ROCKS.x1 - ROCKS.x0) / s) + 1, ny = Math.round(31 / s), nd = Math.round((ROCKS.d1 - ROCKS.d0) / s) + 1, sd = (ROCKS.d1 - ROCKS.d0) / (nd - 2), sx = (ROCKS.x1 - ROCKS.x0) / (nx - 2);
  const wallG = carve(nx, ny, nd, (i, j, k, q) => { const x = ROCKS.x0 + (i - 0.5) * sx; q[0] = x; q[1] = -33.5 + j * s; q[2] = shoreZ(x) - (ROCKS.d0 + (k - 0.5) * sd); }, rock); // z runs the other way here, which turns the triangles over
  { const a = wallG.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } } wallG.computeVertexNormals(); const wall = new THREE.Mesh(wallG, stone()); wall.receiveShadow = wall.castShadow = true; scene.add(wall);

  const heads = Array.from({ length: 4 }, (_, v) => { const n = lite ? 24 : 46, g = carve(n, n, n, (i, j, k, q) => { q[0] = (i / (n - 1) - 0.5) * 2.7; q[1] = (j / (n - 1) - 0.5) * 2.7; q[2] = (k / (n - 1) - 0.5) * 2.7; }, (x, y, z) => hypot(x, y > 0 ? y : y * 0.8, z) - 0.93 - 0.2 * noise3(x * 1.7 + v * 9, y * 1.7, z * 1.7) - 0.13 * noise3(x * 4.1, y * 4.1 + v * 7, z * 4.1) + 0.1 * sin(y * 7 + v)); g.computeVertexNormals(); return g; });
  const hm = stone('i'), headMesh = heads.map((g, v) => { const l = HEADS.filter(h => h.v === v), o = new THREE.InstancedMesh(g, hm, l.length), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); l.forEach((h, i) => { h.m = new THREE.Matrix4().compose(new THREE.Vector3(h.x, h.y, h.z), q.setFromAxisAngle(up, h.a), new THREE.Vector3(h.rx, h.ry, h.rz)); o.setMatrixAt(i, h.m); }); o.castShadow = o.receiveShadow = true; scene.add(o); return o; });
  return { wallG, heads, textures: T, stone };
}
