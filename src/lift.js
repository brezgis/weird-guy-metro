// A lift: a small room at x = 24 on any platform that has one, with doors that really close.
import * as THREE from 'three';
import { C, sign, text, boxGeo } from './kit.js';
import { LIFT, PLAT } from './nav.js';
import { openness } from './lifts.js';
import { STOP_S, lineOf, height } from './path.js';
// where the trains go from each platform that a lift can reach
export const TOWARDS = { 2: 'Gull Landing', 6: 'Button Market', 3: 'Goose Island', 5: 'Upper Kettle', 7: 'Mitten Mountain', 11: 'Upper Kettle', 8: 'Mitten Mountain', 10: 'Button Market', 14: 'Far Pond', 20: 'Lantern Park', 16: 'Far Pond', 18: 'Lantern Park', 21: 'Marmalade Square', 22: 'Saltshaker Bridge', 17: 'Lantern Park', 23: 'Mole End', 24: 'Mole End', 25: 'Mole End', 26: 'Mole End', 28: 'Far Pond', 29: 'Far Pond', 30: 'Far Pond' };
const doors = [], W = 0.97, INK = { red: C.tomato, teal: C.teal, yellow: C.sun, purple: '#8f63d6' };
export function lift(m, hang, paint, st) {
  // up in the air the shaft goes on below the platform, all the way to the ground (or to the bottom of the sea)
  { const y = height(STOP_S[st]), H = y + 0.75; if (y > 2) { const wet = st === 3 || st === 5 || st === 17, low = -y - (wet ? 7 : 0.4), top = 0.72, tall = top - low; m.box(2.2, tall, 1.5, '#8fd3ea', LIFT, low, 6.08, 0.03); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(0.34, tall, 0.34, C.lilac, LIFT + a * 1.15, low, 6.08 + b * 0.8, 0.06);
    const n = Math.max(1, Math.round((H - 1) / 2.6)); for (let k = 0; k <= n; k++) m.box(2.72, 0.26, 2.02, k ? C.white : C.lilac, LIFT, -y + 0.02 + (H - 0.32) * k / n, 6.08, 0.06); m.box(3.1, wet ? 0.7 : 0.4, 2.4, C.white, LIFT, wet ? -y - 1.9 : -y - 0.2, 6.08, 0.1);
    for (const e of [-1, 1]) m.box(0.09, tall - 0.4, 0.09, C.navy, LIFT + e * 0.5, low + 0.2, 6.08 - 0.77, 0.02); } }
  const x = LIFT, c = C.lilac; for (const e of [-1, 1]) m.box(0.36, 3.2, 1.98, c, x + e * 1.15, 1.05, 6.08, 0.08);
  m.box(1.96, 3.2, 0.14, '#fff3d9', x, 1.05, 6.98, 0.02); m.box(1.94, 0.03, 1.9, C.sun, x, 1.05, 6.06, 0.01); m.box(2.9, 0.3, 2.2, C.white, x, 4.2, 6.08, 0.1); m.box(1.94, 0.6, 0.3, C.navy, x, 3.6, 5.25, 0.04); m.lamp(1.2, 0.08, 0.8, '#fff4c8', x, 4.13, 6.2, 0.03);
  // one button for each platform, in the colour of its line, and the highest platform on top
  [st, ...PLAT[st].lift].sort((p, q) => height(STOP_S[p]) - height(STOP_S[q]) || p - q).forEach((q, k) => m.box(0.16, 0.16, 0.05, INK[lineOf(STOP_S[q])], x - 0.5, 2.2 + k * 0.25, 6.89, 0.05)); m.box(1.5, 0.08, 0.08, C.sun, x, 1.95, 6.86, 0.03);
  const to = PLAT[st].lift, kinds = ['red', 'teal', 'yellow', 'purple'].filter((l) => l !== lineOf(STOP_S[st]) && to.some((q) => lineOf(STOP_S[q]) === l)), small = to.length > 1 ? `Up and down to the ${kinds.join(' and ')} line${kinds.length > 1 ? 's' : ''}` : `Trains to ${TOWARDS[to[0]]}`;
  hang(sign(1.86, 0.52, (g, w, h) => { g.fillStyle = C.navy; g.fillRect(0, 0, w, h); text(g, 'Lift', w / 2, 0.19, 0.27, C.white); text(g, kinds.length > 2 ? small.replace(/(\w+) and (\w+) and (\w+)/, '$1, $2 and $3') : small, w / 2, 0.41, 0.115, C.white, { weight: 600, max: w * 0.95 }); }, paint, 240), x, 3.9, 5.09, Math.PI);
  // each door is folded away against its own side when the lift is open
  for (const e of [-1, 1]) for (const [w, h, y, z, col, inset] of [[W, 2.54, 1.08, 5.3, '#ffd166', 0], [0.07, 0.8, 1.9, 5.23, C.navy, 0.78], [0.07, 0.8, 1.9, 5.37, C.navy, 0.78]]) {
    const q = boxGeo(w, h, inset ? 0.05 : 0.09, 0.02, 1).translate(-e * (w / 2 + inset), h / 2, 0), mt = paint(null); mt.color.set(col); const d = new THREE.Mesh(q, mt); d.receiveShadow = true; hang(d, x + e * W, y, z); d.matrixAutoUpdate = true; doors.push([d, st]); }
}
export function moveDoors() { for (const [d, st] of doors) { const o = openness(st), u = 1 - o * o * (3 - 2 * o); d.scale.x = 0.05 + 0.95 * u; } }
