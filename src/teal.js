// The teal line: a second platform at Upper Kettle, Gull Landing on its pier, the big red bridge, and Goose Island.
import { grand } from './grand.js';
import * as THREE from 'three';
import { C, Model, sign, text, mat, boxGeo, softBox, hanger, matte } from './kit.js';
import { nameSign, bench } from './furniture.js';
import * as T from './path.js';
import { NAME, STATIONS } from './name.js';
import { FLIGHTS } from './flights.js';
import { PLAT } from './nav.js';
import { CAST, Person, stranger } from './people.js';
import { lift } from './lift.js';
import { south } from './south.js';
import { yellow } from './yellow.js';
import { island } from './island.js';
import { paint, pattern, bands, spots } from './paint.js';
import { both, label, over, stripes } from './toys.js';
const { frame, at, height, TEAL, TOTAL2, OUT, BACK, deck } = T;
const X0 = -9.5, NAVY = C.navy, RED = C.tomato, RED2 = '#d83f2b', PALE = '#8fdcd3', DEEP = '#128a80';
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
// a straight bar between two points
function bar(m, a, b, w, c, d = w) { const X = b.clone().sub(a), l = X.length(); X.normalize(); const Z = v3(0, 0, 1); if (Math.abs(X.z) > 0.9) Z.set(1, 0, 0); const Y = Z.clone().cross(X).normalize(); Z.crossVectors(X, Y); m.add(new THREE.BoxGeometry(l, w, d), c, new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(a.clone().add(b).multiplyScalar(0.5))); }
export const BRIDGE = { z0: -293, z1: -652, towers: [-350, -590], half: 8.8 };
// how high the big cable hangs at z
export function cable(z) { const [a, b] = BRIDGE.towers, top = 55, mid = (a + b) / 2; if (z <= a && z >= b) { const u = (z - mid) / ((a - b) / 2), low = deck(mid) + 2.6; return low + (top - low) * u * u; } const e = z > a ? BRIDGE.z0 - 3 : BRIDGE.z1 + 3, t = z > a ? a : b, u = (z - e) / (t - e), y = deck(e) + 1.2; return y + (top - y) * (u * 0.72 + u * u * 0.28); }

export function teal({ g, add, mv, r, ads, leds, roads, movers, buildOn }) {
  // ── the track ──
  const v = new Model(), bz = BRIDGE, inCut = (s) => { const m = T.toMid(s); return m > T.DOWN2 && m < T.UP2; }, inTube = (s) => { const m = T.toMid(s); return m > T.IN2 && m < T.OUT2; }, onBridge = (s) => { const p = at(s); return p.z < bz.z0 && p.z > bz.z1 && Math.abs(p.x - X0) < 5; };
  // stretches of the loop where something is true
  const spans = (test) => { const out = [], H = 0.5; let a = null; for (let s = TEAL; s <= TEAL + TOTAL2 - 0.01; s += H) { const y = test(s); if (y && a === null) a = s; if (!y && a !== null) { out.push([a, s - H]); a = null; } } if (a !== null) out.push([a, TEAL + TOTAL2]); return out; };
  const runs = spans((s) => !onBridge(s) && !inCut(s));
  for (const [p, q] of spans((s) => !inCut(s) && !onBridge(s) && at(s).y < 2.6 && at(s).z > 0)) for (const e of [1, -1]) v.sweep(p, q, 2, (s) => { const a = [e * 2.86, -0.5], b = [e * 2.86, Math.min(-0.6, -height(s) - 0.1)]; return e > 0 ? [a, b] : [b, a]; }, C.teal);
  for (const [p, q] of runs) {
    v.sweep(p, q, 3, [[-2.66, -0.35], [2.66, -0.35]], '#cfe9e2'); v.sweep(p, q, 3, [[2.86, -1.1], [-2.86, -1.1]], DEEP);
    v.sweep(p, q, 3, [[2.66, -0.35], [2.66, 0.45], [3.11, 0.45], [3.11, -0.5], [2.86, -1.1]], [PALE, C.white, C.teal, DEEP]); v.sweep(p, q, 3, [[-2.86, -1.1], [-3.11, -0.5], [-3.11, 0.45], [-2.66, 0.45], [-2.66, -0.35]], [DEEP, C.teal, C.white, PALE]);
    for (let s = p + 6; s < q - 3; s += 13) { const o = at(s), y = o.y; if (roads.some((k) => o.x > k[0] - 1.5 && o.x < k[2] + 1.5 && o.z > k[1] - 1.5 && o.z < k[3] + 1.5)) continue; const base = o.z < -210 ? 8 : 0.2; v.in(frame(s)); v.box(1.7, y + base - 1, 2.6, C.teal, 0, -y - base, 0, 0.25); v.box(2.6, 0.6, 5.1, C.white, 0, -1.6, 0, 0.2); v.in(null); }
  }
  for (const [p, q] of spans((s) => !inTube(s))) { for (const e of [-0.75, 0.75]) v.sweep(p, q, 3, [[e - 0.06, -0.14], [e - 0.06, 0], [e + 0.06, 0], [e + 0.06, -0.14]], C.grey);
    for (let s = p; s < q; s += 1.4) { v.in(frame(s)); v.add(new THREE.BoxGeometry(0.34, 0.14, 2.3), C.brown, mat(0, -0.26, 0)); v.in(null); } }
  // the two yellow cuttings at Marmalade Square, where both tracks go down together
  for (const [a, b, mouth, e] of [[T.DOWN2, T.IN2, T.IN2, -1], [T.OUT2, T.UP2, T.OUT2, 1]]) { const w = 6.46, top = (s) => 0.8 - height(s);
    v.sweep(a, b, 2, [[-w, -0.35], [w, -0.35]], '#b9a58f'); v.sweep(a, b, 2, (s) => [[w, -0.35], [w, top(s)]], C.sun); v.sweep(a, b, 2, (s) => [[-w, top(s)], [-w, -0.35]], C.sun); v.sweep(a, b, 2, (s) => [[w, top(s)], [w + 0.4, top(s)], [w + 0.4, top(s) - 0.9]], C.white); v.sweep(a, b, 2, (s) => [[-w - 0.4, top(s) - 0.9], [-w - 0.4, top(s)], [-w, top(s)]], C.white);
    for (let s = a + 1.5; s < b - 1; s += 3.2) { const h = 1.05 - height(s); if (h < 0.5) continue; v.in(frame(s)); for (const k of [-1, 1]) v.box(0.55, h, 0.14, C.orange, 0, -0.35, k * (w - 0.03), 0.03); v.in(null); }
    v.in(frame(mouth)); for (const k of [-1, 1]) v.box(0.5, 8.05, 1.9, C.teal, 0, -0.35, k * 6.95, 0.1); v.box(0.5, 2.55, 12.2, C.teal, 0, 5.15, 0, 0.1); v.box(1, 0.5, 16.4, C.white, 0, 7.5, 0, 0.15); v.in(null);
    const q = sign(5, 1.3, (c, W2, h) => text(c, NAME, W2 / 2, h / 2 + 0.03, 1.2, C.white, { font: 'Bungee', weight: 400 }), (map) => new THREE.MeshLambertMaterial({ map, transparent: true }), 110); q.applyMatrix4(mat(e * 0.28, 6.45, 0, e * Math.PI / 2)); q.applyMatrix4(frame(mouth)); g.add(q); }

  // ── the bridge ── both tracks share one deck. Lateral positions below are measured from the track going out, 3.5 m right of the middle.
  const s0 = OUT(bz.z0), s1 = OUT(bz.z1), M = -3.5, e = 9.4;
  v.sweep(s0, s1, 4, [[M - e, -0.35], [M + e, -0.35]], '#e8dccb'); v.sweep(s0, s1, 4, [[M + e, -0.9], [M - e, -0.9]], RED2);
  for (const q of [1, -1]) { const w = M + q * e, i = M + q * (e - 0.5), out = q > 0 ? [[i, -0.35], [i, 0.25], [w, 0.25], [w, -0.9]] : [[w, -0.9], [w, 0.25], [i, 0.25], [i, -0.35]]; v.sweep(s0, s1, 4, out, q > 0 ? [RED, RED, RED2] : [RED2, RED, RED]); }
  const W = 6;                                                           // one bay of the bridge
  for (let z = bz.z0; z - W >= bz.z1 - 0.1; z -= W) { const a = deck(z), b = deck(z - W); for (const q of [-1, 1]) { const x = X0 + q * (e - 0.25), n = (z / W | 0) % 2;
      // the truss under the edge
      bar(v, v3(x, a - 3.4, z), v3(x, b - 3.4, z - W), 0.42, RED); bar(v, v3(x, a - (n ? 0.9 : 3.4), z), v3(x, b - (n ? 3.4 : 0.9), z - W), 0.26, RED); bar(v, v3(x, a - 0.8, z), v3(x, a - 3.4, z), 0.26, RED);
      // the handrail, low enough to see over
      bar(v, v3(x, a + 1.15, z), v3(x, b + 1.15, z - W), 0.14, RED); for (let k = 0; k < 3; k++) { const u = k / 3, h = a + (b - a) * u; v.box(0.12, 1, 0.12, RED, x, h + 0.2, z - W * u, 0.01); }
      const top = cable(z); if (top > a + 2 && !bz.towers.some((t) => Math.abs(t - z) < 3)) v.box(0.13, top - a - 0.2, 0.13, RED, X0 + q * bz.half, a + 0.2, z, 0.01); }
    bar(v, v3(X0 - e, a - 3.4, z), v3(X0 + e, a - 3.4, z), 0.4, RED2); if (((z - bz.z0) / W) % 4 === -2) for (const q of [-1, 1]) { v.box(0.16, 3.4, 0.16, C.white, X0 + q * 7.4, a - 0.35, z, 0.03); v.lamp(0.6, 0.5, 0.6, '#fff2b8', X0 + q * 7.4, a + 3, z, 0.15); } }
  for (const q of [-1, 1]) { const pts = []; for (let z = bz.z0 - 3; z > bz.z1 + 3; z -= 5) pts.push(v3(X0 + q * bz.half, cable(z), z)); for (const t of bz.towers) pts.push(v3(X0 + q * bz.half, 55, t)); pts.push(v3(X0 + q * bz.half, cable(bz.z1 + 3), bz.z1 + 3)); pts.sort((a, b) => b.z - a.z); v.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 150, 0.4, 10), RED); }
  // the towers step inwards as they go up, like the famous one
  for (const z of bz.towers) { const y = deck(z); v.box(28, 7.2, 13, C.grey, X0, -6, z, 1.4); v.box(24, 1.2, 10, C.white, X0, 1.2, z, 0.4);
    for (const q of [-1, 1]) { const x = X0 + q * bz.half; let lo = 2; for (const [hi, w, d] of [[y + 13, 2.1, 4.6], [y + 23, 1.9, 4], [y + 32, 1.7, 3.4], [55.4, 1.5, 2.8]]) { v.box(w, hi - lo, d, RED, x, lo, z, 0.25); for (const k of [-1, 1]) for (const j of [-0.24, 0.24]) v.box(w * 0.2, hi - lo - 1.2, 0.2, RED2, x + j * w, lo + 0.5, z + k * d / 2, 0.02); lo = hi; } v.box(2.3, 0.8, 3.8, RED2, x, 55.2, z, 0.2); v.lamp(0.8, 0.9, 0.8, '#ffdf8a', x, 56, z, 0.2); }
    for (const [h, t] of [[y + 9.5, 3], [y + 20.5, 2.7], [y + 30, 2.4], [52.2, 2.2]]) { v.box(15.8, t, 2.2, RED, X0, h, z, 0.3); for (let k = -3; k <= 3; k++) for (const j of [-1, 1]) v.box(1.1, t - 1, 0.2, RED2, X0 + k * 2.05, h + 0.5, z + j * 1.1, 0.03); for (const q of [-1, 1]) v.box(1.5, 1.5, 1.7, RED, X0 + q * 7.1, h - 1.2, z, 0.3, 0, 0, Math.PI / 4); }
    for (const k of [-1, 1]) { bar(v, v3(X0 - 7.9, 2.4, z + k), v3(X0 + 7.9, y - 4, z + k), 0.8, RED); bar(v, v3(X0 + 7.9, 2.4, z + k), v3(X0 - 7.9, y - 4, z + k), 0.8, RED); } }
  // the cables are tied down inside big white blocks
  for (const z of [bz.z0 - 2, bz.z1 + 2]) for (const q of [-1, 1]) { const y = deck(z); v.box(3.2, y + 9, 5, C.white, X0 + q * (bz.half + 0.6), -7, z, 0.4); v.box(3.6, 0.6, 5.4, C.sun, X0 + q * (bz.half + 0.6), y + 1.9, z, 0.15); }
  add(v, true, 80);

  // ── the platforms ──
  // Every platform is laid out in the same bays. Under the roof: a post every 6 m that carries a lamp, name plates on the second and fourth, benches, a poster and planters between them.
  // Beyond it: a lamp, the poster, a lamp, and before that one more name plate. Lamp posts stand in the railing, in the place of a railing post.
  function station(st, s, name, o) {
    const F = frame(s), m = new Model().in(F), y = height(s), hang = hanger(g, F), gap = PLAT[st].stairs, fl = FLIGHTS[st], gaps = [gap && [gap.x0 - 0.3, gap.x1 + 0.3], fl?.back && (PLAT[st].lift ? [25.45, 26.8] : [24.55, 26.4]), fl?.side && [24.2, 26.2]].filter(Boolean).sort((a, b) => a[0] - b[0]), open = (x) => gaps.some(([a, b]) => x > a - 0.05 && x < b + 0.05), lamps = [-22, -15.1, 17.1, 21.7].filter((x) => !gaps.some(([a, b]) => x > a - 0.4 && x < b + 0.4));
    m.box(54, 0.35, 5.34, o.floor, 0, 0.7, 4.63, 0.08); m.box(54, 0.03, 0.45, C.sun, 0, 1.045, 2.21, 0.01); for (let x = -26; x < 27; x += o.tile) m.box(0.05, 0.012, 4.75, o.seam, x, 1.045, 4.84, 0.002);
    const w3 = v3(); for (let x = -21.2; x < 22; x += 10.6) if (w3.set(x, 0, 5.5).applyMatrix4(F), !roads.some((k) => w3.x > k[0] - 1 && w3.x < k[2] + 1 && w3.z > k[1] - 1 && w3.z < k[3] + 1) && !o.clear?.(w3.x, w3.z)) m.box(1.4, y + o.deep + 0.5, 1.4, o.leg, x, -y - o.deep, 5.5, 0.2);
    for (let x = -26.6; x < 27; x += 2.3) if (!open(x) && !lamps.some((l) => Math.abs(l - x) < 0.3)) m.box(0.16, 1.1, 0.16, C.white, x, 1.05, 7.15, 0.04); for (const [a, b] of [...gaps, [27]].map(([a], i) => [i ? gaps[i - 1][1] : -27, a])) for (const [Y, w] of [[2.1, 0.16], [1.55, 0.09]]) m.box(b - a, w, w + 0.04, o.rail, (a + b) / 2, Y, 7.15, 0.04);
    // the ends are fenced too, right up to the yellow line
    for (const e of [-26.85, 26.85]) { const way = fl && !fl.back && !fl.side && Math.sign(e) === fl.dir; for (const [Y, w] of [[2.1, 0.16], [1.55, 0.09]]) for (const [a, b] of way ? [[2.45, 4.6], [6.6, 7.2]] : [[2.45, 7.2]]) m.box(w + 0.04, w, b - a, o.rail, e, Y, (a + b) / 2, 0.04); for (const z of way ? [2.55, 4.5, 6.7] : [2.55, 4.1, 5.6]) m.box(0.16, 1.1, 0.16, C.white, e, 1.05, z, 0.04); }
    for (let x = -12; x <= 12; x += 6) m.box(0.3, 3.2, 0.3, o.pole, x, 1.05, 6, 0.06);
    if (o.hall) { m.box(26.4, 0.22, 0.22, o.pole, 0, 4.25, 6, 0.05); for (const x of [-9, 9]) m.box(0.16, 0.16, 3.4, o.pole, x, 4.3, 4.4, 0.03); for (const x of [-12, -6, 0, 6, 12]) m.lamp(0.55, 0.55, 0.55, '#fff2b8', x, 4.45, 6, 0.16); }
    // the roof lies on a long beam and an arm on every post, and under each arm hangs a lamp
    else { for (let k = gap && gap.x0 < 0 ? 1 : 0; k < 14; k++) m.box(2.02, 0.2, 4.8, k % 2 ? C.white : o.roof, -13.13 + k * 2.02, 4.2, 4.9, 0.05, 0, -0.1); m.box(25.4, 0.2, 0.2, o.pole, 0, 4.13, 6, 0.04); for (let x = -12; x <= 12; x += 6) { m.box(0.18, 0.16, 4.4, o.pole, x, 4.04, 4.9, 0.03, 0, -0.1); m.box(0.4, 0.1, 1.5, C.white, x, 3.92, 4.2, 0.03, 0, -0.1); m.lamp(0.3, 0.1, 1.36, '#fff2b8', x, 3.85, 4.2, 0.03, 0, -0.1); } }
    for (const x of lamps) { m.box(0.24, 2.9, 0.24, NAVY, x, 1.05, 7.15, 0.05); m.lamp(0.6, 0.6, 0.6, '#fff2b8', x, 3.9, 7.15, 0.15); }
    for (const [x, c] of [[-9, o.seats[0]], [3, o.seats[1]]]) bench(m, x, 6.4, c);
    for (const x of [9, 13]) { m.box(1.2, 0.7, 0.8, o.pot, x, 1.05, 6.4, 0.1); for (const k of [-0.35, 0, 0.35]) m.box(0.4, 0.8, 0.4, '#4fbf7a', x + k, 1.65, 6.4, 0.14); }
    // a post in the middle of a name plate would run through the name, so each of its faces carries a plate of its own
    const plate = (x, y, z, both) => { m.box(4.32, 0.97, 0.16, C.white, x, y - 0.485, z, 0.045); for (const e of both ? [-1, 1] : [z < 6 ? -1 : 1]) hang(nameSign(name, o.line || C.teal, matte, 0.5), x, y, z + e * 0.092, e < 0 ? Math.PI : 0); };
    for (const x of [-6, 6]) for (const z of [5.78, 6.22]) plate(x, 3.4, z); plate(14.6, 3.1, 6.95, true); for (const k of [-1.7, 1.7]) m.box(0.12, 1.6, 0.12, NAVY, 14.6 + k, 1.05, 6.95, 0.03);
    for (const x of [-9, 9]) { m.box(0.16, 0.42, 2.06, '#23232f', x, 3.5, 3.8, 0.05); for (const k of [-0.8, 0.8]) { const top = o.hall ? 4.32 : 4.11 + k * 0.1; m.box(0.05, top - 3.88, 0.05, C.white, x, 3.88, 3.8 + k, 0.01); } for (const k of [-1, 1]) hang(leds[st].mesh(1.92), x + k * 0.1, 3.71, 3.8, k * Math.PI / 2); }
    for (const x of [-3, 19.4]) { for (const k of [-0.8, 0.8]) m.box(0.1, 2.9, 0.1, NAVY, x + k, 1.05, 6.96, 0.03); m.box(1.68, 2.18, 0.08, C.white, x, 1.76, 6.96, 0.03); const q = ads.board(1.5, 2, matte); hang(q, x, 2.85, 6.91, Math.PI); }
    if (PLAT[st].lift !== undefined) lift(m, hang, matte, st); (o.extra ?? (st === 6 ? cups : null))?.(m, hang); add(m);
  }
  // the other platform has the kettle, so this one has the cups
  const cups = (m) => { m.box(3, 0.3, 2.2, NAVY, -18, 1.05, 5.9, 0.08); const cup = (x, y, z, R, c, e) => { m.cyl(R * 1.45, R * 1.45, 0.1, C.white, x, y, z, 28); m.cyl(R * 0.72, R, R * 1.25, c, x, y + 0.1, z, 28); m.cyl(R * 1.04, R * 1.04, 0.1, C.white, x, y + 0.1 + R * 1.2, z, 28); m.add(new THREE.TorusGeometry(R * 0.36, R * 0.11, 8, 20), c, mat(x + e * R * 1.02, y + 0.12 + R * 0.72, z)); }; cup(-18.7, 1.35, 5.9, 0.62, RED, -1); cup(-18.7, 2.32, 5.9, 0.56, C.sun, -1); cup(-17.3, 1.35, 5.9, 0.56, C.teal, 1); };
  const plain = { floor: C.wood, seam: '#c98c50', tile: 1, leg: C.blue, rail: C.teal, pole: C.teal, roof: C.teal, seats: [RED, C.sun], pot: C.sun, deep: 0 };
  // the red platform at Upper Kettle, and the kettle
  station(1, T.STATION_B, STATIONS.b, { ...plain, line: C.tomato, leg: C.teal, deep: 0.2, rail: C.tomato, pole: C.tomato, roof: C.tomato, seats: [C.teal, C.pink], pot: C.lilac, extra: (m) => { m.box(3, 0.3, 2.2, NAVY, -18, 1.05, 5.9, 0.08); m.box(2.6, 2.1, 2.2, C.sun, -18, 1.35, 5.9, 0.55); m.box(1.3, 0.3, 1.3, C.white, -18, 3.4, 5.9, 0.1); m.box(0.35, 0.35, 0.35, C.tomato, -18, 3.65, 5.9, 0.1); m.box(1.1, 0.4, 0.4, C.sun, -16.4, 2.5, 5.9, 0.14, 0, 0, 0.7); m.box(0.2, 1.3, 0.3, NAVY, -19.7, 1.8, 5.9, 0.07); for (const y of [1.85, 2.95]) m.box(0.6, 0.2, 0.3, NAVY, -19.5, y, 5.9, 0.07); } });
  station(2, T.STATION_C, STATIONS.b, { ...plain, leg: C.sun, deep: 0.3, extra: (m, hang) => stairs(m, hang) });
  const pier = { ...plain, floor: '#e9d3ad', seam: '#c7a878', deep: 8, leg: C.white, rail: C.blue, pole: C.white, roof: C.blue, seats: [C.sun, RED], pot: C.pink };
  const RING = pattern(new THREE.TorusGeometry(0.4, 0.1, 10, 36), C.white, [[(x, y) => Math.cos(4 * Math.atan2(y, x)) - 0.5, RED]]), gull = (m) => { m.box(3.6, 0.3, 2.4, NAVY, -18, 1.05, 5.8, 0.08); for (const x of [-18.4, -17.6]) m.box(0.16, 0.8, 0.16, C.orange, x, 1.35, 5.8, 0.03); m.box(2.6, 1.3, 1.4, C.white, -18, 2.1, 5.8, 0.55); m.box(1.7, 0.3, 1.5, C.grey, -18.5, 2.75, 5.8, 0.12, 0, 0, 0.12); m.box(0.7, 0.24, 0.9, NAVY, -19.6, 2.75, 5.8, 0.08); paint(m, pattern(softBox(0.95, 1.5, 0.95, 0.4, 3), C.white, [[spots([-1, 1].map((e) => [0.2, 0.33, e * 0.46, 0.1])), NAVY]], 0.07), mat(-17, 3.55, 5.8)); paint(m, pattern(softBox(0.7, 0.24, 0.3, 0.08, 2), C.sun, bands((x) => x, [0.19], RED)), mat(-16.3, 3.72, 5.8));
    // life rings on the railing
    for (const x of [-24.5, -5, 6.5]) paint(m, RING, mat(x, 1.75, 7.0)); };
  station(3, T.GULL_OUT, STATIONS.c, { ...pier, extra: gull }); station(5, T.GULL_BACK, STATIONS.c, { ...pier, roof: RED, extra: gull });
  station(4, T.AIRPORT, STATIONS.d, { ...plain, floor: '#f3f1ea', seam: '#cfd3dc', tile: 2, deep: 0.3, leg: C.white, rail: C.teal, pole: C.white, roof: C.sun, seats: [C.teal, C.teal], pot: C.white, extra: (m, hang) => {
    for (const [x, z, w, h, d, c] of [[-19.2, 5.8, 1.2, 1.5, 0.7, RED], [-18, 6.1, 0.9, 1.1, 0.6, C.teal], [-17, 5.6, 1, 0.8, 0.7, C.sun], [-17, 5.6, 0.8, 0.5, 0.6, C.lilac]]) { const y = c === C.lilac ? 1.9 : 1.05; paint(m, pattern(softBox(w, h, d, 0.14, 2), c, stripes((q) => q, [-0.25, 0.25].map((k) => [k * w - 0.04, k * w + 0.04]), c, NAVY)), mat(x, y + h / 2, z)); m.box(0.34, 0.16, 0.1, NAVY, x, y + h, z, 0.03); }
    const s = sign(3.4, 0.8, (q, w, h) => { q.fillStyle = C.sun; q.fillRect(0, 0, w, h); text(q, 'Gates 1 to 3', w / 2, h / 2 + 0.02, 0.32, NAVY, { max: w * 0.9 }); }, matte, 180); m.box(3.52, 0.92, 0.1, NAVY, 24.3, 2.64, 6.96, 0.03); hang(s, 24.3, 3.1, 6.9, Math.PI); for (const k of [-1.4, 1.4]) m.box(0.12, 1.6, 0.12, NAVY, 24.3 + k, 1.05, 6.96, 0.03); } });

  south({ g, add, mv, r, station, plain, roads, movers, buildOn });
  yellow({ g, add, mv, r, station, plain, roads, movers }); grand({ g, add, mv, movers });

  // ── the stairs between the red platform and the teal one ── built in the teal platform's frame, going down
  function stairs(m, hang) {
    const q = PLAT[2].stairs, x = (q.x0 + q.x1) / 2, n = 16, run = 6.4 / n, up = 3.8 / n, w = 3.4;
    for (let k = 0; k < n; k++) { const z = 7.3 + (k + 0.5) * run, y = 1.05 - k * up; m.box(w, 0.5, run + 0.02, k % 2 ? PALE : '#aee6df', x, y - up - 0.38, z, 0.02); m.box(w, 0.03, 0.09, C.sun, x, y - up + 0.105, z + run / 2 - 0.05, 0.005); }
    for (const e of [-1, 1]) { const X = x + e * (w / 2 + 0.12); bar2(m, X, 1.15, 7.2, X, -2.65, 13.75, 0.62, C.teal, 0.2); bar2(m, X, 2.15, 7.2, X, -1.65, 13.75, 0.14, C.sun, 0.14); for (let k = 0; k <= 6; k++) { const u = k / 6; m.box(0.1, 1, 0.1, C.white, X, 1.15 - 3.8 * u, 7.2 + 6.5 * u, 0.02); } }
    // a small gate at each end says which line you are walking to
    for (const [z, y, c, big, small, turn] of [[7.25, 1.05, C.tomato, 'Red line', 'Down to Marmalade Square', Math.PI], [13.7, -2.75, C.teal, 'Teal line', 'Up to Gull Landing and the airport', 0]]) { for (const e of [-1, 1]) m.box(0.24, 3.3, 0.24, C.white, x + e * 1.88, y, z, 0.06); m.box(4.2, 1.02, 0.26, c, x, y + 2.75, z, 0.09);
      const s = sign(3.9, 0.9, (g2, W2, H) => { g2.fillStyle = c; g2.fillRect(0, 0, W2, H); text(g2, big, W2 / 2, 0.33, 0.44, C.white); text(g2, small, W2 / 2, 0.71, 0.215, C.white, { weight: 600, max: W2 * 0.96 }); }, matte, 200); hang(s, x, y + 3.26, z + (turn ? -0.137 : 0.137), turn); }
  }
  function bar2(m, x0, y0, z0, x1, y1, z1, h, c, w) { const a = v3(x0, y0, z0), b = v3(x1, y1, z1), l = a.distanceTo(b); m.add(boxGeo(w, h, l, 0.05), c, mat((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, Math.atan2(y0 - y1, z1 - z0))); }

  // ── Goose Island ──
  const is = new Model(), CX = 65, CZ = -800, edge = (o) => Array.from({ length: 96 }, (_, k) => { const a = k / 96 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), p = 0.55, w = 1 + 0.018 * Math.sin(a * 5 + 1) + 0.012 * Math.sin(a * 9); return [CX + Math.sign(c) * Math.abs(c) ** p * (178 * w + o), CZ + Math.sign(s) * Math.abs(s) ** p * (150 * w + o)]; });
  const land = (o, y, c) => { const p = edge(o); is.add(new THREE.ShapeGeometry(new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)))), c, new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y, 0)); const col = new THREE.Color(c).multiplyScalar(0.85);
    p.forEach((a, k) => { const b = p[(k + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], i = is.p.length / 3; for (const [q, h] of [[a, y], [b, y], [b, y - 1.4], [a, y - 1.4]]) { is.p.push(q[0], h, q[1]); is.n.push(n[0], 0, n[1]); is.c.push(col.r, col.g, col.b); is.a.push(0, 0); } is.i.push(i, i + 1, i + 2, i, i + 2, i + 3, i, i + 2, i + 1, i, i + 3, i + 2); }); };
  land(0, 0, C.grass); land(5, -0.7, C.sand);
  // the runway, and the apron where the planes wait
  is.box(300, 0.12, 20, C.road, 65, -0.02, -912, 0.02); for (let x = -70; x < 205; x += 12) is.box(6, 0.04, 0.6, C.white, x, 0.1, -912, 0.005); for (const x of [-82, 212]) for (let k = -3; k <= 3; k++) is.box(7, 0.04, 1.2, C.white, x, 0.1, -912 + k * 2.5, 0.005); for (let x = -80; x <= 210; x += 14.5) for (const k of [-10.8, 10.8]) is.lamp(0.4, 0.4, 0.4, C.sun, x, 0.05, -912 + k, 0.1);
  is.box(136, 0.1, 34, '#aeb3c6', 86, 0, -874, 0.02); is.box(12, 0.08, 14, '#aeb3c6', 140, 0, -896, 0.02); is.box(12, 0.08, 14, '#aeb3c6', 30, 0, -896, 0.02); for (const x of [40, 72, 104]) { is.box(0.4, 0.03, 20, C.sun, x, 0.1, -872, 0.004); is.box(8, 0.03, 0.4, C.sun, x, 0.1, -862, 0.004); }
  // the goose. It is the island's, so it gets the best spot.
  const G = mat(66, 0, -790, -0.9 + Math.PI); is.in(G); is.box(15, 1.6, 11, C.lilac, 0, 0, 0, 0.4); for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283; is.box(0.9, 0.9, 0.9, [C.pink, C.sun, RED, C.white][k % 4], Math.cos(a) * 9.4, 0, Math.sin(a) * 7.4, 0.3); }
  for (const k of [-1.3, 1.3]) { is.box(0.7, 2.8, 0.7, C.orange, 0, 1.6, k, 0.15); is.box(2, 0.4, 1.6, C.orange, 0.5, 1.6, k, 0.12); } is.box(10, 5.6, 6.4, C.white, -0.6, 3.9, 0, 2.3); is.box(3.4, 1.8, 3.6, C.white, -5.6, 6.8, 0, 0.8, 0, 0, -0.4); for (const k of [-1, 1]) is.box(6, 3, 0.9, '#dfe4ee', -1.2, 5.2, k * 3.1, 0.4, 0, 0, -0.12);
  is.box(2.1, 7.6, 2.1, C.white, 4, 7, 0, 0.95); paint(is, pattern(softBox(3.4, 2.6, 2.7, 1, 3), C.white, [[spots([-1, 1].map((e) => [0.7, 0.45, e * 1.35, 0.33])), NAVY]], 0.2), mat(4.5, 14.9, 0)); is.box(2.4, 1, 1.5, C.orange, 7, 14, 0, 0.4); is.box(2.5, 0.8, 2.5, RED, 4, 8.6, 0, 0.3); is.box(0.9, 2.2, 0.3, RED, 5.1, 6.9, 0.7, 0.1, 0, 0, 0.2);
  is.in(null);
  const HEAD = pattern(softBox(0.36, 0.28, 0.28, 0.1), C.white, [[spots([-1, 1].map((e) => [0.07, 0.05, e * 0.13, 0.045])), NAVY]], 0.08), goose = (m) => { paint(m, HEAD, mat(0.48, 1.5, 0)); m.box(0.95, 0.6, 0.6, C.white, 0, 0.35, 0, 0.24).box(0.24, 0.75, 0.24, C.white, 0.42, 0.7, 0, 0.1).box(0.26, 0.11, 0.16, C.orange, 0.74, 1.4, 0, 0.04); for (const k of [-0.14, 0.14]) m.box(0.07, 0.36, 0.07, C.orange, 0, 0, k, 0.01); };
  for (let k = 0; k < 26; k++) { is.in(mat(r.range(20, 120), 0, -790 + r.range(-26, 26), r() * 6)); goose(is); is.in(null); }
  island({ g, add, mv, r, is, goose, movers, buildOn, CX, CZ });
  is.coarse = 0; add(is, true, 80);

  // ── planes ──
  // a window lies on the round side of the plane like a sticker
  const sticker = (e) => { const P = [0, 0.36], l = []; for (let k = 0; k < 16; k++) { const a = (k + 0.5) / 16 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); P.push(0.26 * Math.sign(c) * Math.abs(c) ** 0.5, 0.36 + 0.28 * Math.sign(s) * Math.abs(s) ** 0.5); } const p = [], n = []; for (let k = 0; k < P.length; k += 2) { const y = P[k + 1] - 0.2, z = Math.sqrt(1.18 ** 2 - Math.max(0, y) ** 2); p.push(P[k], P[k + 1], e * (0.2 + z)); n.push(0, Math.max(0, y) / 1.18, e * z / 1.18); } for (let k = 0; k < 16; k++) { const a = k + 1, b = (k + 1) % 16 + 1; l.push(0, ...(e > 0 ? [a, b] : [b, a])); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); G.setIndex(l); return G; }, PANE = { [-1]: sticker(-1), 1: sticker(1) };
  const plane = (a, b) => { const m = new Model(); paint(m, over(pattern(softBox(13, 2.7, 2.7, 1.15, 3), C.white, stripes((x, y) => y, [[-0.55, -0.1]], C.white, a)), [[label(6.9, 0.62, 3.6, 0.62, 0.22, both), '#4c6fb8']], 0.4), mat(0, 2.65, 0)); for (const e of [-1, 1]) for (let i = 0; i < 7; i++) m.add(PANE[e], NAVY, mat(3 - i * 1.15, 2.65, 0)); m.box(3.2, 0.36, 16, a, 0.4, 1.75, 0, 0.16); m.box(2, 3.2, 0.4, a, -5.6, 3.4, 0, 0.16, 0, 0, 0.28); m.box(1.6, 0.26, 6, a, -5.6, 3.1, 0, 0.1); for (const k of [-1, 1]) { m.box(2.4, 1.15, 1.15, b, 1.2, 0.75, k * 4.2, 0.5); m.box(0.25, 1, 0.25, C.grey, -1, 0.4, k * 1.1, 0.03); m.box(0.85, 0.85, 0.4, C.dark, -1, 0, k * 1.1, 0.2); } m.box(0.25, 1, 0.25, C.grey, 4.4, 0.4, 0, 0.03); m.box(0.8, 0.8, 0.4, C.dark, 4.4, 0, 0, 0.2); return m; };
  [[40, C.teal, C.sun], [72, C.pink, C.teal], [104, C.lilac, RED]].forEach(([x, a, b]) => { const q = add(plane(a, b)); q.position.set(x, 0.1, -872); q.rotation.y = -Math.PI / 2; });
  // one plane keeps landing from the east, turning round and leaving again
  const fly = new THREE.Vector3(), ez = (u) => u * u * (3 - 2 * u);
  mv(plane(RED, C.sun), true, (q, t) => { const p = (t + 34) % 74; let x, y = 0.1, yaw = Math.PI, tilt = 0; if (p < 20) { const u = p / 20; x = 950 - 800 * u; y = 0.1 + 95 * (1 - u) ** 1.7; tilt = 0.05; } else if (p < 30) { const w = p - 20; x = 150 - 40 * w + 2 * w * w; } else if (p < 36) { x = -50; yaw = Math.PI * (1 - ez((p - 30) / 6)); } else if (p < 40) { x = -50; yaw = 0; } else if (p < 52) { const w = p - 40; x = -50 + 1.39 * w * w; yaw = 0; } else { const w = p - 52; x = 150 + 33.3 * w + 0.5 * w * w; y = 0.1 + 0.5 * w * w * Math.min(1, w / 4); yaw = 0; tilt = 0.2 * Math.min(1, w / 3); } q.position.copy(fly.set(x, y, -912)); q.rotation.set(0, yaw, tilt); q.visible = x < 900; });
  // and one goes round and round over the town
  mv(plane(C.orange, C.teal), false, (q, t) => { const a = t * 0.045; q.position.set(20 + Math.cos(a) * 330, 92 + Math.sin(t * 0.2) * 3, -330 + Math.sin(a) * 330); q.rotation.set(0.22, -a - Math.PI / 2, 0, 'YXZ'); });
  // the bird people. They could take the train, but the wind is good out here.
  const flock = (['goose', 'bird', 'toucan', 'owl']).map((id) => CAST.find((c) => c.id === id)), here = v3(), next = v3(); let count = 0, eyeAt = v3();
  const flyer = (path, phase) => { const p = new Person({ ...stranger(flock[count % 4], r), prop: null }, { seed: count * 5.3 }), q = p.mesh, mine = count++; q.rotation.order = 'YXZ'; g.add(q); let last = 0;
    q.onBeforeRender = (_r, _s, cam) => { eyeAt.setFromMatrixPosition(cam.matrixWorld); };
    movers.push([q, (m, t) => { path(t, here); path(t + 0.4, next); const dx = next.x - here.x, dz = next.z - here.z; path(t + 1.6, next); const bank = Math.max(-0.6, Math.min(0.6, ((next.z - here.z) * dx - (next.x - here.x) * dz) / (Math.hypot(dx, dz) * 9)));
      m.position.copy(here); m.rotation.set(bank, -Math.atan2(dz, dx), 0); const d = here.distanceTo(eyeAt); m.geometry = d < 9 ? p.near : p.far;
      // a few beats of the arms, then a long glide
      p.pose('fly', t, Math.min(0.05, Math.max(0, t - last)), last ? 0 : 1, { flap: T.smooth(0.1, 0.6, Math.sin(t * 0.8 + phase * 3)) }); last = t; }]); };
  // two flocks fly laps beside the bridge, level with the train windows
  const LANE = 17, N0 = -276, N1 = -668, SIDE = N0 - N1, LAP = 2 * SIDE + 2 * Math.PI * LANE;
  const lap = (u, w, out) => { u = ((u % LAP) + LAP) % LAP; const R = LANE + w; if (u < SIDE) return out.set(X0 + R, 0, N0 - u); u -= SIDE; if (u < Math.PI * LANE) { const a = u / LANE; return out.set(X0 + Math.cos(a) * R, 0, N1 - Math.sin(a) * R); } u -= Math.PI * LANE; if (u < SIDE) return out.set(X0 - R, 0, N1 + u); const a = (u - SIDE) / LANE; return out.set(X0 - Math.cos(a) * R, 0, N0 + Math.sin(a) * R); };
  for (const f of [0, 1]) for (const [back, w] of [[0, 0], [3.4, 2.2], [3.6, -2.2], [7, 4.4]]) { const o = count; flyer((t, out) => { lap(t * 7 + 70 + f * LAP / 2 - back, w, out); out.y = 20 + f + Math.sin(t * 0.6 + o) * 0.5; }, o); }
  // the others circle beside the pier
  for (let k = 0; k < 6; k++) { const side = k % 2 ? 1 : -1, R = r.range(9, 15), cx = X0 + side * (R + r.range(13, 18)), cz = r.range(-285, -240), h = r.range(13, 18), o = r() * 6.28; flyer((t, out) => { const a = o + t * 5.5 / R * side; out.set(cx + Math.cos(a) * R, h + Math.sin(t * 0.5 + o) * 0.8, cz + Math.sin(a) * R); }, k); }
}
