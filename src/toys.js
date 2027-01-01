// Toys that stand in more than one place, and the shapes that get painted on them. See paint.js for how a pattern gets into a surface.
import * as THREE from 'three';
import { C, softBox, roundRect, mat } from './kit.js';
import { paint, pattern, bands, spots } from './paint.js';
// front(f) looks at a thing from one side only: a picture on the face of a clock should not come out at the back as well. side is one of the two below, or your own
export const front = (x, y, z) => z < 0 ? [x, y] : [99, 99], both = (x, y) => [x, y];
// an oval, and a label with round corners, at (x, y)
export const oval = (x, y, a, b = a, flat = front) => (...p) => { const [u, v] = flat(...p); return (1 - Math.hypot((u - x) / a, (v - y) / b)) * Math.min(a, b); };
export const label = (x, y, w, h, r, flat = front) => (...p) => { const [u, v] = flat(...p), a = Math.abs(u - x) - w / 2 + r, b = Math.abs(v - y) - h / 2 + r; return r - Math.hypot(Math.max(a, 0), Math.max(b, 0)) - Math.min(Math.max(a, b), 0); };
// several patterns at once, each where the one before is not
export const any = (...l) => (x, y, z) => { let f = -1e9; for (const g of l) f = Math.max(f, g(x, y, z)); return f; };
// more patterns on something that is painted already, with a finer or a coarser brush
export const over = (parts, layers, fine) => parts.flatMap(([g, c]) => pattern(g, c, layers, fine));
// the same thing painted in the same colours is only worked out once
const kept = new Map(); export const once = (key, make) => { let p = kept.get(key); if (!p) kept.set(key, p = make()); return p; };
// stripes have to begin and end somewhere: [from, to], one after another, in colour c on a ground of colour base
export const stripes = (axis, l, base, c) => bands(axis, l.flat(), c, base);

// a fish that swims along x, with one stripe round its middle. big ones are the kind that takes the lift
export function fish(m, c, stripe, tail = stripe, big = false) {
  const [w, h, t] = big ? [0.74, 0.5, 0.28] : [0.7, 0.46, 0.22];
  paint(m, once(['fish', c, stripe, big].join(), () => over(pattern(softBox(w, h, t, big ? 0.13 : 0.1, big ? 2 : 1), c, stripes((x) => x, [[-0.02, 0.12]], c, stripe)), [[spots([-1, 1].map((e) => [0.23, 0.05, e * t / 2, 0.052])), C.navy]], big ? 0.05 : 0.1)));
  m.box(0.22, 0.4, 0.1, tail, -0.44, -0.2, 0, 0.04); if (!big) m.box(0.26, 0.16, 0.08, tail, 0, 0.2, 0, 0.03); return m;
}
// On a flat face a marking can simply lie on top, as thin as paint: a dot, or a card with round corners. They look along z
const Q = Math.PI / 2, DOT = new THREE.CircleGeometry(1, 20), shapes = new Map();
export const dot = (m, r, c, at) => m.add(DOT, c, at.scale(new THREE.Vector3(r, r, 1)));
export function card(m, w, h, r, c, at) { const k = [w, h, r].join(); let g = shapes.get(k); if (!g) shapes.set(k, g = new THREE.ShapeGeometry(roundRect(new THREE.Shape(), -w / 2, -h / 2, w / 2, h / 2, r), 5)); return m.add(g, c, at); }
// a sewn-on button, R wide and h thick, that looks towards y. thread is the colour of the cross in it, if there is one
export function button(m, R, h, c, at, thread) {
  const X = 0.3 * R, on = (x, y, d, a = 0) => at.clone().multiply(mat(0, h / 2 + d, 0, 0, -Q)).multiply(mat(x, y, 0, 0, 0, a)); m.add(new THREE.CylinderGeometry(R, R, h, 32), c, at);
  for (const i of [-1, 1]) for (const j of [-1, 1]) dot(m, 0.14 * R, C.navy, on(i * X, j * X, 0.008)); if (thread) for (const [k, a] of [[0, 1], [1, -1]]) card(m, 0.96 * R, 0.11 * R, 0.05 * R, thread, on(0, 0, 0.013 + k * 0.004, a * Q / 2));
  return m;
}
// the eye of a frog: a ball that looks along x (turn it with ry) with a dark middle
export const frogEye = (m, R, white, at) => paint(m, once('eye' + white, () => pattern(new THREE.SphereGeometry(1, 16, 12), white, [[spots([[0.94, 0.2, 0, 0.5]]), C.navy]], 0.3)), at.scale(new THREE.Vector3(R, R, R)));
