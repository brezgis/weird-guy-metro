// Everything below the grass: tunnel, glass tunnel, Marmalade Square, and what is buried nearby.
import * as THREE from 'three';
import { C, Model, sign, text, rng, boxGeo, mat, panelGeo } from './kit.js';
import { tunnel, room, tiles, undersea, shared } from './materials.js';
import { frame, point, STATION_A, STATION_LEN, PORTAL_IN, PORTAL_OUT, TOTAL, AQUA } from './path.js';
import { NAME, STATIONS } from './name.js';
import * as T from './path.js';
import { lift } from './lift.js';
const E = 1.5; // how much deeper Marmalade Square is than its first version
const W = 2.5, TOP = 5.0, H2 = STATION_LEN / 2 + 1;
const basic = (map) => new THREE.MeshBasicMaterial({ map });
const TUBE = [[-W, -0.35], [W, -0.35], [W, 4.1], [1.75, TOP], [-1.75, TOP], [-W, 4.1], [-W, -0.35]];
// the tube has cut corners and the holes it meets are square, so these fill the gap
const corners = (m, c, x) => { for (const e of [-1, 1]) m.add(new THREE.ExtrudeGeometry(new THREE.Shape([[W + 0.03, 4.06], [W + 0.03, TOP + 0.03], [1.68, TOP + 0.03]].map(([a, y]) => new THREE.Vector2(a * e, y))), { depth: 0.2, bevelEnabled: false }), c, mat(x, 0, 0, Math.PI / 2)); };
export function underground(scene, ads, leds) {
  const led = leds[0];
  const g = new THREE.Group(); scene.add(g);
  const m = new Model(), a0 = STATION_A - H2, a1 = STATION_A + H2, wall = ['#6b6296', '#7d74ad', '#7d74ad', '#8b82bd', '#7d74ad', '#7d74ad'];
  const runs = [[PORTAL_IN, T.BUTTON_R - H2], [T.BUTTON_R + H2, TOTAL], [0, a0], [a1, AQUA[0]], [AQUA[1], PORTAL_OUT]];
  for (const [p, q] of runs) {
    m.sweep(p, q, 2, TUBE, wall);
    m.sweep(p, q, 2, [[W - 0.02, 1.0], [W - 0.02, 1.3]], C.sun); m.sweep(p, q, 2, [[-W + 0.02, 1.3], [-W + 0.02, 1.0]], C.sun);
    for (let s = Math.ceil((p - 4) / 8) * 8 + 4; s < q; s += 8) if (s > p + 0.3) { m.in(frame(s), s); for (const e of [-1, 1]) m.lamp(0.9, 0.3, 0.12, '#ffe9a8', 0, 3.0, e * (W - 0.04), 0.05); m.in(null); }
    for (let s = Math.ceil(p / 24) * 24 + 2; s < q; s += 24) if (s > p + 2 && s < q - 2) { m.in(frame(s), s); m.box(1.1, 1.9, 0.08, [C.tomato, C.teal, C.orange][(s / 24 | 0) % 3], 0, 0.3, W - 0.03, 0.03); m.box(0.12, 0.12, 0.1, C.sun, 0.35, 1.2, W - 0.08, 0.03); m.in(null); }
  }
  const track = (p, q) => { for (const e of [-0.75, 0.75]) m.sweep(p, q, 2, [[e - 0.06, -0.14], [e - 0.06, 0], [e + 0.06, 0], [e + 0.06, -0.14]].reverse().map((v) => v).reverse(), C.grey);
    for (let s = Math.ceil(p / 1.4) * 1.4; s < q; s += 1.4) { m.in(frame(s), s); m.add(new THREE.BoxGeometry(0.34, 0.14, 2.3), C.brown, mat(0, -0.26, 0)); m.in(null); } };
  track(PORTAL_IN, TOTAL); track(0, PORTAL_OUT);
  m.sweep(AQUA[0], AQUA[1], 2, [[-W, -0.35], [W, -0.35]], '#5b62a8');
  g.add(m.mesh(tunnel, false, false));

  // the glass tunnel
  const w = new Model();
  w.sweep(AQUA[0], AQUA[1], 2, [[W + 9, -0.4], [W + 9, 9]], '#2f9fd6'); w.sweep(AQUA[0], AQUA[1], 2, [[-W - 9, 9], [-W - 9, -0.4]], '#2f9fd6');
  w.sweep(AQUA[0], AQUA[1], 2, [[W + 9, 7.5], [-W - 9, 7.5]], '#58c8ea');
  for (const e of [-1, 1]) { const f = [[W, -0.4], [W + 9, -0.4]]; w.sweep(AQUA[0], AQUA[1], 2, e > 0 ? f : f.map((p) => [-p[0], p[1]]).reverse(), '#ffd98c'); }
  const r = rng(12);
  for (const [s, face] of [[AQUA[0], 1], [AQUA[1], -1]]) { w.in(frame(s), s); for (const e of [-1, 1]) w.box(0.3, 9, 9, '#8b82bd', -face * 0.15, -0.4, e * (W + 4.5), 0.02); w.box(0.3, 4, 2 * W, '#8b82bd', -face * 0.15, TOP, 0, 0.02); corners(w, '#8b82bd', face > 0 ? -0.25 : 0.05); w.in(null); }
  for (let k = 0; k < 60; k++) { const s = AQUA[0] + 1 + r() * 50, l = (r() < 0.5 ? -1 : 1) * (W + 0.9 + r() * 7); w.in(frame(s), s); const c = r.pick([C.pink, C.orange, C.lilac, C.teal, C.mint]);
    if (r() < 0.5) { let y = -0.4; for (let j = 0; j < 4 + r() * 5; j++) { w.box(0.26, 0.5, 0.26, j % 2 ? C.teal : '#1f8f6a', Math.sin(j) * 0.12, y, l, 0.08); y += 0.42; } } else { const h = 0.4 + r(); w.box(0.35, h, 0.35, c, 0, -0.4, l, 0.12); w.box(0.9, 0.25, 0.28, c, 0, h * 0.4, l, 0.1); w.box(0.25, 0.6, 0.25, c, 0.35, h * 0.4, l, 0.1); } w.in(null); }
  // a sunken teapot, a treasure chest and a traffic cone
  w.in(frame(252), 252); w.box(1.9, 1.5, 1.7, C.tomato, 0, -0.3, 5.2, 0.4); w.box(1, 0.25, 1, C.sun, 0, 1.2, 5.2, 0.1); w.box(0.3, 0.3, 0.3, C.sun, 0, 1.4, 5.2, 0.1); w.box(0.9, 0.32, 0.32, C.tomato, 1.25, 0.6, 5.2, 0.12, 0, 0, 0.7); w.box(0.2, 1, 0.25, C.tomato, -1.4, 0, 5.2, 0.08); w.box(0.6, 0.2, 0.25, C.tomato, -1.15, 0.9, 5.2, 0.08); w.box(0.6, 0.2, 0.25, C.tomato, -1.15, -0.05, 5.2, 0.08);
  w.in(frame(268), 268); w.box(1.6, 0.8, 1, C.brown, 0, -0.4, 4.4, 0.1); w.box(1.6, 0.2, 1, C.sun, 0, 0.35, 4.4, 0.08); w.box(1.7, 0.5, 1, C.brown, 0, 0.75, 4.85, 0.15, 0, -0.9);
  w.in(frame(262), 262); w.cyl(0.6, 0.1, 1.4, C.orange, 0, -0.4, -4.6, 10); w.box(1.2, 0.12, 1.2, C.orange, 0, -0.4, -4.6, 0.04); w.cyl(0.36, 0.26, 0.3, C.white, 0, 0.3, -4.6, 10); w.in(null);
  g.add(w.mesh(undersea, false, false));
  const ribs = new Model(); for (let s = AQUA[0]; s <= AQUA[1] + 0.1; s += 6.5) { ribs.in(frame(s), s); for (const e of [-1, 1]) ribs.box(0.28, 5.0, 0.24, C.sun, 0, -0.35, e * W, 0.08); ribs.box(0.28, 0.24, 2 * W + 0.2, C.sun, 0, 4.5, 0, 0.08); } ribs.in(null);
  for (const e of [-1, 1]) ribs.sweep(AQUA[0], AQUA[1], 2, [[e * W - 0.1, 0.5], [e * W - 0.1, 0.75], [e * W + 0.1, 0.75], [e * W + 0.1, 0.5]].reverse(), C.white).sweep(AQUA[0], AQUA[1], 2, [[e * W + 0.1, 0.5], [e * W + 0.1, 0.75], [e * W - 0.1, 0.75], [e * W - 0.1, 0.5]], C.white);
  g.add(ribs.mesh(room, false, false));
  const fish = []; for (let k = 0; k < 34; k++) { const f = new Model(), c = r.pick([C.orange, C.sun, C.pink, C.tomato, C.lilac, C.white]), d = r.pick([C.white, C.navy, C.sun, C.tomato]);
    f.box(0.7, 0.46, 0.22, c, 0, -0.23, 0, 0.1).box(0.14, 0.48, 0.24, d, 0.05, -0.24, 0, 0.05).box(0.22, 0.4, 0.1, d, -0.44, -0.2, 0, 0.04).box(0.26, 0.16, 0.08, d, 0, 0.2, 0, 0.03); for (const e of [-1, 1]) f.box(0.08, 0.08, 0.03, C.navy, 0.24, 0.02, e * 0.11, 0.01);
    const q = f.mesh(undersea, false, false), z = r.range(0.7, 2.2); q.scale.setScalar(z); q.userData = { l: (r() < 0.5 ? -1 : 1) * (W + 1 + z * 0.4 + r() * 5.5), y: r.range(0.9, 5), v: r.range(0.5, 1.6) * (r() < 0.5 ? -1 : 1), o: r() * 50, w: r() * 6 }; g.add(q); fish.push(q); }

  // Marmalade Square
  const F = frame(STATION_A), t = new Model().in(F, 0), b = new Model().in(F, 0), HL = H2, back = 8.2 + E, hi = 6.3;
  const quad = (md, lat0, y0, lat1, y1, c) => md.in(null).sweep(STATION_A - HL, STATION_A + HL, 2, [[lat0, y0], [lat1, y1]], c);
  // the back wall has a doorway for the stairs down to the teal line
  const GAP = [4.95, 8.25], DOOR_ = 4.2, side2 = (x0, x1, lat, y0, y1, c) => t.in(null).sweep(STATION_A + x0, STATION_A + x1, 2, [[lat, y0], [lat, y1]], c), split = (lat, y0, y1, c) => { side2(-HL, GAP[0], lat, y0, y1, c); side2(GAP[1], HL, lat, y0, y1, c); };
  split(back, 0, hi, C.orange); side2(...GAP, back, DOOR_, hi, C.orange); quad(t, -2.76, hi, -2.76, -0.35, C.orange); split(back - 0.02, 1.0, 1.85, C.white); quad(t, back - 0.02, 4.7, back - 0.02, 5.1, C.sun); quad(t, -2.74, 5.1, -2.74, 4.7, C.sun); quad(t, -2.74, 1.4, -2.74, 0.6, C.white);
  quad(b, -2.76, -0.35, 1.96, -0.35, '#77747a'); quad(b, 1.96, -0.35, 1.96, 1.05, '#9a969c'); quad(b, 1.96, 1.05, back, 1.05, '#ffe2b0'); quad(b, 1.98, 1.06, 2.41, 1.06, C.sun); quad(b, back, hi, -2.76, hi, '#fff0d2');
  g.add(t.mesh(tiles, false, false)); b.in(F, 0);
  for (const e of [-1, 1]) corners(b, C.sun, e * HL + (e > 0 ? 0 : -0.2));
  // the end walls, built around the tunnel mouth
  for (const e of [-1, 1]) for (const [z0, z1, y0] of [[-2.76, -W + 0.04, -1.2], [W - 0.04, back, -1.2], [-W + 0.04, W - 0.04, TOP - 0.04]]) b.add(new THREE.BoxGeometry(0.2, hi - y0, z1 - z0), C.sun, mat(e * (HL + 0.1), (hi + y0) / 2, (z0 + z1) / 2));
  for (let x = -20; x <= 12; x += 8) { b.box(0.7, hi - 1.05, 0.7, C.teal, x, 1.05, 5.1, 0.12); b.box(0.95, 0.35, 0.95, C.white, x, 1.05, 5.1, 0.08); b.box(0.95, 0.35, 0.95, C.white, x, hi - 0.35, 5.1, 0.08); }
  for (let x = -20; x <= 24; x += 4) for (const z of [3.4, 7.4]) { b.lamp(1.8, 0.3, 0.6, '#fff4c8', x, hi - 0.62, z, 0.12); b.box(0.06, 0.4, 0.06, C.white, x, hi - 0.35, z, 0.01); }
  const bench = (md, x, z, c) => { md.box(2.4, 0.16, 0.6, c, x, 1.48, z, 0.06); md.box(2.4, 0.5, 0.14, c, x, 1.72, z + 0.28, 0.05); for (const e of [-0.9, 0.9]) md.box(0.16, 0.44, 0.5, C.navy, x + e, 1.05, z, 0.04); };
  bench(b, -16, 7.3 + E, C.teal); bench(b, 0, 7.3 + E, C.teal); bench(b, 16, 7.3 + E, C.teal);
  b.box(1.5, 2.2, 0.9, C.tomato, -4, 1.05, 7.6 + E, 0.12); b.box(1.1, 1.3, 0.1, '#ffd7c2', -4.1, 1.75, 7.14 + E, 0.04); for (let i = 0; i < 9; i++) b.box(0.24, 0.3, 0.06, C.sun && [C.sun, C.teal, C.pink, C.blue, C.orange][i % 5], -4.45 + (i % 3) * 0.35, 1.82 + (i / 3 | 0) * 0.42, 7.08 + E, 0.05);
  b.box(0.9, 0.9, 0.9, C.white, 10, 1.05, 7.2 + E, 0.15); for (const [dx, h, c] of [[0, 1.5, C.teal], [0.35, 1, '#4fbf7a'], [-0.35, 1.2, '#4fbf7a']]) b.box(0.45, h, 0.45, c, 10 + dx, 1.9, 7.2 + E, 0.18);
  // stairs up to a street that is not finished yet
  for (let k = 0; k < 14; k++) b.box(0.42, 0.3 * (k + 1), 2.4, k % 2 ? C.lilac : '#a184dc', 17.2 + k * 0.42, 1.05, 5.9, 0.03);
  g.add(b.mesh(room, false, false));
  const b2 = new Model().in(F, 0);
  const put = (sg, x, y, z, ry) => { sg.applyMatrix4(mat(x, y, z, ry)); sg.applyMatrix4(F); g.add(sg); };
  const nameSign = (wd, h) => sign(wd, h, (q, W2, H) => { q.fillStyle = C.navy; q.fillRect(0, 0, W2, H); q.fillStyle = C.tomato; q.fillRect(0, H * 0.84, W2, H * 0.16); text(q, STATIONS.a, W2 / 2, H * 0.44, H * 0.46, C.white, { max: W2 * 0.92 }); }, basic, 200);
  const plate = (x, y, z) => b2.box(4.32, 0.97, 0.14, C.white, x, y - 0.485, z, 0.045);
  for (const x of [-16, 0, 10.6]) { plate(x, 3, back - 0.09); put(nameSign(4.2, 0.85), x, 3.0, back - 0.172, Math.PI); } for (const x of [-14, 0, 14]) { plate(x, 3.1, -2.67); put(nameSign(4.2, 0.85), x, 3.1, -2.588, 0); }
  // arrival boards hang over the platform and face both ways
  for (const x of [-10, 10]) { b2.box(0.16, 0.42, 2.06, '#23232f', x, 3.99, 3.7, 0.05); for (const e of [-0.8, 0.8]) b2.box(0.05, hi - 4.38, 0.05, C.white, x, 4.38, 3.7 + e, 0.01); for (const e of [-1, 1]) put(led.mesh(1.92), x + e * 0.092, 4.2, 3.7, e * Math.PI / 2); }
  for (const x of [-11.6, -8.2, 3.2, 14.2]) { b2.box(1.66, 2.16, 0.06, C.white, x, 1.87, back - 0.04, 0.03); put(ads.board(1.5, 2, basic), x, 2.95, back - 0.085, Math.PI); }
  for (const x of [-7, 7]) { b2.box(3.96, 1.76, 0.06, C.white, x, 2.12, -2.73, 0.03); put(ads.board(3.8, 1.6, basic), x, 3, -2.685, 0); }

  // the stairs down to the teal line, in their own tiled passage
  { const s2 = new Model().in(F, 0), k2 = new Model().in(F, 0), x = 6.6, n = 16, run = 6.4 / n, up = 2.6 / n; for (let k = 0; k < n; k++) { const z = back + (k + 0.5) * run, y = 1.05 - k * up; k2.box(3.3, 0.5, run + 0.02, k % 2 ? '#ffd9a0' : '#fff0d2', x, y - up - 0.38, z, 0.02); k2.box(3.3, 0.03, 0.09, C.sun, x, y - up + 0.105, z + run / 2 - 0.05, 0.005); }
    for (const q of [-1, 1]) { s2.add(new THREE.BoxGeometry(0.2, 7.4, 6.42), C.sun, mat(x + q * 1.75, 0.9, back + 3.2)); const l = Math.hypot(6.4, 2.6); k2.add(boxGeo(0.1, 0.12, l, 0.04), C.white, mat(x + q * 1.58, 0.75, back + 3.2, 0, Math.atan2(2.6, 6.4))); }
    k2.add(new THREE.BoxGeometry(3.5, 0.2, 7.1), '#fff0d2', mat(x, 3.0, back + 3.2, 0, Math.atan2(2.6, 6.4))); for (const u of [0.25, 0.75]) k2.lamp(1.5, 0.12, 0.5, '#fff4c8', x, 4.2 - 2.6 * u - 0.32, back + 6.4 * u, 0.05);
    g.add(s2.mesh(tiles, false, false)); g.add(k2.mesh(room, false, false)); b2.in(F, 0); b2.box(3.7, 0.86, 0.16, C.white, x, 4.24, back - 0.1, 0.05);
    put(sign(3.5, 0.74, (q, w, h) => { q.fillStyle = C.teal; q.fillRect(0, 0, w, h); text(q, 'Teal line', w / 2, 0.27, 0.36, C.white); text(q, 'Down to Button Market and Mitten Mountain', w / 2, 0.58, 0.17, C.white, { weight: 600, max: w * 0.95 }); }, basic, 200), x, 4.67, back - 0.19, Math.PI); g.add(b2.mesh(room, false, false)); }

  tealHall(g, ads, leds); buttonHall(g, ads, leds);

  // the earth, for the view from above
  const e = new Model(); e.box(640, 0.5, 420, '#8a5a44', 0, -18.1, 0, 0.1);
  for (let k = 0; k < 500; k++) { const x = r.range(-290, 290), z = r.range(-150, 150); e.box(r.range(0.6, 2.4), 0.35, r.range(0.6, 2.4), r.pick(['#9c6a50', '#7a4d3b', '#a97a5c', C.grey, C.sun]), x, -17.65, z, 0.12, r() * 3); }
  const bone = (x, z, a) => { const B = mat(x, -17.6, z, a); e.in(B); for (let i = 0; i < 9; i++) e.box(0.5, 0.5, 0.5, C.white, i * 0.8, 0, 0, 0.12); for (let i = 1; i < 6; i++) for (const s of [-1, 1]) e.box(0.25, 0.3, 1.6 - i * 0.18, C.white, i * 0.8, 0, s * 1, 0.1); e.box(2, 0.8, 1.6, C.white, -1.4, 0, 0, 0.25); e.box(0.4, 0.2, 0.4, C.dark, -1.6, 0.68, 0.35, 0.05); e.in(null); };
  bone(-30, 58, 0.4); bone(-236, 30, 1.2); bone(150, 82, 2.6);
  g.add(e.mesh(room, false, false));
  return { update(t) { for (const f of fish) { const d = f.userData, x = ((d.o + d.v * t) % 50 + 50) % 50; point(AQUA[0] + 1 + x, d.l, d.y + Math.sin(t * 0.8 + d.w) * 0.25, f.position); f.rotation.set(0, (d.v < 0 ? Math.PI : 0) + Math.sin(t * 5 * Math.abs(d.v) + d.w) * 0.18, 0); } } };
}

// The teal half of Marmalade Square. Both tracks share one hall, and it is where the marmalade is kept.
function tealHall(g, ads, leds) {
  const m = new Model(), HW = 6, UP = 5.2, wall = ['#6b6296', '#7d74ad', '#7d74ad', '#8b82bd', '#7d74ad', '#7d74ad'], h0 = T.MARM - H2, h1 = T.MARM + H2;
  for (const [p, q] of [[T.IN2, h0], [h1, T.OUT2]]) {
    m.sweep(p, q, 2, [[-HW, -0.35], [HW, -0.35], [HW, 4.3], [HW - 0.8, UP], [-HW + 0.8, UP], [-HW, 4.3], [-HW, -0.35]], wall); m.sweep(p, q, 2, [[HW - 0.02, 1.0], [HW - 0.02, 1.3]], C.teal); m.sweep(p, q, 2, [[-HW + 0.02, 1.3], [-HW + 0.02, 1.0]], C.teal);
    for (let s = Math.ceil((p - 4) / 8) * 8 + 4; s < q; s += 8) if (s > p + 0.6 && s < q - 0.6) { m.in(frame(s), s); for (const e of [-1, 1]) m.lamp(0.9, 0.3, 0.12, '#ffe9a8', 0, 3.0, e * (HW - 0.04), 0.05); m.box(0.55, UP + 0.4, 0.5, '#9a90cf', 0, -0.38, 0, 0.1); m.in(null); } }
  for (const c of [-3.5, 3.5]) for (const e of [c - 0.75, c + 0.75]) m.sweep(T.IN2, T.OUT2, 2, [[e - 0.06, -0.14], [e - 0.06, 0], [e + 0.06, 0], [e + 0.06, -0.14]], C.grey);
  for (let s = T.IN2 + 0.7; s < T.OUT2; s += 1.4) { m.in(frame(s), s); for (const c of [-3.5, 3.5]) m.add(new THREE.BoxGeometry(0.34, 0.14, 2.3), C.brown, mat(0, -0.26, c)); m.in(null); }
  g.add(m.mesh(tunnel, false, false));
  const F = frame(T.MARM), S0 = T.MARM - H2, back = 10.9, hi = 6.3, t = new Model(), b = new Model(), at_ = (x) => T.MARM + x, W_ = (x0, x1, e, y0, y1, c, in_ = 0) => t.sweep(at_(x0), at_(x1), 2, e > 0 ? [[back - in_, y0], [back - in_, y1]] : [[-back + in_, y1], [-back + in_, y0]], c), fl = (l0, y0, l1, y1, c) => b.sweep(at_(-H2), at_(H2), 2, [[l0, y0], [l1, y1]], c);
  const GAP = [-5.05, -1.75];                                            // the stairs up to the red line
  W_(-H2, H2, 1, 0, hi, '#ffb02e'); W_(-H2, GAP[0], -1, 0, hi, '#ffb02e'); W_(GAP[1], H2, -1, 0, hi, '#ffb02e'); W_(...GAP, -1, 4.2, hi, '#ffb02e');
  for (const [y0, y1, c] of [[1.0, 1.85, C.white], [4.7, 5.1, C.orange]]) { W_(-H2, H2, 1, y0, y1, c, 0.02); if (y0 > 2) W_(-H2, H2, -1, y0, y1, c, 0.02); else { W_(-H2, GAP[0], -1, y0, y1, c, 0.02); W_(GAP[1], H2, -1, y0, y1, c, 0.02); } }
  fl(-5.46, -0.35, 5.46, -0.35, '#77747a'); fl(5.46, -0.35, 5.46, 1.05, '#9a969c'); fl(-5.46, 1.05, -5.46, -0.35, '#9a969c'); fl(5.46, 1.05, back, 1.05, '#ffe2b0'); fl(-back, 1.05, -5.46, 1.05, '#ffe2b0'); fl(5.48, 1.06, 5.91, 1.06, C.sun); fl(-5.91, 1.06, -5.48, 1.06, C.sun); fl(back, hi, -back, hi, '#fff0d2');
  g.add(t.mesh(tiles, false, false)); b.in(F, 0);
  for (const e of [-1, 1]) { const X = e * (H2 + 0.1), end = (z0, z1, y0, y1) => b.add(new THREE.BoxGeometry(0.2, y1 - y0, z1 - z0), C.orange, mat(X, (y0 + y1) / 2, (z0 + z1) / 2)); end(-back, -HW + 0.04, -1.2, hi); end(HW - 0.04, back, -1.2, hi); end(-HW, HW, UP - 0.04, hi); for (const k of [-1, 1]) { b.add(new THREE.BoxGeometry(0.2, 1.4, 0.56), C.orange, mat(X, 0.35, k * 5.74)); b.add(new THREE.ExtrudeGeometry(new THREE.Shape([[HW + 0.03, 4.26], [HW + 0.03, UP + 0.03], [HW - 0.86, UP + 0.03]].map(([a, y]) => new THREE.Vector2(a * k, y))), { depth: 0.2, bevelEnabled: false }), C.orange, mat(X - 0.1, 0, 0, Math.PI / 2)); } }
  for (let x = -20; x <= 20; x += 8) { b.box(0.6, hi + 0.35, 0.6, C.teal, x, -0.35, 0, 0.12); b.box(0.85, 0.3, 0.85, C.white, x, hi - 0.3, 0, 0.08); b.box(0.85, 0.5, 0.85, C.white, x, -0.35, 0, 0.08); }
  for (let x = -24; x <= 24; x += 4) for (const z of [-8.4, 8.4]) { b.lamp(1.8, 0.3, 0.6, '#fff4c8', x, hi - 0.62, z, 0.12); b.box(0.06, 0.4, 0.06, C.white, x, hi - 0.35, z, 0.01); }
  const jar = (x, z, s, c) => { b.box(1.5 * s, 1.7 * s, 1.5 * s, c, x, 1.05, z, 0.3 * s); b.box(1.2 * s, 0.24 * s, 1.2 * s, C.white, x, 1.05 + 1.66 * s, z, 0.06); b.box(1.42 * s, 0.32 * s, 1.42 * s, C.tomato, x, 1.05 + 1.85 * s, z, 0.1); b.box(1.0 * s, 0.62 * s, 0.06, C.white, x, 1.05 + 0.5 * s, z - 0.75 * s, 0.03); b.box(0.36 * s, 0.36 * s, 0.05, C.orange, x, 1.05 + 0.63 * s, z - 0.79 * s, 0.12); };
  for (const [st, s] of [[8, T.MARM_S], [10, T.MARM_N]]) { const P = frame(s), put = (q, ...a) => { q.applyMatrix4(mat(...a)); q.applyMatrix4(P); g.add(q); }, bk = back - 3.5; b.in(P, 0);
    for (const x of [-9, 13]) { b.box(2.4, 0.16, 0.6, C.teal, x, 1.48, 6.4, 0.06); b.box(2.4, 0.5, 0.14, C.teal, x, 1.72, 6.7, 0.05); for (const e of [-0.9, 0.9]) b.box(0.16, 0.44, 0.5, C.navy, x + e, 1.05, 6.4, 0.04); }
    if (st === 8) { jar(-18.9, 6.1, 1.12, '#ff9a2e'); jar(-17, 5.8, 0.86, '#ffb84a'); jar(-17.1, 6.7, 0.5, '#f4783a'); }
    else { b.box(3.4, 0.22, 2, C.white, -18, 1.05, 5.9, 0.1); for (let k = 0; k < 4; k++) { b.box(2.1, 0.34, 1.6, '#c98544', -18.2 + (k % 2) * 0.16, 1.28 + k * 0.42, 5.9, 0.15, (k % 2 - 0.5) * 0.2); b.box(1.85, 0.09, 1.4, k === 3 ? C.orange : '#ffd98a', -18.2 + (k % 2) * 0.16, 1.61 + k * 0.42, 5.9, 0.04, (k % 2 - 0.5) * 0.2); } b.box(0.5, 0.26, 0.5, '#ffe98f', -18.1, 2.95, 5.8, 0.06, 0.4); }
    const name = () => sign(4.2, 0.85, (q, w, h) => { q.fillStyle = C.navy; q.fillRect(0, 0, w, h); q.fillStyle = C.teal; q.fillRect(0, h * 0.84, w, h * 0.16); text(q, STATIONS.a, w / 2, h * 0.44, h * 0.46, C.white, { max: w * 0.92 }); }, basic, 200);
    for (const x of [-9, 9, 17.5]) { b.box(4.32, 0.97, 0.14, C.white, x, 2.515, bk - 0.09, 0.045); put(name(), x, 3, bk - 0.172, Math.PI); }
    for (const x of [-13, 0, 13.8]) { b.box(1.66, 2.16, 0.06, C.white, x, 1.87, bk - 0.04, 0.03); put(ads.board(1.5, 2, basic), x, 2.95, bk - 0.085, Math.PI); }
    for (const x of [-10, 10]) { b.box(0.16, 0.42, 2.06, '#23232f', x, 3.99, 3.7, 0.05); for (const e of [-0.8, 0.8]) b.box(0.05, hi - 4.38, 0.05, C.white, x, 4.38, 3.7 + e, 0.01); for (const e of [-1, 1]) put(leds[st].mesh(1.92), x + e * 0.092, 4.2, 3.7, e * Math.PI / 2); }
    if (st === 10) { b.box(3.7, 0.86, 0.16, C.white, 3.4, 4.24, bk - 0.1, 0.05); put(sign(3.5, 0.74, (q, w, h) => { q.fillStyle = C.tomato; q.fillRect(0, 0, w, h); text(q, 'Red line', w / 2, 0.27, 0.36, C.white); text(q, 'Up to Upper Kettle', w / 2, 0.58, 0.19, C.white, { weight: 600 }); }, basic, 200), 3.4, 4.67, bk - 0.19, Math.PI); }
    lift(b, put, basic, st); }
  b.in(null); g.add(b.mesh(room, false, false));
}

// The red platform at Button Market. It lies right under the yellow one, and the walls are done up with buttons.
function buttonHall(g, ads, leds) {
  const s0 = T.BUTTON_R, F = frame(s0), t = new Model(), b = new Model(), back = 7.4, hi = 6.3, PINK = '#ff9db3', put = (q, ...a) => { q.applyMatrix4(mat(...a)); q.applyMatrix4(F); g.add(q); };
  const wall = (l, y0, y1, c, in_ = 0) => t.sweep(s0 - H2, s0 + H2, 2, l > 0 ? [[l - in_, y0], [l - in_, y1]] : [[l + in_, y1], [l + in_, y0]], c), floor = (l0, y0, l1, y1, c) => b.sweep(s0 - H2, s0 + H2, 2, [[l0, y0], [l1, y1]], c);
  wall(back, 0, hi, PINK); wall(-2.76, -0.35, hi, PINK); for (const [y0, y1, c] of [[1.0, 1.85, C.white], [4.7, 5.1, C.teal]]) { wall(back, y0, y1, c, 0.02); wall(-2.76, y0, y1, c, 0.02); }
  floor(-2.76, -0.35, 1.96, -0.35, '#77747a'); floor(1.96, -0.35, 1.96, 1.05, '#9a969c'); floor(1.96, 1.05, back, 1.05, '#ffe3ea'); floor(1.98, 1.06, 2.41, 1.06, C.sun); floor(back, hi, -2.76, hi, '#fff6ee');
  g.add(t.mesh(tiles, false, false)); b.in(F, 0);
  for (const e of [-1, 1]) { corners(b, C.lilac, e * H2 + (e > 0 ? 0 : -0.2)); for (const [z0, z1, y0] of [[-2.76, -W + 0.04, -1.2], [W - 0.04, back, -1.2], [-W + 0.04, W - 0.04, TOP - 0.04]]) b.add(new THREE.BoxGeometry(0.2, hi - y0, z1 - z0), C.lilac, mat(e * (H2 + 0.1), (hi + y0) / 2, (z0 + z1) / 2)); }
  for (let x = -24; x <= 24; x += 4) { b.lamp(1.8, 0.3, 0.6, '#fff4c8', x, hi - 0.62, 4.2, 0.12); b.box(0.06, 0.4, 0.06, C.white, x, hi - 0.35, 4.2, 0.01); }
  // buttons sewn on to the walls, each with four holes and a cross of thread
  const button = (x, y, z, R, c, th) => { const f = z > 0 ? -1 : 1; b.add(new THREE.CylinderGeometry(R, R, 0.1, 28), c, mat(x, y, z, 0, Math.PI / 2)); b.add(new THREE.TorusGeometry(R * 0.9, R * 0.12, 8, 28), c, mat(x, y, z + f * 0.05)); for (const i of [-1, 1]) for (const j of [-1, 1]) b.box(R * 0.24, R * 0.24, 0.05, C.navy, x + i * R * 0.3, y + j * R * 0.3 - R * 0.12, z + f * 0.05, 0.02); for (const a of [-1, 1]) b.box(R * 0.9, R * 0.1, 0.05, th, x, y - R * 0.05, z + f * 0.09, 0.02, 0, 0, a * Math.PI / 4); };
  const COL = [C.tomato, C.sun, C.teal, C.lilac, C.blue, C.orange, C.white]; let n = 0; for (let x = -25; x <= 25; x += 3.4) { const k = n++, on = Math.abs(x) < 9.6 && Math.abs(x) > 4.4; if (!on) button(x, 3.2 + (k % 2 ? 0.55 : -0.45), -2.72, 0.42 + (k % 3) * 0.13, COL[k % 7], COL[(k + 3) % 7]); button(x, 5.62, back - 0.06, 0.34, COL[(k + 2) % 7], COL[(k + 5) % 7]); }
  for (const x of [-9, 13]) { b.box(2.4, 0.16, 0.6, C.teal, x, 1.48, 6.4, 0.06); b.box(2.4, 0.5, 0.14, C.teal, x, 1.72, 6.7, 0.05); for (const e of [-0.9, 0.9]) b.box(0.16, 0.44, 0.5, C.navy, x + e, 1.05, 6.4, 0.04); }
  // a spool of thread and a pincushion stand where the other stations have their kettle and their pickles
  b.cyl(0.95, 0.95, 0.25, C.wood, -18.8, 1.05, 6, 24); b.cyl(0.7, 0.7, 1.5, C.tomato, -18.8, 1.3, 6, 24); for (let y = 1.4; y < 2.75; y += 0.17) b.add(new THREE.TorusGeometry(0.71, 0.05, 6, 24), '#d63f2b', mat(-18.8, y, 6, 0, Math.PI / 2)); b.cyl(0.95, 0.95, 0.25, C.wood, -18.8, 2.8, 6, 24);
  b.box(1.7, 1.05, 1.5, C.lilac, -16.9, 1.05, 6, 0.5); for (const [x, z, c] of [[-17.3, 5.8, C.sun], [-16.8, 6.2, C.white], [-16.5, 5.7, C.teal]]) { b.box(0.05, 0.7, 0.05, C.grey, x, 2, z, 0.01); b.box(0.2, 0.2, 0.2, c, x, 2.65, z, 0.08); }
  const name = () => sign(4.2, 0.85, (q, w, h) => { q.fillStyle = C.navy; q.fillRect(0, 0, w, h); q.fillStyle = C.tomato; q.fillRect(0, h * 0.84, w, h * 0.16); text(q, STATIONS.e, w / 2, h * 0.44, h * 0.46, C.white, { max: w * 0.92 }); }, basic, 200);
  for (const x of [-9, 9, 17.5]) { b.box(4.32, 0.97, 0.14, C.white, x, 2.515, back - 0.09, 0.045); put(name(), x, 3, back - 0.172, Math.PI); } for (const x of [-14, 0, 14]) { b.box(4.32, 0.97, 0.14, C.white, x, 1.915, -2.67, 0.045); put(name(), x, 2.4, -2.588, 0); }
  for (const x of [-13, 0, 13.8]) { b.box(1.66, 2.16, 0.06, C.white, x, 1.87, back - 0.04, 0.03); put(ads.board(1.5, 2, basic), x, 2.95, back - 0.085, Math.PI); } for (const x of [-7, 7]) { b.box(3.96, 1.76, 0.06, C.white, x, 2.12, -2.73, 0.03); put(ads.board(3.8, 1.6, basic), x, 3, -2.685, 0); }
  for (const x of [-10, 10]) { b.box(0.16, 0.42, 2.06, '#23232f', x, 3.99, 3.7, 0.05); for (const e of [-0.8, 0.8]) b.box(0.05, hi - 4.38, 0.05, C.white, x, 4.38, 3.7 + e, 0.01); for (const e of [-1, 1]) put(leds[21].mesh(1.92), x + e * 0.092, 4.2, 3.7, e * Math.PI / 2); }
  lift(b, put, basic, 21); b.in(null); g.add(b.mesh(room, false, false));
}
