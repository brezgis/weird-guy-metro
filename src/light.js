// How light falls on everything. Every material in the game gets it from here, so a change in this file changes the whole world.
//   outdoors   sunshine: warm where it falls, a little cool in the shade, a soft shine on toy plastic. Every MeshLambertMaterial has it without asking
//   indoors    lamplight: for the stations, and for people and trains while they are underground
//   water      what you see under the river when there is nothing there, and haze, which is how things disappear into it
// To light something new, use what is there: 'room' or 'tiles' in a station, 'printed(map)' for a sign on its wall, 'outdoor' or any Lambert material under the sky (all in materials.js).
// To hang a lamp, draw it with Model.lamp(...), or set model.glow = true around an add. In a station it then lights the floor, the walls and the people around it by itself; under the sky it only glows.
// A Lambert material with its own onBeforeCompile has to call lightUniforms(s) in it. A ShaderMaterial that calls indoors() needs ...LIGHT and ...LAMPS in its uniforms.
// The strengths are uniforms, so they can be tried out from the console: METRO.LIGHT.uShine.value = 2, or METRO.LIGHT.uLamp.value = 0 to switch the lamps off
import * as THREE from 'three';
import { STOP_S, frame } from './path.js';
export const LIGHT = { uShine: { value: 1 }, uRim: { value: 1 }, uGround: { value: 1 }, uLamp: { value: 1 } };
// The lamps near you. uLampAt: where one hangs, and how high the floor below it is. uLampInk: its colour and strength, and 1 / reach². uLampFar: what is farther from this point than w gets a steady light instead
const N = 12, v4 = () => Array.from({ length: N }, () => new THREE.Vector4());
export const LAMPS = { uLampAt: { value: v4() }, uLampInk: { value: v4() }, uLampFar: { value: new THREE.Vector4(0, 0, 0, 1e6) } };
export const GLSL = `
#ifndef TUBA_LIGHT
#define TUBA_LIGHT
uniform float uShine, uRim, uGround;
// n: the way a surface faces, e: the way to your eye, l: the way to the light. All of them in the world, and one long
float shineOf(vec3 n, vec3 e, vec3 l, float tight) { return pow(max(dot(n, normalize(l + e)), 0.), tight) * uShine; }
float rimOf(vec3 n, vec3 e) { float f = 1. - clamp(abs(dot(n, e)), 0., 1.); return f * f * f * uRim; }
// walls and legs are a little darker where they meet the floor. h: metres above it
float groundOf(vec3 n, float h) { return 1. - .24 * uGround * exp(-max(h, 0.) * 1.5) * (1. - n.y * n.y); }
uniform vec4 uLampAt[${N}], uLampInk[${N}], uLampFar; uniform float uLamp;
const vec3 STEADY = vec3(.20, .172, .125);
// the pools of light under the lamps, and their reflections in shiny things. A lamp reaches no lower than its own floor and not much higher than itself, so stations on top of each other keep their light to themselves
void lampsAt(vec3 p, vec3 n, vec3 e, inout vec3 pool, inout vec3 shine) {
  float up = max(n.y, 0.), soft = 1. + .5 * min(n.y, 0.);   // floors get round pools, and ceilings only half the light, or the lamps would drown in it
  for (int i = 0; i < ${N}; i++) { vec4 k = uLampInk[i], at = uLampAt[i]; if (k.w == 0.) break; vec3 d = at.xyz - p; float q = dot(d, d), w = 1. - q * k.w, near = dot(n, d); if (w <= 0.) continue;
    float r = inversesqrt(q); w *= w * clamp((p.y - at.w) * 2. + 1.4, 0., 1.) * clamp(1.9 + d.y * .7, 0., 1.);
    float o = 1. + .4 * (q - d.y * d.y); pool += k.rgb * (soft * w * max(.22 + .78 * near * r, 0.) * 1.7 / (1. + q * .32) * mix(1., .45 + 1.5 / (o * o), up)); vec3 m = d * r + e; float s = max(dot(n, m), 0.); s = s * s / dot(m, m); s *= s; s *= s; s *= s; s *= s; shine += k.rgb * (w * s); }
}
// p: where, h: metres above the floor, own: how much of its light a thing brings along, from 0 for a wall to 1 for the inside of a train
vec3 indoors(vec3 c, vec3 n, vec3 e, vec3 p, float h, float gloss, float own) {
  vec3 l = vec3(.72, .725, .765) + n.y * vec3(.11, .105, .08) + (n.x * .06 + n.z * .035) * vec3(1., .9, .7), pool = vec3(0.), shine = vec3(0.);
  if (own < 1.) { lampsAt(p, n, e, pool, shine); pool = mix(pool, STEADY, smoothstep(.6, 1., distance(p, uLampFar.xyz) / uLampFar.w)); pool /= 1. + .9 * pool; }
  vec3 o = c * (l + mix(pool, STEADY, own) * uLamp) * groundOf(n, h);
  o += gloss * uShine * (1. - own) * .3 * shine; if (own > 0.) o += gloss * own * shineOf(n, e, vec3(.17, .97, .17), 34.) * vec3(.17, .16, .13);
  return o + rimOf(n, e) * .13 * mix(c, vec3(.8, .88, 1.), .45);
}
// sun: the colour of the light that gets here, shadows and all
void outdoors(inout vec3 direct, inout vec3 ambient, vec3 c, vec3 n, vec3 e, vec3 l, vec3 sun, float h) {
  float nl = dot(n, l), lit = clamp(sun.g * nl * 3., 0., 1.) * smoothstep(.0, .14, nl), flat_ = 1. - .85 * smoothstep(.93, 1., n.y);
  ambient *= mix(vec3(.96, 1., 1.09), vec3(1.), lit) * groundOf(n, h);
  direct *= smoothstep(.0, .14, nl);
  direct += c * sun * smoothstep(0., .35, nl) * (1. - smoothstep(.3, .8, nl)) * vec3(.26, .10, .0);
  direct += sun * shineOf(n, e, l, 38.) * .2 * flat_ * step(0., nl);
  ambient += rimOf(n, e) * flat_ * (.55 + .45 * n.y) * mix(c, vec3(.62, .86, 1.), .5) * .2;
  // snow and white walls come near white slowly and never go flat
  vec3 all = max(direct + ambient, vec3(1e-4)); all = mix(all, vec3(max(all.r, max(all.g, all.b))), .5); vec3 k = mix(vec3(1.), (.8 + .2 * (1. - exp((.8 - all) / .16))) / all, step(.8, all)); direct *= k; ambient *= k;
}
// d: the way you are looking
vec3 water(vec3 d, float t) {
  vec3 c = mix(vec3(.012, .11, .36), vec3(.03, .33, .64), smoothstep(-.45, .1, d.y)); c = mix(c, vec3(.2, .68, .86), smoothstep(.05, .95, d.y));
  vec2 q = d.xz / (abs(d.y) + .55); float s = sin(q.x * 6. + q.y * 2.3 + t * .16) * sin(q.x * 2.7 - q.y * 3.4 - t * .11);
  return c + vec3(.10, .20, .18) * smoothstep(.15, 1., s) * smoothstep(-.05, .6, d.y);
}
float hazeOf(float metres) { float k = metres * .042; return 1. - exp(-k * k); }
#endif
`;
// people and trains call indoors() for the part of them that is underground
export const EYE = `vec3 wN = inverseTransformDirection(normal, viewMatrix), wE = inverseTransformDirection(normalize(vViewPosition), viewMatrix), wP = (-vViewPosition - viewMatrix[3].xyz) * mat3(viewMatrix);`;

// Every Lambert material: the sun and the sky go through outdoors() before three.js adds them up. The uniforms are shared, so they are the same everywhere
const { ShaderChunk } = THREE;
export const lightUniforms = (s) => Object.assign(s.uniforms, LIGHT, LAMPS);
THREE.MeshLambertMaterial.prototype.onBeforeCompile = lightUniforms;   // a material with its own onBeforeCompile calls lightUniforms(s) there
// Soft shadows. three.js turns its five samples round at random in every pixel, which shows as dots, so this is an even 3 x 3 filter in four samples instead.
const patch = (chunk, from, to) => { const t = ShaderChunk[chunk], n = t.replace(from, to); if (n === t) console.warn('light.js: three.js has changed its ' + chunk); ShaderChunk[chunk] = n; };
patch('shadowmap_pars_fragment', /float radius = shadowRadius \* texelSize\.x;\s*float phi = interleavedGradientNoise[^;]*;\s*shadow = \([\s\S]*?\) \* 0\.2;/, `
  vec2 uv = shadowCoord.xy * shadowMapSize, b = floor(uv + .5), f = uv + .5 - b; b -= .5;
  vec2 w0 = 3. - 2. * f, w1 = 1. + 2. * f, o0 = (2. - f) / w0 - 1., o1 = f / w1 + 1.;
  shadow = (w0.x * (w0.y * texture(shadowMap, vec3((b + o0) * texelSize, shadowCoord.z)) + w1.y * texture(shadowMap, vec3((b + vec2(o0.x, o1.y)) * texelSize, shadowCoord.z)))
    + w1.x * (w0.y * texture(shadowMap, vec3((b + vec2(o1.x, o0.y)) * texelSize, shadowCoord.z)) + w1.y * texture(shadowMap, vec3((b + o1) * texelSize, shadowCoord.z)))) / 16.;`);
// surfaces that the sun only grazes look for their shadow farther out, or they would find themselves
patch('shadowmap_vertex', /shadowWorldNormal \* directionalLightShadows\[ i \]\.shadowNormalBias/, 'shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias * (1.05 - pow2(dot(shadowWorldNormal, normalize(vec3(directionalShadowMatrix[i][0].z, directionalShadowMatrix[i][1].z, directionalShadowMatrix[i][2].z)))))');
ShaderChunk.lights_lambert_pars_fragment += GLSL;
ShaderChunk.aomap_fragment += `
#if defined( LAMBERT ) && NUM_DIR_LIGHTS > 0
  { ${EYE}
    outdoors(reflectedLight.directDiffuse, reflectedLight.indirectDiffuse, diffuseColor.rgb, wN, wE, inverseTransformDirection(directionalLights[0].direction, viewMatrix), directLight.color * .318, wP.y); }
#endif
`;


// Every lamp in the stations, found once by looking for shapes drawn with Model.lamp (or with model.glow = true) in something that indoors() lights. Lamps closer together than about two metres count as one, and so do the panes of a stained-glass window.
let all; const _v = new THREE.Vector3(), _c = new THREE.Vector3();
function gather(scene) {
  const l = [], floors = STOP_S.map((s) => { const f = frame(s); return [f.clone().invert(), f.elements[13]]; });
  scene.updateMatrixWorld(); scene.traverse((o) => { const A = o.geometry?.attributes.aux, I = o.geometry?.index; if (!A || !I || !o.material.uniforms?.uLampAt) return;
    const up = new Int32Array(A.count).map((_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, P = o.geometry.attributes.position, C = o.geometry.attributes.color, parts = new Map();
    for (let t = 0; t < I.count; t += 3) { const a = I.array[t]; if (A.array[a * 2 + 1] < -50) for (const k of [1, 2]) up[top(I.array[t + k])] = top(a); }
    for (let i = 0; i < A.count; i++) if (A.array[i * 2 + 1] < -50) { const k = top(i); let q = parts.get(k); if (!q) parts.set(k, q = { box: new THREE.Box3(), ink: new THREE.Color(C.getX(i), C.getY(i), C.getZ(i)) }); q.box.expandByPoint(_v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld)); }
    for (const { box, ink } of parts.values()) { const at = box.getCenter(new THREE.Vector3()), r = box.getSize(_v).length(), near = l.find((q) => q.at.distanceTo(at) < 2.2); if (near) { near.n++; near.at.lerp(at, 1 / near.n); near.ink.lerp(ink, 1 / near.n); near.r = Math.max(near.r, r); continue; } l.push({ at, r, ink, n: 1 }); }
  });
  for (const q of l) { q.floor = q.at.y - 5.5; for (const [inv, y] of floors) { _c.copy(q.at).applyMatrix4(inv); if (Math.abs(_c.x) < 40 && Math.abs(_c.z) < 14 && _c.y > 0 && _c.y < 11) q.floor = y - 0.35; } }
  return l;
}
// call once: from then on the nearest lamps are chosen again for every picture. A lamp fades out completely before another one takes its place
export function lampsOf(scene) {
  const eye = new THREE.Vector3(), { uLampAt: { value: at }, uLampInk: { value: ink }, uLampFar: { value: far } } = LAMPS;
  scene.onBeforeRender = (_, s, cam) => {
    all ??= gather(scene); eye.setFromMatrixPosition(cam.matrixWorld); cam.getWorldDirection(_v); eye.addScaledVector(_v, 5);
    for (const q of all) q.d = Math.hypot(q.at.x - eye.x, (q.at.y - eye.y) * 2, q.at.z - eye.z); const l = all.filter((q) => q.d < 60).sort((a, b) => a.d - b.d), D = Math.min(60, l[N]?.d ?? 60); far.set(eye.x, eye.y, eye.z, D);
    for (let i = 0; i < N; i++) { const q = l[i]; if (!q) { ink[i].set(0, 0, 0, 0); continue; } const u = Math.min(1, (D - q.d) / D / 0.25), w = u * u * (3 - 2 * u) * Math.min(1, 0.45 + q.r * 0.4) * 1.0, R = 7; at[i].set(q.at.x, q.at.y, q.at.z, q.floor); ink[i].set(q.ink.r * w, q.ink.g * w, q.ink.b * w, 1 / R / R); }
  };
}
// move p onto the grid of the shadow map, so that the edges of shadows stand still while you walk. sun: the way to it, texel: metres to one dot of the map
const _x = new THREE.Vector3(), _y = new THREE.Vector3();
export function onGrid(p, sun, texel) { _x.set(0, 1, 0).cross(sun).normalize(); _y.crossVectors(sun, _x); for (const a of [_x, _y]) { const d = p.dot(a); p.addScaledVector(a, Math.round(d / texel) * texel - d); } return p; }
export const lampList = () => all;
