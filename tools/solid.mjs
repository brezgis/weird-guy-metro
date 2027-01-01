// one shape out of the coloured pieces that pattern() in src/paint.js makes, for the tools that measure people
export const solid = (THREE) => (l) => {
  if (!Array.isArray(l)) return l.clone();
  const P = [], N = [], I = []; for (const [g] of l) { const o = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); I.push(...Array.from(g.index.array, (i) => i + o)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g.setIndex(I);
};
