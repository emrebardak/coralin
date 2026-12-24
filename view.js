// The picture: sky, sun, sea surface, light under water and the final image. Every material goes through wet(), so air and water always agree.
import * as THREE from './lib/three.module.min.js';
import { ID, PIXEL_HEAD, PIXEL_OUT, PIXEL_END, tables } from './pixel.js';
import { GLSL, wave, clamp, mix, smooth, PI } from './sea.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), C = (r, g, b) => new THREE.Vector3(r, g, b);
export const HOURS = {
  noon: { az: 0.95, el: 0.83, sunU: 0.5952, sun: C(1, 0.93, 0.82), power: 3.6, sky: 1.18, amb: 0.62, shallow: C(0.014, 0.33, 0.47), deep: C(0.002, 0.066, 0.2), lagoon: C(0.02, 0.4, 0.47), blue: C(0.006, 0.12, 0.27), rays: 1, exposure: 0.95 },
  sunset: { az: -0.2, el: 0.1075, sunU: 0.6001, sun: C(1, 0.5, 0.2), power: 3.1, sky: 0.95, amb: 0.5, shallow: C(0.07, 0.36, 0.45), deep: C(0.01, 0.07, 0.2), lagoon: C(0.05, 0.25, 0.32), blue: C(0.02, 0.075, 0.16), rays: 0.55, exposure: 1.02 },
};
export const U = { // shared by every shader
  uTime: { value: 0 }, uDiver: { value: V3(0, 99, 0) }, uSea: { value: 0 }, uSunDir: { value: V3(0, 1, 0) }, uSunW: { value: V3(0, 1, 0) }, uSun: { value: C(1, 1, 1) }, uShallow: { value: C(0, 0, 0) }, uDeep: { value: C(0, 0, 0) }, uLagoon: { value: C(0, 0, 0) }, uBlue: { value: C(0, 0, 0) }, uSigma: { value: C(0.092, 0.05, 0.045) },
  uCaustic: { value: null }, uNoise: { value: null }, uFoam: { value: null }, uRipple: { value: null }, uSkyA: { value: null }, uSkyB: { value: null }, uSkyMix: { value: 0 }, uSkyK: { value: 1 }, uTurnA: { value: 0 }, uTurnB: { value: 0 },
};
export let PIX = false; // drawn as pixel art
export let HEAD = `
uniform float uTime, uSea, uSkyMix, uSkyK, uTurnA, uTurnB; uniform vec3 uSunDir, uSunW, uSun, uShallow, uDeep, uLagoon, uBlue, uSigma; uniform sampler2D uCaustic, uNoise, uFoam, uRipple, uSkyA, uSkyB;
vec3 dusk(vec3 d){ vec2 s = normalize(uSunDir.xz + 1e-5), v = normalize(d.xz + 1e-5); float h = clamp(d.y, 0.0, 1.0), near = 0.5 + 0.5 * dot(s, v); vec3 low = mix(vec3(1.15, 0.55, 0.62), vec3(1.42, 0.5, 0.26), near), mid = mix(vec3(0.72, 0.5, 0.88), vec3(1.22, 0.56, 0.5), near); return mix(mix(low, mid, smoothstep(0.02, 0.24, h)), vec3(0.42, 0.5, 0.98), smoothstep(0.16, 0.75, h)); } // paints the evening sky: orange near the sun, rose across from it, blue overhead
vec3 skyRaw(vec3 d, float lod){ float az = atan(d.x, -d.z) / 6.2831853, row = clamp(acos(clamp(d.y,-1.0,1.0)) / 3.14159265 * 2048.0 / 1088.0, 0.001, 0.955); return mix(textureLod(uSkyA, vec2(az + uTurnA, 1.0 - row), lod).rgb, textureLod(uSkyB, vec2(az + uTurnB, 1.0 - row), lod).rgb * dusk(d), uSkyMix) * uSkyK; }
#ifdef PIXEL
vec3 skyTex(vec3 d, float lod){ return filmy(skyRaw(d, lod)); }
vec3 skyCol(vec3 d, float lod){ vec3 e = normalize(vec3(d.x, max(d.y, 0.004), d.z)), a = skyRaw(e, 1.0); float b = bay() - 0.5, s = max(dot(d, uSunDir), 0.0), hi = max(a.r, max(a.g, a.b)), sat = 1.0 - pow(min(a.r, min(a.g, a.b)) / max(hi, 1e-3), 0.4545); vec3 c;
  if (bay() > uSkyMix) { float L = dot(filmy(a), vec3(0.3, 0.6, 0.1)), sun = pow(s, 6.0) * 1.5, blue = 5.4 - 5.0 * pow(e.y, 0.62) + sun; c = sat < 0.36 + b * 0.03 && L > 0.16 ? tone(${ID.cloud}.0, clamp(L * 8.2 + b * 0.35, 0.0, 6.0)) : soft(${ID.sky}.0, blue + 0.25 + clamp(0.5 - sat, 0.0, 0.2) * 5.0 + b * 0.42); }
  else { float n = max(dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz + 1e-5)), -1.0) * 0.5 + 0.5, L = dot(textureLod(uSkyB, vec2(atan(e.x, -e.z) / 6.2831853 + uTurnB, 1.0 - clamp(acos(e.y) / 3.14159265 * 1.882353, 0.001, 0.955)), 0.0).rgb, vec3(0.333)), m = dot(textureLod(uSkyB, vec2(atan(e.x, -e.z) / 6.2831853 + uTurnB, 1.0 - clamp(acos(e.y) / 3.14159265 * 1.882353, 0.001, 0.955)), 5.0).rgb, vec3(0.333)); float t = 5.6 - 6.2 * pow(e.y, 0.55) - (1.0 - n) * 1.5 + pow(s, 14.0) * 1.6 + clamp((L / max(m, 0.02) - 1.0) * 7.0, -1.6, 1.6); c = soft(n + b * 0.2 > 0.42 ? ${ID.dusk}.0 : ${ID.glow}.0, t + 0.25 + b * 0.45); }
  return s > 0.9992 ? vec3(1.0, 0.98, 0.86) : s > 0.9984 ? vec3(1.0, 0.82, 0.45) : c; }
#else
vec3 skyTex(vec3 d, float lod){ return skyRaw(d, lod); }
vec3 skyCol(vec3 d, float lod){ vec3 c = skyTex(normalize(vec3(d.x, max(d.y, 0.004), d.z)), lod); c = mix(vec3(dot(c, vec3(0.3,0.6,0.1))), c, 1.22); float s = max(dot(d, uSunDir), 0.0); return c + uSun * (pow(s, 48.0) * 0.1 + pow(s, 420.0) * 0.5); }
#endif
float caus(vec2 p, float lod){ vec2 a = p * 0.15 + vec2(0.021, 0.014) * uTime, b = mat2(0.8, 0.6, -0.6, 0.8) * p * 0.118 - vec2(0.017, 0.022) * uTime; float n = textureLod(uNoise, p * 0.021 + uTime * 0.004, 0.0).r * 0.06; float x = textureLod(uCaustic, a + n, lod).r, y = textureLod(uCaustic, b - n, lod).r; return min(x, y) * 3.1 + x * y * 2.4; }
vec3 sunThrough(vec3 p){ float d = uSea - p.y; if (d < -0.12) return vec3(1.0); float dd = max(d, 0.0); vec2 q = p.xz + uSunW.xz / max(uSunW.y, 0.3) * dd; float c = caus(q, clamp(dd * 0.1, 0.0, 3.2)), k = smoothstep(-0.12, 0.5, d) * exp(-dd * 0.03); return mix(vec3(1.0), vec3(0.62 + 1.25 * c), k) * exp(-dd * vec3(0.042, 0.02, 0.018)); }
vec3 ambThrough(float d){ return d < 0.0 ? vec3(1.0) : mix(vec3(1.0), vec3(1.5, 1.72, 1.74), min(1.0, d)) * exp(-d * vec3(0.03, 0.016, 0.013)); }
#ifdef PIXEL
vec3 openWater(vec3 dir, float depth){ float up = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0), s = max(dot(dir, uSunW), 0.0), az = atan(dir.x, -dir.z) / 6.2831853, n = textureLod(uNoise, vec2(az * 3.0 + uTime * 0.003, dir.y * 0.9 - uTime * 0.004), 0.0).r + textureLod(uNoise, vec2(az * 7.0 - uTime * 0.004, dir.y * 2.3), 0.0).r - 1.0; float t = 0.5 + 4.7 * smoothstep(0.12, 1.0, up) - depth * 0.062 + 0.6 * exp(-depth * 0.16) + 1.7 * s * s * s + n * 1.3; return soft(${ID.sea}.0, t + (bay() - 0.5) * 0.46) * mix(vec3(1.0), vec3(1.0, 0.72, 0.86), uSkyMix); }
#else
vec3 openWater(vec3 dir, float depth){ float u = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0); vec3 c = mix(uDeep, uShallow, smoothstep(0.12, 0.98, u) * (0.35 + 0.65 * exp(-depth * 0.045)) + 0.16 * exp(-depth * 0.1)); float s = max(dot(dir, uSunW), 0.0); c += uSun * vec3(0.12, 0.3, 0.31) * (0.09 * s * s + 0.24 * pow(s, 9.0)) * exp(-depth * 0.045); return c * exp(-depth * vec3(0.03, 0.024, 0.016)); }
#endif
vec3 murk(vec3 col, vec3 p, vec3 eye){
  vec3 v = p - eye; float L = length(v), a = eye.y - uSea, b = p.y - uSea; vec3 dir = v / max(L, 1e-4);
#ifdef PIXEL
  if (a >= 0.0 && b >= 0.0) return mix(col, tidy(skyTex(normalize(vec3(dir.x, 0.05, dir.z)), 5.0), 0.8), steps(0.8 * (1.0 - exp(-max(L - 60.0, 0.0) * 0.0014)), 6.0));
  float lo = min(a, b), hi = max(a, b), W = hi <= 0.0 ? L : L * lo / (lo - hi); if (a < 0.0) { float f = steps(1.0 - exp(-max(W - 3.5, 0.0) * 0.062), 8.0); return mix(sink(col, f), openWater(dir, -a), f); }
  float sh = 1.0 - exp(-W * 0.085); col *= mix(vec3(1.0), vec3(0.42, 0.98, 0.9), min(sh * 1.7, 1.0)); return mix(col, tone(${ID.sea}.0, clamp(5.9 - 3.6 * smoothstep(0.5, 26.0, W) + (bay() - 0.5) * 0.9, 0.0, 6.0)) * mix(vec3(1.0), vec3(1.0, 0.7, 0.8), uSkyMix), steps(1.0 - exp(-W * 0.085), 8.0));
#else
  if (a >= 0.0 && b >= 0.0) { float hz = 1.0 - exp(-max(L - 60.0, 0.0) * 0.0011); return mix(col, skyTex(normalize(vec3(dir.x, 0.05, dir.z)), 5.0), hz * 0.8); }
  float lo = min(a, b), hi = max(a, b), W = hi <= 0.0 ? L : L * lo / (lo - hi); vec3 T = exp(-W * uSigma);
  if (a < 0.0) return col * T + openWater(dir, -a) * (1.0 - T);
  vec3 body = mix(uLagoon, uBlue, smoothstep(5.0, 34.0, W)); return col * T + body * (1.0 - T);
#endif
}
`;
const ENV = U, chunk = n => THREE.ShaderChunk[n];
// o: head (both shaders), vars (both), vert (moves "transformed"), after (vertex, has vW), color, normal, rough, glow (fragment); uniforms; key
export const KEEP = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }; // see-through things leave the shape of what is behind them alone
export function wet(m, o = {}) {
  if (PIX) { m.alphaToCoverage = false; if (m.transparent) Object.assign(m, KEEP); }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ENV, o.uniforms); const both = `varying vec3 vW;\n${o.vars || ''}\n`;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime; uniform vec3 uDiver;\n${both}${o.vhead || ''}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.vnormal || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wp_ = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwp_ = instanceMatrix * wp_;\n#endif\nvW = (modelMatrix * wp_).xyz;\n${o.after || ''}`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}\n${both}${o.head || ''}`);
    f = f.replace('#include <lights_fragment_begin>', chunk('lights_fragment_begin').replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\ndirectLight.color *= sunThrough(vW);'))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n{ float dd = uSea - vW.y; reflectedLight.indirectDiffuse *= ambThrough(dd); reflectedLight.indirectSpecular *= dd > 0.0 ? 0.3 : 1.0; ${o.light || ''} }`)
      .replace('#include <opaque_fragment>', `${PIX ? PIXEL_OUT(o) : o.glow ? `outgoingLight += ${o.glow};` : ''}\n#include <opaque_fragment>\ngl_FragColor.rgb = murk(gl_FragColor.rgb, vW, cameraPosition);${PIX && !m.transparent ? 'gl_FragColor.a = 1.0 + floor((normal.x * 0.5 + 0.5) * 31.0 + 0.5) * 32.0 + floor((normal.y * 0.5 + 0.5) * 31.0 + 0.5);' : ''}`);
    if (o.color) f = f.replace('#include <map_fragment>', `#include <map_fragment>\n${o.color}`); if (o.rough) f = f.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${o.rough}`); if (o.normal) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.normal}`);
    if (PIX) f = f.replace('#include <lights_physical_fragment>', `normal = normalize(mix(nonPerturbedNormal, normal, ${o.bump ?? 0.45}));\n#include <lights_physical_fragment>\nmaterial.diffuseColor = vec3(1.0);`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'wet' + (o.key || ''); return m;
}

const FULL = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const loader = new THREE.TextureLoader();
export const tex = (name, srgb = false, wrap = true) => new Promise((ok, no) => loader.load(`./assets/${name}`, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; ok(t); }, undefined, () => no(Error('Could not load ' + name))));

export async function createView(canvas, { lite = false, pixel = 0 } = {}) { // pixel: how wide one art pixel is on the screen, 0 for the smooth picture
  PIX = !!pixel; if (pixel) { HEAD = PIXEL_HEAD + HEAD; Object.assign(U, tables(), { uSunI: { value: C(1, 1, 1) } }); HEAD = HEAD.replace('uniform vec3 uSunDir,', 'uniform vec3 uSunI, uSunDir,'); }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', depth: false, stencil: false }); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(68, 1, 0.08, 2600); scene.add(camera); camera.rotation.order = 'YXZ';
  const [caustic, noise, foam, ripple, skyA, skyB] = await Promise.all([tex('caustic.webp'), tex('noise.webp'), tex('foam.webp'), tex('water_n.webp'), tex('sky_noon.jpg', true), tex('sky_sunset.jpg', true)]);
  for (const t of [skyA, skyB]) { t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; } Object.entries({ uCaustic: caustic, uNoise: noise, uFoam: foam, uRipple: ripple, uSkyA: skyA, uSkyB: skyB }).forEach(([k, t]) => { U[k].value = t; });

  // sky
  const skyMat = new THREE.ShaderMaterial({ uniforms: { ...U, uEnv: { value: 0 } }, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position * 100.0, 1.0); gl_Position = p.xyww; }', fragmentShader: `${HEAD} varying vec3 vD; uniform float uEnv;
    void main(){ vec3 d = normalize(vD); vec3 c; if (uEnv > 0.5) { c = skyTex(normalize(vec3(d.x, max(d.y, 0.01), d.z)), 2.0); if (d.y < 0.0) c = mix(c, uSun * 0.16 + c * 0.32, smoothstep(0.0, -0.25, d.y)); }
      else { float eye = cameraPosition.y - uSea; float s = max(dot(d, uSunDir), 0.0); c = skyCol(d, 0.0) + uSun * smoothstep(0.99985, 0.99996, s) * 30.0; if (eye < 0.0 || d.y < 0.0) c = murk(c, cameraPosition + d * (eye < 0.0 ? 900.0 : max(eye, 0.0) / max(-d.y, 1e-4) + 70.0), cameraPosition); if (eye >= 0.0) c = mix(c, skyTex(normalize(vec3(d.x, 0.05, d.z)), 5.0), 0.72 * smoothstep(-0.05, 0.0, d.y) * smoothstep(0.05, 0.0, d.y)); }
      gl_FragColor = vec4(c, ${PIX ? '0.0' : '1.0'}); }` });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), skyMat); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  const envScene = new THREE.Scene(), envMat = skyMat.clone(); envMat.uniforms = { ...U, uEnv: { value: 1 } }; envMat.vertexShader = 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'; envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), envMat)); const pmrem = new THREE.PMREMGenerator(renderer); let env = null;

  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; const SH = lite ? 1024 : 2048, SR = lite ? 22 : 30; sun.shadow.mapSize.set(SH, SH); Object.assign(sun.shadow.camera, { left: -SR, right: SR, top: SR, bottom: -SR, near: 1, far: 190 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; sun.shadow.intensity = 0.92; scene.add(sun, sun.target);

  // sea surface: a round sheet that follows the eye, fine near and coarse far away
  const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const world = rt({ depthBuffer: true, samples: lite || pixel ? 0 : 4 }); world.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); const mixed = rt({ depthBuffer: true }), rays = rt(), blurs = Array.from({ length: lite ? 3 : 5 }, () => rt()), ups = blurs.slice(1).map(() => rt());
  const P = { tScene: { value: world.texture }, tDepth: { value: world.depthTexture }, uNF: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2() }, uInvVP: { value: new THREE.Matrix4() } };
  const LINZ = 'uniform vec2 uNF; float linZ(float z){ return uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)); }';
  const R = lite ? 90 : 170, A = lite ? 110 : 220, g = new THREE.BufferGeometry(), pos = new Float32Array((R * A + 1) * 3), idx = []; for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const r = 0.12 * Math.exp(i / (R - 1) * Math.log(1900 / 0.12)), a = j / A * PI * 2, k = (i * A + j) * 3; pos[k] = Math.cos(a) * r; pos[k + 2] = Math.sin(a) * r; if (i < R - 1) { const p = i * A + j, q = i * A + (j + 1) % A; idx.push(p, q, p + A, q, q + A, p + A); } } for (let j = 0; j < A; j++) idx.push(R * A, (j + 1) % A, j);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const seaMat = new THREE.ShaderMaterial({ uniforms: { ...U, ...P }, side: THREE.DoubleSide, vertexShader: `uniform float uTime; varying vec3 vP; varying float vZ; ${GLSL} void main(){ vec3 p = position; p.xz += cameraPosition.xz; float r = length(position.xz), b; p.y = mix(waveY(p.xz, uTime, b), 0.0, smoothstep(300.0, 900.0, r)); vP = p; vec4 v = viewMatrix * vec4(p, 1.0); vZ = -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `${HEAD} ${GLSL} ${LINZ} uniform sampler2D tScene, tDepth; uniform vec2 uRes; varying vec3 vP; varying float vZ;
    vec3 rip(vec2 q){ return texture2D(uRipple, q).xyz * 2.0 - 1.0; }
    void main(){
      vec2 uv = gl_FragCoord.xy / uRes; float zs = linZ(texture2D(tDepth, uv).r); if (zs < vZ) discard;
      vec2 q = vP.xz; float dist = length(vP - cameraPosition), brk, e = 0.06 + dist * 0.004, h = waveY(q, uTime, brk), d = coast(q); float hx = waveY(q + vec2(e, 0.0), uTime), hz = waveY(q + vec2(0.0, e), uTime);
      vec2 sl = vec2(hx - h, hz - h) / e; float near = 1.0 / (1.0 + dist * 0.012); vec2 r1 = rip(q * 0.11 + vec2(0.012, 0.03) * uTime).xy, r2 = rip(vec2(q.y, -q.x) * 0.27 - vec2(0.03, 0.021) * uTime).xy, r3 = rip(q * 0.83 + vec2(-0.05, 0.07) * uTime).xy; float calm = 0.35 + 0.65 * smoothstep(0.0, 14.0, d);
      vec2 det = (r1 * 0.55 + r2 * 0.4 * (0.35 + 0.65 * near) + r3 * 0.26 * near) * 0.52 * calm; vec3 N = normalize(vec3(-sl.x - det.x, 1.0, -sl.y - det.y)); vec3 I = normalize(vP - cameraPosition); vec3 col;
      float eye = cameraPosition.y - h, F0 = 0.02 + 0.98 * pow(1.0 - max(dot(N, -I), 0.0), 5.0);
      if (gl_FrontFacing) {
        // from above
        float thick = max(zs - vZ, 0.0); if (dot(N, -I) < 0.04) N = normalize(N - I * (0.04 - dot(N, -I)));
        vec2 off = (viewMatrix * vec4(N.x, 0.0, N.z, 0.0)).xy * vec2(uRes.y / uRes.x, 1.0) * 0.16 * clamp(thick * 0.35, 0.0, 1.0) / (1.0 + dist * 0.06); vec2 uv2 = clamp(uv + off, 0.001, 0.999); if (linZ(texture2D(tDepth, uv2).r) < vZ + 0.02) uv2 = uv; vec3 below = texture2D(tScene, uv2).rgb;
        vec3 Rf = reflect(I, N); Rf.y = abs(Rf.y) + 0.01; Rf = normalize(Rf); float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, -I), 0.0), 5.0); F *= mix(1.0, 0.72, smoothstep(30.0, 400.0, dist)); vec3 sky = skyTex(Rf, 1.5 + 2.0 * smoothstep(10.0, 200.0, dist));
        vec3 H = normalize(uSunDir - I); float nh = max(dot(N, H), 0.0), gl = pow(nh, 900.0) * 26.0 + pow(nh, 140.0) * 0.75; vec3 glint = uSun * gl * (0.25 + F * 2.4);
        float lift = smoothstep(0.1, 0.62, h) * max(0.0, dot(normalize(vec3(uSunDir.x, 0.0, uSunDir.z)), normalize(vec3(I.x, 0.0, I.z)))) * smoothstep(60.0, 8.0, d); col = mix(below, sky, F) + glint + uShallow * uSun * lift * 0.5;
        // foam: on breaking crests, behind them, and along the wet edge
        float n = texture2D(uNoise, q * 0.045 + uTime * 0.004).r, p = ${0.42} * d + ${0.92} * uTime + 0.5 * sin(q.x * 0.05 + 1.0) + (n - 0.5) * 0.9 + (texture2D(uNoise, q * 0.31).r - 0.5) * 0.35, since = fract((p - 1.5707963) / 6.2831853), zone = smoothstep(15.0, 6.0, d) * smoothstep(-2.0, 0.5, d);
        float f1 = texture2D(uFoam, q * 0.36 + n * 0.12 + vec2(0.0, uTime * 0.02)).r, f2 = texture2D(uFoam, vec2(-q.y, q.x) * 0.81 - n * 0.2).r, lace = max(f1, f2 * 0.75);
        float m = smoothstep(0.14, 0.46, brk * (0.5 + n)) * smoothstep(17.0, 9.0, d) * 0.95 + zone * exp(-since * 3.4) * (0.35 + n * 0.75) + smoothstep(0.16 * n + 0.03, 0.0, thick * abs(I.y)) * 0.8 * smoothstep(3.0, 1.0, d); m = clamp(m, 0.0, ${PIX ? '0.74' : '0.86'}); float fo = smoothstep(1.0 - m, 1.22 - m, lace * 0.74 + n * 0.34); float far = smoothstep(0.55, 0.9, texture2D(uNoise, q * 0.013 + uTime * 0.003).r) * smoothstep(0.62, 0.9, h * 1.6 + 0.35) * smoothstep(20.0, 50.0, d) * lace * 0.5; fo = clamp(fo + far, 0.0, 1.0) * 0.92;
        vec3 fl = (uSun * (0.4 + 0.6 * max(dot(N, uSunDir), 0.0)) * 0.6 + skyTex(vec3(0.0, 1.0, 0.0), 6.0) * 0.5) * ${PIX ? '1.7' : '(0.62 + 0.5 * texture2D(uFoam, q * 1.6 + n * 0.5).r * (0.4 + n))'}; ${PIX ? 'fl = mix(fl, dot(fl, vec3(0.34, 0.5, 0.16)) * vec3(1.3, 1.08, 0.86), uSkyMix); fl *= lace * 0.74 + n * 0.34 > 1.12 - m ? 1.0 : 0.62; fo = fo > 0.45 ? 1.0 : 0.0;' : ''} col = mix(col, fl, fo); col = murk(col, vec3(vP.x, uSea + 0.01, vP.z), vec3(cameraPosition.x, max(cameraPosition.y, uSea + 0.02), cameraPosition.z));
      } else {
        // from below: a bright round window of sky, and around it a mirror of the reef
        vec3 M = -N; if (dot(M, -I) < 0.02) M = normalize(M - I * (0.02 - dot(M, -I))); vec3 T = refract(I, M, 1.333); float c = max(dot(M, -I), 0.0), F = dot(T, T) < 0.01 ? 1.0 : 0.02 + 0.98 * pow(1.0 - c, 5.0); if (F < 1.0) { float ct = max(dot(-M, T), 0.0); F = mix(F, 1.0, pow(1.0 - ct, 4.0)); }
        vec3 mirror = openWater(reflect(I, M), 0.4) * 1.1; vec3 up = vec3(0.0); if (dot(T, T) > 0.01) { T.y = max(T.y, 0.02); T = normalize(T); up = skyTex(T, 1.0) * 1.15 + uSun * (pow(max(dot(T, uSunDir), 0.0), 700.0) * 26.0 + pow(max(dot(T, uSunDir), 0.0), 40.0) * 0.7); }
        col = mix(up, mirror, F) + uShallow * brk * 0.25; float n = texture2D(uNoise, q * 0.05).r, f1 = texture2D(uFoam, q * 0.2 + n * 0.08).r, m = smoothstep(0.17, 0.45, brk) * smoothstep(17.0, 9.0, d); col = mix(col, uSun * 0.5 + 0.25, m * smoothstep(0.35, 0.8, f1 + n * 0.3) * 0.6);
        ${PIX ? 'col = tidy(max(col, 0.0), 0.5);' : ''} col = murk(col, vP - vec3(0.0, 0.02, 0.0), cameraPosition);
      }
      ${PIX ? `if (gl_FrontFacing) { float L = dot(max(col, 0.0), vec3(0.25, 0.6, 0.15)), b = bay() - 0.5; vec3 warm = mix(vec3(1.0), vec3(1.0, 0.74, 0.8), uSkyMix * 0.6), c = soft(${ID.sea}.0, pow(L, 0.5) * 7.6 - 0.4 + b * 0.5) * warm; float see = gl_FrontFacing ? smoothstep(6.0, 2.0, max(zs - vZ, 0.0) * abs(I.y)) * smoothstep(0.75, 0.3, F0) : 0.0; if (uSkyMix > 0.5 || L > 0.72) c = tidy(max(col, 0.0), 0.5); else if (see > 0.35 + b * 0.5) { float q = floor(sqrt(L) * 13.0 + bay() * 0.8) / 13.0; c = max(col, 0.0) * (q * q / max(L, 1e-3)); } col = c; }` : ''} gl_FragColor = vec4(max(col, 0.0), 1.0); }` });
  const sea = new THREE.Mesh(g, seaMat); sea.frustumCulled = false; const over = new THREE.Scene(); over.add(sea);

  // full-screen steps
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qs = new THREE.Scene(); quad.frustumCulled = false; qs.add(quad);
  const pass = (frag, uniforms) => new THREE.ShaderMaterial({ uniforms, vertexShader: FULL, fragmentShader: 'varying vec2 vUv;\n' + frag, depthTest: false, depthWrite: false }), draw = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(qs, flat); };
  const copy = pass('uniform sampler2D t; void main(){ gl_FragColor = texture2D(t, vUv); }', { t: { value: world.texture } });
  const rayMat = pass(`${HEAD} ${LINZ} uniform sampler2D tDepth; uniform mat4 uInvVP; uniform float uRays, uFrame;
    void main(){ vec4 h = uInvVP * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); vec3 d = normalize(h.xyz / h.w - cameraPosition), sum = vec3(0.0), haze = vec3(0.0); vec4 a = uInvVP * vec4(vUv * 2.0 - 1.0, texture2D(tDepth, vUv).r * 2.0 - 1.0, 1.0); float L = min(length(a.xyz / a.w - cameraPosition), 34.0); if (d.y > 0.0) L = min(L, max(uSea - cameraPosition.y, 0.0) / d.y);
      float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uFrame * 5.588238, vec2(0.06711056, 0.00583715)))); const int N = ${lite ? 9 : 18}; float st = L / float(N); for (int i = 0; i < N; i++) { float s = (float(i) + j) * st; vec3 p = cameraPosition + d * s; float dep = max(uSea - p.y, 0.0); vec2 q = p.xz + uSunW.xz / max(uSunW.y, 0.3) * dep; vec2 A = q * 0.052 + vec2(0.006, 0.004) * uTime, B = mat2(0.8, 0.6, -0.6, 0.8) * q * 0.041 - vec2(0.005, 0.0065) * uTime; float c = textureLod(uCaustic, A, 2.6).r * textureLod(uCaustic, B, 2.6).r; float fogy = textureLod(uNoise, p.xz * 0.031 + p.y * 0.043 + uTime * 0.0045, 1.0).r * textureLod(uNoise, vec2(p.y * 0.09 - uTime * 0.006, p.x * 0.05 + p.z * 0.037), 1.0).r; haze += fogy * exp(-dep * vec3(0.05, 0.034, 0.028)) * exp(-s * uSigma); sum += c * (0.45 + 1.9 * fogy) * exp(-dep * vec3(0.075, 0.045, 0.04)) * exp(-s * uSigma * 1.1); }
      float ph = 0.45 + 0.9 * pow(max(dot(d, uSunW), 0.0), 3.0); gl_FragColor = vec4((sum * ph * 1.75 + haze * (0.022 + 0.07 * ph)) * st * uRays * uSun * vec3(0.42, 0.95, 1.0), 1.0); }`, { ...U, ...P, uRays: { value: 1 }, uFrame: { value: 0 } });
  const down = pass('uniform sampler2D t; uniform vec2 px; uniform float cut; vec3 g(vec2 o){ return min(texture2D(t, vUv + o * px).rgb, vec3(30.0)); } void main(){ vec3 c = g(vec2(0.0)) * 0.25 + (g(vec2(1.0,1.0)) + g(vec2(-1.0,1.0)) + g(vec2(1.0,-1.0)) + g(vec2(-1.0,-1.0))) * 0.125 + (g(vec2(1.6,0.0)) + g(vec2(-1.6,0.0)) + g(vec2(0.0,1.6)) + g(vec2(0.0,-1.6))) * 0.0625; if (cut > 0.0) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(cut, cut * 2.4, l); } gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, px: { value: new THREE.Vector2() }, cut: { value: 0 } });
  const up = pass('uniform sampler2D t, base; uniform vec2 px; void main(){ vec3 c = vec3(0.0); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) c += texture2D(t, vUv + vec2(float(i), float(j)) * px).rgb * (2.0 - abs(float(i))) * (2.0 - abs(float(j))) / 16.0; gl_FragColor = vec4(c * 0.85 + texture2D(base, vUv).rgb, 1.0); }', { t: { value: null }, base: { value: null }, px: { value: new THREE.Vector2() } });
  const endSmooth = `uniform sampler2D t, tB, tR, uNoise, uRipple; uniform float uTime, uUnder, uDrops, uExp, uMask, uRest; uniform vec2 uRes, uRpx;
    vec3 film(vec3 x){ x = max(x, 0.0); vec3 c = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); return clamp(c, 0.0, 1.0); }
    void main(){ vec2 uv = vUv, c = uv - 0.5; float asp = uRes.x / uRes.y; if (uUnder > 0.0) uv += uUnder * vec2(sin(uv.y * 9.0 + uTime * 0.9), cos(uv.x * 8.0 + uTime * 0.8)) * 0.0011;
      if (uDrops > 0.0) { vec2 q = vec2(uv.x * asp, uv.y) * 0.75; vec3 n = texture2D(uRipple, q * vec2(1.0, 0.55) + vec2(0.0, uTime * 0.09)).xyz * 2.0 - 1.0; float w = smoothstep(1.05 - uDrops * 0.6, 1.25 - uDrops * 0.6, texture2D(uNoise, q * 0.8 + vec2(0.0, uTime * 0.12)).r + 0.25); uv += n.xy * (0.012 + 0.05 * w) * uDrops; }
      vec2 ca = c * dot(c, c) * (0.0035 + 0.005 * uUnder); vec3 col = vec3(texture2D(t, uv + ca).r, texture2D(t, uv).g, texture2D(t, uv - ca).b);
      if (uUnder > 0.0) { vec3 r = vec3(0.0); for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) r += texture2D(tR, uv + (vec2(float(i), float(j)) - 1.5) * uRpx).rgb; col += r / 16.0 * uUnder; }
      col += texture2D(tB, uv).rgb * (0.05 + 0.03 * uUnder); col *= uExp; float l = dot(col, vec3(0.25, 0.65, 0.1)); col = mix(vec3(l), col, 1.1); col = film(col * 0.92); col = pow(col, vec3(1.0 / 2.2)); col = mix(col, col * col * (3.0 - 2.0 * col), 0.22);
      vec2 vq = c * vec2(1.0, min(1.25 / asp, 0.8)); float v = dot(vq, vq); col *= 1.0 - v * 0.55; if (uMask > 0.0) { vec2 m = abs(c) * vec2(1.0, 0.98); float r = length(max(m - vec2(0.3, 0.26), 0.0) * vec2(1.0, 1.05)); col *= 1.0 - uMask * smoothstep(0.17, 0.235, r) * 0.93; }
      if (uRest > 0.0) col *= 1.0 - uRest * smoothstep(0.32 , 0.5, abs(c.y)) * 0.85;
col += (fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 170.0; gl_FragColor = vec4(col, 1.0); }`, end = pass(PIX ? `${LINZ} uniform sampler2D t, tDepth, tB, tR, uNoise, uRipple; uniform float uTime, uUnder, uDrops, uExp, uMask, uRest, uFar; uniform vec2 uRes, uRpx; uniform vec3 uLv; float bay(){ ivec2 p = ivec2(gl_FragCoord.xy) & 3; int a = p.x ^ p.y; return (float(((a & 1) << 3) | ((p.y & 1) << 2) | (a & 2) | ((p.y & 2) >> 1)) + 0.5) / 16.0; } ${PIXEL_END}` : endSmooth, { ...P, uLv: { value: V3(0, 1, 0) }, uFar: { value: 60 }, t: { value: mixed.texture }, tB: { value: null }, tR: { value: rays.texture }, uNoise: U.uNoise, uRipple: U.uRipple, uTime: U.uTime, uUnder: { value: 0 }, uDrops: { value: 0 }, uExp: { value: 1 }, uMask: { value: 0 }, uRest: { value: 0 }, uRes: P.uRes, uRpx: { value: new THREE.Vector2() } });

  let ratio = 1, cell = 1, W = 0, H = 0;
  function size() { W = innerWidth; H = innerHeight; if (pixel) { const d = devicePixelRatio || 1, n = Math.max(1, Math.round(pixel * d)); cell = n / d; ratio = 1; W = Math.ceil(W / cell) + 2; H = Math.ceil(H / cell) + 2; Object.assign(canvas.style, { width: W * cell + 'px', height: H * cell + 'px', left: -cell + 'px', top: -cell + 'px' }); } camera.aspect = W / H; camera.fov = W < H ? 82 : 68; camera.updateProjectionMatrix(); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); const w = Math.max(2, W * ratio | 0), h = Math.max(2, H * ratio | 0); P.uRes.value.set(w, h); world.setSize(w, h); mixed.setSize(w, h); const k = pixel ? 2 : lite ? 4 : 3; rays.setSize(w / k | 0, h / k | 0); end.uniforms.uRpx.value.set(k / w, k / h); blurs.forEach((b, i) => b.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); ups.forEach((b, i) => b.setSize(blurs[i].width, blurs[i].height)); P.uNF.value.set(camera.near, camera.far); }
  const now = { k: 0, exposure: 1, rays: 1 }, lerpV = (o, a, b, k) => o.copy(a).lerp(b, k); let envAt = -1;
  function setHour(k) { // 0 noon .. 1 sunset
    const a = HOURS.noon, b = HOURS.sunset, m = n => mix(a[n], b[n], k); now.k = k; const az = m('az'), el = m('el'); U.uSunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); const s = U.uSunDir.value, h = Math.hypot(s.x, s.z), si = h / 1.333, bend = Math.min(si, 0.62); U.uSunW.value.set(s.x / h * bend, Math.sqrt(1 - bend * bend), s.z / h * bend);
    U.uTurnA.value = a.sunU - a.az / (2 * PI); U.uTurnB.value = b.sunU - b.az / (2 * PI); U.uSkyMix.value = smooth(0.1, 0.9, k); U.uSkyK.value = m('sky'); lerpV(U.uSun.value, a.sun, b.sun, k); for (const [u, n] of [['uShallow', 'shallow'], ['uDeep', 'deep'], ['uLagoon', 'lagoon'], ['uBlue', 'blue']]) lerpV(U[u].value, a[n], b[n], k);
    sun.color.setRGB(U.uSun.value.x, U.uSun.value.y, U.uSun.value.z); sun.intensity = m('power'); now.exposure = m('exposure'); now.rays = m('rays'); scene.environmentIntensity = m('amb'); if (PIX) U.uSunI.value.copy(U.uSun.value).multiplyScalar(sun.intensity);
    if (Math.abs(envAt - k) > 0.12 || ((k === 0 || k === 1) && envAt !== k)) { envAt = k; const t = pmrem.fromScene(envScene, 0, 0.1, 100); scene.environment = t.texture; env?.dispose(); env = t; }
  }
  let frame = 0; const vp = new THREE.Matrix4(), texel = SR * 2 / SH, sx = V3(0, 0, 0), sy = V3(0, 0, 0), at = V3(0, 0, 0);
  function shadow() { // keep the shadow map centred ahead of the eye, moving in whole texels so edges do not crawl
    const d = U.uSunDir.value; sx.crossVectors(V3(0, 1, 0), d).normalize(); sy.crossVectors(d, sx); camera.getWorldDirection(at); at.y = 0; at.multiplyScalar(SR * 0.6).add(camera.position); if (camera.position.y > 0) at.y = 0; const a = Math.round(at.dot(sx) / texel) * texel - at.dot(sx), b = Math.round(at.dot(sy) / texel) * texel - at.dot(sy); at.addScaledVector(sx, a).addScaledVector(sy, b); sun.target.position.copy(at); sun.position.copy(at).addScaledVector(d, 95); sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true;
  }
  const fx = { drops: 0, mask: 0, rest: 0, bloom: true, rays: true, shadowEvery: 3 };
  function onGrid() { // turn in whole art pixels and slide the canvas by what is left over: sharp and smooth at once
    const q = camera.rotation, s = 2 * Math.tan(camera.fov * PI / 360) / H, d = devicePixelRatio || 1, whole = v => Math.round(v * cell * d) / d, sy = s / Math.max(0.25, Math.cos(q.x)), y = Math.round(q.y / sy) * sy, x = Math.round(q.x / s) * s; canvas.style.transform = `translate(${whole((q.y - y) / sy)}px,${whole((q.x - x) / s)}px)`; q.y = y; q.x = x;
  }
  function render(t) {
    if (PIX) onGrid();
    U.uTime.value = t; const e = camera.position; U.uDiver.value.copy(e); U.uDiver.value.y -= 0.35; U.uSea.value = wave(e.x, e.z, t); const under = clamp((U.uSea.value - e.y) * 6 + 0.5); camera.updateMatrixWorld(); if (frame % fx.shadowEvery === 0) shadow(); renderer.info.reset();
    renderer.setRenderTarget(world); renderer.clear(); renderer.render(scene, camera); copy.uniforms.t.value = world.texture; renderer.setRenderTarget(mixed); renderer.clear(); draw(copy, mixed); renderer.render(over, camera);
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); P.uInvVP.value.copy(vp).invert(); const raysOn = under > 0 && fx.rays; if (raysOn) { rayMat.uniforms.uRays.value = 0.42 * now.rays; rayMat.uniforms.uFrame.value = PIX ? 0 : frame % 8; quad.material = rayMat; const cp = flat.position; cp.copy(e); flat.updateMatrixWorld(); renderer.setRenderTarget(rays); renderer.render(qs, flat); cp.set(0, 0, 0); flat.updateMatrixWorld(); }
    if (fx.bloom) { let src = mixed; blurs.forEach((b, i) => { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.cut.value = i ? 0 : 0.9; draw(down, b); src = b; }); for (let i = blurs.length - 2; i >= 0; i--) { up.uniforms.t.value = src.texture; up.uniforms.base.value = blurs[i].texture; up.uniforms.px.value.set(1 / src.width, 1 / src.height); draw(up, ups[i]); src = ups[i]; } end.uniforms.tB.value = src.texture; }
    const u = end.uniforms; u.uUnder.value = raysOn ? under : 0; u.uDrops.value = fx.drops; u.uMask.value = fx.mask; u.uRest.value = fx.rest; u.uExp.value = now.exposure * (1 + 0.28 * under * smooth(3, 24, -e.y)); if (PIX) { u.uLv.value.copy(U.uSunDir.value).transformDirection(camera.matrixWorldInverse); u.uFar.value = under > 0.5 ? 24 : 70; } draw(end, null); frame++;
  }
  setHour(0); size(); addEventListener('resize', size);
  return { renderer, scene, camera, sun, fx, now, setHour, render, over, get rows() { return P.uRes.value.y; }, get ratio() { return ratio; }, set ratio(v) { ratio = v; size(); }, async warm() { renderer.debug.checkShaderErrors = location.hostname === 'localhost'; renderer.setRenderTarget(world); await renderer.compileAsync(scene, camera); renderer.setRenderTarget(mixed); await renderer.compileAsync(over, camera); renderer.setRenderTarget(null);
    // Draw every single thing once, behind the loading screen, above and under water. The graphics card finishes a shader only at its first use, and in play that was a stop of up to half a second.
    const seen = [], pos = camera.position.clone(), shut = fx.shadowEvery; for (const s of [scene, over]) s.traverse(o => { if (o.isMesh || o.isPoints || o.isGroup) { seen.push([o, o.visible, o.count, o.frustumCulled]); o.visible = true; o.frustumCulled = false; if (o.isInstancedMesh && !o.count) o.count = 1; } });
    fx.shadowEvery = 1; for (const [y, mask, h] of [[2, 0, 0], [-8, 1, 0], [-8, 0, 1], [2, 0, 1]]) { camera.position.set(0, y, -50); fx.mask = mask; setHour(h); render(1); const px = new Uint8Array(4); renderer.getContext().readPixels(0, 0, 1, 1, 6408, 5121, px); await new Promise(r => setTimeout(r)); }
    for (const [o, v, n, f] of seen) { o.visible = v; o.frustumCulled = f; if (o.isInstancedMesh) o.count = n; } camera.position.copy(pos); fx.shadowEvery = shut; fx.mask = 0; setHour(0); } };
}
