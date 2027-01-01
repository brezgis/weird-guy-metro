// A tiny modelling kit. Everything is chamfered boxes, extrusions and sweeps, merged with vertex colours.
import * as THREE from 'three';
import { at } from './path.js';

export const C = {
  sky: '#8fd8f0', grass: '#86d06a', grass2: '#6cbf63', sand: '#ffdf9a', water: '#3fb3e3', road: '#6f7396', line: '#fff3cf',
  tomato: '#f4513b', sun: '#ffc53a', teal: '#19aaa0', lilac: '#b596ea', pink: '#ff94ac', navy: '#2b3a6a', white: '#fffaf0',
  mint: '#a8e6cf', orange: '#ff8a3c', blue: '#3f7fe0', brown: '#a0633d', wood: '#e0a467', grey: '#c3c8d8', dark: '#3a3d5c',
};
export const TOYS = [C.tomato, C.sun, C.teal, C.lilac, C.pink, C.orange, C.blue, C.mint, C.white];

// every window in town, as [where it is, width, height], for the people who live behind them
export const windows = [];
// the glass of one window. In every third one somebody lives who turns the light on and off: outside.js draws those itself, and nothing else is drawn there, so no two things ever share one place.
let panes = 0; export function glass(B, w, h, d, col, x, y, z, e = 1) { if (B.base && (panes++ * 0.618034) % 1 < 0.34) windows.push([B.base.clone().multiply(mat(x, y + h / 2, z + e * d / 2, e > 0 ? 0 : Math.PI)), w, h, d, col === C.sun || col === '#ffe08a' ? '#4c6fb8' : col]); else B.box(w, h, d, col, x, y, z, 0.03); }
export function rng(seed) { let a = seed >>> 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.pick = (l) => l[Math.floor(f() * l.length)]; f.range = (a, b) => a + (b - a) * f(); return f; }

// A box with truly round edges. n is how finely each edge is turned, and the vertices are shared, so shading is smooth.
const boxes = new Map();
// people farther away are built with detail.low set
export const detail = { low: false };
export const boxGeo = (...a) => softBox(...a).clone();
const r4 = (v) => Math.round(v * 1e4), hard = new Map(), hardBox = (w, h, d) => { const k = r4(w) + ',' + r4(h) + ',' + r4(d); let g = hard.get(k); if (!g) hard.set(k, g = new THREE.BoxGeometry(w, h, d)); return g; };
// the shared original, for anything that only reads it. boxGeo is a copy of your own
export function softBox(w, h, d, b = 0.08, n = b >= 0.3 ? 2 : 1) {
  if (detail.low) { if (Math.max(w, h, d) < 0.13) return hardBox(w, h, d); n = Math.max(w, h, d) > 0.3 ? 2 : 1; } b = Math.min(b, w / 2.002, h / 2.002, d / 2.002); const key = r4(w) + ',' + r4(h) + ',' + r4(d) + ',' + r4(b) + ',' + n, old = boxes.get(key); if (old) return old;
  const H = [w / 2, h / 2, d / 2], N = 2 * n + 2, ax = H.map((q) => { const l = []; for (let k = n; k >= 0; k--) l.push(-(q - b) - b * Math.tan(k / n * Math.PI / 4)); for (let k = 0; k <= n; k++) l.push(q - b + b * Math.tan(k / n * Math.PI / 4)); return l; });
  const pos = [], nor = [], idx = [], ids = new Map();
  const vert = (i) => { const k = i[0] * 10000 + i[1] * 100 + i[2]; let v = ids.get(k); if (v === undefined) { const p = i.map((q, a) => ax[a][q]), c = p.map((q, a) => Math.max(-(H[a] - b), Math.min(H[a] - b, q))), e = p.map((q, a) => q - c[a]), l = Math.hypot(...e) || 1; v = pos.length / 3; ids.set(k, v); for (let a = 0; a < 3; a++) { pos.push(c[a] + e[a] / l * b); nor.push(e[a] / l); } } return v; };
  for (let a = 0; a < 3; a++) for (const s of [0, N - 1]) for (let u = 0; u < N - 1; u++) for (let v = 0; v < N - 1; v++) { const c = (p, q) => { const i = [0, 0, 0]; i[a] = s; i[(a + 1) % 3] = u + p; i[(a + 2) % 3] = v + q; return vert(i); }, [A, B, D, E] = [c(0, 0), c(1, 0), c(1, 1), c(0, 1)]; s ? idx.push(A, B, D, A, D, E) : idx.push(A, D, B, A, E, D); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); boxes.set(key, g); return g;
}
// smooth the normals of an extrusion wherever its faces meet at less than about 45 degrees
export function crease(g, limit = 0.7) {
  const P = g.attributes.position.array, n = P.length / 3, nf = n / 3, F = new Float64Array(nf * 6), ids = new Int32Array(n), seen = new Map(), at = [];
  const key = (i) => { const x = Math.round(P[i * 3] * 1e3) + 65536, y = Math.round(P[i * 3 + 1] * 1e3) + 65536, z = Math.round(P[i * 3 + 2] * 1e3) + 65536; return x >= 0 && y >= 0 && z >= 0 && x < 131072 && y < 131072 && z < 131072 ? (x * 131072 + y) * 131072 + z : x + ',' + y + ',' + z; };
  for (let f = 0; f < nf; f++) { const o = f * 9, ux = P[o + 3] - P[o], uy = P[o + 4] - P[o + 1], uz = P[o + 5] - P[o + 2], vx = P[o + 6] - P[o], vy = P[o + 7] - P[o + 1], vz = P[o + 8] - P[o + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; F.set([x, y, z, x / l, y / l, z / l], f * 6); for (let j = 0; j < 3; j++) { const k = key(f * 3 + j); let id = seen.get(k); if (id === undefined) { seen.set(k, id = at.length); at.push([]); } ids[f * 3 + j] = id; at[id].push(f); } }
  const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = (i / 3 | 0) * 6, X = F[f + 3], Y = F[f + 4], Z = F[f + 5]; let x = 0, y = 0, z = 0; for (const q of at[ids[i]]) { const o = q * 6; if (F[o + 3] * X + F[o + 4] * Y + F[o + 5] * Z > limit) { x += F[o]; y += F[o + 1]; z += F[o + 2]; } } const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
}
export function roundRect(p, x0, y0, x1, y1, r) {
  p.moveTo(x0 + r, y0); p.lineTo(x1 - r, y0); p.quadraticCurveTo(x1, y0, x1, y0 + r); p.lineTo(x1, y1 - r); p.quadraticCurveTo(x1, y1, x1 - r, y1);
  p.lineTo(x0 + r, y1); p.quadraticCurveTo(x0, y1, x0, y1 - r); p.lineTo(x0, y0 + r); p.quadraticCurveTo(x0, y0, x0 + r, y0); return p;
}
// a panel in x,y with rounded holes, extruded towards +z
const panels = new Map();
export function panelGeo(...a) { const k = JSON.stringify(a) + detail.low; let g = panels.get(k); if (!g) panels.set(k, g = cutPanel(...a)); return g; }
function cutPanel(x0, y0, x1, y1, r, holes, depth) {
  const s = roundRect(new THREE.Shape(), x0, y0, x1, y1, r);
  for (const h of holes) s.holes.push(roundRect(new THREE.Path(), ...h));
  if (detail.low) return crease(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 3 }));
  const e = Math.min(0.014, depth / 3); return crease(new THREE.ExtrudeGeometry(s, { depth: depth - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, e));
}
// a group that costs nothing while it is hidden: its children are only worked out again when somebody can see them
export class Stage extends THREE.Group { updateMatrixWorld(force) { if (this.visible) super.updateMatrixWorld(force); else this.matrixWorldNeedsUpdate = true; } }
// for a thing that never moves inside its group: works out its place once
export const still = (o) => { o.updateMatrix(); o.matrixAutoUpdate = false; return o; };
const inks = new Map(), _f = new THREE.Matrix4(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Matrix4(), _nm = new THREE.Matrix3(), _c = new THREE.Color(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _one = new THREE.Vector3(1, 1, 1);
export const mat = (x, y, z, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), _one);

// The big buffers models are built in go round and round: when one model is finished the next one gets its memory, which is much faster than fresh memory
const spare = new Map(), take = (n) => spare.get(n)?.pop() ?? new ArrayBuffer(n), give = (b) => { if (b.byteLength < 65536) return; let l = spare.get(b.byteLength); if (!l) spare.set(b.byteLength, l = []); l.push(b); };
setTimeout(() => spare.clear(), 15000);
// A list of numbers that can grow. view is a typed array of what is in it now: read it, change it, or push more onto the end
class Row {
  constructor(Kind) { this.d = new Kind(128); this.n = 0; this.v = null; this.push = (...l) => { const d = this.room(l.length); let n = this.n; for (const x of l) d[n++] = x; return this.n = n; }; }
  room(k) { const l = this.n + k, d = this.d; if (l > d.length) { let c = d.length * 2; while (c < l) c *= 2; const e = new d.constructor(take(c * 4)); e.set(this.n < d.length ? d.subarray(0, this.n) : d); give(d.buffer); this.d = e; this.v = null; } return this.d; }
  get view() { if (!this.v || this.v.length !== this.n) { this.v = this.d.subarray(0, this.n); this.v.push = this.push; } return this.v; }
  free() { give(this.d.buffer); this.d = this.v = null; }
}
const tubes = new Map(), tube = (r1, r0, h, seg) => { const k = r1 + ',' + r0 + ',' + h + ',' + seg; let g = tubes.get(k); if (!g) tubes.set(k, g = new THREE.CylinderGeometry(r1, r0, h, seg)); return g; };
const _p = new THREE.Vector3(), _place = new THREE.Matrix4(), place = (x, y, z, ry, rx, rz) => _place.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _one);
export class Model {
  constructor() { this.P = new Row(Float32Array); this.N = new Row(Float32Array); this.K = new Row(Float32Array); this.A = new Row(Float32Array); this.I = new Row(Uint32Array); this.base = null; this.baseS = 0; this.glow = false; this.coarse = 0; }
  // places, normals, colours, [metres along the track, height] and triangles, for whoever draws their own. Ask again after adding anything
  get p() { return this.P.view; } get n() { return this.N.view; } get c() { return this.K.view; } get a() { return this.A.view; } get i() { return this.I.view; }
  get count() { return this.P.n / 3; }
  in(base, s = 0) { this.base = base; this.baseS = s; return this; }
  add(g, color, m, gain = 1) {
    const from = g.attributes.position.array, face = g.attributes.normal.array, count = from.length / 3, { baseS, glow } = this; let k0 = inks.get(color); if (!k0) { _c.set(color); inks.set(color, k0 = [_c.r, _c.g, _c.b]); } const cr = k0[0] * gain, cg = k0[1] * gain, cb = k0[2] * gain;
    _m.identity(); if (m) _m.copy(m); const L = _m.elements, W = (this.base ? _f.multiplyMatrices(this.base, _m) : _f.copy(_m)).elements, Q = _nm.getNormalMatrix(_f).elements;
    const p = this.P.room(count * 3), n = this.N.room(count * 3), c = this.K.room(count * 3), a = this.A.room(count * 2), l0 = L[0], l1 = L[1], l4 = L[4], l5 = L[5], l8 = L[8], l9 = L[9], l12 = baseS + L[12], l13 = L[13], w0 = W[0], w1 = W[1], w2 = W[2], w4 = W[4], w5 = W[5], w6 = W[6], w8 = W[8], w9 = W[9], w10 = W[10], w12 = W[12], w13 = W[13], w14 = W[14], q0 = Q[0], q1 = Q[1], q2 = Q[2], q3 = Q[3], q4 = Q[4], q5 = Q[5], q6 = Q[6], q7 = Q[7], q8 = Q[8];
    const o = this.P.n / 3; let t = this.P.n, e = this.A.n;
    for (let k = 0, end = count * 3; k < end; k += 3, t += 3, e += 2) {
      const x = from[k], y = from[k + 1], z = from[k + 2], u = face[k], v = face[k + 1], w = face[k + 2];
      a[e] = l0 * x + l4 * y + l8 * z + l12; a[e + 1] = glow ? -99 : l1 * x + l5 * y + l9 * z + l13;
      p[t] = w0 * x + w4 * y + w8 * z + w12; p[t + 1] = w1 * x + w5 * y + w9 * z + w13; p[t + 2] = w2 * x + w6 * y + w10 * z + w14;
      const X = q0 * u + q3 * v + q6 * w, Y = q1 * u + q4 * v + q7 * w, Z = q2 * u + q5 * v + q8 * w, l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); n[t] = X * l; n[t + 1] = Y * l; n[t + 2] = Z * l; c[t] = cr; c[t + 1] = cg; c[t + 2] = cb;
    }
    this.P.n = this.N.n = this.K.n = t; this.A.n = e;
    const f = g.index?.array, l = f ? f.length : count, i = this.I.room(l); let j = this.I.n; if (f) for (let k = 0; k < l; k++) i[j++] = o + f[k]; else for (let k = 0; k < l; k++) i[j++] = o + k; this.I.n = j;
    return this;
  }
  // centred in x and z, standing on y
  box(w, h, d, color, x = 0, y = 0, z = 0, b = 0.08, ry = 0, rx = 0, rz = 0) { return this.add(b < (this.coarse || 0.045) || (this.coarse && Math.max(w, h, d) < 0.7) ? hardBox(w, h, d) : softBox(w, h, d, b, this.coarse ? (b >= 0.8 ? 2 : 1) : undefined), color, place(x, y + h / 2, z, ry, rx, rz)); }
  lamp(...a) { this.glow = true; this.box(...a); this.glow = false; return this; }
  cyl(r0, r1, h, color, x, y, z, seg = 24, rx = 0, rz = 0) { return this.add(tube(r1, r0, h, seg), color, place(x, y + h / 2, z, 0, rx, rz)); }
  // profile is [[lateral, up], ...] or a function of s. Left to right makes a floor, upwards on the right makes an inward wall.
  sweep(s0, s1, step, profile, colors) {
    const n = Math.max(1, Math.round((s1 - s0) / step)), f = typeof profile === 'function' ? profile : () => profile, col = Array.isArray(colors) ? colors : null; let ha = at(s0), hb = {};
    for (let k = 0; k < n; k++) {
      const a = s0 + (s1 - s0) * k / n, b = s0 + (s1 - s0) * (k + 1) / n, A = f(a), B = f(b); at(b, hb);
      const edges = A.length - 1, p = this.P.room(edges * 12), m = this.N.room(edges * 12), c = this.K.room(edges * 12), x = this.A.room(edges * 8), i = this.I.room(edges * 6);
      for (let e = 0; e < edges; e++) {
        const o = this.P.n / 3; _c.set(col ? col[e % col.length] : colors);
        const dl = A[e + 1][0] - A[e][0], du = A[e + 1][1] - A[e][1], len = Math.hypot(dl, du) || 1;
        for (let q = 0; q < 4; q++) {
          const near = q < 2, h = near ? ha : hb, [l, u] = (near ? A : B)[q === 1 || q === 2 ? e + 1 : e], t = this.P.n, r = this.A.n; this.P.n = this.N.n = this.K.n = t + 3; this.A.n = r + 2;
          p[t] = h.x - h.hz * l; p[t + 1] = h.y + u; p[t + 2] = h.z + h.hx * l; m[t] = du / len * h.hz; m[t + 1] = dl / len; m[t + 2] = -du / len * h.hx; c[t] = _c.r; c[t + 1] = _c.g; c[t + 2] = _c.b; x[r] = near ? a : b; x[r + 1] = u;
        }
        const j = this.I.n; i[j] = i[j + 3] = o; i[j + 1] = o + 1; i[j + 2] = i[j + 4] = o + 2; i[j + 5] = o + 3; this.I.n = j + 6;
      }
      [ha, hb] = [hb, ha];
    }
    return this;
  }
  // A model can be made into a mesh once. After that it is empty, and adding to it is an error
  free() { for (const r of [this.P, this.N, this.K, this.A, this.I]) r.free(); }
  geo() {
    const g = new THREE.BufferGeometry(), own = (r) => r.d.slice(0, r.n), put = (name, r, w) => g.setAttribute(name, new THREE.BufferAttribute(own(r), w));
    put('position', this.P, 3); put('normal', this.N, 3); put('color', this.K, 3); put('aux', this.A, 2); g.setIndex(new THREE.BufferAttribute(this.count < 65536 ? new Uint16Array(this.i) : own(this.I), 1)); g.computeBoundingSphere(); this.free(); return g;
  }
  tiles(material, size, cast) { return tile([this], material, size, cast); }
  mesh(material, cast = true, receive = true) { const m = new THREE.Mesh(this.geo(), material); m.castShadow = cast; m.receiveShadow = receive; return m; }
}
// Models that share a material, cut up into square tiles, so the camera and the sun can each skip what they cannot see. Everything on one square is drawn in one go
export function tile(models, material, size, cast) {
  const cells = new Map(), out = new THREE.Group(); let most = 0;
  models.forEach((M, k) => { const { p, i } = M; most = Math.max(most, M.count); for (let t = 0; t < i.length; t += 3) { const v = i[t] * 3, key = Math.floor(p[v] / size) * 4096 + Math.floor(p[v + 2] / size); let c = cells.get(key); if (!c) cells.set(key, c = models.map(() => null)); (c[k] ??= new Row(Uint32Array)).room(1)[c[k].n++] = t; } });
  const stamp = models.map((M) => new Int32Array(M.count).fill(-1)), local = new Uint32Array(most); let id = 0;
  for (const cell of cells.values()) {
    const parts = [], total = cell.reduce((q, l) => q + (l ? l.n : 0), 0), I = new Uint32Array(total * 3); let q = 0, n = 0;
    cell.forEach((list, k) => { if (!list) return; const i = models[k].i, seen = stamp[k], order = new Row(Uint32Array), from = n, tris = list.d; for (let e = 0; e < list.n; e++) for (let j = 0; j < 3; j++) { const v = i[tris[e] + j]; if (seen[v] !== id) { seen[v] = id; local[v] = n++; order.room(1)[order.n++] = v; } I[q++] = local[v]; } parts.push([models[k], order, from]); }); id++;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 3), A = new Float32Array(n * 2);
    for (const [M, order, from] of parts) { const { p, n: m, c, a } = M, d = order.d; for (let k = 0, o = from * 3, e = from * 2; k < order.n; k++, o += 3, e += 2) { const v = d[k] * 3, w = d[k] * 2; P[o] = p[v]; P[o + 1] = p[v + 1]; P[o + 2] = p[v + 2]; N[o] = m[v]; N[o + 1] = m[v + 1]; N[o + 2] = m[v + 2]; K[o] = c[v]; K[o + 1] = c[v + 1]; K[o + 2] = c[v + 2]; A[e] = a[w]; A[e + 1] = a[w + 1]; } order.free(); }
    for (const l of cell) l?.free(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setAttribute('aux', new THREE.BufferAttribute(A, 2)); g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(I) : I, 1)); g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, material); mesh.castShadow = cast; mesh.receiveShadow = true; out.add(mesh);
  }
  for (const M of models) M.free(); return out;
}
// For hanging things up. Say once where the station is (F) and which group it belongs to, and then hang(thing, x, y, z, turned)
export const hanger = (g, F = null) => (q, ...a) => { q.applyMatrix4(mat(...a)); if (F) q.applyMatrix4(F); g.add(q); return q; };
// the two ways to paint a sign: basic shines by itself and is for under the ground, matte is lit by the sun
export const basic = (map) => new THREE.MeshBasicMaterial({ map }), matte = (map) => new THREE.MeshLambertMaterial({ map });
// text on a plane, drawn at 'res' pixels per metre
export function sign(w, h, draw, material, res = 160) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * res); cv.height = Math.round(h * res);
  const g = cv.getContext('2d'); g.scale(res, res); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(t)); m.userData.canvas = { cv, g, t, w, h, draw }; return m;
}
export function text(g, str, x, y, size, color, { font = 'Rubik', weight = 800, align = 'center', max } = {}) {
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.font = `${weight} ${size}px ${font}`; g.fillText(str, x, y, max);
}
