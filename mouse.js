// Browsers now and then report one false, huge mouse move while the mouse is captured, and the view jumps.
// A real fast turn grows over several reports; a false one stands alone. So a report far above its neighbours waits for a second one that agrees, and only then counts.
export function steady() {
  let usual = 0, ox = 0, oy = 0, last = 0;
  return { reset() { usual = ox = oy = 0; }, take(x, y, now = last + 8) { // returns [x, y] to turn by, or null while the report waits
    if (now - last > 60) usual = ox = oy = 0; last = now; const l = Math.hypot(x, y), o = Math.hypot(ox, oy); let hx = 0, hy = 0;
    if (l > 60 && l > usual * 4 + 40) { if (!(o && x * ox + y * oy > 0.5 * l * o && l < 3 * o)) { ox = x; oy = y; return null; } hx = ox; hy = oy; } else if (o && l > 40 && x * ox + y * oy > 0.5 * l * o) { hx = ox; hy = oy; } // the turn goes on, so the one that waited was real
    ox = oy = 0; usual += (l - usual) * 0.35; const X = x + hx, Y = y + hy, k = Math.min(1, 260 / (Math.hypot(X, Y) || 1)); return [X * k, Y * k]; } };
}
