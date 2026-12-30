// A tiny modelling kit. Everything is chamfered boxes, extrusions and sweeps, merged with vertex colours.
import * as THREE from 'three';
import { point, at } from './path.js';

export const C = {
  sky: '#8fd8f0', grass: '#86d06a', grass2: '#6cbf63', sand: '#ffdf9a', water: '#3fb3e3', road: '#6f7396', line: '#fff3cf',
  tomato: '#f4513b', sun: '#ffc53a', teal: '#19aaa0', lilac: '#b596ea', pink: '#ff94ac', navy: '#2b3a6a', white: '#fffaf0',
  mint: '#a8e6cf', orange: '#ff8a3c', blue: '#3f7fe0', brown: '#a0633d', wood: '#e0a467', grey: '#c3c8d8', dark: '#3a3d5c',
};
export const TOYS = [C.tomato, C.sun, C.teal, C.lilac, C.pink, C.orange, C.blue, C.mint, C.white];

export function rng(seed) { let a = seed >>> 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.pick = (l) => l[Math.floor(f() * l.length)]; f.range = (a, b) => a + (b - a) * f(); return f; }

// A box with truly round edges. n is how finely each edge is turned, and the vertices are shared, so shading is smooth.
const boxes = new Map();
// people farther away are built with detail.low set
export const detail = { low: false };
export const boxGeo = (...a) => softBox(...a).clone();
const r4 = (v) => Math.round(v * 1e4), hard = new Map(), hardBox = (w, h, d) => { const k = r4(w) + ',' + r4(h) + ',' + r4(d); let g = hard.get(k); if (!g) hard.set(k, g = new THREE.BoxGeometry(w, h, d)); return g; };
// the shared original, for anything that only reads it
function softBox(w, h, d, b = 0.08, n = b >= 0.3 ? 2 : 1) {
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
export function panelGeo(...a) { const k = JSON.stringify(a); let g = panels.get(k); if (!g) panels.set(k, g = cutPanel(...a)); return g; }
function cutPanel(x0, y0, x1, y1, r, holes, depth) {
  const s = roundRect(new THREE.Shape(), x0, y0, x1, y1, r);
  for (const h of holes) s.holes.push(roundRect(new THREE.Path(), ...h));
  const e = Math.min(0.014, depth / 3); return crease(new THREE.ExtrudeGeometry(s, { depth: depth - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, e));
}
const inks = new Map(), _f = new THREE.Matrix4(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Matrix4(), _nm = new THREE.Matrix3(), _c = new THREE.Color(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _one = new THREE.Vector3(1, 1, 1);
export const mat = (x, y, z, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), _one);

export class Model {
  constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.i = []; this.base = null; this.baseS = 0; this.glow = false; this.coarse = 0; }
  in(base, s = 0) { this.base = base; this.baseS = s; return this; }
  add(g, color, m, gain = 1) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, count = P.length / 3, o = this.p.length / 3, { p, n, c, a, baseS, glow } = this; let k0 = inks.get(color); if (!k0) { _c.set(color); inks.set(color, k0 = [_c.r, _c.g, _c.b]); } const cr = k0[0] * gain, cg = k0[1] * gain, cb = k0[2] * gain;
    _m.identity(); if (m) _m.copy(m); const L = _m.elements, W = (this.base ? _f.multiplyMatrices(this.base, _m) : _f.copy(_m)).elements, Q = _nm.getNormalMatrix(_f).elements;
    for (let k = 0; k < count; k++) {
      const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], u = N[k * 3], v = N[k * 3 + 1], w = N[k * 3 + 2];
      a.push(baseS + L[0] * x + L[4] * y + L[8] * z + L[12], glow ? -99 : L[1] * x + L[5] * y + L[9] * z + L[13]);
      p.push(W[0] * x + W[4] * y + W[8] * z + W[12], W[1] * x + W[5] * y + W[9] * z + W[13], W[2] * x + W[6] * y + W[10] * z + W[14]);
      const X = Q[0] * u + Q[3] * v + Q[6] * w, Y = Q[1] * u + Q[4] * v + Q[7] * w, Z = Q[2] * u + Q[5] * v + Q[8] * w, l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); n.push(X * l, Y * l, Z * l); c.push(cr, cg, cb);
    }
    if (g.index) for (const k of g.index.array) this.i.push(o + k); else for (let k = 0; k < count; k++) this.i.push(o + k);
    return this;
  }
  // centred in x and z, standing on y
  box(w, h, d, color, x = 0, y = 0, z = 0, b = 0.08, ry = 0, rx = 0, rz = 0) { return this.add(b < (this.coarse || 0.045) || (this.coarse && Math.max(w, h, d) < 0.7) ? hardBox(w, h, d) : softBox(w, h, d, b, this.coarse ? (b >= 0.8 ? 2 : 1) : undefined), color, mat(x, y + h / 2, z, ry, rx, rz)); }
  lamp(...a) { this.glow = true; this.box(...a); this.glow = false; return this; }
  cyl(r0, r1, h, color, x, y, z, seg = 24, rx = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(r1, r0, h, seg), color, mat(x, y + h / 2, z, 0, rx, rz)); }
  // profile is [[lateral, up], ...] or a function of s. Left to right makes a floor, upwards on the right makes an inward wall.
  sweep(s0, s1, step, profile, colors) {
    const n = Math.max(1, Math.round((s1 - s0) / step)), f = typeof profile === 'function' ? profile : () => profile, col = Array.isArray(colors) ? colors : null;
    for (let k = 0; k < n; k++) {
      const a = s0 + (s1 - s0) * k / n, b = s0 + (s1 - s0) * (k + 1) / n, A = f(a), B = f(b), ha = at(a), hb = at(b);
      for (let e = 0; e < A.length - 1; e++) {
        const o = this.p.length / 3; _c.set(col ? col[e % col.length] : colors);
        const dl = A[e + 1][0] - A[e][0], du = A[e + 1][1] - A[e][1], len = Math.hypot(dl, du) || 1;
        for (const [s, q, h] of [[a, A[e], ha], [a, A[e + 1], ha], [b, B[e + 1], hb], [b, B[e], hb]]) {
          point(s, q[0], q[1], _v); this.p.push(_v.x, _v.y, _v.z); this.n.push(du / len * h.hz, dl / len, -du / len * h.hx); this.c.push(_c.r, _c.g, _c.b); this.a.push(s, q[1]);
        }
        this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
    }
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aux', new THREE.Float32BufferAttribute(this.a, 2)); g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
  // split into square tiles so the camera and the sun can each skip what they cannot see
  tiles(material, size, cast) {
    const { p, n, c, a, i } = this, cells = new Map(), stamp = new Int32Array(p.length / 3).fill(-1), local = new Int32Array(p.length / 3), out = new THREE.Group();
    for (let t = 0; t < i.length; t += 3) { const v = i[t] * 3, k = Math.floor(p[v] / size) * 4096 + Math.floor(p[v + 2] / size); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(t); }
    let id = 0; for (const list of cells.values()) { const order = [], I = new Uint32Array(list.length * 3); let q = 0; for (const t of list) for (let j = 0; j < 3; j++) { const v = i[t + j]; if (stamp[v] !== id) { stamp[v] = id; local[v] = order.length; order.push(v); } I[q++] = local[v]; } id++;
      const g = new THREE.BufferGeometry(); for (const [name, src, w] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['aux', a, 2]]) { const d = new Float32Array(order.length * w); for (let k = 0; k < order.length; k++) for (let e = 0; e < w; e++) d[k * w + e] = src[order[k] * w + e]; g.setAttribute(name, new THREE.BufferAttribute(d, w)); } g.setIndex(new THREE.BufferAttribute(order.length < 65536 ? new Uint16Array(I) : I, 1)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, material); m.castShadow = cast; m.receiveShadow = true; out.add(m); } return out;
  }
  mesh(material, cast = true, receive = true) { const m = new THREE.Mesh(this.geo(), material); m.castShadow = cast; m.receiveShadow = receive; return m; }
}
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
