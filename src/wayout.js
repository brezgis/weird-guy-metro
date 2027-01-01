// The way out of a deep station: a doorway in the end wall, and behind it a lit staircase that goes up through the earth until you can see the sky.
// It is built in the platform's own frame. d says which end of the platform it is at: -1 or 1. nav.js knows the same steps.
import * as THREE from 'three';
import { C, mat, sign, text, basic } from './kit.js';
import { printed } from './materials.js';
import { paint, pattern, bands } from './paint.js';
export const WALL = 27, STEP = { from: 0.4, run: 0.42, up: 0.3, n: 14, z0: 4.6, z1: 7.2, h: 3.05 };
const Q = Math.PI / 2, Z = (STEP.z0 + STEP.z1) / 2, WIDE = STEP.z1 - STEP.z0, LONG = 7.5, TOP = 1.05 + STEP.n * STEP.up;
// the hole for a wall that is drawn as a shape in (-z, y)
export const doorway = () => { const p = new THREE.Path(); p.moveTo(-STEP.z0, 1.05); p.lineTo(-STEP.z0, 1.05 + STEP.h); p.lineTo(-STEP.z1, 1.05 + STEP.h); p.lineTo(-STEP.z1, 1.05); p.closePath(); return p; };
export function wayOut(m, til, put, d, { wall, band, a, b, trim = '#fff3e4', floor = '#f6dfc0' }) {
  const X = (p) => d * (WALL + p), slope = STEP.up / STEP.run, l = Math.hypot(1, slope), tilt = d * Math.atan(slope), bend = 0.9, end = LONG - bend;
  m.box(STEP.from + 0.04, 0.3, WIDE + 0.2, floor, X(STEP.from / 2 + 0.03), 0.758, Z, 0.001);
  for (let k = 0; k < STEP.n; k++) { const x = X(STEP.from + (k + 0.5) * STEP.run), y = 1.05 + (k + 1) * STEP.up; m.box(STEP.run + 0.02, 0.62, WIDE, k % 2 ? a : b, x, y - 0.62, Z, 0.01); m.box(0.07, 0.02, WIDE - 0.05, C.sun, x - d * (STEP.run / 2 - 0.05), y - 0.004, Z, 0.005); }
  const top = STEP.from + STEP.n * STEP.run; m.box(LONG - top + 0.1, 0.3, WIDE, floor, X((top + LONG) / 2), TOP - 0.3, Z, 0.01);
  // the walls lean on nothing you can see, so they are plain boxes, cut off by the ceiling
  for (const e of [-1, 1]) { const z = Z + e * (WIDE / 2 + 0.1), H = TOP + STEP.h + 0.6; til.add(new THREE.BoxGeometry(LONG - 0.12, H, 0.2), wall, mat(X(LONG / 2 + 0.06), H / 2 + 0.6, z)); paint(m, pattern(new THREE.BoxGeometry(end * l, 0.84, 0.03), trim, bands((x, y) => y, [0.3], band)), mat(X(bend + end / 2), 1.53 + (end / 2 + bend - STEP.from) * slope, z - e * 0.105, 0, 0, tilt));
    m.box(end * l, 0.09, 0.09, C.sun, X(bend + end / 2), 1.92 + (end / 2 + bend - STEP.from) * slope, z - e * 0.24, 0.03, 0, 0, tilt); for (let k = 0; k < 5; k++) m.box(0.07, 0.07, 0.2, C.sun, X(bend + 0.4 + k * 1.4), 1.9 + (bend + 0.4 + k * 1.4 - STEP.from) * slope, z - e * 0.17, 0.02); }
  const Y = 1.05 + STEP.h; m.add(new THREE.BoxGeometry(bend - 0.05, 0.2, WIDE + 0.3), '#fff3e4', mat(X(bend / 2 + 0.05), Y + 0.1, Z)); m.add(new THREE.BoxGeometry(end * l + 0.1, 0.2, WIDE + 0.3), '#fff3e4', mat(X(bend + end / 2), Y + end / 2 * slope + 0.12, Z, 0, 0, tilt));
  for (const p of [1.7, 3.6, 5.5]) { m.glow = true; m.box(0.9, 0.14, 0.5, '#fff0bf', X(p), Y + (p - bend) * slope - 0.12, Z, 0.05, 0, 0, tilt); m.glow = false; } m.lamp(0.6, 0.1, 0.9, '#fff0bf', X(0.45), Y - 0.1, Z, 0.04);
  // the sky, and the first things you see when you come up
  const h = STEP.h + end * slope + Y - TOP - STEP.h; put(sign(WIDE, h, (g, w, H) => { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#7fd0f2'); s.addColorStop(1, '#d9f3fb'); g.fillStyle = s; g.fillRect(0, 0, w, H); const dot = (c, x, y, r, q = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, q, 0, 0, 7); g.fill(); }; for (const [x, y] of [[0.5, H - 2.7], [2.0, H - 3.1]]) { dot('#fff', x, y, 0.34, 0.14); dot('#fff', x + 0.16, y - 0.1, 0.2, 0.16); } dot('#7cc862', w * 0.2, H + 0.5, 1.9, 1.25); dot('#8fd673', w * 0.95, H + 0.6, 1.8, 1.2); g.fillStyle = '#8a5a44'; g.fillRect(w * 0.7, H - 1.5, 0.16, 1); dot('#3f9e5a', w * 0.73, H - 1.75, 0.55); dot('#5fb86f', w * 0.66, H - 1.9, 0.3); }, basic, 110), X(LONG - 0.02), TOP + h / 2, Z, -d * Q);
  // the doorway itself
  for (const e of [-1, 1]) m.box(0.42, STEP.h + 0.16, 0.24, band, X(-0.01), 1.05, Z + e * (WIDE / 2 + 0.05), 0.04); m.box(0.44, 0.28, WIDE + 0.5, band, X(-0.01), 0.99 + STEP.h, Z, 0.04); m.box(0.14, 0.72, 2.7, C.navy, X(-0.1), 1.35 + STEP.h, Z, 0.05);
  put(sign(2.55, 0.6, (g, w, H) => { g.fillStyle = C.navy; g.fillRect(0, 0, w, H); text(g, 'Way out', w * 0.42, H * 0.53, 0.36, C.white); g.strokeStyle = C.sun; g.lineWidth = 0.075; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.8, H * 0.72); g.lineTo(w * 0.8 + 0.27, H * 0.28); g.moveTo(w * 0.8 + 0.05, H * 0.27); g.lineTo(w * 0.8 + 0.27, H * 0.28); g.lineTo(w * 0.8 + 0.27, H * 0.62); g.stroke(); }, printed, 200), X(-0.185), 1.71 + STEP.h, Z, -d * Q);
}
