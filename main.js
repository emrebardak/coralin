// Lagoon: ties the world, the swimmer, the sounds and the buttons together.
import * as S from './sea.js'; import { createView } from './view.js'; import { createLand } from './land.js'; import { createReef } from './reef.js'; import { createFish } from './fish.js'; import { createWreck } from './wreck.js';
import { createShore, createHands, RADIO } from './shore.js'; import { createMotes } from './motes.js'; import { createBook, portrait } from './book.js'; import { makeGuide } from './guide.js'; import { t, LANG, setLang, translatePage } from './lang.js'; import { makeTouch, stick, touch, PHONE } from './touch.js'; import { steady } from './mouse.js';
import { startSound, play, step as footstep, ambience, mute, setMusic, hush, state as soundState } from './sound.js';
const $ = id => document.getElementById(id), body = document.body, { clamp, mix, smooth, hypot, sin, cos, min, max, PI } = S, get = k => { try { return localStorage.getItem('lagoon-' + k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem('lagoon-' + k, v); } catch {} };
const lite = location.hash === '#lite' || (get('detail') ? get('detail') === 'normal' : PHONE), pixel = get('look') === 'real' || location.hash === '#real' ? 0 : 2, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
// icons: one letter per art pixel
const ICONS = { fish: ['..............', '......###.....', '#...#######...', '##.#########..', '###########.#.', '.#############', '###########.#.', '##.#########..', '#...#######...', '......###.....'], sun: ['......##......', '..#...##...#..', '...#......#...', '.....####.....', '....######....', '##.########.##', '...########...', '.............', '##############', '..............', '..##########..'], menu: ['............', '############', '############', '............', '############', '############', '............', '############', '############'], up: ['.....##.....', '....####....', '...######...', '..########..', '.##########.', '....####....', '....####....', '....####....', '....####....'] }; ICONS.down = [...ICONS.up].reverse();
for (const e of document.querySelectorAll('[data-i]')) { const g = ICONS[e.dataset.i], w = g[0].length, p = []; g.forEach((r, y) => { for (const m of r.matchAll(/#+/g)) p.push(`M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`); }); e.setAttribute('viewBox', `0 0 ${w} ${g.length}`); e.style.width = w * 2 + 'px'; e.style.height = g.length * 2 + 'px'; e.innerHTML = `<path d="${p.join('')}"/>`; }
translatePage(); $('langB').textContent = LANG === 'tr' ? 'English' : 'Türkçe'; $('langB').lang = LANG === 'tr' ? 'en' : 'tr';
const oops = e => { console.error(e); $('oops').hidden = false; $('oopsT').textContent = String(e?.message || e); }, load = async n => { $('play').textContent = `${t('Loading')} ${n}%`; await new Promise(r => setTimeout(r)); };

async function boot() {
  await load(5); body.classList.toggle('pixel', !!pixel); const view = await createView($('view'), { lite, pixel }), cam = view.camera, fx = view.fx; if (lite) fx.shadowEvery = 6;
  await load(20); const land = await createLand(view.scene, { lite }); await load(45); const wreck = await createWreck(view.scene, land); await load(55); const reef = await createReef(view.scene, land, wreck, { lite }); await load(65); const fish = createFish(view.scene, reef, { lite });
  await load(72); const shore = await createShore(view.scene, { lite }), hands = createHands(cam, shore), motes = createMotes(view.scene, { lite }), book = createBook(), me = S.spawn(), guide = makeGuide({ me, touch, found: book.found });
  await load(80); reef.update(cam, 1, true); fish.update(0.016, cam, me); await view.warm(); await load(94); $('nPic').src = portrait('clown'); $('nName').textContent = 'Clownfish'; body.classList.add('warm', 'masked'); for (let i = 0; i < 8; i++) { $('new').style.right = 60 + i + 'px'; await new Promise(requestAnimationFrame); } $('new').style.right = ''; body.classList.remove('warm', 'masked');

  // state
  let time = 20, playing = false, paused = false, reading = false, hour = 0, hourTo = 0, drops = 0, holding = false, radio = true, muted = get('mute') === '1', music = get('music') !== '0', rest = null, idle = 0, bob = 0, roll = 0, wasUnder = false, lastSplash = 0, breathAt = 0, exhaled = true, strokeN = 0, stepLeft = 0.6, gullAt = 5, ambAt = 0, sayTill = 0, newTill = 0, warnAt = {}, spot = null, seenAll = book.found.size === book.count;
  const keys = new Set(), live = () => playing && !paused && !reading, restAt = { x: 0, y: 0, z: 0 }, seat = { x: 0, y: 0, z: 0 }, wet = () => S.wave(me.x, me.z, time) - S.ground(me.x, me.z) > 0.02, say = (s, sec = 3.4) => { $('say').textContent = t(s); $('say').classList.add('on'); sayTill = time + sec; };
  const locked = () => document.pointerLockElement === $('view'), grab = () => { if (touch.on || locked()) return; try { $('view').requestPointerLock()?.catch?.(() => {}); } catch {} }, free = () => { if (document.pointerLockElement) document.exitPointerLock(); };
  const turn = (dx, dy, k) => { me.yaw -= dx * k; me.pitch = clamp(me.pitch - dy * k, -1.5, 1.5); if (hypot(dx, dy) > 1) idle = 0; };

  // menus
  const labels = () => { $('play').textContent = t(playing ? 'Continue' : 'Play'); $('soundB').lastElementChild.textContent = t(muted ? 'Off' : 'On'); $('musicB').lastElementChild.textContent = t(music ? 'On' : 'Off'); $('detailB').lastElementChild.textContent = t(lite ? 'Normal' : 'High'); $('lookB').lastElementChild.textContent = t(pixel ? 'Pixel art' : 'Realistic'); };
  const go = () => { startSound().then(() => { mute(muted); setMusic(music); }); playing = true; paused = false; body.classList.add('playing'); body.classList.remove('paused'); grab(); $('view').focus?.(); document.activeElement?.blur?.(); guide.start(false); labels(); }, pause = () => { if (!live()) return; paused = true; keys.clear(); pads.drop(); body.classList.add('paused'); free(); labels(); };
  const openBook = () => { if (!live()) return; reading = true; keys.clear(); pads.drop(); free(); book.draw(); body.classList.add('reading'); $('bClose').focus(); }, closeBook = () => { reading = false; body.classList.remove('reading'); document.activeElement?.blur?.(); grab(); };
  const setMute = v => { muted = v; put('mute', +v); mute(v); labels(); }, setTune = v => { music = v; put('music', +v); setMusic(v); labels(); }, setTime = () => { hourTo = hourTo ? 0 : 1; };
  $('play').onclick = go; $('howB').onclick = () => { go(); guide.start(true); }; $('soundB').onclick = () => setMute(!muted); $('musicB').onclick = () => setTune(!music); $('detailB').onclick = () => { put('detail', lite ? 'high' : 'normal'); location.hash = ''; location.reload(); }; $('lookB').onclick = () => { put('look', pixel ? 'real' : 'pixel'); if (location.hash) location.hash = ''; location.reload(); }; $('langB').onclick = () => setLang(LANG === 'tr' ? 'en' : 'tr'); $('bookB').onclick = openBook; $('bClose').onclick = closeBook; $('hourB').onclick = setTime; $('menuB').onclick = pause;

  // things to do
  const stand = () => { rest = null; fx.rest = 0; }, near = (p, r) => hypot(p.x - me.x, p.z - me.z) < r;
  function lie(kind, x, z, eye, yaw, pitch) { rest = { kind }; Object.assign(restAt, { x, y: S.ground(x, z) + eye, z }); if (yaw !== undefined) { let d = (yaw - me.yaw) % (2 * PI); d = d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; rest.yaw = me.yaw + d; rest.pitch = pitch; } else rest.pitch = pitch; me.vx = me.vz = 0; idle = 0; }
  function sit() { if (rest?.kind === 'sit') lie('lie', me.x, me.z, 0.34, undefined, 0.12); else if (rest) stand(); else if (me.mode === 'walk' && !wet()) lie('sit', me.x, me.z, 0.78, undefined, -0.05); }
  function options() { // what E would do right now
    if (rest) return holding ? ['Sip', sip] : rest.kind === 'bed' ? ['Stand up', stand] : null; if (me.mode !== 'walk') return null;
    if (near(shore.spots.tank, 1.9)) return me.tank ? ['Put the tank back', () => { me.tank = false; shore.tanks[1].visible = true; say('Tank returned. Enjoy the shallows.'); play('pop', 0.5); }] : ['Take a tank', () => { me.tank = true; shore.tanks[1].visible = false; say('You have a tank. The deep is open to you.', 4.5); play('inhale', 0.9, 1, 0, true); }];
    if (near(shore.spots.radio, 1.35)) return [radio ? 'Radio off' : 'Radio on', () => { radio = !radio; play('pop', 0.4); }];
    if (!holding && near(shore.spots.drink, 1.7)) return ['Take a cold drink', () => { holding = true; hands.st.drink = 1; shore.cups[1].visible = false; play('pop', 0.6); }];
    const b = shore.seats.find(b => near(b, 1.5)); if (b) return ['Sunbathe', () => lie('bed', b.x + sin(b.a) * 0.82, b.z + cos(b.a) * 0.82, b.eye, b.a, 0.02)];
    return holding ? ['Sip', sip] : null;
  }
  function sip() { if (!holding || time < sip.next) return; sip.next = time + 1.7; hands.st.sip(); play('pop', 0.35, 1.3); setTimeout(() => { hands.st.drink = max(0, hands.st.drink - 0.2); if (hands.st.drink < 0.05) setTimeout(() => { holding = false; shore.cups[1].visible = true; }, 900); }, 800); } sip.next = 0;
  const use = () => { const o = options(); if (o) { o[1](); idle = 0; } }; $('act').onclick = use; $('sit').onclick = sit;

  // input
  const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'u', KeyC: 'd', KeyQ: 'd', ShiftLeft: 'fast', ShiftRight: 'fast' };
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; if (reading) { if (c === 'KeyB' || c === 'Escape') { e.preventDefault(); closeBook(); } return; } if (paused) { if (c === 'Escape' && !e.repeat) go(); return; } if (!playing) return; if (KEYS[c]) { e.preventDefault(); keys.add(KEYS[c]); idle = 0; return; } if (e.repeat) return; ({ KeyE: use, KeyX: sit, KeyB: openBook, KeyT: setTime, KeyM: () => setMute(!muted), KeyN: () => setTune(!music), KeyH: () => guide.stop(), Escape: pause, KeyP: pause })[c]?.(); });
  addEventListener('keyup', e => { if (KEYS[e.code]) keys.delete(KEYS[e.code]); }); addEventListener('blur', () => keys.clear());
  let drag = false; $('view').addEventListener('mousedown', () => { if (!live() || touch.on) return; if (!locked()) { drag = true; grab(); } else if (holding) sip(); }); addEventListener('mouseup', () => { drag = false; });
  const hand = steady(); addEventListener('mousemove', e => { if (!live() || !(locked() || drag) || touch.on) return; const m = hand.take(e.movementX, e.movementY, e.timeStamp); if (m) turn(...m, 0.0021); });
  let wasLocked = false; document.addEventListener('pointerlockchange', () => { const l = locked(); hand.reset(); if (wasLocked && !l) pause(); wasLocked = l; }); // Esc leaves the mouse, and that opens the menu
  document.addEventListener('visibilitychange', () => { hush(document.hidden); if (document.hidden) pause(); });
  const pads = makeTouch({ view: $('view'), active: live, look: (x, y) => turn(x, y, 0.0056) }); $('view').addEventListener('webglcontextlost', e => { e.preventDefault(); oops(Error('The graphics chip stopped. Please reload the page.')); });

  // one step of the game
  const dir = { x: 0, y: 0, z: 0 };
  function advance(dt) {
    time += dt; if (hour !== hourTo) { hour = clamp(hour + Math.sign(hourTo - hour) * dt / 5); view.setHour(hour); }
    const on = live(), w = { f: on ? keys.has('f') - keys.has('b') - stick.y : 0, s: on ? keys.has('r') - keys.has('l') + stick.x : 0, up: on ? ((keys.has('u') || touch.up) - (keys.has('d') || touch.down)) : 0, fast: on && (keys.has('fast') || hypot(stick.x, stick.y) > 0.97 && me.mode === 'walk' && !wet()) };
    if (playing && (!paused || me.mode === 'swim')) {
      if (rest && hypot(w.f, w.s) + max(0, w.up) > 0.3) stand();
      if (!rest) { const x0 = me.x, z0 = me.z; S.step(me, w, dt, time, shore.bump); if (me.mode === 'walk') { const d = hypot(me.x - x0, me.z - z0); bob += d * 4; stepLeft -= d; if (stepLeft < 0) { stepLeft = 0.8; const deep = S.wave(me.x, me.z, time) - S.ground(me.x, me.z); if (deep > 0.06) { play('swim', 0.22 + 0.2 * clamp(deep), 1.1); if (deep > 0.15) motes.splash(me.x, S.wave(me.x, me.z, time), me.z, 0.25); } else footstep(0.5); } } }
      else if (rest.yaw !== undefined || rest.pitch !== undefined) { const k = 1 - Math.exp(-dt * 3); if (rest.yaw !== undefined) me.yaw += (rest.yaw - me.yaw) * k; me.pitch += (rest.pitch - me.pitch) * k; if ((rest.turned = (rest.turned || 0) + dt) > 1.3 || idle === 0 && rest.turned > 0.3) rest.yaw = rest.pitch = undefined; }
      if (holding && me.mode === 'swim') { holding = false; shore.cups[1].visible = true; }
    }
    idle += dt; for (const a of ['x', 'y', 'z']) seat[a] += ((rest ? restAt[a] - me[a] : 0) - seat[a]) * (1 - Math.exp(-dt * 3.2)); // the eye glides to the seat and back, never cuts
    fx.rest += ((rest && rest.kind !== 'sit' && idle > 7 ? 0.55 : 0) - fx.rest) * min(1, dt * (idle > 7 ? 0.5 : 5));
    // camera
    if (playing) {
      const swim = me.mode === 'swim', calm = still ? 0 : 1, v = hypot(me.vx, me.vy, me.vz), side = me.vx * cos(me.yaw) - me.vz * sin(me.yaw); roll += ((swim ? -side * 0.035 : 0) - roll) * min(1, dt * 3); const b = swim ? 0.02 * sin(time * 0.9) : -Math.abs(sin(bob * 0.5)) * 0.035 * min(1, v);
      cam.position.set(me.x + seat.x, me.y + b * calm + seat.y, me.z + seat.z); cam.rotation.set(me.pitch + (swim ? 0.008 * sin(time * 0.7) * calm : 0), me.yaw + (swim ? 0.006 * sin(time * 0.53) * calm : 0), roll * calm * (pixel ? 0 : 1));
    } else { const a = time * 0.05; cam.position.set(TITLE[0] + 1.5 * sin(a), S.wave(TITLE[0], TITLE[2], time) * 0.55 + TITLE[1], TITLE[2] + 0.8 * cos(a)); cam.rotation.set(TITLE[4], TITLE[3] + 0.12 * sin(a * 1.3), 0.01 * sin(time * 0.5)); }
    cam.updateMatrixWorld(); const e = cam.position, under = e.y < S.wave(e.x, e.z, time); dir.x = -sin(me.yaw) * cos(me.pitch); dir.y = sin(me.pitch); dir.z = -cos(me.yaw) * cos(me.pitch);
    // water on the glass, splashes, breath
    if (playing && under !== wasUnder) { if (time - lastSplash > 0.9) { const k = clamp(hypot(me.vx, me.vy, me.vz) / 3, 0.3, 1); play('splash', under ? 0.5 * k : 0.28 * k, under ? 0.9 : 1.15); motes.splash(e.x + dir.x * 0.5, S.wave(e.x, e.z, time), e.z + dir.z * 0.5, k * (under ? 1 : 0.4)); if (under) play('bubbles', 0.5, 1, 0, true); lastSplash = time; } if (!under) drops = 1; } wasUnder = under; drops = under ? 0 : max(0, drops - dt / 1.9); fx.drops = drops * drops; fx.mask += ((me.tank && playing && me.mode === 'swim' ? 1 : 0) - fx.mask) * min(1, dt * 3);
    if (playing && under) { if (time > breathAt) { breathAt = time + (me.tank ? 4.8 : 6 + Math.random() * 3); exhaled = false; if (me.tank) play('inhale', 0.4, 0.9, 0, true); } if (!exhaled && time > breathAt - (me.tank ? 3 : 5)) { exhaled = true; motes.breath(e, dir, me.tank ? 16 : 5); play('bubbles', me.tank ? 0.42 : 0.16, me.tank ? 1 : 1.25, 0, true); } }
    const sn = Math.floor(me.stroke * 0.5 + 0.7); if (sn !== strokeN) { strokeN = sn; if (live() && me.mode === 'swim' && hypot(me.vx, me.vz) > 0.8) play('swim', under ? 0.12 : 0.34, under ? 0.6 : 1, 0, under); }
    motes.update(dt, time, e, view.rows / 2 / Math.tan(cam.fov * PI / 360)); reef.update(cam, 1); const seen = fish.update(dt, cam, me); shore.update(time, dt, view.now.k); hands.update(dt, time, me, !!rest || !playing, holding && playing); guide.update(live() ? dt : 0);
    // the book
    const page = live() ? book.watch(seen || {}, dt) : null; if (page) { $('nPic').src = portrait(page[0]); $('nName').textContent = t(page[1]); $('new').classList.add('on'); newTill = time + 4; play('pop', 0.5, 1.1, 0, true); if (book.found.size === book.count && !seenAll) { seenAll = true; setTimeout(() => say('Every animal found. The whole reef knows you now.', 6), 4200); } }
    if (newTill && time > newTill) { newTill = 0; $('new').classList.remove('on'); } if (sayTill && time > sayTill) { sayTill = 0; $('say').classList.remove('on'); }
    if (live() && me.blocked && time > (warnAt[me.blocked] || 0)) { warnAt[me.blocked] = time + 12; say({ deep: 'You need a tank to go deeper. Take one beside the bar.', air: 'Out of breath. The water carries you up.', edge: 'The current turns you back here.' }[me.blocked], 4); }
    if (time > ambAt) { ambAt = time + 0.1; const d = S.coast(e.x, e.z), r = hypot(e.x - RADIO.x, e.z - RADIO.z); ambience({ under, shore: 0.35 + 0.6 * smooth(60, 4, d) * smooth(-26, 0, d), radio: radio ? 0.75 * clamp(1 - r / 24) ** 2 : 0, deep: smooth(6, 24, -e.y) }); hud(under); }
    if (time > gullAt) { gullAt = time + 8 + Math.random() * 16; if (!under && S.coast(e.x, e.z) < 60) play('gull', 0.1 + Math.random() * 0.16, 1, Math.random() * 1.6 - 0.8); }
  }
  function hud(under) {
    if (!live()) return; const d = max(0, -cam.position.y), swim = me.mode === 'swim'; $('depth').classList.toggle('off', !swim); body.classList.toggle('masked', fx.mask > 0.5); $('dNum').textContent = d < 10 ? d.toFixed(1) : d.toFixed(0); $('air').classList.toggle('on', !me.tank && swim && (under || me.air < S.BREATH * 0.95)); $('air').classList.toggle('low', me.air < 10); $('air').style.setProperty('--a', me.air / S.BREATH);
    const o = options(), a = $('act'); a.hidden = !o; if (o) { const s = t(o[0]); if (a.lastElementChild.textContent !== s) a.lastElementChild.textContent = s; } const can = rest ? rest.kind !== 'bed' || holding : me.mode === 'walk' && !wet() && !o && hypot(me.vx, me.vz) < 0.3 && idle > 0.6; $('sit').hidden = !can; if (can) $('sit').lastElementChild.textContent = t(rest ? rest.kind === 'sit' ? 'Lie down' : 'Stand up' : 'Sit');
  }
  const TITLE = [1.5, 0.1, -47, 0.25, -0.05];

  // keep it smooth: fewer pixels when frames are slow, more again when there is room
  const top = min(devicePixelRatio || 1, lite ? 1.3 : 1.5), low = lite ? 0.55 : 0.5; let sum = 0, n = 0, calmFor = 0, last = 0, avg = 16; view.ratio = min(top, lite ? 1 : +get('ratio') || 1);
  function pace(ms) { if (ms > 250 || pixel) return; sum += ms; if (++n < 45) return; avg = sum / n; sum = n = 0; if (avg > 19.5 && view.ratio > low) { view.ratio = max(low, view.ratio * (avg > 30 ? 0.78 : 0.9)); calmFor = 0; put('ratio', view.ratio); } else if (avg < 17.2 && view.ratio < top && ++calmFor > 12) { calmFor = -20; view.ratio = min(top, view.ratio * 1.08); put('ratio', view.ratio); } }
  // 60 pictures a second are enough: on a 165 Hz screen this is a third of the heat
  const STEP = 1000 / 60; let hold = false, due = 0; const loop = now => { requestAnimationFrame(loop); if (hold || now < due - 3) return; const wait = playing && !paused ? STEP : STEP * 2; due = max(due + wait, now - wait); const ms = now - last; last = now; if (reading) return; advance(clamp(ms / 1000, 0.001, 0.05)); view.render(time); pace(ms); };
  window.game = { me, view, S, shore, hands, reef, fish, book, guide, motes, soundState, get info() { return { avg, ratio: view.ratio, rest: rest?.kind, holding, radio, hour, playing, paused, reading, calls: view.renderer.info.render.calls, tris: view.renderer.info.render.triangles }; }, set hold(v) { hold = v; }, look(x, y, z, yaw, pitch) { hold = true; $('menu').style.display = 'none'; cam.position.set(x, y, z); cam.rotation.set(pitch, yaw, 0); }, frame(k = 1) { for (let i = 0; i < k; i++) { time += 1 / 60; cam.updateMatrixWorld(); reef.update(cam, 1, true); fish.update(1 / 60, cam, me); motes.update(1 / 60, time, cam.position, 700); shore.update(time, 1 / 60, view.now.k); hands.hands.visible = false; view.render(time); } }, go(x, y, z, yaw, pitch) { hold = false; rest = null; seat.x = seat.y = seat.z = 0; Object.assign(me, { x, y, z, yaw, pitch, vx: 0, vy: 0, vz: 0, mode: y < 1 && S.out(x, z) > 6 ? 'swim' : 'walk' }); } };
  advance(0.016); reef.update(cam, 1, true); view.render(time); labels(); $('play').disabled = false; body.classList.add('ready'); requestAnimationFrame(loop);
}
boot().catch(oops);
