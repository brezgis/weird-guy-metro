// Where you can walk once you have left a station. Nobody keeps a list of what is in the way: a square of town is looked up in the scenery itself the first time you come near it.
// Every cell knows how high its floor is, and whether something stands on it at the height of a person.
import * as THREE from 'three';
import { C } from './kit.js';
import { ground } from './south.js';
const SIZE = 32, CELL = 0.25, N = SIZE / CELL, NONE = -99, UPTO = 0.46, HEAD = 1.9, EDGE = 1000;
const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), wet = new THREE.Color(C.water), tar = new THREE.Color(C.road);
export class Street {
  constructor(group, movers) { this.group = group; this.movers = movers; this.squares = new Map(); }
  gather() {
    const moving = new Set(this.movers.map((q) => q[0])), out = []; this.group.updateMatrixWorld(true);
    const visit = (o) => { if (moving.has(o) || o.userData.air) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) { o.geometry.computeBoundingBox(); out.push({ o, box: o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld) }); } for (const c of o.children) visit(c); }; visit(this.group); return out;
  }
  square(i, k) {
    const key = i * 4096 + k, old = this.squares.get(key); if (old) return old; this.meshes ??= this.gather();
    const x0 = i * SIZE, z0 = k * SIZE, floor = new Float32Array(N * N).fill(NONE), full = new Uint8Array(N * N), road = new Uint8Array(N * N), base = new Float32Array(N * N), pond = new Float32Array(N * N).fill(NONE);
    if (z0 + SIZE > 330 && x0 < 60 && x0 > -430) { const n = SIZE / 2 + 1, h = []; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) h.push(Math.max(0, ground.y(x0 + a * 2, z0 + b * 2))); for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { const u = (a + 0.5) * CELL / 2, v = (b + 0.5) * CELL / 2, p = u | 0, q = v | 0, s = u - p, t = v - q; base[b * N + a] = (h[q * n + p] * (1 - s) + h[q * n + p + 1] * s) * (1 - t) + (h[(q + 1) * n + p] * (1 - s) + h[(q + 1) * n + p + 1] * s) * t; } }
    let lo = 1e9, hi = -1e9; for (const b of base) { if (b < lo) lo = b; if (b > hi) hi = b; } const y0 = lo - 0.9, y1 = hi + UPTO + HEAD, tris = [];
    for (const { o, box } of this.meshes) {
      if (box.max.x < x0 || box.min.x > x0 + SIZE || box.max.z < z0 || box.min.z > z0 + SIZE || box.max.y < y0 || box.min.y > y1) continue;
      const g = o.geometry, P = g.attributes.position, I = g.index, K = g.attributes.color, n = I ? I.count : P.count;
      for (let t = 0; t < n; t += 3) { const v0 = I ? I.getX(t) : t; A.fromBufferAttribute(P, v0).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(P, I ? I.getX(t + 1) : t + 1).applyMatrix4(o.matrixWorld); D.fromBufferAttribute(P, I ? I.getX(t + 2) : t + 2).applyMatrix4(o.matrixWorld);
        if (Math.max(A.x, B.x, D.x) < x0 || Math.min(A.x, B.x, D.x) > x0 + SIZE || Math.max(A.z, B.z, D.z) < z0 || Math.min(A.z, B.z, D.z) > z0 + SIZE || Math.max(A.y, B.y, D.y) < y0 || Math.min(A.y, B.y, D.y) > y1) continue;
        const ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, vx = D.x - A.x, vy = D.y - A.y, vz = D.z - A.z, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-7) continue;
        const poly = cut([[A.x, A.y, A.z], [B.x, B.y, B.z], [D.x, D.y, D.z]], x0, x0 + SIZE, y0, y1, z0, z0 + SIZE); if (poly.length > 2) tris.push([poly, Math.abs(ny) / l > 0.6, !!K && Math.abs(K.getX(v0) - wet.r) + Math.abs(K.getY(v0) - wet.g) + Math.abs(K.getZ(v0) - wet.b) < 0.01, !!K && Math.abs(K.getX(v0) - tar.r) + Math.abs(K.getY(v0) - tar.g) + Math.abs(K.getZ(v0) - tar.b) < 0.01]); }
    }
    const each = (poly, f) => { for (let j = 1; j < poly.length - 1; j++) { const [a, b, c] = [poly[0], poly[j], poly[j + 1]], S = CELL * 0.8, nu = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / S)), nv = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / S)); for (let p = 0; p <= nu; p++) { const u = p / nu, m = Math.ceil(nv * (1 - u)); for (let q = 0; q <= m; q++) { const v = m ? q / m * (1 - u) : 0, X = Math.min(N - 1, Math.max(0, (a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v - x0) / CELL | 0)), Z = Math.min(N - 1, Math.max(0, (a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v - z0) / CELL | 0)); f(Z * N + X, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v); } } } };
    for (const [poly, flat, water, way] of tris) if (flat) each(poly, water ? (c, y) => { if (y < base[c] + UPTO && y > pond[c]) pond[c] = y; } : (c, y) => { if (y > base[c] - 0.9 && y <= base[c] + UPTO && y > floor[c]) { floor[c] = y; road[c] = way ? 1 : 0; } });
    for (let c = 0; c < N * N; c++) if (pond[c] > floor[c] - 0.02) floor[c] = NONE;
    for (const [poly] of tris) each(poly, (c, y) => { if (y > floor[c] + UPTO && y < floor[c] + HEAD) full[c] = 1; });
    const sq = { floor, full, road }; this.squares.set(key, sq); return sq;
  }
  cell(x, z) { const i = Math.floor(x / SIZE), k = Math.floor(z / SIZE), s = this.square(i, k), c = Math.min(N - 1, (z - k * SIZE) / CELL | 0) * N + Math.min(N - 1, (x - i * SIZE) / CELL | 0); return s.full[c] ? NONE : s.floor[c]; }
  // the height of the floor, or null where you cannot stand
  y(x, z) { const h = this.cell(x, z); return h === NONE ? null : h; }
  // is something tall here? Water is not. Only for squares that are already known
  wall(x, z) { const i = Math.floor(x / SIZE), k = Math.floor(z / SIZE), s = this.squares.get(i * 4096 + k); return s ? !!s.full[Math.min(N - 1, (z - k * SIZE) / CELL | 0) * N + Math.min(N - 1, (x - i * SIZE) / CELL | 0)] : undefined; }
  // is this the part where the cars go? Only for squares that are already known
  road(x, z) { const i = Math.floor(x / SIZE), k = Math.floor(z / SIZE), s = this.squares.get(i * 4096 + k); return !!s && !!s.road[Math.min(N - 1, (z - k * SIZE) / CELL | 0) * N + Math.min(N - 1, (x - i * SIZE) / CELL | 0)]; }
  // the same, but only for squares that are already known. undefined means not yet
  seen(x, z) { return this.squares.has(Math.floor(x / SIZE) * 4096 + Math.floor(z / SIZE)) ? this.y(x, z) : undefined; }
  // room for a whole person, with no step too tall
  free(x, z, r = 0.3) { if (Math.abs(x) > EDGE || Math.abs(z) > EDGE) return false; const h = this.cell(x, z); if (h === NONE) return false; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = this.cell(x + Math.cos(a) * r, z + Math.sin(a) * r); if (q === NONE || Math.abs(q - h) > 0.5) return false; } return true; }
  // look one square ahead, so there is never a wait at the edge of one
  ahead(x, z) { for (const [a, b] of [[12, 0], [-12, 0], [0, 12], [0, -12], [12, 12], [-12, 12], [12, -12], [-12, -12]]) { const i = Math.floor((x + a) / SIZE), k = Math.floor((z + b) / SIZE); if (!this.squares.has(i * 4096 + k)) { this.square(i, k); return; } } }
}
// the part of a polygon inside a box
function cut(p, x0, x1, y0, y1, z0, z1) { for (const [a, lim, s] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1], [2, z0, 1], [2, z1, -1]]) { const out = []; for (let i = 0; i < p.length; i++) { const q = p[i], n = p[(i + 1) % p.length], d = (q[a] - lim) * s, e = (n[a] - lim) * s; if (d >= 0) out.push(q); if (d >= 0 !== e >= 0) { const t = d / (d - e); out.push([q[0] + (n[0] - q[0]) * t, q[1] + (n[1] - q[1]) * t, q[2] + (n[2] - q[2]) * t]); } } p = out; if (p.length < 3) break; } return p; }
