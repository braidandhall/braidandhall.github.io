// Procedural textures, drawn on 2D canvases with a seeded random generator so every render is identical.
// Everything here is original: no photographs and no third-party image data.
import * as THREE from 'three';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function make(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTex(c, { srgb = true, repeat = [1, 1], wrap = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 16;
  t.repeat.set(repeat[0], repeat[1]);
  t.needsUpdate = true;
  return t;
}

const hsl = (h, s, l, a = 1) => `hsla(${h}, ${s}%, ${l}%, ${a})`;

function speckle(ctx, w, h, r, n, alpha, light = false) {
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const y = r() * h;
    const v = light ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${r() * alpha})`;
    ctx.fillRect(x, y, 1 + r() * 1.5, 1 + r() * 1.5);
  }
}

/* ------------------------------------------------------------------ chevron oak floor
   One tile is 1.6 m by 1.6969 m (2048 x 2172 px at 1280 px/m). Planks are 0.1 m wide, laid at 45 degrees.
   Returns { map, bump, size } where size is the world size of one tile in metres. */
export function chevronOak(seed = 7) {
  const W = 2048;
  const H = 2172;
  const LX = 512; // horizontal extent of one plank
  const PITCH = 181; // vertical thickness of one band
  const [c, ctx] = make(W, H);
  const [b, bctx] = make(W, H);
  const r = rng(seed);
  bctx.fillStyle = '#9a9a9a';
  bctx.fillRect(0, 0, W, H);

  const tones = [
    [32, 30, 54],
    [33, 28, 50],
    [31, 32, 58],
    [34, 26, 48],
    [32, 34, 52],
  ];
  const plank = (x0, y0, up, tone, seedLocal) => {
    const rr = rng(seedLocal);
    const x1 = x0 + LX;
    const pts = up
      ? [[x0, y0], [x1, y0 + LX], [x1, y0 + LX + PITCH], [x0, y0 + PITCH]]
      : [[x0, y0 + LX], [x1, y0], [x1, y0 + PITCH], [x0, y0 + LX + PITCH]];
    const path = new Path2D();
    pts.forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])));
    path.closePath();
    const [hh, ss, ll] = tone;
    const lj = (rr() - 0.5) * 9;
    ctx.save();
    ctx.clip(path);
    const g = ctx.createLinearGradient(x0, y0, x1, y0 + LX);
    g.addColorStop(0, hsl(hh, ss, ll + lj + 2));
    g.addColorStop(0.5, hsl(hh + 1, ss, ll + lj - 2));
    g.addColorStop(1, hsl(hh, ss + 2, ll + lj + 1));
    ctx.fillStyle = g;
    ctx.fillRect(x0 - 4, y0 - 4, LX + 8, LX + PITCH + 8);
    // grain, drawn along the plank direction
    const cx = x0 + LX / 2;
    const cy = y0 + (LX + PITCH) / 2;
    ctx.translate(cx, cy);
    ctx.rotate(up ? Math.PI / 4 : -Math.PI / 4);
    for (let i = 0; i < 26; i++) {
      const yy = (rr() - 0.5) * 140;
      ctx.strokeStyle = hsl(hh - 2, ss + 8, ll - 14 + rr() * 8, 0.05 + rr() * 0.12);
      ctx.lineWidth = 0.6 + rr() * 1.8;
      ctx.beginPath();
      const len = 420 + rr() * 300;
      const xs = -len / 2 + (rr() - 0.5) * 120;
      ctx.moveTo(xs, yy);
      ctx.bezierCurveTo(xs + len * 0.3, yy + (rr() - 0.5) * 9, xs + len * 0.7, yy + (rr() - 0.5) * 9, xs + len, yy + (rr() - 0.5) * 4);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(45,30,16,0.62)';
    ctx.lineWidth = 2.4;
    ctx.stroke(path);
    ctx.restore();
    // bump: dark joints
    bctx.save();
    bctx.clip(path);
    bctx.fillStyle = `rgb(${150 + rr() * 30},${150 + rr() * 30},${150 + rr() * 30})`;
    bctx.fillRect(x0 - 4, y0 - 4, LX + 8, LX + PITCH + 8);
    bctx.restore();
    bctx.strokeStyle = '#2a2a2a';
    bctx.lineWidth = 3;
    bctx.stroke(path);
  };

  for (let band = -4; band < 12 + 4; band++) {
    const y0 = band * PITCH;
    const wrapped = ((band % 12) + 12) % 12;
    for (let col = 0; col < 4; col++) {
      const tone = tones[Math.floor(rng(wrapped * 31 + col * 7 + seed)() * tones.length)];
      plank(col * LX, y0, col % 2 === 0, tone, wrapped * 97 + col * 13 + seed);
    }
  }
  speckle(ctx, W, H, r, 9000, 0.08);
  return { map: toTex(c), bump: toTex(b, { srgb: false }), size: [W / 1280, H / 1280] };
}

/* ------------------------------------------------------------------ travertine panels
   Tile covers 2.4 m x 2.4 m: panels 1.2 m x 0.6 m in running bond. */
export function travertine({ base = [38, 24, 78], seed = 11, panels = true } = {}) {
  const S = 2048;
  const [c, ctx] = make(S, S);
  const [b, bctx] = make(S, S);
  const r = rng(seed);
  const [h, s, l] = base;
  ctx.fillStyle = hsl(h, s, l);
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#8c8c8c';
  bctx.fillRect(0, 0, S, S);
  const px = S / 2.4;
  const pw = 1.2 * px;
  const ph = 0.6 * px;
  const rows = 4;
  for (let row = 0; row < rows; row++) {
    const off = row % 2 ? pw / 2 : 0;
    for (let k = -1; k < 3; k++) {
      const x = k * pw + off;
      const y = row * ph;
      const jl = (r() - 0.5) * 7;
      ctx.fillStyle = hsl(h + (r() - 0.5) * 3, s + (r() - 0.5) * 4, l + jl);
      ctx.fillRect(x, y, pw, ph);
      // strata streaks
      for (let i = 0; i < 38; i++) {
        const yy = y + r() * ph;
        const xx = x + r() * pw * 0.8;
        const len = 80 + r() * 520;
        ctx.strokeStyle = hsl(h - 3, s + 10, l - 10 - r() * 10, 0.05 + r() * 0.16);
        ctx.lineWidth = 0.6 + r() * 3.4;
        ctx.beginPath();
        ctx.moveTo(xx, yy);
        ctx.lineTo(xx + len, yy + (r() - 0.5) * 4);
        ctx.stroke();
      }
      // pores
      for (let i = 0; i < 90; i++) {
        const xx = x + r() * pw;
        const yy = y + r() * ph;
        ctx.fillStyle = hsl(h - 4, s + 6, l - 18, 0.08 + r() * 0.18);
        ctx.beginPath();
        ctx.ellipse(xx, yy, 1 + r() * 7, 0.6 + r() * 1.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (panels) {
    ctx.strokeStyle = 'rgba(70,56,38,0.55)';
    ctx.lineWidth = 2.4;
    bctx.strokeStyle = '#222';
    bctx.lineWidth = 5;
    for (let row = 0; row <= rows; row++) {
      ctx.beginPath(); ctx.moveTo(0, row * ph); ctx.lineTo(S, row * ph); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(0, row * ph); bctx.lineTo(S, row * ph); bctx.stroke();
    }
    for (let row = 0; row < rows; row++) {
      const off = row % 2 ? pw / 2 : 0;
      for (let k = -1; k < 3; k++) {
        const x = k * pw + off;
        ctx.beginPath(); ctx.moveTo(x, row * ph); ctx.lineTo(x, (row + 1) * ph); ctx.stroke();
        bctx.beginPath(); bctx.moveTo(x, row * ph); bctx.lineTo(x, (row + 1) * ph); bctx.stroke();
      }
    }
  }
  speckle(ctx, S, S, r, 20000, 0.07);
  return { map: toTex(c), bump: toTex(b, { srgb: false }), size: 2.4 };
}

/* ------------------------------------------------------------------ white marble with grey and warm veins */
export function marble(seed = 21) {
  const S = 2048;
  const [c, ctx] = make(S, S);
  const r = rng(seed);
  ctx.fillStyle = '#f1eee8';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 40; i++) {
    const g = ctx.createRadialGradient(r() * S, r() * S, 10, r() * S, r() * S, 220 + r() * 520);
    g.addColorStop(0, `rgba(150,150,152,${0.03 + r() * 0.05})`);
    g.addColorStop(1, 'rgba(150,150,152,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  const vein = (color, width, alpha, blur) => {
    ctx.save();
    ctx.filter = `blur(${blur}px)`;
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    let x = r() * S;
    let y = -40;
    let ang = Math.PI / 2 + (r() - 0.5) * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 0; i < 46; i++) {
      ang += (r() - 0.5) * 0.7;
      x += Math.cos(ang) * (46 + r() * 38);
      y += Math.sin(ang) * (46 + r() * 38);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };
  for (let i = 0; i < 9; i++) vein('#6e7279', 2 + r() * 5, 0.38 + r() * 0.3, 1.6);
  for (let i = 0; i < 16; i++) vein('#8a8f96', 0.8 + r() * 1.6, 0.35 + r() * 0.25, 0.8);
  for (let i = 0; i < 4; i++) vein('#b69a68', 1 + r() * 2.4, 0.45, 1.2);
  return { map: toTex(c), size: 2.0 };
}

/* ------------------------------------------------------------------ sandstone ashlar, 4 m x 4 m tile */
export function ashlar(seed = 31) {
  const S = 2048;
  const [c, ctx] = make(S, S);
  const [b, bctx] = make(S, S);
  const r = rng(seed);
  const px = S / 4;
  ctx.fillStyle = '#bdb5a5';
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#222';
  bctx.fillRect(0, 0, S, S);
  const rows = 28;
  const rh = S / rows;
  for (let row = 0; row < rows; row++) {
    const widths = [];
    let sum = 0;
    while (sum < S) {
      const w = (0.3 + r() * 0.5) * px;
      widths.push(w);
      sum += w;
    }
    const scale = S / sum;
    let x = 0;
    for (const w0 of widths) {
      const w = w0 * scale;
      const hue = 36 + (r() - 0.5) * 8;
      const sat = 15 + (r() - 0.5) * 9;
      const lig = 69 + (r() - 0.5) * 10;
      const y = row * rh;
      const g = ctx.createLinearGradient(x, y, x + w, y + rh);
      g.addColorStop(0, hsl(hue, sat, lig + 3));
      g.addColorStop(1, hsl(hue + 2, sat, lig - 3));
      ctx.fillStyle = g;
      ctx.fillRect(x + 3, y + 3, w - 6, rh - 6);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = hsl(hue, sat + 4, lig + (r() - 0.5) * 30, 0.06 + r() * 0.12);
        ctx.fillRect(x + 3 + r() * (w - 6), y + 3 + r() * (rh - 6), 1 + r() * 4, 1 + r() * 3);
      }
      bctx.fillStyle = `rgb(${150 + r() * 70},${150 + r() * 70},${150 + r() * 70})`;
      bctx.fillRect(x + 3, y + 3, w - 6, rh - 6);
      x += w;
    }
  }
  return { map: toTex(c), bump: toTex(b, { srgb: false }), size: 4.0 };
}

/* ------------------------------------------------------------------ garden */
export function lawn(seed = 41) {
  const S = 1024;
  const [c, ctx] = make(S, S);
  const r = rng(seed);
  ctx.fillStyle = '#6f8c4e';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 60; i++) {
    const g = ctx.createRadialGradient(r() * S, r() * S, 4, r() * S, r() * S, 80 + r() * 180);
    const dark = r() > 0.5;
    g.addColorStop(0, dark ? 'rgba(52,76,36,0.22)' : 'rgba(150,176,98,0.2)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  for (let i = 0; i < 26000; i++) {
    ctx.fillStyle = `hsla(${88 + r() * 24}, ${34 + r() * 20}%, ${28 + r() * 26}%, ${0.12 + r() * 0.22})`;
    ctx.fillRect(r() * S, r() * S, 1, 2 + r() * 4);
  }
  return toTex(c, { repeat: [60, 60] });
}

export function foliage(seed = 43) {
  const S = 512;
  const [c, ctx] = make(S, S);
  const r = rng(seed);
  ctx.fillStyle = '#4b6b38';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = `hsla(${86 + r() * 36}, ${30 + r() * 24}%, ${18 + r() * 30}%, ${0.18 + r() * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(r() * S, r() * S, 2 + r() * 7, 1 + r() * 4, r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTex(c, { repeat: [3, 3] });
}

/* ------------------------------------------------------------------ rug (UV 0..1 across the whole rug) */
export function rug(aspect, seed = 51) {
  const W = 1536;
  const H = Math.round(W / aspect);
  const [c, ctx] = make(W, H);
  const [b, bctx] = make(W, H);
  const r = rng(seed);
  ctx.fillStyle = '#d9d0bd';
  ctx.fillRect(0, 0, W, H);
  // soft tonal clouds
  for (let i = 0; i < 70; i++) {
    const g = ctx.createRadialGradient(r() * W, r() * H, 4, r() * W, r() * H, 80 + r() * 200);
    g.addColorStop(0, `rgba(${r() > 0.5 ? '120,104,80' : '255,250,240'},${0.05 + r() * 0.08})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  const m = W * 0.045;
  ctx.strokeStyle = '#2b3d4c';
  ctx.lineWidth = W * 0.012;
  ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
  ctx.strokeStyle = '#9a7b52';
  ctx.lineWidth = W * 0.004;
  ctx.strokeRect(m * 1.7, m * 1.7, W - 3.4 * m, H - 3.4 * m);
  for (let i = 0; i < 90000; i++) {
    const v = r() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${r() * 0.07})`;
    ctx.fillRect(r() * W, r() * H, 1.4, 1.4 + r() * 2.6);
  }
  bctx.fillStyle = '#888';
  bctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 160000; i++) {
    const v = 90 + r() * 120;
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.fillRect(r() * W, r() * H, 1.5, 1.5 + r() * 3);
  }
  return { map: toTex(c, { wrap: false }), bump: toTex(b, { srgb: false, wrap: false }) };
}

/* ------------------------------------------------------------------ oak veneer (joinery) */
export function oakVeneer(seed = 61) {
  const S = 1024;
  const [c, ctx] = make(S, S);
  const r = rng(seed);
  ctx.fillStyle = hsl(33, 36, 56);
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 320; i++) {
    ctx.strokeStyle = hsl(30, 40, 30 + r() * 20, 0.04 + r() * 0.14);
    ctx.lineWidth = 0.6 + r() * 2.2;
    const x = r() * S;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (r() - 0.5) * 30, S * 0.33, x + (r() - 0.5) * 30, S * 0.66, x + (r() - 0.5) * 10, S);
    ctx.stroke();
  }
  return toTex(c, { repeat: [1, 1] });
}

/* ------------------------------------------------------------------ fabric micro-bump */
export function weave(seed = 71) {
  const S = 256;
  const [c, ctx] = make(S, S);
  const r = rng(seed);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const v = 90 + r() * 110;
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2);
  }
  return toTex(c, { srgb: false, repeat: [6, 6] });
}

/* ------------------------------------------------------------------ abstract artwork, original colour fields */
export function artwork(w, h, seed = 81, palette = 0) {
  const W = 1024;
  const H = Math.round((W * h) / w);
  const [c, ctx] = make(W, H);
  const r = rng(seed);
  const pals = [
    ['#e6dfd0', '#243645', '#b58f5a', '#6d7d84', '#cbbba0'],
    ['#ece6d9', '#9a7b52', '#2b3d4c', '#bfae90', '#7b8a8c'],
  ][palette];
  ctx.fillStyle = pals[0];
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = pals[1 + Math.floor(r() * 4)];
    ctx.globalAlpha = 0.55 + r() * 0.4;
    ctx.beginPath();
    if (r() > 0.45) {
      ctx.arc(r() * W, r() * H, 60 + r() * W * 0.28, 0, Math.PI * 2);
    } else {
      const x = r() * W * 0.7;
      const y = r() * H * 0.7;
      ctx.roundRect(x, y, 80 + r() * W * 0.4, 60 + r() * H * 0.4, 12);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(32,45,56,.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W * 0.1, H * (0.3 + r() * 0.4));
  ctx.bezierCurveTo(W * 0.35, H * r(), W * 0.65, H * r(), W * 0.9, H * (0.3 + r() * 0.4));
  ctx.stroke();
  for (let i = 0; i < 40000; i++) {
    const v = r() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${r() * 0.06})`;
    ctx.fillRect(r() * W, r() * H, 2, 2);
  }
  return toTex(c, { wrap: false });
}

/* ------------------------------------------------------------------ sky, equirectangular */
export function sky() {
  const W = 2048;
  const H = 1024;
  const [c, ctx] = make(W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#4d7fc0');
  g.addColorStop(0.28, '#7fa8d6');
  g.addColorStop(0.46, '#d7e5f1');
  g.addColorStop(0.5, '#f1f0e8');
  g.addColorStop(0.52, '#a9b08f');
  g.addColorStop(1, '#6d7a58');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const r = rng(99);
  // soft cumulus
  for (let i = 0; i < 38; i++) {
    const cx = r() * W;
    const cy = H * (0.2 + r() * 0.24);
    const rad = 40 + r() * 120;
    const rg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    rg.addColorStop(0, 'rgba(255,255,255,0.55)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(2.4, 0.7);
    ctx.translate(-cx, -cy);
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    ctx.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
}

/* ------------------------------------------------------------------ roof slate, 4 m x 4 m tile */
export function slate(seed = 91) {
  const S = 1024;
  const [c, ctx] = make(S, S);
  const r = rng(seed);
  ctx.fillStyle = '#2f3b46';
  ctx.fillRect(0, 0, S, S);
  const rows = 22;
  const rh = S / rows;
  for (let row = 0; row < rows; row++) {
    const cols = 11;
    const cw = S / cols;
    const off = row % 2 ? cw / 2 : 0;
    for (let k = -1; k <= cols; k++) {
      const l = 24 + r() * 8;
      ctx.fillStyle = `hsl(207, 14%, ${l}%)`;
      ctx.fillRect(k * cw + off + 1.5, row * rh + 1, cw - 3, rh - 2);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, row * rh + rh - 3, S, 3);
  }
  speckle(ctx, S, S, r, 6000, 0.1, true);
  return toTex(c, { repeat: [3, 3] });
}

/* ------------------------------------------------------------------ flame sprite (additive, soft) */
export function flame() {
  const W = 128;
  const H = 256;
  const [c, ctx] = make(W, H);
  ctx.filter = 'blur(5px)';
  const g = ctx.createLinearGradient(0, H, 0, 0);
  g.addColorStop(0, 'rgba(255,196,110,0.95)');
  g.addColorStop(0.3, 'rgba(255,140,48,0.85)');
  g.addColorStop(0.7, 'rgba(255,92,24,0.4)');
  g.addColorStop(1, 'rgba(255,60,10,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(W * 0.5, 14);
  ctx.bezierCurveTo(W * 0.72, H * 0.36, W * 0.94, H * 0.62, W * 0.78, H * 0.88);
  ctx.quadraticCurveTo(W * 0.5, H * 0.99, W * 0.22, H * 0.88);
  ctx.bezierCurveTo(W * 0.06, H * 0.62, W * 0.28, H * 0.36, W * 0.5, 14);
  ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
