// Pictures made of broken tiles: the mural and the name at Mole End, and the floor of Teapot Reef.
// A picture is drawn smoothly on a canvas. The material lays uneven tiles over it, a little crooked and each its own shade, and cuts them along the lines of the drawing.
import * as THREE from 'three';
import { C, text } from './kit.js';
import { GLSL, LIGHT, LAMPS } from './light.js';
const TAU = Math.PI * 2;
// size: how big a tile is, in metres
export function mosaic(w, h, size, draw, joint = '#fff0dc', px = 8192) {
  const cv = document.createElement('canvas'), k = Math.min(px / w, 170), nx = cv.width = Math.round(w * k), ny = cv.height = Math.round(h * k), g = cv.getContext('2d'); g.scale(nx / w, ny / h); draw(g, w, h);
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: { ...LIGHT, ...LAMPS, map: { value: map }, uW: { value: new THREE.Vector2(w, h) }, uT: { value: size }, uJ: { value: new THREE.Color(joint) } }, vertexShader: 'varying vec2 vUv; varying vec3 vP, vN, vX; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vX = normalize(mat3(modelMatrix) * vec3(1., 0., 0.)); vec4 q = modelMatrix * vec4(position, 1.); vP = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }', fragmentShader: GLSL + `
    varying vec2 vUv; varying vec3 vP, vN, vX; uniform sampler2D map; uniform vec2 uW; uniform vec3 uJ; uniform float uT;
    vec2 h2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
    vec2 seat(vec2 c) { return .5 + (h2(c) - .5) * .5 + vec2(mod(c.y, 2.) * .5 - .25, 0.); }
    void main(){
      vec2 m = vUv * uW, p = m / uT; p += .5 * sin(p.yx * vec2(.33, .21) + vec2(0., 1.7)); vec2 id = floor(p), f = p - id, near = vec2(0.), off = vec2(0.), w = fwidth(p); float far = smoothstep(.16, .5, max(w.x, w.y)), d = 9., e = 9.;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c = vec2(float(i), float(j)), r = c + seat(id + c) - f; float q = dot(r, r); if (q < d) { d = q; near = r; off = c; } }
      for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 c = off + vec2(float(i), float(j)), r = c + seat(id + c) - f; if (dot(near - r, near - r) > .0001) e = min(e, dot(.5 * (near + r), normalize(r - near))); }
      vec3 c = texture2D(map, vUv).rgb; vec2 s = vec2(.011) / uW; float cut = 0.; for (int k = 0; k < 4; k++) { vec2 o = k < 2 ? vec2(float(k) * 2. - 1., 0.) : vec2(0., float(k) * 2. - 5.); cut = max(cut, distance(texture2D(map, vUv + o * s).rgb, c)); }
      vec2 h = h2(id + off + 7.); float soft = max(w.x, w.y) * .8, g = max(1. - smoothstep(.032 - soft, .032 + soft, e), smoothstep(.03, .1, cut) * .6) * (1. - far);
      c *= mix(.84 + .3 * h.x, 1., far); c = mix(c, c.brg * .4 + c * .6, (h.y - .5) * .12 * (1. - far)); c *= mix(.88 + .12 * smoothstep(.05, .16, e), 1., far);
      vec3 n = normalize(vN + ((h.x - .5) * vX + (h.y - .5) * cross(vN, vX)) * .16 * (1. - far)), eye = normalize(cameraPosition - vP);
      gl_FragColor = vec4(mix(indoors(c, n, eye, vP, 9., 1., .15), indoors(mix(uJ * .8, c, .38), normalize(vN), eye, vP, 9., 0., .15), g), 1.);
      #include <colorspace_fragment>
    }` }));
}
const blob = (g, c, x, y, a, b, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); };
const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
const fill = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? p.length > 4 ? g.bezierCurveTo(...p) : p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p) : g.moveTo(...p)); g.fill(); };

// The Great Mole, who dug the line. The tunnel behind is full of the people who came after, and the things in front have not been found yet
export function greatMole(g, w, h) {
  const FUR = '#574f7c', FUR2 = '#8f83b8', DARK = '#453e66', NOSE = '#ff8fa3', NAVY = C.navy;
  g.fillStyle = '#5b2f3c'; g.fillRect(0, 0, w, h); for (const [y, c, a, f] of [[1.5, '#6c3844', 0.16, 0.5], [2.4, '#7d434b', 0.2, 0.37], [3.3, '#93524f', 0.14, 0.61]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 0.3) g.lineTo(x, y + Math.sin(x * f + y) * a + Math.sin(x * f * 2.3) * a * 0.4); g.lineTo(w, h); g.fill(); }
  // the evening above
  g.fillStyle = '#ffd98a'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 0.3) g.lineTo(x, 0.42 + Math.sin(x * 0.31) * 0.1); g.lineTo(w, 0); g.fill(); g.strokeStyle = '#7fae4e'; g.lineWidth = 0.16; g.beginPath(); for (let x = 0; x <= w; x += 0.3) g.lineTo(x, 0.46 + Math.sin(x * 0.31) * 0.1); g.stroke(); blob(g, '#fff6dc', 49, 0.1, 0.36, 0.36);
  // what grows down
  for (let k = 0; k < 21; k++) { const x = 1.2 + k * 2.58 + Math.sin(k * 5) * 0.4, y = 0.46 + Math.sin(x * 0.31) * 0.1, s = 0.75 + (k * 7 % 5) * 0.09; for (const a of [-0.22, 0, 0.22]) line(g, '#7fae4e', 0.1, [[x, y + 0.05], [x + a, y - 0.32]]); if (x > 25 && x < 46) continue; if (k % 3 === 0) fill(g, '#ff9a3c', [[x - 0.24 * s, y + 0.05], [x + 0.24 * s, y + 0.05], [x + 0.2 * s, y + 0.7 * s, x, y + 1.35 * s], [x - 0.2 * s, y + 0.7 * s, x - 0.24 * s, y + 0.05]]); else if (k % 3 === 1) { blob(g, '#d8416f', x, y + 0.38 * s, 0.36 * s, 0.34 * s); line(g, '#d8416f', 0.08, [[x, y + 0.6 * s], [x + 0.1, y + 1.1 * s]]); } else { blob(g, '#fff0dc', x, y + 0.36 * s, 0.26 * s, 0.34 * s); line(g, '#fff0dc', 0.07, [[x, y + 0.6 * s], [x - 0.08, y + 1.15 * s]]); } }
  // the tunnel, lit from inside
  fill(g, '#ffcf8f', [[0, 1.75], [8, 1.5, 15, 1.85], [22, 2.15, 29, 1.1], [36, 0.8, 43, 1.4], [43, 3.9], [30, 4.0, 20, 3.72], [9, 3.45, 0, 3.75]]); fill(g, '#ffe3b4', [[0, 2.0], [8, 1.75, 15, 2.1], [22, 2.4, 29, 1.6], [29, 3.6], [20, 3.45], [9, 3.2, 0, 3.5]]);
  // the first train, and the first passengers
  const floor = (x) => x < 9 ? 3.52 - x * 0.012 : 3.4 + (x - 9) * 0.016; for (let x = 0.3; x < 24; x += 0.55) { g.fillStyle = '#93524f'; g.fillRect(x, floor(x) + 0.02, 0.3, 0.1); } line(g, DARK, 0.07, [[0, 3.52], [9, 3.41], [24, 3.64]]);
  for (let k = 0; k < 3; k++) { const x = 1.4 + k * 3.1, y = 2.42; g.fillStyle = '#8f63d6'; g.beginPath(); g.roundRect(x, y, 2.95, 0.95, 0.2); g.fill(); g.fillStyle = '#ffc53a'; g.fillRect(x + 0.05, y + 0.62, 2.85, 0.1); for (let j = 0; j < 4; j++) { g.fillStyle = '#fff6dc'; g.fillRect(x + 0.22 + j * 0.68, y + 0.17, 0.46, 0.36); if ((j + k) % 2) blob(g, FUR, x + 0.45 + j * 0.68, y + 0.42, 0.15, 0.17); } for (const e of [0.6, 2.3]) blob(g, NAVY, x + e, y + 1.0, 0.16, 0.16); } blob(g, '#fff6dc', 10.65, 3.1, 0.1, 0.12);
  const small = (x, s, c, i) => { const y = floor(x); g.fillStyle = c; g.beginPath(); g.roundRect(x - 0.16 * s, y - 0.72 * s, 0.32 * s, 0.72 * s, 0.1 * s); g.fill(); blob(g, FUR, x, y - 0.9 * s, 0.25 * s, 0.24 * s); blob(g, NOSE, x + 0.25 * s, y - 0.86 * s, 0.09 * s, 0.08 * s); g.fillStyle = NAVY; g.fillRect(x + 0.06 * s, y - 1.0 * s, 0.06, 0.09); if (i % 2) { line(g, NAVY, 0.05, [[x + 0.1, y - 0.5 * s], [x + 0.42 * s, y - 0.62 * s]]); blob(g, '#fff6dc', x + 0.45 * s, y - 0.46 * s, 0.13, 0.15); } else { line(g, NAVY, 0.06, [[x + 0.3 * s, y - 0.1], [x + 0.3 * s, y - 1.1 * s]]); } };
  [[12.6, 1, C.teal], [14, 1.1, C.tomato], [15.5, 0.92, C.sun], [17.3, 1.06, C.blue], [18.6, 0.8, C.pink], [19.9, 1.1, C.teal], [21.8, 1, C.tomato], [23.2, 1.1, C.blue]].forEach(([x, s, c], i) => small(x, s, c, i));
  // the mole
  line(g, NOSE, 0.22, [[26.3, 2.9], [24.9, 2.5, 24.6, 1.9]]); fill(g, FUR, [[25.8, 3.2], [25.4, 1.3, 29, 0.95], [35, 0.45, 41.5, 1.0], [45.4, 1.25, 47.6, 2.35], [46.4, 3.25, 43.4, 3.5], [36, 4.15, 29, 3.85], [26, 3.8, 25.8, 3.2]]); fill(g, FUR2, [[28.5, 3.62], [35, 2.7, 43, 3.3], [38, 4.0, 28.5, 3.62]]);
  // the coat is a garden: flowers, leaves and seeds, the way they are painted on cupboards
  const petals = (x, y, R, n, c, mid) => { for (let k = 0; k < n; k++) { const a = k / n * TAU + x; blob(g, c, x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62, R * 0.42, R * 0.24, a); } blob(g, mid, x, y, R * 0.3, R * 0.3); }, sprig = (x, y, a, c) => { const X = Math.cos(a), Y = Math.sin(a); line(g, c, 0.07, [[x, y], [x + X * 0.95, y + Y * 0.95]]); for (let k = 1; k < 4; k++) for (const e of [-1, 1]) blob(g, c, x + X * k * 0.27 - Y * e * 0.17, y + Y * k * 0.27 + X * e * 0.17, 0.17, 0.075, a + e * 0.75); };
  [[28.0, 2.35, 0.62, 8, NOSE, '#ffd36b'], [30.7, 1.75, 0.5, 6, '#ffd36b', C.tomato], [33.1, 2.45, 0.72, 9, '#ff9a3c', '#fff0dc'], [35.8, 1.6, 0.52, 7, '#7fd0c4', '#ffd36b'], [38.2, 2.35, 0.66, 8, NOSE, '#fff0dc'], [40.4, 1.65, 0.42, 6, '#ffd36b', C.tomato], [30.4, 3.1, 0.42, 6, '#7fd0c4', '#ffd36b'], [35.9, 2.95, 0.36, 6, '#fff0dc', '#ff9a3c']].forEach((q) => petals(...q));
  [[28.9, 1.55, 0.5], [29.2, 2.75, -0.5], [31.5, 2.45, 2.6], [31.9, 1.45, 0.25], [34.2, 1.95, -0.5], [34.4, 2.95, -0.25], [36.6, 2.35, 0.25], [37.0, 1.45, 0.15], [39.4, 2.55, -0.7], [27.0, 3.05, -0.1]].forEach(([x, y, a], k) => sprig(x, y, a, k % 2 ? '#a9cf7a' : '#7fd0c4')); for (let k = 0; k < 34; k++) { const x = 27 + (k * 37 % 100) / 100 * 14.6, y = 1.3 + (k * 53 % 100) / 100 * 1.6; blob(g, ['#fff0dc', '#ffd36b', NOSE][k % 3], x, y, 0.065, 0.065); }
  const paw = (x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); blob(g, NOSE, 0, 0, 0.72, 0.6); for (let k = 0; k < 5; k++) { const b = -0.95 + k * 0.47; blob(g, NOSE, Math.cos(b) * 0.7, Math.sin(b) * 0.62, 0.27, 0.15, b); fill(g, '#fff6dc', [[Math.cos(b) * 0.88 - Math.sin(b) * 0.1, Math.sin(b) * 0.8 + Math.cos(b) * 0.1], [Math.cos(b) * 0.88 + Math.sin(b) * 0.1, Math.sin(b) * 0.8 - Math.cos(b) * 0.1], [Math.cos(b) * 1.38, Math.sin(b) * 1.22]]); } g.restore(); };
  paw(29.4, 3.62, 0.5, 0.72); line(g, DARK, 0.62, [[42.4, 1.7], [44.2, 0.98]]); paw(44.9, 0.98, -0.12, 0.7); line(g, FUR, 0.95, [[41.4, 2.9], [43.4, 3.45]]); line(g, DARK, 0.07, [[40.9, 2.55], [42.2, 2.7, 43.5, 3.02]]); paw(44.3, 3.42, 0.1, 0.92);
  blob(g, NOSE, 47.75, 2.36, 0.42, 0.34); blob(g, '#ffc6d0', 47.86, 2.24, 0.12, 0.08); line(g, NAVY, 0.1, [[44.75, 1.92], [45.05, 2.16, 45.4, 1.98]]); blob(g, '#e77a86', 45.0, 2.42, 0.28, 0.14); line(g, NAVY, 0.08, [[46.0, 2.78], [46.5, 2.82, 46.9, 2.6]]); for (const [a, b] of [[-0.5, 0.1], [-0.2, 0.45]]) line(g, '#fff0dc', 0.045, [[46.6, 2.3], [46.2 + b, 1.75 + a * 0.3]]);
  // loose earth, and the things still down there
  for (let k = 0; k < 16; k++) blob(g, k % 2 ? '#ffcf8f' : '#93524f', 48.3 + (k * 29 % 17) / 10, 0.95 + (k * 43 % 29) / 10, 0.07 + k % 3 * 0.03, 0.07 + k % 3 * 0.02); { const x = 51.2, y = 1.7; blob(g, '#ffc53a', x, y, 0.42, 0.42); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) blob(g, '#5b2f3c', x + a * 0.13, y + b * 0.13, 0.07, 0.07); }
  { const x = 52.6, y = 2.75; g.strokeStyle = '#7fc4c0'; g.lineWidth = 0.13; g.beginPath(); for (let a = 0; a < 15; a += 0.2) g.lineTo(x + Math.cos(a) * (0.06 + a * 0.036), y + Math.sin(a) * (0.06 + a * 0.036)); g.stroke(); } line(g, '#fff0dc', 0.11, [[49.9, 3.45], [51.1, 3.55]]); blob(g, '#fff0dc', 49.8, 3.44, 0.22, 0.22); blob(g, '#93524f', 49.8, 3.44, 0.09, 0.09); for (const x of [50.8, 51.05]) line(g, '#fff0dc', 0.1, [[x, 3.55], [x, 3.75]]);
}

// the name of a station, set into the wall: a tablet in one bay, the badge of the metro in the next
export const nameBand = (name) => (g, w, h) => {
  const COCOA = '#7a4636', PINK = '#f58797'; g.fillStyle = '#fff0dc'; g.fillRect(0, 0, w, h); for (const y of [0, h - 0.13]) { g.fillStyle = PINK; g.fillRect(0, y, w, 0.13); }
  for (let x = 1.5; x < w; x += 3) { const k = Math.round((x - 1.5) / 3), y = h / 2; if (k % 2 === 0) { fill(g, PINK, [[x - 0.2, y], [x, y - 0.2], [x + 0.2, y], [x, y + 0.2]]); for (const e of [-1, 1]) blob(g, '#93b56a', x + e * 0.42, y, 0.17, 0.08); } else if (k % 4 === 3) { g.fillStyle = C.navy; g.beginPath(); g.roundRect(x - 1.35, 0.15, 2.7, h - 0.3, 0.16); g.fill(); text(g, name, x, y + 0.02, 0.44, '#fff6e6', { max: 2.4 }); } else { blob(g, C.tomato, x, y, 0.36, 0.36); blob(g, '#fff6e6', x, y, 0.25, 0.25); g.fillStyle = C.navy; g.beginPath(); g.roundRect(x - 0.58, y - 0.14, 1.16, 0.28, 0.05); g.fill(); text(g, 'TUBA', x, y + 0.01, 0.22, '#fff6e6', { font: 'Bungee', weight: 400 }); } }
};

// The floor of Teapot Reef: rows of waves, with something swimming in a round pool in the middle
export function seaFloor(kind) { return (g, w, h) => {
  g.fillStyle = '#bfe2dd'; g.fillRect(0, 0, w, h); const R = 1.02; for (let j = 0; j < 14; j++) for (let i = -1; i < w / (2 * R) + 1; i++) { const x = (i + (j % 2) / 2) * 2 * R, y = j * R * 0.5; for (const [q, c] of [[1, '#eef8ee'], [0.86, j % 4 === 1 ? '#a4d6d4' : '#bfe2dd'], [0.56, '#eef8ee'], [0.44, '#aedad7']]) blob(g, c, x, y, R * q, R * q); }
  for (const y of [0.16, h - 0.16]) { g.fillStyle = '#23508f'; g.fillRect(0, y - 0.16, w, 0.32); g.fillStyle = '#ffd36b'; g.fillRect(0, y - 0.04, w, 0.08); }
  const pool = (x, r) => { blob(g, '#ffd36b', x, h / 2, r, r); blob(g, '#23508f', x, h / 2, r - 0.12, r - 0.12); blob(g, '#2f74b8', x, h / 2, r * 0.74, r * 0.74); }, X = w / 2, Y = h / 2;
  pool(X, 2.2); if (kind) { for (let k = 0; k < 8; k++) { const a = 0.35 + k * Math.PI / 3.5 * 0.86 - 0.1, c = Math.cos(a), s = Math.sin(a) * 0.95; line(g, '#c9a4f5', 0.27, [[X + c * 0.4, Y + s * 0.3], [X + c * 1.3 - s * 0.45, Y + s * 1.2 + c * 0.4, X + c * 1.65 + s * 0.3, Y + s * 1.6 - c * 0.25]]); } blob(g, '#c9a4f5', X, Y - 0.35, 0.82, 0.92); for (const e of [-1, 1]) { blob(g, '#fffaf0', X + e * 0.32, Y - 0.3, 0.22, 0.24); blob(g, C.navy, X + e * 0.3, Y - 0.27, 0.1, 0.13); } line(g, C.navy, 0.08, [[X - 0.16, Y + 0.14], [X, Y + 0.26, X + 0.16, Y + 0.14]]); }
  else { fill(g, C.tomato, [[X - 0.95, Y - 0.35], [X, Y - 0.8, X + 0.95, Y - 0.35], [X + 1.1, Y + 0.7, X + 0.5, Y + 0.95], [X - 0.5, Y + 0.95], [X - 1.1, Y + 0.7, X - 0.95, Y - 0.35]]); line(g, C.tomato, 0.24, [[X + 0.85, Y + 0.4], [X + 1.35, Y + 0.25, X + 1.6, Y - 0.35]]); line(g, C.tomato, 0.2, [[X - 0.9, Y - 0.2], [X - 1.75, Y - 0.15, X - 0.9, Y + 0.6]]); blob(g, '#ffd36b', X, Y - 0.62, 0.55, 0.15); blob(g, '#ffd36b', X, Y - 0.86, 0.17, 0.17); blob(g, '#fffaf0', X, Y + 0.18, 0.27, 0.27); }
  [[-20.5, '#ff9a3c'], [-10.5, '#ff94ac'], [10.5, '#ffd36b'], [20.5, '#ff9a3c']].forEach(([d, c], k) => { const x = X + d, e = k % 2 ? -1 : 1; pool(x, 1.35); blob(g, c, x, Y, 0.72, 0.42); fill(g, c, [[x - e * 0.55, Y], [x - e * 1.05, Y - 0.4], [x - e * 1.05, Y + 0.4]]); blob(g, '#fffaf0', x + e * 0.05, Y, 0.12, 0.38); blob(g, C.navy, x + e * 0.42, Y - 0.08, 0.08, 0.09); });
}; }
