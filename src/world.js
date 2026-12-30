// The town, the river, the viaduct and Upper Kettle.
import * as THREE from 'three';
import { crease, C, TOYS, Model, sign, text, rng, mat, panelGeo } from './kit.js';
import { outdoor } from './materials.js';
import * as T from './path.js';
import { NAME, STATIONS } from './name.js';
import { teal } from './teal.js';
import { PARKS } from './yellow.js';
import { pave, hood, house, LOT, neighbourhoods, townsfolk } from './town.js';
const { frame, point, at, height, mod } = T;
const COAST = -215;
export function world(scene, ads, leds) {
  const led = leds[1];
  const g = new THREE.Group(); scene.add(g);
  const M = outdoor(), r = rng(7), add = (m, cast = true, split = 0) => { const q = split ? m.tiles(M, split, cast) : m.mesh(M, cast); g.add(q); return q; };
  // land in two halves, with a slot cut where the track comes up
  const wob = (z, k) => 5 * Math.sin(z / 38 + k) + 2 * Math.sin(z / 17 + k * 2), fl = (z) => Math.max(0, (z < -150 ? (-150 - z) * 0.35 : 0));
  const slot = (s0, s1) => { const p = []; for (let i = 0; i <= 30; i++) p.push(point(s0 + (s1 - s0) * i / 30, 2.96, 0)); for (let i = 30; i >= 0; i--) p.push(point(s0 + (s1 - s0) * i / 30, -2.96, 0)); return p; };
  const cuts = [slot(T.PORTAL_IN, T.SURFACE_DOWN), slot(T.PORTAL_OUT, T.SURFACE_UP)], wide = (a, b) => { const p = []; for (const e of [6.46, -6.46]) for (let i = 0; i <= 30; i++) p.push(point(e > 0 ? a + (b - a) * i / 30 : b + (a - b) * i / 30, e, 0)); return p; }, cuts2 = [wide(T.DOWN2, T.IN2), wide(T.OUT2, T.UP2)];
  const land = (o, y, color, side) => {
    const e = [], x0 = side < 0 ? T.RIVER[0] : T.RIVER[1];
    for (let z = 1497; z >= COAST; z -= 8) e.push([x0 + wob(z, side) * 0.6 - side * (-fl(z)) * 1 - side * o, z]);
    for (let x = e[e.length - 1][0]; Math.abs(x) < 1500; x += side * 12) e.push([x, COAST - o + 7 * Math.sin(x / 45)]);
    const out = side * 1500, shore = e.map((p) => new THREE.Vector2(p[0], -p[1])); const sh = new THREE.Shape([...shore, new THREE.Vector2(out, -COAST), new THREE.Vector2(out, -1497)]);
    sh.holes.push(new THREE.Path((side < 0 ? cuts[0] : cuts[1]).map((p) => new THREE.Vector2(p.x, -p.z))));
    if (side < 0) for (const c of cuts2) sh.holes.push(new THREE.Path(c.map((p) => new THREE.Vector2(p.x, -p.z))));
    const m = new Model(); m.add(new THREE.ShapeGeometry(sh), color, new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y, 0));
    for (let i = 0; i < e.length - 1; i++) { const [a, b] = [e[i], e[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), k = m.p.length / 3, n = side < 0 ? [-dz / l, dx / l] : [dz / l, -dx / l];
      const c = new THREE.Color(color).multiplyScalar(0.85); for (const [p, q] of [[a, y], [b, y], [b, y - 1.4], [a, y - 1.4]]) { m.p.push(p[0], q, p[1]); m.n.push(n[0], 0, n[1]); m.c.push(c.r, c.g, c.b); m.a.push(0, 0); } m.i.push(k, k + 1, k + 2, k, k + 2, k + 3, k, k + 2, k + 1, k, k + 3, k + 2); }
    add(m, false);
  };
  for (const s of [-1, 1]) { land(0, 0, C.grass, s); land(4, -0.7, C.sand, s); }
  const sea = new Model(); sea.add(new THREE.ShapeGeometry(new THREE.Shape([[-1800, 1800], [1800, 1800], [1800, 185], [135, 185], [135, -900], [10, -900], [10, 185], [-1800, 185]].map((p) => new THREE.Vector2(...p)))), C.water, new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, -1.6, 0));
  for (let k = 0; k < 260; k++) { const inR = k < 60, x = inR ? r.range(54, 86) : r.range(-420, 420), z = inR ? r.range(-200, 300) : r.range(-520, -240); sea.box(r.range(1.5, 4), 0.06, 0.28, '#a8e4f7', x, -1.6, z, 0.02); } add(sea, false);

  const inRiver = (x, z, p = 0) => x > T.RIVER[0] - 8 - p - fl(z) && x < T.RIVER[1] + 8 + p + fl(z);
  // roads
  const roads = [], rd = new Model(), road = (x0, z0, x1, z1, lo, hi) => { const q = [Math.min(x0, x1) - 4, Math.min(z0, z1) - 4, Math.max(x0, x1) + 4, Math.max(z0, z1) + 4]; q.town = lo === undefined ? null : [lo, hi]; roads.push(q);   // houses only stand between lo and hi
    const h = x0 === x1, len = h ? z1 - z0 : x1 - x0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    rd.box(h ? 9.4 : len, 0.1, h ? len : 9.4, '#f3e6cf', cx, -0.02, cz, 0.03); rd.box(h ? 6.6 : len + 0.1, 0.06, h ? len + 0.1 : 6.6, C.road, cx, 0.06 + (h ? 0.035 : 0), cz, 0.02);
    for (let d = 3; d < len - 2; d += 5) rd.box(h ? 0.22 : 2, 0.03, h ? 2 : 0.22, C.line, h ? x0 : x0 + d, 0.17, h ? z0 + d : z0, 0.01); };
  // the long ones run off past the fog, and the rest join a coast road or the ring road, so nothing stops in a field
  const FAR = 1150, SOUTH = 1400, N0 = -200.6, RING = 300; road(-FAR, 0, 40, 0, -384, 44); road(100, 0, FAR, 0, 96, 384); for (const z of [-140, 140]) { road(-FAR, z, 34, z, -364, 38); road(106, z, FAR, z, 102, 364); } for (const x of [-130, -20]) road(x, N0, x, RING + 4.6, -204, 204); road(130, N0, 130, SOUTH, -204, 204); road(-300, N0, -300, RING + 4.6, -204, 204); road(310, N0, 310, SOUTH, -204, 204);
  road(-304.6, -196, -15.4, -196); road(125.4, -196, 314.6, -196); road(-304.6, RING, -15.4, RING);
  pave(rd, roads);
  // the road bridges over the river
  for (const [z, w, c, c2] of [[0, 62, C.lilac, '#9a7bd6'], [-140, 75, C.sun, '#e0a020'], [140, 75, C.pink, '#e0708a']]) { rd.box(w, 0.6, 8, c, 70, -0.45, z, 0.1); rd.box(w, 0.06, 6.6, C.road, 70, 0.13, z, 0.02); for (let x = 70 - w / 2 + 3; x < 70 + w / 2 - 2; x += 5) rd.box(2, 0.03, 0.22, C.line, x, 0.19, z, 0.01); for (const e of [-1, 1]) rd.box(w, 0.7, 0.4, C.white, 70, 0.1, z + e * 3.9, 0.1); for (const x of [55, 70, 85]) rd.box(2, 3, 7, c2, x, -3, z, 0.3); }
  add(rd, false);
  // viaduct, slots and rails
  const v = new Model(), up = T.SURFACE_UP, dn = T.SURFACE_DOWN;
  const wall = (s0, s1) => { v.sweep(s0, s1, 2, (s) => { const t = 0.8 - height(s); return [[2.96, -0.35], [2.96, t]]; }, C.sun); v.sweep(s0, s1, 2, (s) => { const t = 0.8 - height(s); return [[-2.96, t], [-2.96, -0.35]]; }, C.sun);
    v.sweep(s0, s1, 2, (s) => { const t = 0.8 - height(s); return [[2.96, t], [3.36, t], [3.36, t - 0.9]].slice(0, 3); }, C.white); v.sweep(s0, s1, 2, (s) => { const t = 0.8 - height(s); return [[-3.36, t - 0.9], [-3.36, t], [-2.96, t]]; }, C.white); };
  wall(T.PORTAL_OUT, up); wall(dn, T.PORTAL_IN);
  // ribs along the cutting, so it reads as a wall going by
  for (const [a, b] of [[T.PORTAL_OUT + 2, up], [dn, T.PORTAL_IN - 2]]) for (let s = a; s < b; s += 3.2) { const h = 1.05 - height(s); if (h < 0.5) continue; v.in(frame(s)); for (const e of [-1, 1]) v.box(0.55, h, 0.14, C.orange, 0, -0.35, e * 2.93, 0.03); v.in(null); }
  v.sweep(T.PORTAL_OUT, T.PORTAL_IN, 2, [[-2.96, -0.35], [2.96, -0.35]], '#b9a58f');
  v.sweep(up, dn, 2, [[2.86, -1.1], [-2.86, -1.1]], '#5d8fe0');
  v.sweep(up, dn, 2, [[2.66, -0.35], [2.66, 0.45], [3.11, 0.45], [3.11, -0.5], [2.86, -1.1]], ['#6fa4f0', C.white, C.blue, '#5d8fe0']); v.sweep(up, dn, 2, [[-2.86, -1.1], [-3.11, -0.5], [-3.11, 0.45], [-2.66, 0.45], [-2.66, -0.35]], ['#5d8fe0', C.blue, C.white, '#6fa4f0']);
  for (const e of [-0.75, 0.75]) v.sweep(T.PORTAL_OUT, T.PORTAL_IN, 2, [[e - 0.06, -0.14], [e - 0.06, 0], [e + 0.06, 0], [e + 0.06, -0.14]], C.grey);
  for (let s = Math.ceil(T.PORTAL_OUT / 1.4) * 1.4; s < T.PORTAL_IN; s += 1.4) { v.in(frame(s)); v.add(new THREE.BoxGeometry(0.34, 0.14, 2.3), C.brown, mat(0, -0.26, 0)); v.in(null); }
  for (const [a, b] of [[up, up + 60], [dn - 60, dn]]) { const lo = (s) => Math.min(-0.6, -height(s) - 0.1); v.sweep(a, b, 2, (s) => height(s) < 2.6 ? [[2.86, -0.5], [2.86, lo(s)]] : [[2.86, -0.5], [2.86, -0.51]], C.blue); v.sweep(a, b, 2, (s) => height(s) < 2.6 ? [[-2.86, lo(s)], [-2.86, -0.5]] : [[-2.86, -0.51], [-2.86, -0.5]], C.blue); }
  for (let s = up; s < dn; s += 13) { const y = height(s), p = at(s); if (y < 2.4) continue; if (roads.some((q) => p.x > q[0] - 1.5 && p.x < q[2] + 1.5 && p.z > q[1] - 1.5 && p.z < q[3] + 1.5)) continue; v.in(frame(s)); const w = p.x > 44 && p.x < 96 && Math.abs(p.z + 70) < 5; v.box(1.7, y + (w ? 3 : 0.2) - 1, 2.6, w ? C.tomato : C.blue, 0, -y - (w ? 3 : 0.2), 0, 0.25); v.box(2.6, 0.6, 5.1, C.white, 0, -1.6, 0, 0.2); v.in(null); }
  // portals
  for (const [s, e] of [[T.PORTAL_OUT, 1], [T.PORTAL_IN, -1]]) { v.in(frame(s)); v.add(panelGeo(-4.4, -0.35, 4.4, 7.7, 0.5, [[-2.5, -0.34, 2.5, 5.0, 0.9]], 0.5), C.tomato, mat(e > 0 ? -0.25 : -0.25, 0, 0, Math.PI / 2)); v.box(1, 0.5, 9.4, C.white, 0, 7.5, 0, 0.15); v.in(null);
    const q = sign(4, 1.1, (c, w, h) => text(c, NAME, w / 2, h / 2 + 0.03, 1, C.white, { font: 'Bungee', weight: 400 }), (map) => new THREE.MeshLambertMaterial({ map, transparent: true }), 120); q.applyMatrix4(mat(e > 0 ? 0.28 : -0.28, 6.3, 0, e * Math.PI / 2)); q.applyMatrix4(frame(s)); g.add(q); }
  // salt and pepper towers hold up the bridge
  for (const x of [39, 101]) for (const e of [-1, 1]) { v.in(frame(T.L + T.ARC + (T.L / 2 - x))); const salt = (x > 70) === (e > 0), c = salt ? C.white : C.dark, z = e * 7.6; v.box(4, 14, 4, C.grey, 0, -11, z, 0.4); if (e > 0) v.box(1.6, 1, 12, C.grey, 0, -2.7, 0, 0.2); v.box(3.4, 5.4, 3.4, c, 0, 3, z, 0.7); v.box(3.8, 0.7, 3.8, C.sun, 0, 2.8, z, 0.2); v.box(3.5, 1.8, 3.5, C.grey, 0, 8, z, 0.8); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) v.box(0.35, 0.1, 0.35, C.dark, i * 0.7, 9.78, z + j * 0.7, 0.04); v.in(null);
    const q = sign(1.6, 1.8, (k, w, h) => text(k, salt ? 'S' : 'P', w / 2, h / 2, 1.7, salt ? C.navy : C.white, { font: 'Bungee', weight: 400 }), (map) => new THREE.MeshLambertMaterial({ map, transparent: true }), 80); q.applyMatrix4(mat(0, 5.6, z - e * 1.72, e > 0 ? Math.PI : 0)); q.applyMatrix4(frame(T.L + T.ARC + (T.L / 2 - x))); g.add(q); }
  add(v, true, 80);

  // buildings
  const town = new Model(); town.coarse = 0.07; const taken = [], plots = [], clear = (x, z, a, b) => !plots.some((q) => Math.abs(q[0] - x) < q[2] + a && Math.abs(q[1] - z) < q[3] + b);
  const later = []; let B = town; const buildOn = (m, ...a) => { B = m; building(...a); B = town; };
  function building(x, z, ry, w, d, h, style) {
    if (style) { B.in(mat(x, 0, z, ry)); house(B, style, w, d, h, r); B.in(null); taken.push([x, z, Math.hypot(w, d) / 2]); const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)); plots.push([x, z, (c * w + s * d) / 2, (s * w + c * d) / 2]); return; }
    const wall = r.pick([...TOYS, '#ffb7a0', '#9fd4ff', '#ffe08a', '#d8c6ff']), trim = wall === C.white ? C.teal : C.white, pane = r.pick(['#4c6fb8', '#355a9c', '#6fc3e8']); B.in(mat(x, 0, z, ry));
    B.box(w, h, d, wall, 0, 0, 0, 0.32); const kind = r(), roofc = r.pick([C.tomato, C.navy, C.teal, C.orange, C.lilac, C.brown].filter((c) => c !== wall));
    if (kind < 0.45 || h > 11) { B.box(w + 0.5, 0.55, d + 0.5, trim, 0, h - 0.2, 0, 0.16); const n = r(); 
      if (n < 0.3) { for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) B.box(0.16, 1.2, 0.16, C.brown, a * 1.6, h + 0.3, b * 1.6, 0.02); B.cyl(1.1, 1.1, 1.7, C.wood, 0, h + 1.4, 0, 20); B.cyl(1.3, 0.1, 0.8, roofc, 0, h + 3.1, 0, 20); }
      else if (n < 0.6) { for (const e of [-1, 1]) B.box(0.14, 1.8, 0.14, C.white, e * w * 0.35, h + 0.3, 0, 0.03); B.box(w * 0.7, 0.05, 0.05, C.white, 0, h + 1.95, 0, 0.01); for (let i = 0; i < 5; i++) B.box(w * 0.09, r.range(0.5, 1), 0.07, r.pick(TOYS), -w * 0.28 + i * w * 0.14, h + 1.05, 0, 0.02); }
      else if (n < 0.85) { B.box(w * 0.7, 0.4, d * 0.5, C.brown, 0, h + 0.3, 0, 0.1); for (let i = 0; i < 4; i++) B.box(0.8, r.range(0.5, 1.4), 0.8, r.pick(['#4fbf7a', C.teal, '#9be07a']), (i - 1.5) * w * 0.16, h + 0.6, 0, 0.25); }
      else { B.box(1.8, 1.6, 1.8, roofc, -w * 0.2, h + 0.3, 0, 0.12); B.box(0.08, 3, 0.08, C.navy, w * 0.25, h + 0.3, 0, 0.02); B.box(1.4, 0.08, 0.08, C.navy, w * 0.25, h + 2.8, 0, 0.02); }
    } else { const t = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.5, 0), new THREE.Vector2(w / 2 + 0.5, 0), new THREE.Vector2(w / 2 - w * (kind < 0.7 ? 0.5 : 0.28) , w * 0.36), new THREE.Vector2(-w / 2 + w * (kind < 0.7 ? 0.5 : 0.28), w * 0.36)]); B.add(crease(new THREE.ExtrudeGeometry(t, { depth: d + 0.3, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelOffset: -0.1, bevelSegments: 2 })), roofc, mat(0, h + 0.05, -d / 2 - 0.15)); B.box(0.9, 2.2, 0.9, trim, w * 0.26, h + 0.3, -d * 0.2, 0.1); }
    const fl2 = Math.max(1, Math.floor((h - 3.1) / 2.5)); 
    for (const [W, D, a] of [[w, d, 0], [w, d, Math.PI], [d, w, Math.PI / 2], [d, w, -Math.PI / 2]]) { const n = Math.max(1, Math.floor(W / 2.6)), A = B.base.clone(); B.base = A.clone().multiply(mat(0, 0, 0, a)); for (let f = 0; f < fl2; f++) for (let i = 0; i < n; i++) { const wx = (i - (n - 1) / 2) * (W / n), y = 3.5 + f * 2.5; B.box(1.25, 1.5, 0.12, trim, wx, y, D / 2 + 0.02, 0.04); { const lit = r() < 0.18; B.box(0.95, 1.2, 0.1, lit ? C.sun : pane, wx, y + 0.15, D / 2 + 0.07, 0.03); B.box(0.07, 1.2, 0.05, trim, wx, y + 0.15, D / 2 + 0.12, 0.01); B.box(0.95, 0.07, 0.05, trim, wx, y + 0.86, D / 2 + 0.12, 0.01); if (!lit) B.box(0.11, 0.5, 0.02, '#cfeefb', wx - 0.25, y + 0.2, D / 2 + 0.125, 0.004, 0, 0, -0.6); B.box(1.45, 0.12, 0.3, trim, wx, y - 0.06, D / 2 + 0.14, 0.03); } if (r() < 0.16) { B.box(1.35, 0.32, 0.45, C.brown, wx, y - 0.25, D / 2 + 0.24, 0.06); for (const o of [-0.4, 0, 0.4]) B.box(0.32, 0.32, 0.32, r.pick([C.pink, C.sun, C.tomato, '#4fbf7a']), wx + o, y + 0.02, D / 2 + 0.24, 0.1); } } B.base = A; }
    const shop = r() < 0.6; B.box(1.2, 2.1, 0.14, roofc, shop ? -w * 0.28 : 0, 0.1, d / 2 + 0.03, 0.05); if (shop) { B.box(w * 0.5, 1.5, 0.12, '#bfeaf7', w * 0.14, 0.6, d / 2 + 0.03, 0.05); const n = 6; for (let i = 0; i < n; i++) B.box(w * 0.9 / n, 0.14, 1.3, i % 2 ? C.white : roofc, (i - 2.5) * w * 0.9 / n, 2.55, d / 2 + 0.55, 0.03, 0, 0.35); }
    B.in(null); taken.push([x, z, Math.hypot(w, d) / 2]); { const q = Math.abs(Math.sin(ry)) > 0.5; plots.push([x, z, (q ? d : w) / 2 + 0.5, (q ? w : d) / 2 + 0.5]); }
  }
  const under = (x, z, p) => x > -114 - p && x < -46 + p && z > -108 - p && z < -76 + p || x > -346 - p && x < -261 + p && z > -46 - p && z < 48 + p || PARKS.some((q) => x > q[0] - p && x < q[2] + p && z > q[1] - p && z < q[3] + p);   // the ground below the two Upper Kettle platforms
  const free = (x, z, rad, gap = 7) => !under(x, z, rad * 0.7) && T.distToTrack(x, z) > rad + gap && !inRiver(x, z, rad) && z - rad > COAST + 14 && !roads.some((q) => x + rad * 0.72 > q[0] && x - rad * 0.72 < q[2] && z + rad * 0.72 > q[1] && z - rad * 0.72 < q[3]) && !taken.some((q) => Math.hypot(q[0] - x, q[1] - z) < (q[2] + rad) * 0.78);
  neighbourhoods({ g, add, mv: (...a) => later.push(a), put: building, free, clear, taken, plots, roads });
  // a row right beside the viaduct, so the train passes rooftops and washing lines
  for (let x = -182; x < 40; x += 10.5) for (const e of [-1, 1]) { const z = -70 + (e > 0 ? 10.5 : (Math.abs(x + 70) < 32 ? -15.5 : -10.5)); if (r() < 0.12) continue; const w = r.range(7, 9), d = 7; if (free(x, z, 5.2, 0.4) && clear(x, z, w / 2, d / 2)) building(x, z, e > 0 ? 0 : Math.PI, Math.min(w, 8), d, r.range(4.8, 8.6), r() < 0.5 && 'kettle'); }
  for (const q of roads.slice()) { const h = q[2] - q[0] < 9; if (!q.town) continue; const [a, b] = q.town, c = h ? (q[0] + q[2]) / 2 : (q[1] + q[3]) / 2; for (const e of [-1, 1]) for (let t = a + 8; t < b - 6;) { const K = hood(h ? c + e : t, h ? t : c + e * 6), Q = LOT[K], w = Q ? r.range(Q[0], Q[1]) : r.range(7, 12), d = Q ? r.range(Q[2], Q[3]) : r.range(7, 10), off = c + e * ((!h && !c ? 16 : K === 'lanes' || K === 'farm' ? 7.8 : 5.4) + d / 2), x = h ? off : t, z = h ? t : off; if (r() < 0.88 && free(x, z, Math.hypot(w, d) / 2) && clear(x, z, (h ? d : w) / 2, (h ? w : d) / 2)) building(x, z, h ? (e > 0 ? -Math.PI / 2 : Math.PI / 2) : (e > 0 ? Math.PI : 0), w, d, Q ? r.range(Q[4], Q[5]) : r.range(5, 9) + (r() < 0.22 ? r.range(4, 10) : 0), Q && K); t += w + (Q ? r.range(Q[6], Q[7]) : r.range(0.6, 4)); } }
  add(town, true, 80);
  // greenery
  const gr = new Model(); gr.coarse = 0.12; const tree = (x, z, s) => { const k = r(), c = r.pick(['#3fae6c', '#58c274', '#2f9d78', '#8fd45f', ...(r() < 0.18 ? [C.pink, C.orange] : [])]); gr.in(mat(x, 0, z, r() * 6).scale(new THREE.Vector3(s, s, s))); gr.box(0.5, 1.8, 0.5, C.brown, 0, 0, 0, 0.1);
    if (k < 0.45) gr.box(2.8, 2.7, 2.8, c, 0, 1.3, 0, 1.1); else if (k < 0.75) { gr.box(2.8, 1.3, 2.8, c, 0, 1.1, 0, 0.55); gr.box(2.1, 1.3, 2.1, c, 0, 2.1, 0, 0.5); gr.box(1.25, 1.4, 1.25, c, 0, 3.05, 0, 0.5); } else { gr.box(1.8, 3.8, 1.8, c, 0, 1.1, 0, 0.85); } gr.in(null); };
  for (let k = 0; k < 1500; k++) { const x = r.range(-430, 430), z = r.range(-205, 330), s = r.range(0.8, 1.6); if (free(x, z, 1.8 * s, 2.8) && clear(x, z, 1.7 * s, 1.7 * s)) { tree(x, z, s); taken.push([x, z, 1.4 * s]); } }
  for (let k = 0; k < 500; k++) { const x = r.range(-300, 300), z = r.range(-200, 200); if (free(x, z, 0.5, 3)) gr.box(0.35, 0.4, 0.35, r.pick([C.pink, C.sun, C.white, C.lilac]), x, 0, z, 0.1); }
  for (let k = 0; k < 70; k++) { const a = r.range(-0.15, Math.PI + 0.15), d = r.range(400, 620), h = r.range(30, 95), w = r.range(70, 150), hx = Math.cos(a) * d, hz = Math.sin(a) * d * 0.95; if (Math.hypot(hx + 60, hz - 526) < 175 + w * 0.6 || T.distToTrack(hx, hz) < w * 0.75 + 12 || roads.some((q) => hx > q[0] - w * 0.55 && hx < q[2] + w * 0.55 && hz > q[1] - w * 0.55 && hz < q[3] + w * 0.55)) continue; gr.box(w, h, w * 0.8, r.pick(['#7ccf86', '#66bf8e', '#93d978', '#57b09a']), Math.cos(a) * d, -h * 0.35, Math.sin(a) * d * 0.95, 30, r()); }
  // more country on the far side of the mountain
  for (let k = 0; k < 60; k++) { const a = r.range(-0.5, Math.PI + 0.5), d = r.range(330, 640), h = r.range(26, 80), w = r.range(70, 140), x = -60 + Math.cos(a) * d, z = 526 + Math.sin(a) * d; if (z < 420 || inRiver(x, z, w * 0.5) || T.distToTrack(x, z) < w || roads.some((q) => x > q[0] - w * 0.55 && x < q[2] + w * 0.55 && z > q[1] - w * 0.55 && z < q[3] + w * 0.55)) continue; gr.box(w, h, w * 0.8, r.pick(['#7ccf86', '#66bf8e', '#93d978', '#57b09a']), x, -h * 0.35, z, 30, r()); }
  for (let k = 0; k < 420; k++) { const x = r.range(-420, 420), z = r.range(330, 860), s = r.range(0.9, 1.8); if (Math.hypot(x + 60, z - 526) < 172 || Math.hypot(x + 212, z - 508) < 140 || !free(x, z, 1.8 * s, 2.8)) continue; tree(x, z, s); }
  // and past the two ends of the yellow line
  for (const e of [-1, 1]) { for (let k = 0; k < 460; k++) { const x = e * r.range(425, 780), z = r.range(-205, 330), s = r.range(0.9, 1.7); if (Math.hypot(x + 212, z - 508) < 230 || !free(x, z, 1.8 * s, 2.8)) continue; tree(x, z, s); taken.push([x, z, 1.4 * s]); }
    for (let k = 0; k < 26; k++) { const x = e * r.range(740, 980), z = r.range(-150, 420), h = r.range(26, 70), w = r.range(70, 130); if (Math.abs(z) < w * 0.5 + 10 || roads.some((q) => x > q[0] - w * 0.55 && x < q[2] + w * 0.55 && z > q[1] - w * 0.55 && z < q[3] + w * 0.55)) continue; gr.box(w, h, w * 0.8, r.pick(['#7ccf86', '#66bf8e', '#93d978', '#57b09a']), x, -h * 0.35, z, 30, r()); } }
  add(gr, true, 80);
  // Upper Kettle
  const FB = frame(T.STATION_B).multiply(new THREE.Matrix4().makeTranslation(0, 0, 1.1)), st = new Model().in(FB), HL = T.STATION_LEN / 2 + 1;
  st.box(HL * 2, 0.35, 5.34, C.wood, 0, 0.7, 3.53, 0.08); st.box(HL * 2, 0.03, 0.45, C.sun, 0, 1.045, 1.11, 0.01); for (let x = -HL + 1; x < HL; x += 1) st.box(0.05, 0.012, 4.75, '#c98c50', x, 1.045, 3.74, 0.002);
  for (let x = -22; x <= 22; x += 11) { st.box(1.4, 8.4, 1.4, C.teal, x, -7.8, 4.4, 0.2); }
  for (let x = -HL + 0.4; x < HL; x += 2.3) { if (x < 22.9 || x > 26.7) st.box(0.16, 1.1, 0.16, C.white, x, 1.05, 6.05, 0.04); } for (const [y, w] of [[2.1, 0.16], [1.55, 0.09]]) { st.box(HL + 23, w, w + 0.04, C.tomato, (23 - HL) / 2, y, 6.05, 0.04); st.box(HL - 26.6, w, w + 0.04, C.tomato, (26.6 + HL) / 2, y, 6.05, 0.04); for (const e of [-1, 1]) st.box(w + 0.04, w, 4.75, C.tomato, e * (HL - 0.15), y, 3.72, 0.04); } for (const e of [-1, 1]) for (const z of [1.45, 3, 4.5]) st.box(0.16, 1.1, 0.16, C.white, e * (HL - 0.15), 1.05, z, 0.04);
  for (let x = -12; x <= 12; x += 6) { st.box(0.3, 3.2, 0.3, C.tomato, x, 1.05, 4.9, 0.06); } for (let k = 0; k < 14; k++) st.box(2.02, 0.2, 4.8, k % 2 ? C.white : C.tomato, -13.1 + k * 2.02, 4.2, 3.8, 0.05, 0, -0.1);
  for (const x of [-20, -16, 16, 20]) { st.box(0.18, 3, 0.18, C.navy, x, 1.05, 5.5, 0.04); st.box(0.6, 0.6, 0.6, '#fff2b8', x, 3.9, 5.5, 0.15); }
  for (const [x, c] of [[-9, C.teal], [3, C.pink]]) { st.box(2.4, 0.16, 0.6, c, x, 1.48, 5.3, 0.06); st.box(2.4, 0.5, 0.14, c, x, 1.72, 5.6, 0.05); for (const e of [-0.9, 0.9]) st.box(0.16, 0.44, 0.5, C.navy, x + e, 1.05, 5.3, 0.04); }
  // the kettle
  st.box(2.6, 2.1, 2.2, C.sun, -18, 1.35, 4.6 + 0.2, 0.55); st.box(1.3, 0.3, 1.3, C.white, -18, 3.4, 4.8, 0.1); st.box(0.35, 0.35, 0.35, C.tomato, -18, 3.65, 4.8, 0.1); st.box(1.1, 0.4, 0.4, C.sun, -16.4, 2.5, 4.8, 0.14, 0, 0, 0.7); st.box(0.2, 1.3, 0.3, C.navy, -19.7, 1.8, 4.8, 0.07); for (const y of [1.85, 2.95]) st.box(0.6, 0.2, 0.3, C.navy, -19.5, y, 4.8, 0.07); st.box(3, 0.3, 2.2, C.navy, -18, 1.05, 4.8, 0.08);
  for (const [x, c] of [[9, C.lilac], [13, C.tomato]]) { st.box(1.2, 0.7, 0.8, c, x, 1.05, 5.3, 0.1); for (const o of [-0.35, 0, 0.35]) st.box(0.4, 0.8, 0.4, '#4fbf7a', x + o, 1.65, 5.3, 0.14); }
  add(st);
  const nm = () => sign(4.2, 0.85, (q, w, h) => { q.fillStyle = C.navy; q.fillRect(0, 0, w, h); q.fillStyle = C.tomato; q.fillRect(0, h * 0.84, w, h * 0.16); text(q, STATIONS.b, w / 2, h * 0.44, h * 0.5, C.white, { max: w * 0.92 }); }, (map) => new THREE.MeshLambertMaterial({ map}), 200);
  const bd = new Model().in(FB), hang = (q, ...a) => { q.applyMatrix4(mat(...a)); q.applyMatrix4(FB); g.add(q); };
  for (const x of [-6, 6, 14]) { const z = x > 12 ? 5.98 : 4.6; bd.box(4.32, 0.97, 0.16, C.white, x, 2.615, z, 0.045); hang(nm(), x, 3.1, z - 0.092, Math.PI); hang(nm(), x, 3.1, z + 0.092); if (x > 12) for (const e of [-1.7, 1.7]) bd.box(0.12, 1.6, 0.12, C.navy, x + e, 1.05, z, 0.03); }
  for (const x of [-9, 9]) { bd.box(0.16, 0.42, 2.06, '#23232f', x, 3.64, 2.7, 0.05); for (const e of [-0.8, 0.8]) bd.box(0.05, 0.3, 0.05, C.white, x, 4.02, 2.7 + e, 0.01); for (const e of [-1, 1]) hang(led.mesh(1.92), x + e * 0.092, 3.85, 2.7, e * Math.PI / 2); }

  for (const x of [-13.9, -3, 18]) { for (const e of [-0.8, 0.8]) bd.box(0.1, 2.9, 0.1, C.navy, x + e, 1.05, 5.92, 0.03); bd.box(1.68, 2.18, 0.08, C.white, x, 1.76, 5.92, 0.03); const q = ads.board(1.5, 2, (map) => new THREE.MeshLambertMaterial({ map })); q.applyMatrix4(mat(x, 2.85, 5.87, Math.PI)); q.applyMatrix4(FB); g.add(q); } add(bd);
  // things that move: clouds, boats, box cars, ducks
  const movers = [], mv = (m, cast, fn) => { const q = add(m, cast); movers.push([q, fn]); }; for (const a of later) mv(...a); townsfolk({ g, mv, movers });
  for (let k = 0; k < 16; k++) { const m = new Model(), n = 3 + (r() * 3 | 0); for (let i = 0; i < n; i++) { const s = r.range(9, 16); m.box(s, s * 0.55, s * 0.7, '#ffffff', (i - n / 2) * 9, r.range(-1, 2), r.range(-3, 3), 4); } const x = r.range(-500, 500), z = r.range(-480, 420), y = r.range(75, 125), v = r.range(1, 2.4); mv(m, false, (q, t) => q.position.set(((x + v * t + 500) % 1000 + 1000) % 1000 - 500, y, z)); }
  for (let k = 0; k < 11; k++) { const m = new Model(), c = r.pick(TOYS); m.box(6, 1.3, 2.4, c, 0, -0.3, 0, 0.4); m.box(5, 0.2, 1.9, C.wood, 0, 0.95, 0, 0.06); if (k % 3) { m.box(0.2, 6, 0.2, C.brown, 0.3, 1, 0, 0.03); m.add(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-3, 0), new THREE.Vector2(0, 4.8)]), { depth: 0.12, bevelEnabled: false }), r.pick([C.white, C.sun, C.pink]), mat(0.1, 2, 0)); } else { m.box(2, 1.4, 1.6, C.white, -0.6, 1, 0, 0.15); m.box(0.6, 1.4, 0.6, C.tomato, -0.8, 2.3, 0, 0.1); }
    const river = k < 4, x = river ? 60 + k * 7 : r.range(-320, 320), z = river ? 0 : k % 2 ? r.range(-430, -375) : r.range(-560, -480), o = r() * 330, v = r.range(1.5, 3); const span = river ? [-215, 200] : [-420, 420]; mv(m, true, (q, t) => { const w = span[1] - span[0], p = span[0] + ((o + v * t) % w); q.position.set(river ? x : p, -1.6 + Math.sin(t * 1.3 + o) * 0.1, river ? p : z); q.rotation.set(0, river ? -Math.PI / 2 : 0, Math.sin(t * 1.1 + o) * 0.04); q.visible = !river || Math.min(Math.abs(p), Math.abs(p - 140), Math.abs(p + 140)) > 8; }); }
  for (let k = 0; k < 14; k++) { const m = new Model(), c = r.pick(TOYS), van = r() < 0.4; m.box(3.4, 0.9, 1.7, c, 0, 0.35, 0, 0.2); m.box(van ? 2.6 : 1.8, van ? 1.2 : 0.8, 1.5, van ? c : C.white, van ? -0.3 : -0.2, 1.1, 0, 0.2); m.box(van ? 2.65 : 1.5, 0.45, 1.55, '#4c6fb8', van ? -0.28 : -0.2, 1.35, 0, 0.04); for (const a of [-1, 1]) for (const b of [-1, 1]) m.add(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 20), C.dark, mat(a * 1.05, 0.36, b * 0.8, 0, Math.PI / 2)); for (const b of [-0.5, 0.5]) m.box(0.08, 0.22, 0.3, '#fff2b8', 1.7, 0.65, b, 0.03);
    const alongX = k < 6, line = alongX ? 0 : [-130, -20, 130][k % 3], e = k % 2 ? 1 : -1, o = r() * 700, v = r.range(5, 8), lo = alongX ? -680 : -194, len = alongX ? 1360 : line === 130 ? 870 : 490, mid = alongX ? 0 : lo + len / 2; mv(m, true, (q, t) => { const w = (o + v * t) % len, u = mid + e * (w - len / 2); q.scale.setScalar(Math.max(0.01, Math.min(1, w / 5, (len - w) / 5))); if (alongX) { q.position.set(u, 0.12, e * 1.7); q.rotation.y = e > 0 ? 0 : Math.PI; } else { q.position.set(line - e * 1.7, 0.12, u); q.rotation.y = e > 0 ? -Math.PI / 2 : Math.PI / 2; } }); }
  for (let k = 0; k < 9; k++) { const m = new Model(); m.box(0.9, 0.5, 0.6, C.sun, 0, -0.1, 0, 0.18).box(0.42, 0.45, 0.4, C.sun, 0.35, 0.35, 0, 0.12).box(0.22, 0.12, 0.26, C.orange, 0.65, 0.45, 0, 0.03); m.box(0.06, 0.08, 0.44, C.navy, 0.42, 0.62, 0, 0.01); mv(m, false, (q, t) => { q.scale.setScalar(k ? 1 : 1.9); q.position.set(66 + Math.sin(t * 0.05) * 6 + (k % 2) * 0.7, -1.6 + Math.sin(t * 2 + k) * 0.05, -52 + k * 1.7 + (k ? 1 : 0)); q.rotation.y = Math.PI / 2; }); }
  teal({ g, add, mv, r, ads, leds, roads, movers, buildOn });
  return { group: g, material: M, update(t) { for (const [q, f] of movers) f(q, t); } };
}
