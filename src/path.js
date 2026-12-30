// The track. This file is the contract: every other file asks it where things are.
// The line is a rounded rectangle, always turning left. s is metres along it. Its two short ends are straight in the middle, because Pickle Bend and Button Market have platforms there.
// Local frame: heading, up, right. Platforms are always on the right.
import * as THREE from 'three';
export const L = 380, R = 70, ARC = 60 + 40 * Math.PI + 60, TOTAL = 2 * L + 2 * ARC;   // ARC is the whole way round one end
export const DEEP = -12, HIGH = 8;
export const CLIMB = [285, 470], DROP = [918, 1096], PICKLE_Y = 6.5, BUTTON_Y = -8.5;
export const STATION_A = 110, STATION_B = L + ARC + 260, STATION_LEN = 52, PICKLE_R = L + ARC / 2, BUTTON_R = 2 * L + ARC * 1.5;
export const RIVER = [48, 92];                       // x range of the water
export const AQUA = [234, 286];                      // glass tunnel under the river
// The teal line is a second loop. Its s starts at TEAL, so one number says both which line and where.
// South of Gull Landing its two tracks run side by side, and MID is the line halfway between them. Tunnels and cuttings are built along MID.
export const TEAL = 10000, MID = 20000, YEL = 30000, isTeal = (s) => s > TEAL / 2 && s < YEL - 5000, isYel = (s) => s >= YEL - 5000, lineOf = (s) => isYel(s) ? 'yellow' : isTeal(s) ? 'teal' : 'red';
function route(x, z, a, steps) { const legs = []; let s = 0; for (const [deg, r] of steps) { if (!deg) { legs.push({ s, l: r, x, z, a, r: 0 }); s += r; x += Math.cos(a) * r; z += Math.sin(a) * r; continue; }
  const e = Math.sign(deg), l = Math.abs(deg) * Math.PI / 180 * r, cx = x - Math.sin(a) * r * e, cz = z + Math.cos(a) * r * e; legs.push({ s, l, x, z, a, r: r * e, cx, cz }); s += l; a += e * l / r; x = cx + Math.sin(a) * r * e; z = cz - Math.cos(a) * r * e; } legs.len = s; return legs; }
const LOOP = route(-107, -91, 0, [[0, 54], [-90, 47], [0, 556], [90, 48], [0, 53], [-180, 48], [0, 60], [-90, 48], [0, 652], [90, 40], [0, 164.3], [-90, 69.2], [0, 60], [-90, 69.2], [0, 176.3], [90, 40], [0, 289.6], [90, 48], [0, 53], [-180, 48], [0, 60], [-90, 48], [0, 385.6], [-90, 47], [0, 176.3], [90, 62.2], [0, 60], [90, 62.2], [0, 110.3]]);
const RLOOP = route(-L / 2, R, 0, [[0, L + 30], [-90, 40], [0, 60], [-90, 40], [0, L + 60], [-90, 40], [0, 60], [-90, 40], [0, 30]]);
const SPINE = route(-9.5, -235, Math.PI / 2, [[0, 97], [90, 43.5], [0, 164.3], [-90, 65.7], [0, 60], [-90, 65.7], [0, 176.3], [90, 43.5], [0, 289.6]]);
// The yellow line runs along the main road on tall legs, out on one side and back on the other, with a turning loop at each end.
// Both halves are the same shape, so HALF is all anyone needs to know about its height.
export const YX = 430, YTOP = 14, YEND = 7.5; const R2 = 45, R1 = (26.5 + R2 * Math.cos(75 * Math.PI / 180)) / (1 - Math.cos(75 * Math.PI / 180)), END = [[75, R1], [-165, R2], [0, 60], [-165, R2], [75, R1]];
const YLOOP = route(-YX, 3.5, 0, [[0, 2 * YX], ...END, [0, 2 * YX], ...END]);
export const TOTAL3 = YLOOP.len, HALF = TOTAL3 / 2, LANTERN = YEL + YLOOP[9].s + 30, POND = YEL + YLOOP[3].s + 30, EAST = (x) => YEL + x + YX, WEST = (x) => YEL + HALF + YX - x, SALT = L + ARC + 120;
export const TOTAL2 = LOOP.len, MIDLEN = SPINE.len, OUT = (z) => TEAL + LOOP[2].s - 138 - z, BACK = (z) => TEAL + LOOP[8].s + z + 790;   // s on the way out and on the way back, by z
const on = (k, d) => TEAL + LOOP[k].s + d;
export const STATION_C = on(0, 27), GULL_OUT = OUT(-262), AIRPORT = on(6, 30), GULL_BACK = BACK(-262), KETTLE_S = on(10, 27), BUTTON_S = on(12, 30), MARM_S = on(14, 147.3), MITTEN = on(20, 30), MARM_N = on(24, 29), BUTTON_N = on(26, 30);
export const STOP_S = [STATION_A, STATION_B, STATION_C, GULL_OUT, AIRPORT, GULL_BACK, KETTLE_S, BUTTON_S, MARM_S, MITTEN, MARM_N, BUTTON_N, SALT, LANTERN, EAST(-286), EAST(-75), EAST(260), POND, WEST(260), WEST(-75), WEST(-286), BUTTON_R, PICKLE_R], BELOW = [0, 8, 10, 21];   // the platforms, and which of them are underground
export const len = (s) => isYel(s) ? TOTAL3 : isTeal(s) ? TOTAL2 : TOTAL;
export const mod = (s) => isYel(s) ? YEL + (((s - YEL) % TOTAL3) + TOTAL3) % TOTAL3 : s >= MID - 1000 ? Math.max(MID, Math.min(MID + MIDLEN - 1e-6, s)) : isTeal(s) ? TEAL + (((s - TEAL) % TOTAL2) + TOTAL2) % TOTAL2 : ((s % TOTAL) + TOTAL) % TOTAL;
export const ahead = (a, b) => { const l = len(a); return (((b - a) % l) + l) % l; };                       // metres from a on to b, along one line
export const apart = (a, b) => { const p = at(a), q = at(b); return Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); };
export const bend = (s) => { s = mod(s); const r = (isYel(s) ? leg(YLOOP, s - YEL) : isTeal(s) ? leg(LOOP, s - TEAL) : leg(RLOOP, s)).r; return r ? -1 / r : 0; };
const leg = (legs, u) => { let k = legs.length - 1; while (k && legs[k].s > u) k--; return legs[k]; };
// the big bridge climbs from Gull Landing and comes down on the island
export const deck = (z) => 9.5 + 6.5 * smooth(-294, -430, z) - 10 * smooth(-510, -690, z);
// where a teal s is along MID, or -1 where the tracks are not side by side
const SIDE = { 9: [1, 1], 10: [2, 1], 11: [3, 1], 12: [4, 1], 13: [5, 1], 14: [6, 1], 15: [7, 1], 16: [8, 1], 23: [7, -1], 24: [6, -1], 25: [5, -1], 26: [4, -1], 27: [3, -1], 1: [1, -1] };
function mid(u) { const g = leg(LOOP, u), k = LOOP.indexOf(g), d = u - g.s, q = SIDE[k]; if (q) { const m = SPINE[q[0]], f = d / g.l; return m.s + m.l * (q[1] > 0 ? f : 1 - f); }
  if (k === 0) return SPINE[2].s + 54 - d; if (k === 28) return SPINE[2].s + 164.3 - d; const p = at(u + TEAL, {}, true); if ((k === 2 || k === 8) && p.z > -235) return p.z + 235; if (k === 22 && p.z < 430) return SPINE[8].s + p.z - 140.4; return -1; }
export const toMid = (s) => { const u = mid(mod(s) - TEAL); return u < 0 ? -1 : MID + u; };
// a slope with soft ends and an even middle
const slope = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))), k = 0.16, v = 1 / (1 - k); return t < k ? v * t * t / (2 * k) : t > 1 - k ? 1 - v * (1 - t) ** 2 / (2 * k) : v * (t - k / 2); };
const K2 = SPINE[2].s, K4 = SPINE[4].s, K6 = SPINE[6].s + 120.3, K8 = SPINE.len;
const midHeight = (u) => 9.5 + 2.3 * slope(2, K2 - 2, u) - 6.8 * slope(K2 + 58, K4 - 3, u) - 19.6 * slope(K4 + 62, K6 - 1, u) + 34.6 * slope(K6 + 55, K8, u);
export const MARM = MID + K6 + 27;                                                       // the middle of the teal hall at Marmalade Square
export function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

export function height(s) {
  s = mod(s);
  if (isYel(s)) { const w = (s - YEL) % HALF, e = YLOOP[3].s, d = YTOP - YEND; return w < 112 ? YTOP - d + d * slope(e + 64, HALF + 110, w + HALF) : YTOP - d * slope(738, e - 4, w) + d * slope(e + 64, HALF + 110, w); }
  if (s >= MID) return midHeight(s - MID);
  if (isTeal(s)) { const u = s - TEAL, m = mid(u); if (m >= 0) return midHeight(m); if (u < LOOP[3].s || (u >= LOOP[8].s && u < LOOP[9].s)) return deck(at(s, {}, true).z); if (u < LOOP[8].s) return 6; return u < LOOP[20].s ? 20 + 6 * slope(LOOP[17].s, LOOP[20].s - 2, u) : 26 - 6 * slope(LOOP[20].s + 62, LOOP[22].s + 96, u); }
  if (s < 800) return DEEP + (PICKLE_Y - DEEP) * slope(...CLIMB, s) + (HIGH - PICKLE_Y) * slope(PICKLE_R + 33, PICKLE_R + 110, s);
  return HIGH + (BUTTON_Y - HIGH) * slope(...DROP, s) + (DEEP - BUTTON_Y) * slope(BUTTON_R + 33, TOTAL, s);
}
export function at(s, out = {}, flat) {
  s = mod(s);
  let x, z, hx, hz;
  { const y = isYel(s), m = !y && s >= MID, red = s < TEAL / 2, g = red ? leg(RLOOP, s) : y ? leg(YLOOP, s - YEL) : m ? leg(SPINE, s - MID) : leg(LOOP, s - TEAL), d = s - (red ? 0 : y ? YEL : m ? MID : TEAL) - g.s; if (g.r) { const e = Math.sign(g.r), a = g.a + d / g.r; x = g.cx + Math.sin(a) * g.r; z = g.cz - Math.cos(a) * g.r; hx = Math.cos(a); hz = Math.sin(a); } else { hx = Math.cos(g.a); hz = Math.sin(g.a); x = g.x + hx * d; z = g.z + hz * d; } out.x = x; out.z = z; out.hx = hx; out.hz = hz; if (!flat) out.y = height(s); return out; }
}
export function point(s, lat, up, v = new THREE.Vector3()) {
  const p = at(s); return v.set(p.x - p.hz * lat, p.y + up, p.z + p.hx * lat);
}
// level frame at s: x forward, y up, z right
export function frame(s) {
  const p = at(s);
  return new THREE.Matrix4().makeBasis(new THREE.Vector3(p.hx, 0, p.hz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-p.hz, 0, p.hx)).setPosition(p.x, p.y, p.z);
}
let NEAR1, NEAR2;
// how far it is to the red and teal lines alone
export const distToOld = (x, z) => distToTrack(x, z, true);
let NEAR3;
export function distToTrack(x, z, old = false) {
  let d = 1e9; for (const p of NEAR1 ??= Array.from({ length: Math.ceil(TOTAL) }, (_, k) => at(k))) d = Math.min(d, Math.hypot(x - p.x, z - p.z)); for (const p of NEAR2 ??= Array.from({ length: Math.ceil(TOTAL2 / 3) }, (_, k) => at(TEAL + k * 3)).filter((p) => p.z > -330 && p.y > -7)) d = Math.min(d, Math.hypot(x - p.x, z - p.z)); if (!old) for (const p of NEAR3 ??= Array.from({ length: Math.ceil(TOTAL3 / 3) }, (_, k) => at(YEL + k * 3))) d = Math.min(d, Math.hypot(x - p.x, z - p.z)); return d;
}
const find = (a, b, y) => { const up = height(b) > height(a); for (let s = a; s < b; s += 0.25) if (up ? height(s) >= y : height(s) <= y) return s; return b; };
export const PORTAL_OUT = find(...CLIMB, -5.7), SURFACE_UP = find(...CLIMB, 0.3);
export const SURFACE_DOWN = find(...DROP, 0.3), PORTAL_IN = find(...DROP, -5.7);
// the same four points for the teal tunnel, along MID
const find2 = (a, b, y) => { const up = midHeight(b) > midHeight(a); for (let u = a; u < b; u += 0.25) if (up ? midHeight(u) >= y : midHeight(u) <= y) return MID + u; return MID + b; };
export const DOWN2 = find2(K4 + 60, K6, 0.3), IN2 = find2(K4 + 60, K6, -5.7), OUT2 = find2(K6 + 54, K8, -5.7), UP2 = find2(K6 + 54, K8, 0.3);
// 0 in the tunnel, 1 in the open, blending just inside each portal
export function daylight(s) {
  s = mod(s); if (isYel(s)) return 1; if (isTeal(s)) { const m = s >= MID ? s : toMid(s); return m < 0 ? 1 : Math.max(1 - smooth(IN2 - 2, IN2 + 7, m), smooth(OUT2 - 7, OUT2 + 2, m)); }
  return Math.min(smooth(PORTAL_OUT - 7, PORTAL_OUT + 2, s), 1 - smooth(PORTAL_IN - 2, PORTAL_IN + 7, s));
}
