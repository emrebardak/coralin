// npm test : false jumps are dropped, real turns are kept
import assert from 'node:assert/strict'; import { steady } from '../src/player/mouse.js'; const run = l => { const m = steady(); let t = 0; return l.map(([x, y, gap = 8]) => m.take(x, y, t += gap)).reduce((s, r) => s + (r ? Math.hypot(...r) : 0), 0); };
assert(run([[3, 0], [4, 1], [-900, 300], [4, 0], [3, 1]]) < 20, 'one false jump'); assert(run([[0, 0], [600, 0], [0, 0], [-600, 0], [1, 0]]) < 5, 'a jump there and back');
assert(run([[60, 0], [90, 0], [100, 0], [90, 0], [700, 0, 500], [2, 0]]) < 345, 'a false jump after a rest, soon after a fast turn');
assert(run([[2, 0], [9, 0], [25, 1], [55, 2], [90, 3], [120, 3], [110, 2], [60, 1], [20, 0]]) > 480, 'a fast turn that speeds up'); assert(run([[1, 0], [130, 0], [120, 0], [135, 0], [120, 0]]) > 500, 'a sudden flick keeps all of its reports'); console.log('ok   mouse');
