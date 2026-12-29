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
export function boxGeo(w, h, d, b = 0.08, n = b >= 0.3 ? 2 : 1) {
  if (detail.low) { if (Math.max(w, h, d) < 0.13) return new THREE.BoxGeometry(w, h, d); n = Math.max(w, h, d) > 0.3 ? 2 : 1; } b = Math.min(b, w / 2.002, h / 2.002, d / 2.002); const key = [w.toFixed(3), h.toFixed(3), d.toFixed(3), b.toFixed(3), n].join(); if (boxes.has(key)) return boxes.get(key).clone();
  const H = [w / 2, h / 2, d / 2], N = 2 * n + 2, ax = H.map((q) => { const l = []; for (let k = n; k >= 0; k--) l.push(-(q - b) - b * Math.tan(k / n * Math.PI / 4)); for (let k = 0; k <= n; k++) l.push(q - b + b * Math.tan(k / n * Math.PI / 4)); return l; });
  const pos = [], nor = [], idx = [], ids = new Map();
  const vert = (i) => { const k = i[0] * 10000 + i[1] * 100 + i[2]; let v = ids.get(k); if (v === undefined) { const p = i.map((q, a) => ax[a][q]), c = p.map((q, a) => Math.max(-(H[a] - b), Math.min(H[a] - b, q))), e = p.map((q, a) => q - c[a]), l = Math.hypot(...e) || 1; v = pos.length / 3; ids.set(k, v); for (let a = 0; a < 3; a++) { pos.push(c[a] + e[a] / l * b); nor.push(e[a] / l); } } return v; };
  for (let a = 0; a < 3; a++) for (const s of [0, N - 1]) for (let u = 0; u < N - 1; u++) for (let v = 0; v < N - 1; v++) { const c = (p, q) => { const i = [0, 0, 0]; i[a] = s; i[(a + 1) % 3] = u + p; i[(a + 2) % 3] = v + q; return vert(i); }, [A, B, D, E] = [c(0, 0), c(1, 0), c(1, 1), c(0, 1)]; s ? idx.push(A, B, D, A, D, E) : idx.push(A, D, B, A, E, D); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); boxes.set(key, g); return g.clone();
}
// smooth the normals of an extrusion wherever its faces meet at less than about 45 degrees
export function crease(g, limit = 0.7) {
  const P = g.attributes.position, n = P.count, F = [], at = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); const q = b.clone().sub(a).cross(c.clone().sub(a)); F.push([q, q.clone().normalize()]); for (let j = 0; j < 3; j++) { const k = [0, 1, 2].map((d) => Math.round(P.array[(i + j) * 3 + d] * 1e4)).join(); if (!at.has(k)) at.set(k, []); at.get(k).push(i / 3); } }
  const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = [0, 1, 2].map((d) => Math.round(P.array[i * 3 + d] * 1e4)).join(), f = F[i / 3 | 0][1]; a.set(0, 0, 0); for (const q of at.get(k)) if (F[q][1].dot(f) > limit) a.add(F[q][0]); a.normalize(); N[i * 3] = a.x; N[i * 3 + 1] = a.y; N[i * 3 + 2] = a.z; }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
}
export function roundRect(p, x0, y0, x1, y1, r) {
  p.moveTo(x0 + r, y0); p.lineTo(x1 - r, y0); p.quadraticCurveTo(x1, y0, x1, y0 + r); p.lineTo(x1, y1 - r); p.quadraticCurveTo(x1, y1, x1 - r, y1);
  p.lineTo(x0 + r, y1); p.quadraticCurveTo(x0, y1, x0, y1 - r); p.lineTo(x0, y0 + r); p.quadraticCurveTo(x0, y0, x0 + r, y0); return p;
}
// a panel in x,y with rounded holes, extruded towards +z
export function panelGeo(x0, y0, x1, y1, r, holes, depth) {
  const s = roundRect(new THREE.Shape(), x0, y0, x1, y1, r);
  for (const h of holes) s.holes.push(roundRect(new THREE.Path(), ...h));
  const e = Math.min(0.014, depth / 3); return crease(new THREE.ExtrudeGeometry(s, { depth: depth - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, e));
}
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Matrix4(), _nm = new THREE.Matrix3(), _c = new THREE.Color(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _one = new THREE.Vector3(1, 1, 1);
export const mat = (x, y, z, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), _one);

export class Model {
  constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.i = []; this.base = null; this.baseS = 0; this.glow = false; this.coarse = 0; }
  in(base, s = 0) { this.base = base; this.baseS = s; return this; }
  add(g, color, m, gain = 1) {
    const P = g.attributes.position, N = g.attributes.normal, o = this.p.length / 3; _c.set(color).multiplyScalar(gain);
    _m.identity(); if (m) _m.copy(m); const full = this.base ? new THREE.Matrix4().multiplyMatrices(this.base, _m) : _m.clone(); _nm.getNormalMatrix(full);
    for (let k = 0; k < P.count; k++) {
      _v.fromBufferAttribute(P, k).applyMatrix4(_m); this.a.push(this.baseS + _v.x, this.glow ? -99 : _v.y);
      _v.fromBufferAttribute(P, k).applyMatrix4(full); this.p.push(_v.x, _v.y, _v.z);
      _n.fromBufferAttribute(N, k).applyMatrix3(_nm).normalize(); this.n.push(_n.x, _n.y, _n.z); this.c.push(_c.r, _c.g, _c.b);
    }
    if (g.index) for (const k of g.index.array) this.i.push(o + k); else for (let k = 0; k < P.count; k++) this.i.push(o + k);
    return this;
  }
  // centred in x and z, standing on y
  box(w, h, d, color, x = 0, y = 0, z = 0, b = 0.08, ry = 0, rx = 0, rz = 0) { return this.add(b < (this.coarse || 0.045) || (this.coarse && Math.max(w, h, d) < 0.7) ? new THREE.BoxGeometry(w, h, d) : boxGeo(w, h, d, b, this.coarse ? (b >= 0.8 ? 2 : 1) : undefined), color, mat(x, y + h / 2, z, ry, rx, rz)); }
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
    const cells = new Map(), { p, i } = this;
    for (let t = 0; t < i.length; t += 3) { const x = p[i[t] * 3], z = p[i[t] * 3 + 2], k = Math.floor(x / size) + ',' + Math.floor(z / size); let c = cells.get(k); if (!c) cells.set(k, c = { map: new Map(), m: new Model() });
      for (let j = 0; j < 3; j++) { const v = i[t + j]; let n = c.map.get(v); if (n === undefined) { n = c.m.p.length / 3; c.map.set(v, n); for (let q = 0; q < 3; q++) { c.m.p.push(p[v * 3 + q]); c.m.n.push(this.n[v * 3 + q]); c.m.c.push(this.c[v * 3 + q]); } c.m.a.push(this.a[v * 2], this.a[v * 2 + 1]); } c.m.i.push(n); } }
    const g = new THREE.Group(); for (const c of cells.values()) g.add(c.m.mesh(material, cast)); return g;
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
