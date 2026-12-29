import * as THREE from 'three';
import { PORTAL_OUT, PORTAL_IN, STATION_A, AQUA, IN2, OUT2, MARM } from './path.js';
export const shared = { uTime: { value: 0 }, uCut: { value: new THREE.Vector4(0, 0, 0, 0) }, uEye: { value: new THREE.Vector3() }, uIn: { value: 0 }, uCar: { value: new THREE.Matrix4() } };

// sunlit toy plastic. uCut opens a round hole in the world so the view from above can follow the train underground.
export function outdoor(opts = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...opts });
  m.onBeforeCompile = (s) => {
    s.uniforms.uCut = shared.uCut;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 cw = vec4(transformed, 1.); 
      #ifdef USE_INSTANCING
      cw = instanceMatrix * cw;
      #endif
      vW = (modelMatrix * cw).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uCut;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if (uCut.w > .1 && distance(vW.xz, uCut.xz) < uCut.w + (vW.y < -.5 ? 3. : 0.)) discard;');
  };
  m.customProgramCacheKey = () => 'outdoor';
  return m;
}
const vert = `attribute vec2 aux; varying vec3 vC, vN, vP; varying vec2 vA;
  void main(){ vC = color; vN = mat3(modelMatrix) * normal; vA = aux; vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
// lit only by its own lamps, so sunshine never leaks underground
export const tunnel = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: vert, fragmentShader: `
  varying vec3 vC, vN, vP; varying vec2 vA;
  void main(){
    float s = vA.x, d = (fract(s / 8.) - .5) * 8., u = vA.y - 3.1;
    float lit = .2 + .95 * exp(-(d * d * .3 + u * u * .16));
    float day = exp(-max(0., ${PORTAL_OUT.toFixed(2)} - s) / 6.) * step(200., s) * step(s, 700.) + exp(-max(0., s - ${PORTAL_IN.toFixed(2)}) / 6.) * step(700., s);
    if (s > 15000.) day = exp(-max(0., s < ${MARM.toFixed(1)} ? s - ${IN2.toFixed(2)} : ${OUT2.toFixed(2)} - s) / 6.);
    float st = s > 15000. ? exp(-max(0., abs(s - ${MARM.toFixed(1)}) - 28.) / 5.) : exp(-max(0., abs(s - ${STATION_A.toFixed(1)}) - 26.) / 5.);
    vec3 L = vec3(1., .84, .62) * lit + vec3(.9, .97, 1.) * day * .8 + vec3(1., .8, .55) * st * .45;
    vec3 c = vA.y < -50. ? vC : vC * L;
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }` });
const roomFrag = (extra) => `
  varying vec3 vC, vN, vP; varying vec2 vA; uniform float uTime;
  void main(){
    vec3 n = normalize(vN); float l = .84 + .14 * n.y + .05 * n.x + .03 * n.z; vec3 c = vC;
    ${extra}
    gl_FragColor = vec4(vA.y < -50. ? vC : c * l, 1.);
    #include <colorspace_fragment>
  }`;
export const room = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: vert, fragmentShader: roomFrag('l *= .86 + .14 * smoothstep(0., 2.2, vA.y - .9);'), uniforms: { uTime: shared.uTime } });
export const tiles = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: vert, uniforms: { uTime: shared.uTime }, fragmentShader: roomFrag(`
    vec2 t = vA / .42, q = abs(fract(t) - .5), w = fwidth(t); vec2 id = floor(t);
    float g = max(smoothstep(.47 - w.x, .47 + w.x, q.x), smoothstep(.47 - w.y, .47 + w.y, q.y)) * (1. - smoothstep(.3, .9, max(w.x, w.y)));
    c *= .95 + .09 * fract(sin(dot(id, vec2(12.98, 78.2))) * 43758.5); c = mix(c, vec3(1., .93, .82), g * .55);
    l *= .8 + .2 * smoothstep(0., 3., vA.y);`) });
export const undersea = new THREE.ShaderMaterial({ vertexColors: true, vertexShader: vert, uniforms: { uTime: shared.uTime }, fragmentShader: roomFrag(`
    float k = sin(vP.x * .9 + sin(vP.y * .7 + uTime * .5) * 1.6 + uTime * .6) * sin(vP.z * .8 + vP.y * .9 - uTime * .45);
    c *= 1. + .28 * smoothstep(.45, .95, k); l *= .72 + .4 * smoothstep(-1., 6., vA.y);`) });

// the train carries its own light and blends to sunshine as each part of a car clears the portal
export function trainMaterial(u, opts = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...opts });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc, vNl;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vLoc = position; vNl = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc, vNl; uniform vec2 uDay; uniform float uS, uTun, uAqua, uTime;')
      .replace('#include <opaque_fragment>', `
        float day = mix(uDay.y, uDay.x, clamp(vLoc.x / 15.8 + .5, 0., 1.));
        vec3 ind = diffuseColor.rgb * vec3(1., .95, .87) * (.74 + .14 * vNl.y + .06 * vNl.x) * (.84 + .16 * smoothstep(1., 3., vLoc.y));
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
