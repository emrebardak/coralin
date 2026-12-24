// Phone and tablet controls: the left thumb moves, the right thumb looks, buttons do the rest.
const $ = id => document.getElementById(id), { min, max, hypot } = Math;
export const PHONE = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
export const stick = { x: 0, y: 0 }, touch = { on: PHONE, up: false, down: false };
const mode = v => { touch.on = v; document.body.classList.toggle('touch', v); }; mode(touch.on);
addEventListener('pointerdown', e => { const t = e.pointerType !== 'mouse'; if (t !== touch.on) mode(t); }, true); // a laptop with a touch screen can switch at any time
export function makeTouch({ view, active, look }) {
  const pad = $('pad'), nub = pad.firstElementChild, R = 54; let walk = null, turn = null;
  view.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || !active()) return; e.preventDefault(); view.setPointerCapture(e.pointerId); if (!walk && e.clientX < innerWidth * 0.45) { walk = { id: e.pointerId, x: max(R + 14, e.clientX), y: min(innerHeight - R - 14, e.clientY) }; pad.style.transform = `translate(${walk.x}px,${walk.y}px)`; pad.classList.add('on'); } else if (!turn) turn = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  view.addEventListener('pointermove', e => { if (walk?.id === e.pointerId) { let x = (e.clientX - walk.x) / R, y = (e.clientY - walk.y) / R; const l = max(1, hypot(x, y)); x /= l; y /= l; const dead = hypot(x, y) < 0.14; stick.x = dead ? 0 : x; stick.y = dead ? 0 : y; nub.style.transform = `translate(${x * R}px,${y * R}px)`; } else if (turn?.id === e.pointerId) { look(e.clientX - turn.x, e.clientY - turn.y); turn.x = e.clientX; turn.y = e.clientY; } });
  const drop = () => { walk = turn = null; stick.x = stick.y = 0; touch.up = touch.down = false; pad.classList.remove('on'); nub.style.transform = ''; }; for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, e => { if (walk?.id === e.pointerId) { walk = null; stick.x = stick.y = 0; pad.classList.remove('on'); nub.style.transform = ''; } if (turn?.id === e.pointerId) turn = null; }); addEventListener('blur', drop);
  for (const [id, k] of [['tUp', 'up'], ['tDown', 'down']]) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); touch[k] = true; b.classList.add('down'); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { touch[k] = false; b.classList.remove('down'); }); }
  addEventListener('contextmenu', e => { if (touch.on) e.preventDefault(); }); return { drop };
}
