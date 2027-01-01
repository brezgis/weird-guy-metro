// What every platform has: benches, name signs, posters and the boards that say where the next train goes. Each of them is made in one place, so they look the same everywhere.
// m is the model to build in, put hangs a thing up (see hanger in kit.js), and (x, y, z) is in the frame of the platform. On a back wall you look along +z, so things face the other way: e = -1.
import { C, sign, text } from './kit.js';
import { printed } from './materials.js';
// the name of a station with a stripe in the colour of its line. All the signs that say the same share one picture
const names = new Map();
export function nameSign(name, line, paint = printed, size = 0.46) {
  const key = [name, line, paint.name, size].join(), old = names.get(key); if (old) return old.clone();
  const s = sign(4.2, 0.85, (q, w, h) => { q.fillStyle = C.navy; q.fillRect(0, 0, w, h); q.fillStyle = line; q.fillRect(0, h * 0.84, w, h * 0.16); text(q, name, w / 2, h * 0.44, h * size, C.white, { max: w * 0.92 }); }, paint, 200); s.userData = {}; names.set(key, s); return s.clone();
}
// the same sign on its board, for a wall at z
export function namePlate(m, put, name, line, x, y, z, e = -1) { m.box(4.32, 0.97, 0.14, C.white, x, y - 0.485, z + e * 0.09, 0.045); put(nameSign(name, line), x, y, z + e * 0.172, e < 0 ? Math.PI : 0); }
export function bench(m, x, z, c) { m.box(2.4, 0.16, 0.6, c, x, 1.48, z, 0.06); m.box(2.4, 0.5, 0.14, c, x, 1.72, z + 0.3, 0.05); for (const e of [-0.9, 0.9]) m.box(0.16, 0.44, 0.5, C.navy, x + e, 1.05, z, 0.04); }
// a poster on the back wall. At OVER it is high enough to be read over the back of a bench
export const OVER = 3.32;
export function poster(m, put, ads, x, y, z) { m.box(1.66, 2.16, 0.06, C.white, x, y - 1.08, z - 0.04, 0.03); put(ads.board(1.5, 2, printed), x, y, z - 0.085, Math.PI); }
// a wide one on the wall across the track
export function widePoster(m, put, ads, x, y, z) { m.box(3.96, 1.76, 0.06, C.white, x, y - 0.88, z + 0.03, 0.03); put(ads.board(3.8, 1.6, printed), x, y, z + 0.075, 0); }
// a board with dots that hangs from the ceiling and faces both ways. top(z) is how high the ceiling is there
export function trainBoard(m, put, led, x, top) { m.box(0.16, 0.42, 2.06, '#23232f', x, 3.99, 3.7, 0.05); for (const e of [-0.8, 0.8]) m.box(0.05, top(3.7 + e) - 4.38, 0.05, C.white, x, 4.38, 3.7 + e, 0.01); for (const e of [-1, 1]) put(led.mesh(1.92), x + e * 0.092, 4.2, 3.7, e * Math.PI / 2); }
