// The slow calendar of the place. Real days count, and a day played in the game counts as a third of one.
const KEY = 'lagoon-days', read = k => { try { return localStorage.getItem(k); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
let played = Math.max(0, +read(KEY) || 0), kept = played;
export const days = { get now() { return Date.now() / 864e5 + played; }, pass(d) { played += d / 3; if (played - kept > 0.02) write(KEY, kept = played); } };
export const load = k => { try { return JSON.parse(read(k)); } catch { return null; } }, store = (k, v) => write(k, JSON.stringify(v));
