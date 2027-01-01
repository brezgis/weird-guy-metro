// The metro map. The wall of every car, the Map button and the little moving lights all read it from here.
// Give a stop an `st` and it is open. Leave it off and the stop is drawn as something still being built.
import { NAME, STATIONS } from './name.js';
import { C } from './kit.js';
import { isPur, TURNS, STOP_S, ahead, isTeal, isYel } from './path.js';
export const MW = 1100, MH = 880;
const Y = 166, x0 = 357, x1 = 810, y0 = 190 + Y, y1 = 530 + Y, R = 90, R0 = 40;
// a stop where lines meet has a `to`: its box reaches from the first line all the way to the last one
export const STOPS = [
  { name: STATIONS.b, st: 1, x: 330, y: y0, to: [x0, y0], lx: 280, ly: y0, al: 'right' },
  { name: STATIONS.a, st: 0, x: 330, y: y1, to: [x0, y1], lx: 280, ly: y1 - 14, al: 'right', split: true },
  { name: STATIONS.g, st: 12, x: 568, y: y0, lx: 568, ly: y0 + 47, al: 'center' },
  { name: STATIONS.j, st: 16, x: 810, y: 360 + Y, to: [810, 566], lx: 850, ly: 448 + Y },
  { name: STATIONS.d, st: 4, x: 690, y: 160, lx: 728, ly: 161 },
  { name: STATIONS.c, st: 3, x: 330, y: 80 + Y, lx: 368, ly: 80 + Y },
  { name: STATIONS.e, st: 7, x: 330, y: 360 + Y, to: [x0, 360 + Y], lx: 280, ly: 290 + Y, al: 'right', split: true },
  { name: STATIONS.f, st: 9, x: 330, y: 664 + Y, lx: 368, ly: 650 + Y, split: true },
  { name: STATIONS.h, st: 13, x: 62, y: 360 + Y, lx: 34, ly: 406 + Y, split: true },
  { name: STATIONS.i, st: 15, x: 455, y: 360 + Y, lx: 455, ly: 406 + Y, al: 'center', split: true },
  { name: STATIONS.k, st: 17, x: 1038, y: 360 + Y, to: [1038, 566], lx: 1066, ly: 278 + Y, al: 'right', split: true },
  { name: STATIONS.l, st: 25, x: 568, y: 636, lx: 608, ly: 622, split: true },
  { name: STATIONS.m, st: 26, x: 740, y: 790, lx: 740, ly: 836, al: 'center' },
  { name: STATIONS.n, st: 27, x: 960, y: 790, lx: 960, ly: 836, al: 'center' }];
// the shape of a stop on the map: its middle, how wide and high it is, and how round. The drawing, the buttons on top of it and the rings around them all use this
for (const p of STOPS) { const [x, y] = p.to ?? [p.x, p.y]; Object.assign(p, { cx: (p.x + x) / 2, cy: (p.y + y) / 2, w: x - p.x + 56, h: y - p.y + 56, r: p.to ? 15 : 28 }); }
// how far a train at s has come from one stop to the next. At the end of a line it starts again from the other side of the buffers
const along = (i, j, s) => { const a = STOP_S[i], w = TURNS[i] ? ahead(a, TURNS[i]) : 0; return Math.max(0, Math.min(1, (ahead(a, s) - w) / (ahead(a, STOP_S[j]) - w))); };
// where a train at s belongs on the red loop. The two halves are stretched separately, so it always meets the stops.
export function spot(s) {
  if (isPur(s)) { const D = [0, 228, 522.8, 831.6, 1051.6, 831.6, 522.8, 228]; let k = 0; while (k < 7 && ahead(STOP_S[23 + k], s) > ahead(STOP_S[23 + k], STOP_S[24 + k])) k++; let d = D[k] + (D[(k + 1) % 8] - D[k]) * along(23 + k, 23 + (k + 1) % 8, s);
    if (d < 430) return [1038 - d, 566]; d -= 430; if (d < 62.8) return [608 - 40 * Math.sin(d / 40), 606 - 40 * Math.cos(d / 40)]; d -= 62.8; if (d < 144) return [568, 606 + d]; d -= 144; if (d < 62.8) return [608 - 40 * Math.cos(d / 40), 750 + 40 * Math.sin(d / 40)]; return [608 + d - 62.8, 790]; }
  if (isYel(s)) { const X = [62, 330, 455, 810, 1038, 810, 455, 330]; let k = 0; while (k < 7 && ahead(STOP_S[13 + k], s) > ahead(STOP_S[13 + k], STOP_S[14 + k])) k++; return [X[k] + (X[(k + 1) % 8] - X[k]) * along(13 + k, 13 + (k + 1) % 8, s), 360 + Y]; }
  if (isTeal(s)) { // out and back along the same line on the map. d counts from Upper Kettle towards the airport.
    const far = y0 - 202 + 66 + 690 - 372, D = [0, y0 - 80 - Y, far, y0 - 80 - Y, 0, y0 - 360 - Y, y0 - y1, y0 - 664 - Y, y0 - y1, y0 - 360 - Y];
    let k = 0; while (k < 9 && ahead(STOP_S[2 + k], s) > ahead(STOP_S[2 + k], STOP_S[2 + (k + 1) % 10])) k++; const a = STOP_S[2 + k], b = STOP_S[2 + (k + 1) % 10]; let d = D[k] + (D[(k + 1) % 10] - D[k]) * Math.min(1, ahead(a, s) / ahead(a, b));
    if (d < y0 - 202) return [330, y0 - d]; d -= y0 - 202; if (d < 66) { const e = d / 42; return [372 - 42 * Math.cos(e), 202 - 42 * Math.sin(e)]; } return [372 + d - 66, 160];
  }
  // the red loop, measured from Marmalade Square: along the bottom, up through Pickle Bend, back over the bridge and down beside the teal line
  const w = x1 - x0 - R - R0, h = y1 - y0 - 2 * R, h0 = y1 - y0 - 2 * R0, q = Math.PI / 2 * R, q0 = Math.PI / 2 * R0, all = 2 * w + h + h0 + 2 * q + 2 * q0;
  const D = [0, q0 / 2 + w + q + h / 2, q0 / 2 + w + q + h + q + (x1 - R - 568), q0 / 2 + w + 2 * q + h + w + q0 / 2, all - q0 / 2 - h0 / 2 - q0 / 2, all], N = [0, 22, 12, 1, 21, 0]; let k = 0; while (k < 4 && ahead(STOP_S[N[k]], s) >= ahead(STOP_S[N[k]], STOP_S[N[k + 1]])) k++;
  let d = D[k] + (D[k + 1] - D[k]) * Math.min(1, ahead(STOP_S[N[k]], s) / ahead(STOP_S[N[k]], STOP_S[N[k + 1]])) + q0 / 2; if (d >= all) d -= all; const turn = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r], H = Math.PI / 2;
  if (d < q0) return turn(x0 + R0, y1 - R0, R0, 2 * H - d / R0); d -= q0; if (d < w) return [x0 + R0 + d, y1]; d -= w; if (d < q) return turn(x1 - R, y1 - R, R, H - d / R); d -= q; if (d < h) return [x1, y1 - R - d]; d -= h; if (d < q) return turn(x1 - R, y0 + R, R, -d / R); d -= q; if (d < w) return [x1 - R - d, y0]; d -= w; if (d < q0) return turn(x0 + R0, y0 + R0, R0, -H - d / R0); d -= q0; return [x0, y0 + R0 + d];
}
export function drawMap(g) {
  const T = (s, x, y, size, col, al = 'left', w = 700, font = 'Rubik') => { g.font = `${w} ${size}px ${font}`; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); }, dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const line = (c, w, dash, f) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.setLineDash(dash); g.beginPath(); f(); g.stroke(); g.setLineDash([]); };
  g.fillStyle = '#c4e6a9'; g.fillRect(0, 0, MW, MH);
  // the sea, the river, and a few things you can see from the train
  g.fillStyle = '#8fd5f0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(MW, 0); g.lineTo(MW, 72 + Y); g.bezierCurveTo(900, 100 + Y, 760, 98 + Y, 690, 94 + Y); g.quadraticCurveTo(620, 90 + Y, 606, 150 + Y); g.lineTo(606, MH); g.lineTo(530, MH); g.lineTo(530, 150 + Y); g.quadraticCurveTo(510, 90 + Y, 400, 96 + Y); g.quadraticCurveTo(180, 108 + Y, 0, 62 + Y); g.fill();
  for (const [x, y] of [[500, 112], [440, 212], [1010, 232], [120, 140], [220, 196], [568, 420], [568, 600], [568, 780]]) line('#c8ecf9', 5, [], () => { g.moveTo(x - 20, y); g.quadraticCurveTo(x - 10, y - 10, x, y); g.quadraticCurveTo(x + 10, y + 10, x + 20, y); });
  for (const [x, y, r] of [[214, 612, 17], [238, 620, 13], [440, 446, 15], [462, 452, 11], [60, 720, 18], [88, 730, 13], [1010, 700, 16], [1036, 708, 12]]) dot(x, y, r, '#9dcf80');
  const hill = (x, y, w, h) => { g.fillStyle = '#a9b7da'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x + w, y); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(x - w * 0.36, y - h * 0.64); g.lineTo(x, y - h); g.lineTo(x + w * 0.36, y - h * 0.64); g.lineTo(x + w * 0.12, y - h * 0.54); g.lineTo(x - w * 0.1, y - h * 0.66); g.fill(); };
  hill(182, 858, 76, 104); hill(256, 858, 52, 70);
  // the airport island, and a plane that is nearly there
  g.fillStyle = '#ffe0a0'; g.beginPath(); g.ellipse(880, 160, 214, 48, 0, 0, 7); g.fill(); g.fillStyle = '#c4e6a9'; g.beginPath(); g.ellipse(880, 158, 200, 38, 0, 0, 7); g.fill();
  g.save(); g.translate(664, 214); g.rotate(-0.22); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(-34, -8, 68, 16, 8); g.fill(); g.fillStyle = C.tomato; g.beginPath(); g.moveTo(-4, 0); g.lineTo(-20, 26); g.lineTo(-8, 26); g.lineTo(14, 0); g.moveTo(-34, -4); g.lineTo(-42, -22); g.lineTo(-32, -22); g.lineTo(-20, -6); g.fill(); g.restore();
  // the lines
  for (const [w, c] of [[34, '#fffaf0'], [22, C.teal]]) line(c, w, [], () => { g.moveTo(690, 160); g.lineTo(372, 160); g.arc(372, 202, 42, -Math.PI / 2, Math.PI, true); g.lineTo(330, 664 + Y); });
  for (const [w, c] of [[34, '#fffaf0'], [22, C.tomato]]) line(c, w, [], () => g.roundRect(x0, y0, x1 - x0, y1 - y0, [R0, R, R, R0]));
  for (const [w, c] of [[34, '#fffaf0'], [22, '#f5ac00']]) line(c, w, [], () => { g.moveTo(62, 360 + Y); g.lineTo(1038, 360 + Y); });
  for (const [w, c] of [[34, '#fffaf0'], [22, '#8f63d6']]) line(c, w, [], () => { g.moveTo(1038, 566); g.lineTo(608, 566); g.arc(608, 606, 40, -Math.PI / 2, Math.PI, true); g.lineTo(568, 750); g.arc(608, 750, 40, Math.PI, Math.PI / 2, true); g.lineTo(960, 790); });
  for (const p of STOPS) {
    const open = p.st !== undefined, ink = open ? C.navy : '#5d7a74', k = open ? 0 : 11, box = (i, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(p.cx - p.w / 2 + i, p.cy - p.h / 2 + i, p.w - 2 * i, p.h - 2 * i, p.r - i); g.fill(); };
    box(k, ink); box(k + 7, p.to ? '#fffaf0' : '#e3f1d6'); (p.split ? p.name.split(' ') : [p.name]).forEach((r, i) => T(r, p.lx, p.ly + i * 30, open ? 30 : 25, ink, p.al, open ? 800 : 600));
  }
  // the heading looks like a station sign
  g.fillStyle = C.navy; g.fillRect(0, 0, MW, 70); g.fillStyle = C.tomato; g.fillRect(0, 70, MW, 12); T(NAME, 28, 38, 50, C.white, 'left', 400, 'Bungee'); T('This is where the trains go.', MW - 28, 37, 28, C.white, 'right', 600);
}
// kept in ordinary memory, because a busy graphics card may throw a drawing away
let cv = null; export const mapCanvas = () => { if (!cv) { cv = document.createElement('canvas'); cv.width = MW * 1.5; cv.height = MH * 1.5; const g = cv.getContext('2d', { willReadFrequently: true }); g.scale(1.5, 1.5); drawMap(g); } return cv; };
