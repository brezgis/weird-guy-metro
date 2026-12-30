// The metro map. The wall of every car, the Map button and the little moving lights all read it from here.
// Give a stop an `st` and it is open. Leave it off and the stop is drawn as something still being built.
import { NAME, STATIONS } from './name.js';
import { C } from './kit.js';
import { STATION_A, STATION_B, STOP_S, TOTAL, mod, ahead, isTeal, isYel } from './path.js';
export const MW = 1100, MH = 880;
const Y = 166, x0 = 357, x1 = 810, y0 = 190 + Y, y1 = 530 + Y, R = 90, R0 = 40;
export const STOPS = [
  { name: STATIONS.b, st: 1, size: 32, x: 330, y: y0, change: true, wide: true, lx: 372, ly: y0 - 44 },
  { name: STATIONS.a, st: 0, x: 330, y: y1, change: true, wide: true, lx: 404, ly: y1 + 42 },
  { name: STATIONS.g, st: 12, size: 29, x: 568, y: y0, lx: 568, ly: y0 + 47, al: 'center' },
  { name: STATIONS.j, st: 16, size: 29, x: 810, y: 360 + Y, change: true, lx: 850, ly: 407 + Y },
  { name: STATIONS.d, st: 4, x: 690, y: 160, lx: 728, ly: 161, size: 31 },
  { name: STATIONS.c, st: 3, x: 330, y: 80 + Y, lx: 368, ly: 80 + Y, size: 32 },
  { name: STATIONS.e, st: 7, size: 32, x: 330, y: 360 + Y, change: true, wide: true, lx: 404, ly: 320 + Y },
  { name: STATIONS.f, st: 9, size: 32, x: 330, y: 664 + Y, lx: 368, ly: 664 + Y },
  { name: STATIONS.h, st: 13, size: 29, x: 62, y: 360 + Y, lx: 24, ly: 288 + Y, split: true },
  { name: STATIONS.i, st: 15, size: 29, x: 480, y: 360 + Y, lx: 492, ly: 407 + Y, al: 'center' },
  { name: STATIONS.k, st: 17, size: 29, x: 1038, y: 360 + Y, lx: 1076, ly: 288 + Y, al: 'right', split: true }];
// where a train at s belongs on the red loop. The two halves are stretched separately, so it always meets the stops.
export function spot(s) {
  if (isYel(s)) { const X = [62, 330, 480, 810, 1038, 810, 480, 330]; let k = 0; while (k < 7 && ahead(STOP_S[13 + k], s) > ahead(STOP_S[13 + k], STOP_S[14 + k])) k++; const a = STOP_S[13 + k], b = STOP_S[13 + (k + 1) % 8]; return [X[k] + (X[(k + 1) % 8] - X[k]) * Math.min(1, ahead(a, s) / ahead(a, b)), 360 + Y]; }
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
  for (const [x, y, r] of [[214, 470, 17], [238, 478, 13], [800, 610, 18], [828, 618, 13], [776, 620, 12], [440, 620, 15], [60, 720, 18], [88, 730, 13], [1010, 700, 16], [1036, 708, 12]]) dot(x, y, r, '#9dcf80');
  const hill = (x, y, w, h) => { g.fillStyle = '#a9b7da'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x + w, y); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(x - w * 0.36, y - h * 0.64); g.lineTo(x, y - h); g.lineTo(x + w * 0.36, y - h * 0.64); g.lineTo(x + w * 0.12, y - h * 0.54); g.lineTo(x - w * 0.1, y - h * 0.66); g.fill(); };
  hill(182, 858, 76, 104); hill(256, 858, 52, 70);
  // the airport island, and a plane that is nearly there
  g.fillStyle = '#ffe0a0'; g.beginPath(); g.ellipse(880, 160, 214, 48, 0, 0, 7); g.fill(); g.fillStyle = '#c4e6a9'; g.beginPath(); g.ellipse(880, 158, 200, 38, 0, 0, 7); g.fill();
  g.save(); g.translate(664, 214); g.rotate(-0.22); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(-34, -8, 68, 16, 8); g.fill(); g.fillStyle = C.tomato; g.beginPath(); g.moveTo(-4, 0); g.lineTo(-20, 26); g.lineTo(-8, 26); g.lineTo(14, 0); g.moveTo(-34, -4); g.lineTo(-42, -22); g.lineTo(-32, -22); g.lineTo(-20, -6); g.fill(); g.restore();
  // the lines
  for (const [w, c] of [[34, '#fffaf0'], [22, C.teal]]) line(c, w, [], () => { g.moveTo(690, 160); g.lineTo(372, 160); g.arc(372, 202, 42, -Math.PI / 2, Math.PI, true); g.lineTo(330, 664 + Y); });
  for (const [w, c] of [[34, '#fffaf0'], [22, C.tomato]]) line(c, w, [], () => g.roundRect(x0, y0, x1 - x0, y1 - y0, [R0, R, R, R0]));
  for (const [w, c] of [[34, '#fffaf0'], [22, '#f5ac00']]) line(c, w, [], () => { g.moveTo(62, 360 + Y); g.lineTo(1038, 360 + Y); });
  for (const p of STOPS) {
    const open = p.st !== undefined, ink = open ? C.navy : '#5d7a74', w = open ? 27 : 17;
    if (p.change) { const W = p.wide ? x0 - 330 : 0; g.fillStyle = ink; g.beginPath(); g.roundRect(p.x - w - 1, p.y - w - 1, 2 * w + 2 + W, 2 * w + 2, 13); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(p.x - w + 7, p.y - w + 7, 2 * w - 14 + W, 2 * w - 14, 8); g.fill(); } else { dot(p.x, p.y, w, ink); dot(p.x, p.y, w - 7, '#e3f1d6'); }
    const size = p.size || (open ? 36 : 25), rows = p.split ? p.name.split(' ') : [p.name]; rows.forEach((r, i) => T(r, p.lx, p.ly + i * 30, size, ink, p.al, open ? 800 : 600));
  }
  // the heading looks like a station sign
  g.fillStyle = C.navy; g.fillRect(0, 0, MW, 70); g.fillStyle = C.tomato; g.fillRect(0, 70, MW, 12); T(NAME, 28, 38, 50, C.white, 'left', 400, 'Bungee'); T('This is where the trains go.', MW - 28, 37, 28, C.white, 'right', 600);
}
let cv = null; export const mapCanvas = () => { if (!cv) { cv = document.createElement('canvas'); cv.width = MW * 1.5; cv.height = MH * 1.5; const g = cv.getContext('2d'); g.scale(1.5, 1.5); drawMap(g); } return cv; };
