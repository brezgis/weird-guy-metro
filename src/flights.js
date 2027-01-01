// The staircases between the platforms and the street. You walk all of them, every step of the way.
// Each one has its own frame: x runs down the flight from its top edge, z goes across, and y = 0 is the floor at the top.
import * as THREE from 'three';
import { STOP_S, height, frame } from './path.js';
const Q = Math.PI / 2, SLOPE = 1.3, DECK = 1.05, LEVEL = 0.9;
// End flights go straight on from the end of a platform. The yellow line's older stairs run down along the railing at the back. Saltshaker Bridge is over the river, so its flight goes away from the track to reach the bank.
const END = [-1, 5.6], BACK = 'back', PLAN = { 1: END, 3: END, 4: END, 6: [1, 5.6], 7: END, 9: [1, 5.6], 11: END, 14: END, 20: END, 22: END, 12: 'side', 13: END, 15: BACK, 16: BACK, 17: END, 18: BACK, 19: BACK }, GROUND = { 3: -0.7, 9: 17 }, LIFTED = [16, 18];   // LIFTED: a lift stands beside the way to the stairs, which leaves only a narrow gate
export const FLIGHTS = {};
for (const [k, plan] of Object.entries(PLAN)) {
  const st = +k, s = STOP_S[st], back = plan === BACK, side = plan === 'side', dir = Array.isArray(plan) ? plan[0] : -1, own = new THREE.Matrix4().makeRotationY(side ? -Q : dir < 0 ? Math.PI : 0).setPosition(back ? 24.5 : side ? 25.2 : dir * 27.4, DECK, back ? 8.2 : side ? 7.4 : plan[1]);
  const H = DECK + height(s) - (GROUND[st] ?? 0), f = FLIGHTS[st] = { st, back, side, dir, H, R: H * SLOPE, n: Math.round(H / 0.3), w: back ? 0.6 : 0.8, flat: back ? 1.75 : side ? 0.8 : 1.5, own, M: frame(s).multiply(own), top: height(s) + DECK };
  f.inv = f.M.clone().invert(); f.ownInv = own.clone().invert();
  // the way on to it, in the platform's frame
  const gx = LIFTED.includes(st) ? 26.1 : 25.75; f.inner = back ? [gx, 6.1] : side ? [25.2, 6.1] : [dir * 25.85, 5.1]; f.gate = back ? [gx, 7.5] : side ? [25.2, 7.2] : [dir * 26.8, 5.5];
}
// where the street entrance of an underground station goes down. `a` is the entrance's own frame
export function well(a) { const H = 2.6, R = 3.5, M = a.clone().multiply(new THREE.Matrix4().makeRotationY(Q).setPosition(0, 0, 0.95)); return { well: true, H, R, n: 9, w: 0.75, flat: 0.3, M, inv: M.clone().invert(), top: M.elements[13] }; }
const turn = (m, x, z) => { const e = m.elements; return [e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]]; };
export const into = (f, x, z) => turn(f.inv, x, z), outOf = (f, u, v) => turn(f.M, u, v), fromPlat = (f, x, z) => turn(f.ownInv, x, z);
// is there something to stand on, from the platform's edge down to a little way past the last step?
export const on = (f, u, v) => (u >= -f.flat && u <= f.R + LEVEL && Math.abs(v) < f.w) || (!!f.back && u >= -f.flat && u < -0.15 && v > -f.w && v < 1.6);
export const fall = (f, u) => -f.H * Math.min(1, Math.max(0, u / f.R));                         // the smooth slope a body follows
export const step = (f, u) => u <= 0 || u >= f.R ? fall(f, u) : -Math.min(f.n, Math.floor(u / f.R * f.n) + 1) * f.H / f.n;      // the tread under a foot
export const foot = (f, more = LEVEL + 0.4) => outOf(f, f.well ? -more : f.R + more, 0);
export const near = (x, z, r = 40) => Object.values(FLIGHTS).filter((f) => { const [u, v] = into(f, x, z); return u > -r && u < f.R + r && Math.abs(v) < r; });
// does a line of sight meet the flight? o and d are in the world
export function seen(f, o, d, far = 45) { const e = f.inv.elements; for (let t = 0.3; t < far; t += 0.15) { const x = o.x + d.x * t, z = o.z + d.z * t, y = o.y + d.y * t - f.top, u = e[0] * x + e[8] * z + e[12], v = e[2] * x + e[10] * z + e[14]; if (Math.abs(v) < f.w + 0.3 && u > (f.well ? 0 : -0.2) && u < f.R + 0.2) { const h = fall(f, u); if (y < h + 0.15 && y > h - 0.7) return [t, u, v]; } if (!f.well && Math.abs(u + 0.1) < 0.2 && Math.abs(v) < 1.3 && y > 0 && y < 3.4) return [t, 0, 0]; } return null; }
