// Where a person may stand, and how they get between a seat and a platform.
// While a train is docked, car x and station x differ only by the car's offset, and heights match.
import { STEP, WALL } from './wayout.js';
import { SPACING, DOORX } from './train.js';
import { isBack } from './path.js';
import { claim, aboard, leave } from './lifts.js';
import { FLIGHTS, fromPlat, on } from './flights.js';
export const DECK = 1.05, DOOR = [-DOORX, DOORX], off = (car) => (1 - car) * SPACING;
// A train that has turned back runs with its other end in front, so its left side is at the platform. Seen from the platform, everything in it is the other way round.
export const facing = (t) => isBack(t.s) ? -1 : 1;
export const EDGE = 2.31;                                               // as close to the track as anyone stands
export const PLAT = [
  { name: 'a', z: [EDGE, 8.8], solid: [...[-20, -12, -4, 4, 12].map((x) => [x - 0.7, 4.4, x + 0.7, 5.8]), ...[-16, 0, 16].map((x) => [x - 1.4, 8.3, x + 1.4, 9.5]), [-5, 8.4, -3, 9.5], [9.3, 8, 10.7, 9.5]],
    benches: [[-16.6, 8.7], [-15.4, 8.7], [-0.6, 8.7], [0.6, 8.7]], spots: [[-18, 3.4], [-13.8, 7], [-10, 3.6], [-7.6, 7.1], [-1.8, 3.5], [2.2, 6.6], [6.2, 3.4], [8, 7.2], [14, 3.6], [12, 7.4], [-21.5, 6.7], [-24, 3.4], [10.4, 3.5], [18.2, 3.4], [22, 3.3], [-5.8, 3.6], [24.6, 5.2], [-2.4, 6.4]] },
  { name: 'b', z: [EDGE, 6.85], solid: [...[-12, -6, 0, 6, 12].map((x) => [x - 0.35, 5.65, x + 0.35, 6.4]), ...[-9, 3].map((x) => [x - 1.4, 5.9, x + 1.4, 7.1]), [-20, 4.5, -15.6, 7.1], [8.2, 5.8, 9.8, 7.1], [12.2, 5.8, 13.8, 7.1]],
    benches: [[-9.6, 6.3], [-8.4, 6.3], [2.4, 6.3], [3.6, 6.3]], spots: [[-13.6, 3.5], [-11, 4.2], [-6.8, 3.5], [-3, 5.7], [-1, 3.5], [5, 4.6], [7.6, 3.5], [11, 5.2], [15, 3.7], [18.4, 5.4], [-22.6, 5.7], [-15, 3.4], [-9, 3.4], [2.6, 3.7], [21.8, 3.7], [13, 3.5], [24.4, 5], [-24.6, 3.6]] }];
// Stairs. Both platforms know the same flight, each in its own frame: x becomes k - x and z becomes sum - z.
const RUN = 6.4, climb = (z, z0, h) => Math.min(1, Math.max(0, (z - z0) / RUN)) * h;
export const LIFT = 24;                                                 // where the lift stands on every platform that has one
{ const { solid, benches, spots } = PLAT[1], plain = solid.filter((r) => r[0] !== -20), box = [[LIFT - 1.35, 5.1, LIFT - 0.95, 7.1], [LIFT + 0.95, 5.1, LIFT + 1.35, 7.1]], mark = [-20, 4.5, -16, 7.1];
  const make = (name, more, extra = {}, base = plain) => { const s = [...base, ...more, ...(extra.lift !== undefined ? box : [])]; return { name, z: [EDGE, 6.85], solid: s, benches, spots: spots.filter(([x, z]) => !s.some((r) => x > r[0] - 0.3 && x < r[2] + 0.3 && z > r[1] - 0.3 && z < r[3] + 0.3)), ...extra }; };
  const hall = [[-10.4, 5.9, -7.6, 7.1], [11.6, 5.9, 14.4, 7.1]], seats = { benches: [[-9.6, 6.3], [-8.4, 6.3], [12.4, 6.3], [13.6, 6.3]] };
  PLAT.push(make('c', [], { lift: [6] }), make('gull', [mark], { lift: [5] }), make('airport', [mark]), make('gull back', [mark], { lift: [3] }), make('kettle south', [mark], { lift: [2] }), make('button south', [mark], { lift: [11, 14, 20, 21] }), make('marmalade south', [mark], { ...seats, lift: [10] }, hall), make('mitten', [mark]), make('marmalade north', [mark], { ...seats, lift: [8] }, hall), make('button north', [mark], { lift: [7, 14, 20, 21] }));
  PLAT.push(make('saltshaker', []), make('lantern', [mark]), make('button east', [mark], { lift: [20, 21, 7, 11] }), make('lawn east', [mark]), make('pickle east', [mark], { lift: [18, 22, 24, 30] }), make('pond', [mark], { lift: [23] }), make('pickle west', [mark], { lift: [16, 22, 24, 30] }), make('lawn west', [mark]), make('button west', [mark], { lift: [14, 21, 7, 11] }), make('button red', [mark], { ...seats, lift: [14, 20, 7, 11] }, hall), make('pickle red', [mark], { lift: [16, 18, 24, 30] }));
  // the purple line, out and back
  PLAT.push(...[['pond below', [17]], ['pickle below east', [16, 18, 22, 30]], ['reef east', [29]], ['farm east', [28]], ['mole end'], ['farm west', [26]], ['reef west', [25]], ['pickle below west', [16, 18, 22, 24]]].map(([name, lift]) => make(name, [mark, ...(name === 'reef east' ? [[-24.6, 4.2, -20, 7.1]] : []), ...(name === 'mole end' ? [[16.7, 4.6, 24.1, 7.3]] : [])], { ...seats, ...(lift && { lift }) }, hall)));
  // things that stand on one platform only, and the name signs up in the air, which hang at head height
  const names = [[-7.8, 5.7, -3.9, 7.1], [4.3, 5.7, 7.9, 7.1]], more = { 9: [[-20.9, 5.3, -14.7, 7.1]], 12: [[-20, 4.9, -16.1, 6.7]], 22: [[-13, 4.4, -10.6, 7.1]], 26: [[6.2, 6.4, 10.4, 7.1]], 28: [[6.2, 6.4, 10.4, 7.1]] };
  PLAT.forEach((p, st) => { const l = [...(more[st] ?? []), ...([1, 2, 3, 4, 5, 6, 7, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22].includes(st) ? names : [])]; p.solid = [...p.solid, ...l]; p.spots = p.spots.filter(([x, z]) => !l.some((r) => x > r[0] - 0.4 && x < r[2] + 0.4 && z > r[1] - 0.4 && z < r[3] + 0.4)); });
  const flight = (a, b, x0, x1, za, zb, h) => { const sum = za + zb + RUN, k = 10; PLAT[a].stairs = { x0, x1, z0: za - 0.7, z1: za + RUN - 0.2, link: za + RUN - 0.4, to: b, k, sum, up: h, y: (z) => climb(z, za, h) }; PLAT[b].stairs = { x0: k - x1, x1: k - x0, z0: zb - 0.7, z1: zb + 0.8, link: zb + 0.6, to: a, k, sum, up: -h, y: (z) => -climb(z, zb, h) }; };
  flight(1, 2, 23.3, 26.3, 7.3, 7.3, 3.8); flight(0, 10, 5.1, 8.1, 9.7, 7.3, -2.6); }
export const onStairs = (st, x, z) => { const q = PLAT[st].stairs; return !!q && z > q.z0 && z < q.z1 && x > q.x0 && x < q.x1; };
// Out in the town is one more place to stand. It uses the world's own frame, and street.js says how high the ground is.
export const OUT = PLAT.length, street = { y: () => 0 }; PLAT.push({ name: 'street', z: [-1e4, 1e4], solid: [], benches: [], spots: [] });
// the top of a flight down to the street belongs to the platform, and so do the stairs up from the stations that have a hole in the pavement
const onTop = (st, x, z) => { const f = FLIGHTS[st]; return !!f && on(f, ...fromPlat(f, x, z)); };
// upAt() is how far you are past the doorway of the way out
export const UPS = { 0: 1, 26: -1, 27: -1 }, upAt = (st, x) => UPS[st] * x - WALL, upstairs = (st, x, z) => { if (!UPS[st]) return false; const q = upAt(st, x); return q > -1.5 && q < 6 && z > STEP.z0 + 0.3 && z < STEP.z1 - 0.3; };
// Mole End has a terrace above the platform, behind the wall, and stairs up to it. upper() is how high you are there, or null when you are not on it
export const TERRACE = { 27: { x0: 17, x1: 21.2, z0: 4.95, z1: 6.85, land: 23.7, edge: 7.75, back: 10.15, run: 0.42, up: 0.3, h: 3 } };
export const upper = (st, x, z) => { const t = TERRACE[st]; if (!t) return null; if (z > t.edge && z < t.back && Math.abs(x) < 26 || x >= t.x1 && x < t.land && z > t.z0 && z < t.back) return t.h; return x > t.x0 - 0.35 && x < t.x1 && z > t.z0 && z < t.z1 ? Math.min(t.h, Math.max(0, (x - t.x0 + 0.1) / t.run * t.up)) : null; };
// from anywhere to anywhere in a station, up or down the stairs to the terrace if need be
export function way(st, from, to) { const t = TERRACE[st]; if (!t) return route(st, from, to); const a = upper(st, ...from), b = upper(st, ...to), foot = [t.x0 - 0.9, 5.7], end = { x: to[0], z: to[1] }; if (a === null && b === null) return route(st, from, to); const X = (t.x1 + t.land) / 2, up = [{ x: t.x0 + 0.2, z: 5.9 }, { x: X, z: 5.9 }, { x: X, z: t.edge + 0.6 }]; if (a === null) return [...route(st, from, foot), ...up, end]; const high = from[1] > t.edge; if (b !== null) return high ? [end] : [...up.slice(1), end]; return [...(high ? up.slice().reverse() : [up[0]]), { x: foot[0], z: foot[1] }, ...route(st, foot, to)]; }
export const rise = (st, x, z) => { const u = upper(st, x, z); if (u !== null) return u; if (st === OUT) return street.y(x, z) - DECK; if (upstairs(st, x, z)) return Math.max(0, (upAt(st, x) - STEP.from + 0.1) / STEP.run * STEP.up); if (z > 6.9 && FLIGHTS[st]?.back) return 0; const q = PLAT[st].stairs; return q && z > q.z0 && x > q.x0 - 0.6 && x < q.x1 + 0.6 ? q.y(z) : 0; };
export const atLift = (st, x, z) => PLAT[st].lift !== undefined && Math.abs(x - LIFT) < 0.95 && z > 5.5;
// a natural way across a platform: the shortest path around the furniture, pulled tight
const G = 0.5, X0 = -26, NX = 105, grids = new Map();
function grid(st) { if (!grids.has(st)) { const p = PLAT[st], nz = Math.floor((p.z[1] - 2.75) / G) + 1, ok = new Uint8Array(NX * nz); for (let i = 0; i < NX; i++) for (let k = 0; k < nz; k++) ok[k * NX + i] = roomy(st, X0 + i * G, 2.75 + k * G) ? 1 : 0; grids.set(st, { nz, ok }); } return grids.get(st); }
const roomy = (st, x, z) => !PLAT[st].solid.some((r) => x > r[0] - 0.28 && x < r[2] + 0.28 && z > r[1] - 0.28 && z < r[3] + 0.28);
const sees = (st, a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.15); for (let i = 0; i <= n; i++) if (!roomy(st, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
export function route(st, from, to) {
  const end = { x: to[0], z: to[1] }; if (sees(st, from, to)) return [end]; const { nz, ok } = grid(st);
  const near = ([x, z]) => { let b = 0, bd = 1e9; for (let k = 0; k < nz; k++) for (let i = 0; i < NX; i++) if (ok[k * NX + i]) { const d = (X0 + i * G - x) ** 2 + (2.75 + k * G - z) ** 2; if (d < bd) { bd = d; b = k * NX + i; } } return b; }, at = (c) => [X0 + (c % NX) * G, 2.75 + Math.floor(c / NX) * G];
  const a = near(from), b = near(to), cost = new Float32Array(NX * nz).fill(1e9), prev = new Int32Array(NX * nz).fill(-1), done = new Uint8Array(NX * nz), open = [a], T = at(b), h = (c) => { const p = at(c); return Math.hypot(p[0] - T[0], p[1] - T[1]); }; cost[a] = 0;
  while (open.length) { let m = 0; for (let i = 1; i < open.length; i++) if (cost[open[i]] + h(open[i]) < cost[open[m]] + h(open[m])) m = i; const c = open.splice(m, 1)[0]; if (c === b) break; if (done[c]) continue; done[c] = 1; const i = c % NX, k = Math.floor(c / NX); for (let x = -1; x < 2; x++) for (let z = -1; z < 2; z++) { const I = i + x, K = k + z, n = K * NX + I; if ((!x && !z) || I < 0 || K < 0 || I >= NX || K >= nz || !ok[n] || done[n]) continue; const d = cost[c] + Math.hypot(x, z) * G; if (d < cost[n]) { cost[n] = d; prev[n] = c; open.push(n); } } }
  const pts = [to]; for (let c = b; c >= 0; c = prev[c]) pts.push(at(c)); pts.reverse(); const out = []; let p = from, i = 0; while (i < pts.length) { let j = pts.length - 1; while (j > i && !sees(st, p, pts[j])) j--; p = pts[j]; out.push({ x: p[0], z: p[1] }); i = j + 1; } return out;
}
// the ways from one platform to another at the same station
export function climbPath(st, from, to, lane = 0) { const q = PLAT[st].stairs, b = PLAT[q.to].stairs, x = (q.x0 + q.x1) / 2 + lane, foot = [x, q.z0 - 0.7], top = [q.k - x, b.z0 - 0.7]; return [...route(st, from, foot), { x, z: q.link + 0.05, link: q.to, q }, { x: top[0], z: top[1] }, ...route(q.to, top, to)]; }
// People queue beside the lift, step in when it is their turn, and come out when the doors open again.
export function liftPath(st, from, to, _lane = 0, b = PLAT[st].lift[0]) { const q = [LIFT - 1.7, 4.1], out = [LIFT - 0.2, 3.7]; return [...route(st, from, q), { x: q[0], z: q[1], call: b }, { x: LIFT, z: 4.7 }, { x: LIFT + 0.45, z: 6.35, lift: b }, { x: LIFT, z: 4.7 }, { x: out[0], z: out[1], free: true }, ...route(b, out, to)]; }
// the tread under a foot, compared with the smooth slope a body follows
const TREAD = 0.4; export const tread = (st, x, z) => { const q = PLAT[st].stairs; if (!q || z < q.z0 || x < q.x0 - 0.6 || x > q.x1 + 0.6) return 0; const a = q.z0 + 0.7, n = Math.floor((z - a) / TREAD); return n < 0 ? 0 : q.y(a + (n + 0.5) * TREAD); };
export const ways = (st) => [PLAT[st].stairs && { to: PLAT[st].stairs.to, path: climbPath }, ...(PLAT[st].lift || []).map((b) => ({ to: b, path: (s, f, t, l) => liftPath(s, f, t, l, b) }))].filter(Boolean);
// a flight may start a little way behind the edge of the platform, and the floor goes on up to it
const landing = (st, x, z) => { const q = PLAT[st].stairs; return !!q && z >= PLAT[st].z[1] && z <= q.z0 && x > q.x0 && x < q.x1; };
export const platFree = (st, x, z) => { const p = PLAT[st]; return onStairs(st, x, z) || landing(st, x, z) || upper(st, x, z) !== null || upstairs(st, x, z) || onTop(st, x, z) || Math.abs(x) < 26.3 && z >= p.z[0] && z <= p.z[1] && !p.solid.some((r) => x > r[0] && x < r[2] && z > r[1] && z < r[3]); };
// between two seats that face each other there is room to stand right at the window
export const BOOTH = 2.145, booth = (x) => Math.abs(Math.abs(x) - BOOTH) < 0.3;
export const nook = (x) => Math.abs(x) < 0.72, byDoor = (x, w = 0.8) => Math.abs(Math.abs(x) - DOORX) < w;
export const carFree = (x, z) => (Math.abs(z) < 0.52 && Math.abs(x) < 7.3) || (byDoor(x) && Math.abs(z) < 1.54) || (booth(x) && Math.abs(z) < 1.52) || (nook(x) && z < 0 && z > -1.1);
const nearDoor = (x) => (x < 0 ? DOOR[0] : DOOR[1]);
export const aisleOf = (q) => [q.x + (Math.abs(Math.cos(q.yaw)) > 0.5 ? Math.cos(q.yaw) * 0.55 : 0), 0];
// each step is { x, z } in the current frame, and 'swap' moves the walker into the other frame
export function pathOut(from, car, to, st, k = 1) { const d = nearDoor(from[0]), o = off(car), out = [k * (d + o), 2.9]; return [{ x: from[0], z: 0 }, { x: d, z: 0 }, { x: d, z: 1.81 * k, swap: 'plat', car, k }, { x: out[0], z: out[1] }, ...(to ? route(st, out, to) : [])]; }
export function pathIn(from, car, to, st, k = 1) { const o = off(car), d = to ? nearDoor(to[0]) : (Math.abs(k * from[0] - o - DOOR[0]) < Math.abs(k * from[0] - o - DOOR[1]) ? DOOR[0] : DOOR[1]); return [...route(st, from, [k * (d + o), 2.9]), { x: k * (d + o), z: 1.91, swap: 'car', car, k }, { x: d, z: 0 }, ...(to ? [{ x: to[0], z: 0 }] : [])]; }
const stop = (p) => p.swap || p.free || p.link !== undefined || p.lift !== undefined || p.call !== undefined;
// walk o along o.path. gate() says whether the doors will let them through.
export function follow(o, dt, speed, gate) {
  const p = o.path[0]; if (!p) return false; const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), step = speed * dt; if (d > 0.02) o.head = Math.atan2(dz, dx);
  // round the corners a little instead of marching to the exact spot
  if (o.st !== null && o.st !== undefined && o.path.length > 1 && d < 0.4 && !stop(p) && !stop(o.path[1])) { o.path.shift(); return true; }
  if (d > step) { o.x += dx / d * step; o.z += dz / d * step; return true; }
  o.x = p.x; o.z = p.z; if (p.call !== undefined && !claim(o)) { o.wait = 0.3; o.head = 0.9; return true; } if (p.lift !== undefined && !aboard(o, p.lift)) { o.wait = 0.12; o.head = -Math.PI / 2; return true; } if (p.free) leave(o); if (p.link !== undefined) { const { k, sum } = p.q, X = k - o.x, Z = sum - o.z; if (o.vx !== undefined) { o.vx = k - o.vx; o.vz = sum - o.vz; } o.x = X; o.z = Z; o.head += Math.PI; o.yaw += Math.PI; o.change(p.link); }
  if (p.swap) { if (!gate()) { o.path = []; o.stuck = true; return false; } const k = p.k ?? 1, s = off(p.car), over = (x) => p.swap === 'plat' ? k * (x + s) : k * x - s; o.x = over(o.x); o.z *= k; if (o.vx !== undefined) { o.vx = over(o.vx); o.vz *= k; } if (k < 0) { o.head += Math.PI; o.yaw += Math.PI; } o.swap(p); }
  o.path.shift(); return o.path.length > 0;
}
