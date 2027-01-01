// The graphics card needs a second to get its programs ready, and it can do that while the city is still being built.
// Call it after each big job. The first time it also asks for the programs that most of the city uses, before anything made of them exists.
import * as THREE from 'three';
import { boxGeo } from './kit.js';
import { outdoor, windowPane, undersea, room, tiles } from './materials.js';
import { CAST, Person } from './people.js';
let samples = null;
export function warm(renderer, scene, cam) {
  const first = !samples; if (first) {
    const box = boxGeo(1, 1, 1), map = new THREE.DataTexture(new Uint8Array(4), 1, 1), toy = (o) => new THREE.MeshLambertMaterial(o); map.colorSpace = THREE.SRGBColorSpace;
    samples = new THREE.Group(); const who = new Person(CAST[0], { lazy: true }).mesh; who.geometry = box; samples.add(who, ...[outdoor(), windowPane, undersea, room, tiles, toy({ vertexColors: true }), toy({ vertexColors: true, side: THREE.DoubleSide }), toy({ map }), toy({ map, transparent: true }), toy({ map, side: THREE.DoubleSide }), toy({ color: 'red' }), toy({ transparent: true }), toy({ transparent: true, side: THREE.BackSide }), new THREE.MeshBasicMaterial({ map }), new THREE.MeshBasicMaterial({ vertexColors: true }), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true }), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })].map((m) => new THREE.Mesh(box, m)), ...[toy({ color: 'red' }), outdoor({ map, vertexColors: false }), outdoor()].map((m) => new THREE.InstancedMesh(box, m, 1)));
    scene.add(samples);
  }
  renderer.compile(scene, cam); if (first) scene.remove(samples);
}
// waits until every program is ready, without holding anything up
export async function ready(renderer) { while (!renderer.info.programs.every((p) => p.isReady())) await new Promise((r) => setTimeout(r, 8)); }
