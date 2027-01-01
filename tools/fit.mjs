// node tools/fit.mjs [shard/of] [fix]     finds every place where a passenger's head runs into what they are holding
// With fix it prints how far each thing has to move for each animal, which is what src/fit.js holds.
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url'; import os from 'os';
const root = path.resolve(import.meta.dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fit-')); fs.mkdirSync(tmp + '/src'); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const [sh, of] = (process.argv[2] || '0/1').split('/').map(Number), FIX = process.argv.includes('fix'), three = pathToFileURL(root + '/vendor/three.module.min.js');
globalThis.SOLID = (await import('./solid.mjs')).solid(await import(three));
for (const f of ['stick', 'people', 'kit', 'path', 'hobbies', 'fit', 'light', 'paint']) if (fs.existsSync(`${root}/src/${f}.js`)) fs.writeFileSync(`${tmp}/src/${f}.js`, fs.readFileSync(`${root}/src/${f}.js`, 'utf8').replace(/from 'three'/g, `from '${three}'`).replace("const part = (b, g, col, x, y, z, rx = 0, rz = 0, ry = 0) => { if (b === 1) { const o = nudge[n1++]; if (o) { x += o[0]; y += o[1]; z += o[2]; } }", "$& if (b === 1) globalThis.LOG?.push(globalThis.SOLID(g).applyMatrix4(mat(x, y, z, ry, rx, rz)));"));
const THREE = await import(three), { CAST, Person } = await import(pathToFileURL(tmp + '/src/people.js')), { FIT } = await import(pathToFileURL(tmp + '/src/fit.js')).catch(() => ({ FIT: {} }));
const tris = (g) => { const v = g.attributes.position, id = g.index ? g.index.array : [...Array(v.count).keys()], T = []; for (let i = 0; i < id.length; i += 3) T.push([id[i], id[i + 1], id[i + 2]]); return T; };
const CELL = 0.0125, N = 144, N2 = N * N, at = (v) => Math.floor(v / CELL + N / 2);
// how far every little cube around the head is from the head: below nothing is inside
function field(parts) {
  const solid = new Uint8Array(N * N2);
  for (const g of parts) { const v = g.attributes.position, T = tris(g); g.computeBoundingBox(); const { min, max } = g.boundingBox;
    for (let x = at(min.x); x <= at(max.x); x++) for (let z = at(min.z); z <= at(max.z); z++) { const X = (x + 0.5 - N / 2) * CELL + 1e-5, Z = (z + 0.5 - N / 2) * CELL + 1.3e-5; let lo = 9, hi = -9;   // all the pieces are convex
      for (const [a, b, c] of T) { const ax = v.getX(a) - X, az = v.getZ(a) - Z, bx = v.getX(b) - X, bz = v.getZ(b) - Z, cx = v.getX(c) - X, cz = v.getZ(c) - Z, u = bx * cz - bz * cx, w = cx * az - cz * ax, q = ax * bz - az * bx, s = u + w + q; if (!s || Math.min(u, w, q) < 0 && Math.max(u, w, q) > 0) continue; const y = (u * v.getY(a) + w * v.getY(b) + q * v.getY(c)) / s; lo = Math.min(lo, y); hi = Math.max(hi, y); }
      for (let y = at(lo); y <= at(hi) && hi > lo; y++) { const Y = (y + 0.5 - N / 2) * CELL; if (Y >= lo && Y <= hi) solid[x * N2 + y * N + z] = 1; } } }
  const spread = (from) => { const D = new Float32Array(N * N2).fill(99); for (let i = 0; i < D.length; i++) if (solid[i] === from) D[i] = 0; const st = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const k = a * N2 + b * N + c; if (k < 0) st.push([k, Math.hypot(a, b, c)]); }
    const lo = N2 + N + 1; for (let i = lo; i < D.length - lo; i++) for (const [k, l] of st) if (D[i + k] + l < D[i]) D[i] = D[i + k] + l; for (let i = D.length - lo; i > lo; i--) for (const [k, l] of st) if (D[i - k] + l < D[i]) D[i] = D[i - k] + l; return D; };
  const O = spread(1), I = spread(0), F = new Float32Array(N * N2); for (let i = 0; i < F.length; i++) F[i] = (O[i] ? O[i] - 0.5 : 0.5 - I[i]) * CELL; return F;
}
const KINDS = ['landline', 'typewriter', 'paper', 'book', 'knitting', 'tea', 'fishbowl', 'plant', 'baguette'];
// every point of what they hold, and of the hands and forearms, close enough together that nothing slips between
function cloud(g) {
  const v = g.attributes.position, b = g.attributes.bone, b2 = g.attributes.bone2, p2 = g.attributes.pos2, seen = new Set(), P = [], Q = [], own = (i) => [3, 5, 10, 12, 13].includes(b.getX(i));
  for (const [a, c, d] of tris(g)) { if (!own(a)) continue; const w = b2.getY(a), get = (o, i) => [o.getX(i), o.getY(i), o.getZ(i)], A = get(v, a), C = get(v, c), D = get(v, d), len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), m = Math.max(1, Math.ceil(Math.max(len(A, C), len(C, D), len(A, D)) / 0.022));
    for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const p = [0, 1, 2].map((k) => A[k] + (C[k] - A[k]) * i / m + (D[k] - A[k]) * j / m), key = b.getX(a) + '|' + p.map((x) => Math.round(x / 0.015)).join() + '|' + Math.round(w * 40); if (seen.has(key)) continue; seen.add(key); P.push([b.getX(a), ...p, w, b2.getX(a), ...get(p2, a)]); } }
  return P;
}
const poses = []; for (const mode of ['sit', 'stand', 'walk']) for (let i = 0; i < 26; i++) poses.push([mode, i * 1.03 + 0.2, null]); for (const mode of ['sit', 'stand']) for (const y of [-0.85, -0.45, 0, 0.45, 0.85]) for (const t of [3, 9.5]) poses.push([mode, t, y]);
const inv = new THREE.Matrix4(), rel = Array.from({ length: 16 }, () => new THREE.Matrix4());
// the closest anything gets to the head: [held thing, cord, hands], and when it happens
const ENOUGH = [-0.0065, -0.02, -0.0065];
function closest(q, F, P, list = poses, quick = false) {
  const out = [1, 1, 1], when = [null, null, null];
  for (const o of list) { const [mode, t, lookAt] = o; q.wave = 0; q.pose(mode, t, 1 / 60, 1, { lookAt, speed: 1.4 }); inv.copy(q.b[1]).invert(); for (const i of [3, 5, 10, 12, 13]) rel[i].multiplyMatrices(inv, q.b[i]);
    for (const p of P) { let e = rel[p[0]].elements, x = e[0] * p[1] + e[4] * p[2] + e[8] * p[3] + e[12], y = e[1] * p[1] + e[5] * p[2] + e[9] * p[3] + e[13], z = e[2] * p[1] + e[6] * p[2] + e[10] * p[3] + e[14]; const w = p[4]; if (w) { e = rel[p[5]].elements; x += (e[0] * p[6] + e[4] * p[7] + e[8] * p[8] + e[12] - x) * w; y += (e[1] * p[6] + e[5] * p[7] + e[9] * p[8] + e[13] - y) * w; z += (e[2] * p[6] + e[6] * p[7] + e[10] * p[8] + e[14] - z) * w; }
      const X = at(x), Y = at(y), Z = at(z); if (X < 0 || Y < 0 || Z < 0 || X >= N || Y >= N || Z >= N) continue; const d = F[X * N2 + Y * N + Z], k = p[0] < 6 ? 2 : w ? 1 : 0; if (d < out[k]) { out[k] = d; when[k] = o; } }
    if (quick && out.some((v, k) => v < ENOUGH[k])) { list.splice(list.indexOf(o), 1); list.unshift(o); break; } }
  return [out, when];
}
// how far what they hold goes into their own lap, shins or chest, and when. Limbs are round, so this is simple sums
const mixed = (keys, y) => { if (y <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (y <= keys[i][0]) { const a = keys[i - 1], b = keys[i], k = (y - a[0]) / (b[0] - a[0]), s = k * k * (3 - 2 * k); return [a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s]; } return keys.at(-1).slice(1); };
const CHEST = [[-0.04, 0.1, 0.125], [0.12, 0.115, 0.14], [0.3, 0.098, 0.125], [0.44, 0.078, 0.1], [0.54, 0.06, 0.066]];
function inBody(q, P) {
  const h = q.c.leg / 2, LEG = [[-2 * h, 0.04, 0.04], [-h, 0.047, 0.047], [-0.2, 0.06, 0.06], [0, 0.076, 0.07]], out = [-1, -1], when = [null, null], w4 = new THREE.Vector3(), a4 = new THREE.Vector3(), b4 = new THREE.Vector3(), back = [6, 7, 8, 9, 0].map(() => new THREE.Matrix4());
  for (const o of poses) { const [mode, t, lookAt] = o; q.wave = 0; q.pose(mode, t, 1 / 60, 1, { lookAt, speed: 1.4 }); [6, 7, 8, 9, 0].forEach((i, k) => back[k].copy(q.b[i]).invert());
    for (const p of P) { if (p[0] < 10) continue; w4.set(p[1], p[2], p[3]).applyMatrix4(q.b[p[0]]); if (p[4]) w4.lerp(b4.set(p[6], p[7], p[8]).applyMatrix4(q.b[p[5]]), p[4]);
      for (let k = 0; k < 5; k++) { a4.copy(w4).applyMatrix4(back[k]); const y = k % 2 && k < 4 ? a4.y - h : a4.y; if (k < 4 ? a4.y > 0 || a4.y < -h : y < 0 || y > 0.54) continue; const [rx, rz] = mixed(k < 4 ? LEG : CHEST, y), l = Math.hypot(a4.x / rx, a4.z / rz) || 1e-3, d = (1 - l) * Math.min(rx, rz), j = k < 4 ? 0 : 1; if (d > out[j]) { out[j] = d; when[j] = o; } } } }
  return [out, when];
}
// the smallest move that leaves room, tried from the smallest up
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), good = (o) => o.every((v, k) => v >= ENOUGH[k]), mix = (...l) => l.reduce((a, b) => a.flatMap((x) => b.map((y) => [...x, y])), [[]]), price = (v, w) => v.reduce((a, x, i) => a + Math.abs(x) * w[i], 0);
const FAR = { paper: [mix(steps(0, 0.4, 10), steps(0, -0.2, 4), [0], [0, 0.13, 0.26]), [1, 1.3, 0, 0.35]], book: [mix(steps(0, 0.4, 10), steps(0, -0.2, 4), [0], [0, 0.13, 0.26]), [1, 1.3, 0, 0.35]], baguette: [mix(steps(0, 0.32, 8), [0, -0.05], steps(0, 0.24, 6), [0]), [1, 1, 0.8, 0]] }, LAP = [mix(steps(0, 0.32, 8), [0, -0.04], [0], [0, 0.13, 0.26, 0.38]), [1, 1, 0, 0.35]];
function search(id, prop, look) {
  const set = (v) => { (FIT[id] ??= {})[prop] = v; }, face = prop === 'landline' || prop === 'tea', up = (t) => { const c = prop === 'tea' ? (t / 11) % 1 : (t / 26) % 1; return prop === 'tea' ? c > 0.53 && c < 0.96 : c > 0.1 && c < 0.94; }, resting = poses.filter(([m, t]) => !face || !up(t) || m === 'walk'), [all, w] = FAR[prop] || LAP; let base = null, best = [-9];
  for (const v of all.slice().sort((a, b) => price(a, w) - price(b, w))) { const r = [...v, 0, 0, 0, 0]; set(r); const o = look(resting); if (good(o[0])) { base = r; break; } const s = Math.min(o[0][0], o[0][2]); if (s > best[0]) best = [s, r]; } if (!base) { set([0, 0, 0, 0, 0, 0, 0, 0]); base = Math.min(...look(resting.slice())[0]) > -0.0125 ? [0, 0, 0, 0, 0, 0, 0, 0] : (console.error(id, prop, 'has no good place to rest'), best[1]); } if (!face) return base.map((x) => +x.toFixed(3));
  const rest = poses.filter(([m, t]) => up(t) && m !== 'walk'); for (let c = 10.8; prop === 'landline' && c < 27; c += 0.35) if ((c / 26) % 1 > 0.1 && (c / 26) % 1 < 0.2 || (c / 26) % 1 > 0.84 && (c / 26) % 1 < 0.94) rest.push(['sit', c, null], ['stand', c, null]); for (const f of [2.4, 2.75, 3, 3.1, 3.2, 3.25]) rest.push(prop === 'landline' ? ['sit', f + 0.75, null] : ['sit', f + 3.7, null]);
  best = [-9]; for (const e of mix(steps(0, 0.16, 4).concat(-0.05, -0.1), [0, 0.05, -0.05, 0.1, -0.1], steps(0, 0.28, 7), steps(0, 0.3, 5)).sort((a, b) => price(a, [1, 1.2, 1, 0.3]) - price(b, [1, 1.2, 1, 0.3]))) { const r = [...base.slice(0, 4), ...e]; set(r); const o = look(rest); if (good(o[0])) return r.map((x) => +x.toFixed(3)); const s = Math.min(o[0][0], o[0][2]); if (s > best[0]) best = [s, r]; } console.error(id, prop, 'has no good place at the face', best[0].toFixed(3)); return best[1].map((x) => +x.toFixed(3));
}
let bad = 0; const fixes = {};
for (const c of CAST.filter((_, i) => i % of === sh)) { globalThis.LOG = []; new Person({ ...c, prop: null, leg: c.leg + 1e-6 }, {}).near; const F = field(LOG); globalThis.LOG = null;
  for (const prop of KINDS) { const q = new Person({ ...c, prop, wear: null }, { seed: 0 }), P = cloud(q.near);
    if (FIX) { const r = search(c.id, prop, (list) => closest(q, F, P, list, true)); if (r.some(Boolean)) (fixes[c.id] ??= {})[prop] = r; continue; }
    const [d, when] = closest(q, F, P), [db, wb] = inBody(q, P); db.forEach((v, k) => { if (v > (+process.env.OVER || 0.012)) { bad++; console.log(c.id.padEnd(10), ('the ' + prop).padEnd(15), (v * 100).toFixed(1).padStart(5), ['cm into the legs,', 'cm into the chest,'][k], wb[k][0], wb[k][1].toFixed(1), wb[k][2] ?? ''); } }); const names = ['the ' + prop, 'the cord', 'a hand']; d.forEach((v, k) => { if (v < -(+process.env.OVER || 0.012)) { bad++; console.log(c.id.padEnd(10), names[k].padEnd(15), (-v * 100).toFixed(1).padStart(5), 'cm into the head,', when[k][0], when[k][1].toFixed(1), when[k][2] ?? ''); } }); } }
console.log(FIX ? '@' + JSON.stringify(fixes) : bad ? bad + ' collisions' : 'nobody bumps into anything'); fs.rmSync(tmp, { recursive: true });
