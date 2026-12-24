// Pixel art look, after github.com/aimrdy/dotta-experiments (MIT): a surface does not get a mixed colour but one of seven hand-picked tones of a ramp.
// Dark tones lean to violet and blue, light ones to yellow. Which ramp, and where on it, comes from the colour the surface has by nature.
import * as THREE from '../../lib/three.module.min.js';
const R = s => s.split(' ').map(c => [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)));
export const RAMPS = {
  stone: R('120f1b 211d2c 373242 53505f 777580 a09fa4 cfcfca'), white: R('1e2229 3b424d 636d7a 8f9aa5 bcc5ca e2e7e6 ffffff'), dark: R('08090d 111318 1c1f27 2b3039 414853 626b76 9da7af'), sand: R('3d2c3a 6a4c50 98735f c0986f dfbf8c f3dcae fdf3d6'),
  bark: R('140d19 271a29 41303c 604853 82686b a88e85 cfb9a6'), wood: R('13070d 290e14 45181b 662823 8a3f2f b1613f d8925f'), clay: R('190c10 30181b 4f2927 733f35 996048 c18a66 e6bd93'), skin: R('2e1420 5a2a2c 8f4a3a c07450 e09e72 f6c99c ffecd0'),
  gold: R('2e1520 5e2c25 96522a cc8433 f0b84d ffe08a fff8d6'), yellow: R('2b1a08 5a3a0c 98660f d3981c f3c53e ffe486 fff8d6'), orange: R('3b1220 6f1f22 ab3a22 e0622a fa9342 ffc477 ffedc0'), red: R('2a070e 5a0f1b 971a26 e03338 ff6a56 ffa98e fff0e4'),
  kanzan: R('560f42 8c1c5c bf3478 e25795 fb84b2 ffb6d0 ffe3ec'), yoshino: R('4a2650 74406a ad6a94 dd9cba f4c2d3 fddde6 fff0f3'), purple: R('1b1038 35206a 5a3aa4 8560d6 b18cf2 d8bffd f6ecff'), indigo: R('090d24 121b45 1e2f6e 2f4c9c 4f75c4 8aace4 dbeafc'), blue: R('0a1240 14237a 1f42bb 3070ec 5ea2fb a2cefd e6f4ff'),
  teal: R('08222f 0d4150 146a6c 249a88 5acba5 a2e8c0 e4fbe4'), celadon: R('0f2429 1c413f 31665c 528c79 82b398 b5d7bb eef8e2'), moss: R('0e1d1c 183226 284d30 40703a 659745 98bf58 d3e58f'), leaf: R('0b2a22 125034 1f7a3c 45a546 86cc52 c6e873 f3fbb8'),
  sea: R('071430 0c2a55 124a80 1a76a8 2aa6c4 66d2d6 d2f7ee'), sky: R('142350 1d3f86 2a66b8 4390d6 73b9e8 a8daf2 dcf3f8'), cloud: R('56648f 7a8ab0 a3b0cc c6d0e0 e3e7ec f6f3ee ffffff'), dusk: R('2a1d4e 4c2a68 85407a c25a74 ee8463 fdb768 ffe9a6'), glow: R('4a2450 7a3560 b65068 e27a68 f7a878 fdd09c fff2d2'),
};
const KEYS = Object.keys(RAMPS); export const ID = Object.fromEntries(KEYS.map((k, i) => [k, i])), NOT = new Set(['sky', 'cloud', 'dusk', 'glow', 'sea']); // these are asked for by name only
const lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
export function lab(r, g, b) { r = lin(r); g = lin(g); b = lin(b); const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, (1.978 * l - 2.4286 * m + 0.4506 * s) * 1.5, (0.026 * l + 0.7828 * m - 0.8088 * s) * 1.5]; }
function near(P, keys, c) { let best = [9, 0, 0]; const own = Math.hypot(c[1], c[2]); for (const j of keys) { const extra = 0.6 * Math.max(0, Math.hypot(P[j][3][1], P[j][3][2]) - own * 1.25 - 0.02) ** 2; for (let i = 0; i < 6; i++) { const a = P[j][i], b = P[j][i + 1], d = [0, 1, 2].map(k => b[k] - a[k]), t = Math.min(1, Math.max(0, d.reduce((s, v, k) => s + v * (c[k] - a[k]), 0) / d.reduce((s, v) => s + v * v, 0))), e = d.reduce((s, v, k) => s + (a[k] + v * t - c[k]) ** 2, extra); if (e < best[0]) best = [e, j, i + t]; } } return best; }
export function tables() {
  const P = KEYS.map(k => RAMPS[k].map(c => lab(...c))), all = KEYS.map((_, j) => j), some = all.filter(j => !NOT.has(KEYS[j])), lut = new Uint8Array(1024 * 32 * 4), ramp = new Uint8Array(8 * 32 * 4);
  for (let b = 0; b < 32; b++) for (let g = 0; g < 32; g++) for (let r = 0; r < 32; r++) { const c = lab(r / 31 * 255, g / 31 * 255, b / 31 * 255), x = near(P, some, c), y = near(P, all, c); lut.set([x[1], x[2] * 40, y[1], y[2] * 40], (g * 1024 + r + b * 32) * 4); }
  KEYS.forEach((k, j) => { for (let i = 0; i < 8; i++) ramp.set([...(i < 7 ? RAMPS[k][i] : RAMPS[k][0].map(v => v * 0.6)), 255], (j * 8 + i) * 4); }); const mk = (d, w, h) => { const t = new THREE.DataTexture(d, w, h); t.needsUpdate = true; return t; };
  return { uLut: { value: mk(lut, 1024, 32) }, uRamp: { value: mk(ramp, 8, 32) } };
}
export const quantize = (r, g, b, up = 0) => { const P = quantize.P ||= KEYS.map(k => RAMPS[k].map(c => lab(...c))), x = near(P, quantize.some ||= KEYS.map((_, j) => j).filter(j => !NOT.has(KEYS[j])), lab(r, g, b)); return RAMPS[KEYS[x[1]]][Math.min(6, Math.max(0, Math.round(x[2] + up)))]; };

// what every shader may use in this look
export const PIXEL_HEAD = `
#define PIXEL
uniform sampler2D uLut, uRamp;
float bay(){ ivec2 p = ivec2(gl_FragCoord.xy) & 3; int a = p.x ^ p.y; return (float(((a & 1) << 3) | ((p.y & 1) << 2) | (a & 2) | ((p.y & 2) >> 1)) + 0.5) / 16.0; } // even 4 x 4 pattern, 0..1
vec3 tone(float id, float t){ vec3 c = texelFetch(uRamp, ivec2(clamp(int(floor(t)), 0, 7), int(id)), 0).rgb; return pow(c, vec3(2.2)); }
vec3 soft(float id, float t){ t = clamp(floor(t * 2.0) / 2.0, 0.0, 6.0); vec3 a = texelFetch(uRamp, ivec2(int(t), int(id)), 0).rgb, b = texelFetch(uRamp, ivec2(min(int(t) + 1, 6), int(id)), 0).rgb; return pow(mix(a, b, fract(t)), vec3(2.2)); } // twice as many tones, for wide calm areas
vec4 seat(vec3 c){ ivec3 i = ivec3(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)) * 31.0 + 0.5); vec4 e = texelFetch(uLut, ivec2(i.r + i.b * 32, i.g), 0) * 255.0; return vec4(floor(e.x + 0.5), e.y / 40.0, floor(e.z + 0.5), e.w / 40.0); }
vec3 tidy(vec3 c, float d){ vec4 s = seat(c); return tone(s.z, clamp(s.w + 0.5 + (bay() - 0.5) * d, 0.0, 6.0)); }
vec3 sink(vec3 c, float f){ return c * mix(vec3(1.0), vec3(0.26, 0.66, 1.0), min(f * 1.15, 1.0)); }
float steps(float f, float n){ return clamp(floor(f * n + bay()) / n, 0.0, 1.0); }
vec3 filmy(vec3 x){ x = max(x * 0.88, 0.0); return pow(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0), vec3(1.12)); }
`;
// the surface: tone out of light, colour out of the ramp
export const PIXEL_OUT = o => `
  { vec3 raw = diffuseColor.rgb; raw = max(mix(vec3(dot(raw, vec3(0.3, 0.6, 0.1))), raw, ${o.sat || '1.35'}), 0.0); vec4 st = seat(raw); vec3 nw = normalize((vec4(normal, 0.0) * viewMatrix).xyz), pv = normalize(cameraPosition - vW); float dd = max(uSea - vW.y, 0.0), wetK = step(0.05, dd);
    float day = dot(reflectedLight.directDiffuse, vec3(0.3333)) * 3.14159 / max(dot(uSunI, vec3(0.3333)), 0.01), gl = dot(reflectedLight.directSpecular, vec3(0.3333)) / max(dot(uSunI, vec3(0.3333)), 0.01);
    day *= 1.0 - 0.3 * uRain; float t = min(day, 1.35) * 0.56 + 0.24 + nw.y * 0.07 + max(dot(nw, pv), 0.0) * 0.07 + ${o.lift || '0.0'}; t += smoothstep(0.12, 0.5, gl) * 0.3 + dot(totalEmissiveRadiance, vec3(0.4)); t += wetK * 0.07 - min(dd * 0.003, 0.09);
    float at = clamp(st.y + 0.5 + (t - ${o.mid || '0.44'}) * ${o.range || '5.6'}, 0.0, 6.0); vec3 c = tone(st.x, at); c *= mix(vec3(1.0), at >= 3.0 ? vec3(1.08, 0.76, 0.66) : vec3(0.66, 0.52, 0.86), uSkyMix * (1.0 - 0.6 * wetK)); c *= mix(vec3(1.0), vec3(0.52, 0.82, 1.0), smoothstep(5.0, 24.0, dd)); c *= mix(vec3(1.0), vec3(0.8, 0.86, 0.94), uRain * (1.0 - wetK));
    if (uNight > 0.0) c = mix(c, mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 0.42) * mix(vec3(0.17, 0.245, 0.47), vec3(0.09, 0.15, 0.26), wetK), uNight * (1.0 - min(dot(totalEmissiveRadiance, vec3(0.4)), 1.0))); ${o.lum ? `c = max(c, tone(st.x, clamp(st.y + 0.8, 0.0, 6.0)) * (${o.lum}) * uNight);` : ''}
    if (uFire.w + uBar.w + uTorch.w > 0.0) { vec2 l = lamps(vW, nw); float w = l.x + l.y, q = floor(w * 7.0 + bay()) / 7.0; if (q > 0.0) c = max(c, tone(st.x, clamp(st.y + 0.1 + q * 1.5, 0.0, 6.0)) * mix(vec3(1.0, 0.98, 0.92), vec3(1.15, 0.8, 0.5), l.x / w) * min(q * 1.35, 1.0)); } // fire, bar and torch bring the true colour back
    outgoingLight = c; }`;
// the finished picture: outlines out of depth and shape, light shafts in steps, then nothing is blended any more
export const PIXEL_END = `
  float inv(vec2 o){ return 1.0 / linZ(texture2D(tDepth, o).r); }
  vec3 face(float a){ a -= 1.0; vec2 n = vec2(floor(a / 32.0), mod(a, 32.0)) / 31.0 * 2.0 - 1.0; return vec3(n, sqrt(max(0.0, 1.0 - dot(n, n)))); }
  void main(){ vec2 uv = vUv, px = 1.0 / uRes; float asp = uRes.x / uRes.y; vec2 v = uv * 2.0 - 1.0;
    float glass = 0.0, gleam = 0.0; if (uMask > 0.0) { vec2 w = v; float corner = v.x * v.x * v.y * v.y; uv = 0.5 + 0.5 * v * (1.0 + vec2(0.036, 0.046) * corner * uMask); vec2 b = max(vec2(asp, 1.0), 1.0); vec2 r = abs(w) * b - (b - vec2(0.05, 0.05) * uMask - 0.3 * uMask - (1.0 - uMask) * -0.6); float box = length(max(r, 0.0)) - 0.3 * uMask - (1.0 - uMask) * 0.0; float p2 = 2.0 / uRes.y; glass = step(0.0, box) * step(0.02, uMask); gleam = step(-p2 * 2.0, box) * (1.0 - glass) * smoothstep(-0.4, 1.0, v.y + 0.35 * -v.x); }
    if (uDrops > 0.0) { vec2 q = vec2(uv.x * asp, uv.y) * 0.75; vec3 n = texture2D(uRipple, q * vec2(1.0, 0.55) + vec2(0.0, uTime * 0.09)).xyz * 2.0 - 1.0; float w = step(1.12 - uDrops * 0.6, texture2D(uNoise, q * 0.8 + vec2(0.0, uTime * 0.12)).r + 0.25); uv += n.xy * (0.006 + 0.06 * w) * uDrops; }
    uv = (floor(uv * uRes) + 0.5) / uRes; vec4 s = texture2D(t, uv); vec3 col = s.rgb; float w0 = inv(uv), z = 1.0 / w0;
    if (abs(s.a - 1.0) > 0.25) { // not the surface of the sea
      float behind = 0.0, front = 0.0, crease = 0.0; vec3 n = face(s.a); bool solid = s.a > 1.25;
      for (int i = 0; i < 4; i++) { vec2 o = (i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0)) * px; float wq = inv(uv + o), wo = inv(uv - o), bend = (wq + wo - 2.0 * w0) * z; vec4 q = texture2D(t, uv + o); if (abs(q.a - 1.0) < 0.25) continue;
        if (wq > w0 && (solid ? bend > 0.05 : wq * z > 1.06)) behind = max(behind, smoothstep(uFar, uFar * 0.35, 1.0 / wq)); else if (solid && q.a > 1.25 && abs(bend) < 0.03) { vec3 m = face(q.a); crease = max(crease, step(dot(n, m), 0.8) * step(0.06, dot(n - m, uLv))); } if (i == 2 && solid && bend < -0.05 && wq < w0) front = 1.0; }
      float k = smoothstep(uFar * 0.7, uFar * 0.2, z); col *= 1.0 - behind * (1.0 - vec3(0.13, 0.12, 0.2)); col *= 1.0 + 0.42 * max(crease, front) * k * (1.0 - behind); }
    if (uUnder > 0.0) { vec3 r = vec3(0.0); for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) r += texture2D(tR, uv + (vec2(float(i), float(j)) - 1.5) * uRpx).rgb; float l = dot(r, vec3(0.0208)); l = floor(l * 22.0 + bay() * 0.9) / 22.0; col = col * (1.0 + l * 1.2) + vec3(0.16, 0.52, 0.56) * l * uUnder; }
    col += texture2D(tB, uv).rgb * 0.05; if (uRest > 0.0) col *= 1.0 - uRest * step(0.36, abs(vUv.y - 0.5) + bay() * 0.05) * 0.9; float vg = dot(v, v); col *= 1.0 - 0.16 * floor(smoothstep(0.9, 2.0, vg) * 4.0 + bay()) / 4.0 * 1.4;
    col = mix(col, vec3(0.0035, 0.004, 0.006), glass); col += vec3(0.1, 0.17, 0.2) * gleam * step(0.5, uMask); gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0); }`;
