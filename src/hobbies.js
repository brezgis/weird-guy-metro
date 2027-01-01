// What people do with their hands. props() models each thing, and act() moves the hands and the thing.
// Bone 10 carries the main object, and 12 and 13 carry the parts that move on their own.
// Everything is placed in the torso's space, where the lap is about y = 0.09 and x = 0.15 to 0.5.
import * as THREE from 'three';
import { C, Model, boxGeo, mat, detail } from './kit.js';
import { FIT } from './fit.js';
import { bands, paint, pattern, sheet, spots } from './paint.js';
const K = '#23294a', W = C.white, s = Math.sin;
export function props(c, { m, box, part, mark, loft }) {
  const p = (...a) => box(10, ...a), q = (...a) => box(12, ...a), n = (...a) => box(13, ...a), col = [C.tomato, C.teal, C.pink, C.sun, C.lilac][(c.id.length + c.body.length + c.body.charCodeAt(1)) % 5], alt = col === C.sun ? C.tomato : C.sun;
  const cyl = (b, r0, r1, h, color, x, y, z, rx = 0) => part(b, new THREE.CylinderGeometry(r1, r0, h, 20), color, x, y, z, rx);
  switch (c.prop) {
    case 'landline': {
      p(0.2, 0.07, 0.25, col, 0, 0.035, 0, 0.03); p(0.13, 0.07, 0.17, col, -0.01, 0.085, 0, 0.03); part(10, pattern(new THREE.CylinderGeometry(0.058, 0.062, 0.02, 20), W, [[spots(Array.from({ length: 9 }, (_, k) => [Math.cos(k * 0.628) * 0.042, 0.01, Math.sin(k * 0.628) * 0.042, 0.0095])), K]], 0.008), W, 0.03, 0.125, 0); cyl(10, 0.024, 0.024, 0.024, col, 0.03, 0.13, 0); for (const e of [-1, 1]) p(0.03, 0.05, 0.03, col, -0.05, 0.13, e * 0.06, 0.012);
      // the receiver lies along z, and a curly cord joins it to the base
      q(0.045, 0.04, 0.2, col, 0, 0.03, 0, 0.018); for (const e of [-1, 1]) q(0.065, 0.055, 0.065, col, 0, 0.0, e * 0.1, 0.025);
      const N = detail.low ? 24 : 110, R = detail.low ? 3 : 5, o = m.p.length / 3, base = [-0.07, 0.04, 0.125], rec = [0, -0.02, 0.1], P = [], P2 = [], w = [];
      for (let i = 0; i <= N; i++) { const u = i / N, a = u * Math.PI * 2 * (detail.low ? 0 : 16), sag = -s(u * Math.PI) * 0.12; for (let j = 0; j < R; j++) { const f = j / R * Math.PI * 2, r = 0.013 + Math.cos(f) * 0.0045, d = [Math.cos(a) * r, s(f) * 0.0045 + sag, s(a) * r]; P.push(base.map((v, k) => v + d[k])); P2.push(rec.map((v, k) => v + d[k])); w.push(u); } }
      const g = new THREE.BufferGeometry(), id = []; g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const A = i * R + j, B = i * R + (j + 1) % R; id.push(A, B, A + R, B, B + R, A + R); } g.setIndex(id); g.computeVertexNormals(); m.add(g, col); mark(10, 12, (y, i) => w[i - o], (i) => P2[i - o]); break; }
    case 'typewriter':
      p(0.26, 0.07, 0.34, col, 0, 0.035, 0, 0.03); p(0.12, 0.1, 0.3, col, 0.07, 0.1, 0, 0.035); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) p(0.026, 0.02, 0.028, W, -0.095 + r * 0.036, 0.077 + r * 0.01, -0.105 + k * 0.035 + (r % 2) * 0.012, 0.009);
      part(12, new THREE.CylinderGeometry(0.026, 0.026, 0.32, 18), K, 0, 0, 0, Math.PI / 2); for (const e of [-1, 1]) q(0.05, 0.05, 0.02, alt, 0, 0, e * 0.17, 0.01); q(0.005, 0.2, 0.2, '#ffffff', 0.025, 0.1, 0, 0.003, 0, -0.18); part(12, sheet(0.196, 0.196, '#ffffff', [0, 1, 2, 3].map((k) => [-0.036 + k * 0.034, -0.065, -0.028 + k * 0.034, 0.065 - (k % 2) * 0.03, '#9aa3b8']), -0.0031, -1), W, 0.025, 0.1, 0, 0, -0.18); break;
    case 'paper':
      for (const e of [-1, 1]) { const b = e < 0 ? 12 : 13; box(b, 0.007, 0.46, 0.303, '#fffaf0', 0, 0, e * 0.1485, 0.002);
        // the front has a headline, and both sides have a picture and columns of text
        for (const f of [-1, 1]) { const G = '#a9afc4', l = [[0.005, 0.003, 0.135, 0.113, f > 0 ? col : C.mint]]; if (f > 0) l.push([0.155, -0.1485, 0.205, 0.1195, K]); for (let k = 0; k < 9; k++) { const y = 0.13 - k * 0.036; l.push([y - 0.0045, -0.116, y + 0.0045, -0.011, G]); if (k > 3) l.push([y - 0.0045, 0.006, y + 0.0045, 0.111, G]); } part(b, sheet(0.455, 0.298, '#fffaf0', l, f * 0.0042, f), W, 0, 0, e * 0.1485); } } break;
    case 'knitting': {
      for (const b of [12, 13]) { part(b, new THREE.CylinderGeometry(0.007, 0.007, 0.34, 8), W, 0, 0, 0); part(b, new THREE.SphereGeometry(0.018, 12, 8), alt, 0, -0.17, 0); }
      const cs = [col, W, alt], low = detail.low;
      // one long knitted strip that hangs down and then lies across the lap. Along it x - y only ever grows, so that is where the stripes are measured
      { const rows = [], turn = 0.05, n = low ? 3 : 7, e = low ? 6 : 12; rows.push([0, 0.04, 0]); rows.push([0, -0.196 + turn, 0]); for (let k = 1; k < n; k++) { const a = k / n * Math.PI / 2; rows.push([turn - Math.cos(a) * turn, -0.196 + turn - s(a) * turn, a]); } rows.push([turn, -0.196, Math.PI / 2], [0.235, -0.196, Math.PI / 2]);
        const P = [], I = []; for (const [x, y, a] of rows) for (let k = 0; k < e; k++) { const t = k / e * Math.PI * 2, w = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.35 * 0.085, d = s(t) * 0.013; P.push(x + Math.cos(a) * d, y + s(a) * d, w); }
        for (let j = 0; j < rows.length - 1; j++) for (let k = 0; k < e; k++) { const a = j * e + k, b = j * e + (k + 1) % e; I.push(a, a + e, b, b, a + e, b + e); } for (const j of [0, rows.length - 1]) for (let k = 1; k < e - 1; k++) I.push(j * e, j * e + (j ? k + 1 : k), j * e + (j ? k : k + 1));
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const at = Array.from({ length: 12 }, (_, k) => -0.004 + k * 0.036); part(10, pattern(g, cs[0], at.map((v, k) => [(x, y) => x - y - v, cs[(k + 1) % 3]])), col, 0, 0, 0); }
      // a ball of wool, wound in three directions
      const wool = [[0, 0.2, 1], [0.8, 0.6, -0.1], [-0.5, 0.8, 0.4]].map((a) => { const l = Math.hypot(...a), [u, v, w] = a.map((q) => q / l); return [(x, y, z) => 0.0055 - Math.abs(x * u + y * v + z * w), alt]; });
      part(10, pattern(new THREE.SphereGeometry(0.077, low ? 10 : 18, low ? 7 : 12), col, low ? [] : wool, 0.016), col, -0.06, -0.15, 0.17); break; }
    case 'tea':
      cyl(10, 0.05, 0.085, 0.018, W, 0, 0.01, 0); cyl(10, 0.087, 0.087, 0.006, col, 0, 0.019, 0); part(12, pattern(new THREE.CylinderGeometry(0.05, 0.03, 0.075, 20), W, bands((x, y) => y, [0.012, 0.027], col, W)), W, 0, 0, 0); cyl(12, 0.044, 0.044, 0.004, '#a8683f', 0, 0.0385, 0); part(12, new THREE.TorusGeometry(0.022, 0.007, 8, 16), W, 0, 0, 0.055, 0, 0, Math.PI / 2); break;
    case 'fishbowl': // the fish likes to look over the rim
      part(10, new THREE.SphereGeometry(0.15, 26, 14, 0, Math.PI * 2, Math.PI * 0.27, Math.PI * 0.73), '#a9e0f2', 0, 0.15, 0); part(10, new THREE.TorusGeometry(0.113, 0.013, 8, 28), W, 0, 0.25, 0, Math.PI / 2); part(10, new THREE.CylinderGeometry(0.112, 0.112, 0.004, 26), '#5bbfe2', 0, 0.238, 0); cyl(10, 0.085, 0.09, 0.025, W, 0, 0.01, 0);
      part(12, pattern(new THREE.SphereGeometry(1, 16, 10).scale(0.064, 0.044, 0.032), C.orange, [...bands((x) => x, [-0.008, 0.014], W, C.orange), [(x, y, z) => 0.009 - Math.hypot(x - 0.038, y - 0.011, Math.abs(z) - 0.024), K]], 0.008), C.orange, 0, 0, 0); q(0.05, 0.075, 0.018, C.orange, -0.075, 0.01, 0, 0.008); q(0.05, 0.035, 0.014, C.orange, 0, 0.052, 0, 0.006); break;
    case 'book': for (const e of [-1, 1]) { const b = e < 0 ? 12 : 13; box(b, 0.016, 0.23, 0.17, col, 0.012, 0, e * 0.085, 0.006); box(b, 0.014, 0.21, 0.155, W, 0, 0, e * 0.08, 0.005); part(b, sheet(0.2, 0.145, W, Array.from({ length: 6 }, (_, k) => [0.0715 - k * 0.028, -0.053, 0.0785 - k * 0.028, 0.057, '#a9afc4']), -0.0073, -1), W, 0, 0, e * 0.08); } break;
    case 'baguette': part(10, pattern(new THREE.CapsuleGeometry(0.052, 0.62, 4, 12, 8), '#e3a04d', [[(x, y, z) => { if (x < 0.01) return -1; const v = y + 0.02 + z * 0.9, k = Math.max(-2, Math.min(2, Math.round(v / 0.115))); return (1 - Math.hypot((v - k * 0.115) / 0.02, z / 0.042)) * 0.02; }, '#ffdf9f']], 0.026), W, 0, 0.22, 0); p(0.14, 0.3, 0.14, W, 0, 0.02, 0, 0.04); break;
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
  const m = new Model(), t = 0.64 * size, w = 0.44 * size, d = 0.26 * size, D = K, G = C.grey; paint(m, pattern(boxGeo(d, t, w, 0.07, 2), col, bands((x, y, z) => z, [-w * 0.3 - 0.018, -w * 0.3 + 0.018, w * 0.3 - 0.018, w * 0.3 + 0.018], W, col)), mat(-d / 2, 0.03 + t / 2, 0)); for (const e of [-1, 1]) { m.box(0.022, LONG - t + 0.02, 0.022, G, -0.045, t, e * 0.09 * size, 0.008); m.add(new THREE.CylinderGeometry(WHEEL, WHEEL, 0.05, 14), D, mat(0, 0, e * w * 0.38, 0, Math.PI / 2)); }
  m.box(0.045, 0.045, 0.24 * size, D, -0.045, LONG - 0.02, 0, 0.018); m.box(0.03, t * 0.3, w * 0.42, col === C.navy ? C.teal : D, -d - 0.004, t * 0.2, 0, 0.012); m.box(0.05, 0.05, 0.2 * size, D, -d * 0.55, t + 0.015, 0, 0.02); m.box(0.012, 0.1, 0.07, C.sun, -0.075, t + 0.02, 0.09 * size, 0.004);   // a label on a string
  const q = m.mesh(plain_); p.mesh.add(q); q.rotation.order = 'YXZ'; q.position.y = WHEEL; p.pull = q; return p;
}
// after every step the case hangs from the hand and stands on its wheels
export function haul(q, grip, torso) { H_.copy(grip).applyMatrix4(torso); const a = Math.acos(Math.min(0.995, Math.max(0.2, (H_.y - WHEEL) / LONG))); q.position.set(H_.x - Math.sin(a) * LONG + 0.045 * Math.cos(a), WHEEL, H_.z); q.rotation.z = -a; }
