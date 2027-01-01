// Red dot-matrix signs, like the ones in real trains. Long messages scroll one column of dots at a time.
import * as THREE from 'three';
const F = {}; const put = (chars, hex) => hex.split(' ').forEach((h, i) => { F[chars[i]] = h.match(/../g).map((v) => parseInt(v, 16)); });
put('ABCDEFGHIJKLMNOPQRSTUVWXYZ', '7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090101 3E41415132 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F0204027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 7F2018207F 6314081463 0304780403 6151494543');
put('abcdefghijklmnopqrstuvwxyz', '2054545478 7F48444438 3844444420 384444487F 3854545418 087E090102 0C5252523E 7F08040478 00447D4000 2040443D00 7F10284400 00417F4000 7C04180478 7C08040478 3844444438 7C14141408 081414187C 7C08040408 4854545420 043F444020 3C4040207C 1C2040201C 3C4030403C 4428102844 0C5050503C 4464544C44');
put('0123456789.,\'', '3E5149453E 00427F4000 4261514946 2141454B31 1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 0060600000 0050300000 0005030000');
export const columns = (str) => { const o = []; for (const ch of str) { if (ch === ' ') { o.push(0, 0, 0, 0); continue; } const g = (F[ch] || F['.']).slice(); while (g.length > 1 && !g[0]) g.shift(); while (g.length > 1 && !g[g.length - 1]) g.pop(); o.push(...g, 0); } return o; };
const ROWS = 11, PX = 8, WIDE = 330, GAP = 26;
function dots(g, n, px, at) { g.fillStyle = '#120608'; g.fillRect(0, 0, n * px, ROWS * px); for (const on of [0, 1]) { g.fillStyle = on ? '#ff4128' : '#34100f'; g.beginPath(); for (let c = 0; c < n; c++) { const v = at(c); for (let r = 0; r < ROWS; r++) if ((r > 1 && r < 9 && v >> (r - 2) & 1) === on) { const x = (c + 0.5) * px, y = (r + 0.5) * px, R = px * (on ? 0.46 : 0.34); g.moveTo(x + R, y); g.arc(x, y, R, 0, 7); } } g.fill(); } }
export class Led {
  constructor(cols = 68) { this.cols = cols; const cv = this.cv = document.createElement('canvas'); this.fresh = true; const t = this.t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.x = cols / WIDE; this.mat = new THREE.MeshBasicMaterial({ map: t }); this.set(''); }
  set(str) { if (str === this.str) return; this.str = str; this.c = columns(str); const n = this.c.length, fits = n <= this.cols; this.loop = fits ? 0 : n + GAP; this.fresh = true; this.from = undefined; }
  // the dots are only drawn when somebody is about to see them
  draw() { if (!this.fresh) return; this.fresh = false; if (this.cv.width !== WIDE * PX) { this.cv.width = WIDE * PX; this.cv.height = ROWS * PX; } const n = this.c.length, fits = !this.loop, pad = fits ? (this.cols - n) >> 1 : 0; dots(this.cv.getContext('2d'), WIDE, PX, (i) => (fits ? this.c[i - pad] : this.c[i % this.loop]) || 0); this.t.needsUpdate = true; }
  // it holds still for a moment, then rolls. With reduced motion it turns a page every few seconds instead.
  step(time, calm) { this.from ??= time; const u = time - this.from; if (!this.loop) return 0; return calm ? (Math.floor(u / 3.5) * (this.cols - 12)) % this.loop : Math.floor(Math.max(0, u - 1.2) * 26) % this.loop; }
  update(time, calm) { this.t.offset.x = this.step(time, calm) / WIDE; }
  mesh(w) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / this.cols * ROWS), this.mat); m.onBeforeRender = () => this.draw(); return m; }
}
// the same sign, for the corner of the screen
export class ScreenLed extends Led {
  constructor(canvas, cols) { super(cols); this.view = canvas; canvas.width = cols * PX; canvas.height = ROWS * PX; }
  update(time, calm) { const k = this.step(time, calm); if (k === this.was && this.str === this.shown) return; this.was = k; this.shown = this.str; this.draw(); this.view.getContext('2d').drawImage(this.cv, k * PX, 0, this.cols * PX, ROWS * PX, 0, 0, this.cols * PX, ROWS * PX); }
}
