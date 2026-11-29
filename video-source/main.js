// Renders the walkthrough. Everything is a pure function of time: window.__frame(t) draws frame t.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import * as TX from './textures.js';
import { buildWorld } from './world.js';

const VW = 980;
const VH = 628;
const DPR = 2;
export const DURATION = 30;

/* ------------------------------------------------------------------ timeline */
// Display modes over time. Each wipe sweeps left to right across the viewport.
const WIPE1 = [6.6, 8.2]; // wireframe -> white model
const WIPE2 = [12.1, 13.9]; // white model -> rendered

// Camera keys: time, position, look-at target, field of view (degrees).
const KEYS = [
  { t: 0.0, p: [-10.5, 11.0, 13.8], l: [0.3, 0.3, -0.4], f: 34 },
  { t: 3.5, p: [-2.5, 10.9, 16.2], l: [0.3, 0.5, -0.4], f: 34 },
  { t: 7.0, p: [7.8, 6.5, 12.6], l: [1.0, 0.9, -0.2], f: 36 },
  { t: 9.6, p: [5.4, 2.5, 6.4], l: [1.9, 1.2, -0.5], f: 38 },
  { t: 12.2, p: [4.1, 1.62, 2.7], l: [2.3, 1.0, -0.6], f: 40 },
  { t: 15.2, p: [1.9, 1.58, 2.55], l: [0.6, 1.15, -0.8], f: 40 },
  { t: 18.2, p: [-0.7, 1.58, 2.6], l: [-3.0, 0.95, -0.4], f: 40 },
  { t: 21.4, p: [-1.0, 1.55, 2.5], l: [-4.6, 0.85, -0.2], f: 40 },
  { t: 24.4, p: [-1.25, 1.52, 0.95], l: [0.6, 1.5, -3.5], f: 40 },
  { t: 27.2, p: [-1.15, 1.56, -1.0], l: [2.8, 1.4, -1.6], f: 41 },
  { t: 30.0, p: [-0.85, 1.6, -2.5], l: [3.4, 1.25, 0.5], f: 43 },
];

const ease = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

function hermite(t, get) {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const h = b.t - a.t;
  const s = clamp01((t - a.t) / h);
  const va = get(a);
  const vb = get(b);
  const tension = 0.85;
  const tang = (idx, v) => {
    const prev = KEYS[idx - 1];
    const next = KEYS[idx + 1];
    if (!prev || !next) return v.map(() => 0); // ease in and out at the ends
    const vp = get(prev);
    const vn = get(next);
    return v.map((_, k) => ((vn[k] - vp[k]) / (next.t - prev.t)) * tension);
  };
  const ma = tang(i, va);
  const mb = tang(i + 1, vb);
  const s2 = s * s;
  const s3 = s2 * s;
  const h00 = 2 * s3 - 3 * s2 + 1;
  const h10 = s3 - 2 * s2 + s;
  const h01 = -2 * s3 + 3 * s2;
  const h11 = s3 - s2;
  return va.map((_, k) => h00 * va[k] + h10 * h * ma[k] + h01 * vb[k] + h11 * h * mb[k]);
}

function stateAt(t) {
  if (window.__force) return { a: window.__force, b: null, p: 0 };
  if (t < WIPE1[0]) return { a: 'wire', b: null, p: 0 };
  if (t < WIPE1[1]) return { a: 'wire', b: 'clay', p: ease((t - WIPE1[0]) / (WIPE1[1] - WIPE1[0])) };
  if (t < WIPE2[0]) return { a: 'clay', b: null, p: 0 };
  if (t < WIPE2[1]) return { a: 'clay', b: 'rendered', p: ease((t - WIPE2[0]) / (WIPE2[1] - WIPE2[0])) };
  return { a: 'rendered', b: null, p: 0 };
}

/* ------------------------------------------------------------------ renderer */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(DPR);
renderer.setSize(VW, VH, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.62;
RectAreaLightUniformsLib.init();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, VW / VH, 0.1, 500);

/* environment: sky dome plus a bright sun, baked to a PMREM for reflections */
const skyTex = TX.sky();
const SUN_DIR = new THREE.Vector3();
const setSunDir = (az, el) => SUN_DIR.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
setSunDir(0.35, 0.72);
let envTex;
{
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })));
  const sunBall = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.94, 0.82).multiplyScalar(40) }));
  sunBall.position.copy(SUN_DIR).multiplyScalar(44);
  envScene.add(sunBall);
  const pmrem = new THREE.PMREMGenerator(renderer);
  envTex = pmrem.fromScene(envScene, 0.02).texture;
}
scene.environment = envTex;
scene.environmentIntensity = 0.2;

const world = buildWorld(envTex);
scene.add(world.root);

/* ------------------------------------------------------------------ lights */
const sun = new THREE.DirectionalLight(0xfff0dc, 3.4);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 80 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.035;
sun.shadow.radius = 2.5;
sun.target.position.set(0, 1, 0);
scene.add(sun, sun.target);

const hemi = new THREE.HemisphereLight(0xdfe9f5, 0x9b8b73, 0.42);
scene.add(hemi);

// soft daylight from the glazed wall and the rooflight (area lights do not cast shadows)
const winLight = new THREE.RectAreaLight(0xe7f0ff, 1.5, 9.6, 3.0);
winLight.position.set(0, 1.7, 3.35);
winLight.lookAt(0, 1.4, 0);
scene.add(winLight);
const roofLight = new THREE.RectAreaLight(0xeef3ff, 2.0, 3.0, 3.3);
roofLight.position.set(0.2, 3.5, -0.1);
roofLight.lookAt(0.2, 0, -0.1);
scene.add(roofLight);

// warm interior lights
const warm = new THREE.Group();
scene.add(warm);
const warmLights = [];
const pointWarm = (x, y, z, intensity, dist, color = 0xffd7a6) => {
  const l = new THREE.PointLight(color, intensity, dist, 2);
  l.position.set(x, y, z);
  warm.add(l);
  warmLights.push([l, intensity]);
  return l;
};
const spotDown = (x, y, z, tx, ty, tz, intensity, angle = 0.62) => {
  const s = new THREE.SpotLight(0xffd9ac, intensity, 7, angle, 0.9, 2);
  s.position.set(x, y, z);
  s.target.position.set(tx, ty, tz);
  warm.add(s, s.target);
  warmLights.push([s, intensity]);
};
pointWarm(0.2, 1.75, -0.1, 1.8, 7);
pointWarm(2.78, 1.6, 0.1, 1.2, 5);
const fireLight = pointWarm(-4.4, 0.8, -0.2, 2.2, 6, 0xff8a3c);
pointWarm(-4.4, 1.55, 2.3, 1.0, 5);
pointWarm(-2.4, 2.0, -5.6, 3, 6, 0xffe3bd);
for (const z of [-2.8, -0.4, 2.0]) spotDown(4.05, 3.35, z, 4.7, 0.9, z, 9);
for (const z of [-1.2, 0.2, 1.6]) spotDown(2.78, 3.3, z, 2.78, 0.9, z, 7, 0.5);
spotDown(-2.9, 3.3, -0.2, -3.0, 0.4, -0.2, 7, 0.6);

/* ------------------------------------------------------------------ display modes */
const BG = { wire: new THREE.Color(0x121b23), clay: new THREE.Color(0xc9cfd3) };
const hiddenLine = new THREE.MeshBasicMaterial({ color: 0x1a2631, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5 });
const clay = new THREE.MeshStandardMaterial({ color: 0xdcd8d0, roughness: 0.92 });
const clayDouble = clay.clone();
clayDouble.side = THREE.DoubleSide;
const clayCeil = clay.clone();

function applyMode(mode) {
  for (const m of world.meshes) {
    const u = m.userData;
    if (!u.orig) u.orig = m.material;
    if (mode === 'wire') {
      m.material = hiddenLine;
      m.visible = !(u.glass || u.flame !== undefined || m.isInstancedMesh || (u.exterior && u.noEdges));
    } else if (mode === 'clay') {
      m.material = u.orig.side === THREE.DoubleSide ? clayDouble : clay;
      m.visible = !(u.glass || u.flame !== undefined);
    } else {
      m.material = u.orig;
      m.visible = true;
    }
  }
  for (const ln of world.reg.edgeLines) ln.visible = mode === 'wire';
  world.reg.grid.visible = mode !== 'rendered';
  if (mode === 'wire') {
    scene.background = BG.wire;
    scene.fog = null;
  } else if (mode === 'clay') {
    scene.background = BG.clay;
    scene.fog = new THREE.Fog(BG.clay, 45, 140);
  } else {
    scene.background = skyTex;
    scene.backgroundIntensity = 1.35;
    scene.fog = new THREE.Fog(0xcdd9e3, 24, 130);
  }
  const clayMode = mode === 'clay';
  for (const [l, base] of warmLights) l.intensity = clayMode ? base * 0.35 : base;
  fireLight.intensity = clayMode ? 0 : 2.2 * fireFlicker;
}
let fireFlicker = 1;

/* ------------------------------------------------------------------ composers */
function makeComposer(kind) {
  const c = new EffectComposer(renderer);
  c.renderToScreen = false; // the wipe compositor reads each composer's readBuffer, so nothing may draw to the canvas here
  c.setPixelRatio(DPR);
  c.setSize(VW, VH);
  c.addPass(new RenderPass(scene, camera));
  if (kind !== 'wire') {
    const gtao = new GTAOPass(scene, camera, VW * DPR, VH * DPR);
    gtao.output = GTAOPass.OUTPUT.Default;
    gtao.updateGtaoMaterial({ radius: 0.55, distanceExponent: 1.4, thickness: 1.6, scale: 1.1, samples: 24, distanceFallOff: 1.0, screenSpaceRadius: false });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 7, rings: 3, samples: 24 });
    gtao.blendIntensity = kind === 'clay' ? 1.0 : 0.9;
    // glass must not take part in ambient occlusion, otherwise the garden behind it is shaded as if it were a wall
    const origRender = gtao.render.bind(gtao);
    gtao.render = (...args) => {
      for (const g of world.reg.glass) g.visible = false;
      origRender(...args);
      for (const g of world.reg.glass) g.visible = kind === 'rich';
    };
    c.addPass(gtao);
  }
  if (kind === 'rich') {
    c.addPass(new UnrealBloomPass(new THREE.Vector2(VW * DPR, VH * DPR), 0.12, 0.6, 1.7));
  }
  c.addPass(new OutputPass());
  return c;
}
const composers = { wire: makeComposer('wire'), clay: makeComposer('clay'), rendered: makeComposer('rich') };

function renderMode(mode) {
  applyMode(mode);
  renderer.toneMapping = mode === 'wire' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = mode === 'clay' ? 0.72 : 0.6;
  const c = composers[mode];
  c.render();
  return c.readBuffer.texture;
}

/* wipe compositor */
const quadScene = new THREE.Scene();
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadMat = new THREE.ShaderMaterial({
  uniforms: {
    tA: { value: null }, tB: { value: null }, wipe: { value: 0 }, uOn: { value: 0 },
    res: { value: new THREE.Vector2(VW * DPR, VH * DPR) }, lineCol: { value: new THREE.Color(0xe9d3ad) },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D tA; uniform sampler2D tB; uniform float wipe; uniform float uOn; uniform vec2 res; uniform vec3 lineCol;
    varying vec2 vUv;
    void main(){
      vec4 a = texture2D(tA, vUv);
      vec4 b = texture2D(tB, vUv);
      float px = vUv.x * res.x;
      float wx = wipe * res.x;
      vec3 col = (uOn > 0.5 && px < wx) ? b.rgb : a.rgb;
      if (uOn > 0.5) {
        float d = abs(px - wx);
        float core = exp(-d / 2.2);
        float glow = exp(-d / 46.0) * 0.22;
        float side = (px < wx) ? 1.0 : 0.0;
        col += lineCol * glow * (0.5 + 0.5 * side);
        col = mix(col, lineCol, clamp(core, 0.0, 1.0));
      }
      gl_FragColor = vec4(col, 1.0);
    }`,
  toneMapped: false,
  depthTest: false,
  depthWrite: false,
});
quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMat));

/* ------------------------------------------------------------------ UI */
const $ = (id) => document.getElementById(id);
const modeNames = { wire: 'Wireframe', clay: 'White model', rendered: 'Rendered' };
const trackEl = $('track');
const marks = $('t-marks');
let marksBuilt = false;
function buildMarks() {
  const w = trackEl.clientWidth;
  for (const k of KEYS) {
    const d = document.createElement('div');
    d.className = 'key';
    d.dataset.t = k.t;
    d.style.left = `${(k.t / DURATION) * w}px`;
    marks.appendChild(d);
  }
  for (const [name, t0] of [['Wireframe', 0], ['White model', WIPE1[1]], ['Rendered', WIPE2[1]]]) {
    const d = document.createElement('div');
    d.className = 'seg-label';
    d.textContent = name;
    d.style.left = `${(t0 / DURATION) * w + 6}px`;
    marks.appendChild(d);
  }
  marksBuilt = true;
}
const gzLines = $('gz-lines');
const gzDots = $('gz-dots');
const GZ = [
  { c: '#e07a62', v: new THREE.Vector3(1, 0, 0), n: 'X' },
  { c: '#92c46c', v: new THREE.Vector3(0, 1, 0), n: 'Y' },
  { c: '#6ea8e2', v: new THREE.Vector3(0, 0, 1), n: 'Z' },
];
const svgNS = 'http://www.w3.org/2000/svg';
for (const g of GZ) {
  g.line = document.createElementNS(svgNS, 'line');
  g.line.setAttribute('stroke', g.c);
  g.line.setAttribute('x1', 0); g.line.setAttribute('y1', 0);
  gzLines.appendChild(g.line);
  g.dot = document.createElementNS(svgNS, 'circle');
  g.dot.setAttribute('r', 6.5);
  g.dot.setAttribute('fill', g.c);
  gzDots.appendChild(g.dot);
  g.txt = document.createElementNS(svgNS, 'text');
  g.txt.textContent = g.n;
  g.txt.setAttribute('font-size', 8);
  g.txt.setAttribute('font-weight', 600);
  g.txt.setAttribute('fill', '#101820');
  g.txt.setAttribute('text-anchor', 'middle');
  g.txt.setAttribute('dominant-baseline', 'central');
  gzDots.appendChild(g.txt);
}
const matOn = [
  [0, 13.9, -1], [13.9, 16.2, 2], [16.2, 18.6, 3], [18.6, 21.0, 0], [21.0, 24.0, 1], [24.0, 27.0, 5], [27.0, 31, 4],
];
const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const fmtClock = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(Math.floor(mins % 60)).padStart(2, '0')}`;

function updateUI(t, st, az) {
  if (!marksBuilt) buildMarks();
  const w = trackEl.clientWidth;
  $('t-now').textContent = fmtTime(t);
  $('t-fill').style.width = `${(t / DURATION) * w}px`;
  $('head').style.left = `${(t / DURATION) * w}px`;
  for (const k of marks.querySelectorAll('.key')) k.classList.toggle('past', Number(k.dataset.t) <= t);
  const cur = st.b && st.p > 0.5 ? st.b : st.a;
  $('mode-name').textContent = modeNames[cur];
  for (const b of document.querySelectorAll('#seg b')) b.classList.toggle('on', b.dataset.mode === cur);
  const tool = t < 8 ? 'orbit' : 'walk';
  for (const el of document.querySelectorAll('#tools .tool')) el.classList.toggle('on', el.dataset.tool === tool);
  let mi = -1;
  for (const [a, b, i] of matOn) if (t >= a && t < b) mi = i;
  for (const el of document.querySelectorAll('.mat')) el.classList.toggle('on', Number(el.dataset.m) === mi);
  const p = camera.position;
  $('cx').textContent = `${p.x.toFixed(2)} m`;
  $('cy').textContent = `${p.y.toFixed(2)} m`;
  $('cz').textContent = `${p.z.toFixed(2)} m`;
  $('chip-cam-val').textContent = `${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}`;
  const mm = 12 / Math.tan((camera.fov * Math.PI) / 360);
  $('clens').textContent = `${Math.round(mm)} mm`;
  $('sun-time').textContent = fmtClock(640 + (t / DURATION) * 160);
  $('sun-az').textContent = `${Math.round(180 - (az * 180) / Math.PI)} deg`;
  // render panel follows the display mode
  let prog = 0;
  let label = 'Preview';
  if (cur === 'clay') { label = 'Preview'; prog = 0.0; }
  if (st.a === 'clay' && st.b === 'rendered') prog = st.p;
  if (cur === 'rendered' && !st.b) { prog = 1; label = 'Final quality'; }
  if (st.b === 'rendered' && st.p > 0.5) label = 'Finalising';
  $('render-fill').style.width = `${Math.round(prog * 100)}%`;
  $('render-pct').textContent = `${Math.round(prog * 100)}%`;
  $('render-state').textContent = label;
  $('tb-quality').textContent = prog >= 1 ? 'Final' : 'Draft';
  // axis gizmo
  const rot = new THREE.Matrix4().extractRotation(camera.matrixWorldInverse);
  const order = GZ.map((g) => {
    const v = g.v.clone().applyMatrix4(rot);
    return { g, x: v.x * 21, y: -v.y * 21, z: v.z };
  }).sort((a, b) => a.z - b.z);
  for (const o of order) {
    o.g.line.setAttribute('x2', o.x); o.g.line.setAttribute('y2', o.y);
    o.g.dot.setAttribute('cx', o.x); o.g.dot.setAttribute('cy', o.y);
    o.g.txt.setAttribute('x', o.x); o.g.txt.setAttribute('y', o.y + 0.3);
    o.g.line.parentNode.appendChild(o.g.line);
  }
  // wipe label rides on the line
  const tag = $('wipe-tag');
  if (st.b) {
    tag.style.display = 'block';
    tag.textContent = modeNames[st.b];
    tag.style.left = `${st.p * VW}px`;
    if (st.p * VW > VW - 150) tag.style.transform = 'translateX(calc(-100% - 10px))';
    else tag.style.transform = 'translateX(10px)';
  } else tag.style.display = 'none';
}

/* ------------------------------------------------------------------ frame */
const tmp = new THREE.Vector3();
function frame(t) {
  t = Math.min(DURATION, Math.max(0, t));
  const [px, py, pz] = hermite(t, (k) => k.p);
  const [lx, ly, lz] = hermite(t, (k) => k.l);
  const [fov] = hermite(t, (k) => [k.f]);
  camera.position.set(px, py, pz);
  camera.lookAt(lx, ly, lz);
  if (Math.abs(camera.fov - fov) > 1e-6) { camera.fov = fov; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld();

  // daylight drifts slowly through the video
  const az = THREE.MathUtils.lerp(0.42, -0.38, t / DURATION);
  const el = THREE.MathUtils.lerp(0.66, 0.8, t / DURATION);
  setSunDir(az, el);
  sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, 40);

  // fire
  for (const f of world.reg.flames) {
    const i = f.userData.flame;
    const w = Math.sin(t * 9.3 + i * 1.9) * 0.5 + Math.sin(t * 15.1 + i * 3.1) * 0.3;
    const sy = 0.85 + w * 0.3 + 0.12 * Math.sin(t * 6 + i * 2.3);
    f.scale.set(1 + w * 0.12, sy, 1);
    f.position.y = f.userData.y + (f.userData.h * sy) / 2;
  }
  fireFlicker = 0.88 + 0.12 * Math.sin(t * 11.3) * Math.sin(t * 3.7);

  const st = stateAt(t);
  const texA = renderMode(st.a);
  let texB = texA;
  if (st.b) texB = renderMode(st.b);
  quadMat.uniforms.tA.value = texA;
  quadMat.uniforms.tB.value = texB;
  quadMat.uniforms.wipe.value = st.p;
  quadMat.uniforms.uOn.value = st.b ? 1 : 0;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setRenderTarget(null);
  renderer.render(quadScene, quadCam);
  updateUI(t, st, az);
}

window.__frame = async (t) => {
  frame(t);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return true;
};
window.__duration = DURATION;
window.__camera = camera;
window.__debug = { renderer, scene, world, KEYS };
await document.fonts.ready;
frame(0);
window.__ready = true;
