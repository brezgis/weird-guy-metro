// Patterns that are part of a surface. Stripes, spots and pictures are cut into the skin of a shape along their own outline, so nothing sticks out, nothing flickers and the edges are sharp.
// A layer is [f, colour]. f(x, y, z) says how far inside the pattern a point is, in metres, and below nought is outside. Later layers go over earlier ones.
//   paint(m, pattern(new THREE.SphereGeometry(1, 24, 16), C.white, [[spots([[1, 0, 0, 0.3]]), C.tomato]], 0.1), mat(0, 1, 0));
// Keep a pattern and paint it many times if there are many of the same thing.
import { C, detail } from './kit.js';

// fine is the longest piece of outline that may stay straight. Infinity never divides anything, which is enough for flat cuts such as bands()
export function pattern(g, base, layers, fine = Infinity) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index?.array, n = P.length / 3; if (detail.low) fine *= 3;
  let V = new Float64Array(Math.max(1024, n * 12)), D = new Float64Array(V.length / 6), head = new Int32Array(V.length / 6), count = 0, f = null;
  const room = () => { if (count * 6 < V.length) return; const a = V, b = D, c = head; V = new Float64Array(a.length * 2); D = new Float64Array(b.length * 2); head = new Int32Array(c.length * 2); V.set(a); D.set(b); head.set(c); };
  for (let k = 0; k < n; k++) { const o = k * 6, q = k * 3; V[o] = P[q]; V[o + 1] = P[q + 1]; V[o + 2] = P[q + 2]; V[o + 3] = N[q]; V[o + 4] = N[q + 1]; V[o + 5] = N[q + 2]; } count = n;
  const mix = (a, b, t) => { room(); const o = count * 6; a *= 6; b *= 6; for (let k = 0; k < 6; k++) V[o + k] = V[a + k] + (V[b + k] - V[a + k]) * t; D[count] = f(V[o], V[o + 1], V[o + 2]) || 1e-9; return count++; };
  const far = (a, b) => { a *= 6; b *= 6; const x = V[a] - V[b], y = V[a + 1] - V[b + 1], z = V[a + 2] - V[b + 2]; return Math.sqrt(x * x + y * y + z * z); };
  const area = (a, b, c) => { a *= 6; b *= 6; c *= 6; const u = V[b] - V[a], v = V[b + 1] - V[a + 1], w = V[b + 2] - V[a + 2], p = V[c] - V[a], q = V[c + 1] - V[a + 1], r = V[c + 2] - V[a + 2], x = v * r - w * q, y = w * p - u * r, z = u * q - v * p; return Math.sqrt(x * x + y * y + z * z) / 2; };
  // Both triangles at an edge divide it in the same way, or there would be a crack between them. So every edge remembers its new point: a list for each corner of [the other end, halved or cut, the point, the next in the list]
  let E = [0, 0, 0, 0]; const known = (a, b, kind) => { for (let e = head[a]; e; e = E[e + 3]) if (E[e] === b && E[e + 1] === kind) return E[e + 2]; }, keep = (a, b, kind, v) => { E.push(b, kind, v, head[a]); head[a] = E.length - 4; return v; };
  const half = (a, b, l) => { if (a > b) { const t = a; a = b; b = t; } const old = known(a, b, 0); if (old !== undefined) return old; const o = a * 6, q = b * 6, m = f((V[o] + V[q]) / 2, (V[o + 1] + V[q + 1]) / 2, (V[o + 2] + V[q + 2]) / 2) || 1e-9; return keep(a, b, 0, Math.min(Math.abs(D[a]), Math.abs(D[b]), Math.abs(m)) < l * 0.35 ? mix(a, b, 0.5) : -1); };
  const cross = (a, b) => { if (a > b) { const t = a; a = b; b = t; } const old = known(a, b, 1); if (old !== undefined) return old; const o = a * 6, q = b * 6, x = V[o], y = V[o + 1], z = V[o + 2], u = V[q] - x, v = V[q + 1] - y, w = V[q + 2] - z, s = D[a] > 0; let lo = 0, hi = 1, t = 0.5; for (let k = 0; k < 10; k++) { t = (lo + hi) / 2; if (f(x + u * t, y + v * t, z + w * t) > 0 === s) lo = t; else hi = t; } return keep(a, b, 1, mix(a, b, t)); };
  let T = new Map([[base, I ? Array.from(I) : Array.from({ length: n }, (_, k) => k)]]);
  for (const [fn, colour] of layers) {
    f = fn; E = [0, 0, 0, 0]; head.fill(0); for (let k = 0, o = 0; k < count; k++, o += 6) D[k] = f(V[o], V[o + 1], V[o + 2]) || 1e-9;
    const out = new Map(), to = (c) => { let l = out.get(c); if (!l) out.set(c, l = []); return l; }, least = fine * fine * 0.01;
    for (const [was, todo] of T) {
      const yes = to(colour), no = to(was);
      while (todo.length) {
        let c = todo.pop(), b = todo.pop(), a = todo.pop();
        if (fine < Infinity) {
          // the longest edge first, and one at a time. Every cut halves the area and slivers are left alone, so this always comes to an end
          const p = far(a, b), q = far(b, c), r = far(c, a);
          if (Math.max(p, q, r) > fine && area(a, b, c) > least) {
            const x = p > fine ? half(a, b, p) : -1, y = q > fine ? half(b, c, q) : -1, z = r > fine ? half(c, a, r) : -1, X = x < 0 ? -1 : p, Y = y < 0 ? -1 : q, Z = z < 0 ? -1 : r, most = Math.max(X, Y, Z);
            if (most > 0) { if (X === most) todo.push(a, x, c, x, b, c); else if (Y === most) todo.push(a, b, y, a, y, c); else todo.push(a, b, z, z, b, c); continue; }
          }
        }
        const A = D[a] > 0, B = D[b] > 0, C_ = D[c] > 0; if (A === B && B === C_) { (A ? yes : no).push(a, b, c); continue; }
        if (A === C_) { const t = a; a = b; b = c; c = t; } else if (A === B) { const t = a; a = c; c = b; b = t; }   // a is the one on its own
        const p = cross(a, b), q = cross(a, c), s = D[a] > 0; (s ? yes : no).push(a, p, q); (s ? no : yes).push(p, b, c, p, c, q);
      }
    }
    T = out;
  }
  const ids = new Int32Array(count), done = []; for (const [colour, l] of T) { if (!l.length) continue;
    ids.fill(-1); let m = 0; const index = new Uint32Array(l.length), order = []; for (let k = 0; k < l.length; k++) { const v = l[k]; if (ids[v] < 0) { ids[v] = m++; order.push(v); } index[k] = ids[v]; }
    const p = new Float32Array(m * 3), q = new Float32Array(m * 3); for (let k = 0; k < m; k++) { const o = order[k] * 6; for (let j = 0; j < 3; j++) { p[k * 3 + j] = V[o + j]; q[k * 3 + j] = V[o + 3 + j]; } }
    done.push([{ attributes: { position: { array: p }, normal: { array: q } }, index: { array: index } }, colour]); }
  return done;
}
export const paint = (m, parts, at, gain) => { for (const [g, colour] of parts) m.add(g, colour, at, gain); return m; };

// stripes between the given places, one after the other: A from the first, B from the second, A again from the third. axis says along what: (x, y, z) => y
export const bands = (axis, places, A, B) => places.map((e, k) => [(x, y, z) => axis(x, y, z) - e, k % 2 ? B : A]);
// round spots: [x, y, z, radius]
export const spots = (l) => (x, y, z) => { let f = -1e9; for (const [a, b, c, r] of l) f = Math.max(f, r - Math.hypot(x - a, y - b, z - c)); return f; };
// pen strokes, w wide, along [x, y, x, y] in the plane that flat() gives
export const strokes = (l, w, flat = (x, y) => [x, y]) => (x, y, z) => { const [u, v] = flat(x, y, z); let d = 1e9; for (const [a, b, c, e] of l) { const p = c - a, q = e - b, t = Math.max(0, Math.min(1, ((u - a) * p + (v - b) * q) / (p * p + q * q || 1))); d = Math.min(d, Math.hypot(u - a - p * t, v - b - q * t)); } return w / 2 - d; };
// a line through the points, as pieces for strokes()
export const line = (...p) => p.slice(1).map((q, k) => [...p[k], ...q]);
export const arc = (x, y, r, a, b, n = 10, ry = r) => line(...Array.from({ length: n + 1 }, (_, k) => { const t = a + (b - a) * k / n; return [x + Math.cos(t) * r, y + Math.sin(t) * ry]; }));

// a football: twelve pentagons and the seams between the white ones
const G = (1 + Math.sqrt(5)) / 2, L = Math.hypot(1, G), ICO = []; for (const a of [-1, 1]) for (const b of [-G, G]) ICO.push([0, a / L, b / L], [a / L, b / L, 0], [b / L, 0, a / L]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a); return a.map((q) => q / l); };
const FIVE = ICO.map((v) => { const near = ICO.filter((w) => w !== v && dot(v, w) > 0.4), u = []; near.forEach((a, i) => near.forEach((b, j) => { if (j > i && dot(a, b) > 0.4) { const m = a.map((q, k) => q + b[k]), h = dot(m, v); u.push(unit(m.map((q, k) => q - h * v[k]))); } })); return [v, u]; });
const SEAMS = []; ICO.forEach((a, i) => ICO.forEach((b, j) => { if (j > i && dot(a, b) > 0.4) SEAMS.push([a, b, unit([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]])]); }));
export const football = (R) => [
  [(x, y, z) => { const p = unit([x, y, z]); let f = -1; for (const [a, b, n] of SEAMS) if (dot(p, a) > 0.44 && dot(p, b) > 0.44) f = Math.max(f, 0.034 - Math.abs(dot(p, n))); return f * R; }, '#9aa0b8'],
  [(x, y, z) => { const p = unit([x, y, z]); let f = -1; for (const [v, u] of FIVE) { const h = dot(p, v); if (h > 0.7) f = Math.max(f, 0.31 - Math.max(...u.map((q) => dot(p, q) / h))); } return f * R; }, C.navy]];
// an oval on the side of a shape that looks along +x: middle [y, z], half its height and half its width
export const oval = (y, z, h, w) => (a, b, c) => { if (a <= 0) return -1; const u = (b - y) / h, v = (c - z) / w, k = Math.hypot(u, v); return k < 1e-6 ? Math.min(h, w) : k * (1 - k) / Math.hypot(u / h, v / w); };
// A printed page, as few triangles as it can be: a grid that is cut wherever something begins or ends. It stands in y and z and looks along x (side 1 or -1). Each print is [y0, z0, y1, z1, colour]
export function sheet(h, w, base, prints, x = 0, side = 1) {
  const cuts = (l) => [...new Set(l.map((v) => +v.toFixed(5)))].sort((a, b) => a - b), Y = cuts([-h / 2, h / 2, ...prints.flatMap((q) => [q[0], q[2]])]), Z = cuts([-w / 2, w / 2, ...prints.flatMap((q) => [q[1], q[3]])]), by = new Map();
  for (let j = 1; j < Y.length; j++) for (let i = 1; i < Z.length; i++) { const y = (Y[j] + Y[j - 1]) / 2, z = (Z[i] + Z[i - 1]) / 2, c = prints.findLast((q) => y > q[0] && y < q[2] && z > q[1] && z < q[3])?.[4] ?? base; let l = by.get(c); if (!l) by.set(c, l = { p: [], n: [], i: [] }); const o = l.p.length / 3; for (const [a, b] of [[Y[j - 1], Z[i - 1]], [Y[j], Z[i - 1]], [Y[j], Z[i]], [Y[j - 1], Z[i]]]) { l.p.push(x, a, b); l.n.push(side, 0, 0); } l.i.push(...(side > 0 ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2])); }
  return [...by].map(([c, l]) => [{ attributes: { position: { array: new Float32Array(l.p) }, normal: { array: new Float32Array(l.n) } }, index: { array: new Uint32Array(l.i) } }, c]);
}
