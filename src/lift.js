// A lift: an open box at x = 24 on any platform that has one. Clicking it, or walking in, takes you to the other platform.
import { C, sign, text } from './kit.js';
import { LIFT, PLAT } from './nav.js';
const TO = { 2: 'Trains to Button Market', 6: 'Trains to Gull Landing', 3: 'Trains to Upper Kettle', 5: 'Trains to Goose Island', 7: 'Trains to Upper Kettle', 11: 'Trains to Mitten Mountain', 8: 'Trains to Button Market', 10: 'Trains to Mitten Mountain' };
export function lift(m, hang, paint, st) {
  const x = LIFT, c = C.lilac; for (const e of [-1, 1]) m.box(0.36, 3.2, 1.98, c, x + e * 1.15, 1.05, 6.08, 0.08);
  m.box(1.96, 3.2, 0.14, '#fff3d9', x, 1.05, 6.98, 0.02); m.box(1.94, 0.03, 1.9, C.sun, x, 1.05, 6.06, 0.01); m.box(2.9, 0.3, 2.2, C.white, x, 4.2, 6.08, 0.1); m.box(1.94, 0.6, 0.3, C.navy, x, 3.6, 5.25, 0.04); m.lamp(1.2, 0.08, 0.8, '#fff4c8', x, 4.13, 6.2, 0.03);
  for (let k = 0; k < 2; k++) m.box(0.16, 0.16, 0.05, k ? C.teal : C.tomato, x - 0.5, 2.2 + k * 0.28, 6.89, 0.05); m.box(1.5, 0.08, 0.08, C.sun, x, 1.95, 6.86, 0.03);
  hang(sign(1.86, 0.52, (g, w, h) => { g.fillStyle = C.navy; g.fillRect(0, 0, w, h); text(g, 'Lift', w / 2, 0.19, 0.27, C.white); text(g, TO[st], w / 2, 0.41, 0.115, C.white, { weight: 600, max: w * 0.95 }); }, paint, 240), x, 3.9, 5.09, Math.PI);
}
