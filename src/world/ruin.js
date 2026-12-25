// The sunken temple: its walls and the way of the light. No graphics here, so Node can test it.
// Everything is in the temple's own metres: x to the right, y up from the floor, z towards the beach.
const { PI, cos, sin, min, max, hypot, abs } = Math;
export const RUIN = { x: -56, y: -31.1, z: -149, high: 5, beam: 1.3, doorH: 2.7 };
const DOOR = 1.1, H = RUIN.high;
// a room is 8 x 8 metres; its places count from its middle. suns: the first mirror stands in the sunlight
export const ROOMS = [
  { x: -9, mirrors: [[-2, -2]], start: [2], pillars: [], crystal: [3.55, -2] },
  { x: 0, mirrors: [[-2.5, 2.5], [-2.5, -2.5]], start: [0, 4], pillars: [[0.6, 2.5]], crystal: [3.55, -2.5] },
  { x: 9, mirrors: [[-2.5, -2.5], [0, 0], [2.5, -2.5], [2.5, 2.5]], start: [2, 0, 3, 1], pillars: [[0, -2.5], [1.3, 1.3]], crystal: [-3.55, 2.5] },
];
export const dirOf = k => [cos(k * PI / 4), -sin(k * PI / 4)]; // eight ways a mirror can face
// boxes: x0, x1, y0, y1, z0, z1
export const BOXES = (() => {
  const l = [[-14.6, 14.6, -1.6, 0, -5.4, 5.4], [-12, -6, -1.6, -0.3, 5.4, 6.9], [-14, 14, 0, H, -5, -4], [-14, -13, 0, H, -4, 5], [13, 14, 0, H, -4, 5], [-13, -10.2, 0, H, 4, 5], [-7.8, 13, 0, H, 4, 5], [-10.2, -7.8, 2.9, H, 4, 5]];
  for (const x of [-4.5, 4.5]) l.push([x - 0.5, x + 0.5, 0, H, -4, -DOOR], [x - 0.5, x + 0.5, 0, H, DOOR, 4], [x - 0.5, x + 0.5, RUIN.doorH, H, -DOOR, DOOR]);
  for (const r of ROOMS) { const [sx, sz] = r.mirrors[0], X = r.x + sx, q = 0.45, a = r.x === -9 ? -14.3 : r.x - 4.5, b = r.x === 9 ? 14.3 : r.x + 4.5; l.push([a, X - q, H, H + 0.7, -5.3, 5.3], [X + q, b, H, H + 0.7, -5.3, 5.3], [X - q, X + q, H, H + 0.7, -5.3, sz - q], [X - q, X + q, H, H + 0.7, sz + q, 5.3]); for (const [x, z] of r.pillars) l.push([r.x + x - 0.4, r.x + x + 0.4, 0, H, z - 0.4, z + 0.4]); }
  for (const [x, z, h] of [[-12.6, 6.6, 3.9], [-5.4, 6.6, 4.9], [-1.4, 6.6, 1.5], [2.8, 6.6, 3.1], [7, 6.6, 0.8], [11.2, 6.6, 4.4]]) l.push([x - 0.45, x + 0.45, -1.6, h, z - 0.45, z + 0.45]); // columns in front, most of them broken
  for (const [x, z, h] of [[-13, 11, 2.2], [-4.6, 12.5, 1.1], [-9.5, 17, 3], [-1, 21, 1.6]]) l.push([x - 0.45, x + 0.45, -1.8, h, z - 0.45, z + 0.45]); // and some along the way in
  l.push([3.6, 6.9, -1, 0.05, 8.2, 9.1], [-11.6, -6.4, H + 0.7, H + 1.3, 3.6, 5.6]); return l;
})();
export const doors = [0, 0]; // how far open: 0 shut, 1 sunk into the floor
const SPOTS = ROOMS.flatMap(r => r.mirrors.map(([x, z]) => [r.x + x, z]));
const box = (x, y, z, b) => { const a = max(b[0] - x, x - b[1]), c = max(b[2] - y, y - b[3]), d = max(b[4] - z, z - b[5]); return a > 0 || c > 0 || d > 0 ? hypot(max(a, 0), max(c, 0), max(d, 0)) : max(a, c, d); };
export const inside = (x, y, z) => { x -= RUIN.x; y -= RUIN.y; z -= RUIN.z; return abs(x) < 13.2 && abs(z) < 4.2 && y > -0.2 && y < H ? x < -4.5 ? 1 : x < 4.5 ? 2 : 3 : 0; }; // which room
export function stones(x, y, z) { // metres to the nearest stone of the temple
  x -= RUIN.x; y -= RUIN.y; z -= RUIN.z; if (abs(x) > 17 || y > 9 || y < -4 || z > 24 || z < -8) return 9; let m = 9; for (const b of BOXES) m = min(m, box(x, y, z, b));
  for (let i = 0; i < 2; i++) if (doors[i] < 0.98) { const c = i ? 4.5 : -4.5, s = doors[i] * RUIN.doorH; m = min(m, box(x, y, z, [c - 0.3, c + 0.3, -s, RUIN.doorH - s, -DOOR, DOOR])); }
  for (const [a, b] of SPOTS) m = min(m, max(hypot(x - a, z - b) - 0.32, y - 1.75)); return m;
}
// follows the light through one room. faces: which way every mirror looks. A mirror sends light on the way it faces, wherever that light came from.
export function trace(room, faces) {
  const r = ROOMS[room], path = [], used = new Set(); let i = 0, hit = false;
  while (i >= 0 && !used.has(i)) { used.add(i); const [x0, z0] = r.mirrors[i], [dx, dz] = dirOf(faces[i]); let next = -1, t = 0.35;
    for (; t < 12; t += 0.05) { const x = x0 + dx * t, z = z0 + dz * t; if (hypot(x - r.crystal[0], z - r.crystal[1]) < 0.4) { hit = true; break; } next = r.mirrors.findIndex(([a, b], j) => j !== i && hypot(x - a, z - b) < 0.12); if (next >= 0) break; if (abs(x) > 4 || abs(z) > 4 || r.pillars.some(([a, b]) => abs(x - a) < 0.4 && abs(z - b) < 0.4)) break; }
    const end = next >= 0 ? r.mirrors[next] : [x0 + dx * t, z0 + dz * t]; path.push([x0, z0, ...end]); i = next; }
  return { path, hit };
}
