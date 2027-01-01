// The tuba from your pocket. It faces you: x points away from the player, the bell opens upwards on the left,
// three valves stand in the middle for the right hand, and the mouthpiece comes back to your mouth.
import * as THREE from 'three';
import { C, Model, mat } from './kit.js';
const B = '#ffc53a', D = '#d9982a', V = (x, y, z) => new THREE.Vector3(x, y, z);
const LIPS = V(-0.315, 0.61, 0), GRIP = [V(-0.03, 0.3, -0.235), V(-0.05, 0.34, 0.255)];   // where it is blown, and where the two hands go
// a pipe through some points that gets thinner on the way
function pipe(pts, r0, r1, n = 40, seg = 14) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), F = c.computeFrenetFrames(n), p = [], q = [], id = [], P = V(), N = V();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, P); const r = r0 + (r1 - r0) * i / n; for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2; N.copy(F.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a)); p.push(P.x + N.x * r, P.y + N.y * r, P.z + N.z * r); q.push(N.x, N.y, N.z); } }
  for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg; id.push(a, b, a + seg, b, b + seg, a + seg); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(id); return g;
}
const bow = (x, y, z, r, a, b, n = 7) => Array.from({ length: n }, (_, i) => { const t = a + (b - a) * i / (n - 1); return V(x, y + Math.sin(t) * r, z + Math.cos(t) * r); }), lathe = (l) => new THREE.LatheGeometry(l.map(([a, b]) => new THREE.Vector2(a, b)), 32), Q = Math.PI;
export function makeTuba(material) {
  const t = new Model(), BZ = -0.15, ring = (r, y, z) => t.cyl(r, r, 0.03, D, 0, y, z, 20);
  // the bell, bright outside and deep inside
  t.add(lathe([[0.064, 0.24], [0.068, 0.4], [0.08, 0.55], [0.1, 0.68], [0.135, 0.79], [0.185, 0.87], [0.225, 0.905], [0.238, 0.917], [0.228, 0.928]]), B, mat(0, 0, BZ)); t.add(lathe([[0.228, 0.928], [0.18, 0.89], [0.125, 0.8], [0.088, 0.68]]), D, mat(0, 0, BZ)); t.add(new THREE.CircleGeometry(0.095, 24), '#7a4d1a', mat(0, 0.69, BZ, 0, -Q / 2));
  // round the bottom, up the right, over the top and once more round behind the valves
  t.add(pipe([V(0, 0.3, BZ), ...bow(0, 0.2, 0.035, 0.185, Q, 2 * Q), V(0, 0.4, 0.22), ...bow(0, 0.5, 0.12, 0.1, 0, Q * 0.8, 5), V(0.075, 0.42, 0), ...bow(0.085, 0.24, 0.05, 0.055, Q, 2 * Q, 5), V(0.06, 0.32, 0.105)], 0.066, 0.026, 90), B);
  ring(0.073, 0.24, BZ); ring(0.064, 0.22, 0.22); ring(0.058, 0.44, 0.22);
  for (let k = 0; k < 3; k++) { const z = -0.01 + k * 0.066; t.cyl(0.028, 0.028, 0.25, D, -0.02, 0.16, z, 16); t.cyl(0.031, 0.031, 0.02, B, -0.02, 0.4, z, 16); t.cyl(0.009, 0.009, 0.04, C.white, -0.02, 0.42, z, 8); t.cyl(0.023, 0.023, 0.014, C.white, -0.02, 0.455, z, 16); }
  t.add(pipe([V(-0.03, 0.24, 0.15), V(-0.075, 0.36, 0.165), V(-0.1, 0.5, 0.15), V(-0.14, 0.585, 0.08), V(-0.2, 0.61, 0.012), V(-0.26, 0.61, 0)], 0.018, 0.012, 34, 10), B); t.add(new THREE.CylinderGeometry(0.034, 0.014, 0.055, 18), D, mat(-0.285, 0.61, 0, 0, 0, Q / 2)); t.add(new THREE.TorusGeometry(0.031, 0.007, 8, 18), B, mat(-0.312, 0.61, 0, Q / 2));
  const q = t.mesh(material, false, false); q.frustumCulled = false; q.visible = false; return q;
}
const L = V(), I = new THREE.Matrix4(), W = new THREE.Matrix4(), UP = V(0, 1, 0);
// Seen from outside it is at your lips. Through your own eyes it is smaller and a little to the right, or it would be all you see.
// This gives back where the hands have to go, in the torso's own space.
export function holdTuba(mesh, who, body, { above, eye, yaw, dip, u, puff }) {
  const a = -body.rotation.y, size = (above ? 0.95 : 0.64) * (0.12 + 0.88 * u) * puff;
  if (above) { const [mx, my] = who.mouth; L.set(mx + 0.01, my, 0).applyMatrix4(who.b[1]).applyAxisAngle(UP, -a).add(body.position); mesh.rotation.set(0, -a, 0); } else { const side = 0.2, d = 0.34; L.set(eye.x + Math.cos(yaw) * d - Math.sin(yaw) * side, eye.y - dip - 0.22, eye.z + Math.sin(yaw) * d + Math.cos(yaw) * side); mesh.rotation.set(0, -yaw - 0.28, 0); }
  mesh.scale.setScalar(size); mesh.position.copy(LIPS).multiplyScalar(-size).applyEuler(mesh.rotation).add(L); mesh.position.y -= (1 - u) * 0.5; mesh.updateMatrix();
  body.updateMatrix(); I.multiplyMatrices(body.matrix, who.b[0]).invert(); W.multiplyMatrices(I, mesh.matrix); return GRIP.map((g) => L.copy(g).applyMatrix4(W).toArray());
}
