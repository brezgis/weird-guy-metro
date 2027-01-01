// What people do with their hands. props() models each thing, and act() moves the hands and the thing.
// Bone 10 carries the main object, and 12 and 13 carry the parts that move on their own.
// Everything is placed in the torso's space, where the lap is about y = 0.09 and x = 0.15 to 0.5.
import * as THREE from 'three';
import { C, Model, mat, detail } from './kit.js';
import { FIT } from './fit.js';
const K = '#23294a', W = C.white, s = Math.sin;
export function props(c, { m, box, part, mark, loft }) {
  const p = (...a) => box(10, ...a), q = (...a) => box(12, ...a), n = (...a) => box(13, ...a), col = [C.tomato, C.teal, C.pink, C.sun, C.lilac][(c.id.length + c.body.length + c.body.charCodeAt(1)) % 5], alt = col === C.sun ? C.tomato : C.sun;
  const cyl = (b, r0, r1, h, color, x, y, z, rx = 0) => part(b, new THREE.CylinderGeometry(r1, r0, h, 20), color, x, y, z, rx);
  switch (c.prop) {
    case 'landline': {
      p(0.2, 0.07, 0.25, col, 0, 0.035, 0, 0.03); p(0.13, 0.07, 0.17, col, -0.01, 0.085, 0, 0.03); cyl(10, 0.062, 0.058, 0.02, W, 0.03, 0.125, 0); cyl(10, 0.024, 0.024, 0.024, col, 0.03, 0.13, 0); for (let k = 0; k < 9; k++) { const a = k / 10 * Math.PI * 2; cyl(10, 0.009, 0.009, 0.006, K, 0.03 + Math.cos(a) * 0.042, 0.137, Math.sin(a) * 0.042); } for (const e of [-1, 1]) p(0.03, 0.05, 0.03, col, -0.05, 0.13, e * 0.06, 0.012);
      // the receiver lies along z, and a curly cord joins it to the base
      q(0.045, 0.04, 0.2, col, 0, 0.03, 0, 0.018); for (const e of [-1, 1]) q(0.065, 0.055, 0.065, col, 0, 0.0, e * 0.1, 0.025);
      const N = detail.low ? 24 : 110, R = detail.low ? 3 : 5, o = m.p.length / 3, base = [-0.07, 0.04, 0.125], rec = [0, -0.02, 0.1], P = [], P2 = [], w = [];
      for (let i = 0; i <= N; i++) { const u = i / N, a = u * Math.PI * 2 * (detail.low ? 0 : 16), sag = -s(u * Math.PI) * 0.12; for (let j = 0; j < R; j++) { const f = j / R * Math.PI * 2, r = 0.013 + Math.cos(f) * 0.0045, d = [Math.cos(a) * r, s(f) * 0.0045 + sag, s(a) * r]; P.push(base.map((v, k) => v + d[k])); P2.push(rec.map((v, k) => v + d[k])); w.push(u); } }
      const g = new THREE.BufferGeometry(), id = []; g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const A = i * R + j, B = i * R + (j + 1) % R; id.push(A, B, A + R, B, B + R, A + R); } g.setIndex(id); g.computeVertexNormals(); m.add(g, col); mark(10, 12, (y, i) => w[i - o], (i) => P2[i - o]); break; }
    case 'typewriter':
      p(0.26, 0.07, 0.34, col, 0, 0.035, 0, 0.03); p(0.12, 0.1, 0.3, col, 0.07, 0.1, 0, 0.035); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) p(0.026, 0.02, 0.028, W, -0.095 + r * 0.036, 0.077 + r * 0.01, -0.105 + k * 0.035 + (r % 2) * 0.012, 0.009);
      part(12, new THREE.CylinderGeometry(0.026, 0.026, 0.32, 18), K, 0, 0, 0, Math.PI / 2); for (const e of [-1, 1]) q(0.05, 0.05, 0.02, alt, 0, 0, e * 0.17, 0.01); q(0.006, 0.2, 0.2, '#ffffff', 0.025, 0.1, 0, 0.003, 0, -0.18); for (let k = 0; k < 4; k++) q(0.004, 0.008, 0.13 - (k % 2) * 0.03, '#9aa3b8', 0.021 + k * 0.006, 0.07 + k * 0.034, -0.008 * (k % 2), 0.002, 0, -0.18); break;
    case 'paper':
      for (const e of [-1, 1]) { const b = e < 0 ? 12 : 13; box(b, 0.008, 0.46, 0.303, '#fffaf0', 0, 0, e * 0.1485, 0.002); for (const f of [-1, 1]) { const X = f * 0.005; if (f > 0) box(b, 0.004, 0.05, 0.268, K, X, 0.18, e * 0.134, 0.001); box(b, 0.004, 0.13, 0.11, f > 0 ? col : C.mint, X, 0.07, e * 0.15 + 0.058, 0.002); for (let k = 0; k < 9; k++) { box(b, 0.004, 0.009, 0.105, '#a9afc4', X, 0.13 - k * 0.036, e * 0.15 - 0.062, 0.002); if (k > 3) box(b, 0.004, 0.009, 0.105, '#a9afc4', X, 0.13 - k * 0.036, e * 0.15 + 0.06, 0.002); } } } break;
    case 'knitting': {
      for (const b of [12, 13]) { part(b, new THREE.CylinderGeometry(0.007, 0.007, 0.34, 8), W, 0, 0, 0); part(b, new THREE.SphereGeometry(0.018, 12, 8), alt, 0, -0.17, 0); }
      const cs = [col, W, alt]; for (let k = 0; k < 13; k++) { const y = 0.02 - k * 0.036, over = Math.max(0, k - 6); p(0.03, 0.044, 0.17, cs[k % 3], 0.0 + over * 0.036, k > 6 ? 0.02 - 6 * 0.036 : y, 0, 0.014, 0, 0); }
      part(10, new THREE.SphereGeometry(0.075, 20, 14), col, -0.06, -0.15, 0.17); for (const a of [0, 0.8, 1.7]) part(10, new THREE.TorusGeometry(0.072, 0.008, 6, 24), alt, -0.06, -0.15, 0.17, a, a * 0.6); break; }
    case 'tea':
      cyl(10, 0.05, 0.085, 0.018, W, 0, 0.01, 0); cyl(10, 0.087, 0.087, 0.006, col, 0, 0.019, 0); cyl(12, 0.03, 0.05, 0.075, W, 0, 0.0, 0); cyl(12, 0.0515, 0.0515, 0.014, col, 0, 0.032, 0); cyl(12, 0.044, 0.044, 0.004, '#a8683f', 0, 0.0385, 0); part(12, new THREE.TorusGeometry(0.022, 0.007, 8, 16), W, 0, 0, 0.055, 0, 0, Math.PI / 2); break;
    case 'fishbowl': // the fish likes to look over the rim
      part(10, new THREE.SphereGeometry(0.15, 26, 14, 0, Math.PI * 2, Math.PI * 0.27, Math.PI * 0.73), '#a9e0f2', 0, 0.15, 0); part(10, new THREE.TorusGeometry(0.113, 0.013, 8, 28), W, 0, 0.25, 0, Math.PI / 2); part(10, new THREE.CylinderGeometry(0.112, 0.112, 0.004, 26), '#5bbfe2', 0, 0.238, 0); cyl(10, 0.085, 0.09, 0.025, W, 0, 0.01, 0);
      q(0.12, 0.085, 0.06, C.orange, 0, 0, 0, 0.028); q(0.05, 0.075, 0.018, C.orange, -0.075, 0.01, 0, 0.008); q(0.05, 0.035, 0.014, C.orange, 0, 0.052, 0, 0.006); for (const e of [-1, 1]) q(0.016, 0.022, 0.01, K, 0.038, 0.014, e * 0.029, 0.005); break;
    case 'book': for (const e of [-1, 1]) { const b = e < 0 ? 12 : 13; box(b, 0.016, 0.23, 0.17, col, 0.012, 0, e * 0.085, 0.006); box(b, 0.014, 0.21, 0.155, W, 0, 0, e * 0.08, 0.005); for (let k = 0; k < 6; k++) box(b, 0.003, 0.007, 0.11, '#a9afc4', -0.0085, 0.075 - k * 0.028, e * 0.082, 0.001); } break;
    case 'baguette': p(0.1, 0.72, 0.1, '#e3a04d', 0, 0.22, 0, 0.05); for (let k = 0; k < 5; k++) p(0.106, 0.026, 0.075, '#ffdf9f', 0, 0.02 + k * 0.12, 0, 0.012, 0, 0.5); p(0.14, 0.3, 0.14, W, 0, 0.02, 0, 0.04); break;
    case 'plant': p(0.22, 0.2, 0.22, C.tomato, 0, 0.1, 0, 0.05); p(0.26, 0.06, 0.26, W, 0, 0.2, 0, 0.025); for (const [x, y, z, a] of [[0, 0.38, 0, 0], [0.05, 0.33, 0.09, 0.6], [-0.02, 0.33, -0.1, -0.6], [0.09, 0.31, -0.03, 0.2]]) p(0.085, 0.3, 0.1, '#4fbf7a', x, y, z, 0.045, a, -x * 4); break;
  }
}
const M = [new THREE.Matrix4(), new THREE.Matrix4()], V = (x, y, z) => new THREE.Vector3(x, y, z);
// hands are little balls about 0.055 across the knuckles, so a grip sits that far outside whatever is held
// A long snout needs its newspaper farther away than a flat face does. dx, dy, dz and dp move the thing and lift the chin, and ex, ey, ez and wide are for the hand that goes up to the face.
const NONE = [0, 0, 0, 0, 0, 0, 0, 0];
export function act(kind, { q, k, t, sit, busy, walking, T, mouth, id, yaw = 0 }) {
  const [dx, dy, dz, dp, ex, ey, ez, wide] = FIT[id]?.[kind] || NONE, lap = (sit ? 0.095 : 0.05) + dy, X = (sit ? 0.32 : 0.29) + dx;
  // a place beside the face goes round with it when the head turns
  const cy_ = Math.cos(yaw), sy_ = s(yaw), round = ([x, y, z]) => [x * cy_ - z * sy_, y, x * sy_ + z * cy_], swing = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u + (i === 1 ? 0 : i ? 1 : 0.6) * wide * s(u * Math.PI));
  const put = (b, set, i, x, y, z, rx = 0, ry = 0, rz = 0) => set(b[i], b[0], x, y, z, rx, ry, rz), off = (b, ...l) => l.forEach((i) => b[i].makeScale(0, 0, 0));
  if (kind === 'landline') {
    // the phone rests, gets picked up, there is a long chat, and then it goes down again
    const c = (k / 26) % 1, up = walking ? 0 : Math.min(1, Math.max(0, Math.min((c - 0.12) * 14, (0.92 - c) * 14))), u = up * up * (3 - 2 * up), ear = round([0.06 + ex, T + 0.17 + ey, 0.3 + ez]), rest = [X - 0.05, lap + 0.215, 0.0];
    q.a[0] = sit ? [X, lap + 0.05, -0.17] : [X + 0.02, lap - 0.045, -0.04]; q.a[1] = c > 0.06 && c < 0.98 && !walking ? swing(rest, ear, u) : sit ? [X, lap + 0.05, 0.17] : [X - 0.02, lap - 0.045, 0.07];
    if (up >= 1) { q.hr = 0.08; q.hp = s(k * 1.4) * 0.025; q.hy = s(k * 0.3) * 0.1 - 0.06; if (sit && s(k * 0.45) > 0.55) q.a[0] = [0.4, 0.34 + s(k * 4) * 0.03, -0.24]; }
    q.place = ({ b, set, hand, mix }) => { put(b, set, 10, X, lap, 0); set(M[0], b[0], X - 0.05, lap + 0.155, 0, 0, 0, 0); set(M[1], b[0], hand[1].x + 0.005 + sy_ * 0.035, hand[1].y, hand[1].z - cy_ * 0.035, 1.3, 0.1 - yaw, 0.15); mix(b[12], M[0], M[1], up); off(b, 13); };
  } else if (kind === 'typewriter') {
    const line = (k / 5.2) % 1, back = line > 0.9, on = busy && sit && s(k * 0.21) > -0.7, tap = (o) => on && !back ? Math.max(0, s(k * 13 + o)) * 0.03 : 0; q.calm = 24;
    if (on) { q.a = [[X - 0.075, lap + 0.15 + tap(0), -0.07 + s(k * 2.3) * 0.03], [X - 0.075, lap + 0.15 + tap(3.14), 0.07 + s(k * 1.9) * 0.03]]; if (back) q.a[1] = [X + 0.08, lap + 0.2, 0.235]; q.hp = -0.4 + dp; q.hy = s(k * 0.4) * 0.04; } else q.a = [[X, lap + 0.03, -0.215], [X, lap + 0.03, 0.215]];
    const z = !on ? 0 : back ? 0.09 - (line - 0.9) * 1.8 : -0.09 + line * 0.2; q.place = ({ b, set }) => { put(b, set, 10, X, lap, 0); put(b, set, 12, X + 0.08, lap + 0.185, z); off(b, 13); };
  } else if (kind === 'paper' || kind === 'book') {
    // now and then the paper comes down for a look around. A long snout looks over it anyway, and its paper is already in its lap
    const big = kind === 'paper', peek = busy && !(big && sit && dy < -0.08) && s(k * 0.33) > 0.72 ? 1 : 0, half = big ? 0.29 : 0.165, y = (big ? 0.34 : 0.32) - peek * (big ? 0.14 : 0.05) - (walking ? 0.12 : 0) + dy, f = walking ? 0.95 : big ? 0.3 : 0.35, ph = (k / 9) % 1, flip = busy && !peek && ph > 0.93 ? s((ph - 0.93) / 0.07 * Math.PI) : 0, x = 0.31 + dx;
    q.a = [[x, y, -half * Math.cos(f)], [x + flip * 0.06, y + flip * 0.04, half * Math.cos(f) - flip * half * 0.45]]; if (busy) { q.hp = peek ? 0 : -0.26 + dp; q.hy = peek ? s(k * 0.45) * 0.35 : s(k * 0.6) * 0.05; }
    // the fold hangs between the two hands, and each page ends in one of them. The whole paper leans back first and opens about the fold after that, or the pages would come apart
    q.place = ({ b, set, hand }) => { const cy = hand[0].y + (big ? 0.1 : 0.05), cx = hand[0].x + half * Math.sin(f); set(M[0], b[0], cx, cy, 0, 0, 0, -0.12 - peek * 0.25); set(b[12], M[0], 0, 0, 0, 0, f, 0); set(b[13], M[0], 0, 0, 0, 0, -f - flip * 0.5, 0); off(b, 10); };
  } else if (kind === 'knitting') {
    const f = busy ? k * 5.5 : 0, y = lap + 0.2, tip = V(X + 0.06, y + 0.12, 0); q.a = [[X - 0.03 + s(f) * 0.014, y + Math.cos(f) * 0.02, -0.11], [X - 0.03 - s(f) * 0.014, y - Math.cos(f) * 0.02, 0.11]]; q.calm = 24; if (busy) { q.hp = -0.46 + dp + s(k * 0.4) * 0.025; q.hy = s(k * 0.31) * 0.03; }
    // each needle runs through its hand to where the two tips meet
    q.place = ({ b, set, hand, aim }) => { put(b, set, 10, X + 0.065, y + 0.085, 0); [[12, 0], [13, 1]].forEach(([i, j]) => { const d = tip.clone().sub(hand[j]).normalize(); aim(i, hand[j].clone().addScaledVector(d, 0.055), d); }); };
  } else if (kind === 'tea') {
    const c = (k / 11) % 1, u = busy ? Math.max(0, Math.min(1, Math.min((c - 0.55) * 9, (0.95 - c) * 9))) : 0, e = u * u * (3 - 2 * u), rest = [0.3 + dx, 0.335 + dy, 0.055 + dz], [mx, my] = mouth, far = Math.sqrt(e), sip = round([mx + 0.045 + ex, T + my - 0.02 + ey, 0.095 + ez]); q.a[0] = [0.29 + dx, 0.235 + dy, -0.06 + dz]; q.a[1] = [rest[0] + (sip[0] - rest[0]) * far + wide * s(e * Math.PI), rest[1] + (sip[1] - rest[1]) * e, rest[2] + (sip[2] - rest[2]) * e]; if (u >= 1) { q.hp = 0.03; q.shut = 0.85; q.hy = 0; } else if (busy) q.hy *= 0.6;
    q.place = ({ b, set, hand }) => { put(b, set, 10, hand[0].x + 0.03, hand[0].y + 0.05, hand[0].z + 0.02); put(b, set, 12, hand[1].x + 0.02 + sy_ * 0.095 * e, hand[1].y + 0.01, hand[1].z - 0.095 + (1 - cy_) * 0.095 * e, 0, 0, u >= 1 ? 0.38 : 0); off(b, 13); };
  } else if (kind === 'fishbowl') {
    const y = lap + (sit ? 0 : 0.02); q.a = [[X + 0.01, y + 0.1, -0.185], [X + 0.01, y + 0.1, 0.185]]; if (busy && s(k * 0.3) > -0.2) { q.hp = -0.38 + dp; q.hy = s(k * 0.4) * 0.05; }
    const a = k * 1.1; q.place = ({ b, set, hand }) => { const cy = (hand[0].y + hand[1].y) / 2 - 0.1, cx = (hand[0].x + hand[1].x) / 2; put(b, set, 10, cx, cy, 0); put(b, set, 12, cx + Math.cos(a) * 0.045, cy + 0.245 + s(k * 1.7) * 0.03, s(a) * 0.045, 0, -a - Math.PI / 2, 0.25); off(b, 13); };
  } else if (kind === 'plant') {
    q.a = [[0.29 + dx, lap + 0.09, -0.155], [0.29 + dx, lap + 0.09, 0.155]]; if (busy) q.hy = s(k * 0.25) * 0.2; q.place = ({ b, set, hand }) => { put(b, set, 10, (hand[0].x + hand[1].x) / 2, (hand[0].y + hand[1].y) / 2 - 0.09, 0); off(b, 12, 13); };
  } else if (kind === 'baguette') {
    q.a[1] = sit ? [0.26 + dx, 0.2 + dy, 0.1 + dz] : [0.24 + dx, 0.14 + dy, 0.15 + dz]; if (sit) q.a[0] = [0.3, 0.12, -0.08]; q.place = ({ b, set, hand }) => { put(b, set, 10, hand[1].x + 0.05, hand[1].y - 0.02, hand[1].z, 0.15, 0, -0.12); off(b, 12, 13); };
  }
}
// A trolley case, for people on their way to a plane. It rolls behind them on two wheels and leans forward until its handle is in the right hand. The front, with the pockets, faces away from them.
const LONG = 1.1, WHEEL = 0.055, H_ = new THREE.Vector3(), plain_ = new THREE.MeshLambertMaterial({ vertexColors: true });
export function trolley(p, col, size = 1) {
  const m = new Model(), t = 0.64 * size, w = 0.44 * size, d = 0.26 * size, D = K, G = C.grey; m.box(d, t, w, col, -d / 2, 0.03, 0, 0.07); for (const e of [-1, 1]) { m.box(d + 0.02, t * 0.98, 0.035, W, -d / 2, 0.036, e * w * 0.3, 0.012); m.box(0.022, LONG - t + 0.02, 0.022, G, -0.045, t, e * 0.09 * size, 0.008); m.add(new THREE.CylinderGeometry(WHEEL, WHEEL, 0.05, 14), D, mat(0, 0, e * w * 0.38, 0, Math.PI / 2)); }
  m.box(0.045, 0.045, 0.24 * size, D, -0.045, LONG - 0.02, 0, 0.018); m.box(0.03, t * 0.3, w * 0.42, col === C.navy ? C.teal : D, -d - 0.004, t * 0.2, 0, 0.012); m.box(0.05, 0.05, 0.2 * size, D, -d * 0.55, t + 0.015, 0, 0.02); m.box(0.012, 0.1, 0.07, C.sun, -0.075, t + 0.02, 0.09 * size, 0.004);   // a label on a string
  const q = m.mesh(plain_); p.mesh.add(q); q.rotation.order = 'YXZ'; q.position.y = WHEEL; p.pull = q; return p;
}
// after every step the case hangs from the hand and stands on its wheels
export function haul(q, grip, torso) { H_.copy(grip).applyMatrix4(torso); const a = Math.acos(Math.min(0.995, Math.max(0.2, (H_.y - WHEEL) / LONG))); q.position.set(H_.x - Math.sin(a) * LONG + 0.045 * Math.cos(a), WHEEL, H_.z); q.rotation.z = -a; }
