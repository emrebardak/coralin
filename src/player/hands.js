// The swimmer's own hands: a real hand model with finger joints, so it can swim, hold a glass, throw a stone, offer a palm and play guitar.
import * as THREE from '../../lib/three.module.min.js';
import { wet } from '../look/view.js'; import { Shape } from '../world/reef.js'; import { model } from '../world/wreck.js';
import { clamp, mix, smooth, hypot, min, max, sin, cos, PI } from '../world/sea.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), FINGERS = ['index', 'middle', 'ring', 'pinky'], JOINTS = ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal'];
// how far each joint is bent, in radians: thumb [across the palm, base, middle, end], then the four fingers [base, middle, end], and how far they stand apart
export const POSES = {
  swim: { t: [0.1, 0, 0.1, 0.1], f: [[0.1, 0.16, 0.1], [0.12, 0.18, 0.12], [0.14, 0.2, 0.12], [0.16, 0.22, 0.14]], s: 0 },
  glass: { t: [0.95, 0.1, 0.35, 0.45], f: [[0.62, 0.85, 0.5], [0.66, 0.88, 0.5], [0.7, 0.9, 0.5], [0.74, 0.9, 0.5]], s: -0.05 },
  palm: { t: [-0.1, -0.1, 0.05, 0.05], f: [[0.12, 0.14, 0.1], [0.05, 0.12, 0.08], [0.08, 0.14, 0.1], [0.16, 0.18, 0.1]], s: 0.05 },
  stone: { t: [0.8, 0.05, 0.2, 0.2], f: [[0.45, 0.95, 0.35], [0.75, 1.05, 0.5], [0.9, 1.15, 0.55], [1, 1.2, 0.55]], s: 0 },
  neck: { t: [0.9, 0.0, 0.1, 0.1], f: [[0.75, 1.1, 0.6], [0.7, 1.05, 0.6], [0.75, 1.1, 0.6], [0.8, 1.1, 0.6]], s: 0.06 },
  grip: { t: [0.95, 0.1, 0.45, 0.5], f: [[1.15, 1.35, 0.7], [1.18, 1.38, 0.7], [1.2, 1.4, 0.7], [1.22, 1.4, 0.7]], s: 0 },
  strum: { t: [0.55, 0.05, 0.25, 0.2], f: [[0.5, 0.75, 0.45], [0.55, 0.8, 0.45], [0.6, 0.85, 0.45], [0.62, 0.85, 0.45]], s: 0 },
};
export async function rig(material) { // one right hand, wrist at the origin, fingers along -z, back of the hand up
  const g = await model('hand/hand.glb'), B = {}, hand = new THREE.Group(); let mesh; g.updateMatrixWorld(true); g.traverse(o => { if (o.isSkinnedMesh) mesh = o; }); mesh.skeleton.bones.forEach(b => { B[b.name] = b; });
  const root = new THREE.Group(); root.add(g); const inv = B.wrist.matrixWorld.clone().invert(); inv.decompose(root.position, root.quaternion, root.scale); hand.add(root); hand.updateMatrixWorld(true);
  const chain = (...n) => n.reduce((p, c) => { B[p].attach(B[c]); return c; }); chain('wrist', 'thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'); for (const f of FINGERS) chain('wrist', `${f}-finger-metacarpal`, ...JOINTS.map(j => `${f}-finger-${j}`), `${f}-finger-tip`);
  mesh.material = material; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true;
  const T = ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal'].map(n => B[n]), F = FINGERS.map(f => JOINTS.map(j => B[`${f}-finger-${j}`])), all = [...T, ...F.flat()], rest = all.map(b => b.quaternion.clone()), now = new Float32Array(17), q = new THREE.Quaternion(), e = new THREE.Euler(), want = new Float32Array(17);
  const set = (p, k = 1, add) => { want[0] = p.t[0]; want[1] = p.t[1]; want[2] = p.t[2]; want[3] = p.t[3]; p.f.forEach((f, i) => f.forEach((v, j) => { want[4 + i * 3 + j] = v; })); want[16] = p.s; add?.(want); for (let i = 0; i < 17; i++) now[i] += (want[i] - now[i]) * k;
    T[0].quaternion.copy(rest[0]).multiply(q.setFromEuler(e.set(-now[1], 0, 0))).premultiply(q.setFromEuler(e.set(0, 0, now[0]))); T[1].quaternion.copy(rest[1]).multiply(q.setFromEuler(e.set(-now[2], 0, 0))); T[2].quaternion.copy(rest[2]).multiply(q.setFromEuler(e.set(-now[3], 0, 0)));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) F[i][j].quaternion.copy(rest[3 + i * 3 + j]).multiply(q.setFromEuler(e.set(-now[4 + i * 3 + j], j ? 0 : now[16] * (1.5 - i), 0))); };
  set(POSES.swim); return { hand, mesh, B, set };
}

export async function createHands(camera, shore) {
  const near = { value: 0.3 }, after = 'gl_Position.z = mix(-gl_Position.w, gl_Position.z, uNear);', o = { uniforms: { uNear: near }, vhead: 'uniform float uNear;', after }; // drawn a little nearer than it is, so hands never sink into rock; not while they hold something
  const skin = (key, tips) => wet(new THREE.MeshStandardMaterial({ color: 0xd39a76, roughness: 0.52, envMapIntensity: 0.8 }), { ...o, key, vars: 'varying vec3 vL;', vert: 'vL = position;', color: `diffuseColor.rgb *= 1.0; ${tips ? 'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.12, 0.84, 0.8), smoothstep(-0.06, -0.125, vL.y) * 0.6);' : ''}`, glow: 'diffuseColor.rgb * uSun * vec3(0.12, 0.05, 0.035)' });
  const m = (c, r = 0.6) => wet(new THREE.MeshStandardMaterial({ color: c, roughness: r }), { ...o, key: 'worn' }), M = { hand: skin('hand', true), arm: skin('arm', false), nail: m(0xf6cdb4, 0.35), strap: m(0x20262c, 0.8), steel: m(0xc4ccd0, 0.3), face: m(0x35b8b0, 0.3), coral: m(0xe8583c, 0.9), cream: m(0xf0dfb8, 0.9), stone: m(0x8d8690, 0.9) };
  const hands = new THREE.Group(); camera.add(hands); const put = (g, mat, p, x, y, z) => { const e = new THREE.Mesh(g, mat); e.position.set(x, y, z); p.add(e); return e; };
  const tube = (z0, z1, a, b) => { const s = new Shape(); s.sheet(22, 8, (u, v) => { const t = u * PI * 2, k = v ** 0.8, w = 1 + 0.05 * sin(v * PI); return { p: V3(0.003 + cos(t) * mix(a[0], b[0], k) * w, mix(0.007, -0.004, v) + sin(t) * mix(a[1], b[1], k) * w, mix(z0, z1, v)) }; }); return s.done(); }, ring = (z, r, th, mat, p) => { const e = put(new THREE.TorusGeometry(1, th / 0.027, 6, 26), mat, p, 0.003, 0.0065, z); e.scale.set(0.0305 * r, 0.0222 * r, 0.027); return e; };
  const armG = tube(0.008, 0.36, [0.0288, 0.0196], [0.046, 0.043]), nailG = new THREE.SphereGeometry(1, 10, 6);
  const arms = await Promise.all([1, -1].map(async s => { const a = new THREE.Group(), h = await rig(M.hand), w = h.hand; w.position.z = 0.05; a.add(w); put(armG, M.arm, w, 0, 0, 0);
    for (const f of ['thumb', ...FINGERS.map(n => n + '-finger')]) { const n = put(nailG, M.nail, h.B[f + '-phalanx-distal'], 0, f === 'thumb' ? 0.0068 : 0.0058, f === 'thumb' ? -0.02 : -0.0165), k = f === 'thumb' ? 1.3 : f[0] === 'p' ? 0.8 : 1; n.scale.set(0.0049 * k, 0.0022, 0.0064 * k); n.rotation.x = -0.12; }
    if (s < 0) { ring(0.03, 1.07, 0.0042, M.strap, w).scale.z = 0.055; const d = put(new THREE.CylinderGeometry(0.0165, 0.0175, 0.008, 18), M.steel, w, 0.003, 0.0325, 0.03); put(new THREE.CylinderGeometry(0.013, 0.013, 0.002, 16), M.face, d, 0, 0.0045, 0); for (const [x, z, l, r] of [[0, -0.004, 0.009, 0], [0.003, 0.001, 0.007, 1.9]]) put(new THREE.BoxGeometry(0.0022, 0.0015, l), M.strap, d, x, 0.006, z).rotation.y = r; } else [[0.024, M.coral], [0.0295, M.cream], [0.035, M.face]].forEach(([z, q]) => ring(z, 1.06, 0.0027, q, w));
    a.scale.x = s; a.rotation.order = 'YXZ'; hands.add(a); return { a, h, at: [0.2 * s, -0.7, -0.4, 0, 0, 0] }; }));
  const cup = shore.cocktail(); cup.position.set(0.064, -0.05, -0.043); cup.rotation.z = PI / 2; arms[0].a.add(cup); const pebble = put(new THREE.SphereGeometry(0.03, 14, 8), M.stone, arms[0].a, -0.03, -0.035, -0.05); pebble.scale.set(1.15, 0.36, 0.95); const palm = new THREE.Object3D(); palm.position.set(0, -0.026, -0.035); arms[0].a.add(palm);
  const grab = V3(); let show = 0, sip = 0, was = ''; const st = { drink: 0, sip() { sip = 1; }, pour(i) { st.drink = 1; cup.getObjectByName('juice').material = shore.juices[i]; }, throwing: 0, play: null, paddle: null, R: [0.23, -0.165, -0.445, -0.22, 1.15, 0], L: [0.2, -0.213, -0.468, 0.27, -0.2, PI] };
  // where an arm is: [x, y, z, tilt, turn, twist]; mode: what the hands are busy with
  function update(dt, t, me, still, mode = '') {
    const swim = me.mode === 'swim' && !still, sp = hypot(me.vx, me.vy, me.vz), go = clamp(sp / 1.6); if (mode !== was) { if (!swim || mode) show = min(show, 0.15); was = mode; } show += ((swim || mode ? 1 : 0) - show) * min(1, dt * 5); hands.visible = show > 0.02; if (!hands.visible) return; sip = max(0, sip - dt / 1.6); near.value = mode === 'cup' || mode === 'guitar' || mode === 'paddle' ? 1 : 0.3;
    arms.forEach((r, i) => { const s = i ? -1 : 1, p = (me.stroke * 0.5) % 1, out = smooth(0.12, 0.55, p) * (1 - smooth(0.62, 1, p)), pull = sin(clamp((p - 0.12) / 0.55) * PI), idle = 1 - go; let pose = POSES.swim, add, w = [0.13 + 0.33 * out * go + 0.05 * idle + 0.012 * sin(t * 0.9 + i), -0.175 - 0.06 * pull * go + 0.015 * sin(t * 1.1 + i * 2) - 0.03 * idle, -0.54 + 0.26 * out * go + 0.04 * idle, 0.22 - 0.3 * pull * go, -0.12 - 0.85 * out * go + 0.12 * idle, 0.25 + 0.9 * out * go];
      if (swim) add = v => { const f = 0.22 * idle * (0.5 + 0.5 * sin(t * 0.8 + i * 1.7)) - 0.08 * pull * go; for (let k = 4; k < 16; k++) v[k] += f * (0.7 + 0.3 * sin(t * 0.6 + k)); v[16] += 0.05 * idle; }; r.a.visible = true;
      if (mode === 'cup') { const k = sip > 0 ? sin((1 - sip) * PI) : 0; pose = POSES.glass; w = [0.17 - 0.12 * k, -0.17 + 0.09 * k, -0.4 + 0.12 * k, 0.05 + 0.5 * k, 0.5 - 0.2 * k, -PI / 2 + 0.05]; r.a.visible = !i; }
      else if (mode === 'palm') { pose = POSES.palm; w = [0.05 + 0.004 * sin(t * 0.9), -0.17 + 0.004 * sin(t * 1.3), -0.4, 0.42, 0.25, PI - 0.12]; r.a.visible = !i; }
      else if (mode === 'stone') { const k = st.throwing, b = smooth(1, 0.62, k) * smooth(0.45, 0.62, k), f = smooth(0.6, 0.42, k); pose = POSES.stone; w = [0.24 + 0.2 * b - 0.3 * f, -0.2 - 0.02 * b, -0.42 + 0.22 * b - 0.12 * f, 0.1, -0.2 - 1 * b + 1.15 * f, -0.35]; r.a.visible = !i; }
      else if (mode === 'paddle') { const o = st.paddle; pose = POSES.grip; grab.set(0.25 * s, 0, 0).applyEuler(o.rotation).add(o.position); w = [grab.x * s, grab.y + 0.03, grab.z + 0.095, -0.12 + 0.2 * o.rotation.z * s, 0.1 + o.rotation.y * s * 0.5, 0.08 - o.rotation.z * s * 0.8]; }
      else if (mode === 'guitar') { const g = st.play, d = g.strum > 0 ? g.down * cos((1 - g.strum) * PI) : 0; pose = i ? POSES.neck : POSES.strum; w = i ? [st.L[0] + (g.fret - 0.86) * 0.9, st.L[1] + (g.fret - 0.86) * 0.18, ...st.L.slice(2)] : [st.R[0], st.R[1] - 0.01 * g.finger, st.R[2] + 0.045 * d - 0.01 * g.finger, ...st.R.slice(3)]; if (i) add = v => { for (let k = 4; k < 16; k++) v[k] += 0.12 * g.press; }; }
      const k = mode === 'paddle' ? show > 0.9 ? 1 : min(1, dt * 14) : mode === 'cup' && sip > 0 || mode === 'stone' ? min(1, dt * 22) : swim && !mode ? 1 : min(1, dt * 10); for (let n = 0; n < 6; n++) r.at[n] += (w[n] - r.at[n]) * k; r.h.set(pose, min(1, dt * 9), add);
      r.a.position.set(r.at[0] * s, r.at[1] - (1 - show) * 0.45, r.at[2]); r.a.rotation.set(r.at[3], r.at[4] * s, r.at[5] * s, 'YXZ'); });
    cup.visible = mode === 'cup'; pebble.visible = mode === 'stone' && st.throwing > 0.52; if (cup.visible) cup.getObjectByName('juice').scale.y = max(0.05, st.drink);
  }
  return { update, st, hands, palm, arms };
}
