// The passengers. Proportions follow Anna's drawing: half the height is leg, there is no neck, the shoulders
// slope straight down from the head, and all four limbs are long, thin noodles that bend without joints. Hands match the head and feet get shoes,
// so everybody reads as one creature in clothes and not as a person in a mask.
// Local frame: x forward, y up, z right, standing on y = 0. Every person is one mesh with rigid parts.
import * as THREE from 'three';
import { EYE, lightUniforms } from './light.js';
import { STICK } from './stick.js';
import { C, Model, boxGeo, softBox, mat, detail } from './kit.js';
import { props, act, haul } from './hobbies.js';
import { arc, bands, line, oval, paint, pattern, spots, strokes } from './paint.js';
export const CAST = [
  { id: 'frog', body: C.tomato, head: '#6fce5a', leg: 1.24, prop: 'landline', line: 'I like the wet part of the ride.' },
  { id: 'rabbit', body: C.teal, head: '#fff3ea', leg: 1.20, prop: 'book', line: 'I have read this page nine times.' },
  { id: 'crocodile', body: C.pink, head: '#3fae7c', leg: 1.27, prop: 'baguette', line: 'This bread is for a friend.' },
  { id: 'cat', body: C.sun, head: '#6a6f9e', leg: 1.18, prop: 'sleep', line: 'I missed my stop on Tuesday.' },
  { id: 'elephant', body: C.orange, head: '#9db4dc', leg: 1.15, prop: 'paper', line: 'I packed my own trunk.' },
  { id: 'goose', body: C.blue, head: '#fffaf0', leg: 1.29, prop: 'knitting', line: 'It is not Sunday, but I am riding free.' },
  { id: 'bear', body: C.lilac, head: '#a8683f', leg: 1.13, prop: 'plant', line: 'The plant wanted to see the river.' },
  { id: 'pig', body: '#4fbf7a', head: '#ffa9b8', leg: 1.16, prop: 'landline', line: 'My soup has a lid, thank you.' },
  { id: 'fox', body: C.navy, head: '#ff8a3c', leg: 1.25, prop: 'paper', line: 'I only came for the tunnel.' },
  { id: 'moose', body: '#ffb02e', head: '#8f5b3c', leg: 1.22, prop: 'tea', line: 'I always duck for the doors.' },
  { id: 'koala', body: '#f0609a', head: '#b4bccf', leg: 1.15, prop: 'sleep', line: 'Please wake me at Upper Kettle.' },
  { id: 'giraffe', body: '#28b8d5', head: '#ffd257', leg: 1.33, prop: 'baguette', line: 'The ceiling and I have an understanding.' },
  { id: 'bird', body: '#8a6bd8', head: '#ff5d4d', leg: 1.22, prop: 'typewriter', line: 'I could have flown, but I like the seats.' },
  { id: 'fish', body: '#ff9a3c', head: '#3aa7e8', leg: 1.18, prop: 'typewriter', line: 'That glass tunnel is my old street.' },
  { id: 'dog', body: '#e8503a', head: '#e9b77a', leg: 1.2, prop: 'paper', line: 'Is this the stop? Is this one the stop?' },
  { id: 'capybara', body: '#19aaa0', head: '#a9744a', leg: 1.1, prop: 'sleep', line: 'I am in no hurry at all.' },
  { id: 'snail', body: '#5b7be8', head: '#ffd9a0', leg: 1.16, prop: 'knitting', line: 'I left home on Thursday.' },
  { id: 'turtle', body: '#ff94ac', head: '#7cc95e', leg: 1.08, prop: 'knitting', line: 'This is very fast for me.' },
  { id: 'octopus', body: '#ffc53a', head: '#e0609a', leg: 1.2, prop: 'typewriter', line: 'I only needed two of my arms today.' },
  { id: 'axolotl', body: '#19aaa0', head: '#ffb3c4', leg: 1.16, prop: 'landline', line: 'I am smiling because my face does that.' },
  { id: 'owl', body: '#ff8a3c', head: '#8a6a52', leg: 1.12, prop: 'book', line: 'I usually take the night train.' },
  { id: 'shark', body: '#ffe08a', head: '#6f8fb5', leg: 1.24, prop: 'baguette', line: 'I am on a mostly bread diet.' },
  { id: 'hedgehog', body: '#4fbf7a', head: '#ffe0bd', leg: 1.06, prop: 'tea', line: 'You can sit here if you are careful.' },
  { id: 'moth', body: '#b596ea', head: '#f3e2c4', leg: 1.18, prop: 'fishbowl', line: 'These lamps are the best part.' },
  { id: 'shrimp', body: '#3f7fe0', head: '#ff8f6b', leg: 1.22, prop: 'landline', line: 'Hello, brother. Mother says you should call.' },
  { id: 'toucan', body: '#f4513b', head: '#2b2f4f', leg: 1.2, prop: 'plant', line: 'My beak has its own ticket.' },
  { id: 'mole', body: C.sun, head: '#5d5468', leg: 1.05, prop: 'tea', line: 'I dug this bit.' },
];
// other coats for the same animals
const COATS = { frog: ['#ffb02e', '#4aa8e8', '#e85a7a'], rabbit: ['#c9a27c', '#8d93ad', '#f7c6d2'], crocodile: ['#8ac24a', '#4f8fc0'], cat: ['#ff9d4a', '#fff3e4', '#3a3d5c'], elephant: ['#e8a6c0', '#8fb8a8'], goose: ['#c8b49a', '#9aa3b8'], bear: ['#fff3e4', '#3f3a4e', '#d9975a'], pig: ['#f2c49b', '#8a7f8f'], fox: ['#e9e4ea', '#c4502e'], moose: ['#6b4a3a', '#b98256'], koala: ['#9a90c0', '#c8b8a8'], giraffe: ['#ffb877', '#f3e08a'], bird: ['#3fa8f0', '#ffd23f', '#58c274'], fish: ['#ff7a4a', '#b07be8', '#ffd23f'], dog: ['#fff3e4', '#8a5b3c', '#5a5f7c'], capybara: ['#c08a55', '#7d5a48'], snail: ['#c9e29a', '#ffc0b0'], turtle: ['#5fb8a0', '#b8cf5a'], octopus: ['#7a6be0', '#ff8a3c'], axolotl: ['#c9b6f2', '#fff0c8', '#5a5a78'], owl: ['#fff3e4', '#b07a4a'], shark: ['#8fc4d8', '#5a6488'], hedgehog: ['#f2c49b', '#fff3e4'], moth: ['#bfe0b0', '#e8b8d0'], shrimp: ['#ffb0a0', '#8fd0e8'], toucan: ['#3a4a8a', '#fff3e4'], mole: ['#5a5672', '#96786a'] };
export const who = (id) => CAST.find((c) => c.id === id);
// a new stranger of the same kind: another coat, another outfit, another height
export function stranger(c, r) { const head = r.pick([c.head, ...(COATS[c.id] || [])]); return { ...c, head, body: r.pick([C.tomato, C.teal, C.sun, C.lilac, C.pink, C.orange, C.blue, C.navy, '#4fbf7a', '#28b8d5', '#f0609a', '#fff3e4'].filter((q) => q !== head)), leg: c.leg + r.range(-0.09, 0.07), wear: r.pick([null, 'stripes', 'scarf', 'socks', 'tie', 'bag', 'shorts']), trim: r.pick([C.white, C.sun, C.tomato, C.navy, C.mint, C.pink]), shoe: r.pick([C.navy, C.tomato, C.white, C.brown, C.sun, C.teal]), prop: r() < 0.2 ? null : r() < 0.4 ? c.prop : r.pick(['landline', 'typewriter', 'paper', 'knitting', 'tea', 'fishbowl', 'book', 'sleep', 'baguette']) }; }
export const NB = 16, T = 0.54, UP = 0.4, LOW = 0.4;                  // bones, torso, upper arm, forearm
const taper = (d, h, w, b, td, tw) => { const g = boxGeo(d, h, w, Math.min(b * 1.9, d * 0.48, h * 0.48, w * 0.48), 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + h / 2) / h; p.setX(i, p.getX(i) * (1 + (td / d - 1) * k)); p.setZ(i, p.getZ(i) * (1 + (tw / w - 1) * k)); } return g; };
// a smooth sleeve along y. rings are [y, depth radius, width radius], from the bottom up, with a round cap at each open end
function loft(rings, seg = 16, caps = [1, 1]) {
  if (detail.low) { seg = 7; if (rings.length > 6) rings = rings.filter((_, i) => i % 2 === 0 || i === rings.length - 1); }
  const R = [], cap = (r, dir) => { for (let k = 1; k <= 3; k++) { const a = k / 3 * Math.PI / 2, c = Math.max(0.001, Math.cos(a)); R.push([r[0] + dir * Math.sin(a) * Math.min(r[1], r[2]), r[1] * c, r[2] * c]); } };
  if (caps[0]) { cap(rings[0], -1); R.reverse(); } R.push(...rings); if (caps[1]) cap(rings[rings.length - 1], 1);
  const p = [], i = []; for (const [y, d, w] of R) for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2; p.push(Math.cos(a) * d, y, Math.sin(a) * w); }
  for (let j = 0; j < R.length - 1; j++) for (let k = 0; k < seg; k++) { const a = j * seg + k, b = j * seg + (k + 1) % seg, c = a + seg, d = b + seg; i.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); g.computeVertexNormals(); return g;
}
const mixer = (keys) => (y) => { if (y <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (y <= keys[i][0]) { const a = keys[i - 1], b = keys[i], k = (y - a[0]) / (b[0] - a[0]), s = k * k * (3 - 2 * k); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * s); } return keys[keys.length - 1].slice(1); };
const span = (a, b, n, fn, grow = 0) => Array.from({ length: n + 1 }, (_, k) => { const y = a + (b - a) * k / n, r = fn(y); return [y, r[0] + grow, r[1] + grow]; });
// what is printed on that shirt, drawn on the chest. z runs from left to right for somebody in a mirror
const chest = (x, y, z) => x > 0 ? [z, y] : [9, 9], SHRIMP = (() => {
  const X0 = 0.004, Y0 = 0.318, R = 0.04, tail = -2.5, head = 1.15, turn = (x, y) => { const a = Math.atan2(y - Y0, x - X0); return a > head + 0.5 ? a - Math.PI * 2 : a; };
  // the body is a fat curl that gets thinner towards the tail
  const shell = (x, y, z) => { const [u, v] = chest(x, y, z), a = turn(u, v), k = Math.max(0, Math.min(1, (a - tail) / (head - tail))), e = tail + (head - tail) * k, w = 0.008 + 0.0125 * Math.sqrt(k); return w - Math.hypot(u - X0 - Math.cos(e) * R, v - Y0 - Math.sin(e) * R); };
  const ribs = (x, y, z) => { const [u, v] = chest(x, y, z), a = turn(u, v); return Math.min(shell(x, y, z) , (0.085 - Math.abs(((a + 2.35) / 0.55 % 1 + 1) % 1 - 0.5) * 0.55) * R, (0.45 - a) * R); };
  const at = (a, r) => [X0 + Math.cos(a) * r, Y0 + Math.sin(a) * r], legs = [-1.5, -1.05, -0.6, -0.15, 0.3].flatMap((a) => line(at(a, R - 0.008), at(a + 0.12, R - 0.03)));
  const nose = at(head, R), feelers = [...line(nose, [nose[0] - 0.03, nose[1] + 0.022], [nose[0] - 0.06, nose[1] + 0.014]), ...line(nose, [nose[0] - 0.035, nose[1] + 0.008], [nose[0] - 0.062, nose[1] - 0.008])], t = at(tail, R), fan = [...line(t, [t[0] - 0.016, t[1] + 0.02]), ...line(t, [t[0] - 0.024, t[1] + 0.008])], e = at(0.98, R + 0.005);
  const H = 0.046, L = { S: [...arc(0.012, 0.0345, 0.0115, 0.5, Math.PI * 1.5, 8), ...arc(0.012, 0.0115, 0.0115, Math.PI / 2, -Math.PI + 0.5, 8)], H: [[0, 0, 0, H], [0.023, 0, 0.023, H], [0, H / 2, 0.023, H / 2]], R: [[0, 0, 0, H], [0, H, 0.011, H], [0, 0.021, 0.011, 0.021], ...arc(0.011, 0.0335, 0.0125, Math.PI / 2, -Math.PI / 2, 8), [0.01, 0.021, 0.023, 0]], I: [[0, 0, 0, H]], M: line([0, 0], [0, H], [0.0155, 0.016], [0.031, H], [0.031, 0]), P: [[0, 0, 0, H], [0, H, 0.011, H], [0, 0.02, 0.011, 0.02], ...arc(0.011, 0.033, 0.013, Math.PI / 2, -Math.PI / 2, 8)] }, word = []; let z = -0.085;
  for (const q of 'SHRIMP') { for (const [a, b, d, f] of L[q]) word.push([z + a, 0.168 + b, z + d, 0.168 + f]); z += { I: 0.0, M: 0.031 }[q] ?? 0.0235; z += 0.0125; }
  return [[strokes([...legs, ...feelers], 0.004, chest), '#e2583a'], [strokes(fan, 0.012, chest), '#ff7a55'], [shell, '#ff7a55'], [ribs, '#ffc0a6'], [strokes([[...e, ...e]], 0.0095, chest), C.navy], [strokes(word, 0.0072, chest), C.navy]];
})();
const cut = new Map();
function build(c, S) {
  let n1 = 0; const nudge = STICK[c.id] || {};
  const m = new Model(), bones = [], bone2 = [], pos2 = [];
  const mark = (b, b2 = b, weight = null, shift = null) => { const P = m.p; for (let i = bones.length; i < P.length / 3; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; bones.push(b); if (weight) { bone2.push(b2, weight(y, i)); if (typeof shift === 'function') pos2.push(...shift(i)); else pos2.push(x + shift[0], y + shift[1], z + shift[2]); } else { bone2.push(b, 0); pos2.push(x, y, z); } } };
  const part = (b, g, col, x, y, z, rx = 0, rz = 0, ry = 0) => { if (b === 1) { const o = nudge[n1++]; if (o) { x += o[0]; y += o[1]; z += o[2]; } } const at = mat(x, y, z, ry, rx, rz); if (Array.isArray(g)) paint(m, g, at); else m.add(g, col, at); mark(b); };
  const box = (b, d, h, w, col, x, y, z, r = 0.05, rx = 0, rz = 0) => { const s = Math.min(d, h, w); part(b, softBox(d, h, w, Math.min(r * 1.9, s * 0.49), Math.max(d, h, w) < 0.17 ? 1 : 2), col, x, y, z, rx, rz); };
  const leg = c.leg / 2, B = c.body, X = c.trim, SKIN = c.id === 'mole' ? '#ff9fb0' : c.head;   // a mole has bare pink paws

  // one bendy piece per limb: the lower half follows the second bone, and the middle blends
  const bend = (b, len, g, col) => { if (Array.isArray(g)) paint(m, g); else m.add(g, col); mark(b, b + 1, (y) => { const k = Math.max(0, Math.min(1, (-len + 0.13 - y) / 0.26)); return k * k * (3 - 2 * k); }, [0, len, 0]); };
  const torso = mixer([[-0.04, 0.1, 0.125], [0.12, 0.115, 0.14], [0.3, 0.098, 0.125], [0.44, 0.078, 0.1], [T, 0.06, 0.066]]);
  // a striped jumper has its stripes knitted in, right down the sleeves
  const up = (x, y) => y, rows = (a, b, step, w) => { const l = []; for (let y = a; y < b; y += step) l.push(y, y + w); return l; }, knit = c.wear === 'stripes';
  const body = loft(span(-0.02, T, 9, torso), 18); if (knit) paint(m, pattern(body, B, bands(up, rows(0.06, T - 0.08, 0.1, 0.045), X, B))); else m.add(body, B); mark(0);
  const arm = mixer([[-UP - LOW, 0.05, 0.05], [-UP - LOW + 0.12, 0.036, 0.036], [-UP, 0.038, 0.038], [-0.15, 0.044, 0.044], [0, 0.05, 0.05]]), shin = mixer([[-2 * leg, 0.04, 0.04], [-leg, 0.047, 0.047], [-0.2, 0.06, 0.06], [0, 0.076, 0.07]]);
  for (const s of [-1, 1]) {
    const o = s < 0 ? 2 : 4, q = s < 0 ? 6 : 8;
    const sleeve = loft(span(-UP - LOW + 0.1, 0, 11, arm), 11); bend(o, UP, knit ? pattern(sleeve, B, bands(up, rows(-UP - LOW + 0.2, -0.06, 0.1, 0.045), X, B)) : sleeve, B); bend(o, UP, loft(span(-UP - LOW + 0.085, -UP - LOW + 0.125, 1, arm, 0.009), 11), X || B);
    part(o + 1, boxGeo(0.105, 0.15, 0.115, 0.05, 3), SKIN, 0, -LOW + 0.015, 0); part(o + 1, boxGeo(0.05, 0.085, 0.045, 0.022, 2), SKIN, 0.055, -LOW + 0.045, 0, 0, 0.5);
    const hose = loft(span(-2 * leg + 0.06, 0, 11, shin), 12); bend(q, leg, c.wear === 'socks' ? pattern(hose, B, bands(up, rows(-2 * leg + 0.11, -2 * leg + 0.31, 0.07, 0.035), X, B)) : hose, B); part(s < 0 ? 14 : 15, boxGeo(0.21, 0.09, 0.115, 0.044, 3), c.shoe || (B === C.navy ? C.tomato : C.navy), 0.045, 0.045, 0);
    if (c.wear === 'shorts') bend(q, leg, loft(span(-leg * 0.72, 0, 8, shin, 0.018), 12), X);
  }
  const wrap = (a, b, col, g = 0.006) => { m.add(loft(span(a, b, Math.max(2, Math.round((b - a) / 0.05)), torso, g), 18), col); mark(0); };
  if (c.wear === 'shorts') wrap(-0.02, 0.07, X, 0.012);
  // a white T-shirt with a picture of a shrimp on it, which says SHRIMP
  if (c.wear === 'shrimp') { for (const b of [2, 4]) bend(b, UP, loft(span(-0.17, 0.005, 4, arm, 0.017), 12), C.white);
    const shirt = loft(span(0.0, T - 0.035, 10, torso, 0.014), 24, [0, 1]); paint(m, detail.low ? [[shirt, C.white]] : pattern(shirt, C.white, SHRIMP, 0.006)); mark(0); }
  if (c.wear === 'scarf') { wrap(T - 0.08, T - 0.02, X, 0.022); box(0, 0.035, 0.26, 0.075, X, 0.115, T - 0.2, 0.04, 0.018); }
  if (c.wear === 'tie') { box(0, 0.03, 0.05, 0.05, X, 0.082, T - 0.06, 0, 0.015, 0, 0.2); box(0, 0.022, 0.27, 0.06, X, 0.111, T - 0.23, 0, 0.012, 0, 0.1); }
  if (c.wear === 'bag') { box(0, 0.14, 0.3, 0.23, X, -0.15, 0.27, 0, 0.05); for (const s of [-1, 1]) box(0, 0.2, 0.3, 0.028, X, 0.012, 0.3, s * 0.075, 0.012); }
  // heads
  const H = c.head, W = C.white, K = '#23294a', h = (...a) => { const s = S; box(1, a[0] * s, a[1] * s, a[2] * s, a[3], a[4] * s, a[5] * s, a[6] * s, (a[7] ?? 0.05) * s, a[8], a[9]); };
  // everybody of one kind shares the cut pieces, whatever their coat: null stands for its colour
  const same = (col, make) => { const k = `${c.id} ${n1} ${S} ${detail.low}`; let l = cut.get(k); if (!l) cut.set(k, l = make()); return l.map(([g, ink]) => [g, ink ?? col]); };
  // a pattern on a piece of the head, measured from the middle of that piece.
  const big = (l) => l.map(([f, col]) => [(x, y, z) => f(x / S, y / S, z / S) * S, col]), inked = (l, d, hh, w, col, x, y, z, b = 0.05, rx, rz, fine = 0.03) => part(1, same(col, () => pattern(boxGeo(d * S, hh * S, w * S, Math.min(b * 1.9, Math.min(d, hh, w) * 0.49) * S, 2), null, big(l), fine * S)), col, x * S, y * S, z * S, rx, rz);
  // the same on a round, flat shape: ears and wings
  const petal = (l, d, hh, w, col, x, y, z, rx, rz) => part(1, same(col, () => pattern(new THREE.SphereGeometry(1, detail.low ? 9 : 18, detail.low ? 6 : 12).rotateZ(Math.PI / 2).scale(d / 2 * S, hh / 2 * S, w / 2 * S), null, big(l), 0.04 * S)), col, x * S, y * S, z * S, rx, rz);
  const skull = (col = H, d = 0.36, y = 0.38, w = 0.42, l = null) => { const g = taper(d * 0.86 * S, y * S, w * 0.82 * S, 0.09 * S, d * S, w * S), up_ = (y / 2 - 0.01) * S; part(1, l ? same(col, () => pattern(g, null, big(l.map(([f, ink]) => [(a, b, e) => f(a, b + y / 2 - 0.01, e), ink])), 0.03 * S)) : g, col, 0, up_, 0); };
  const soft = (d, hh, w, col, x, y, z) => part(1, new THREE.SphereGeometry(1, detail.low ? 5 : 10, detail.low ? 3 : 6).scale(d / 2 * S, hh / 2 * S, w / 2 * S), col, x * S, y * S, z * S);
  let lid = null; const cheek = new THREE.Color(H).lerp(new THREE.Color('#ff6f7d'), 0.42).getStyle(), shade = new THREE.Color(H).multiplyScalar(0.86).getStyle();
  const eyes = (x, y, z, s = 0.1, _ = 0, blush = 1) => { s = Math.max(0.062, s * 0.74); lid = (y + s * 0.62) * S; for (const e of [-1, 1]) { const o = nudge[n1] || [0, 0, 0]; inked([[oval(s * 0.24, s * 0.13, s * 0.19, s * 0.165), W]], 0.036, s * 1.14, s * 0.84, K, x + 0.012, y, e * z, 0.04, 0, 0, 0.016); if (blush) soft(0.022, 0.044, 0.07, cheek, x + 0.004, y - s * 1.05, e * (z + 0.03));
    const g = boxGeo(0.052 * S, s * 1.3 * S, s * 1.06 * S, 0.02 * S, 1); m.add(g, shade, mat((x + 0.014) * S + o[0], -s * 0.65 * S, e * z * S + o[2])); mark(11); } };
  // one bent line
  const smile = (x, y, w = 0.09) => { const n = detail.low ? 3 : 8, l = Array.from({ length: n + 1 }, (_, k) => { const u = k / n * 2 - 1; return new THREE.Vector3(0, u * u * w * 0.13 * S, u * w * 0.52 * S); }), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), n, 0.0068 * S, detail.low ? 3 : 5); part(1, g, '#7a3d4c', x * S, y * S, 0); };
  if (c.id === 'frog') { skull(H, 0.36, 0.3, 0.46); for (const e of [-1, 1]) h(0.17, 0.17, 0.16, H, 0.06, 0.34, e * 0.14, 0.05); eyes(0.15, 0.35, 0.14, 0.12, 0, 0); smile(0.185, 0.12, 0.26); }
  if (c.id === 'rabbit') { skull(); for (const e of [-1, 1]) { inked([[oval(-0.01, 0, 0.175, 0.036), C.pink]], 0.08, 0.44, 0.12, H, -0.02, 0.56, e * 0.11, 0.04, e * 0.12, e > 0 ? 0 : 0.1); } eyes(0.17, 0.23, 0.11); h(0.05, 0.04, 0.06, C.pink, 0.19, 0.15, 0, 0.015); h(0.03, 0.08, 0.075, W, 0.18, 0.05, 0, 0.012);  }
  if (c.id === 'crocodile') { skull(H, 0.32, 0.3, 0.38); h(0.42, 0.11, 0.3, H, 0.3, 0.14, 0, 0.04); h(0.38, 0.07, 0.27, '#8fe0b0', 0.28, 0.045, 0, 0.025); for (let k = 0; k < 4; k++) for (const e of [-1, 1]) h(0.03, 0.03, 0.02, W, 0.2 + k * 0.085, 0.085, e * 0.145, 0.008); for (const e of [-1, 1]) { h(0.13, 0.13, 0.13, H, 0.08, 0.32, e * 0.11, 0.04); h(0.04, 0.03, 0.04, K, 0.48, 0.2, e * 0.06, 0.01); } eyes(0.15, 0.33, 0.11, 0.09, 0, 0); for (let k = 0; k < 3; k++) h(0.07, 0.07, 0.07, '#2c8a60', -0.04 - k * 0.07, 0.31 - k * 0.07, 0, 0.02, 0, 0.7); }
  if (c.id === 'cat') { skull(); for (const e of [-1, 1]) { inked([[oval(0.005, 0, 0.052, 0.04), C.pink]], 0.09, 0.15, 0.13, H, 0, 0.42, e * 0.14, 0.035, e * 0.25); for (const k of [-1, 1]) h(0.012, 0.012, 0.15, W, 0.17, 0.12 + k * 0.022, e * 0.2, 0.004, e * k * 0.14); } eyes(0.17, 0.23, 0.1, 0.11); h(0.06, 0.07, 0.15, W, 0.17, 0.11, 0, 0.025); h(0.04, 0.03, 0.05, C.pink, 0.2, 0.145, 0, 0.012); smile(0.21, 0.09, 0.07); }
  if (c.id === 'elephant') { skull(); for (const e of [-1, 1]) { petal([[oval(-0.01, 0, 0.115, 0.095), C.pink]], 0.08, 0.36, 0.32, H, -0.04, 0.21, e * 0.31); h(0.12, 0.04, 0.04, W, 0.2, 0.05, e * 0.11, 0.015); } eyes(0.17, 0.25, 0.12, 0.09); h(0.13, 0.17, 0.12, H, 0.2, 0.1, 0, 0.04); h(0.11, 0.17, 0.105, H, 0.24, -0.02, 0, 0.035, 0, 0.25); h(0.1, 0.14, 0.095, H, 0.3, -0.12, 0, 0.03, 0, 0.7);  }
  if (c.id === 'goose') { part(1, taper(0.2, 0.34, 0.2, 0.06, 0.17, 0.17), H, 0, 0.14, 0); h(0.3, 0.27, 0.3, H, 0.03, 0.4, 0, 0.08); h(0.2, 0.05, 0.17, C.orange, 0.25, 0.38, 0, 0.02); h(0.16, 0.035, 0.14, '#e8702a', 0.23, 0.335, 0, 0.012); eyes(0.17, 0.46, 0.09, 0.085, 0, 0); for (const e of [-1, 0, 1]) h(0.03, 0.1, 0.03, H, -0.02, 0.56, e * 0.04, 0.01, e * 0.4); }
  if (c.id === 'bear') { skull(); for (const e of [-1, 1]) { petal([[oval(0.005, 0, 0.044, 0.044), '#e0a467']], 0.09, 0.16, 0.16, H, -0.02, 0.4, e * 0.165); } eyes(0.17, 0.25, 0.11, 0.08); h(0.12, 0.13, 0.18, '#e0a467', 0.2, 0.12, 0, 0.04); h(0.05, 0.05, 0.08, K, 0.26, 0.165, 0, 0.018); smile(0.262, 0.1, 0.07); }
  if (c.id === 'pig') { skull(); for (const e of [-1, 1]) { h(0.05, 0.13, 0.13, '#ff8aa0', 0.04, 0.38, e * 0.15, 0.03, e * 0.3, -0.5); } eyes(0.17, 0.25, 0.11, 0.085); inked([-1, 1].map((e) => [oval(0, e * 0.032, 0.028, 0.017), '#d95c78']), 0.1, 0.11, 0.15, '#ff8aa0', 0.21, 0.14, 0, 0.035, 0, 0, 0.014); smile(0.182, 0.045, 0.1); }
  if (c.id === 'fox') { skull(H, 0.36, 0.38, 0.42, [[spots([[0.15, 0.07, -0.16, 0.085], [0.15, 0.07, 0.16, 0.085]]), W]]); for (const e of [-1, 1]) { inked([[(a, b) => b - 0.045, K]], 0.08, 0.2, 0.13, H, 0, 0.44, e * 0.14, 0.03, e * 0.15); } eyes(0.17, 0.24, 0.1, 0.09); h(0.18, 0.09, 0.12, H, 0.23, 0.13, 0, 0.03); h(0.15, 0.04, 0.1, W, 0.22, 0.07, 0, 0.015); h(0.05, 0.05, 0.06, K, 0.33, 0.155, 0, 0.018);  }
  if (c.id === 'moose') { part(1, taper(0.3, 0.4, 0.34, 0.08, 0.32, 0.32), H, 0, 0.2, 0); inked([-1, 1].map((e) => [oval(0.04, e * 0.065, 0.022, 0.025), K]), 0.2, 0.2, 0.27, '#b07a55', 0.2, 0.1, 0, 0.06, 0, 0, 0.018); for (const e of [-1, 1]) { h(0.05, 0.08, 0.16, H, -0.02, 0.32, e * 0.22, 0.02, e * -0.3); h(0.05, 0.05, 0.2, '#f1cf9a', -0.03, 0.42, e * 0.18, 0.018, e * -0.3); h(0.05, 0.12, 0.2, '#f1cf9a', -0.03, 0.5, e * 0.33, 0.03); for (const k of [0, 1, 2]) h(0.045, 0.11, 0.045, '#f1cf9a', -0.03, 0.59, e * (0.26 + k * 0.07), 0.015); } eyes(0.15, 0.31, 0.1, 0.09, 0, 0); smile(0.303, 0.06, 0.12); }
  if (c.id === 'koala') { skull(); for (const e of [-1, 1]) { petal([[oval(-0.005, 0, 0.07, 0.065), W]], 0.1, 0.25, 0.23, H, -0.02, 0.32, e * 0.255); } eyes(0.17, 0.24, 0.12, 0.085); h(0.07, 0.15, 0.1, K, 0.19, 0.17, 0, 0.035); smile(0.182, 0.06, 0.08); }
  if (c.id === 'giraffe') { const Y = '#e08a32'; part(1, pattern(taper(0.18, 0.4, 0.17, 0.05, 0.16, 0.15), H, [[spots([[0.02, -0.08, 0.09, 0.05], [-0.04, 0.03, 0.085, 0.045], [0.01, 0.05, -0.085, 0.052], [-0.03, -0.07, -0.085, 0.042], [0.09, -0.01, 0.02, 0.04], [-0.09, 0.04, 0, 0.045], [-0.09, -0.07, 0.01, 0.04]]), Y]], 0.025), H, 0, 0.17, 0); inked([[spots([[-0.1, 0, 0.14, 0.055], [-0.02, -0.07, 0.14, 0.036], [-0.01, 0.045, -0.14, 0.05], [-0.1, -0.04, -0.14, 0.04], [-0.16, 0.03, 0, 0.055]]), Y]], 0.32, 0.25, 0.28, H, 0.04, 0.44, 0, 0.07); inked([-1, 1].map((e) => [oval(0.03, e * 0.055, 0.016, 0.017), K]), 0.17, 0.15, 0.22, '#fff0c0', 0.24, 0.4, 0, 0.045, 0, 0, 0.014); for (const e of [-1, 1]) { h(0.04, 0.14, 0.04, H, -0.02, 0.62, e * 0.07, 0.012); h(0.07, 0.06, 0.07, C.brown, -0.02, 0.7, e * 0.07, 0.022); h(0.05, 0.07, 0.15, H, -0.04, 0.53, e * 0.2, 0.02, e * -0.25); } eyes(0.18, 0.51, 0.105, 0.085, 0, 0); smile(0.327, 0.36, 0.1); }
  // the whole bird and the whole fish are the head
  if (c.id === 'bird') { for (const e of [-1, 1]) { petal([], 0.34, 0.2, 0.08, '#c93a35', -0.05, 0.25, e * 0.175, 0, 0.25); } inked([[oval(-0.03, 0, 0.12, 0.125), '#ffd9a8']], 0.42, 0.36, 0.34, H, 0, 0.19, 0, 0.1); h(0.28, 0.24, 0.27, H, 0.13, 0.42, 0, 0.08); h(0.28, 0.06, 0.18, '#c93a35', -0.31, 0.31, 0, 0.025, 0, -0.4); h(0.17, 0.05, 0.1, C.sun, 0.33, 0.42, 0, 0.018); h(0.13, 0.035, 0.08, '#eba21f', 0.31, 0.375, 0, 0.012); eyes(0.25, 0.47, 0.085, 0.085, 0, 0); for (const k of [-1, 0, 1]) h(0.035, 0.13, 0.035, '#c93a35', 0.1 + k * 0.045, 0.57, 0, 0.012, 0, -k * 0.35); }
  if (c.id === 'fish') { const F2 = '#ffd257'; inked(bands((a, b) => a + b * b * 1.6, [-0.235, -0.17, -0.11, -0.03], F2, H), 0.54, 0.36, 0.24, H, 0.05, 0.22, 0, 0.1, 0, 0, 0.05); h(0.12, 0.16, 0.1, H, -0.25, 0.22, 0, 0.03); for (const e of [-1, 1]) { petal([], 0.28, 0.13, 0.07, F2, -0.36, 0.22 + e * 0.09, 0, 0, -e * 0.65); petal([], 0.18, 0.11, 0.04, F2, 0.02, 0.15, e * 0.135, e * 0.5, 0.5); } petal([], 0.3, 0.17, 0.06, F2, 0.0, 0.42, 0, 0, -0.2); h(0.05, 0.045, 0.14, C.pink, 0.325, 0.18, 0, 0.018); h(0.05, 0.045, 0.12, C.pink, 0.32, 0.125, 0, 0.018); eyes(0.26, 0.3, 0.115, 0.1, 0, 0); }
  if (c.id === 'dog') { skull(H, 0.36, 0.38, 0.42, [[spots([[0.17, 0.27, 0.12, 0.085]]), '#a86b3c']]); for (const e of [-1, 1]) h(0.12, 0.28, 0.07, '#a86b3c', -0.01, 0.23, e * 0.235, 0.03, e * -0.12); h(0.2, 0.13, 0.2, '#fff0d8', 0.23, 0.12, 0, 0.05); h(0.06, 0.06, 0.09, K, 0.33, 0.17, 0, 0.022); h(0.05, 0.1, 0.075, C.pink, 0.29, 0.035, 0.03, 0.02); eyes(0.17, 0.26, 0.105, 0.09, 0.014);  }
  if (c.id === 'capybara') { part(1, taper(0.32, 0.38, 0.32, 0.08, 0.32, 0.31), H, 0, 0.19, 0); h(0.28, 0.25, 0.26, H, 0.23, 0.17, 0, 0.07); h(0.06, 0.1, 0.18, '#6d4630', 0.355, 0.23, 0, 0.025); h(0.03, 0.02, 0.15, '#6d4630', 0.37, 0.11, 0, 0.006); for (const e of [-1, 1]) h(0.07, 0.09, 0.07, '#8a5b39', -0.07, 0.4, e * 0.12, 0.025); eyes(0.14, 0.32, 0.13, 0.075, 0, 0); h(0.13, 0.12, 0.13, C.orange, 0, 0.44, 0, 0.045); h(0.03, 0.05, 0.03, '#4fbf7a', 0, 0.52, 0, 0.008);  }
  if (c.id === 'snail') { h(0.56, 0.12, 0.2, H, 0.03, 0.05, 0, 0.045); h(0.15, 0.32, 0.17, H, 0.25, 0.18, 0, 0.055, 0, -0.12); const S = '#e0705a', S2 = '#ffc53a'; const z_ = 1.18, coil = (a, b) => { const r = Math.hypot(a, b) / z_, u = r / 0.085 - Math.atan2(b, a) / Math.PI / 2; return (0.2 - Math.abs(u - Math.floor(u) - 0.5)) * 0.085 * z_; }; part(1, pattern(new THREE.SphereGeometry(0.21 * z_, detail.low ? 14 : 28, detail.low ? 10 : 20).scale(1, 1, 0.56), S, [[coil, S2]], 0.045), S, -0.05 * z_, 0.3 * z_, 0); for (const e of [-1, 1]) { h(0.03, 0.18, 0.03, H, 0.29, 0.42, e * 0.055, 0.01, e * 0.25); } for (const e of [-1, 1]) h(0.08, 0.09, 0.08, H, 0.29, 0.52, e * 0.075, 0.04); eyes(0.325, 0.525, 0.075, 0.075, 0, 0); smile(0.325, 0.2, 0.08); for (const e of [-1, 1]) soft(0.022, 0.034, 0.045, cheek, 0.322, 0.225, e * 0.06); }
  if (c.id === 'turtle') { part(1, taper(0.2, 0.22, 0.18, 0.05, 0.18, 0.17), H, 0, 0.09, 0); inked([[spots([[-0.12, 0.13, 0.07, 0.055], [0, 0.14, -0.08, 0.06], [0.01, 0.14, 0.07, 0.036], [-0.15, 0.12, -0.07, 0.04], [-0.2, 0, 0.05, 0.05]]), '#5aa042'], [spots([[0.2, 0, -0.03, 0.011], [0.2, 0, 0.03, 0.011]]), K]], 0.4, 0.28, 0.36, H, 0.07, 0.31, 0, 0.1, 0, 0, 0.02); eyes(0.22, 0.37, 0.12, 0.09, 0.012); h(0.03, 0.02, 0.24, '#3f7a3a', 0.262, 0.235, 0, 0.005); h(0.1, 0.13, 0.4, '#a8683f', -0.1, 0.08, 0, 0.04); smile(0.272, 0.24, 0.13); }
  if (c.id === 'octopus') { inked([[spots([[0.05, 0.2, 0.09, 0.055], [-0.07, 0.2, -0.05, 0.045], [0.07, 0.18, -0.11, 0.035], [-0.19, 0.06, 0.06, 0.05], [-0.04, 0.16, 0.17, 0.035]]), '#ffd0de']], 0.42, 0.42, 0.44, H, 0, 0.33, 0, 0.14); eyes(0.185, 0.3, 0.1, 0.1, 0, 0); h(0.04, 0.05, 0.05, K, 0.21, 0.2, 0, 0.015); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.39, x = Math.cos(a), z = Math.sin(a); h(0.085, 0.2, 0.085, H, x * 0.16, 0.08, z * 0.17, 0.03, -z * 0.35, x * 0.35); h(0.08, 0.08, 0.08, '#ffd0de', x * 0.21, -0.02, z * 0.22, 0.03); }  }
  if (c.id === 'axolotl') { skull(H, 0.34, 0.3, 0.48); const G = '#f0507a'; for (const e of [-1, 1]) for (const k of [-1, 0, 1]) { h(0.05, 0.05, 0.22, H, -0.05, 0.19 + k * 0.1, e * 0.3, 0.018, -e * k * 0.4); h(0.07, 0.1, 0.13, G, -0.05, 0.19 + k * 0.14, e * 0.38, 0.03, -e * k * 0.4); } eyes(0.17, 0.2, 0.17, 0.065, 0, 0); h(0.02, 0.022, 0.16, '#c0506e', 0.17, 0.1, 0, 0.006); for (const e of [-1, 1]) { h(0.02, 0.04, 0.02, '#c0506e', 0.17, 0.115, e * 0.085, 0.006);  }  }
  if (c.id === 'owl') { inked([...[-1, 1].map((e) => [oval(0.04, e * 0.1, 0.11, 0.1), '#ffe9c4']), ...[[-0.115, -0.08], [-0.115, 0.08], [-0.13, 0]].map(([y, z]) => [oval(y, z, 0.018, 0.024), '#ffe9c4'])], 0.36, 0.42, 0.42, H, 0, 0.23, 0, 0.1, 0, 0, 0.018); for (const e of [-1, 1]) { h(0.09, 0.16, 0.08, H, 0, 0.45, e * 0.15, 0.025, e * 0.35); petal([], 0.24, 0.32, 0.08, '#6b4f3c', -0.03, 0.19, e * 0.21); } eyes(0.178, 0.28, 0.1, 0.13, 0, 0); h(0.09, 0.1, 0.06, C.orange, 0.2, 0.19, 0, 0.02);  }
  if (c.id === 'shark') { inked([[strokes([0, 1, 2].map((k) => [-0.08 - k * 0.045, -0.045, -0.09 - k * 0.045, 0.045]), 0.014, (a, b, z) => Math.abs(z) > 0.1 ? [a, b] : [9, 9]), '#4a6488']], 0.66, 0.3, 0.32, H, 0.06, 0.24, 0, 0.1, 0, 0, 0.014); h(0.46, 0.12, 0.27, W, 0.1, 0.1, 0, 0.04); h(0.2, 0.26, 0.05, H, -0.02, 0.45, 0, 0.02, 0, 0.35); h(0.12, 0.32, 0.05, H, -0.33, 0.33, 0, 0.02, 0, 0.5); for (const e of [-1, 1]) { h(0.22, 0.05, 0.14, H, -0.02, 0.1, e * 0.2, 0.02, e * 0.45); } eyes(0.305, 0.285, 0.115, 0.095, 0, 0); smile(0.392, 0.19, 0.12); }
  if (c.id === 'hedgehog') { skull(H, 0.32, 0.32, 0.36); const Q = '#7a5540'; h(0.2, 0.42, 0.46, Q, -0.12, 0.22, 0, 0.08); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const a = (i - 2) * 0.55, y = 0.06 + j * 0.125; h(0.18, 0.055, 0.055, i % 2 ? '#a27a58' : '#5f4030', -0.2 - Math.cos(a) * 0.05, y, Math.sin(a) * 0.2, 0.015, 0, -0.5); } for (const z of [-0.14, -0.05, 0.05, 0.14]) h(0.06, 0.17, 0.05, '#a27a58', -0.02, 0.45, z, 0.015, 0, 0.5); eyes(0.15, 0.22, 0.09, 0.075); h(0.15, 0.09, 0.1, H, 0.21, 0.12, 0, 0.03); h(0.06, 0.06, 0.065, K, 0.3, 0.14, 0, 0.022); for (const e of [-1, 1]) h(0.04, 0.09, 0.08, H, 0.0, 0.33, e * 0.17, 0.025); }
  if (c.id === 'moth') { h(0.3, 0.34, 0.36, H, 0, 0.18, 0, 0.1); h(0.34, 0.12, 0.42, W, 0, 0.02, 0, 0.05); for (const e of [-1, 1]) { h(0.03, 0.26, 0.03, '#a8784a', 0.05, 0.46, e * 0.14, 0.01, e * 0.5); for (const k of [0, 1, 2, 3]) h(0.02, 0.025, 0.12 - k * 0.02, '#a8784a', 0.05, 0.4 + k * 0.05, e * (0.12 + k * 0.028), 0.006, e * 0.5); const eye = (r) => (a, b, z) => r - Math.hypot(b - 0.03, z - e * 0.03); petal([[eye(0.085), W], [eye(0.066), C.orange], [eye(0.03), K]], 0.04, 0.4, 0.36, H, -0.17, 0.27, e * 0.29, e * 0.3); } eyes(0.145, 0.22, 0.1, 0.13); smile(0.157, 0.085, 0.06); }
  if (c.id === 'shrimp') { const P = '#ffd3c2'; h(0.3, 0.26, 0.26, H, 0.08, 0.38, 0, 0.08); [[-0.09, 0.42, 0.24], [-0.19, 0.33, 0.22], [-0.23, 0.21, 0.2], [-0.19, 0.09, 0.17]].forEach(([x, y, w], k) => { h(0.13, 0.19, w, k % 2 ? H : P, x, y, 0, 0.04, 0, 0.5 + k * 0.45); }); h(0.12, 0.12, 0.12, H, -0.05, 0.03, 0, 0.04); h(0.16, 0.05, 0.22, P, 0.05, 0.02, 0, 0.018); for (const e of [-1, 1]) { h(0.34, 0.018, 0.018, '#e0603f', 0.34, 0.55, e * 0.07, 0.005, 0, 0.7); h(0.1, 0.03, 0.03, P, 0.16, 0.24, e * 0.08, 0.01, 0, -0.7);  } eyes(0.225, 0.42, 0.075, 0.085, 0, 0); smile(0.235, 0.31, 0.07); }
  if (c.id === 'toucan') { inked([[oval(-0.08, 0, 0.14, 0.125), W], [spots([[0.15, 0.1, -0.11, 0.075], [0.15, 0.1, 0.11, 0.075]]), '#38c2d8']], 0.32, 0.36, 0.32, H, 0, 0.2, 0, 0.1); h(0.3, 0.15, 0.13, C.sun, 0.3, 0.27, 0, 0.045); h(0.2, 0.14, 0.12, C.orange, 0.5, 0.25, 0, 0.04, 0, -0.25); h(0.08, 0.1, 0.1, K, 0.6, 0.2, 0, 0.03, 0, -0.5); h(0.34, 0.05, 0.1, C.tomato, 0.31, 0.18, 0, 0.015); eyes(0.165, 0.3, 0.105, 0.075, 0, 0); h(0.22, 0.05, 0.14, H, -0.22, 0.1, 0, 0.02, 0, 0.6); }
  if (c.id === 'mole') { const L = new THREE.Color(H).lerp(new THREE.Color('#ffd9d0'), 0.2).getStyle(); skull(H, 0.38, 0.35, 0.43); eyes(0.18, 0.26, 0.115, 0.055); h(0.2, 0.2, 0.25, H, 0.2, 0.09, 0, 0.08); h(0.17, 0.145, 0.17, L, 0.32, 0.1, 0, 0.055); h(0.09, 0.1, 0.13, '#ff8fa3', 0.42, 0.135, 0, 0.04); smile(0.408, 0.115, 0.07); }
  if (c.cap) { h(0.3, 0.1, 0.32, C.navy, -0.01, 0.56, 0, 0.04); h(0.36, 0.05, 0.38, C.navy, -0.01, 0.63, 0, 0.024); h(0.14, 0.03, 0.26, '#1b2445', 0.19, 0.53, 0, 0.012); h(0.02, 0.05, 0.06, C.sun, 0.15, 0.58, 0, 0.008); }
  props(c, { m, box, part, mark, loft, NB });
  const g = m.geo(); g.setAttribute('bone', new THREE.Float32BufferAttribute(bones, 1)); g.setAttribute('bone2', new THREE.Float32BufferAttribute(bone2, 2)); g.setAttribute('pos2', new THREE.Float32BufferAttribute(pos2, 3)); g.userData.lid = lid ?? 0.3;  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.2, 0), 1.7); return g;
}
const SKIN = `attribute float bone; attribute vec2 bone2; attribute vec3 pos2; uniform mat4 uB[${NB}];
  vec3 bent(vec3 p){ return mix((uB[int(bone + .5)] * vec4(p, 1.)).xyz, (uB[int(bone2.x + .5)] * vec4(pos2, 1.)).xyz, bone2.y); }
  vec3 bentN(vec3 n){ return normalize(mix(mat3(uB[int(bone + .5)]) * n, mat3(uB[int(bone2.x + .5)]) * n, bone2.y) + vec3(1e-5)); }`;
const rig = (s, u) => { s.uniforms.uB = u.uB; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${SKIN} varying vec3 vNl;`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = bentN(normal);').replace('#include <begin_vertex>', 'vec3 transformed = bent(position); vNl = mat3(modelMatrix) * bentN(normal);'); };
function material(u) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => { rig(s, u); lightUniforms(s); s.uniforms.uDay = u.uDay; s.uniforms.uAqua = u.uAqua;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNl; uniform float uDay, uAqua;').replace('#include <opaque_fragment>', `if (uDay < .999) { ${EYE} vec3 ind = indoors(diffuseColor.rgb * vec3(1., .95, .87), wN, wE, wP, 9., .5, .4) * mix(vec3(1.), vec3(.7, .98, 1.18), uAqua); outgoingLight = mix(ind, outgoingLight * .84 + ind * .24, uDay); } else outgoingLight = outgoingLight * .84 + diffuseColor.rgb * (.23 + .03 * vNl.y);\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'person'; return m;
}
function depth(u) { const m = new THREE.MeshDepthMaterial(); m.onBeforeCompile = (s) => rig(s, u); m.customProgramCacheKey = () => 'personDepth'; return m; }
const mirrorPerson = (u) => new THREE.ShaderMaterial({ vertexColors: true, uniforms: { uB: u.uB }, vertexShader: `${SKIN} varying vec3 vC, vN; void main(){ vC = color; vN = bentN(normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(bent(position), 1.); }`, fragmentShader: 'varying vec3 vC, vN; void main(){ gl_FragColor = vec4(vC * (.8 + .16 * vN.y), 1.); }' });
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
const set = (m, parent, x, y, z, rx, ry, rz) => { m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YZX')), _s); return parent ? m.premultiply(parent) : m; };
const geos = new Map(), mouths = new Map(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _s0 = new THREE.Vector3(), _pole = new THREE.Vector3(), _el = new THREE.Vector3(), _hd = new THREE.Vector3(), _up = new THREE.Vector3();
// aim a bone's -y axis along dir, starting at p
const along = (m, p, dir) => { _y.copy(dir).negate().normalize(); _x.set(1, 0, 0).addScaledVector(_y, -_y.x); if (_x.lengthSq() < 0.02) _x.set(0, 1, 0).addScaledVector(_y, -_y.y); _x.normalize(); _z.crossVectors(_x, _y); return m.makeBasis(_x, _y, _z).setPosition(p); };
const ease3 = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// where a cup has to stop: the front of the face at the height of the mouth
const MOUTH = { goose: 0.35, bird: 0.39, giraffe: 0.36, toucan: 0.2, turtle: 0.24, snail: 0.2, owl: 0.17, shark: 0.19, capybara: 0.11, fish: 0.15, octopus: 0.2, shrimp: 0.31, moose: 0.06, crocodile: 0.09, elephant: 0.02, mole: 0.07 };
function mouthOf(id, g) { const y = (MOUTH[id] ?? 0.08) * 1.18, P = g.attributes.position, B = g.attributes.bone; let x = 0.1; for (let i = 0; i < P.count; i++) if (B.getX(i) === 1 && Math.abs(P.getZ(i)) < 0.12 && P.getY(i) > y - 0.09 && P.getY(i) < y + 0.07) x = Math.max(x, P.getX(i)); return [x, y]; }
const NOBODY = new THREE.BufferGeometry(); NOBODY.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
// One jump out of a row of them. t is the time, wait the rest between two jumps, and up how high they go. The time in the air follows from the height, like it does for everybody
export function leap(t, wait, up) { const air = Math.sqrt(8 * up / 9.8), dip = 0.26, land = 0.24, all = dip + air + land + wait, u = ((t % all) + all) % all; if (u < dip) { const k = s_(u / dip); return { h: 0, squat: k, reach: -0.3 * k }; } if (u < dip + air) { const k = (u - dip) / air; return { h: 4 * up * k * (1 - k), squat: Math.max(0, 1 - k * 7), tuck: Math.sin(Math.min(1, k * 1.05) * Math.PI) ** 0.8, reach: Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.9 }; } const k = (u - dip - air) / land; return k < 1 ? { h: 0, squat: Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.75, reach: 0 } : { h: 0, squat: 0, reach: 0, rest: true }; }
const s_ = (k) => k * k * (3 - 2 * k);
export class Person {
  // Two shapes for everybody: a fine one for close by and a plain one for farther away. Each is made the first time it is needed.
  // With lazy set, nothing at all is made until somebody could see them.
  get near() { return this.shapes.near ??= build(this.c, 1.18); }
  get far() { if (!this.shapes.far) { detail.low = true; this.shapes.far = build(this.c, 1.18); detail.low = false; } return this.shapes.far; }
  get lid() { return (this.shapes.near || this.shapes.far || this.near).userData.lid; }
  get mouth() { let m = mouths.get(this.c.id); if (!m) mouths.set(this.c.id, m = mouthOf(this.c.id, this.near)); return m; }   // it is the same for everybody of one kind, whatever they wear
  get ready() { return !!(this.shapes.near && this.shapes.far); }
  constructor(c, { tint, seed = Math.random() * 100, lazy = false } = {}) {
    this.c = { ...c, body: tint || c.body }; this.seed = seed; const key = [c.id, this.c.body, c.head, c.leg, c.wear, c.trim, c.prop, c.shoe].join(); if (!geos.has(key)) geos.set(key, {}); this.shapes = geos.get(key);
    this.b = Array.from({ length: NB }, () => new THREE.Matrix4()); this.u = { uB: { value: this.b }, uDay: { value: 1 }, uAqua: { value: 0 } };
    this.mesh = new THREE.Mesh(lazy ? NOBODY : this.near, material(this.u)); this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.customDepthMaterial = depth(this.u); this.mesh.userData.person = this;
    this.mirror = new THREE.Mesh(this.mesh.geometry, mirrorPerson(this.u)); this.mirror.matrixAutoUpdate = false; this.mirror.frustumCulled = false; this.mirror.visible = false;
    this.p = null; this.wave = 0; this.phase = seed; this.hand = [new THREE.Vector3(), new THREE.Vector3()]; this.grip = [new THREE.Vector3(), new THREE.Vector3()]; this.next = 1 + (seed % 4); this.shut = 0; if (!lazy) this.pose('stand', 0, 0, 1);
  }
  // everything eases towards its target, which keeps the limbs floppy
  pose(mode, t, dt, snap = 0, { speed = 1.5, seatH = 0.6, lookAt = null, sway = 0, act: habit = null, side = 1, turn = 2.4, flap = 0, board = false, dist = speed * dt, ground = null, jump = null, carry = false, bar = null } = {}) {
    const L = this.c.leg, h = L / 2, k = t + this.seed, s = Math.sin, hold = this.c.prop, sit = mode === 'sit', busy = mode === 'sit' || mode === 'stand', gaze = s(k * 0.19) * 0.24, focus = hold === 'knitting' || hold === 'typewriter' || hold === 'paper' || hold === 'book' || hold === 'fishbowl', first = snap || !this.p;
    // hands are targets in the torso's own space
    const q = { y: L, x: 0, lean: 0, roll: s(k * 0.7) * 0.015, twist: 0, hy: gaze, hp: s(k * 0.5) * 0.015, hr: s(k * 0.33) * 0.02, l: [0.03, -0.05], n: [-0.02, 0], ls: [0.02, 0.02], a: [[0.06, -0.31, -0.19], [0.06, -0.31, 0.19]], calm: 9 };
    // Walking. Each foot is put down and stays where it is while the body passes over it, so nothing slides. How far they really moved sets the pace.
    const real = mode === 'fly' || mode === 'swim' || mode === 'sit' ? 0 : dt ? Math.abs(dist) / dt : speed, going = first ? (mode === 'walk' ? 1 : 0) : Math.min(1, real / 0.6), feet = [null, null]; this.go = first ? going : (this.go ?? 0) + (going - (this.go ?? 0)) * (1 - Math.exp(-dt * 11));
    if (first) this.pace = real; else this.pace += (real - this.pace) * (1 - Math.exp(-dt * 6));
    if (this.go > 0.02) { const v = Math.max(0.5, this.pace), k_ = Math.max(0, Math.min(1, (v - 2.3) / 1.5)), run = k_ * k_ * (3 - 2 * k_), mixed = (a, b) => a + (b - a) * run, Z = L / 1.2;
      // front and back are how far ahead of the hip a foot lands, and how far behind it leaves. duty is the part of a stride that a foot spends on the ground: more than half is a walk, less than half leaves you in the air twice
      const front = mixed(Math.min(0.44, 0.16 + v * 0.14), 0.3) * Z, back = mixed(Math.min(0.5, 0.2 + v * 0.16), 0.56) * Z, duty = mixed(0.61, Math.max(0.24, 0.36 - (v - 3.8) * 0.03)); this.phase = (((this.phase + dist * duty / (front + back)) % 1) + 1) % 1; const f = this.phase * 2 * Math.PI, beat_ = Math.cos((this.phase - duty / 2) * 4 * Math.PI);
      // walking, you are highest as you pass over your foot. Running, you are lowest there, and highest in the air
      const reach_ = L * 0.995, low = Math.min(reach_ - 0.03, Math.sqrt(reach_ * reach_ - front * front)), hip = mixed(low + 0.02 + 0.02 * beat_, L * 0.905 - 0.05 * beat_);
      [0, 1].forEach((i) => { const g_ = (this.phase + (i ? 0 : 0.5)) % 1; let x, up = 0, tip; (this.foot ??= [])[i] = g_ > 0.04 && g_ < duty * 0.7;
        if (g_ < duty) { const u = g_ / duty; x = front - (front + back) * u; tip = u > 0.6 ? -(((u - 0.6) / 0.4) ** 1.6) * mixed(0.62, 0.85) : Math.max(0, 1 - u / 0.18) * mixed(0.3, 0.05); }
        else { const u = (g_ - duty) / (1 - duty), e = u * u * (3 - 2 * u), m0 = (duty - 1) / duty * (u * (1 - u) ** 2 + (u - 1) * u * u) * mixed(1, 0.75), a = s(Math.min(1, u ** mixed(0.75, 0.72)) * Math.PI); x = -back + (front + back) * (e + m0); up = a * mixed(0.07, 0.5) * Z; const w = Math.min(1, u / mixed(0.75, 0.8)); tip = -mixed(0.62, 0.85) * (1 - w) ** 1.3 - s(w * Math.PI) * run * 0.35 + mixed(0.3, 0.05) * Math.max(0, (u - 0.6) / 0.4); }   // the heel comes up behind, the knee leads, and the foot is already moving back when it lands
        const y = (ground ? ground(x) : 0) + up + (tip < 0 ? s(-tip) * 0.14 : s(tip) * 0.05), D = Math.min(L * 0.999, Math.hypot(x, hip - y)), a = Math.atan2(x, hip - y), bend_ = Math.acos(D / L); feet[i] = [a + bend_, -2 * bend_, tip];
        // arms swing from the shoulder against the leg on the same side. The faster you go, the more the elbow bends
        const sw = -Math.cos((g_ - 0.03) * 2 * Math.PI), th = sw * mixed(Math.min(0.5, 0.2 + v * 0.13), 0.8) - run * 0.22, el = mixed(0.28 + Math.max(0, sw) * 0.22, 1.7 + sw * 0.2); q.a[i] = [0.4 * s(th) + 0.4 * s(th + el), T - 0.09 - 0.4 * Math.cos(th) - 0.4 * Math.cos(th + el), (i ? 1 : -1) * mixed(0.155, 0.13)]; });
      feet.hip = hip; if (mode === 'walk') { q.lean = mixed(-0.035, -0.17) - 0.012 * Math.cos(f * 2); q.roll = s(f) * mixed(0.035, 0.03); q.twist = Math.cos(f) * mixed(0.09, 0.2); q.hr = -q.roll * 0.8; q.hy = q.hy * 0.3 - q.twist * 0.7; q.hp = mixed(0.03, 0.12); q.calm = mixed(20, 34); q.quick = mixed(14, 26); } }
    if (this.pull) { q.a[1] = [-0.26 + s(this.phase * 4 * Math.PI) * 0.015 * this.go, -0.24, 0.2]; }
    if (carry) { q.a = carry; q.calm = 40; q.hp = 0; q.hr = 0; q.hy *= 0.2; }
    // off the ground. squat bends the knees, tuck pulls the feet up, and reach throws the arms: down behind you, or up
    if (jump) { const { squat = 0, tuck = 0, reach: arms = 0 } = jump, y = L * (1 - 0.3 * squat), a = Math.acos(Math.min(1, y / L)), b_ = Math.acos(1 - 0.34 * tuck); this.go = 0; feet[0] = feet[1] = null; q.y = y; q.x = -0.1 * squat; q.l = [a + b_ + tuck * 0.12, a + b_ - tuck * 0.12]; q.n = [-2 * a - 2 * b_, -2 * a - 2 * b_ - tuck * 0.15]; q.tip = -0.75 * Math.min(1, tuck * 1.6) * (1 - squat); q.ls = [0.05 + squat * 0.09, 0.05 + squat * 0.09]; q.lean = -0.42 * squat - 0.05 * tuck; q.roll = q.twist = 0; q.hp = 0.3 * squat + 0.1 * arms; if (!carry) q.a = [-1, 1].map((z) => { const th = arms * 1.9 - squat * 0.8 + 0.1; return [0.42 * s(th) + 0.36 * s(th + 0.5), T - 0.09 - 0.42 * Math.cos(th) - 0.36 * Math.cos(th + 0.5), z * (0.2 + Math.abs(arms) * 0.16)]; }); q.calm = 26; q.quick = 30; }
    if (sit) { q.y = seatH + 0.085; q.x = -0.08; const up = Math.max(0, h - q.y) * 1.6; q.l = [Math.PI / 2 + up, Math.PI / 2 + up]; q.n = [-Math.PI / 2 - up + 0.12, -Math.PI / 2 - up - 0.06]; q.ls = [0.09, 0.09]; q.lean = 0.06; q.roll = sway; q.a = carry || (up > 0.2 ? [-0.11, 0.11].map((z) => [Math.cos(up) * h - 0.04, s(up) * h + 0.09, z]) : [[0.36, 0.13, -0.11], [0.36, 0.13, 0.11]]);   // with your knees up, your hands go on top of them
      // on a bicycle: both hands on the bar and both feet going round with the pedals. bar is how far round they are
      if (bar !== null) { q.lean = -0.3; q.hp = 0.2; q.ls = [0.05, 0.05]; q.calm = q.quick = 40; q.a = [[0.68, 0.4, -0.21], [0.68, 0.4, 0.21]]; [0, 1].forEach((i) => { const X = 0.32 + Math.cos(bar + i * Math.PI) * 0.12, Y = q.y - 0.4 - s(bar + i * Math.PI) * 0.12, D = Math.min(L * 0.999, Math.hypot(X, Y)), w = Math.acos(D / L); q.l[i] = Math.atan2(X, Y) + w; q.n[i] = -2 * w; }); } }
    // riding a snowboard: knees bent, arms out
    if (board) { const g_ = s(k * 1.7) * 0.06; q.y = L * 0.88 - 0.01; q.l = [0.5, 0.5]; q.n = [-1, -1]; q.ls = [0.16, 0.16]; q.lean = -0.22; q.roll = g_; q.a = [[0.06, 0.34 + g_, -0.62], [0.06, 0.34 - g_, 0.62]]; }
    if (mode === 'pole') { q.a[1] = [0.59, 0.62, 0]; q.lean = -0.04; q.roll = sway * 2; q.hr -= sway; }
    // flat out on the air, arms wide, legs trailing. In the torso's space its own front now faces the ground.
    if (mode === 'fly') { const beat = flap * s(k * 5.2), z = 0.7 - Math.abs(beat) * 0.18; q.y = 1.15; q.lean = -1.42; q.roll = 0; q.hy = gaze * 0.8; q.hp = 1.2 + s(k * 0.5) * 0.06; q.l = [-1.5 + s(k * 1.3) * 0.07, -1.42 - s(k * 1.3) * 0.07]; q.n = [-0.12, -0.05]; q.ls = [0.05, 0.05]; q.a = [[-0.04 - beat * 0.42, T - 0.06, -z], [-0.04 - beat * 0.42, T - 0.06, z]]; q.calm = 14; }
    // front crawl: the arms go round, the legs flutter and the face stays out of the water
    if (mode === 'swim') { q.y = 1.15; q.lean = -1.5; q.roll = s(k * 2.4) * 0.16; q.hy = 0; q.hp = 1.25; q.hr = 0; q.l = [-1.48 + s(k * 9) * 0.13, -1.48 - s(k * 9) * 0.13]; q.n = [-0.1, -0.1]; q.ls = [0.04, 0.04]; const w = (e) => [s(k * 2.4 + e) * 0.56, T - 0.04 + Math.cos(k * 2.4 + e) * 0.6]; q.a = [[...w(0), -0.2], [...w(Math.PI), 0.2]]; q.calm = 22; }
    // with a hand on the pole, whatever they were busy with goes back in the bag
    const quiet = !busy, to = lookAt === null ? null : Math.max(-0.85, Math.min(0.85, lookAt)); act(mode === 'pole' ? null : hold, { q, k, t, sit, busy, walking: mode === 'walk', T, mouth: this.mouth, id: this.c.id, yaw: first ? to ?? 0 : this.p[5] });
    if (hold === 'sleep' && sit) { q.hp = -0.34 + s(k * 0.8) * 0.03; q.hr = 0.2; q.hy = 0; q.shut = 1; }
    if (lookAt !== null && !(hold === 'sleep' && sit)) { q.hy = to; q.hp = 0; }
    // waiting habits, for people whose hands are free
    const free = !hold || hold === 'sleep';
    if (mode === 'stand' && habit === 'peer') { q.roll = side * 0.12; q.lean = -0.05; if (!focus) { q.hy = side * 0.75; q.hr = -side * 0.08; } }
    if (habit === 'around' && !focus) { q.hy = s(k * 0.5) * 0.55; q.twist = s(k * 0.5 - 0.4) * 0.08; }
    if (habit === 'up' && !focus) { q.hp = 0.22; q.hy = s(k * 0.35) * 0.2; }
    if (mode === 'stand' && free && habit === 'watch') { q.a[0] = [0.34, 0.36, -0.02]; q.hp = -0.36; q.hy = -0.2; }
    if (mode === 'stand' && free && habit === 'stretch') { q.a = [[-0.05, 1.18, -0.24 + s(k * 2) * 0.05], [-0.05, 1.18, 0.24 + s(k * 2) * 0.05]]; q.lean = 0.1; q.hp = 0.25; q.shut = 1; }
    if (free && !quiet && habit === 'scratch') { q.a[0] = [0.02, 0.8 + s(t * 9) * 0.03, -0.3]; q.hr = -0.16; q.shut = 0.6; }
    if (mode === 'stand' && habit === 'tap') q.l[1] = 0.12 + Math.max(0, s(t * 7)) * 0.16;
    if (this.wave > 0) { this.wave -= dt; q.a[0] = [0.16, 0.98, -0.4 + s(t * 10) * 0.12]; q.hr = 0.08; q.calm = 12; turn = 5; }
    if (mode === 'fly' || mode === 'swim') this.go = 0;
    const flat = [q.y, q.x, q.lean, q.roll, q.twist, q.hy, q.hp, q.hr, ...q.l, ...q.n, ...q.ls], ease = first ? 1 : 1 - Math.exp(-dt * (q.quick ?? (mode === 'walk' ? 12 : 7))); const slow = first ? 1 : 1 - Math.exp(-dt * turn); this.p = first ? flat : this.p.map((v, i) => v + (flat[i] - v) * (i > 4 && i < 8 ? slow : ease));
    let [y, x, lean, roll, twist, hy, hp, hr, lL, lR, nL, nR, oL, oR] = this.p; this.tip = first ? q.tip ?? 0 : (this.tip ?? 0) + ((q.tip ?? 0) - (this.tip ?? 0)) * (1 - Math.exp(-dt * 24)); let tL = this.tip, tR = this.tip; if (feet[0]) { const w = this.go, m = (a, b) => a + (b - a) * w; y = m(y, feet.hip); lL = m(lL, feet[0][0]); lR = m(lR, feet[1][0]); nL = m(nL, feet[0][1]); nR = m(nR, feet[1][1]); tL = feet[0][2] * w; tR = feet[1][2] * w; }
 const b = this.b, reach = first ? 1 : 1 - Math.exp(-dt * q.calm);
    set(b[0], null, x, y, 0, roll, twist, lean); set(b[1], b[0], 0, T + 0.005, 0, hr, -hy, hp);
    for (const i of [0, 1]) {
      const z = i ? 1 : -1, H = this.hand[i]; H.lerp(_c.fromArray(q.a[i]), reach); const S0 = _s0.set(0, T - 0.09, z * 0.075), D = _d.copy(H).sub(S0); let d = D.length(); const max = (UP + LOW) * 0.985; if (d > max) { D.multiplyScalar(max / d); d = max; } D.divideScalar(d || 1);
      // the elbow hangs down and out
      const c = d / 2, e = Math.sqrt(Math.max(0, UP * UP - c * c)), P = _pole.set(-0.45, -0.9, z * 0.32); P.addScaledVector(D, -P.dot(D)).normalize(); const E = _el.copy(S0).addScaledVector(D, c).addScaledVector(P, e), hand = _hd.copy(this.grip[i].copy(S0).addScaledVector(D, d));
      along(b[2 + i * 2], S0, _up.copy(E).sub(S0)).premultiply(b[0]); along(b[3 + i * 2], E, hand.sub(E)).premultiply(b[0]);
    }
    set(b[6], null, x, y, -0.07, oL, 0, lL); set(b[7], b[6], 0, -h, 0, -oL, 0, nL); set(b[8], null, x, y, 0.07, -oR, 0, lR); set(b[9], b[8], 0, -h, 0, oR, 0, nR); const flat_ = mode === 'fly' || mode === 'swim' ? 0 : 1; set(b[14], b[7], 0, -h, 0, 0, 0, flat_ ? tL - lL - nL : -0.9); set(b[15], b[9], 0, -h, 0, 0, 0, flat_ ? tR - lR - nR : -0.9);
    // blink every few seconds, sometimes twice
    this.next -= dt; if (this.next < 0) this.next = s(k * 7) > 0.6 ? 0.28 : 2 + Math.abs(s(k * 3.1)) * 3.5; const bl = this.next < 0.16 ? Math.sin(this.next / 0.16 * Math.PI) : 0; this.shut += ((q.shut || 0) - this.shut) * (first ? 1 : 1 - Math.exp(-dt * 6));
    b[11].makeScale(...(Math.max(bl, this.shut) < 0.05 ? [0, 0, 0] : [1, Math.max(bl, this.shut), 1])).setPosition(0, this.lid, 0).premultiply(b[1]);
    q.place?.({ b, set, hand: this.grip, aim: (i, p, dir) => along(b[i], p, dir.negate()).premultiply(b[0]), mix: (o, A, B, u) => { u = ease3(u); for (let i = 0; i < 16; i++) o.elements[i] = A.elements[i] * (1 - u) + B.elements[i] * u; return o; } }); if (!q.place) { b[10].makeScale(0, 0, 0); b[12].makeScale(0, 0, 0); b[13].makeScale(0, 0, 0); } if (this.pull) haul(this.pull, this.grip[1], b[0]);
  }
}
