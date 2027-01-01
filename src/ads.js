// The advertising department. Every brand is invented, and every photo is shot with the metro's own passengers.
// Families borrowed from real New York subway cards: the skin doctor, the injury lawyer, the night school, courtesy
// cartoons, the rider of the month, the serial, the poem, and the pastel startup that buys a whole car.
import * as THREE from 'three';
import { C, Model, mat, boxGeo } from './kit.js';
import { CAST, Person, stranger } from './people.js';
import { NAME } from './name.js';
import { shared } from './materials.js';
import { paint, pattern, bands, spots, strokes } from './paint.js';
import { oval } from './toys.js';
const R = Math.random, pick = (l) => l[R() * l.length | 0], shuffle = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const who = (id, over = {}) => ({ who: { ...CAST.find((c) => c.id === id), prop: null, ...over } });

// ── the ads ── heads are full sentences, and one is chosen each time an ad is hung
export const ADS = [
  { id: 'loaf', brand: 'Loaf', look: 'startup', bg: '#cfe3ff', fg: '#23407a', heads: ['You already sleep on the train.', 'It is a mattress, and it knows it.', 'Your bed should not have an opinion.'], sub: 'Loaf mattresses arrive in a box.', art: { thing: 'mattress' } },
  { id: 'kneesy', brand: 'Kneesy', look: 'startup', bg: '#ffd9e2', fg: '#a8325a', heads: ['Your legs are very long.', 'Knees have needs.', 'You have two knees and one of these.'], sub: 'Kneesy is a gummy for tall people.', art: { thing: 'gummies' } },
  { id: 'perch', brand: 'Perch', look: 'startup', bg: '#d6f0dd', fg: '#1d6b52', heads: ['This sofa fits through your door.', 'You can sit down at home too.', 'Your floor has done enough.'], sub: 'Perch sofas click together in six minutes.', art: { thing: 'sofa' } },
  { id: 'nibbl', brand: 'nibbl', look: 'startup', bg: '#ffc53a', fg: '#7a2f16', heads: ['You could cook tonight, but who would know?', 'Dinner is already on its way.', 'We will bring you one single dumpling.'], sub: 'nibbl delivers until very late.', art: { thing: 'takeout' } },
  { id: 'quack', brand: 'Quack', look: 'startup', bg: '#c9ecf2', fg: '#17586b', heads: ['You can learn Goose in ten minutes a day.', 'Honk means hello.', 'Your neighbor has been saying something.'], sub: 'Quack teaches forty animal languages.', art: who('goose', { body: '#ff8a3c' }) },
  { id: 'chomp', brand: 'Chomp', look: 'startup', bg: '#e4dbff', fg: '#4a3596', heads: ['Eighty teeth deserve one good brush.', 'Somebody should brush those.', 'It hums while you hum.'], sub: 'The Chomp brush lasts a month per charge.', art: who('crocodile', { body: '#5b4bd6' }) },
  { id: 'cordial', brand: 'Cordial', look: 'startup', bg: '#ffdcc2', fg: '#a33d1c', heads: ['It never runs out of battery.', 'Your phone should stay where you left it.', 'You can finally slam it again.'], sub: 'Cordial landlines have a nine-foot cord.', art: who('frog', { prop: 'landline', body: '#f4513b' }) },
  { id: 'nook', brand: 'Nook & Cranny', look: 'bold', bg: '#1f3fd0', fg: '#ffffff', ac: '#ffc53a', heads: ['The closet is the bedroom.', 'It has a window if you lean.', 'You would be nine minutes from the train.'], sub: 'We list 4,000 very small homes.', art: { thing: 'house' } },
  { id: 'bigbox', brand: 'Big Box Storage', look: 'bold', bg: '#f4513b', fg: '#ffffff', ac: '#ffe08a', heads: ['Your cello needs its own apartment.', 'You own eleven lamps.', 'We will not ask what is in there.'], sub: 'Rooms start at 19 buttons a month.', art: { thing: 'boxes' } },
  { id: 'moth', brand: 'Dr. Moth', look: 'doctor', bg: '#ffffff', fg: '#c2186a', heads: ['Now you can have beautiful, soft fuzz!', 'Thank you, Dr. Moth!'], sub: 'Call 555-FUZZ. Evening visits are by lamplight.', art: who('moth', { body: '#ffffff', wear: 'tie', trim: '#f4513b' }) },
  { id: 'finn', brand: 'Finn & Finn', look: 'lawyer', bg: '#ffd21f', fg: '#14182e', ac: '#d42a1e', heads: ['DID A DOOR CLOSE ON YOUR TAIL?', 'HAVE YOU SLIPPED ON A FISH?', 'WE BITE SO YOU DO NOT HAVE TO.'], sub: 'You pay nothing until we win.', call: '1-555-TAILS', art: who('shark', { body: '#26315f', wear: 'tie', trim: '#f4513b' }) },
  { id: 'steady', brand: 'Slow & Steady College', look: 'bold', bg: '#146b4c', fg: '#ffffff', ac: '#ffd257', heads: ['You can finish your degree at your own pace.', 'It is never too late to enroll.', 'Our night classes end in the morning.'], sub: 'We teach nursing, accounting and patience.', art: who('turtle', { body: '#2b3a6a', prop: 'book' }) },
  { id: 'pearl', brand: 'Madame Pearl', look: 'doctor', bg: '#2d1b57', fg: '#ffe08a', night: true, heads: ['Madame Pearl reads eight palms at once.', 'Madame Pearl knew you would look up.'], sub: 'The first question is free. Find her above the laundromat.', art: who('octopus', { body: '#7a3fc0', wear: 'scarf', trim: '#ffc53a' }) },
  { id: 'month', brand: `${NAME} Rider of the Month`, look: 'month', bg: '#fff3d9', fg: '#2b3a6a', ac: '#f4513b', heads: ['Meet the Rider of the Month!'], art: { anyone: true } },
  { id: 'poem1', brand: 'Poetry Underground', look: 'poem', bg: '#fbf4e2', fg: '#2b3a6a', ac: '#1ba098', heads: ['Under the river'], poem: ['The river does not know we are here.', 'We go beneath it with our bread', 'and our wet umbrellas,', 'a small lit room among the fish.'] },
  { id: 'poem2', brand: 'Poetry Underground', look: 'poem', bg: '#e9f3ec', fg: '#24503f', ac: '#ff8a3c', heads: ['Window seat'], poem: ['In the tunnel I looked for the city', 'and the glass gave me my own face.', 'Then the hill let go of us', 'and there were rooftops.'] },
  { id: 'poem3', brand: 'Poetry Underground', look: 'poem', bg: '#f4e6f2', fg: '#4d2b5e', ac: '#1ba098', heads: ['Local'], poem: ['Someone is knitting a sleeve', 'one stop at a time.', 'By winter it will be as long', 'as the line.'] },
  { id: 'cat', brand: `The ${NAME} Cat`, look: 'retro', bg: '#ffe9b8', fg: '#23294a', ac: '#1ba098', heads: ['Please give your seat to anyone holding a fishbowl.', 'Please type quietly after nine.', 'Please keep your antlers inside the train.'], sub: 'The Cat says thank you.', art: who('cat', { body: '#f4513b', wear: 'scarf', trim: '#ffffff' }) },
  { id: 'sun', brand: 'The Daily TUBA', look: 'retro', bg: '#ffffff', fg: '#23294a', ac: '#f4513b', heads: ['Do not hold the doors, for they have places to be.', 'Let them off before you hop on.', 'A knapsack is not a passenger.'], sub: 'This is a message from your metro.', art: who('elephant', { body: '#ffc53a', wear: 'bag', trim: '#1ba098' }) },
  { id: 'teapot', brand: `${NAME} Safety`, look: 'bold', bg: '#ffc53a', fg: '#23294a', ac: '#23294a', heads: ['If you see a teapot, say something.'], sub: 'It belongs in the river.', art: { thing: 'teapot' } },
  { id: 'wobble', brand: 'Wobble', look: 'food', bg: '#f0503c', fg: '#fff3d9', heads: ['This flan has been waiting for you.', 'It wobbles because it is happy.', 'Dinner can be flan.'], sub: 'Wobble flan is in the cold aisle.', art: { thing: 'flan' } },
  { id: 'lidley', brand: "Lidley's", look: 'food', bg: '#1b8f86', fg: '#fff3d9', heads: ['It is soup, and it has a lid.', 'You may now bring soup on the train.', 'Tomato is a mood.'], sub: "Lidley's has made soup since a while ago.", art: { thing: 'soup' } },
  { id: 'quiet', brand: 'The Quiet Car', look: 'book', bg: '#1c2340', fg: '#ffffff', ac: '#f4513b', heads: ['Everyone was reading. One of them was not.'], sub: '“I missed my stop twice.” The Gull Landing Gazette', art: who('owl', { body: '#f4513b', prop: 'paper' }) },
  { id: 'mayor', brand: 'Goose for Mayor', look: 'bold', bg: '#2b3a6a', fg: '#ffffff', ac: '#f4513b', heads: ['I will honk for you.', 'I have never once been quiet.'], sub: 'Paid for by Friends of a Goose.', art: who('goose', { body: '#23294a', wear: 'tie', trim: '#f4513b' }) },
  { id: 'mitten', brand: 'Museum of Lost Mittens', look: 'bold', bg: '#ff94ac', fg: '#4a1630', ac: '#ffffff', heads: ['We have 11,000 left ones.', 'Yours might be here.'], sub: 'Children and snails enter free.', art: { thing: 'mitten' } },
  { id: 'serial', brand: 'The Baguette', look: 'serial', bg: '#fff3d9', fg: '#23294a', ac: '#f4513b', heads: ['The story continues next month.'], art: who('giraffe', { body: '#28b8d5', prop: 'baguette' }), art2: who('rabbit', { body: '#e0457b' }), talk: [['You told me this was your bread.', 'It was, Clementine. It was.'], ['Who was on the landline?', 'It was only the typewriter.'], ['I saw you at Upper Kettle.', 'Then you know about the shrimp.']] },
  { id: 'shrimp', brand: 'Upright', look: 'startup', bg: '#cdeee6', fg: '#0f5c55', heads: ['Your back is shaped like a shrimp.', 'This is fine for some of us.'], sub: 'Upright chairs are kind to your spine.', art: who('shrimp', { body: '#2f6fe0' }) },
];
const STARTUPS = ADS.filter((a) => a.look === 'startup' || a.id === 'nook' || a.id === 'bigbox');

// ── the photo studio ──
function thing(kind) {
  const m = new Model(), c = (r0, r1, h, col, x, y, z, rx = 0, rz = 0) => m.add(new THREE.CylinderGeometry(r1, r0, h, 40), col, mat(x, y, z, 0, rx, rz)), b = (w, h, d, col, x, y, z, r, ...a) => m.add(boxGeo(w, h, d, r, 4), col, mat(x, y, z, ...a)), up = (x, y) => y, P = (g, col, layers, x, y, z, a = 0) => paint(m, pattern(g, col, layers, 0.06), mat(x, y, z, a)), B = (g, col, l, x, y, z, a = 0) => paint(m, pattern(g, col, l), mat(x, y, z, a)), can = (r0, r1, h) => new THREE.CylinderGeometry(r1, r0, h, 40), pic = (x, y, z) => z > 0 ? [x, y] : [99, 99];
  if (kind === 'mattress') { B(boxGeo(1.9, 0.34, 1.2, 0.12, 4), '#ffffff', bands(up, [-0.025, 0.025], '#7fa6ee', '#ffffff'), 0, 0.3, 0); b(1.95, 0.16, 1.25, '#3f62b8', 0, 0.06, 0, 0.06); for (const z of [-0.3, 0.3]) b(0.4, 0.17, 0.5, '#dfeaff', -0.66, 0.53, z, 0.08, 0, 0, 0.12); b(1.05, 0.1, 1.26, '#ff94ac', 0.46, 0.47, 0, 0.045); }
  if (kind === 'gummies') { B(can(0.42, 0.42, 0.7), '#ffffff', bands(up, [-0.19, 0.15], '#f0608a', '#ffffff'), 0, 0.4, 0); c(0.36, 0.36, 0.18, '#a8325a', 0, 0.84, 0); [['#ffc53a', 0.7, 0.3], ['#19aaa0', 0.62, -0.32], ['#ff8a3c', -0.68, 0.34], ['#b596ea', 0.9, 0], ['#f4513b', -0.72, -0.2]].forEach(([k, x, z]) => { b(0.17, 0.24, 0.14, k, x, 0.14, z, 0.06); b(0.14, 0.13, 0.13, k, x, 0.31, z, 0.05); }); }
  if (kind === 'sofa') { b(1.9, 0.3, 0.8, '#2f9e78', 0, 0.35, 0, 0.1); b(1.9, 0.75, 0.24, '#2f9e78', 0, 0.62, -0.36, 0.1); for (const e of [-1, 1]) { b(0.24, 0.52, 0.84, '#27896a', e * 0.92, 0.45, 0, 0.1); b(0.72, 0.17, 0.62, '#46bb92', e * 0.38, 0.56, 0.06, 0.07); c(0.04, 0.05, 0.2, C.wood, e * 0.8, 0.1, 0.3); } b(0.34, 0.34, 0.12, '#ffc53a', -0.55, 0.77, -0.05, 0.05, 0, -0.25, 0.15); }
  if (kind === 'takeout') { B(boxGeo(0.8, 0.62, 0.62, 0.05, 4), '#fffaf0', bands(up, [-0.04, 0.1], '#f4513b', '#fffaf0'), 0, 0.33, 0); m.add(new THREE.TorusGeometry(0.3, 0.02, 10, 30, Math.PI), '#9aa3b8', mat(0, 0.62, 0)); for (const [x, z] of [[-0.18, 0.05], [0.12, -0.05], [0.02, 0.16]]) m.add(new THREE.SphereGeometry(0.17, 24, 16), '#ffe6bd', mat(x, 0.68, z)); for (const e of [-0.05, 0.05]) c(0.018, 0.025, 1.1, '#a0633d', 0.5 + e, 0.66, 0.1 + e, 0.1, -0.5 + e); }
  if (kind === 'house') { b(0.62, 0.9, 0.6, '#ffc53a', 0, 0.45, 0, 0.05); m.add(new THREE.ConeGeometry(0.56, 0.42, 4), '#f4513b', mat(0, 1.11, 0, Math.PI / 4)); b(0.2, 0.36, 0.05, '#19aaa0', -0.13, 0.2, 0.3, 0.02); for (const [x, y] of [[0.15, 0.32], [-0.14, 0.68], [0.15, 0.68]]) { b(0.18, 0.2, 0.04, '#fffaf0', x, y, 0.3, 0.02); b(0.12, 0.14, 0.05, '#6fc3e8', x, y, 0.31, 0.02); } b(1.7, 0.08, 0.9, '#4fbf7a', 0, 0, 0, 0.03); b(0.42, 1.5, 0.5, '#8fa6ff', -0.56, 0.75, -0.02, 0.05); b(0.42, 1.3, 0.5, '#ff94ac', 0.56, 0.65, -0.02, 0.05); }
  if (kind === 'boxes') { const q = (w, x, y, z, a) => { B(boxGeo(w, w * 0.75, w, 0.03, 4), '#d9a066', bands((x, y, z) => z, [-0.08 * w, 0.08 * w], '#f4e0b8', '#d9a066'), x, y + w * 0.375, z, a); }; q(0.8, -0.35, 0, 0, 0.2); q(0.7, 0.48, 0, 0.1, -0.2); q(0.6, 0, 0.58, 0, 0.4); c(0.05, 0.05, 0.6, '#ffc53a', 0.02, 1.3, 0); c(0.28, 0.16, 0.26, '#fff3d9', 0.02, 1.68, 0); }
  if (kind === 'teapot') { m.add(new THREE.SphereGeometry(0.5, 36, 24), C.tomato, mat(0, 0.5, 0).scale(new THREE.Vector3(1.1, 0.9, 1.1))); c(0.24, 0.24, 0.08, '#fffaf0', 0, 0.95, 0); m.add(new THREE.SphereGeometry(0.08, 16, 12), '#fffaf0', mat(0, 1.06, 0)); c(0.12, 0.06, 0.5, C.tomato, 0.68, 0.62, 0, 0, -0.8); m.add(new THREE.TorusGeometry(0.24, 0.055, 12, 26), C.tomato, mat(-0.6, 0.55, 0)); }
  if (kind === 'flan') { c(0.85, 0.85, 0.05, '#fffaf0', 0, 0.02, 0); c(0.62, 0.62, 0.03, '#b8561c', 0, 0.06, 0); P(can(0.52, 0.4, 0.46), '#ffcf6b', [[(x, y, z) => { const a = Math.atan2(z, x); return y - 0.1 + 0.1 * Math.cos(a * 5 + 0.6) + 0.04 * Math.sin(a * 2); }, '#b8561c']], 0, 0.29, 0); c(0.4, 0.36, 0.05, '#b8561c', 0, 0.54, 0); m.add(new THREE.SphereGeometry(0.09, 20, 14), '#d42a3a', mat(0, 0.64, 0)); }
  if (kind === 'soup') { P(can(0.44, 0.44, 0.9), '#f4513b', [...bands(up, [-0.22, 0.14], '#fffaf0', '#f4513b'), [oval(0, -0.05, 0.13, 0.11, pic), '#f4513b'], [strokes([[-0.06, 0.075, 0, 0.05], [0.06, 0.075, 0, 0.05]], 0.03, pic), '#4fbf7a']], 0, 0.46, 0); for (const y of [0.02, 0.9]) c(0.46, 0.46, 0.05, '#c3c8d8', 0, y, 0); c(0.5, 0.48, 0.09, '#ffc53a', 0, 0.98, 0); m.add(new THREE.SphereGeometry(0.08, 16, 12), '#ffc53a', mat(0, 1.07, 0)); }
  if (kind === 'mitten') { P(boxGeo(0.62, 0.86, 0.3, 0.145, 4), '#3f7fe0', [[spots([-0.14, 0, 0.14].map((x) => [x, 0.18 - Math.abs(x), 0.15, 0.045])), '#fffaf0']], 0, 0.72, 0); b(0.24, 0.46, 0.26, '#3f7fe0', 0.4, 0.62, 0, 0.12, 0, 0, -0.55); b(0.66, 0.26, 0.34, '#fffaf0', 0, 0.2, 0, 0.09); }
  return new THREE.Mesh(m.geo(), new THREE.MeshLambertMaterial({ vertexColors: true }));
}
export class Studio {
  constructor(renderer) {
    this.r = renderer; this.shots = new Map(); this.cache = new Map(); this.rider = 0; const s = this.scene = new THREE.Scene(); s.add(new THREE.HemisphereLight('#ffffff', '#ead9c8', 2.3)); const l = new THREE.DirectionalLight('#fff3dc', 1.9); l.position.set(2.5, 4, 5); s.add(l); this.cam = new THREE.PerspectiveCamera(22, 1, 0.1, 50); this.rt = new THREE.WebGLRenderTarget(512, 512, { samples: 4, type: THREE.HalfFloatType });
    this.lut = Uint8Array.from({ length: 4097 }, (_, i) => { const v = i / 4096; return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); });
  }
  // the graphics card can already get ready for both kinds of picture while the city is being built
  warm() { const { r, scene, cam } = this, l = [new Person(CAST[0], { lazy: true }).mesh, new THREE.Mesh(boxGeo(1, 1, 1), new THREE.MeshLambertMaterial({ vertexColors: true }))]; l[0].geometry = l[1].geometry; l[0].receiveShadow = false; scene.add(...l); r.setRenderTarget(this.rt); r.compile(scene, cam); r.setRenderTarget(null); this.kept = l; scene.remove(...l); }
  // a cut-out picture of a passenger from the chest up, or of a product
  shoot(key, art) {
    if (this.shots.has(key)) return this.shots.get(key); const { r, scene, cam } = this; let o;
    if (art.thing) { o = new THREE.Group(); o.add(thing(art.thing)); o.rotation.y = -0.45; const bx = new THREE.Box3().setFromObject(o), c = bx.getCenter(new THREE.Vector3()), rad = bx.getSize(new THREE.Vector3()).length() / 2; cam.position.set(c.x, c.y + rad * 1.5, c.z + rad * 5); cam.lookAt(c); }
    else { const p = new Person(art.who, { seed: 2.2 }); for (let i = 0; i < 30; i++) p.pose(art.who.prop === 'landline' ? 'stand' : 'stand', art.who.prop === 'landline' ? 9 : 0.4, 0.1, 0, { lookAt: 0.12 }); o = p.mesh; p.u.uDay.value = 1; p.next = 5; p.shut = 0; o.receiveShadow = false; o.frustumCulled = false; o.rotation.y = -Math.PI / 2 + 0.3; const y = art.who.leg + 0.66; cam.position.set(0, y + 0.12, 3.9); cam.lookAt(0, y, 0); }
    scene.add(o); const old = [r.getClearAlpha(), r.shadowMap.enabled, r.getClearColor(new THREE.Color())], sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam);
    const N = 512, px = new Uint16Array(N * N * 4); r.readRenderTargetPixels(this.rt, 0, 0, N, N, px); r.setRenderTarget(null); r.setClearColor(old[2], old[0]); r.shadowMap.autoUpdate = sm; scene.remove(o);
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N), H = THREE.DataUtils.fromHalfFloat; let x0 = N, x1 = 0, y0 = N, y1 = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4, al = Math.min(1, H(px[a + 3])); if (al <= 0.01) continue; for (let c = 0; c < 3; c++) im.data[b + c] = this.lut[Math.min(4096, Math.max(0, H(px[a + c]) / al * 4096)) | 0]; im.data[b + 3] = al * 255; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    g.putImageData(im, 0, 0); const shot = { cv, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, bust: !art.thing }; this.shots.set(key, shot); return shot;
  }
  // hang an ad: returns a texture for a card of w by h metres
  print(ad, w, h, variant = R() * ad.heads.length | 0) {
    let art = ad.art, key = ad.id, rider = null; if (art?.anyone) { this.rider = (this.rider + 1) % 8; const c = CAST[(this.first ??= R() * CAST.length | 0, this.first + this.rider * 7) % CAST.length]; rider = (this.riders ??= new Map()).get(this.rider) || { ...stranger(c, Object.assign(() => R(), { pick, range: (a, b) => a + (b - a) * R() })), prop: null }; this.riders.set(this.rider, rider); key += this.rider; art = { who: rider }; }
    const talk = ad.talk ? R() * ad.talk.length | 0 : 0, id = [key, variant, talk, w, h].join(); if (this.cache.has(id)) return this.cache.get(id);
    const res = w / h > 3 ? 460 : 340, cv = document.createElement('canvas'); cv.width = Math.round(w * res); cv.height = Math.round(h * res); const g = cv.getContext('2d'); g.scale(cv.width / w, cv.height / h);
    draw(g, w, h, { ...ad, head: ad.heads[variant], rider, talk: ad.talk?.[talk] }, art ? this.shoot(key, art) : null, ad.art2 ? this.shoot(key + '2', ad.art2) : null);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.cache.set(id, t); return t;
  }
  // a fresh hand of ads for one car, with no repeats. Sometimes one brand has bought the whole car.
  deal(n, takeover = false, avoid = []) { if (takeover) { const a = pick(STARTUPS); return Array(n).fill(a); } const fresh = shuffle(ADS.filter((a) => !avoid.includes(a))), rest = shuffle(avoid); return [...fresh, ...rest].slice(0, n); }
}

// ── layout ──
const FONT = { head: 'Caprasimo', plain: 'Rubik', serif: '"Young Serif"', block: 'Bungee' };
// the largest size at which str wraps into the box, then draws it
function fit(g, str, x, y, w, h, color, { font = 'Rubik', weight = 800, align = 'left', lh = 1.08, max = 9, v = 'middle' } = {}) {
  // widths are measured once at one size and scaled, which is also how the words get drawn
  g.font = `${weight} 100px ${font}`; const seen = new Map(), width = (q, s) => { let v = seen.get(q); if (v === undefined) seen.set(q, v = g.measureText(q).width / 100); return v * s; };
  const wrap = (s) => { const out = []; let l = ''; for (const q of str.split(' ')) { const t = l ? l + ' ' + q : q; if (width(t, s) > w && l) { out.push(l); l = q; } else l = t; } out.push(l); return out; };
  let lo = 0.01, hi = Math.min(max, h), best = [str]; for (let i = 0; i < 12; i++) { const s = (lo + hi) / 2, l = wrap(s); if (l.length * s * lh <= h && l.every((q) => width(q, s) <= w)) { lo = s; best = l; } else hi = s; }
  const S = lo, H = best.length * S * lh, top = y + (v === 'top' ? 0 : v === 'bottom' ? h - H : (h - H) / 2); g.save(); g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.font = `${weight} 100px ${font}`; best.forEach((q, i) => { g.save(); g.translate(align === 'center' ? x + w / 2 : align === 'right' ? x + w : x, top + (i + 0.53) * S * lh); g.scale(S / 100, S / 100); g.fillText(q, 0, 0); g.restore(); }); g.restore(); return S;
}
// busts sit on the bottom edge, and products float in the middle
function photo(g, s, x, y, w, h, flip = false) { if (!s) return; const k = Math.min(w / s.w, h / s.h), W = s.w * k, H = s.h * k, X = x + (w - W) / 2, Y = s.bust ? y + h - H : y + (h - H) / 2; g.save(); if (flip) { g.translate(2 * X + W, 0); g.scale(-1, 1); } g.drawImage(s.cv, s.x, s.y, s.w, s.h, X, Y, W, H); g.restore(); }
const rect = (g, c, x, y, w, h, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const mixc = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
function rainbow(g, w, h, night) { const q = g.createLinearGradient(0, 0, w, h * 0.4); (night ? ['#2d1b57', '#5a2a8c', '#2d1b57'] : ['#ffb3c7', '#ffe08a', '#b9f0c0', '#a9dcff', '#d9bfff']).forEach((c, i, l) => q.addColorStop(i / (l.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, w, h); if (night) for (let i = 0; i < 26; i++) rect(g, '#ffe08a', (i * 0.7548777 % 1) * w, (i * 0.5698403 % 1) * h, h * 0.012, h * 0.012, h * 0.006); }
function draw(g, w, h, a, s, s2) {
  const m = Math.min(w, h) * 0.08, strip = w / h > 3, tall = h > w; rect(g, a.bg, 0, 0, w, h); const F = a.fg, A = a.ac || F;
  const hf = { startup: { font: FONT.head, weight: 400 }, food: { font: FONT.head, weight: 400 }, book: { font: FONT.serif, weight: 400 }, retro: { font: FONT.serif, weight: 400 }, doctor: { font: FONT.serif, weight: 400 }, lawyer: { font: FONT.plain, weight: 900 } }[a.look] || { font: FONT.plain, weight: 800 }, bf = a.look === 'startup' || a.look === 'food' ? { font: FONT.head, weight: 400 } : hf;
  if (a.look === 'doctor') rainbow(g, w, h, a.night);
  if (a.look === 'poem') {
    if (strip) { rect(g, A, 0, 0, w * 0.018, h); fit(g, a.head, m * 2.4, m, w * 0.24, h * 0.5, A, { font: FONT.serif, weight: 400, max: h * 0.26 }); fit(g, a.brand, m * 2.4, h * 0.62, w * 0.24, h * 0.24, F, { weight: 600, max: h * 0.12 }); a.poem.forEach((l, i) => fit(g, l, w * 0.3 + (i > 1 ? w * 0.345 : 0), m + (i % 2) * h * 0.42, w * 0.335, h * 0.4, F, { font: FONT.serif, weight: 400, max: h * 0.155 })); }
    else { rect(g, A, 0, 0, w, h * 0.03); fit(g, a.head, m, h * 0.1, w - 2 * m, h * 0.16, A, { font: FONT.serif, weight: 400 }); fit(g, a.poem.join(' '), m, h * 0.3, w - 2 * m, h * 0.48, F, { font: FONT.serif, weight: 400, lh: 1.35, v: 'top' }); fit(g, a.brand, m, h * 0.87, w - 2 * m, h * 0.07, F, { weight: 600 }); } return;
  }
  if (a.look === 'serial') {
    const T = a.talk, bub = (str, x, y, W, H, tip) => { rect(g, '#ffffff', x, y, W, H, Math.min(W, H) * 0.2); g.beginPath(); g.moveTo(tip[0], tip[1]); g.lineTo(x + W * 0.4, y + H * 0.8); g.lineTo(x + W * 0.6, y + H * 0.8); g.fill(); fit(g, str, x + W * 0.07, y + H * 0.1, W * 0.86, H * 0.8, F, { weight: 700, align: 'center' }); };
    if (strip) { rect(g, '#9fd6e8', w * 0.2, 0, w * 0.4, h); rect(g, '#ffc7a8', w * 0.605, 0, w * 0.395, h); photo(g, s, w * 0.2, h * 0.04, w * 0.14, h * 0.96); photo(g, s2, w * 0.86, h * 0.04, w * 0.13, h * 0.96, true); bub(T[0], w * 0.355, h * 0.14, w * 0.23, h * 0.56, [w * 0.335, h * 0.72]); bub(T[1], w * 0.62, h * 0.14, w * 0.23, h * 0.56, [w * 0.868, h * 0.72]); fit(g, a.brand, m, h * 0.08, w * 0.2 - 2 * m, h * 0.5, A, { font: FONT.serif, weight: 400 }); fit(g, a.head, m, h * 0.62, w * 0.2 - 2 * m, h * 0.3, F, { weight: 600 }); }
    else { fit(g, a.brand, m, h * 0.03, w - 2 * m, h * 0.1, A, { font: FONT.serif, weight: 400, align: 'center' }); rect(g, '#9fd6e8', m, h * 0.15, w - 2 * m, h * 0.37); rect(g, '#ffc7a8', m, h * 0.54, w - 2 * m, h * 0.37); photo(g, s, m, h * 0.19, w * 0.4, h * 0.33); photo(g, s2, w * 0.55, h * 0.58, w * 0.38, h * 0.33, true); bub(T[0], w * 0.47, h * 0.17, w * 0.44, h * 0.16, [w * 0.4, h * 0.36]); bub(T[1], m * 1.6, h * 0.56, w * 0.44, h * 0.16, [w * 0.6, h * 0.75]); fit(g, a.head, m, h * 0.925, w - 2 * m, h * 0.055, F, { weight: 600, align: 'center' }); } return;
  }
  if (a.look === 'month') {
    const r = a.rider, name = `This rider is a ${r.id}.`.replace('a elephant', 'an elephant').replace('a owl', 'an owl').replace('a octopus', 'an octopus').replace('a axolotl', 'an axolotl');
    if (strip) { rect(g, A, 0, 0, w, h * 0.09); rect(g, A, 0, h * 0.91, w, h * 0.09); rect(g, '#9fd6e8', w * 0.03, h * 0.09, w * 0.17, h * 0.82); photo(g, s, w * 0.035, h * 0.12, w * 0.16, h * 0.79); fit(g, a.head, w * 0.23, h * 0.12, w * 0.36, h * 0.76, A, { font: FONT.serif, weight: 400 }); fit(g, `${name} “${r.line}”`, w * 0.62, h * 0.14, w * 0.36, h * 0.72, F, { font: FONT.serif, weight: 400, max: h * 0.2 }); }
    else { rect(g, A, 0, 0, w, h * 0.03); fit(g, a.head, m, h * 0.05, w - 2 * m, h * 0.18, A, { font: FONT.serif, weight: 400, align: 'center' }); rect(g, '#9fd6e8', m, h * 0.25, w - 2 * m, h * 0.46, m * 0.6); photo(g, s, m, h * 0.27, w - 2 * m, h * 0.44); fit(g, `${name} “${r.line}”`, m, h * 0.73, w - 2 * m, h * 0.17, F, { font: FONT.serif, weight: 400, align: 'center' }); fit(g, NAME, m, h * 0.915, w - 2 * m, h * 0.06, A, { font: FONT.block, weight: 400, align: 'center' }); } return;
  }
  if (a.look === 'startup') rect(g, mixc(a.bg, '#ffffff', 0.45), strip ? w * 0.0 : tall ? w * 0.08 : w * 0.02, strip ? -h * 0.4 : tall ? h * 0.36 : h * 0.1, strip ? w * 0.24 : tall ? w * 0.84 : w * 0.36, strip ? h * 1.8 : tall ? w * 0.84 : h * 0.8, 9);
  if (a.look === 'food') { g.fillStyle = mixc(a.bg, '#ffffff', 0.09); const cx = strip ? w * 0.12 : tall ? w / 2 : w * 0.22, cy = tall ? h * 0.6 : h / 2; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(cx, cy); const q = i / 16 * Math.PI * 2; g.arc(cx, cy, w + h, q, q + Math.PI / 16); g.fill(); } if (!strip) { g.save(); g.restore(); } }
  if (strip) {
    // a card is read from left to right: the picture, the line, the name
    const px = a.look === 'lawyer' || a.look === 'mayor' ? 0.19 : 0.21, bw = 0.25; photo(g, s, w * 0.015, s?.bust ? h * 0.03 : h * 0.07, w * px, s?.bust ? h * 0.97 : h * 0.86); const x = w * (px + 0.035), W = w * (1 - px - bw - 0.06);
    if (a.look === 'retro') rect(g, A, 0, 0, w, h * 0.06), rect(g, A, 0, h * 0.94, w, h * 0.06);
    fit(g, a.head, x, h * 0.09, W, h * (a.sub ? 0.56 : 0.8), F, { ...hf, max: h * 0.42 }); if (a.sub) fit(g, a.sub, x, h * 0.69, W, h * 0.2, F, { weight: 500, max: h * 0.15 });
    const bx = w * (1 - bw - 0.005); if (a.look === 'lawyer') { rect(g, A, bx, 0, w * bw + 1, h); fit(g, a.brand, bx + m, h * 0.1, w * bw - 2 * m, h * 0.36, '#ffffff', { font: FONT.serif, weight: 400, align: 'center' }); fit(g, a.call, bx + m, h * 0.5, w * bw - 2 * m, h * 0.4, a.bg, { weight: 900, align: 'center' }); }
    else if (a.look === 'bold') { rect(g, A, bx, 0, w * bw + 1, h); fit(g, a.brand, bx + m, h * 0.12, w * bw - 2 * m, h * 0.76, A === '#ffffff' ? F : a.bg, { weight: 900, align: 'center', max: h * 0.38 }); } else fit(g, a.brand, bx + m, h * 0.14, w * bw - 2.4 * m, h * 0.72, a.look === 'retro' || a.look === 'book' ? A : F, { ...bf, align: 'center', max: h * 0.5 });
    return;
  }
  if (tall) {
    const bar = a.look === 'lawyer' || a.look === 'bold'; if (a.look === 'retro') { rect(g, A, 0, 0, w, h * 0.12); fit(g, a.brand, m, h * 0.015, w - 2 * m, h * 0.09, '#ffffff', { ...bf, align: 'center' }); }
    const top = a.look === 'retro' ? 0.15 : 0.05; photo(g, s, w * 0.09, h * 0.38, w * 0.82, h * (s?.bust ? 0.42 : 0.38)); fit(g, a.head, m, h * top, w - 2 * m, h * (0.37 - top), F, { ...hf, align: a.look === 'startup' || a.look === 'food' ? 'center' : 'left', max: w * 0.19 });
    rect(g, bar ? A : a.look === 'doctor' ? (a.night ? '#1c1038' : '#ffffff') : a.bg, 0, h * 0.8, w, h * 0.2); const ink = bar ? (A === '#ffffff' ? F : a.look === 'lawyer' ? '#ffffff' : a.bg) : F;
    if (a.look === 'retro') fit(g, a.sub, m, h * 0.83, w - 2 * m, h * 0.13, F, { font: FONT.serif, weight: 400, align: 'center' }); else { fit(g, a.call || a.brand, m, h * 0.815, w - 2 * m, h * 0.1, a.look === 'book' ? A : ink, { ...(a.call ? { weight: 900 } : bf), align: 'center' }); if (a.sub) fit(g, a.call ? `${a.brand} say you pay nothing until we win.` : a.sub, m, h * 0.92, w - 2 * m, h * 0.065, ink, { weight: 600, align: 'center' }); } return;
  }
  photo(g, s, w * 0.02, h * (s?.bust ? 0.06 : 0.14), w * 0.36, h * (s?.bust ? 0.94 : 0.72)); fit(g, a.head, w * 0.42, h * 0.08, w * 0.54, h * 0.5, F, { ...hf, max: h * 0.24 }); if (a.sub) fit(g, a.sub, w * 0.42, h * 0.6, w * 0.54, h * 0.11, F, { weight: 600, max: h * 0.09 }); fit(g, a.call || a.brand, w * 0.42, h * 0.74, w * 0.54, h * 0.18, a.look === 'food' ? F : A === '#ffffff' ? F : A, { ...(a.call ? { weight: 900 } : bf) });
}

// ── where they hang ──
// every car card belongs to a car, and platform posters scroll to a new ad every so often
export class Hoardings {
  constructor(renderer) { this.studio = new Studio(renderer); this.studio.warm(); this.boards = []; this.jobs = new Map(); this.tick = this.nap = 0; }
  // Cards are pasted up one at a time, so nothing stutters while you ride. The ones closest to you go first, and the ones far away wait until you come by
  hangTrain(t) { const buy = R() < 0.75 ? R() * 3 | 0 : -1, seen = []; t.cars.forEach((k, c) => { const hand = this.studio.deal(k.cards.length, c === buy, seen); let v = 0; k.cards.forEach((m, i) => { const ad = hand[i]; if (c !== buy) seen.push(ad); const n = c === buy ? v++ % ad.heads.length : undefined, job = () => { m.material.map = this.studio.print(ad, m.userData.w, m.userData.h, n); }; job.at = k.matrix; this.jobs.set(m, job); }); k.ads = hand.map((a) => a.id); }); }
  board(w, h, make) { // two ads share one texture, and the window onto it slides
    const cv = document.createElement('canvas'); cv.width = Math.round(w * 340); cv.height = Math.round(h * 340) * 2; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.y = 0.5; t.wrapT = THREE.RepeatWrapping; const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), make(t)), b = { cv, t, w, h, mesh, due: 5 + R() * 14, slide: -1 }; b.now = this.next(b); b.then = this.next(b); { const g = cv.getContext('2d'); g.fillStyle = '#2b3a6a'; g.fillRect(0, 0, cv.width, cv.height); } const job = () => this.paint(b); job.at = mesh.matrixWorld; this.jobs.set(mesh, job); this.boards.push(b); return mesh; }
  next(b) { const up = this.boards.flatMap((q) => [q.now, q.then]).concat(b.now); const l = ADS.filter((a) => !up.includes(a)); return pick(l.length ? l : ADS.filter((a) => a !== b.now && a !== b.then)); }
  paint(b) { const g = b.cv.getContext('2d'), H = b.cv.height / 2; [b.now, b.then].forEach((a, i) => { const im = (i ? null : b.kept) || this.studio.print(a, b.w, b.h).image; if (i) b.kept = im; g.drawImage(im, 0, i * H, b.cv.width, H); }); b.t.offset.y = 0.5; b.t.needsUpdate = true; }
  // everything on the list at once, for still pictures
  flush() { for (const [m, job] of this.jobs) { this.jobs.delete(m); job(); } }
  far(at) { const e = at.elements, y = shared.uEye.value; return Math.hypot(e[12] - y.x, e[13] - y.y, e[14] - y.z); }
  // one job every other frame, or as many as fit when it is right in front of you
  work() { if (this.tick < this.nap) return; const t = performance.now(); do { let best = null, d = 260; this.jobs.forEach((job, m) => { const q = this.far(job.at); if (q < d) { d = q; best = m; } }); if (!best) this.nap = this.tick + 15; if (!best || (d > 14 && this.tick % 2)) return; const job = this.jobs.get(best); this.jobs.delete(best); job(); if (d > 14) return; } while (performance.now() - t < 6); }
  update(dt) { if (++this.tick === 1) for (const b of this.boards) b.mesh.updateWorldMatrix(true, false); else if (this.jobs.size) this.work(); for (const b of this.boards) { if (this.far(b.mesh.matrixWorld) > 160 || this.jobs.has(b.mesh)) continue; if (b.slide >= 0) { b.slide = Math.min(1, b.slide + dt / 1.3); const u = b.slide * b.slide * (3 - 2 * b.slide); b.t.offset.y = 0.5 - u * 0.5; if (b.slide === 1) { b.slide = -1; b.now = b.then; b.then = this.next(b); this.paint(b); b.due = 12 + R() * 10; } } else if ((b.due -= dt) < 0) b.slide = 0; } }
}
