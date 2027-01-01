// Everything that drives, rides or strolls about town follows a clock of its own. When somebody is in the way the clock slows down and stops, so nobody has to go through anybody.
const all = [], BRAKE = 0.75;
export { all as clocks };
export const you = { on: false, x: 0, y: 0, z: 0 };
// long and wide are in metres, and v is the usual speed. A rider and a bicycle share one clock
export function clock(long, wide, v, kind = 'car') { const c = { long, wide, v, kind, lag: 0, go: 1, q: null, x: 0, z: 0, hx: 1, hz: 0, waits: 0 }; all.push(c); return c; }
// a way round a block, with soft corners
const Q = Math.PI / 2;
export const round = (x0, z0, x1, z1, R = 5) => { const w = x1 - x0 - 2 * R, d = z1 - z0 - 2 * R, q = Q * R, len = 2 * (w + d) + 4 * q; return { len, at: (u, o) => { u = ((u % len) + len) % len; let k = 0; const L = [w, q, d, q, w, q, d, q]; while (u > L[k]) u -= L[k++]; const c = [[x1 - R, z0 + R], [x1 - R, z1 - R], [x0 + R, z1 - R], [x0 + R, z0 + R]][k >> 1], a = -Q + (k >> 1) * Q + (k % 2 ? u / R : 0), b = k % 2 ? 0 : u - (k % 4 ? d : w); o.x = c[0] + Math.cos(a) * R - Math.sin(a) * b; o.z = c[1] + Math.sin(a) * R + Math.cos(a) * b; o.a = a + Q; return o; } }; };
// Where cars go: round and round, always on the right, so that none of them has to come from nowhere. Each trip is a rectangle of real roads, and some of them cross the river.
const TRIPS = [[-300, -196, -20, 300], [130, -196, 310, 140], [-20, -140, 130, 140], [-300, -140, 310, 0], [-130, 0, 310, 140], [-300, 0, -130, 300], [-130, -196, -20, 140], [-300, -196, -130, 0], [-130, 140, -20, 300]];
export function trip(k, v, long, wide) {
  const o = {}, own = clock(long, wide, v);
  // a few follow the main road out into the country, and turn round far away in the mist
  if (k % 8 === 5) { const p = round(-1100, -1.6, 1100, 1.6, 1.55), u0 = (k * 0.37 % 1) * p.len; return [(q, t) => { p.at(u0 - t * v, o); q.position.set(o.x, 0.13, o.z); q.rotation.y = Math.PI - o.a; }, own]; }
  const [x0, z0, x1, z1] = TRIPS[k % 9], back = (k / 9 | 0) % 2 === 1, e = back ? -1.6 : 1.6, p = round(x0 + e, z0 + e, x1 - e, z1 - e, back ? 5 : 3.4), u0 = (k * 0.618 % 1) * p.len; return [(q, t) => { p.at(u0 + (back ? -t : t) * v, o); q.position.set(o.x, 0.13, o.z); q.rotation.y = (back ? Math.PI : 0) - o.a; }, own];
}
const R = 0.28;
function room(c) {   // how much space there is in front, in metres
  let gap = 99; const see = (x, z, half, side) => { const dx = x - c.x, dz = z - c.z, f = dx * c.hx + dz * c.hz; if (f > 0 && Math.abs(dz * c.hx - dx * c.hz) < side) gap = Math.min(gap, f - c.long / 2 - half); };
  c.you = false; if (you.on && Math.abs(you.y - c.q.position.y) < 2) { see(you.x, you.z, R, c.wide / 2 + R - 0.04); c.you = gap < 2; }
  if (c.kind !== 'walk') for (const o of all) if (o !== c && o.q && o.kind !== 'walk' && Math.abs(o.x - c.x) < 14 && Math.abs(o.z - c.z) < 14 && o.hx * c.hx + o.hz * c.hz > 0.5 && o.q.scale.x > 0.5) see(o.x, o.z, o.long / 2, (c.wide + o.wide) * 0.42);
  // at a junction, whoever is farther from the place where the two ways cross lets the other one through
  if (c.kind !== 'walk') for (const o of all) { if (o === c || !o.q || o.kind === 'walk' || Math.abs(o.x - c.x) > 16 || Math.abs(o.z - c.z) > 16 || Math.abs(o.hx * c.hx + o.hz * c.hz) > 0.5) continue; const dx = o.x - c.x, dz = o.z - c.z, f = dx * c.hx + dz * c.hz, g = -(dx * o.hx + dz * o.hz); if (f < 0 || g < -(o.long + c.wide) / 2 - 0.4 || g > 9 + o.long / 2 || f < g || (f === g && all.indexOf(c) < all.indexOf(o))) continue; gap = Math.min(gap, f - c.long / 2 - o.wide / 2 - 0.4); }
  return gap;
}
export function traffic(dt) {
  for (const c of all) { if (!c.q) continue; const a = c.q.rotation.y; c.x = c.q.position.x; c.z = c.q.position.z; c.hx = Math.cos(a); c.hz = -Math.sin(a); }
  for (const c of all) { if (!c.q) continue; c.hold = Math.max(0, (c.hold || 0) - dt); const gap = room(c) - 0.5, want = c.hold > 0 ? 0 : Math.max(0, Math.min(1, gap / (c.v * BRAKE))); c.go = gap < 0.05 ? 0 : c.go + (want - c.go) * Math.min(1, dt * (want < c.go ? 14 : 2.5)); c.go = Math.min(c.go, Math.max(0, gap) / Math.max(1e-3, c.v * dt)); c.lag += dt * (1 - c.go); c.waits = c.you && c.go < 0.1 ? c.waits + dt : 0; }
}
// the first time something has waited long enough to say so
export function impatient() { for (const c of all) if (c.waits > 2.5 && !c.said) { c.said = true; return c; } else if (!c.waits) c.said = false; return null; }
// would you be inside something here? If you already are, any step away from its middle is fine
export function bumps(x, z, folk) {
  if (!you.on) return false; const closer = (o) => Math.hypot(x - o.x, z - o.z) < Math.hypot(you.x - o.x, you.z - o.z);
  for (const c of all) { if (!c.q || c.kind === 'walk' || Math.abs(c.x - x) > 6 || Math.abs(c.z - z) > 6 || Math.abs(c.q.position.y - you.y) > 2 || c.q.scale.x < 0.5) continue; const dx = x - c.x, dz = z - c.z; if (Math.abs(dx * c.hx + dz * c.hz) < c.long / 2 + R && Math.abs(dz * c.hx - dx * c.hz) < c.wide / 2 + R && closer(c)) return true; }
  for (const o of folk) { const m = o.p.mesh, q = m.position; if (m.visible && Math.abs(q.x - x) < 0.5 && Math.abs(q.z - z) < 0.5 && Math.abs(q.y - you.y) < 1.2 && Math.hypot(q.x - x, q.z - z) < 0.5 && closer(q)) return true; }
  return false;
}
