// The 3D model: an original kitchen, dining and living extension joined to a stone house, with a garden.
// Units are metres. +x is right, +y is up, +z points out to the garden (the glazed wall is at z = +3.5).
// Nothing here is based on a real building or a third-party model.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './textures.js';
import { rng } from './textures.js';

export const ROOM = { x0: -5, x1: 5, z0: -3.5, z1: 3.5, h: 3.4 };

const LAYER_EDGE = {
  shell: '#a9c9df',
  glazing: '#e6f0f6',
  joinery: '#6da3d2',
  furniture: '#dcb070',
  lighting: '#f4deA6',
  landscape: '#7ea972',
};

export function buildWorld(envTex) {
  const root = new THREE.Group();
  const meshes = [];
  const reg = { glass: [], flames: [], ceilings: [], lights: {}, edgeLines: [], exterior: [], grid: null };
  let layer = 'shell';
  const setLayer = (l) => (layer = l);

  /* ---------------------------------------------------------------- materials */
  const floorTx = TX.chevronOak();
  floorTx.map.repeat.set((ROOM.x1 - ROOM.x0) / floorTx.size[0], (ROOM.z1 - ROOM.z0) / floorTx.size[1]);
  floorTx.bump.repeat.copy(floorTx.map.repeat);
  const travTx = TX.travertine();
  const travWall = (w, h) => {
    const m = travTx.map.clone();
    const b = travTx.bump.clone();
    m.repeat.set(w / travTx.size, h / travTx.size);
    b.repeat.copy(m.repeat);
    m.needsUpdate = b.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: m, bumpMap: b, bumpScale: 1.2, roughness: 0.82, color: 0xffffff });
  };
  const pavTx = TX.travertine({ base: [36, 8, 74], seed: 15, panels: true });
  const paving = (() => {
    const m = pavTx.map.clone();
    const b = pavTx.bump.clone();
    m.repeat.set(18 / 2.4, 5 / 2.4);
    b.repeat.copy(m.repeat);
    m.needsUpdate = b.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: m, bumpMap: b, bumpScale: 1, roughness: 0.9 });
  })();
  const marbleTx = TX.marble();
  const stoneTx = TX.ashlar();
  const stoneWall = (() => {
    stoneTx.map.repeat.set(1 / stoneTx.size, 1 / stoneTx.size);
    stoneTx.bump.repeat.copy(stoneTx.map.repeat);
    return new THREE.MeshStandardMaterial({ map: stoneTx.map, bumpMap: stoneTx.bump, bumpScale: 3, roughness: 0.95 });
  })();
  const oakTex = TX.oakVeneer();
  const weaveTx = TX.weave();
  const slateTx = TX.slate();
  slateTx.repeat.set(5, 2);

  const env = (m, k = 1) => {
    m.envMap = envTex;
    m.envMapIntensity = k;
    return m;
  };

  const M = {
    plaster: new THREE.MeshStandardMaterial({ color: 0xece6da, roughness: 0.93 }),
    plasterCeil: new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.95 }),
    plasterOut: new THREE.MeshStandardMaterial({ color: 0xe4ddd0, roughness: 0.95 }),
    floor: env(new THREE.MeshStandardMaterial({ map: floorTx.map, bumpMap: floorTx.bump, bumpScale: 1.4, roughness: 0.46, metalness: 0 }), 0.9),
    stone: stoneWall,
    slate: new THREE.MeshStandardMaterial({ map: slateTx, roughness: 0.85 }),
    trav: travWall(3.4, 3.4),
    travSolid: new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.8 }),
    paving,
    marble: env(new THREE.MeshPhysicalMaterial({ map: marbleTx.map, roughness: 0.2, clearcoat: 0.35, clearcoatRoughness: 0.2 }), 0.9),
    marbleSolid: env(new THREE.MeshPhysicalMaterial({ color: 0xefece6, roughness: 0.22, clearcoat: 0.3 }), 0.8),
    oak: new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.55 }),
    oakLight: new THREE.MeshStandardMaterial({ color: 0xc9a674, roughness: 0.6 }),
    ink: env(new THREE.MeshPhysicalMaterial({ color: 0x24394a, roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.25 }), 0.7),
    bronze: env(new THREE.MeshStandardMaterial({ color: 0xa88252, metalness: 1, roughness: 0.34 }), 1.2),
    darkBronze: env(new THREE.MeshStandardMaterial({ color: 0x3a3025, metalness: 0.85, roughness: 0.42 }), 1.0),
    steel: env(new THREE.MeshStandardMaterial({ color: 0xb9bcc0, metalness: 1, roughness: 0.3 }), 1.0),
    blackGlass: env(new THREE.MeshStandardMaterial({ color: 0x0c0f12, metalness: 0.2, roughness: 0.08 }), 1.0),
    leather: new THREE.MeshStandardMaterial({ color: 0x8b5a3a, roughness: 0.58 }),
    linen: new THREE.MeshStandardMaterial({ color: 0xded5c4, roughness: 1, bumpMap: weaveTx, bumpScale: 1.1 }),
    boucle: new THREE.MeshStandardMaterial({ color: 0xeae3d6, roughness: 1, bumpMap: weaveTx, bumpScale: 0.7, side: THREE.DoubleSide }),
    chairShell: new THREE.MeshStandardMaterial({ color: 0xe8e1d4, roughness: 1, side: THREE.DoubleSide }),
    velvetInk: new THREE.MeshStandardMaterial({ color: 0x2d4558, roughness: 0.85 }),
    velvetOchre: new THREE.MeshStandardMaterial({ color: 0xb08a4e, roughness: 0.85 }),
    velvetClay: new THREE.MeshStandardMaterial({ color: 0xa5705a, roughness: 0.85 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xf0ece3, roughness: 0.28, side: THREE.DoubleSide }),
    ceramicDark: new THREE.MeshStandardMaterial({ color: 0x3b4249, roughness: 0.55, side: THREE.DoubleSide }),
    ceramicSand: new THREE.MeshStandardMaterial({ color: 0xc9b99c, roughness: 0.6, side: THREE.DoubleSide }),
    shade: new THREE.MeshStandardMaterial({ color: 0xf2e6cf, emissive: 0xffd49a, emissiveIntensity: 0.9, roughness: 1, side: THREE.DoubleSide }),
    glow: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffd7a0, emissiveIntensity: 3.2, roughness: 0.5 }),
    glowSoft: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffe2b5, emissiveIntensity: 1.6, roughness: 0.4 }),
    opal: new THREE.MeshStandardMaterial({ color: 0xf3e9d8, emissive: 0xffe2b5, emissiveIntensity: 0.75, roughness: 0.35 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x5d7a45, roughness: 0.65, side: THREE.DoubleSide }),
    leafOlive: new THREE.MeshStandardMaterial({ color: 0x7d8f66, roughness: 0.7, side: THREE.DoubleSide }),
    wood: new THREE.MeshStandardMaterial({ color: 0x5b4330, roughness: 0.8 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x2c241d, roughness: 1 }),
    fruitO: new THREE.MeshStandardMaterial({ color: 0xe0802a, roughness: 0.55 }),
    fruitG: new THREE.MeshStandardMaterial({ color: 0x9db44a, roughness: 0.55 }),
    fruitL: new THREE.MeshStandardMaterial({ color: 0xe6cf4a, roughness: 0.55 }),
    black: new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.7 }),
    darkWall: new THREE.MeshStandardMaterial({ color: 0x1a1613, roughness: 1 }),
    lawn: new THREE.MeshStandardMaterial({ map: TX.lawn(), roughness: 1, emissive: 0x4f6a35, emissiveMap: null, emissiveIntensity: 0.0 }),
    hedge: new THREE.MeshStandardMaterial({ map: TX.foliage(), color: 0xffffff, roughness: 0.9, emissive: 0x2f4a25, emissiveIntensity: 0.55 }),
    canopy: new THREE.MeshStandardMaterial({ map: TX.foliage(77), color: 0xf0ffe0, roughness: 0.85, emissive: 0x2c4521, emissiveIntensity: 0.6, flatShading: false }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x4e4036, roughness: 0.95 }),
    glass: env(new THREE.MeshPhysicalMaterial({ color: 0xdfeaf0, transparent: true, opacity: 0.1, roughness: 0.02, metalness: 0, depthWrite: false }), 1.0),
    glassDark: env(new THREE.MeshStandardMaterial({ color: 0x1c2a35, roughness: 0.05, metalness: 0.3 }), 1.0),
    flame: new THREE.MeshBasicMaterial({ map: TX.flame(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    ember: new THREE.MeshStandardMaterial({ color: 0x2a1208, emissive: 0xff6a1f, emissiveIntensity: 2.2, roughness: 1 }),
  };
  M.lawn.map.colorSpace = THREE.SRGBColorSpace;
  M.lawn.emissiveMap = M.lawn.map;
  M.lawn.emissive = new THREE.Color(0x6a8a48);
  M.lawn.emissiveIntensity = 0.42;

  /* ---------------------------------------------------------------- helpers */
  function add(geo, mat, x = 0, y = 0, z = 0, o = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (o.rx) m.rotation.x = o.rx;
    if (o.ry) m.rotation.y = o.ry;
    if (o.rz) m.rotation.z = o.rz;
    m.castShadow = o.cast ?? true;
    m.receiveShadow = o.recv ?? true;
    m.userData.layer = o.layer ?? layer;
    if (o.noEdges) m.userData.noEdges = true;
    if (o.glass) { m.userData.glass = true; reg.glass.push(m); m.castShadow = false; }
    if (o.exterior) reg.exterior.push(m);
    (o.parent ?? root).add(m);
    meshes.push(m);
    return m;
  }
  const grp = (x, y, z, ry = 0, parent = root) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    parent.add(g);
    return g;
  };
  const bx = (mat, x0, x1, y0, y1, z0, z1, o) =>
    add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, o);
  const rb = (mat, r, x0, x1, y0, y1, z0, z1, o) => {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0;
    const rad = Math.max(0.001, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
    return add(new RoundedBoxGeometry(w, h, d, 3, rad), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, o);
  };
  const cyl = (mat, rt, rb_, h, x, y, z, o = {}, seg = 28, open = false) =>
    add(new THREE.CylinderGeometry(rt, rb_, h, seg, 1, open), mat, x, y + h / 2, z, { noEdges: true, ...o });
  const sph = (mat, r, x, y, z, o = {}) => add(new THREE.SphereGeometry(r, 24, 16), mat, x, y, z, { noEdges: true, ...o });
  const lathe = (pts, seg = 36, phiStart = 0, phiLength = Math.PI * 2) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg, phiStart, phiLength);

  /* ================================================================ SHELL */
  setLayer('shell');

  // floor, with a slab below so no light leaks under the walls
  const floor = add(new THREE.PlaneGeometry(10, 7), M.floor, 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  bx(M.plasterOut, -5.4, 5.4, -0.45, -0.02, -3.5, 3.5, { recv: false });

  // original stone rear wall with a retained arch, house windows above and either side
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-14, -0.25);
  wallShape.lineTo(14, -0.25);
  wallShape.lineTo(14, 6.9);
  wallShape.lineTo(-14, 6.9);
  wallShape.closePath();
  const hole = (x0, x1, y0, y1) => {
    const p = new THREE.Path();
    p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); p.closePath();
    wallShape.holes.push(p);
  };
  {
    const a = new THREE.Path(); // arch: x -3.1..-1.7, springing at 2.25, radius 0.7
    const cx = -2.4, r = 0.7, sy = 2.25;
    a.moveTo(cx - r, 0);
    a.lineTo(cx - r, sy);
    a.absarc(cx, sy, r, Math.PI, 0, true);
    a.lineTo(cx + r, 0);
    a.closePath();
    wallShape.holes.push(a);
  }
  const wins = [
    [-12.2, -10.6, 1.0, 2.7], [-8.6, -7.0, 1.0, 2.7], [7.0, 8.6, 1.0, 2.7], [10.6, 12.2, 1.0, 2.7],
    [-9.2, -7.6, 4.3, 5.9], [-3.7, -2.1, 4.3, 5.9], [2.1, 3.7, 4.3, 5.9], [7.6, 9.2, 4.3, 5.9],
    [-0.8, 0.8, 4.3, 5.9],
  ];
  for (const w of wins) hole(...w);
  const stoneGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.6, bevelEnabled: false, curveSegments: 20 });
  add(stoneGeo, M.stone, 0, 0, -4.1, {});
  // house windows (set back in the reveal)
  for (const w of wins) {
    const cx = (w[0] + w[1]) / 2, cy = (w[2] + w[3]) / 2;
    add(new THREE.BoxGeometry(w[1] - w[0] + 0.04, w[3] - w[2] + 0.04, 0.05), M.glassDark, cx, cy, -3.92, { cast: false });
    bx(M.plaster, w[0] - 0.05, w[1] + 0.05, w[2] - 0.07, w[2] - 0.0, -3.62, -3.46);
    // glazing bars
    bx(M.plaster, cx - 0.02, cx + 0.02, w[2], w[3], -3.6, -3.55, { cast: false });
    bx(M.plaster, w[0], w[1], cy - 0.02, cy + 0.02, -3.6, -3.55, { cast: false });
  }
  // slate roof on the house behind
  {
    const slope = Math.atan2(2.7, 3.9);
    const len = Math.hypot(2.7, 3.9) + 0.4;
    add(new THREE.BoxGeometry(29, 0.22, len), M.slate, 0, 8.3, -5.6, { rx: slope });
    add(new THREE.BoxGeometry(29, 0.22, len), M.slate, 0, 8.3, -9.4, { rx: -slope });
    bx(M.slate, -14.4, 14.4, 9.4, 9.7, -7.8, -7.1);
  }
  // chimney stacks
  bx(M.stone, -7.0, -6.1, 6.8, 10.2, -6.6, -5.7);
  bx(M.stone, 6.1, 7.0, 6.8, 10.2, -6.6, -5.7);

  // corridor visible through the arch
  bx(M.plaster, -3.3, -1.5, -0.04, 0, -8.1, -4.1, { cast: false });
  bx(M.plaster, -3.3, -3.25, 0, 3.0, -8.1, -4.1, { cast: false });
  bx(M.plaster, -1.55, -1.5, 0, 3.0, -8.1, -4.1, { cast: false });
  bx(M.plaster, -3.3, -1.5, 3.0, 3.05, -8.1, -4.1, { cast: false });
  bx(M.plasterCeil, -3.3, -1.5, 0, 3.05, -8.15, -8.1, { cast: false });
  add(new THREE.PlaneGeometry(1.8, 4), M.oakLight, -2.4, 0.004, -6.1, { rx: -Math.PI / 2, cast: false });
  // glowing doorway at the end of the corridor
  bx(M.glow, -2.9, -1.9, 0.2, 2.5, -8.07, -8.05, { cast: false, layer: 'lighting' });

  // side walls of the extension
  bx(M.plaster, -5.3, -5.0, -0.02, 3.4, -3.5, 3.5);
  bx(M.plaster, 5.0, 5.3, -0.02, 3.4, -3.5, 3.5);
  // thin shadow-gap skirting
  bx(M.darkBronze, -4.99, 4.99, 0, 0.085, -3.5, -3.47, { cast: false });
  bx(M.darkBronze, 4.97, 5.0, 0, 0.085, -3.5, 3.4, { cast: false });
  bx(M.darkBronze, -5.0, -4.97, 0, 0.085, -3.5, 3.4, { cast: false });

  // flat ceiling with a rooflight opening, visible from below only (so the model can be viewed from above)
  const RL = { x0: -1.4, x1: 1.8, z0: -1.8, z1: 1.7 };
  {
    const s = new THREE.Shape();
    s.moveTo(ROOM.x0, ROOM.z0); s.lineTo(ROOM.x1, ROOM.z0); s.lineTo(ROOM.x1, ROOM.z1); s.lineTo(ROOM.x0, ROOM.z1); s.closePath();
    const h = new THREE.Path();
    h.moveTo(RL.x0, RL.z0); h.lineTo(RL.x0, RL.z1); h.lineTo(RL.x1, RL.z1); h.lineTo(RL.x1, RL.z0); h.closePath();
    s.holes.push(h);
    const ceil = add(new THREE.ShapeGeometry(s), M.plasterCeil, 0, ROOM.h, 0, { rx: Math.PI / 2 });
    ceil.userData.ceiling = true;
    reg.ceilings.push(ceil);
  }
  // rooflight well, glass and bronze bars
  {
    const t = 0.1, top = ROOM.h + 0.55;
    bx(M.plasterCeil, RL.x0 - t, RL.x0, ROOM.h, top, RL.z0 - t, RL.z1 + t);
    bx(M.plasterCeil, RL.x1, RL.x1 + t, ROOM.h, top, RL.z0 - t, RL.z1 + t);
    bx(M.plasterCeil, RL.x0, RL.x1, ROOM.h, top, RL.z0 - t, RL.z0);
    bx(M.plasterCeil, RL.x0, RL.x1, ROOM.h, top, RL.z1, RL.z1 + t);
    setLayer('glazing');
    add(new THREE.BoxGeometry(RL.x1 - RL.x0, 0.02, RL.z1 - RL.z0), M.glass, (RL.x0 + RL.x1) / 2, top - 0.05, (RL.z0 + RL.z1) / 2, { glass: true });
    for (let i = 0; i <= 4; i++) {
      const z = RL.z0 + ((RL.z1 - RL.z0) / 4) * i;
      bx(M.darkBronze, RL.x0, RL.x1, top - 0.08, top - 0.02, z - 0.025, z + 0.025);
    }
    for (let i = 0; i <= 2; i++) {
      const x = RL.x0 + ((RL.x1 - RL.x0) / 2) * i;
      bx(M.darkBronze, x - 0.025, x + 0.025, top - 0.08, top - 0.02, RL.z0, RL.z1);
    }
    setLayer('lighting');
    // pendant rail crossing the opening
    bx(M.darkBronze, 0.17, 0.23, ROOM.h - 0.07, ROOM.h, RL.z0 - 0.05, RL.z1 + 0.05);
  }
  setLayer('shell');
  // perimeter cove light
  setLayer('lighting');
  bx(M.glow, -4.7, 4.7, ROOM.h - 0.012, ROOM.h, -3.4, -3.34, { cast: false });
  bx(M.glow, -4.7, -4.64, ROOM.h - 0.012, ROOM.h, -3.4, 3.2, { cast: false });
  bx(M.glow, 4.64, 4.7, ROOM.h - 0.012, ROOM.h, -3.4, 3.2, { cast: false });
  setLayer('shell');

  /* ================================================================ GLAZED GARDEN WALL */
  setLayer('glazing');
  const bays = 6;
  const bayW = (ROOM.x1 - ROOM.x0) / bays;
  for (let i = 0; i <= bays; i++) {
    const x = ROOM.x0 + bayW * i;
    bx(M.darkBronze, x - 0.035, x + 0.035, 0, ROOM.h, 3.44, 3.56);
  }
  bx(M.darkBronze, ROOM.x0, ROOM.x1, ROOM.h - 0.14, ROOM.h, 3.44, 3.58);
  bx(M.darkBronze, ROOM.x0, ROOM.x1, 0, 0.05, 3.44, 3.6);
  for (let i = 0; i < bays; i++) {
    const cx = ROOM.x0 + bayW * (i + 0.5);
    add(new THREE.BoxGeometry(bayW - 0.07, ROOM.h - 0.18, 0.012), M.glass, cx, 0.05 + (ROOM.h - 0.19) / 2, 3.5, { glass: true });
  }
  setLayer('shell');

  /* ================================================================ LOUNGE: fireplace wall */
  setLayer('joinery');
  const travL = travWall(3.2, 3.4);
  // chimney breast, 3.0 m wide, with a linear fireplace opening
  const fz0 = -1.7, fz1 = 1.3, fx0 = -5.0, fx1 = -4.65;
  const op = { z0: -1.15, z1: 0.75, y0: 0.5, y1: 1.0 };
  bx(travL, fx0, fx1, 0, op.y0, fz0, fz1);
  bx(travL, fx0, fx1, op.y1, ROOM.h, fz0, fz1);
  bx(travL, fx0, fx1, op.y0, op.y1, fz0, op.z0);
  bx(travL, fx0, fx1, op.y0, op.y1, op.z1, fz1);
  bx(M.black, fx0, fx0 + 0.02, op.y0, op.y1, op.z0, op.z1, { cast: false });
  bx(M.black, fx0, fx1, op.y0 - 0.01, op.y0, op.z0, op.z1, { cast: false });
  bx(M.black, fx0, fx1, op.y1, op.y1 + 0.01, op.z0, op.z1, { cast: false });
  bx(M.black, fx0, fx1, op.y0, op.y1, op.z0 - 0.005, op.z0, { cast: false });
  bx(M.black, fx0, fx1, op.y0, op.y1, op.z1, op.z1 + 0.005, { cast: false });
  // thin bronze frame
  bx(M.bronze, fx1 - 0.01, fx1 + 0.005, op.y1, op.y1 + 0.03, op.z0 - 0.03, op.z1 + 0.03, { cast: false });
  bx(M.bronze, fx1 - 0.01, fx1 + 0.005, op.y0 - 0.03, op.y0, op.z0 - 0.03, op.z1 + 0.03, { cast: false });
  // glowing embers and flames
  bx(M.ember, fx0 + 0.02, fx0 + 0.3, op.y0, op.y0 + 0.03, op.z0 + 0.04, op.z1 - 0.04, { cast: false, layer: 'lighting' });
  {
    const fr = rng(17);
    const n = 20;
    for (let i = 0; i < n; i++) {
      const h = 0.14 + fr() * 0.2;
      const w = 0.075 + fr() * 0.07;
      const z = op.z0 + 0.1 + (i / (n - 1)) * (op.z1 - op.z0 - 0.2) + (fr() - 0.5) * 0.04;
      const f = add(new THREE.PlaneGeometry(w, h), M.flame, fx0 + 0.1 + fr() * 0.2, op.y0 + 0.02 + h / 2, z, { cast: false, recv: false, noEdges: true, layer: 'lighting', ry: Math.PI / 2 + (fr() - 0.5) * 0.9 });
      f.userData.flame = i;
      f.userData.h = h;
      f.userData.y = op.y0 + 0.02;
      reg.flames.push(f);
    }
  }
  // hearth bench
  rb(M.travSolid, 0.01, fx1, fx1 + 0.38, 0, 0.42, fz0 + 0.3, fz1 - 0.3);
  rb(M.travSolid, 0.01, fx1, fx1 + 0.4, 0.42, 0.46, fz0 + 0.28, fz1 - 0.28);
  // logs in a niche (right of the opening)
  // floating oak shelves either side of the chimney breast
  const shelfItems = (z0, z1, y, seed) => {
    const r = rng(seed);
    rb(M.oak, 0.004, fx0, fx1, y, y + 0.04, z0, z1);
    let z = z0 + 0.15;
    while (z < z1 - 0.2) {
      const kind = r();
      if (kind < 0.45) {
        const h = 0.18 + r() * 0.12;
        const w = 0.03 + r() * 0.03;
        const mats = [M.velvetInk, M.velvetOchre, M.linen, M.leather, M.ceramicSand];
        add(new THREE.BoxGeometry(0.2, h, w), mats[Math.floor(r() * mats.length)], fx0 + 0.18, y + 0.04 + h / 2, z, { layer: 'furniture' });
        z += w + 0.01;
      } else if (kind < 0.75) {
        const p = [[0, 0], [0.05, 0], [0.07, 0.08], [0.05, 0.18], [0.03, 0.22], [0.035, 0.26]];
        add(lathe(p), [M.ceramic, M.ceramicDark, M.ceramicSand][Math.floor(r() * 3)], fx0 + 0.18, y + 0.04, z + 0.05, { layer: 'furniture', noEdges: true });
        z += 0.2;
      } else {
        z += 0.12;
      }
    }
  };
  shelfItems(-3.35, -1.8, 1.0, 3);
  shelfItems(-3.35, -1.8, 1.55, 4);
  shelfItems(-3.35, -1.8, 2.1, 5);
  shelfItems(1.45, 3.35, 1.0, 6);
  shelfItems(1.45, 3.35, 1.55, 7);
  shelfItems(1.45, 3.35, 2.1, 8);

  /* ================================================================ KITCHEN (right wall and island) */
  setLayer('joinery');
  const KX = 4.35; // front of the cabinets
  // tall units, z -3.45 to -1.8
  bx(M.black, KX, 5.0, 0, 3.36, -3.46, -1.8, { cast: true });
  for (let i = 0; i < 3; i++) {
    const z0 = -3.44 + i * 0.55 + 0.004;
    const z1 = z0 + 0.55 - 0.008;
    rb(M.ink, 0.004, KX - 0.02, KX + 0.02 - 0.004, 0.012, 1.98, z0, z1);
    rb(M.ink, 0.004, KX - 0.02, KX + 0.02 - 0.004, 2.0, 3.34, z0, z1);
  }
  // integrated ovens in the middle bay
  rb(M.blackGlass, 0.004, KX - 0.03, KX - 0.012, 0.18, 0.66, -2.89, -2.34);
  rb(M.blackGlass, 0.004, KX - 0.03, KX - 0.012, 0.9, 1.38, -2.89, -2.34);
  bx(M.steel, KX - 0.045, KX - 0.03, 0.66 - 0.06, 0.66 - 0.045, -2.86, -2.37, { cast: false });
  bx(M.steel, KX - 0.045, KX - 0.03, 1.38 - 0.06, 1.38 - 0.045, -2.86, -2.37, { cast: false });
  // brass pulls
  for (let i = 0; i < 3; i++) {
    const zc = -3.44 + i * 0.55 + 0.27;
    if (i === 1) continue;
    bx(M.bronze, KX - 0.045, KX - 0.02, 0.9, 1.3, zc - 0.012, zc + 0.012, { cast: false });
  }
  // base run
  bx(M.black, KX, 5.0, 0, 0.9, -1.8, 3.35, {});
  const doors = 8;
  const dz = (3.35 + 1.8) / doors;
  for (let i = 0; i < doors; i++) {
    const z0 = -1.8 + i * dz + 0.004;
    const z1 = z0 + dz - 0.008;
    rb(M.ink, 0.004, KX - 0.02, KX + 0.02 - 0.004, 0.08, 0.89, z0, z1);
    bx(M.bronze, KX - 0.03, KX - 0.012, 0.84, 0.86, z0 + 0.06, z1 - 0.06, { cast: false });
  }
  bx(M.darkBronze, KX - 0.02, KX + 0.02, 0, 0.075, -1.8, 3.35, { cast: false });
  // worktop with a sink opening, marble splashback
  setLayer('furniture');
  rb(M.marble, 0.004, KX - 0.05, 5.0, 0.9, 0.945, -1.8, 0.35);
  rb(M.marble, 0.004, KX - 0.05, 5.0, 0.9, 0.945, 1.25, 3.35);
  rb(M.marble, 0.004, KX - 0.05, 4.4, 0.9, 0.945, 0.35, 1.25);
  rb(M.marble, 0.004, 4.92, 5.0, 0.9, 0.945, 0.35, 1.25);
  bx(M.steel, 4.4, 4.92, 0.745, 0.755, 0.35, 1.25, { cast: false });
  bx(M.steel, 4.4, 4.92, 0.755, 0.9, 0.345, 0.35, { cast: false });
  bx(M.steel, 4.4, 4.92, 0.755, 0.9, 1.25, 1.255, { cast: false });
  bx(M.steel, 4.4, 4.405, 0.755, 0.9, 0.35, 1.25, { cast: false });
  bx(M.steel, 4.915, 4.92, 0.755, 0.9, 0.35, 1.25, { cast: false });
  rb(M.marble, 0.003, 4.94, 5.0, 0.945, 1.55, -1.8, 3.35);
  {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.82, 0.945, 0.8), new THREE.Vector3(4.82, 1.22, 0.8), new THREE.Vector3(4.76, 1.34, 0.8),
      new THREE.Vector3(4.6, 1.3, 0.8), new THREE.Vector3(4.55, 1.16, 0.8),
    ]);
    add(new THREE.TubeGeometry(c, 24, 0.014, 10), M.bronze, 0, 0, 0, { noEdges: true, cast: false });
  }
  // open oak shelves with ceramics and books on the right wall
  const shelfR = (z0, z1, y, seed) => {
    const r = rng(seed);
    rb(M.oak, 0.004, 4.72, 5.0, y, y + 0.04, z0, z1);
    let z = z0 + 0.12;
    while (z < z1 - 0.2) {
      const k = r();
      if (k < 0.4) {
        const h = 0.2 + r() * 0.1, w = 0.03 + r() * 0.03;
        add(new THREE.BoxGeometry(0.18, h, w), [M.velvetInk, M.linen, M.velvetClay, M.leather][Math.floor(r() * 4)], 4.88, y + 0.04 + h / 2, z, {});
        z += w + 0.01;
      } else if (k < 0.8) {
        const p = [[0, 0], [0.06, 0], [0.085, 0.09], [0.06, 0.2], [0.04, 0.25], [0.045, 0.29]];
        add(lathe(p), [M.ceramic, M.ceramicDark, M.ceramicSand][Math.floor(r() * 3)], 4.88, y + 0.04, z + 0.06, { noEdges: true });
        z += 0.2;
      } else z += 0.14;
    }
  };
  shelfR(-1.5, 0.15, 1.8, 11);
  shelfR(-1.5, 0.15, 2.3, 12);
  shelfR(1.6, 3.2, 1.8, 13);

  // island: ink-blue body, fluted oak seating side, marble top with waterfall ends
  setLayer('joinery');
  const IX0 = 2.35, IX1 = 3.2, IZ0 = -1.45, IZ1 = 1.55;
  rb(M.ink, 0.006, IX0, IX1, 0.04, 0.9, IZ0, IZ1);
  bx(M.darkBronze, IX0, IX1, 0, 0.04, IZ0, IZ1, { cast: false });
  {
    const slatGeo = new THREE.BoxGeometry(0.028, 0.84, 0.028);
    const n = 56;
    const inst = new THREE.InstancedMesh(slatGeo, M.oak, n);
    const d = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      d.position.set(IX0 - 0.014, 0.46, IZ0 + 0.02 + (i / (n - 1)) * (IZ1 - IZ0 - 0.04));
      d.updateMatrix();
      inst.setMatrixAt(i, d.matrix);
    }
    inst.castShadow = inst.receiveShadow = true;
    inst.userData.layer = 'joinery';
    inst.userData.noEdges = true;
    root.add(inst);
    meshes.push(inst);
  }
  setLayer('furniture');
  rb(M.marble, 0.005, 2.05, 3.25, 0.9, 0.95, IZ0 - 0.05, IZ1 + 0.05);
  rb(M.marble, 0.005, 2.05, 3.25, 0.0, 0.95, IZ1 + 0.0, IZ1 + 0.06);
  rb(M.marble, 0.005, 2.05, 3.25, 0.0, 0.95, IZ0 - 0.06, IZ0 + 0.0);
  // induction hob inset
  rb(M.blackGlass, 0.004, 2.68, 3.2, 0.95, 0.953, -1.05, -0.35, { cast: false });
  for (const [dx, dz_] of [[2.82, -0.9], [3.06, -0.9], [2.82, -0.5], [3.06, -0.5]]) {
    add(new THREE.RingGeometry(0.06, 0.066, 32), M.steel, dx, 0.9535, dz_, { rx: -Math.PI / 2, cast: false, noEdges: true });
  }
  // fruit bowl, fruit, board, vases
  add(lathe([[0, 0], [0.09, 0], [0.16, 0.05], [0.21, 0.11], [0.205, 0.115], [0.15, 0.065], [0.0, 0.02]]), M.ceramic, 2.7, 0.95, 0.55, { noEdges: true });
  {
    const r = rng(5);
    const mats = [M.fruitO, M.fruitG, M.fruitL];
    for (let i = 0; i < 9; i++) {
      const a = r() * Math.PI * 2, rad = r() * 0.1;
      sph(mats[i % 3], 0.042 + r() * 0.012, 2.7 + Math.cos(a) * rad, 1.045 + (i > 5 ? 0.06 : 0), 0.55 + Math.sin(a) * rad, { layer: 'furniture' });
    }
  }
  rb(M.oakLight, 0.006, 2.5, 2.9, 0.95, 0.975, 0.0, 0.3);
  add(lathe([[0, 0], [0.07, 0], [0.09, 0.14], [0.05, 0.3], [0.03, 0.4], [0.035, 0.44], [0.0, 0.44]]), M.ceramicSand, 2.95, 0.95, 1.2, { noEdges: true });
  add(lathe([[0, 0], [0.05, 0], [0.065, 0.1], [0.04, 0.2], [0.028, 0.26], [0.034, 0.3]]), M.ceramicDark, 2.55, 0.95, 1.25, { noEdges: true });
  // glasses and a carafe
  for (let i = 0; i < 3; i++) {
    cyl(M.glass, 0.032, 0.026, 0.1, 2.5 + i * 0.09, 0.95, -0.15, { layer: 'furniture', noEdges: true, cast: false }, 16);
  }
  // bar stools
  setLayer('furniture');
  for (const z of [-0.85, 0.05, 0.95]) stool(1.82, z);

  function stool(x, z) {
    const g = grp(x, 0, z);
    cyl(M.leather, 0.19, 0.19, 0.07, 0, 0.62, 0, { parent: g }, 32);
    cyl(M.bronze, 0.19, 0.19, 0.012, 0, 0.608, 0, { parent: g }, 32);
    cyl(M.bronze, 0.016, 0.016, 0.61, 0, 0, 0, { parent: g }, 12);
    add(new THREE.TorusGeometry(0.15, 0.008, 8, 36), M.bronze, 0, 0.24, 0, { parent: g, rx: Math.PI / 2, noEdges: true });
    cyl(M.bronze, 0.17, 0.17, 0.014, 0, 0, 0, { parent: g }, 32);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = cyl(M.bronze, 0.009, 0.009, 0.28, Math.cos(a) * 0.075, 0.24, Math.sin(a) * 0.075, { parent: g }, 8);
      leg.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22);
    }
    return g;
  }

  /* ================================================================ DINING */
  setLayer('furniture');
  const TX0 = -0.33, TX1 = 0.73, TZ0 = -1.5, TZ1 = 1.3;
  rb(M.oak, 0.012, TX0, TX1, 0.72, 0.775, TZ0, TZ1);
  for (const [a, b] of [[-1.15, -1.03], [0.83, 0.95]]) {
    rb(M.travSolid, 0.01, -0.05, 0.45, 0, 0.72, a, b);
  }
  bx(M.darkBronze, -0.04, 0.44, 0.1, 0.12, -1.03, 0.83, { cast: false });
  // table settings and centrepiece
  add(lathe([[0, 0], [0.06, 0], [0.09, 0.12], [0.06, 0.26], [0.035, 0.32], [0.04, 0.36]]), M.ceramic, 0.2, 0.775, -0.1, { noEdges: true });
  {
    const r = rng(9);
    for (let i = 0; i < 7; i++) {
      const b = add(new THREE.CylinderGeometry(0.004, 0.006, 0.62, 5), M.wood, 0.2 + (r() - 0.5) * 0.08, 0.775 + 0.62, -0.1 + (r() - 0.5) * 0.08, { noEdges: true, cast: false });
      b.position.y = 0.775 + 0.33 + 0.18;
      b.rotation.set((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7);
      for (let k = 0; k < 6; k++) {
        const l = add(new THREE.SphereGeometry(0.032, 8, 6), M.leafOlive, b.position.x + (r() - 0.5) * 0.26, b.position.y + 0.1 + r() * 0.2, b.position.z + (r() - 0.5) * 0.26, { noEdges: true, cast: false });
        l.scale.set(1, 0.3, 2);
        l.rotation.set(r() * 3, r() * 3, r() * 3);
      }
    }
  }
  for (const z of [-0.95, 0.75]) {
    for (const x of [-0.12, 0.52]) {
      cyl(M.ceramic, 0.12, 0.12, 0.012, x, 0.775, z, { noEdges: true }, 28);
    }
  }
  const chair = (x, z, ry) => {
    const g = grp(x, 0, z, ry);
    rb(M.boucle, 0.035, -0.23, 0.23, 0.43, 0.5, -0.22, 0.24, { parent: g });
    for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.2], [0.19, 0.2]]) {
      cyl(M.bronze, 0.011, 0.008, 0.43, lx, 0, lz, { parent: g }, 8);
    }
    const back = add(lathe([[0.235, 0], [0.275, 0], [0.275, 0.34], [0.235, 0.34], [0.235, 0]], 28, Math.PI - 1.2, 2.4), M.chairShell, 0, 0.5, 0.0, { parent: g, noEdges: true });
    back.scale.set(1, 1, 0.92);
    return g;
  };
  chair(-0.62, -0.95, Math.PI / 2);
  chair(-0.62, -0.1, Math.PI / 2);
  chair(-0.62, 0.75, Math.PI / 2);
  chair(1.02, -0.95, -Math.PI / 2);
  chair(1.02, -0.1, -Math.PI / 2);
  chair(1.02, 0.75, -Math.PI / 2);
  chair(0.2, -1.78, 0);
  chair(0.2, 1.58, Math.PI);

  // pendants over the table
  setLayer('lighting');
  for (const z of [-0.95, -0.1, 0.75]) {
    const g = grp(0.2, 1.98, z);
    add(lathe([[0.3, 0], [0.29, 0.015], [0.25, 0.1], [0.18, 0.19], [0.09, 0.25], [0.04, 0.275], [0.0, 0.28]]), M.bronze, 0, 0, 0, { parent: g, noEdges: true, cast: false }).scale.setScalar(0.78);
    add(new THREE.CircleGeometry(0.285, 36), M.glowSoft, 0, 0.002, 0, { parent: g, rx: Math.PI / 2, noEdges: true, cast: false }).scale.setScalar(0.78);
    cyl(M.black, 0.003, 0.003, ROOM.h - 0.07 - 1.98 - 0.28, 0, 0.28, 0, { parent: g, cast: false }, 6);
  }

  /* ================================================================ LOUNGE furniture */
  setLayer('furniture');
  // rug
  {
    const rugTx = TX.rug(3.4 / 3.2);
    const m = new THREE.MeshStandardMaterial({ map: rugTx.map, bumpMap: rugTx.bump, bumpScale: 2.5, roughness: 1 });
    rb(m, 0.01, -4.7, -1.3, 0, 0.022, -1.8, 1.4, { cast: false });
  }
  const sofa = (x, z, ry, len = 2.3) => {
    const g = grp(x, 0, z, ry);
    const hw = len / 2;
    for (const sx of [-1, 1]) cyl(M.darkBronze, 0.02, 0.016, 0.1, sx * (hw - 0.12), 0, 0.3, { parent: g }, 8), cyl(M.darkBronze, 0.02, 0.016, 0.1, sx * (hw - 0.12), 0, -0.3, { parent: g }, 8);
    rb(M.linen, 0.06, -hw, hw, 0.1, 0.4, -0.48, 0.48, { parent: g });
    // back
    rb(M.linen, 0.09, -hw, hw, 0.1, 0.84, -0.48, -0.3, { parent: g });
    // arms
    rb(M.linen, 0.08, -hw, -hw + 0.2, 0.1, 0.64, -0.48, 0.48, { parent: g });
    rb(M.linen, 0.08, hw - 0.2, hw, 0.1, 0.64, -0.48, 0.48, { parent: g });
    // seat cushions
    const n = 3;
    const cw = (len - 0.4) / n;
    for (let i = 0; i < n; i++) {
      const x0 = -hw + 0.2 + i * cw + 0.006;
      rb(M.linen, 0.05, x0, x0 + cw - 0.012, 0.4, 0.5, -0.28, 0.5, { parent: g });
      const bc = rb(M.linen, 0.07, x0 + 0.02, x0 + cw - 0.03, 0.5, 0.82, -0.3, -0.12, { parent: g });
      bc.rotation.x = -0.2;
      bc.position.z -= 0.05;
    }
    // scatter cushions
    const c1 = rb(M.velvetInk, 0.07, -0.2, 0.2, 0.5, 0.8, -0.18, -0.06, { parent: g });
    c1.position.set(-hw + 0.45, 0.66, -0.1); c1.rotation.set(-0.15, 0.35, 0.05);
    const c2 = rb(M.velvetOchre, 0.07, -0.2, 0.2, 0.5, 0.8, -0.18, -0.06, { parent: g });
    c2.position.set(hw - 0.5, 0.66, -0.12); c2.rotation.set(-0.15, -0.3, -0.04);
    return g;
  };
  sofa(-2.9, -1.98, 0); // faces +z
  sofa(-2.9, 1.6, Math.PI); // faces -z
  // armchair at the room end of the group, facing the fireplace
  {
    const g = grp(-1.45, 0, -0.2, -Math.PI / 2);
    for (const [lx, lz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) cyl(M.darkBronze, 0.018, 0.014, 0.12, lx, 0, lz, { parent: g }, 8);
    rb(M.boucle, 0.12, -0.42, 0.42, 0.12, 0.45, -0.42, 0.42, { parent: g });
    rb(M.boucle, 0.1, -0.36, 0.36, 0.45, 0.55, -0.34, 0.4, { parent: g });
    add(lathe([[0.4, 0], [0.46, 0], [0.46, 0.5], [0.4, 0.5], [0.4, 0]], 32, Math.PI - 1.5, 3.0), M.chairShell, 0, 0.5, 0.0, { parent: g, noEdges: true });
    const pill = rb(M.velvetClay, 0.07, -0.2, 0.2, 0.55, 0.85, -0.16, -0.06, { parent: g });
    pill.position.set(0, 0.75, -0.18); pill.rotation.x = -0.25;
  }
  // coffee tables
  cyl(M.marble, 0.5, 0.5, 0.035, -3.1, 0.34, -0.2, {}, 48);
  cyl(M.bronze, 0.1, 0.12, 0.34, -3.1, 0, -0.2, {}, 24);
  cyl(M.bronze, 0.3, 0.3, 0.012, -3.1, 0, -0.2, {}, 36);
  cyl(M.travSolid, 0.22, 0.22, 0.48, -4.0, 0.0, 1.0, {}, 36);
  add(lathe([[0, 0], [0.05, 0], [0.07, 0.1], [0.04, 0.2], [0.03, 0.25]]), M.ceramicDark, -4.0, 0.48, 1.0, { noEdges: true });
  add(lathe([[0, 0], [0.08, 0], [0.11, 0.07], [0.12, 0.12], [0.0, 0.12]]), M.ceramicSand, -3.15, 0.375, -0.22, { noEdges: true });
  rb(M.velvetInk, 0.004, -3.4, -3.0, 0.375, 0.4, 0.05, 0.3, { cast: true });
  rb(M.linen, 0.004, -3.38, -2.98, 0.4, 0.42, 0.06, 0.28, { cast: true });
  // floor lamp
  {
    cyl(M.travSolid, 0.16, 0.18, 0.06, -4.4, 0, 2.3, {}, 28);
    cyl(M.bronze, 0.012, 0.012, 1.5, -4.4, 0.06, 2.3, {}, 10);
    cyl(M.shade, 0.2, 0.24, 0.3, -4.4, 1.5, 2.3, { cast: false, layer: 'lighting' }, 32, true);
  }
  // plants
  const plant = (x, z, h, spread, n, seed, mat = M.leaf, potMat = M.ceramicDark) => {
    const r = rng(seed);
    const g = grp(x, 0, z);
    add(lathe([[0, 0], [0.2, 0], [0.26, 0.05], [0.29, 0.35], [0.27, 0.42], [0.0, 0.42]]), potMat, 0, 0, 0, { parent: g, noEdges: true });
    cyl(M.soil, 0.26, 0.26, 0.01, 0, 0.38, 0, { parent: g, cast: false }, 24);
    for (let i = 0; i < 3; i++) {
      const t = cyl(M.trunk, 0.018, 0.03, h * 0.8, (i - 1) * 0.04, 0.4, 0, { parent: g, noEdges: true }, 8);
      t.rotation.z = (i - 1) * 0.12;
    }
    const geo = new THREE.SphereGeometry(1, 8, 5);
    const inst = new THREE.InstancedMesh(geo, mat, n);
    const d = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * spread;
      d.position.set(Math.cos(a) * rad, 0.4 + h * (0.55 + r() * 0.5), Math.sin(a) * rad * 0.9);
      d.rotation.set(r() * 3, r() * 3, r() * 3);
      const s = 0.022 + r() * 0.02;
      d.scale.set(s, s * 0.25, s * 2.4);
      d.updateMatrix();
      inst.setMatrixAt(i, d.matrix);
    }
    inst.castShadow = true;
    inst.userData.layer = 'furniture';
    inst.userData.noEdges = true;
    g.add(inst);
    meshes.push(inst);
  };
  plant(-4.45, 3.0, 1.7, 0.55, 480, 1, M.leaf);
  plant(-0.55, -3.1, 1.5, 0.5, 400, 2, M.leafOlive);
  plant(4.05, -1.55, 1.3, 0.45, 300, 3, M.leaf);

  // sideboard on the stone wall, with art above
  rb(M.oak, 0.006, 0.7, 2.7, 0.0, 0.78, -3.46, -3.0);
  for (let i = 0; i < 4; i++) {
    rb(M.ink, 0.004, 0.7 + i * 0.5 + 0.012, 0.7 + (i + 1) * 0.5 - 0.012, 0.06, 0.74, -3.0, -2.985);
  }
  add(lathe([[0, 0], [0.08, 0], [0.1, 0.08], [0.06, 0.2], [0.04, 0.24]]), M.ceramicSand, 0.95, 0.78, -3.25, { noEdges: true });
  // table lamp on the sideboard
  add(lathe([[0, 0], [0.07, 0], [0.1, 0.1], [0.08, 0.22], [0.03, 0.3], [0.012, 0.32]]), M.ceramic, 2.4, 0.78, -3.25, { noEdges: true });
  cyl(M.shade, 0.1, 0.16, 0.22, 2.4, 1.1, -3.25, { cast: false, layer: 'lighting' }, 28, true);
  {
    const art = (cx, cy, w, h, seed, pal) => {
      const t = TX.artwork(w, h, seed, pal);
      add(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.04), M.darkBronze, cx, cy, -3.5 + 0.02);
      add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), cx, cy, -3.5 + 0.042, { cast: false });
    };
    art(1.7, 1.78, 1.5, 1.0, 5, 0);
    art(-2.9, 1.72, 1.9, 1.15, 14, 1);
  }

  /* ================================================================ kitchen & island lighting fixtures */
  setLayer('lighting');
  for (const z of [-0.8, 0.1, 1.0]) {
    const g = grp(2.78, 0, z);
    cyl(M.black, 0.003, 0.003, ROOM.h - 1.78, 0, 1.78, 0, { parent: g, cast: false }, 6);
    sph(M.opal, 0.1, 0, 1.68, 0, { parent: g, cast: false });
    cyl(M.bronze, 0.03, 0.03, 0.04, 0, 1.78, 0, { parent: g, cast: false }, 16);
  }
  // recessed downlights
  for (const z of [-2.8, -1.6, -0.4, 0.8, 2.0, 3.0]) {
    cyl(M.glow, 0.055, 0.055, 0.01, 4.05, ROOM.h - 0.01, z, { cast: false }, 20);
  }
  for (const z of [-2.6, -1.2, 0.2, 1.6]) {
    cyl(M.glow, 0.055, 0.055, 0.01, 1.55, ROOM.h - 0.01, z, { cast: false }, 20);
    cyl(M.glow, 0.055, 0.055, 0.01, -2.9, ROOM.h - 0.01, z, { cast: false }, 20);
  }

  /* ================================================================ EXTERIOR: terrace, lawn, planting */
  setLayer('landscape');
  bx(M.paving, -9, 9, -0.35, -0.02, 3.5, 8.0, { exterior: true });
  const lawnMesh = add(new THREE.PlaneGeometry(500, 500), M.lawn, 0, -0.34, 0, { rx: -Math.PI / 2, cast: false, exterior: true, noEdges: true });
  M.lawn.map.repeat.set(70, 70);
  // planting beds / low hedges
  const hedge = (x0, x1, z0, z1, h) => rb(M.hedge, 0.18, x0, x1, -0.3, h, z0, z1, { exterior: true, noEdges: true });
  hedge(-9, 9, 7.4, 8.4, 0.95);
  hedge(-18, -9.5, 7.4, 8.4, 1.1);
  hedge(9.5, 18, 7.4, 8.4, 1.1);
  hedge(-40, 40, 36, 37.4, 2.4);
  // outdoor seating on the terrace
  {
    const table = grp(3.4, 0, 5.2);
    cyl(M.travSolid, 0.45, 0.45, 0.04, 0, 0.5, 0, { parent: table }, 40);
    cyl(M.travSolid, 0.12, 0.12, 0.5, 0, 0, 0, { parent: table }, 24);
    for (const a of [0.8, 2.4, 4.0, 5.5]) {
      const g = grp(3.4 + Math.sin(a) * 0.95, 0, 5.2 + Math.cos(a) * 0.95, a + Math.PI);
      rb(M.oakLight, 0.03, -0.22, 0.22, 0.4, 0.45, -0.22, 0.22, { parent: g });
      for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cyl(M.darkBronze, 0.012, 0.01, 0.4, lx, 0, lz, { parent: g }, 8);
      rb(M.oakLight, 0.02, -0.22, 0.22, 0.45, 0.8, -0.22, -0.18, { parent: g });
    }
  }
  // trees
  const tree = (x, z, h, r, seed) => {
    const rr = rng(seed);
    cyl(M.trunk, 0.16, 0.24, h, x, -0.3, z, { exterior: true }, 10);
    for (let i = 0; i < 14; i++) {
      const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * r * 0.75;
      const s = sph(M.canopy, r * (0.3 + rr() * 0.4), x + Math.cos(a) * d, h + r * 0.25 + rr() * r * 0.8, z + Math.sin(a) * d, { exterior: true });
      s.scale.y = 0.8 + rr() * 0.2;
    }
  };
  tree(-6.5, 12.5, 3.2, 2.5, 1);
  tree(7.0, 15, 3.6, 2.9, 2);
  tree(-13, 20, 4.0, 3.4, 3);
  tree(12.5, 24, 4.4, 3.6, 4);
  tree(-2.0, 24, 3.4, 3.0, 5);
  for (let i = 0; i < 14; i++) tree(-60 + i * 9.5 + ((i * 7) % 5), 46 + ((i * 3) % 7), 5 + (i % 3) * 1.4, 4.4, 20 + i);
  // distant house wings, so the stone house reads as a house
  setLayer('shell');

  /* ================================================================ edge overlays for wireframe mode */
  const edgeMats = {};
  for (const [k, c] of Object.entries(LAYER_EDGE)) {
    edgeMats[k] = new THREE.LineBasicMaterial({ color: new THREE.Color(c), transparent: true, opacity: k === 'landscape' ? 0.55 : 0.95 });
  }
  reg.edgeMats = edgeMats;
  for (const m of meshes) {
    if (m.isInstancedMesh || m.userData.noEdges || m.userData.glass) continue;
    if (m.geometry.attributes.position.count > 6000) continue;
    const eg = new THREE.EdgesGeometry(m.geometry, 28);
    const ln = new THREE.LineSegments(eg, edgeMats[m.userData.layer] ?? edgeMats.shell);
    ln.userData.isEdge = true;
    ln.visible = false;
    m.add(ln);
    reg.edgeLines.push(ln);
  }
  // ground grid (shown in wireframe and white-model modes)
  const grid = new THREE.GridHelper(120, 120, 0x7ba3be, 0x31495a);
  grid.position.y = -0.335;
  grid.material.transparent = true;
  grid.material.opacity = 0.65;
  grid.visible = false;
  root.add(grid);
  reg.grid = grid;

  return { root, meshes, reg, M, ROOM, RL, floor };
}
