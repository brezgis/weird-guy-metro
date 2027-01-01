import * as THREE from 'three';
import { PORTAL_OUT, PORTAL_IN, STATION_A, IN2, OUT2, MARM, PST } from './path.js';
import { GLSL, EYE, LIGHT, LAMPS, lightUniforms } from './light.js';
export const shared = { uTime: { value: 0 }, uWell: { value: [0, 1, 2].map(() => new THREE.Matrix4().makeScale(0, 0, 0).setPosition(9, 9, 9)) }, uCut: { value: new THREE.Vector4(0, 0, 0, 0) }, uEye: { value: new THREE.Vector3() }, uIn: { value: 0 }, uCar: { value: new THREE.Matrix4() } };

// sunlit toy plastic. uCut opens a round hole in the world so the view from above can follow the train underground.
export function outdoor(opts = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.DoubleSide, ...opts });   // both sides cast, or a roof would let the sun through on to the beam it rests on
  m.onBeforeCompile = (s) => {
    lightUniforms(s); s.uniforms.uCut = shared.uCut; s.uniforms.uWell = shared.uWell;   // each uWell turns the opening of some stairs in the street into a box from -1 to 1
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux; varying vec3 vW; varying float vGlow;').replace('#include <project_vertex>', `#include <project_vertex>
      vGlow = step(aux.y, -50.);
      vec4 cw = vec4(transformed, 1.); 
      #ifdef USE_INSTANCING
      cw = instanceMatrix * cw;
      #endif
      vW = (modelMatrix * cw).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying float vGlow; uniform vec4 uCut; uniform mat4 uWell[3];').replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, vGlow);   // lamps shine by themselves\n#include <opaque_fragment>')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if (uCut.w > .1 && distance(vW.xz, uCut.xz) < uCut.w + (vW.y < -.5 ? 3. : 0.)) discard; for (int i = 0; i < 3; i++) { vec3 wl = abs((uWell[i] * vec4(vW, 1.)).xyz); if (max(wl.x, max(wl.y, wl.z)) < 1.) discard; }');
  };
  m.customProgramCacheKey = () => 'outdoor';
  return m;
}
const vert = `attribute vec2 aux; varying vec3 vC, vN, vP; varying vec2 vA;
  void main(){ vC = color; vN = mat3(modelMatrix) * normal; vA = aux; vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
// lit only by its own lamps, so sunshine never leaks underground
export const tunnel = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: vert, uniforms: { ...LIGHT }, fragmentShader: `${GLSL}
  varying vec3 vC, vN, vP; varying vec2 vA;
  void main(){
    float s = vA.x, d = (fract(s / 8.) - .5) * 8., u = vA.y - 3.1;
    float lit = .2 + .95 * exp(-(d * d * .3 + u * u * .16));
    float day = exp(-max(0., ${PORTAL_OUT.toFixed(2)} - s) / 6.) * step(200., s) * step(s, 700.) + exp(-max(0., s - ${PORTAL_IN.toFixed(2)}) / 6.) * step(700., s);
    if (s > 15000.) day = exp(-max(0., s < ${MARM.toFixed(1)} ? s - ${IN2.toFixed(2)} : ${OUT2.toFixed(2)} - s) / 6.);
    float st = s > 15000. ? exp(-max(0., abs(s - ${MARM.toFixed(1)}) - 28.) / 5.) : exp(-max(0., abs(s - ${STATION_A.toFixed(1)}) - 26.) / 5.);
    if (s > 35000.) { day = 0.; st = 0.; ${Object.values(PST).map((v) => `st = max(st, exp(-max(0., abs(s - ${v.toFixed(1)}) - 28.) / 5.));`).join(' ')} }
    vec3 L = vec3(1., .84, .62) * lit + vec3(.9, .97, 1.) * day * .8 + vec3(1., .8, .55) * st * .45;
    vec3 n = normalize(vN), e = normalize(cameraPosition - vP), c = vA.y < -50. ? vC : vC * L * groundOf(n, vA.y + .35) * (.94 + .1 * n.y) + (shineOf(n, e, vec3(.17, .97, .17), 30.) * .12 + rimOf(n, e) * .06) * L;
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }` });
const roomFrag = (extra, gloss = 0.5, last = '', own = 0) => GLSL + `
  varying vec3 vC, vN, vP; varying vec2 vA; uniform float uTime;
  void main(){
    vec3 n = normalize(vN), e = normalize(cameraPosition - vP); float l = 1., gloss = ${gloss.toFixed(2)}; vec3 c = vC;
    ${extra}
    vec3 o = vA.y < -50. ? vC : indoors(c * l, n, e, vP, vA.y - (vA.y > .95 ? 1.05 : -.35), gloss, ${own.toFixed(2)});
    ${last}
    gl_FragColor = vec4(o, 1.);
    #include <colorspace_fragment>
  }`;
export const room = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: vert, fragmentShader: roomFrag('l *= .93 + .07 * smoothstep(0., 2.2, vA.y - .9);'), uniforms: { uTime: shared.uTime, ...LIGHT, ...LAMPS } });
export const tiles = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: vert, uniforms: { uTime: shared.uTime, ...LIGHT, ...LAMPS }, fragmentShader: roomFrag(`
    vec2 t = vA / .42, q = abs(fract(t) - .5), w = fwidth(t); vec2 id = floor(t);
    float g = max(smoothstep(.47 - w.x, .47 + w.x, q.x), smoothstep(.47 - w.y, .47 + w.y, q.y)) * (1. - smoothstep(.3, .9, max(w.x, w.y)));
    c *= .95 + .09 * fract(sin(dot(id, vec2(12.98, 78.2))) * 43758.5); c = mix(c, vec3(1., .93, .82), g * .55);
    l *= .9 + .1 * smoothstep(0., 3., vA.y);`, 1) });
// anything printed that hangs in a station: signs, maps and posters, in the same lamplight as the wall behind them
export function printed(map) {
  const m = new THREE.MeshBasicMaterial({ map });
  m.onBeforeCompile = (s) => { lightUniforms(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN, vP;').replace('#include <project_vertex>', '#include <project_vertex>\n vN = mat3(modelMatrix) * normal; vP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL} varying vec3 vN, vP;`).replace('#include <opaque_fragment>', 'outgoingLight = indoors(outgoingLight * 1.06, normalize(vN), normalize(cameraPosition - vP), vP, 9., .3, .35);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'printed'; return m;
}
// Teapot Reef: thousands of small tiles, dark at the floor and pale at the top. vA is measured over the curve of the ceiling, and uHole cuts the round windows: x, how far up, radius
export const seaTiles = (holes, top) => new THREE.ShaderMaterial({ vertexColors: true, vertexShader: vert, uniforms: { uTime: shared.uTime, ...LIGHT, ...LAMPS, uHole: { value: holes.map((h) => new THREE.Vector3(...h)) } }, fragmentShader: `uniform vec3 uHole[${holes.length}];` + roomFrag(`
    for (int i = 0; i < ${holes.length}; i++) if (distance(vA, uHole[i].xy) < uHole[i].z) discard;
    vec2 t = vA / .21, q = abs(fract(t) - .5), w = fwidth(t), id = floor(t); float away = smoothstep(.3, .9, max(w.x, w.y)), h = fract(sin(dot(id, vec2(12.98, 78.2))) * 43758.5), h2 = fract(h * 91.7);
    float wave = 1.75 + .22 * sin(vA.x * .35), u = clamp((vA.y - 1.7) / ${(top - 1.7).toFixed(2)} + (h - .5) * .07 * (1. - away), 0., 1.);
    c = vA.y < wave ? vec3(.05, .27, .5) : mix(vec3(.2, .6, .72), vec3(.88, .95, .9), smoothstep(0., .72, u)); c *= mix(.95 + .1 * h2, 1., away);
    c = mix(c, vec3(.95, .98, .95), 1. - smoothstep(.09, .15, abs(vA.y - wave)));
    c = mix(c, vec3(.9, .96, .95), max(smoothstep(.45 - w.x, .45 + w.x, q.x), smoothstep(.45 - w.y, .45 + w.y, q.y)) * (1. - away) * .35);`, 1) });
// Everything that lives in the river. The farther away it is, the more of it is water
const wetFrag = (last, own) => roomFrag(`
    float k = sin(vP.x * .9 + sin(vP.y * .7 + uTime * .5) * 1.6 + uTime * .6) * sin(vP.z * .8 + vP.y * .9 - uTime * .45);
    c *= 1. + .2 * smoothstep(.45, .95, k); l *= .84 + .28 * smoothstep(-1., 6., vA.y);`, 0.4, last, own), wetUniforms = { uTime: shared.uTime, uCut: shared.uCut, ...LIGHT };
export const undersea = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: vert, uniforms: wetUniforms, fragmentShader: 'uniform vec4 uCut;' + wetFrag('if (uCut.w < .1) o = mix(o, water(-e, uTime), hazeOf(distance(cameraPosition, vP)));', 1) });
// a fish that is in a bubble in the station has no river in front of it
export const inBubble = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: vert, uniforms: { ...wetUniforms, ...LAMPS }, fragmentShader: wetFrag('', 0.3) });
// the river itself. It has no far side: the colour only depends on which way you look
export const openWater = new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', uniforms: { uTime: shared.uTime, ...LIGHT },
  fragmentShader: GLSL + 'varying vec3 vP; uniform float uTime; void main(){ gl_FragColor = vec4(water(normalize(vP - cameraPosition), uTime), 1.);\n#include <colorspace_fragment>\n}' });
// thick glass: clear when you look straight through it, bright at the edges, with two bands of glare that slide as you walk past. uv goes from -1 to 1 across the pane
export const windowPane = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...LIGHT }, vertexShader: 'varying vec3 vP, vN; varying vec2 vU; void main(){ vU = uv; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: GLSL + `varying vec3 vP, vN; varying vec2 vU; void main(){ vec3 n = normalize(vN), e = normalize(cameraPosition - vP); float r = length(vU), a = fract((vU.x * .8 + vU.y * .6) * .36 + dot(e, vec3(.7, .5, .7)) * .5);
    float glare = smoothstep(.10, .12, a) * (1. - smoothstep(.27, .29, a)) + .6 * smoothstep(.34, .36, a) * (1. - smoothstep(.40, .42, a)); float k = .05 + .15 * glare * uShine + .22 * smoothstep(.72, 1., r) + .4 * rimOf(n, e);
    gl_FragColor = vec4(mix(vec3(.55, .85, .92), vec3(1.), glare), min(k, .7));
    #include <colorspace_fragment>
  }` });

// the train carries its own light and blends to sunshine as each part of a car clears the portal
export function trainMaterial(u, opts = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...opts });
  m.onBeforeCompile = (s) => {
    lightUniforms(s); Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc, vNl;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vLoc = position; vNl = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc, vNl; uniform vec2 uDay; uniform float uS, uTun, uAqua, uTime;')
      .replace('#include <opaque_fragment>', `
        float day = mix(uDay.y, uDay.x, clamp(vLoc.x / 15.8 + .5, 0., 1.));
        ${EYE} vec3 ind = indoors(diffuseColor.rgb * vec3(.94, .89, .82), wN, wE, wP, vLoc.y - 1., .5, .8) * (.88 + .12 * smoothstep(1., 3., vLoc.y));
        float dd = (fract((uS + vLoc.x) / 8.) - .5) * 8.;
        ind += diffuseColor.rgb * vec3(1., .8, .5) * exp(-dd * dd * 1.1) * .32 * uTun * smoothstep(1.3, 2., vLoc.y);
        float ca = sin(vLoc.x * 2. + uS + uTime * .7) * sin(vLoc.z * 3. + vLoc.y * 2. - uTime * .6);
        ind *= mix(vec3(1.), vec3(.66, .98, 1.22) * (1. + .22 * smoothstep(.4, .9, ca)), uAqua);
        outgoingLight = mix(ind, outgoingLight * .78 + ind * .32, day);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'train';
  return m;
}
// the interior seen in the dark glass: a mirrored car, drawn with the same camera
export const mirrorMat = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: `varying vec3 vC, vN; void main(){ vC = color; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec3 vC, vN; void main(){ gl_FragColor = vec4(vC * (.78 + .16 * vN.y), 1.); }` });
export function glassMaterial(u, refl) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { ...u, uRefl: refl.tex, uRes: refl.res, uOn: { value: 0 } },
    vertexShader: 'varying vec3 vLoc, vW; varying vec2 vUv; void main(){ vLoc = position; vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vLoc, vW; varying vec2 vUv; uniform vec2 uDay, uRes; uniform float uOn, uTun, uAqua; uniform sampler2D uRefl;
      void main(){ float day = mix(uDay.y, uDay.x, clamp(vLoc.x / 15.8 + .5, 0., 1.));
        vec3 r = pow(min(texture2D(uRefl, gl_FragCoord.xy / uRes).rgb, vec3(1.)), vec3(.4545)) * uOn * (1. - day) * mix(.06, .32, uTun) * (1. - .72 * uAqua);
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), e = normalize(cameraPosition - vW); float graze = pow(1. - abs(dot(n, e)), 3.);
        // two broad bands of glare that slide across the pane as you move past it
        float q = vLoc.x * .8 + vLoc.y * .62 + dot(e, vec3(.9, .5, .9)) * .55, a = fract(q * .62);
        float glare = smoothstep(.10, .13, a) * (1. - smoothstep(.30, .33, a)) + .6 * smoothstep(.38, .40, a) * (1. - smoothstep(.45, .47, a));
        vec2 b = min(vUv, 1. - vUv); float rim = 1. - smoothstep(0., .09, min(b.x * 1.5, b.y));
        float light = mix(.16, 1., day);
        vec3 tint = vec3(.62, .86, .92); float veil = (.07 + .5 * graze + .05 * rim) * light + .15 * glare * light;
        vec3 c = mix(tint, vec3(1.), clamp(glare * .8 + graze * .3, 0., 1.)) * veil;
        gl_FragColor = vec4(c * light + r, veil + .02 + .16 * (1. - day) * uOn * uTun * (1. - uAqua));
      }` });
}
