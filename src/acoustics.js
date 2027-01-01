// What a place does to a sound. Every place is a box with a size, and every side of it is made of something.
// The first echoes are worked out one by one, by mirroring the source in the walls. After that they are too many to count, and only their number and how fast they die away matter: both follow from the volume and the walls (Eyring's formula).
const C = 343, SOAK = {                                                   // how much of a sound disappears into it: low, middle and high notes
  tile: [0.075, 0.06, 0.08], glass: [0.2, 0.1, 0.07], stone: [0.02, 0.035, 0.05], wood: [0.16, 0.11, 0.1], iron: [0.12, 0.08, 0.06], house: [0.12, 0.14, 0.2], grass: [0.12, 0.35, 0.6], water: [0.01, 0.015, 0.03], snow: [0.35, 0.75, 0.9], cloth: [0.18, 0.45, 0.6], folk: [0.16, 0.38, 0.5], air: [1, 1, 1] };
const mix = (list) => [0, 1, 2].map((b) => list.reduce((s, [k, m]) => s + SOAK[m][b] * k, 0) / list.reduce((s, [k]) => s + k, 0)), mat = (m) => typeof m === 'string' ? SOAK[m] : mix(m);
const deck = [[0.7, 'stone'], [0.3, 'folk']], ends = [[0.35, 'air'], [0.65, 'tile']];
// size is along the track, across, and up. x, z and y are the pairs of sides. echo is anything farther off: how many metres there and back, and what it bounces from
const below = (w, h, more = {}) => ({ size: [54, w, h], x: [ends, ends], z: ['tile', 'tile'], y: [deck, 'tile'], ...more });
const roof = (echo, floor = deck, more = {}) => ({ size: [54, 6, 3.7], x: ['air', 'air'], z: ['air', [[0.5, 'wood'], [0.5, 'air']]], y: [floor, [[0.6, 'wood'], [0.4, 'air']]], echo, ...more });
const TOWN = [[38, 'house'], [57, 'house'], [84, 'house']], HALL = { size: [62, 58, 21], x: [[[0.5, 'glass'], [0.5, 'air']], [[0.8, 'glass'], [0.2, 'air']]], z: ['glass', 'glass'], y: [deck, [[0.75, 'glass'], [0.25, 'iron']]] };
const marmalade = below(13, 6.3), kettle = roof(TOWN), gull = roof([[120, 'water']], [[0.8, 'wood'], [0.2, 'folk']]), lawn = roof([[46, 'house'], [70, 'grass']], [[0.6, 'wood'], [0.4, 'folk']]), pickle = roof([[30, 'house'], [51, 'house'], [77, 'house']]);
const reef = below(21.8, 9.3, { z: [[[0.6, 'tile'], [0.4, 'glass']], [[0.6, 'tile'], [0.4, 'glass']]], y: [[[0.8, 'tile'], [0.2, 'folk']], [[0.6, 'tile'], [0.4, 'glass']]] }), farm = below(21.8, 9.5), jars = below(21.8, 6.3);
export const PLACES = { car: { size: [15, 2.7, 2.3], x: ['iron', 'iron'], z: [[[0.5, 'glass'], [0.5, 'cloth']], [[0.5, 'glass'], [0.5, 'cloth']]], y: [[[0.5, 'wood'], [0.5, 'folk']], 'iron'] },
  0: marmalade, 8: marmalade, 10: marmalade, 1: kettle, 2: kettle, 6: kettle, 3: gull, 5: gull, 4: roof([[95, 'house'], [160, 'water']]), 7: HALL, 11: HALL, 14: HALL, 20: HALL, 21: { ...HALL, size: [54, 16, 14], x: [ends, ends], z: ['tile', 'tile'] },
  9: roof([[310, 'stone'], [455, 'stone'], [640, 'stone']], [[0.5, 'wood'], [0.5, 'snow']]), 12: roof([[52, 'water'], [130, 'iron']]), 13: roof([[90, 'grass']]), 15: lawn, 19: lawn, 16: pickle, 18: pickle, 22: pickle, 17: roof([[70, 'water'], [110, 'grass']]),
  23: { ...below(10.2, 6.3), z: ['tile', [[0.65, 'tile'], [0.35, 'glass']]] }, 24: jars, 30: jars, 25: reef, 29: reef, 26: farm, 28: farm, 27: below(12, 8.6, { x: [ends, 'iron'], z: ['tile', [[0.8, 'tile'], [0.2, 'wood']]] }) };
// out in the street the walls are as far away as they really are. d is how far you can see each way, and nothing where there is nothing
export const streetBox = (d, floor = 'stone') => { const f = (v) => v ?? 60, s = (v) => v === null ? 'air' : 'house'; return { size: [f(d[0]) + f(d[1]), f(d[2]) + f(d[3]), 40], at: [f(d[0]), f(d[2]), 1.6], x: [s(d[0]), s(d[1])], z: [s(d[2]), s(d[3])], y: [floor, 'air'], order: 4 }; };
export function decay(p) { const [l, w, h] = p.size, V = l * w * h, sides = [[w * h, ...p.x], [l * h, ...p.z], [l * w, ...p.y]], S = 2 * (l * w + l * h + w * h); return [0, 1, 2].map((b) => { const a = Math.min(0.99, sides.reduce((s, [A, m, n]) => s + A * (mat(m)[b] + mat(n)[b]), 0) / S); return Math.min(6, 0.161 * V / (-S * Math.log(1 - a) + 4 * [0.0002, 0.001, 0.006][b] * V)); }); }
// Everything you hear after the sound itself, for a source one metre away. Two channels.
export function impulse(p, rate, random = Math.random) {
  const [l, w, h] = p.size, T = decay(p), V = l * w * h, open = Math.max(mat(p.x[0])[1], mat(p.z[0])[1], mat(p.y[1])[1]) > 0.9, far = Math.max(0, ...(p.echo ?? []).map((e) => e[0])) / C, n = Math.ceil(rate * Math.max(0.12, far + 0.12, open ? 0.5 : Math.min(3.6, Math.max(...T) * 1.05))), R = [p.x, p.z, p.y].map((q) => q.map((m) => mat(m).map((a) => Math.sqrt(1 - a)))), me = p.at ?? [l * 0.46, w * 0.68, 2.6], src = [me[0] + 2.1, me[1] - 0.8, Math.min(h * 0.8, me[2] + 0.6)], N = p.order ?? 5, out = [];
  for (const ear of [-1, 1]) {
    const raw = [0, 1, 2].map(() => new Float32Array(n)); let last = 0;
    const put = (d, g) => { const t = d / C * rate, i = t | 0; if (i + 1 >= n) return; const u = t - i; for (let b = 0; b < 3; b++) { raw[b][i] += g[b] * (1 - u) / d; raw[b][i + 1] += g[b] * u / d; } };
    // the source, mirrored in every wall, and in the mirror images of the walls
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) for (let k = -N; k <= N; k++) { const o = [i, j, k]; if (!i && !j && !k || Math.abs(i) + Math.abs(j) + Math.abs(k) > N) continue; const g = [1, 1, 1]; let d2 = 0; for (let a = 0; a < 3; a++) { const m = o[a], D = p.size[a], at = m % 2 ? (m + 1) * D - src[a] : m * D + src[a], hits = Math.abs(m), A = m > 0 ? hits + 1 >> 1 : hits >> 1; for (let b = 0; b < 3; b++) g[b] *= R[a][1][b] ** A * R[a][0][b] ** (hits - A); d2 += (at - me[a] - (a === 1 ? ear * 0.09 : 0)) ** 2; } if (g[0] + g[1] + g[2] > 0.02) put(Math.max(1, Math.sqrt(d2)), g); }
    for (const [d, m] of p.echo ?? []) { const s = SOAK[m]; for (let k = 0; k < 7; k++) put(d * (1 + k * 0.011 + random() * 0.006), s.map((a, b) => Math.sqrt(1 - a) * [1.6, 1.3, 0.7][b] * (1 - k * 0.11))); }
    if (!open) { const from = Math.cbrt(V) * 1.4 / C * rate | 0, amp = Math.sqrt(4 * Math.PI * C / V / rate); for (let b = 0; b < 3; b++) for (let i = from; i < n; i++) raw[b][i] += (random() * 2 - 1) * 1.73 * amp * 10 ** (-3 * i / rate / T[b]) * Math.min(1, (i - from) / from + 0.2); }
    // put the three bands back together
    const lp = (hz) => { const k = 1 - Math.exp(-2 * Math.PI * hz / rate); let y = 0; return (x) => (y += (x - y) * k); }, a = lp(250), b0 = lp(250), b1 = lp(2200), c = lp(2200), d = new Float32Array(n); for (let i = 0; i < n; i++) { const x = raw[1][i], z = raw[2][i]; d[i] = a(raw[0][i]) + b1(x) - b0(x) + z - c(z); } for (let i = 0; i < 400; i++) d[n - 1 - i] *= i / 400; out.push(d);
  }
  return out;
}
// the arithmetic takes a tenth of a second, so it is done on the side
if (typeof WorkerGlobalScope !== 'undefined') onmessage = ({ data: [key, box, rate] }) => { const d = impulse(box, rate); postMessage([key, d], d.map((q) => q.buffer)); };
