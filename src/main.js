import * as THREE from 'three';
import { C, Model } from './kit.js';
import { shared } from './materials.js';
import { Train, FLOOR, GLASS } from './train.js';
import { underground } from './underground.js';
import { world } from './world.js';
import { Sound } from './audio.js';
import { Crowd } from './crowd.js';
import { CAST, Person } from './people.js';
import { PLAT, DECK, DOOR, nook, byDoor, booth, BOOTH, off, platFree, carFree, rise, onStairs, atLift, LIFT, aisleOf, pathIn, pathOut, follow, route, tread } from './nav.js';
import { Hoardings, ADS } from './ads.js';
import { Led, ScreenLed } from './led.js';
import { MW, MH, STOPS, mapCanvas, spot } from './map.js';
import { NAME, FULL, STATIONS } from './name.js';
import { ground } from './south.js';
import { connect, runLifts, openness } from './lifts.js';
import { moveDoors, TOWARDS } from './lift.js';
import { STATION_A, STATION_B, STOP_S, BELOW, TOTAL2, AQUA, len, mod, ahead, apart, bend, isTeal, lineOf, TOTAL3, at, daylight, height, smooth } from './path.js';
const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), num = (k, d) => Q.has(k) ? +Q.get(k) : d;
document.title = `${NAME}, the ${FULL}`; $('logo').textContent = NAME; $('full').textContent = `The ${FULL} runs three very small metro lines. The red one goes under the river and over the rooftops, the teal one runs from a snowy mountain to an airport in the sea, and the yellow one joins a park full of lanterns to a pond full of frogs. You can get off whenever the doors are open.`;
await Promise.all([document.fonts.load('400 40px Bungee'), document.fonts.load('800 40px Rubik'), document.fonts.load('700 40px Rubik'), document.fonts.load('400 40px Caprasimo'), document.fonts.load('400 40px "Young Serif"')]);

// let the page draw and answer clicks between the big jobs
const breathe = () => new Promise((r) => setTimeout(r));
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), mirrorScene = new THREE.Scene(); scene.background = new THREE.Color(C.sky); scene.fog = new THREE.Fog('#b9e8f5', 140, 720); mirrorScene.background = new THREE.Color('#000');
const cam = new THREE.PerspectiveCamera(68, 1, 0.09, 1600);
scene.add(new THREE.HemisphereLight('#f1f5fb', '#e6dccb', 2.15));
const sun = new THREE.DirectionalLight('#fff0cf', 1.75), SUN = new THREE.Vector3(0.62, 0.8, 0.5).normalize(); sun.castShadow = true; sun.shadow.radius = 2.2; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.06; sun.shadow.bias = -0.0004; sun.shadow.camera.near = 1; sun.shadow.camera.far = 420; scene.add(sun, sun.target);
const refl = { tex: { value: null }, res: { value: new THREE.Vector2() } }, rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); refl.tex.value = rt.texture;
const arrivals = Array.from({ length: STOP_S.length }, () => new Led()), ads = new Hoardings(renderer); await breathe(); const trains = ['red', 'red', 'teal', 'teal', 'teal', 'teal', 'yellow', 'yellow', 'yellow'].map((l) => new Train(scene, mirrorScene, refl, l)); await breathe(); const under = underground(scene, ads, arrivals); await breathe(); const town = world(scene, ads, arrivals), sound = new Sound(); await breathe();
const soilM = new Model(), soil = (() => { const n = 5, cs = ['#7a4d3b', '#8a5a44', '#9a6950', '#7f523f', '#93624a']; for (let k = 0; k < n; k++) { const q = new THREE.CylinderGeometry(1, 1, 1 / n, 72, 1, true); soilM.add(q, cs[k], new THREE.Matrix4().makeTranslation(0, (k + 0.5) / n - 1, 0)); } const m = soilM.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }), false, false); m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; scene.add(m); return m; })();

// ── the timetable ──
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, VMAX = 11.5, ACC = 1.15;
// a stop is a platform. Gull Landing has one for each direction, and Upper Kettle has one for each line.
// The last item is the announcement for arriving there, when it is not simply the station's own.
const stops = [['a', 22], ['b', 21], ['b', 3, 'b2'], ['c', 4], ['d', 5], ['c', 6], ['b', 7, 'b2'], ['e', 8], ['a', 9, 'a2'], ['f', 10], ['a', 11, 'a2'], ['e', 2], ['g', 1], ['h', 14], ['e', 15, 'e2'], ['i', 16], ['j', 17], ['k', 18], ['j', 19], ['i', 20], ['e', 13, 'e2'], ['e', 0, 'e3'], ['j', 12, 'j2']].map(([id, then, here = id], i) => ({ s: STOP_S[i], id, then, here, name: STATIONS[id] })), same = (a, b) => lineOf(a) === lineOf(b), FIRST = { red: 0, teal: 2, yellow: 6 }, FLEET = { teal: TOTAL2 / 4, yellow: TOTAL3 / 3 };
connect(PLAT);
const nextAt = (s) => stops.reduce((b, q, i) => same(q.s, s) && (b < 0 || ahead(s, q.s) < ahead(s, stops[b].s)) ? i : b, -1);
trains.forEach((t, i) => Object.assign(t, i ? { s: 640, v: 11, next: 1, state: 'run', clock: 0 } : { s: STATION_A, next: 0, state: 'dwell', clock: 0 }));
const place = (t, s, at_) => { const k = FIRST[t.line], n = trains.filter((q) => q.line === t.line); n.forEach((q, i) => { q.s = mod(s + ((i - n.indexOf(t) + n.length) % n.length) * FLEET[t.line]); if (q !== t || at_ === undefined) Object.assign(q, { next: nextAt(q.s), state: 'run', clock: 0, v: 9 }); else Object.assign(q, { next: at_, state: 'dwell', clock: 6, held: 0, v: 0 }); }); };
place(trains[2], STOP_S[2], 2); place(trains[6], STOP_S[14], 14);
trains.forEach((t, i) => ads.hangTrain(t, i === 0)); await breathe();
const crowd = new Crowd(scene, mirrorScene, trains);
const mine = (t) => me.where !== 'plat' && me.train === t, here = (t) => me.where === 'plat' && me.st === t.next;
function drive(t, dt) {
  const stop = stops[t.next], was = t.clock, hit = (k) => was < k && t.clock >= k;
  if (t.state === 'dwell') {
    // the doors wait for anyone in the doorway, but only for so long
    const held = t.clock > 9 && t.clock < 9.5 && t.held < 5 && (crowd.crossing(t) || (me.gate === t && me.path.some((p) => p.swap))); if (held) t.held += dt; else t.clock += dt;
    t.v = 0; t.setBoard(`This stop is ${stop.name}`); t.open = smooth(0.8, 2, t.clock) * (1 - smooth(10, 11.2, t.clock));
    const heard = mine(t) || here(t); if (hit(0.6) && heard) sound.chime(true); if (hit(2)) crowd.dock(t, t.next); if (hit(9.6)) { crowd.close(t); if (heard) sound.chime(false); }
    if (t.clock > 12.4) { t.state = 'run'; t.next = stop.then; if (mine(t)) sound.say(`next-${stops[t.next].id}`); }
  } else {
    const d = ahead(t.s, stop.s), slow = t.line !== 'red' ? ([-24, 0, 20, 40, 58].some((o) => bend(t.s + o)) ? 9.5 : [-24, 0, 30, 50].some((o) => bend(t.s + o)) ? 12.5 : 15.5) : t.s > AQUA[0] - 22 && t.s < AQUA[1] + 6 ? 5.5 : VMAX, gap = Math.min(...trains.filter((q) => q !== t && q.line === t.line).map((q) => ahead(t.s, q.s))) - 73;
    t.setBoard(`Next stop is ${stop.name}`); if (!t.told && d < 95) { t.told = true; if (mine(t)) sound.say(`here-${stop.here}`); if (here(t)) sound.say(`to-${stops[stop.then].id}`, t.next); }
    const want = Math.min(slow, Math.sqrt(2 * ACC * 0.8 * Math.max(d - 0.02, 0)) + 0.05, Math.sqrt(Math.max(0, gap) * 1.6)); t.v += Math.max(-ACC * 1.6 * dt, Math.min(ACC * dt, want - t.v)); t.v = Math.max(gap < 1 ? 0 : 0.05, t.v);
    if (d < 0.06 || d > len(t.s) - 2) { t.s = stop.s; t.v = 0; t.state = 'dwell'; t.clock = 0; t.held = 0; t.told = false; } else t.s = mod(t.s + t.v * dt);
  }
}
const pill = new ScreenLed($('led'), innerWidth < 720 ? 84 : 104); let said = ''; const say = (t) => { if (t !== said) { $('board').querySelector('span').textContent = said = t; pill.set(t); } };
const docked = (st) => trains.find((t) => t.state === 'dwell' && t.next === st && t.open > 0.75);
const wait = (st) => Math.min(...trains.filter((t) => same(t.s, stops[st].s)).map((t) => { let k = t.state === 'dwell' ? stops[t.next].then : t.next, n = 0; while (k !== st) { k = stops[k].then; n++; } return ahead(t.s, stops[st].s) / 9.4 + (t.state === 'dwell' ? 8 : 0) + n * 13; }));

// ── where you are ──
// me.where is 'seat', 'car' (standing) or 'plat'. x and z are in the car's or the station's own frame.
const find = (t, c, x, z) => t.seats.reduce((a, b) => { const d = (q) => (q.car === c ? 0 : 99) + Math.hypot(q.x - x, q.z - z); return d(b) < d(a) ? b : a; });
const me = { where: 'seat', train: trains[0], car: 1, st: 0, seat: null, x: 0, z: 0, path: [], head: 0, gate: null, step: 0, dx: 0, dz: 0 }, self = new Person({ ...CAST.find((c) => c.id === (Q.get('me') || 'shrimp')), leg: 0.86, prop: null, wear: 'shrimp' }, { seed: 5 }); mirrorScene.add(self.mirror);
let above = false, yaw = 0.95, pitch = -0.04, tyaw = yaw, tpitch = pitch; const eye = new THREE.Vector3(), aim = new THREE.Vector3(), orbit = { yaw: -0.75, pitch: 0.62, dist: 62 }; let cut = 0;
const SIT = FLOOR + 1.3, STAND = 1.58, ev = new THREE.Vector3(), vel = { x: 0, z: 0 }; let spin = 0;
function goal(v) { if (me.where === 'seat') { const q = me.seat; return v.set(q.x + Math.cos(q.yaw) * 0.06, SIT, q.z + Math.sin(q.yaw) * 0.06 - (Math.abs(q.z) > 1.3 ? Math.sign(q.z) * 0.08 : 0)); } return v.set(me.x + me.dx, (me.where === 'car' ? FLOOR : DECK + rise(me.st, me.x, me.z)) + STAND + (calm ? 0 : Math.sin(me.step * 6.4) * 0.014), me.z + me.dz); }
const face = (a) => { while (a - yaw > Math.PI) a -= 2 * Math.PI; while (a - yaw < -Math.PI) a += 2 * Math.PI; tyaw = a; tpitch = -0.04; };
function sit(q) { me.where = 'seat'; me.train = q.train; me.car = q.car; me.seat = crowd.reserved = q; me.x = q.x; me.z = q.z; me.path = []; me.gate = null; face(q.yaw + (Math.abs(Math.abs(q.yaw) - Math.PI / 2) < 0.1 ? 0 : (q.z > 0 ? 1 : -1) * (Math.cos(q.yaw) > 0 ? 0.9 : -0.9))); }
function stand() { if (me.where !== 'seat') return; const a = aisleOf(me.seat); me.where = 'car'; me.x = a[0]; me.z = 0; me.seat = null; }
me.swap = (p) => { const o = off(p.car); if (p.swap === 'plat') { eye.x += o; me.where = 'plat'; me.st = me.train.next; crowd.reserved = null; sound.say(`off-${stops[me.st].id}`, me.st); } else { eye.x -= o; me.where = 'car'; me.train = me.gate || docked(me.st); me.car = p.car; sound.say(`on-${stops[stops[me.st].then].id}`); } };
// at the top or bottom of the stairs you pass from one platform's frame to the other's, and nothing you see moves
function change(to) { const { k, sum, up } = PLAT[me.st].stairs; me.st = to; me.x = k - me.x; me.z = sum - me.z; me.dx = -me.dx; me.dz = -me.dz; vel.x = -vel.x; vel.z = -vel.z; eye.x = k - eye.x; eye.z = sum - eye.z; eye.y -= up; ev.x = -ev.x; ev.z = -ev.z; yaw += Math.PI; tyaw += Math.PI; me.head += Math.PI; if (me.path.length) { me.path = [{ x: me.x, z: PLAT[to].stairs.z0 - 1.6 }]; me.left = 1e9; } }
function stairs() { const q = me.where === 'plat' && PLAT[me.st].stairs; if (q && me.z > q.link && onStairs(me.st, me.x, me.z)) change(q.to); }
// You ride the lift like everybody else. If it goes to more than one place, it asks you first.
const floors = $('floors'), trip = { st: 0, inside: false, near: false, door: false, to: null, move(st) { me.st = st; me.path = []; me.rode = true; trip.st = st; trip.to = null; } };
function ride_(dt) {
  const at_ = me.where === 'plat' && PLAT[me.st].lift, ins = !!at_ && atLift(me.st, me.x, me.z); if (!ins) { me.rode = false; trip.to = null; } trip.st = me.where === 'plat' ? me.st : -1; trip.inside = ins && !me.rode; trip.near = !!at_ && Math.hypot(me.x - LIFT, me.z - 5.5) < 2.4; trip.door = !!at_ && !ins && Math.abs(me.x - LIFT) < 1 && me.z > 4.75;
  if (trip.inside && trip.to === null && at_.length === 1) trip.to = at_[0];
  const ask = trip.inside && trip.to === null && at_.length > 1; if (ask && floors.hidden) floors.replaceChildren(Object.assign(document.createElement('p'), { textContent: 'Where would you like to go?' }), ...at_.map((st) => { const b = document.createElement('button'); b.textContent = `Trains to ${TOWARDS[st]}`; b.className = lineOf(stops[st].s); b.onclick = () => { trip.to = st; }; return b; })); floors.hidden = !ask;
  runLifts(dt, trip, () => sound.chime(true)); moveDoors();
}
const doorShut = () => me.where === 'plat' && PLAT[me.st].lift && openness(me.st) < 0.8, inCabin = (z) => z > 5.3;
const PACE = () => me.run || keys.Shift ? 5.4 : 2.7;
function go(path, done, gate = null) { me.path = path; me.late = 0; me.left = 1e9; me.done = done || (() => {}); me.gate = gate; }
function getOff(to) { const t = me.train; if (!(t.state === 'dwell' && t.open > 0.75)) return; stand(); const p = pathOut([me.x, 0], me.car, to, me.train.next); go(p, null, t); }
function getOn(q) { const t = docked(me.st); if (!t) return; if (!q) { const car = [0, 1, 2].reduce((a, c) => Math.abs(off(c) - me.x) < Math.abs(off(a) - me.x) ? c : a); return go(pathIn([me.x, me.z], car, null, me.st), null, t); } crowd.reserved = q; go(pathIn([me.x, me.z], q.car, aisleOf(q), me.st), () => sit(q), t); }
function toSeat(q) { q = crowd.scoot(q); if (me.where === 'plat') return getOn(q); if (q.car !== me.car) return; if (me.where === 'seat' && Math.hypot(q.x - me.x, q.z - me.z) < 2.6) return sit(q); stand(); crowd.reserved = q; const a = aisleOf(q); go([{ x: me.x, z: 0 }, { x: a[0], z: 0 }], () => sit(q)); }
$('go').onclick = () => { if (above) setAbove(false); me.where === 'plat' ? getOn() : getOff(); };
// tips the camera up when there is a mountain in the way
let lift_ = 0; function clearPitch(v) { let p = orbit.pitch; if (v.z > 330) for (; p < 1.42; p += 0.04) { let ok = true; for (let k = 1; k <= 12 && ok; k++) { const d = orbit.dist * k / 12, h = Math.cos(p) * d; if (v.y + Math.sin(p) * d < ground.y(v.x + Math.sin(orbit.yaw) * h, v.z + Math.cos(orbit.yaw) * h) + 3) ok = false; } if (ok) break; } const want = p - orbit.pitch; lift_ = Q.has('still') || cutNow ? want : lift_ + (want - lift_) * 0.12; cutNow = false; return Math.min(1.42, orbit.pitch + lift_); }
let cutNow = true;
function setAbove(v) { cutNow = true;  above = v; $('above').textContent = v ? (me.where === 'plat' ? 'Back to the platform' : 'Back to the train') : 'From above'; hover = null; }
$('above').onclick = () => setAbove(!above);
const ride = () => { document.body.classList.add('riding'); $('intro').inert = true; $('hud').inert = false; sound.start(); $('view').focus(); sound.say('welcome'); }; $('ride').onclick = ride;
{ const b = $('horn'), off_ = () => sound.horn(false); b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); sound.horn(); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur', 'keyup']) b.addEventListener(k, off_); b.addEventListener('keydown', (e) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) sound.horn(); }); } const mute = () => { const m = !sound.muted; sound.mute(m); $('mute').textContent = m ? 'Sound on' : 'Sound off'; }; $('mute').onclick = mute;
const keys = {}; addEventListener('keydown', (e) => { if ($('atlas').open || e.metaKey || e.ctrlKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = 1; if (e.repeat) return; if (k === 'h') sound.horn(); if (k === 'm') mute(); if (k === 'v') setAbove(!above); if (k === 'e') $('go').click(); }); addEventListener('keyup', (e) => { if (e.key.toLowerCase() === 'h') sound.horn(false); keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = 0; }); addEventListener('blur', () => { sound.horn(false); for (const k in keys) keys[k] = 0; });

// ── pointing ──
const el = $('view'), ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), ptrs = new Map(), inv = new THREE.Matrix4(), lr = new THREE.Ray(), hitP = new THREE.Vector3(); let moved = 0, pinch = 0, hover = null, bubble = null;
const base = () => me.where === 'plat' ? crowd.plats[me.st].matrix : me.train.cars[me.car].g.matrix;
// what is under the pointer: a passenger, a free seat, or somewhere to walk
function target(e) {
  if (above) return null; ptr.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ptr, cam);
  const t = me.where === 'plat' ? docked(me.st) : me.train, picks = t ? t.pick.filter((p) => p.userData.seat !== me.seat && (me.where === 'plat' || p.userData.seat.car === me.car)) : [];
  if (me.where !== 'plat') { const w = ray.intersectObject(me.train.cars[me.car].map, false)[0]; if (w && w.distance < 5) { const o = crowd.hit(ray.ray); if (!o || o.far > w.distance) return { map: true }; } }
  for (const p of picks) p.visible = true; const h = ray.intersectObjects(picks, false).find((i) => i.distance > 0.35 && i.distance < 16); for (const p of picks) p.visible = false;
  const who = crowd.hit(ray.ray); if (who && (!h || who.far < h.distance + 0.7)) return { who: who.o };
  if (h) { const q = h.object.userData.seat, o = crowd.used(q); return o ? { who: o } : { seat: q }; }
  lr.copy(ray.ray).applyMatrix4(inv.copy(base()).invert());
  // a click on a window takes you to the nearest place where you can press your face against it
  if (me.where === 'car' && lr.direction.z) { const e = Math.sign(lr.direction.z), k = (e * 1.72 - lr.origin.z) / lr.direction.z, X = lr.origin.x + lr.direction.x * k, Y = lr.origin.y + lr.direction.y * k; if (k > 0 && Y > 1.95 && Y < 3.5 && Math.abs(X) < 7.5 && !(e > 0 && me.train.open > 0.2)) { const x = [-DOOR[1], -BOOTH, BOOTH, DOOR[1]].reduce((a, b) => Math.abs(b - X) < Math.abs(a - X) ? b : a); return { walk: [x, e * 1.5] }; } } if (lr.direction.y > -0.02) return null; const y = me.where === 'plat' ? DECK : FLOOR; lr.at((y - lr.origin.y) / lr.direction.y, hitP); const { x, z } = hitP;
  if (me.where === 'plat' && PLAT[me.st].lift !== undefined) { const p = lr.intersectBox(CAGE, V); if (p && p.distanceTo(lr.origin) < 30) return { lift: true }; }
  if (me.where === 'plat' && PLAT[me.st].stairs) { const q = PLAT[me.st].stairs; const a = q.z0 + 0.7, climb = (q.x0 + q.x1) / 2, P = lr.origin, D = lr.direction;
    // feel along the ray for the flight itself, or the gate over it
    for (let t = 0.4; t < 45; t += 0.12) { const X = P.x + D.x * t, Y = P.y + D.y * t - DECK, Z = P.z + D.z * t; if (Y < -5) break; if (X > q.x0 - 0.4 && X < q.x1 + 0.4 && Z > a - 0.3 && Z < a + 6.8 && Y < q.y(Z) + 0.35 && Y > q.y(Z) - 0.6) return { climb }; if (Math.abs(X - climb) < 2.1 && Math.abs(Z - a) < 0.3 && Y > 2.7 && Y < 3.8) return { climb }; } }
  if (me.where === 'plat') { if (z < 1.96) return docked(me.st) && z > -1.76 && Math.abs(x) < 24.6 ? { board: true } : null; const p = PLAT[me.st], cx = THREE.MathUtils.clamp(x, -26, 26), cz = THREE.MathUtils.clamp(z, p.z[0], p.z[1]); return Math.hypot(cx - x, cz - z) < 1.5 && platFree(me.st, cx, cz) ? { walk: [cx, cz] } : null; }
  if (Math.abs(x) < 7.4 && Math.abs(z) < 1.56) return { walk: [THREE.MathUtils.clamp(x, me.car === 2 ? -6.8 : -7.1, me.car === 0 ? 6.8 : 7.1), byDoor(x, 0.78) || booth(x) ? THREE.MathUtils.clamp(z, -1.5, 1.5) : nook(x) && z < 0 ? Math.max(z, -1) : 0] };
  if (z > 1.96 && me.train.state === 'dwell' && me.train.open > 0.75) { const X = THREE.MathUtils.clamp(x + off(me.car), -26, 26), p = PLAT[me.train.next], Z = THREE.MathUtils.clamp(z, p.z[0], p.z[1]); return { off: platFree(me.train.next, X, Z) ? [X, Z] : null }; }
  return null;
}
function act(k) {
  if (!k) return; if (k.map) return openMap(); if (k.who) { k.who.p.wave = 2.4; bubble = { o: k.who, until: time + 4 }; $('bubble').textContent = k.who.p.c.line; return; }
  if (k.seat) return toSeat(k.seat); if (k.lift) return atLift(me.st, me.x, me.z) ? undefined : go([...route(me.st, [me.x, me.z], [LIFT, 4.3]), { x: LIFT - 0.25, z: 6.15, cabin: true }], () => face(-Math.PI / 2)); if (k.climb !== undefined) { const q = PLAT[me.st].stairs, foot = [k.climb, q.z0 - 0.5]; return go([...(me.z < q.z0 ? route(me.st, [me.x, me.z], foot) : []), { x: k.climb, z: q.link + 0.3 }]); } if (k.board) return getOn(); if (k.off !== undefined) return getOff(k.off);
  if (me.where !== 'plat') stand(); const [x, z] = k.walk; go(me.where === 'plat' ? (me.z > 7 && onStairs(me.st, me.x, me.z) ? [{ x: me.x, z: PLAT[me.st].stairs.z0 - 0.5 }, { x, z }] : route(me.st, [me.x, me.z], [x, z])) : [{ x: me.x, z: 0 }, { x, z: 0 }, { x, z }]);
}
el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; });
el.addEventListener('pointermove', (e) => { const p = ptrs.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') { hover = target(e); el.style.cursor = hover ? 'pointer' : 'grab'; } return; }
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && above) orbit.dist = THREE.MathUtils.clamp(orbit.dist * pinch / d, 22, 190); pinch = d; return; }
  if (above) { orbit.yaw += dx * 0.005; orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + dy * 0.004, 0.3, 1.35); } else { tyaw -= dx * 0.0036; spin = spin * 0.6 - dx * 0.0036 * 60 * 0.4 * 0.5; me.free = time + 1.5; tpitch = THREE.MathUtils.clamp(tpitch + dy * 0.0032, -1.2, 1.1); } });
let tap = [0, 0, 0]; const up = (e) => { if (!ptrs.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && moved < 8) { const now = performance.now(), twice = now - tap[0] < 420 && Math.hypot(e.clientX - tap[1], e.clientY - tap[2]) < 40; tap = [now, e.clientX, e.clientY]; if (twice && me.path.length) me.run = true; else { me.run = false; act(target(e)); } hover = null; } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
el.addEventListener('wheel', (e) => { e.preventDefault(); if (above) orbit.dist = THREE.MathUtils.clamp(orbit.dist * Math.exp(e.deltaY * 0.001), 22, 190); }, { passive: false });
function walk(dt) {
  const f = (keys.w || keys.ArrowUp ? 1 : 0) - (keys.s || keys.ArrowDown ? 1 : 0), g = (keys.d ? 1 : 0) - (keys.a ? 1 : 0); tyaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 1.7;
  if (above) return; if (me.path.length && doorShut() && (inCabin(me.z) || me.path[0].cabin)) { if (inCabin(me.z)) me.path = []; me.late = 0; vel.x = vel.z = 0; return stairs(); } if ((f || g) && me.where === 'seat') { stand(); return; }
  const glide = (vx, vz, k) => { const e = 1 - Math.exp(-dt * k); vel.x += (vx - vel.x) * e; vel.z += (vz - vel.z) * e; me.step += Math.hypot(vel.x, vel.z) * dt * 0.38; };
  if (!me.path.length) {
    const l = Math.hypot(f, g) || 1, c = Math.cos(yaw), s = Math.sin(yaw), v = PACE() / l; if (f || g) { crowd.reserved = me.seat; me.gate = null; } glide((c * f - s * g) * v, (s * f + c * g) * v, 7);
    if (me.where !== 'seat' && Math.hypot(vel.x, vel.z) > 0.01) {
      const ok = (x, z) => { if (doorShut() && Math.abs(x - LIFT) < 1.3 && inCabin(me.z) !== inCabin(z)) return false; if (me.where === 'plat') { if (platFree(me.st, x, z)) return true; const t = docked(me.st); return !!t && z < 2.36 && z > 1.76 && [0, 1, 2].some((q) => DOOR.some((d) => Math.abs(d + off(q) - x) < 0.6)); } return carFree(x, z) || (z > 0 && z < 1.96 && DOOR.some((d) => Math.abs(d - x) < 0.6) && me.train.state === 'dwell' && me.train.open > 0.75); };
      if (ok(me.x + vel.x * dt, me.z)) me.x += vel.x * dt; else vel.x = 0; if (ok(me.x, me.z + vel.z * dt)) me.z += vel.z * dt; else vel.z = 0;
      if (me.where === 'car' && me.z > 1.9) { me.x += off(me.car); me.swap({ swap: 'plat', car: me.car }); } else if (me.where === 'plat' && me.z < 1.84) { const car = [0, 1, 2].find((q) => DOOR.some((d) => Math.abs(d + off(q) - me.x) < 0.7)); me.gate = docked(me.st); if (car !== undefined && me.gate) { me.x -= off(car); me.swap({ swap: 'car', car }); } me.gate = null; }
    }
  } else if (f || g) { me.path = []; }
  else {
    // following a path: round the corners, and slow down at the end
    const p = me.path[0], dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz), last = me.path.length === 1, top = PACE() + (me.path.length > 1 || d > 7 ? 0.7 : 0), v = Math.min(top, last ? 0.35 + d * 3 : top); glide(dx / (d || 1) * v, dz / (d || 1) * v, 9); me.x += vel.x * dt; me.z += vel.z * dt; if (me.where === 'car' && !p.swap && !byDoor(me.x) && !booth(me.x)) me.z = THREE.MathUtils.clamp(me.z, nook(me.x) ? -1.08 : -0.5, 0.5);
    if (me.path.length > 1 && d > 0.2 && !(time < me.free)) { let a = Math.atan2(dz, dx); while (a - tyaw > Math.PI) a -= 2 * Math.PI; while (a - tyaw < -Math.PI) a += 2 * Math.PI; const e = Math.min(1, dt * 3.4); tyaw += (a - tyaw) * e; tpitch *= 1 - e; }
    if (d < (last ? 0.05 : p.swap ? 0.2 : 0.42)) { if (p.swap) { if (!(me.gate && me.gate.open > 0.7)) { me.path = []; me.gate = null; crowd.reserved = null; return; } me.x += p.swap === 'plat' ? off(p.car) : -off(p.car); me.swap(p); } me.path.shift(); me.left = 1e9; if (!me.path.length) { me.run = false; vel.x = vel.z = 0; me.gate = null; me.done(); } }
    else if (me.path.length && (me.late = d < me.left - 0.02 ? 0 : me.late + dt, me.left = Math.min(me.left, d), me.late) > 2.5) { me.late = 0; me.path = []; me.gate = null; }
  }
  stairs();
  if (!me.path.length) me.late = 0;
  // if the doors close on you, you end up on whichever side you were
  if (me.path.length) return; if (me.where === 'car' && me.z > 1.51 && me.train.open < 0.7) me.z = 1.46; else if (me.where === 'plat' && me.z < 2.31 && !docked(me.st)) me.z = 2.36;
}
const platText = (st) => { const n = Math.max(10, Math.round(wait(st) / 10) * 10); return docked(st) ? `This train goes to ${stops[stops[st].then].name}` : trains.some((q) => q.state === 'dwell' && q.next === st) ? 'Please mind the doors' : `The next train comes in about ${n} seconds`; };
function hud() {
  arrivals.forEach((l, st) => { l.set(platText(st)); l.update(time, calm); }); for (const q of trains) { q.led.update(time, calm); q.dest.update(time, calm); const to = q.state === 'dwell' ? stops[q.next].then : q.next; q.dest.set(q.line === 'red' ? stops[to].name : q.line === 'yellow' ? (to > 13 && to < 18 ? STATIONS.k : STATIONS.h) : [2, 3, 4, 10, 11].includes(to) ? STATIONS.d : STATIONS.f); }
  if (me.where === 'plat') { say(platText(me.st)); $('go').textContent = 'Get on'; $('go').hidden = !docked(me.st) || me.path.length > 0; }
  else { say(me.train.board || ''); $('go').textContent = 'Get off here'; $('go').hidden = !(me.train.state === 'dwell' && me.train.open > 0.75) || me.path.length > 0; }
  pill.update(time, calm); lights();
}

// ── the map ── every stop is a button, and an open one takes you straight to its platform
const atlas = $('atlas'), sheet = $('sheet'), note = $('note'), beads = trains.map(() => { const b = document.createElement('i'); sheet.append(b); return b; }), HINT = 'You can click any station to go there.';
{ const c = mapCanvas(), v = $('chart'); v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); }
for (const p of STOPS) { const b = document.createElement('button'), open = p.st !== undefined; b.className = open ? 'open' : 'soon'; b.setAttribute('aria-label', open ? `Go to ${p.name}` : `${p.name} is still being built`); b.style.left = p.x / MW * 100 + '%'; b.style.top = p.y / MH * 100 + '%'; p.button = b; b.onclick = () => { if (!open) { note.textContent = `${p.name} is still being built.`; return; } atlas.close(); teleport(p.st); }; if (open) { const l = document.createElement('button'); l.className = 'name'; l.tabIndex = -1; l.setAttribute('aria-hidden', 'true'); const wide = p.split ? 130 : p.name.length * 17 + 24; l.style.left = (p.al === 'center' ? p.lx - wide / 2 : p.al === 'right' ? p.lx - wide + 8 : p.lx - 8) / MW * 100 + '%'; l.style.top = p.ly / MH * 100 + '%'; l.style.width = wide / MW * 100 + '%'; l.onclick = b.onclick; sheet.append(l); } sheet.append(b); }
function openMap() { for (const k in keys) keys[k] = 0; const at = me.where === 'plat' ? stops[me.st].name : null; note.textContent = at ? `You are at ${at}. ${HINT}` : `You are on the train with the yellow light. ${HINT}`; for (const p of STOPS) p.button.classList.toggle('here', me.where === 'plat' && p.st === SHOWN[me.st]); atlas.showModal(); if (innerWidth < 720) $('scroll').scrollLeft = 70; }
// the yellow dot on the little map button is you: your train, or the platform you are standing on
const youDot = $('dot'), SHOWN = [0, 1, 1, 3, 4, 3, 1, 7, 0, 9, 0, 7, 12, 13, 7, 15, 16, 17, 16, 15, 7, 7, 16];   // the stop on the map that each platform belongs to

function lights() { const at = STOPS.find((q) => q.st === SHOWN[me.st]), [ux, uy] = me.where === 'plat' ? [at.x, at.y] : spot(me.train.s); youDot.setAttribute('cx', ux.toFixed(1)); youDot.setAttribute('cy', uy.toFixed(1)); if (!atlas.open) return; trains.forEach((t, i) => { const [x, y] = spot(t.s); beads[i].style.left = x / MW * 100 + '%'; beads[i].style.top = y / MH * 100 + '%'; beads[i].className = mine(t) ? 'mine' : ''; }); }
$('mapb').onclick = openMap; $('shut').onclick = () => atlas.close(); atlas.addEventListener('click', (e) => { if (e.target === atlas) atlas.close(); });
const CAGE = new THREE.Box3(new THREE.Vector3(LIFT - 1.4, DECK, 5.1), new THREE.Vector3(LIFT + 1.4, DECK + 3.2, 7.2)); let hop = 0;
function arrive(st, x, z, a, tilt) { if (above) setAbove(false); Object.assign(me, { where: 'plat', st, seat: null, path: [], gate: null, x, z, dx: 0, dz: 0, late: 0 }); vel.x = vel.z = spin = 0; crowd.reserved = null; bubble = null; face(a); yaw = tyaw; pitch = tpitch = tilt; goal(eye); ev.set(0, 0, 0); $('blink').className = ''; }
function teleport(st) {
  if (me.where === 'plat' && me.st === st) return; clearTimeout(hop); $('blink').className = 'on';
  hop = setTimeout(() => { arrive(st, -2.2, 3.5, [0.04, 0.04, 0.04, -0.25, 1.15, 0.2, 0.04, 0.5, 0.04, -0.5][st] ?? (st === 12 ? 0.04 : -0.5), st > 2 ? 0.04 : 0); sound.say(`off-${stops[st].id}`, st); }, calm ? 0 : 260);
}

function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.getDrawingBufferSize(refl.res.value); rt.setSize(refl.res.value.x * 0.7 | 0, refl.res.value.y * 0.7 | 0); }
addEventListener('resize', size); size();
const V = new THREE.Vector3(), W = new THREE.Vector3(), LM = new THREE.Matrix4(), cq = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), flip = new THREE.Matrix4(); let time = 0, shadowSpan = 0;
function frame(dt) {
  time += dt; shared.uTime.value = time; shared.uEye.value.copy(cam.position); shared.uIn.value = me.where === 'plat' ? 0 : 1; if (me.where !== 'plat') shared.uCar.value.copy(me.train.cars[me.car].g.matrix).invert();
  // while you wait on a platform, trains that are out of sight hurry up a little
  for (const t of trains) { drive(t, dt * (me.where === 'plat' && t.state === 'run' && t.line !== 'red' && same(t.s, stops[me.st].s) && apart(t.s, stops[me.st].s) > 320 ? 2 : 1)); t.update(dt, calm ? 0 : 1); } under.update(time); town.update(time); ads.update(dt);
  // a train you are not on gets new ads while it is far away
  for (const t of trains) { const d = apart(t.s, me.where === 'plat' ? stops[me.st].s : me.train.s); if (d < 180) t.fresh = false; else if (!t.fresh && d > 230 && !mine(t)) { t.fresh = true; if (!above) ads.hangTrain(t); } } walk(dt); ride_(dt); hud();
  const inside = me.where !== 'plat', train = me.train, m = base(), car = inside ? train.cars[me.car] : null, s = inside ? train.s : stops[me.st].s;
  // a damped spring carries your head, so you ease into and out of every move
  goal(aim); if (dt) { const w = me.where === 'seat' ? 5.5 : 15; for (let i = 0; i < 2; i++) { V.copy(aim).sub(eye).multiplyScalar(w * w).addScaledVector(ev, -2 * w); ev.addScaledVector(V, dt / 2); eye.addScaledVector(ev, dt / 2); } } else { eye.copy(aim); ev.set(0, 0, 0); }
  if (above) {
    if (inside) V.setFromMatrixPosition(train.cars[1].g.matrix); else V.setFromMatrixPosition(m); V.y += 1.5; const depth = -height(s) + 2, tip = clearPitch(V);
    const c = Math.cos(tip); W.set(Math.sin(orbit.yaw) * c, Math.sin(tip), Math.cos(orbit.yaw) * c); const dist = orbit.dist * Math.max(1, 1.1 / cam.aspect); cam.position.copy(V).addScaledVector(W, dist); cam.position.y = Math.max(cam.position.y, 14, ground.y(cam.position.x, cam.position.z) + 9); cam.lookAt(V); cam.fov = 38; cam.near = 4;
    const want = depth > 1.5 ? 27 : 0; cut += (want - cut) * Math.min(1, dt * 3 || 1); const offs = Math.max(0, depth) / Math.tan(orbit.pitch); shared.uCut.value.set(V.x + Math.sin(orbit.yaw) * offs, 0, V.z + Math.cos(orbit.yaw) * offs, cut);
    // the hole leans towards the camera, so its walls do too
    const deep = 17.7, lean = 1 / Math.tan(orbit.pitch), sx = Math.sin(orbit.yaw) * lean * deep, sz = Math.cos(orbit.yaw) * lean * deep, u = shared.uCut.value; soil.visible = cut > 0.5; soil.matrix.set(cut, sx, 0, u.x, 0, deep, 0, 0, 0, sz, cut, u.z, 0, 0, 0, 1); soil.matrixWorldNeedsUpdate = true;
  } else {
    cut = 0; soil.visible = false; shared.uCut.value.w = 0; if (!ptrs.size) { tyaw += spin * dt; spin *= Math.exp(-dt * 5); } const e = dt ? 1 - Math.exp(-dt * 9) : 1; yaw += (tyaw - yaw) * e; pitch += (tpitch - pitch) * e;
    W.set(Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch)); LM.lookAt(V.set(0, 0, 0), W, UP); cq.setFromRotationMatrix(LM); cam.position.copy(eye).applyMatrix4(m); cam.quaternion.setFromRotationMatrix(m).multiply(cq); cam.fov = cam.aspect < 1 ? 82 : 68; cam.near = 0.09;
  }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // your side of the car, reflected in the dark window, with you in it
  const side = Math.sin(yaw) > 0 ? 1 : 0, dark = !above && inside && Math.min(car.u.uDay.value.x, car.u.uDay.value.y) < 0.98; if (dark) flip.makeScale(1, 1, -1).setPosition(0, 0, 2 * (side ? GLASS : -GLASS)).premultiply(m);
  crowd.update(dt, time, cam.position, dark ? { train, car: me.car, matrix: flip } : null, { x: me.x + me.dx, z: me.z + me.dz, vx: vel.x, vz: vel.z, st: me.st, car: me.car, train: inside ? train : null, seated: me.where === 'seat' });
  { // when somebody needs to get past you in the train, you lean out of the way
    const [a, b] = crowd.dodge, in_ = me.where === 'car', aisle = in_ && Math.abs(me.z) < 0.52, tx = in_ && !aisle ? a * 0.28 : 0, tz = aisle ? THREE.MathUtils.clamp(me.z + b * 0.6, -0.5, 0.5) - me.z : 0, e = 1 - Math.exp(-dt * 6); me.dx += (tx - me.dx) * e; me.dz += (tz - me.dz) * e; }
  const seated = me.where === 'seat', sm = self.mesh; (inside ? car.g : crowd.plats[me.st]).add(sm); sm.visible = above; sm.position.set(me.x + me.dx, inside ? FLOOR : DECK + rise(me.st, me.x, me.z), me.z + me.dz); const fast = seated ? 0 : Math.hypot(vel.x, vel.z); let way = 1; { let want = seated ? me.seat.yaw : fast > 0.25 ? Math.atan2(vel.z, vel.x) : yaw, d = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)); if (fast > 0.25 && Math.abs(d) > 1.75 && !seated) { want += Math.PI; way = -1; } const b = me.body ?? want, k = Math.atan2(Math.sin(want - b), Math.cos(want - b)); me.body = seated || !dt ? want : b + k * (fast > 0.25 || Math.abs(k) > 0.7 || me.turning ? 1 - Math.exp(-dt * 8) : 0); me.turning = !fast && Math.abs(k) > 0.12 && (me.turning || Math.abs(k) > 0.7); }
  sm.rotation.y = -me.body; sm.updateMatrix(); const look = Math.atan2(Math.sin(yaw - me.body), Math.cos(yaw - me.body)); self.u.uDay.value = inside ? (car.u.uDay.value.x + car.u.uDay.value.y) / 2 : BELOW.includes(me.st) ? 0 : 1; self.pose(seated ? 'sit' : fast > 0.25 ? 'walk' : 'stand', time, dt, !dt, { dist: fast * dt * way, turn: 6, lookAt: look, ground: !inside && onStairs(me.st, me.x, me.z) ? (d) => tread(me.st, me.x + Math.cos(me.body) * d, me.z + Math.sin(me.body) * d) - rise(me.st, me.x, me.z) : null }); self.mirror.visible = dark; if (dark) { self.mirror.matrix.multiplyMatrices(flip, sm.matrix); self.mirror.matrixWorldNeedsUpdate = true; }
  // sunlight only has to be right near you
  const span = above ? Math.min(150, orbit.dist * 1.3) : 62; if (span !== shadowSpan) { shadowSpan = span; const k = sun.shadow.camera; k.left = k.bottom = -span; k.right = k.top = span; k.updateProjectionMatrix(); }
  V.setFromMatrixPosition(above && inside ? train.cars[1].g.matrix : m); if (!above) { W.set(0, 0, -1).applyQuaternion(cam.quaternion); W.y = 0; V.addScaledVector(W.normalize(), 38); } sun.target.position.copy(V); sun.position.copy(V).addScaledVector(SUN, 200);
  const lit = daylight(s + 45) + daylight(s - 25) + daylight(s) > 0; sun.shadow.autoUpdate = !sun.shadow.map || above || lit; town.group.visible = above || lit || (inside && ((s > 270 && s < 700) || (s > 860 && s < 1150)));
  for (const t of trains) { t.cars.forEach((q) => { q.mirror.visible = dark && q === car; q.glass.forEach((x, i) => { x.material.uniforms.uOn.value = dark && q === car && i === side ? 1 : 0; }); q.g.visible = above || t === train && inside || apart(t.s, s) < 420; }); }
  if (dark) { car.mirror.matrix.copy(flip); car.mirror.matrixWorldNeedsUpdate = true; renderer.setRenderTarget(rt); renderer.render(mirrorScene, cam); renderer.setRenderTarget(null); }
  renderer.render(scene, cam);
  const bb = $('bubble'); if (bubble && time < bubble.until && !above) { V.set(0, bubble.o.mode === 'sit' ? 1.95 : 2.55, 0).applyMatrix4(bubble.o.p.mesh.matrixWorld).project(cam); bb.hidden = V.z > 1; const hw = Math.min(150, innerWidth / 2 - 10); bb.style.transform = `translate(-50%, -100%) translate(${THREE.MathUtils.clamp((V.x + 1) / 2 * innerWidth, hw, innerWidth - hw)}px, ${Math.max(90, (1 - V.y) / 2 * innerHeight)}px)`; } else bb.hidden = true;
  const st = inside ? train : trains.reduce((a, b) => { const d = (q) => apart(q.s, s); return d(a) < d(b) ? a : b; }), far = apart(st.s, s); sound.update(st, inside && !above, inside ? 0.4 : Math.max(0, 1 - far / 110) * 0.8);
}
sit(find(trains[0], 1, -3.02, 1.34)); yaw = tyaw = 0.95; goal(eye);
if (Q.has('s')) { const t = trains[FIRST[lineOf(num('s'))]]; if (t !== trains[0]) place(t, num('s')); t.s = num('s', 110); t.state = 'run'; t.v = 11; t.next = nextAt(t.s); if (t !== trains[0]) { sit(find(t, 1, -3.02, 1.34)); yaw = tyaw = 0.95; } }
if (Q.has('front')) { sit(find(me.train, 0, 6.1, -0.8)); yaw = tyaw = 0.06; } if (Q.has('plat')) { me.where = 'plat'; me.st = num('plat', 0); me.x = num('x', 0); me.z = num('z', 4); crowd.reserved = null; goal(eye); }
if (Q.has('dock')) { const k = num('dock'), t = trains[FIRST[lineOf(stops[k].s)]]; if (t !== trains[0]) place(t, stops[k].s, k); Object.assign(t, { s: stops[k].s, next: k, state: 'dwell', clock: 5, held: 0 }); }
if (Q.get('view') === 'above') setAbove(true); if (Q.has('yaw')) yaw = tyaw = num('yaw', 0); if (Q.has('pitch')) pitch = tpitch = num('pitch', 0);
if (Q.has('oy')) orbit.yaw = num('oy'); if (Q.has('od')) orbit.dist = num('od'); if (Q.has('op')) orbit.pitch = num('op');
if (Q.has('ride')) { document.body.classList.add('riding'); $('intro').inert = true; $('hud').inert = false; }
window.METRO = { openness, self, len, eyeAt: () => { W.set(0, 0, -1).applyQuaternion(cam.quaternion); return [...cam.position.toArray(), ...W.toArray()]; }, look: (a) => { yaw = tyaw = a; }, turn: (d) => { if (above) orbit.yaw += d; else yaw = tyaw += d; }, stops, scene, ads, ADS, town, trains, renderer, frame, me, crowd, sound, target, act, teleport, openMap, toSeat, getOff, getOn };
// the graphics card prepares everything in the background, and then the curtain goes up
await Promise.all([renderer.compileAsync(scene, cam), renderer.compileAsync(mirrorScene, cam, scene)]).catch(() => {});
const open_ = () => { const c = $('curtain'); c.classList.add('up'); setTimeout(() => c.remove(), 700); if (window.EARLY) ride(); $('ride').textContent = 'Take a seat'; };
if (Q.has('still')) { ads.flush(); $('curtain').remove(); goal(eye); frame(0); goal(eye); frame(0); window.READY = true; } else { let last = performance.now(); renderer.setAnimationLoop((t) => { const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t; frame(dt); if (!window.READY) { window.READY = true; open_(); } }); }
