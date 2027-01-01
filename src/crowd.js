// Everybody who is not you. They ride, get off, wait and get back on.
import * as THREE from 'three';
import { CAST, Person, stranger } from './people.js';
import { rng } from './kit.js';
import { frame, STOP_S, BELOW } from './path.js';
import { FLOOR } from './train.js';
import { PLAT, DECK, EDGE, DOOR, byDoor, pathIn, pathOut, aisleOf, follow, facing, rise, tread, onStairs, ways, route, LIFT } from './nav.js';
const r = rng(41), turn = (a, b, k) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
// the moles live at the end of the purple line. At Mole End it is all moles, and at Marrow Farm every other one
const MOLES = { 26: 2, 27: 1, 28: 2 }, DUG = ['I dug this bit.', 'We followed the carrots.', 'Straight on until you hit a potato.', 'I have not been up there. Is it nice?', 'The next station is still mostly soil.'];
// nobody waits in front of a lift, where people queue for it, or with their head in a lantern (at Lantern Park they hang low)
const LAMPS = { 13: [[-15, 3.4], [15, 3.7], [-24.6, 3.6]] }, QUEUE = [LIFT - 1.7, 4.1], GAP = 0.72, clear = (st, [x, z]) => !(PLAT[st].lift && z > 3 && x > QUEUE[0] - 3 * GAP && x < LIFT + 1.1) && !LAMPS[st]?.some((q) => q[0] === x && q[1] === z);
// how far a head sticks out sideways, for the ones that need a wider seat. Nobody sits with their ears in somebody else
const BROAD = { elephant: 0.53, moose: 0.53, axolotl: 0.53, moth: 0.57, koala: 0.42, giraffe: 0.33, dog: 0.32, cat: 0.31, shark: 0.3 }, half = (o) => Math.max(BROAD[o?.p.c.id] ?? 0.27, o?.p.c.prop === 'paper' ? 0.36 : 0);
export class Crowd {
  constructor(scene, mirrorScene, trains) {
    this.trains = trains; this.plats = STOP_S.map((s) => { const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(frame(s)); scene.add(g); return g; });
    this.list = []; this.mirrorScene = mirrorScene; let n = 0, deck = []; const make = (st) => { if (n % CAST.length === 0) deck = CAST.slice().sort(() => r() - 0.5); const c = MOLES[st] && n % MOLES[st] === 0 ? { ...CAST.find((q) => q.id === 'mole'), line: DUG[n % DUG.length] } : deck[n % CAST.length], p = new Person(stranger(c, r), { seed: n * 3.7, lazy: true }); n++; mirrorScene.add(p.mirror); const o = { p, x: 0, z: 0, yaw: 0, path: [], swap: null, head: 0, rest: r() }; this.list.push(o); return o; };
    // two people hold a pole in each middle car, and everyone else gets a seat
    for (const t of trains) t.places = [...t.seats, ...[0, 1, 2].flatMap((car) => [{ car, x: 4.16, z: -0.96, yaw: Math.PI - 0.5, pole: true }, { car, x: -4.16, z: -0.96, yaw: 0.5, pole: true }])];
    trains.forEach((t, ti) => { for (const car of ti < 2 ? [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2] : [1, 1, 1, 1, 0, 0, 2, 2, 2]) { const o = make(), q = this.free(t, car, (s) => !(ti === 0 && s.car === 1 && s.x < 0 && s.z > 0.5), o); this.inCar(o, t, q.car); this.take(o, q); } });
    for (const [st, many] of [9, 9, 5, 5, 5, 4, 4, 5, 4, 5, 5, 4, 5, 5, 4, 5, 5, 5, 4, 4, 4, 6, 5, 5, 4, 6, 4, 6, 4, 6, 4].entries()) for (let k = 0; k < many; k++) { const o = make(st); this.onPlat(o, st); const s = this.spot(st); o.slot = s; [o.x, o.z] = s.at; this.settle(o); }
  }
  used(q) { return this.list.find((o) => o.slot === q); }
  free(t, car, ok = () => true, who = null) { const l = t.places.filter((q) => (car === undefined || q.car === car) && ok(q) && q !== this.reserved && !this.used(q) && !this.boxed(q) && !(this.reserved && this.mate(q, false) === this.reserved)); const roomy = l.filter((q) => !t.places.some((n) => n !== q && n.car === q.car && Math.hypot(n.x - q.x, n.z - q.z) < half(who) + half(n === this.reserved ? null : this.used(n)) && (n === this.reserved || this.used(n)))); return l.length ? r.pick(roomy.length ? roomy : l) : null; }
  // the seat beside this one, nearer the aisle (or nearer the window)
  mate(q, inner) { return q.pole || !q.train || Math.abs(Math.cos(q.yaw)) < 0.5 ? null : q.train.seats.find((n) => n !== q && n.car === q.car && Math.abs(n.x - q.x) < 0.01 && n.z * q.z > 0 && Math.abs(n.z) < Math.abs(q.z) === inner); }
  boxed(q) { const n = this.mate(q, true); return !!n && (n === this.reserved || !!this.used(n)); }
  // if somebody is in the way of the window seat you want, they slide over and you get the aisle
  scoot(q) { const n = this.mate(q, true), o = n && this.used(n); if (!o || o.path.length) return q; this.take(o, q); return n; }
  slots(st) { this.sl ??= PLAT.map((p, i) => [...p.benches.map((at) => ({ st: i, at, bench: true })), ...p.spots.filter((at) => clear(i, at)).map((at) => ({ st: i, at }))]); return this.sl[st]; }
  spot(st) { const me = this.me, l = this.slots(st).filter((s) => !this.used(s) && !(me && !me.train && me.st === st && Math.hypot(me.x - s.at[0], me.z - s.at[1]) < 1.2)); if (!l.length) return null;
    // of three places, the one with the most room around it: people spread out along a platform
    const taken = this.list.filter((o) => o.st === st && o.slot?.st === st).map((o) => o.slot.at); if (me && !me.train && me.st === st) taken.push([me.x, me.z]); let best = null, far = -1; for (let i = 0; i < 3; i++) { const s = r.pick(l), d = Math.min(8, ...taken.map((q) => Math.hypot(q[0] - s.at[0], q[1] - s.at[1]))); if (d > far) { far = d; best = s; } } return best; }
  // how many are here or on their way here
  here(st) { let n = 0; for (const o of this.list) if (o.slot?.st === st) n++; return n; }
  // the queue for a lift: the first one stands by the door and the others behind, and they all move up when somebody steps in
  line() { const L = new Map(); for (const o of this.list) { const i = o.path[0]?.call !== undefined ? 0 : o.path[1]?.call !== undefined ? 1 : -1; if (i < 0) { o.turn = o.behind = undefined; continue; } o.turn ??= this.turns = (this.turns || 0) + 1; const l = L.get(o.st); if (l) l.push(o); else L.set(o.st, [o]); }
    for (const l of L.values()) l.sort((a, b) => a.turn - b.turn).forEach((o, k) => { const x = QUEUE[0] - GAP * k; if (o.path[0].call === undefined) o.path[1].x = x; o.path[0].x = x; o.behind = k; }); }
  // the ways out of here that are not too busy already
  outs(st) { return ways(st).filter((w) => this.here(w.to) < 13 && (w.to === PLAT[st].stairs?.to || this.list.filter((o) => o.st === st && o.path.some((p) => p.call !== undefined)).length < 3)); }
  inCar(o, t, car) { o.train = t; o.car = car; o.st = null; t.cars[car].g.add(o.p.mesh); }
  onPlat(o, st) { o.train = null; o.st = st; this.plats[st].add(o.p.mesh); }
  take(o, q) { o.slot = q; o.x = q.x; o.z = q.z; o.yaw = o.head = q.yaw; o.mode = q.pole ? 'pole' : 'sit'; }
  settle(o) { o.mode = o.slot.bench ? 'sit' : 'stand'; o.head = o.slot.bench ? -Math.PI / 2 : -Math.PI / 2 + r.range(-0.7, 0.7); }
  // people you cannot see yet get their shapes a little at a time
  // get the shape ready that somebody will need next: plain ones for everybody first, detailed ones for whoever is close
  dress() { const o = this.list.find((q) => !q.p.shapes.far || (!q.p.shapes.near && q.away < 30)); if (o) o.p.shapes.far ? o.p.near : o.p.far; }
  // the doors have just opened
  dock(t, st) {
    const k = facing(t), n = this.here(st), room = n > 12 ? 1 : n > 9 ? 3 : 5, keep = st < 2 ? 5 : 3;   // a full platform lets fewer people off the train and more people on
    const plats = this.list.filter((o) => o.st === st && !o.path.length); let out = 0;
    for (const o of this.list) if (o.train === t && !o.path.length && !this.boxed(o.slot) && out < room && r() < (n < 4 ? 0.5 : 0.34)) { const s = this.spot(st); if (!s) break; const q = o.slot, a = q.pole ? [q.x, 0] : aisleOf(q); o.slot = s; o.wait = out * 0.6; out++; o.mode = 'walk'; o.path = pathOut(a, o.car, s.at, st, k); const w = this.outs(st); if (w.length && r() < 0.4) { const e = r.pick(w), n = this.spot(e.to); if (n) { o.slot = n; o.path = [...pathOut(a, o.car, null, st, k), ...e.path(st, [o.path[3].x, 2.9], n.at, r.range(-0.8, 0.8))]; } } o.change = (to) => this.onPlat(o, to); o.swap = () => this.onPlat(o, st); o.done = () => this.settle(o); o.gate = t; }
    let i = 0; for (const o of plats.sort(() => r() - 0.5)) if (i < Math.max(n > keep + 1 ? 2 : 1, out + 1) + (n > 9 ? 2 : 0) && n - i > keep && r() < 0.85) { const q = this.free(t, undefined, undefined, o); if (!q) break; o.slot = q; o.wait = 2.4 + i++ * 0.7; o.mode = 'walk'; const a = q.pole ? [q.x, 0] : aisleOf(q); o.path = pathIn([o.x, o.z], q.car, a, st, k); o.swap = () => this.inCar(o, t, q.car); o.done = () => this.take(o, q); o.gate = t; }
  }
  // the train waits while somebody is in the doorway
  crossing(t) { return this.list.some((o) => o.gate === t && o.path.some((p) => p.swap)); }
  // when the doors must close, anyone still on the wrong side stays there
  close(t) { for (const o of this.list) if (o.gate === t && o.path.some((p) => p.swap)) this.strand(o); }
  strand(o) { o.path = []; o.gate = null; if (o.train) { const q = this.free(o.train, o.car, undefined, o); if (q) this.take(o, q); } else { const s = this.spot(o.st); if (s) { o.slot = s; o.mode = 'walk'; o.path = route(o.st, [o.x, o.z], s.at); o.done = () => this.settle(o); } } }
  // somebody who has waited a while wanders off to stand somewhere else
  stroll(o) { const w = this.outs(o.st); if (w.length && r() < 0.4) { const up = r.pick(w), n = this.spot(up.to); if (n) { o.slot = n; o.mode = 'walk'; o.path = up.path(o.st, [o.x, o.z], n.at, r.range(-0.8, 0.8)); o.change = (to) => this.onPlat(o, to); o.done = () => this.settle(o); return; } } const s = this.spot(o.st); if (!s) return; o.slot = s; o.mode = 'walk'; o.path = route(o.st, [o.x, o.z], s.at); o.done = () => this.settle(o); }
  habit(o, dt) { o.due = (o.due ?? r() * 8) - dt; if (o.due > 0) return; if (o.act) { o.act = null; o.due = r.range(2, 8); return; } if (o.mode === 'stand' && r() < 0.14) return this.stroll(o); o.act = r.pick(o.mode === 'stand' ? ['peer', 'peer', 'around', 'around', 'watch', 'stretch', 'scratch', 'tap', 'up'] : ['around', 'around', 'up', 'scratch']); o.due = r.range(2.5, 5); }
  hit(ray, list = this.list) { let best = null, bd = 0.34; const a = new THREE.Vector3(), b = new THREE.Vector3(); for (const o of list) { if (!o.p.mesh.visible) continue; o.p.mesh.updateWorldMatrix(true, false); const top = o.mode === 'sit' ? 1.75 : 2.3; a.set(0, 0.5, 0).applyMatrix4(o.p.mesh.matrixWorld); b.set(0, top, 0).applyMatrix4(o.p.mesh.matrixWorld); const d = Math.sqrt(ray.distanceSqToSegment(a, b, V)), far = V.distanceTo(ray.origin); if (d < Math.min(bd, far * 0.3) && far > 0.45 && far < 14 && (!best || far < best.far)) best = { o, far }; } return best; }
  // somebody who is getting on or off, or has a lift waiting, has no time to stop
  tied(o) { return o.path.some((p) => p.swap) || (o.path.some((p) => p.lift !== undefined || p.free) && !o.path.some((p) => p.call !== undefined)); }
  update(dt, t, eye, mirror, me) {
    this.dodge = [0, 0]; this.me = me; this.line(); const up = this.up ??= new Map(); for (const l of up.values()) l.length = 0; for (const o of this.list) if (o.mode !== 'sit') { const g = o.p.mesh.parent, l = up.get(g); if (l) l.push(o); else up.set(g, [o]); }   // everybody on their feet, by place
    if (dt && (this.beat = (this.beat || 0) + 1) % 4 === 0) this.dress();
    for (const o of this.list) {
      const held = o.halt > t && !this.tied(o); o.held = held; if (held && (o.mode === 'stand' || o.mode === 'walk')) { o.back ??= o.head; o.head = Math.atan2(me.z - o.vz, me.x - o.vx); } else if (o.back !== undefined && !held) { if (!o.path.length) o.head = o.back; o.back = undefined; }
      if (held) { /* listening */ } else if (o.path.length) { if (o.wait > 0) o.wait -= dt; else if (o.behind > 0 && o.path[0].call !== undefined && Math.abs(o.path[0].x - o.x) < 0.03) { o.wait = 0.25; o.head = 0.1; } else { const more = follow(o, dt, o.pace ??= 1.3 + o.rest * 0.5, () => o.gate && o.gate.open > 0.7); if (o.stuck) { o.stuck = false; this.strand(o); } else if (!more) { o.gate = null; o.done(); } } }
      if (!o.path.length && dt && !held) this.habit(o, dt); const moving = !held && o.path.length && !(o.wait > 0), seated = o.mode === 'sit', m = o.p.mesh; 
      const lift = o.train ? FLOOR : DECK, shift = seated && o.st !== null ? 0.02 : 0; if (o.vx === undefined || !dt) { o.vx = o.x; o.vz = o.z; } const ez = 1 - Math.exp(-dt * (moving ? 14 : 6)); let px = o.x, pz = o.z;
      const you = me && (o.train ? me.train === o.train && me.car === o.car : !me.train && me.st === o.st), aisle = o.train && !byDoor(o.x, 0.78);
      if (!seated) {
        // pick a side early and curve around whoever is ahead. The side is kept until they are past, so nobody walks through anybody.
        const sp = moving ? 1.75 : 0, hx = Math.cos(o.head) * sp, hz = Math.sin(o.head) * sp; let met = null;
        const pass = (n, x, z, vx, vz, gap, give) => { if (!moving) { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz) || 0.01; if (give && d < 0.42) { px -= dx / d * (0.42 - d); pz -= dz / d * (0.42 - d); } return; } const rx = hx - vx, rz = hz - vz, v = Math.hypot(rx, rz), dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz) || 0.01;
          if (v > 0.3) { const ux = rx / v, uz = rz / v, ahead = dx * ux + dz * uz, l = dx * uz - dz * ux; if (ahead < -0.7 || ahead > 1.8 || Math.abs(l) > gap + 0.25) return; const side = o.by === n ? o.bySide : Math.abs(l) > 0.06 ? Math.sign(l) : 1; if (!met || n === 'you') { met = n; o.by = n; o.bySide = side; } const w = Math.min(1, (1.8 - ahead) / 0.9) * Math.min(1, (ahead + 0.7) / 0.5), push = Math.max(0, gap - side * l) * w; px -= uz * side * push; pz += ux * side * push; if (n === 'you' && !me.seated) this.dodge = [uz * side * w, -ux * side * w]; }
          else if (d < gap && give) { px -= dx / d * (gap - d); pz -= (dz / d || 0.2) * (gap - d); } };
        for (const n of up.get(m.parent) ?? NONE) if (n !== o && n.mode !== 'sit' && n.p.mesh.parent === m.parent) { const w = n.path.length && !n.held && !(n.wait > 0) ? 1.75 : 0; pass(n, n.x, n.z, Math.cos(n.head) * w, Math.sin(n.head) * w, 0.5, n.rest < o.rest); }
        if (you) pass('you', me.x, me.z, me.vx, me.vz, 0.92, true); if (!met) o.by = null;
        if (aisle) pz = Math.max(-0.5, Math.min(0.5, pz)); else if (o.train) { const c = Math.sign(o.x) * DOOR[1]; if (Math.abs(o.z) > 0.5) px = Math.max(c - 0.58, Math.min(c + 0.58, px)); } else if (onStairs(o.st, o.x, o.z)) { const q = PLAT[o.st].stairs; px = Math.max(q.x0, Math.min(q.x1, px)); } else if (o.z >= EDGE) pz = Math.max(EDGE, Math.min(PLAT[o.st].z[1], pz));
      }
      const wasX = o.vx, wasZ = o.vz, home = m.parent !== o.was; o.was = m.parent; { const ax = (px - o.vx) * ez, az = (pz - o.vz) * ez, l = Math.hypot(ax, az), cap = Math.min(1, 4 * dt / (l || 1)); o.vx += ax * cap; o.vz += az * cap; }
      // two people who still end up on the same spot move apart. Whoever is walking does the moving
      if (!seated && dt && !home && !o.path.some((p) => p.lift !== undefined)) for (const n of up.get(m.parent) ?? NONE) { if (n === o || n.mode === 'sit' || n.vx === undefined || n.p.mesh.parent !== m.parent) continue; const dx = o.vx - n.vx, dz = o.vz - n.vz, d = Math.hypot(dx, dz), R = 0.42; if (d > R) continue; const w = n.path.length && !(n.wait > 0), k = (moving ? w ? 0.5 : 1 : w ? 0 : 0.5) * Math.min(1, dt * 9) * (R - d), side = o.rest < n.rest ? -1 : 1; o.vx += (d > 0.02 ? dx / d : side) * k; o.vz += (d > 0.02 ? dz / d : side) * k; if (aisle) o.vz = Math.max(-0.5, Math.min(0.5, o.vz)); else if (!o.train && !onStairs(o.st, o.vx, o.vz) && o.z >= EDGE) o.vz = Math.max(EDGE, o.vz); }
      // whatever happens, nobody ends up inside you
      if (you && !me.seated && !seated && dt) { const R = 0.5, dx = o.vx - me.x, dz = o.vz - me.z, d = Math.hypot(dx, dz); if (d < R) { if (aisle) o.vx = me.x + (Math.sign(dx) || -Math.sign(Math.cos(o.head)) || 1) * Math.sqrt(R * R - Math.min(R * R, dz * dz)); else { o.vx = me.x + (d ? dx / d : 1) * R; o.vz = me.z + (d ? dz / d : 0) * R; } } }
      // legs, and which way they face, follow how they really moved
      const mx = o.vx - wasX, mz = o.vz - wasZ, gone = seated || home || !dt ? 0 : Math.hypot(mx, mz), fast = dt ? gone / dt : 0; o.yaw = turn(o.yaw, moving && fast > 0.5 ? Math.atan2(mz, mx) : o.head, 1 - Math.exp(-dt * (moving ? 7 : 4))); const step = o.train || !PLAT[o.st].stairs || o.vz < PLAT[o.st].stairs.z0 - 0.7 ? null : (d) => tread(o.st, o.vx + Math.cos(o.yaw) * d, o.vz + Math.sin(o.yaw) * d) - rise(o.st, o.vx, o.vz);
      m.position.set(o.vx, lift + shift + (o.train ? 0 : rise(o.st, o.vx, o.vz)), o.vz); m.rotation.y = -o.yaw; m.updateMatrix();
      m.getWorldPosition(V); const near = o.away = V.distanceTo(eye); m.castShadow = near < 22; m.visible = near < 150; const shape = !m.visible ? m.geometry : near < 6.5 ? o.p.near : near > 7.5 || !o.p.p ? o.p.far : m.geometry; if (m.geometry !== shape) m.geometry = shape; const car = o.train && o.train.cars[o.car]; o.p.u.uDay.value = car ? car.u.uDay.value.y + (car.u.uDay.value.x - car.u.uDay.value.y) * (o.x / 15.8 + 0.5) : BELOW.includes(o.st) ? 0 : 1; o.p.u.uAqua.value = car ? car.u.uAqua.value : o.st === 25 || o.st === 29 ? 1 : 0;
      // now and then somebody notices you
      if (o.p.c.id === 'shrimp' && near < 5 && !moving && !(o.met > t)) { o.met = t + 45; o.p.wave = 2.6; }   // you are a shrimp too, and they noticed
      let look = null; if (!moving && near < 7 && (held || near < 5 && ((Math.sin(t * 0.23 + o.rest * 40) > 0.78 && !BUSY.has(o.p.c.prop)) || o.p.wave > 0))) { W.copy(eye); m.worldToLocal(W); const a = Math.atan2(W.z, W.x); if (Math.abs(a) < 2) look = a; }
      if (near < 75 || (m.visible && !o.p.p)) o.p.pose(moving ? 'walk' : o.mode === 'walk' ? 'stand' : o.mode, t, dt, !dt, { dist: gone, ground: step, lookAt: look, act: moving ? null : o.act, side: Math.sin(o.head) < 0 ? -1 : 1, sway: o.train ? o.train.swing * 0.12 : 0 });
      const mi = o.p.mirror; mi.visible = !!mirror && o.train === mirror.train && o.car === mirror.car; if (mi.visible) { mi.geometry = o.p.near; mi.matrix.multiplyMatrices(mirror.matrix, m.matrix); mi.matrixWorldNeedsUpdate = true; }
    }
  }
}
const BUSY = new Set(['knitting', 'typewriter', 'paper', 'book', 'fishbowl']);
const NONE = [], V = new THREE.Vector3(), W = new THREE.Vector3();
