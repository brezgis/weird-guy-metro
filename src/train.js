// Three boxy cars. Local frame: x forward, y up from the rail, z right.
import * as THREE from 'three';
import { C, Model, panelGeo, boxGeo, sign, text, mat, detail, Stage, still } from './kit.js';
import { trainMaterial, mirrorMat, glassMaterial, shared } from './materials.js';
import { NAME } from './name.js';
import { paint, pattern } from './paint.js';
import { stripes } from './toys.js';
import { Led } from './led.js';
import { MW, MH, mapCanvas, spot } from './map.js';
import { isBack, point, daylight, mod, AQUA, STATION_A, smooth, bend, isTeal, toMid, MARM, isPur, toPmid, GLASSY, PST } from './path.js';
export const SPACING = 16.6, DOORX = 4.5, FLOOR = 1.1, GLASS = 1.72;
// the middle of each car is an open nook, with the map on one wall and a bench under a window on the other
const HALF = 7.9, DOORS = [-DOORX, DOORX], DW = 0.84, IW = HALF - 0.17;
const WIN = [[-3.35, 1.95, -1, 3.5, 0.2], [1, 1.95, 3.35, 3.5, 0.2], [-7.5, 1.95, -5.65, 3.5, 0.2], [5.65, 1.95, 7.5, 3.5, 0.2]], NOOK = [-0.84, 1.95, 0.84, 3.5, 0.2], winsOf = (side) => side > 0 ? [...WIN, NOOK] : WIN;
const DOORH = DOORS.map((x) => [x - DW, FLOOR, x + DW, 3.62, 0.12]);
// a few real metro colours, each with one job: cream walls, teal seats, tangerine end benches, yellow for anything you hold or walk through
const IN = { wall: '#fff3d9', trim: '#ffffff', floor: '#7f9fc6', fleck: ['#a9c1de', '#6b8bb4', '#fff3d9'], steel: '#ffc53a', seat: '#1ba098', bench: '#ff8a3c', base: '#fff8ea', door: '#ffc53a', gate: '#1ba098', desk: '#1ba098', shell: C.tomato, stripe: '#ffc53a' };
// the same train in each line's colours
const PHALLS = Object.values(PST); export const LIVERY = { red: { ...IN }, teal: { ...IN, shell: '#17a398', seat: '#f0644a', gate: '#f0644a', desk: '#f0644a', bench: '#ffb23a' }, yellow: { ...IN, shell: '#ffc53a', stripe: '#fffaf0', door: '#3f7fe0', seat: '#3f7fe0', gate: '#3f7fe0', desk: '#3f7fe0' }, purple: { ...IN, shell: '#8f63d6', stripe: '#fffaf0', door: '#ffb23a', seat: '#ff8fb0', gate: '#ff8fb0', desk: '#ff8fb0', bench: '#ffb23a' } }; const built = new Map();

function seatsFor(car) {
  const out = [], pair = (x, yaw, side) => [0.8, 1.34].forEach((z) => out.push({ car, x, z: z * side, yaw }));
  for (const side of [-1, 1]) {
    pair(-3.02, 0, side); pair(-1.27, Math.PI, side); pair(1.27, 0, side); pair(3.02, Math.PI, side);
    for (const end of [-1, 1]) {
      if ((car === 0 && end === 1) || (car === 2 && end === -1)) pair(6.1 * end, end > 0 ? 0 : Math.PI, side);
      else for (const x of [5.78, 6.46, 7.14]) out.push({ car, x: x * end, z: 1.24 * side, yaw: side > 0 ? -Math.PI / 2 : Math.PI / 2 });
    }
  }
  for (const x of [-0.6, 0, 0.6]) out.push({ car, x, z: 1.24, yaw: -Math.PI / 2 });
  return out;
}
// one panel of the outside. Every line cuts its stripe in the same place, so the cutting is only done once
const cuts = new Map(); function livery(m, key, g, at) { key += detail.low; let p = cuts.get(key); if (!p) cuts.set(key, p = pattern(g, 'shell', stripes((x, y) => y, [[1.5, 1.7]], 'shell', 'stripe'))); paint(m, p.map(([q, c]) => [q, IN[c]]), at); }
const FLECK = new THREE.CircleGeometry(0.055, 9);
function body(car, seats) {
  const m = new Model();
  for (const side of [-1, 1]) {
    const f = side > 0 ? 0 : Math.PI, flip = new THREE.Matrix4().makeRotationY(f), P = (z) => flip.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, z));
    const holes = [...winsOf(side), ...DOORH].map((h) => side > 0 ? h : [-h[2], h[1], -h[0], h[3], h[4]]);
    // the stripe is part of the paint: it goes all the way round the car, and the doors break it
    livery(m, 'side' + side, panelGeo(-HALF, 0.72, HALF, 3.98, 0.14, holes, 0.05), P(1.77));
    m.add(panelGeo(-HALF + 0.06, 1.0, HALF - 0.06, 3.94, 0.02, holes, 0.05), IN.wall, P(1.63));
    for (const w of winsOf(side)) { m.box(w[2] - w[0] + 0.02, 0.07, 0.15, IN.trim, (w[0] + w[2]) / 2, 1.87, side * 1.685, 0.03); }
  }
  // every window has a black rubber seal inside and out, a top pane that tips open, and a little catch to open it with
  for (const side of [-1, 1]) for (const w of winsOf(side)) { const [a, b, c, d, r] = w, W_ = c - a, x = (a + c) / 2;
    for (const [z, t] of [[1.835, 0.03], [1.605, 0.03]]) m.add(panelGeo(-W_ / 2 - 0.075, b - 0.075, W_ / 2 + 0.075, d + 0.075, r + 0.05, [[-W_ / 2 + 0.035, b + 0.035, W_ / 2 - 0.035, d - 0.035, r - 0.03]], t), RUBBER, mat(x, 0, side * z - t / 2));
    m.box(W_, 0.085, 0.09, RUBBER, x, 3.02, side * GLASS, 0.02); m.box(W_ - 0.1, 0.03, 0.115, IN.steel, x, 3.048, side * GLASS, 0.01);
    for (const e of W_ > 1.9 ? [-0.55, 0.55] : [0]) { m.box(0.17, 0.05, 0.07, IN.steel, x + e, 3.12, side * (GLASS - 0.075), 0.02); m.box(0.05, 0.1, 0.05, IN.steel, x + e, 3.075, side * (GLASS - 0.06), 0.015); } }
  // floor with confetti, ceiling with lamps, roof with little boxes
  m.box(HALF * 2 - 0.1, 0.12, 3.24, IN.floor, 0, FLOOR - 0.12, 0, 0.02);
  if (!detail.low) for (let k = 0; k < 100; k++) { const x = -7.5 + ((k * 0.618) % 1) * 15, z = -1.5 + ((k * 0.377 + 0.1) % 1) * 3; m.add(FLECK, IN.fleck[k % 3], mat(x, FLOOR + 0.005, z, 0, -Math.PI / 2)); }
  for (const x of DOORS) for (const s of [-1, 1]) m.box(1.72, 0.035, 0.52, '#e3b84f', x, FLOOR - 0.015, s * 1.575, 0.004);
  m.box(HALF * 2 - 0.1, 0.06, 3.44, IN.wall, 0, 3.88, 0, 0.02);
  for (const s of [-1, 1]) for (const x of [-6.4, -3.84, -1.28, 1.28, 3.84, 6.4]) m.add(boxGeo(1.6, 0.07, 0.22, 0.03), '#fff6d8', mat(x, 3.85, s * 0.56), 2.2);
  m.box(HALF * 2, 0.34, 3.64, C.white, 0, 3.94, 0, 0.17);
  for (const x of [-3.8, 3.8]) m.box(2.6, 0.26, 2.2, C.grey, x, 4.24, 0, 0.1);
  // under the floor
  m.box(15.2, 0.35, 2.9, C.dark, 0, 0.6, 0, 0.05);
  for (const b of [-5.3, 5.3]) { m.box(2.8, 0.3, 1.9, C.navy, b, 0.3, 0, 0.08); for (const x of [-0.85, 0.85]) for (const s of [-1, 1]) { m.add(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 28), C.grey, mat(b + x, 0.38, s * 0.78, 0, Math.PI / 2)); m.add(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 18), IN.base, mat(b + x, 0.38, s * 0.78, 0, Math.PI / 2)); } }
  // ends
  for (const e of [-1, 1]) {
    const cab = (car === 0 && e === 1) || (car === 2 && e === -1), hole = cab ? [[-1.46, 1.9, 1.46, 3.5, 0.24]] : [[-0.36, 1.95, 0.36, 3.45, 0.14]];
    const R = new THREE.Matrix4().makeRotationY(e > 0 ? Math.PI / 2 : -Math.PI / 2), T = (d) => R.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, d));
    livery(m, 'end' + cab, panelGeo(-1.81, 0.72, 1.81, 3.98, 0.18, hole, 0.06), T(HALF - 0.02));
    m.add(panelGeo(-1.66, 1.0, 1.66, 3.94, 0.02, hole, 0.06), IN.wall, T(HALF - 0.14));
    if (cab) {
      m.box(0.34, 0.5, 3.4, IN.stripe, e * (HALF + 0.12), 0.62, 0, 0.14); m.box(0.16, 0.3, 3, C.white, e * (HALF + 0.1), 3.62, 0, 0.06);
      for (const s of [-1, 1]) { m.add(boxGeo(0.14, 0.3, 0.42, 0.06), e > 0 ? '#fff4c4' : '#ff5a4a', mat(e * (HALF + 0.12), 1.42, s * 1.24), 1.8); }
      // a driving desk nobody is using
      m.box(0.5, 0.62, 3, IN.desk, e * 7.45, FLOOR, 0, 0.1); m.box(0.12, 0.2, 0.12, C.tomato, e * 7.38, FLOOR + 0.6, -0.5, 0.05);
      [C.sun, C.tomato, C.white, '#6fae7a'].forEach((c, k) => m.box(0.12, 0.05, 0.12, c, e * 7.35, FLOOR + 0.6, 0.1 + k * 0.2, 0.03));
    } else { m.box(0.05, 0.84, 0.9, IN.gate, e * IW, FLOOR, 0, 0.02); m.box(0.05, 0.12, 0.9, IN.gate, e * IW, 3.46, 0, 0.02); for (const s of [-1, 1]) m.box(0.05, 2.48, 0.09, IN.gate, e * IW, FLOOR, s * 0.405, 0.02); m.box(0.8, 0.9, 1.1, C.dark, e * (HALF + 0.36), 0.95, 0, 0.1); m.box(0.8, 0.3, 1.1, C.dark, e * (HALF + 0.36), 3.5, 0, 0.1); }
  }
  // seats: a base, a cushion, a back and a white grab knob
  seats.forEach((q, k) => {
    const col = Math.abs(Math.cos(q.yaw)) > 0.5 ? IN.seat : IN.bench, R = mat(q.x, FLOOR, q.z, -q.yaw);
    const b = (w, h, d, c, x, y, z, r) => m.add(boxGeo(w, h, d, r * 1.35, c === col ? (w > 0.3 ? 3 : 2) : 1), c, R.clone().multiply(mat(x, y + h / 2, z)));
    b(0.36, 0.44, 0.46, IN.base, -0.03, 0, 0, 0.05); b(0.52, 0.17, 0.53, col, 0, 0.43, 0, 0.07); b(0.13, 0.62, 0.53, col, -0.26, 0.55, 0, 0.06);
  });
  // poles and rails
  for (const x of [-5.36, -3.64, 3.64, 5.36]) for (const s of [-1, 1]) m.add(new THREE.CylinderGeometry(0.028, 0.028, 2.78, 14), IN.steel, mat(x, FLOOR + 1.39, s * 0.66));
  for (const s of [-1, 1]) { m.add(new THREE.CylinderGeometry(0.024, 0.024, 10.72, 14), IN.steel, mat(0, 3.62, s * 0.66, 0, 0, Math.PI / 2)); for (const e of [-1, 1]) m.add(new THREE.SphereGeometry(0.03, 12, 8), IN.steel, mat(e * 5.36, 3.62, s * 0.66)); }
  return m;
}
const RUBBER = '#2b2f45';
// the leaf of a door, and the same with plain corners for trains that are far away
function leaf() { const m = new Model(); m.add(panelGeo(-DW / 2, FLOOR - 0.04, DW / 2, 3.66, 0.05, [[-0.24, 1.85, 0.24, 3.42, 0.12]], 0.05), IN.door); for (const z of [-0.012, 0.062]) m.add(panelGeo(-0.285, 1.805, 0.285, 3.465, 0.15, [[-0.215, 1.875, 0.215, 3.395, 0.1]], 0.02), RUBBER, mat(0, 0, z - 0.01)); return m.geo(); }
const plainly = (line, make) => { Object.assign(IN, LIVERY[line]); detail.low = true; const g = make(); detail.low = false; return g; };
// one shape for every train of a line. FAR is where the plain shapes begin: a rounded corner is less than a tenth of a pixel there. A little farther on nobody can make out what is inside. From above you look through a longer lens, so there it is all farther away
const once = (key, make) => { let g = built.get(key); if (!g) built.set(key, g = make()); return g; }, FAR = 90;
let plate = null, made = 0; const SEAT = new THREE.BoxGeometry(0.55, 1.2, 0.54), UNSEEN = new THREE.MeshBasicMaterial();
// all the panes of the doors in one go
const instanced = (m) => { m.vertexShader = m.vertexShader.replace('modelMatrix * vec4(position', 'modelMatrix * instanceMatrix * vec4(position'); return m; };
const blank = new THREE.DataTexture(new Uint8Array([255, 243, 217, 255]), 1, 1); blank.colorSpace = THREE.SRGBColorSpace; blank.needsUpdate = true;
const MAPW = 1.76; let mt_ = null; const mapTex = () => { if (!mt_) { mt_ = new THREE.CanvasTexture(mapCanvas()); mt_.colorSpace = THREE.SRGBColorSpace; mt_.anisotropy = 8; } return mt_; };
// flat sheets of glass, with the coordinates the glare needs
function panes(list, z) { const p = [], uv = [], id = []; for (const [a, b, c, d] of list) { const o = p.length / 3; p.push(a - 0.02, b - 0.02, z, c + 0.02, b - 0.02, z, c + 0.02, d + 0.02, z, a - 0.02, d + 0.02, z); uv.push(0, 0, 1, 0, 1, 1, 0, 1); id.push(o, o + 1, o + 2, o, o + 2, o + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); return g; }
export class Train {
  constructor(scene, mirrorScene, refl, line = 'red') {
    Object.assign(IN, LIVERY[line]); this.line = line;
    this.s = STATION_A; this.v = 0; this.open = 0; this.seats = []; this.cars = []; this.pick = []; this.swing = 0; this.swingV = 0; this.t = 0;
    const doorGeo = once(line + 'door', leaf), doorPane = once('pane', () => panes([[-0.24, 1.85, 0.24, 3.42]], 0.025));
    const strapGeo = once('strap', () => { const strapModel = new Model(); strapModel.box(0.035, 0.2, 0.05, C.white, 0, -0.2, 0, 0.01); for (const [w, h, x, y] of [[.17, .035, 0, -.235], [.17, .035, 0, -.375], [.035, .17, -.07, -.375], [.035, .17, .07, -.375]]) strapModel.box(w, h, 0.045, C.tomato, x, y, 0, 0.012); return strapModel.geo(); });
    this.led = new Led(); this.dest = new Led(112);                     // inside, and the one that tells people outside where the train ends up
    for (let c = 0; c < 3; c++) {
      const u = { uDay: { value: new THREE.Vector2() }, uS: { value: 0 }, uTun: { value: 0 }, uAqua: { value: 0 }, uTime: shared.uTime };
      const seats = seatsFor(c); this.seats.push(...seats);
      // g is where the car is, and people ride in it. all is the car itself, and near is what you only see from close by
      const g = new Stage(), all = new Stage(), near = new Stage(); g.matrixAutoUpdate = false; scene.add(g); g.add(all); all.add(near);
      const mt = trainMaterial(u), mesh = new THREE.Mesh(once(line + c, () => body(c, seats).geo()), mt); mesh.castShadow = mesh.receiveShadow = true; all.add(still(mesh));
      const mirror = new THREE.Mesh(mesh.geometry, mirrorMat); mirror.matrixAutoUpdate = false; mirror.frustumCulled = false; mirror.visible = false; mirrorScene.add(mirror);
      const glass = [];
      for (const side of [-1, 1]) {
        const mm = new THREE.Mesh(once('win' + side, () => panes(winsOf(side), side * GLASS)), glassMaterial(u, refl)); mm.renderOrder = 5; all.add(still(mm)); glass.push(mm);
      }
      const leaves = [-1, 1].flatMap((side) => DOORS.flatMap((x) => [-1, 1].map((h) => ({ side, x, h })))), doors = new THREE.InstancedMesh(doorGeo, mt, 8), doorGlass = new THREE.InstancedMesh(doorPane, instanced(glassMaterial(u, refl)), 8); doorGlass.instanceMatrix = doors.instanceMatrix; doors.castShadow = true; doorGlass.renderOrder = 5; for (const d of [doors, doorGlass]) { d.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2.3, 0), 6.8); all.add(still(d)); }
      const xs = [-3.3, -2.8, -2.1, -1.4, -0.45, 0.45, 1.4, 2.1, 2.8, 3.3], straps = new THREE.InstancedMesh(strapGeo, mt, xs.length * 2); straps.frustumCulled = false; near.add(still(straps));
      const tm = (map) => trainMaterial(u, { map, vertexColors: false });
      // ad cards lean out over the windows, and bigger ones flank the doors between cars. ads.js decides what is on them.
      const fr = new Model(), cards = [], card = (w, h, x, y, z, rx, ry) => { fr.add(boxGeo(w + 0.05, h + 0.05, 0.03, 0.012, 1), IN.trim, mat(x, y, z, ry, rx).multiply(mat(0, 0, -0.026))); const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: blank, color: '#ebe5db' })); s.userData = { w, h }; s.position.set(x, y, z); s.quaternion.setFromEuler(new THREE.Euler(rx, ry, 0)); near.add(still(s)); cards.push(s); };
      for (const side of [-1, 1]) for (const [x, w] of [[-6.57, 1.84], [-2.18, 2.2], [0, 1.8], [2.18, 2.2], [6.57, 1.84]]) card(w, 0.32, x, 3.7, side * 1.555, side > 0 ? -0.28 : 0.28, side > 0 ? Math.PI : 0);
      for (const e of [-1, 1]) if (!((c === 0 && e === 1) || (c === 2 && e === -1))) for (const side of [-1, 1]) card(0.92, 1.3, e * (IW + 0.005), 2.76, side * 1.05, 0, e > 0 ? -Math.PI / 2 : Math.PI / 2);
      // the next stop board at each end
      for (const e of [-1, 1]) { const l = this.led.mesh(1.7); l.position.set(e * (IW - 0.095), 3.72, 0); l.rotation.y = e > 0 ? -Math.PI / 2 : Math.PI / 2; near.add(still(l)); { const o = this.dest.mesh(2.6); o.position.set(0, 3.772, e * 1.88); if (e < 0) o.rotation.y = Math.PI; all.add(still(o)); fr.box(2.72, 0.33, 0.05, '#23232f', 0, 3.607, e * 1.845, 0.015); if ((c === 0 && e > 0) || (c === 2 && e < 0)) { const f = this.dest.mesh(2.6); f.position.set(e * (HALF + 0.231), 3.772, 0); f.rotation.y = e * Math.PI / 2; all.add(still(f)); fr.box(0.05, 0.33, 2.74, '#23232f', e * (HALF + 0.195), 3.607, 0, 0.015); } } fr.box(0.09, 0.33, 1.76, '#23232f', e * (IW - 0.045), 3.555, 0, 0.02); }
      // the map, with a light that shows where this train is
      const map = new THREE.Mesh(new THREE.PlaneGeometry(MAPW, MAPW / MW * MH), new THREE.MeshBasicMaterial({ map: mapTex(), color: '#f3eee6' })); map.position.set(0, 2.74, -1.56); near.add(still(map)); fr.box(MAPW + 0.1, MAPW / MW * MH + 0.1, 0.05, '#ffc53a', 0, 2.74 - MAPW / MW * MH / 2 - 0.05, -1.592, 0.02);
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffffff' })), rim = new THREE.Mesh(new THREE.CircleGeometry(0.044, 28), new THREE.MeshBasicMaterial({ color: '#2b3a6a' })); rim.position.z = 0.004; bead.scale.z = 0.4; bead.position.z = 0.008; const here = new THREE.Group(); here.add(still(rim), still(bead)); map.add(here);
      all.add(still(fr.mesh(mt, false)));
      plate ??= sign(1.9, 0.32, (q, w, h) => { text(q, NAME, w / 2, h / 2 + 0.01, 0.27, C.white, { font: 'Bungee', weight: 400 }); }, (map) => new THREE.MeshBasicMaterial({ map }), 200); { const pm = trainMaterial(u, { map: plate.material.map, vertexColors: false, transparent: true }); for (const side of [-1, 1]) { const l = new THREE.Mesh(plate.geometry, pm); l.position.set(0, 1.1, side * 1.845); l.rotation.y = side > 0 ? 0 : Math.PI; all.add(still(l)); } }
      seats.forEach((q) => { const p = new THREE.Mesh(SEAT, UNSEEN); p.position.set(q.x, FLOOR + 0.62, q.z); p.visible = false; p.userData.seat = q; q.train = this; near.add(still(p)); this.pick.push(p); });
      this.cars.push({ map, here, cards, g, all, near, u, mesh, mirror, glass, doors, leaves, straps, xs, matrix: g.matrix, fine: [mesh.geometry, doorGeo], plain: () => [once(line + c + 'plain', () => plainly(line, () => body(c, seats).geo())), once(line + 'doorplain', () => plainly(line, leaf))] });
    }
  }
  setBoard(t) { if (t === this.board) return; this.board = t; this.led.set(t); }
  carS(c) { return mod(this.s + (isBack(this.s) ? c - 1 : 1 - c) * SPACING); }
  update(dt, sway) {
    this.t += dt; made = 0; const eye = shared.uEye.value, cut = shared.uCut.value.w > 0.5;
    const pull = -(this.curve(this.s) * this.v * this.v) * 0.09 * (isBack(this.s) ? -1 : 1); this.swingV += ((pull - this.swing) * 22 - this.swingV * 1.6) * dt; this.swing += this.swingV * dt;
    const way = isBack(this.s) ? -1 : 1;   // after turning back at the end of the line, the last car is in front
    this.cars.forEach((k, c) => {
      const s = this.carS(c); point(s + 5.3 * way, 0, 0, a); point(s - 5.3 * way, 0, 0, b);
      X.subVectors(a, b).normalize(); Z.crossVectors(X, Y).normalize(); U.crossVectors(Z, X); const f = this.v / 11 * sway;
      const roll = f * (Math.sin(this.t * 2.1 + c) * 0.006 + Math.sin(this.t * 5.3 + c * 2) * 0.0022) + this.swing * 0.06 * sway;
      Z.applyAxisAngle(X, roll); U.applyAxisAngle(X, roll);
      const mid = a.add(b).multiplyScalar(0.5); mid.y += f * Math.sin(this.t * 7.1 + c) * 0.006;
      k.g.matrix.makeBasis(X, U, Z).setPosition(mid); k.g.matrixWorldNeedsUpdate = true;
      // main.js hides trains that are nowhere near you, and then the rest can wait
      if (!k.g.visible) return;
      const d = mid.distanceTo(eye) / (eye.y > 30 ? 1.7 : 1), far = d > FAR; k.near.visible = d < FAR * 1.4; if (far !== k.far && (!far || built.has(this.line + c + 'plain') || !made++)) { k.far = far; [k.mesh.geometry, k.doors.geometry] = far ? k.plain() : k.fine; }
      // from up in the daylight nobody sees a train that is deep in a tunnel
      k.all.visible = !(eye.y > 0 && !cut && Math.hypot(mid.x - eye.x, mid.z - eye.z) > 70 && daylight(s - 40) + daylight(s) + daylight(s + 40) === 0); if (!k.all.visible) return;
      k.u.uDay.value.set(daylight(s + HALF * way), daylight(s - HALF * way)); k.u.uS.value = s * way;
      const pu = isPur(s), ps = pu ? toPmid(s) : 0; k.u.uTun.value = pu ? smooth(28, 34, Math.min(...PHALLS.map((h) => Math.abs(ps - h)))) : isTeal(s) ? smooth(28, 34, Math.abs(toMid(s) - MARM)) : s > 700 ? 1 : smooth(24, 30, Math.abs(s - STATION_A)); k.u.uAqua.value = pu ? smooth(GLASSY[0] - 5, GLASSY[0] + 5, ps) * (1 - smooth(GLASSY[1] - 5, GLASSY[1] + 5, ps)) : smooth(AQUA[0] - 5, AQUA[0] + 5, s) * (1 - smooth(AQUA[1] - 5, AQUA[1] + 5, s));
      if (this.open !== k.open || way !== k.way) { k.open = this.open; k.way = way; k.leaves.forEach((d, i) => k.doors.setMatrixAt(i, M.makeTranslation(d.x + d.h * (DW / 2 + (d.side === way ? this.open : 0) * 0.7), 0, d.side * 1.71 - 0.025))); k.doors.instanceMatrix.needsUpdate = true; }
      if (!k.near.visible) return;
      { const [x, y] = spot(this.s); k.here.position.set((x / MW - 0.5) * MAPW, (0.5 - y / MH) * MAPW / MW * MH, 0); k.here.children[1].material.color.set(Math.sin(this.t * 5) > -0.3 ? '#ffffff' : '#ffc53a'); }
      for (let i = 0; i < k.xs.length; i++) for (let j = 0; j < 2; j++) { D.position.set(k.xs[i], 3.62, (j * 2 - 1) * 0.66); D.rotation.set(this.swing * 1.6 + f * Math.sin(this.t * 4.2 + i * 1.7 + j) * 0.05, 0, f * Math.sin(this.t * 3.1 + i) * 0.04); D.updateMatrix(); k.straps.setMatrixAt(i * 2 + j, D.matrix); } k.straps.instanceMatrix.needsUpdate = true;
    });
  }
  curve(s) { return bend(s); }
  place(q) { return this.cars[q.car].g.matrix; }
}
const a = new THREE.Vector3(), b = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(), U = new THREE.Vector3(), M = new THREE.Matrix4(), D = new THREE.Object3D();
