// Shapes the town uses again and again: round fruit and flowers, flat lines on the ground, cars, buttons, marrows, teapots and snowmen. Every window, stripe and eye on them is cut into the surface with paint.js.
import * as THREE from 'three';
import { C, mat, softBox } from './kit.js';
import { paint, pattern, bands, spots } from './paint.js';
const Q = Math.PI / 2, kept = new Map(), once = (key, make) => { let v = kept.get(key); if (!v) kept.set(key, v = make()); return v; }, S = new THREE.Vector3(), M = new THREE.Matrix4();
const size = (x, y, z, sx, sy, sz) => M.makeScale(sx, sy, sz).setPosition(x, y, z);
// a pattern that is cut once with names for its colours, and painted in whatever colours are wanted
const dye = (m, parts, ink, at) => { for (const [g, name] of parts) m.add(g, ink[name] ?? name, at); return m; };
// something small and round, x y z is its middle. n is how many sides it has: 6 for a flower, 7 for an apple
export const bead = (m, r, c, x, y, z, sy = 1, n = 7, sz = 1) => m.add(once('b' + n, () => new THREE.SphereGeometry(1, n, Math.round(n * 0.7))), c, size(x, y, z, r, r * sy, r * sz));
// a soft box that stands on something wider: nobody sees the face underneath, so it has none
export const upon = (m, w, h, d, c, x, y, z, b) => m.add(once([w, h, d, b].join(), () => { const g = softBox(w, h, d, b, 1), N = g.attributes.normal.array, i = g.index.array, k = []; for (let t = 0; t < i.length; t += 3) if (N[i[t] * 3 + 1] + N[i[t + 1] * 3 + 1] + N[i[t + 2] * 3 + 1] > -2.2) k.push(i[t], i[t + 1], i[t + 2]); return slim({ attributes: g.attributes, index: { array: k } }); }), c, size(x, y + h / 2, z, 1, 1, 1));
// a flat line or patch on the ground with its top at y: two triangles, where a thin box has twelve
const sheet = new THREE.PlaneGeometry(1, 1).rotateX(-Q), turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P0 = new THREE.Vector3();
export const mark = (m, w, d, c, x, y, z, ry = 0) => m.add(sheet, c, M.compose(P0.set(x, y, z), turn.setFromAxisAngle(UP, ry), S.set(w, 1, d)));

// ── cars ── they stand on y = 0, look along +x and have real windows all the way round, with posts between them
const along = (x) => x, height = (x, y) => y;
// a box with a band of glass from y0 to y1 and a post at each of the given places.
function glazed(w, h, d, b, n, y0, y1, posts, stripe) {
  const first = pattern(softBox(w, h, d, b, n), 'body', [...(stripe ? bands(height, stripe, 'trim', 'body') : []), ...bands(height, [y0, y1], 'glass', 'body')]), out = []; for (const [g, c] of first) if (c === 'glass') out.push(...pattern(g, 'glass', bands(along, posts, 'post', 'glass'))); else out.push([g, c]); return out;
}
// a wheel has no back, because nobody sees it, and a lamp is half a ball
const TYRE = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16, 1, true).rotateX(Q), DISC = new THREE.CircleGeometry(0.36, 16), HUB = new THREE.CircleGeometry(0.15, 9), LAMP = new THREE.SphereGeometry(1, 8, 2, 0, 2 * Math.PI, 0, Q).rotateZ(-Q);
export function car(m, c, { kind = 'car', long = 3.4 } = {}) {
  const wheels = (a, b) => { for (const e of [-a, a]) for (const s of [-1, 1]) { const ry = s > 0 ? 0 : Math.PI; m.add(TYRE, C.dark, mat(e, 0.36, s * b)); m.add(DISC, C.dark, mat(e, 0.36, s * (b + 0.12), ry)); m.add(HUB, C.grey, mat(e, 0.36, s * (b + 0.126), ry)); } }, lights = (x, y, z) => { for (const s of [-z, z]) { m.add(LAMP, '#fff2b8', size(x, y, s, 0.05, 0.13, 0.17)); m.add(LAMP, c === C.tomato ? '#b92f22' : C.tomato, mat(-x, y, s, Math.PI).scale(S.set(0.04, 0.09, 0.17))); } };
  if (kind === 'bus') { dye(m, once('bus', () => glazed(7, 2.3, 2.1, 0.3, 2, -0.05, 0.8, [-3.15, -3, -2.05, -1.9, -0.95, -0.8, 0.15, 0.3, 1.25, 1.4, 2.35, 2.5, 3, 3.12], [-0.5, -0.28])), { body: c, trim: C.white, post: c, glass: '#4c6fb8' }, mat(0, 1.55, 0)); wheels(2.17, 0.96); lights(3.5, 0.82, 0.72); return m; }
  m.box(long, 0.9, 1.7, c, 0, 0.35, 0, 0.2); wheels(1.05, 0.8); lights(long / 2, 0.83, 0.56);
  if (kind === 'van') dye(m, once('van', () => glazed(2.6, 1.2, 1.5, 0.2, 1, -0.33, 0.28, [-2, 0.2, 0.98, 1.08])), { body: c, post: c, glass: '#4c6fb8' }, mat(-0.3, 1.7, 0));
  else dye(m, once('cab', () => glazed(1.8, 0.8, 1.5, 0.2, 1, -0.2, 0.19, [-0.78, -0.68, -0.05, 0.05, 0.62, 0.72])), { body: C.white, post: C.white, glass: '#4c6fb8' }, mat(-0.2, 1.5, 0)); return m;
}

// ── buttons ── lying flat with the middle at nought. The four holes are in the face itself, and `real` ones go right through. `both` is for a button that turns over
const face = (n) => { const s = new THREE.Shape(Array.from({ length: n }, (_, i) => new THREE.Vector2(Math.cos(i / n * 2 * Math.PI) * 0.76, Math.sin(i / n * 2 * Math.PI) * 0.76))),   // the same corners as the rim, so there is no crack between them
     h = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new THREE.Path().absarc(x * 0.27, y * 0.27, 0.13, 0, 2 * Math.PI, true)); s.holes.push(...h); return s; };
const rim = (n, full) => new THREE.LatheGeometry((full ? [[0.76, -0.35], [0.83, -0.43], [0.91, -0.46], [0.98, -0.36], [1.01, 0], [0.98, 0.36], [0.91, 0.46], [0.83, 0.43], [0.76, 0.35]] : [[1, -0.46], [1.01, 0.1], [0.92, 0.46], [0.76, 0.35]]).map((p) => new THREE.Vector2(...p)), n);
export function button(m, at, R, c, d = R * 0.26, { real = false, both = real } = {}) {
  const n = R > 3 ? 64 : R > 0.7 ? 32 : 20, k = n / 4, M4 = at.clone().multiply(new THREE.Matrix4().makeScale(R, d, R)), cut = once('face' + n, () => new THREE.ShapeGeometry(face(n), k).rotateX(-Q).translate(0, 0.35, 0)), dots = once('dots' + n, () => new THREE.CircleGeometry(0.13, k * 2).rotateX(-Q).translate(0, 0.35, 0));
  m.add(once('rim' + n + both, () => rim(n, both)), c, M4); for (const s of both ? [0, 1] : [0]) { const A = s ? M4.clone().multiply(new THREE.Matrix4().makeRotationX(Math.PI)) : M4; m.add(cut, c, A); if (!real) for (const a of [-0.27, 0.27]) for (const b of [-0.27, 0.27]) m.add(dots, C.navy, A.clone().multiply(mat(a, 0, b))); }
  if (real) { const wall = once('wall', () => { const g = new THREE.CylinderGeometry(0.13, 0.13, 0.7, k * 2, 1, true), i = g.index.array, N = g.attributes.normal.array; for (let t = 0; t < i.length; t += 3) [i[t], i[t + 1]] = [i[t + 1], i[t]]; for (let t = 0; t < N.length; t++) N[t] = -N[t]; return g; }); for (const a of [-0.27, 0.27]) for (const b of [-0.27, 0.27]) m.add(wall, '#b93c2c', M4.clone().multiply(mat(a, 0, b))); } return m;
}

// ── things to eat ── a marrow is long in x, and its pale stripes run from end to end. s is its size, and one of size 1 is 1.9 m
const long = (n, a, b) => new THREE.LatheGeometry(Array.from({ length: 10 }, (_, k) => { const x = -Math.cos(k / 9 * Math.PI); return new THREE.Vector2(k % 9 ? Math.pow(1 - Math.pow(Math.abs(x), 3), 0.5) : 0, x); }), n, a, b).rotateZ(-Q);
export function marrow(m, at, s, c = '#5fae3f', fat = 1) { const M4 = at.clone().multiply(new THREE.Matrix4().makeScale(0.95 * s, 0.4 * s * fat, 0.4 * s * fat)); for (let k = 0; k < 8; k++) { m.add(once('ma' + k, () => long(2, k * Q / 2, 0.55)), c, M4); m.add(once('mb' + k, () => long(1, k * Q / 2 + 0.55, Q / 2 - 0.55)), '#c9e06a', M4); } m.add(softBox(0.3 * s, 0.2 * s, 0.2 * s, 0.05 * s), C.brown, at.clone().multiply(mat(1.03 * s, 0, 0))); return m; }
// a pickle stands up, 1 m tall and 0.35 m thick when sx = sy = 1
export const pickle = (m, c, at, sx = 1, sy = 1) => m.add(once('pickle', () => long(9, 0, 2 * Math.PI).rotateZ(Q)), c, at.clone().multiply(new THREE.Matrix4().makeScale(0.175 * sx, 0.5 * sy, 0.175 * sx)));
// a sunflower looks along +z: twelve petals round a brown middle, and a green back
const SUNNY = (() => { const p = [0, 0, 0.1], n = [0, 0, 1], mid = [], out = [], a = (k, l) => k / l * 2 * Math.PI; for (let k = 0; k < 12; k++) { mid.push(p.length / 3); p.push(Math.cos(a(k, 12)) * 0.27, Math.sin(a(k, 12)) * 0.27, 0.09); n.push(0, 0, 1); } for (let k = 0; k < 36; k++) { const r = k % 3 === 1 ? 0.43 : 0.63, t = a(k - 1 + [0.25, 0, -0.25][k % 3], 36); out.push(p.length / 3); p.push(Math.cos(t) * r, Math.sin(t) * r, k % 3 === 1 ? 0.05 : 0); n.push(Math.cos(t) * 0.4, Math.sin(t) * 0.4, 0.92); }
  const disc = [], leaf = [], back = []; for (let k = 0; k < 12; k++) disc.push(0, mid[k], mid[(k + 1) % 12]); for (let k = 0; k < 36; k++) { const i = mid[Math.floor((k + 1) / 3) % 12], o = out[k], q = out[(k + 1) % 36]; leaf.push(i, o, q); if (k % 3 === 1) leaf.push(i, q, mid[(Math.floor((k + 1) / 3) + 1) % 12]); } for (let k = 1; k < 35; k++) back.push(out[0], out[k + 1], out[k]);
  const geo = (i, flip) => ({ attributes: { position: { array: new Float32Array(p) }, normal: { array: new Float32Array(flip ? n.map((q) => -q) : n) } }, index: { array: new Uint16Array(i) } }); return [[geo(leaf), C.sun], [geo(disc), C.brown], [geo(back, true), '#e0a020']].map(([g, c]) => [slim(g), c]); })();
// keep only the corners that are used
function slim(g) { const ids = new Map(), p = [], n = [], P = g.attributes.position.array, N = g.attributes.normal.array, i = Array.from(g.index.array, (v) => { let k = ids.get(v); if (k === undefined) { ids.set(v, k = ids.size); p.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); n.push(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]); } return k; }); return { attributes: { position: { array: new Float32Array(p) }, normal: { array: new Float32Array(n) } }, index: { array: new Uint16Array(i) } }; }
export const sunflower = (m, at) => paint(m, SUNNY, at);

// ── a teapot ── one unit tall and two wide, standing on y = 0, with the spout on the +x side
const POT = [[0, 0], [0.6, 0], [0.68, 0.04], [0.92, 0.26], [1, 0.5], [0.93, 0.74], [0.72, 0.92], [0.46, 1], [0, 1]].map((p) => new THREE.Vector2(...p));
export function teapot(m, at, c, lid = C.white, knob = lid) { const put = (g, col, M4) => m.add(g, col, M4 ? at.clone().multiply(M4) : at); put(once('pot', () => new THREE.LatheGeometry(POT, 24)), c); put(once('spout', () => new THREE.CylinderGeometry(0.075, 0.24, 0.9, 14)), c, mat(1.15, 0.66, 0, 0, 0, -0.8)); put(once('ear', () => new THREE.TorusGeometry(0.34, 0.085, 10, 20)), c, mat(-1.05, 0.55, 0)); put(once('lid', () => new THREE.CylinderGeometry(0.4, 0.48, 0.1, 24)), lid, mat(0, 1.04, 0)); put(once('knob', () => new THREE.SphereGeometry(0.13, 14, 10)), knob, mat(0, 1.19, 0)); return m; }

// ── a snowman ── he looks along +x, and his eyes and his three buttons are painted on
export function snowman(m, at, scarf) { const ball = (key, r, y, sy, l) => dye(m, once('snow' + key, () => pattern(new THREE.SphereGeometry(r, 20, 14), 'snow', l.length ? [[spots(l), C.navy]] : [], 0.06)), { snow: '#ffffff' }, at.clone().multiply(mat(0, y, 0)).multiply(new THREE.Matrix4().makeScale(1, sy, 1)));
  ball('a', 1.12, 0.92, 0.9, []); ball('b', 0.82, 2.3, 0.95, [[0.8, 0.18, 0, 0.09], [0.81, -0.14, 0, 0.09]]); ball('c', 0.64, 3.4, 0.96, [[0.56, 0.2, -0.22, 0.09], [0.56, 0.2, 0.22, 0.09]]);
  m.add(once('scarf', () => new THREE.TorusGeometry(0.52, 0.15, 8, 24).rotateX(Q)), scarf, at.clone().multiply(mat(0, 2.88, 0))); m.add(once('carrot', () => new THREE.CylinderGeometry(0.01, 0.1, 0.62, 10).rotateZ(-Q)), C.orange, at.clone().multiply(mat(0.9, 3.36, 0))); for (const e of [-1, 1]) m.add(once('twig', () => new THREE.CylinderGeometry(0.05, 0.07, 1.2, 7).rotateX(Q)), C.brown, at.clone().multiply(mat(0, 2.6, e * 1.15, 0, -e * 0.5))); return m; }
