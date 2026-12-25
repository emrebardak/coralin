// The old ship on the deep sand: a scanned model, broken open in the shader and covered with life.
import * as THREE from '../../lib/three.module.min.js';
import { GLTFLoader } from '../../lib/addons/loaders/GLTFLoader.js';
import { wet, fit } from '../look/view.js'; import { TRI } from './land.js';
import { WRECK, HULL } from './sea.js';
const gltf = new GLTFLoader(); export const model = name => gltf.loadAsync(`./assets/models/${name.includes('/') ? name : `${name}/${name}.gltf`}`).then(g => { g.scene.traverse(m => { for (const k in m.material) if (m.material[k]?.isTexture) fit(m.material[k]); }); return g.scene; });
export const toWet = (root, o = {}) => { root.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.material = m.material.clone(); if (o.each) o.each(m); wet(m.material, o); }); return root; };
export async function createWreck(scene, land) {
  const ship = await model('dutch_ship_medium'), k = WRECK.k; ship.traverse(m => { if (m.isMesh && /sails/.test(m.material.name)) m.visible = false; });
  const holes = HULL.holes.map(([x, y, z, r]) => `h = min(h, length((q - vec3(${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)})) * vec3(1.0, 1.0, 0.8)) - ${r.toFixed(2)} - j);`).join(' ');
  toWet(ship, { key: 'ship', lift: '0.24', uniforms: land.textures, vars: 'varying vec3 vL, vNw;', after: 'vL = position; vNw = normalize(mat3(modelMatrix) * objectNormal);', head: 'uniform sampler2D tCrust, tReefN;' + TRI, each: m => { m.material.side = THREE.DoubleSide; m.material.roughness = 1; m.material.metalness = 0; },
    color: `vec3 q = vL; float n1 = texture2D(uNoise, q.xy * 0.35 + q.z * 0.2).r, n2 = texture2D(uNoise, q.zx * 0.9 + q.y).r, j = (n2 - 0.5) * 0.7 + 0.18 * sign(sin(q.y * 14.0)) * step(0.5, fract(q.x * 1.3)), h = 1e3; ${holes} if (h < 0.0) discard; if (q.y > ${HULL.cut.toFixed(1)} + (n1 - 0.5) * 0.8 + 1.3 * sin(q.x * 0.9)) discard;
      vec3 nw = normalize(vNw) * (gl_FrontFacing ? 1.0 : -1.0), gB = triW(nw); vec3 gr = crust(vW, nw, triC(tCrust, vW, gB, 0.6) * 1.3 + 0.04); float cover = smoothstep(0.5, 0.78, n1 * 0.55 + n2 * 0.3 + nw.y * 0.32 + 0.1); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.7, 0.85, 0.72) * (0.6 + 0.6 * n1), gr, cover); diffuseColor.rgb *= smoothstep(0.0, 0.22, h) * 0.75 + 0.25;` });
  const g = new THREE.Group(); g.add(ship); g.position.set(WRECK.x, WRECK.y, WRECK.z); g.rotation.set(0, WRECK.a, 0); ship.rotation.set(WRECK.roll, 0, WRECK.trim); ship.scale.setScalar(k); scene.add(g); g.updateMatrixWorld(true); return { group: g, ship };
}
