// Layouts for the platform templates. Each layout places the brand elements inside the item's safe zone and records
// what it placed, so build() can fail loudly if anything that must be seen falls outside the zone or under a keep-out.
import { PALETTES, markFit, wordmark, stacked, line, elevation, ELEVATION, svgDoc, BRAND, BRAND_LINE, DOMAIN, LOCATION } from './art.mjs';
import { f2 } from './type.mjs';

const BRAND_LINE_PARTS = ['Home Extensions & Renovations.', 'Carefully Managed.']; // BRAND_LINE split over two lines
const TAG_EM = 22.7; // width of BRAND_LINE in ems of italic Baskervville (measured)
const DRAWING_RATIO = ELEVATION.height / 1000; // ink height of the line drawing per unit of its width

const rectSvg = (x, y, w, h, fill) => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${fill}"/>`;

/** A layout's working surface: collects markup and the bounding boxes of everything that must stay visible. */
function surface(spec) {
  const parts = [];
  const essential = [];
  return {
    parts,
    essential,
    add: (svg) => parts.push(svg),
    need: (label, bbox) => essential.push({ label, bbox }),
  };
}

const sizeOf = (b) => ({ w: b.x1 - b.x0, h: b.y1 - b.y0 });
const lockupSize = (fonts, pal, F) => sizeOf(wordmark(fonts, pal, 0, 0, F).bbox);

/** Width and height of the one-line wordmark and the stacked lockup, per unit of F (the font size of the capitals). */
const ratios = (fonts, pal) => {
  const w = sizeOf(wordmark(fonts, pal, 0, 0, 100).bbox);
  const s = sizeOf(stacked(fonts, pal, 0, 0, 100).bbox);
  return { wmW: w.w / 100, wmH: w.h / 100, stW: s.w / 100, stH: s.h / 100 };
};

/** Draw the drawing standing on `groundY`, `width` px wide, right edge at `right`. Returns its box. */
function drawing(S, pal, { right, groundY, width, linePx }) {
  const k = width / 1000;
  const x = right - width;
  const y = groundY - 480 * k;
  S.add(elevation({ x, y, width, fg: pal.fg, accent: pal.accent, line: linePx, ground: false }));
  return { x0: x, x1: right, y0: groundY - (480 - ELEVATION.inkTop) * k, y1: groundY };
}

const groundLine = (S, pal, spec, groundY) => {
  const t = Math.max(2, Math.min(spec.w, spec.h * 2.2) * 0.0042);
  S.add(rectSvg(0, groundY - t / 2, spec.w, t, pal.accent));
  return t;
};

/**
 * Circle-crop avatar: the compact mark (ampersand between two bronze rules) on a solid ground. It is wide and short, so
 * it is sized by width: 68% of the file, which keeps its corners inside the circle-safe zone (84%) and puts the
 * ampersand about a quarter of the file high, large enough to read at 48 px.
 */
function layoutAvatar(S, spec, pal, fonts) {
  const m = markFit(fonts, pal, spec.w / 2, spec.h / 2, spec.w * 0.68, spec.h);
  S.add(m.svg);
  S.need('mark', m.bbox);
}

/** Right-hand edge of whatever keep-out hugs the left side across the band y0..y1 (0 if none). */
const leftInset = (spec, y0, y1) =>
  Math.max(0, ...(spec.keepout || []).filter((k) => k.x === 0 && k.y < y1 && k.y + k.h > y0).map((k) => k.x + k.w));

/**
 * Wide banner or cover: wordmark at the left of the safe zone, the drawing standing on a bronze ground line at the
 * right, and the brand line (and web address, if there is room) under the ground line. `plain` drops the drawing.
 * Anything that would land under a keep-out (a profile photo that overlaps the cover) is moved clear of it.
 */
function layoutBand(S, spec, pal, fonts) {
  const { w, h, safe } = spec;
  const sr = safe.x + safe.w;
  const sb = safe.y + safe.h;
  const groundY = safe.y + safe.h * (spec.plain ? 0.66 : 0.72);
  const above = groundY - safe.y;
  const t = groundLine(S, pal, spec, groundY);
  const clear = Math.max(12, w * 0.012);

  // Wordmark
  const r = ratios(fonts, pal);
  const F = Math.min((above * 0.78) / r.wmH, (safe.w * (spec.plain ? 0.62 : 0.5)) / r.wmW);
  const ls = lockupSize(fonts, pal, F);
  const ly = groundY - ls.h - above * 0.16;
  const lx = spec.plain
    ? safe.x + (safe.w - ls.w) / 2
    : Math.max(safe.x, leftInset(spec, ly, ly + ls.h) + clear);
  const wm = wordmark(fonts, pal, lx, ly, F);
  S.add(wm.svg);
  S.need('wordmark', wm.bbox);

  // Drawing (decorative, so it may leave the safe zone)
  if (!spec.plain) {
    const gap = Math.max(24, w * 0.02);
    let dw = above / DRAWING_RATIO;
    let right = sr;
    if (right - dw < wm.bbox.x1 + gap) right = Math.min(w * 0.985, wm.bbox.x1 + gap + dw);
    if (right - dw < wm.bbox.x1 + gap) dw = right - wm.bbox.x1 - gap;
    drawing(S, pal, { right, groundY, width: dw, linePx: Math.max(1.6, t * 0.75) });
  }

  // Brand line and address under the ground line
  const room = sb - groundY;
  const baseY = groundY + room * 0.66;
  const tx = spec.plain ? safe.x + safe.w / 2 : Math.max(safe.x, leftInset(spec, groundY, sb) + clear);
  const s = Math.min(room * 0.52, ((spec.plain ? safe.w * 0.66 : sr - tx)) / TAG_EM, (safe.w * 0.66) / TAG_EM);
  if (s >= 13) {
    const tag = line(fonts, BRAND_LINE, { x: tx, y: baseY, size: s, anchor: spec.plain ? 'middle' : 'start', fill: pal.soft });
    S.add(tag.svg);
    S.need('brand line', tag.bbox);
    if (!spec.plain) {
      const addr = spec.location ? `${LOCATION}  ·  ${DOMAIN}` : DOMAIN;
      const dom = line(fonts, addr, { x: sr, y: baseY, size: s * 0.62, anchor: 'end', fill: pal.soft, kind: 'sans', tracking: s * 0.62 * 0.1 });
      if (dom.bbox.x0 > tag.bbox.x1 + safe.w * 0.04) {
        S.add(dom.svg);
        S.need('web address', dom.bbox);
      }
    }
  }
}

/**
 * Landscape or 4:3 image: wordmark and a two-line brand line at the upper left, the drawing on a ground line at the
 * lower right, web address at the bottom left.
 */
function layoutSplit(S, spec, pal, fonts) {
  const { w, h, safe } = spec;
  const sr = safe.x + safe.w;
  const sb = safe.y + safe.h;
  const groundY = safe.y + safe.h * 0.8;
  const t = groundLine(S, pal, spec, groundY);

  const r = ratios(fonts, pal);
  const F = Math.min((safe.w * 0.5) / r.wmW, (safe.h * 0.2) / r.wmH);
  const wm = wordmark(fonts, pal, safe.x, safe.y, F);
  S.add(wm.svg);
  S.need('wordmark', wm.bbox);

  const ts = Math.min(safe.w * 0.045, (safe.w * 0.56) / 14.2); // 14.2 = em width of the longer brand-line half
  const lines = BRAND_LINE_PARTS.map((txt, i) =>
    line(fonts, txt, { x: safe.x, y: wm.bbox.y1 + F * 0.95 + ts * 1.3 * (i + 1), size: ts, fill: pal.fg }),
  );
  for (const l of lines) {
    S.add(l.svg);
    S.need('brand line', l.bbox);
  }

  // The drawing goes beside the text where there is room, otherwise under it.
  const textRight = Math.max(...lines.map((l) => l.bbox.x1), wm.bbox.x1);
  const textBottom = Math.max(...lines.map((l) => l.bbox.y1));
  const beside = sr - (textRight + safe.w * 0.04);
  const below = (groundY - textBottom - safe.h * 0.06) / DRAWING_RATIO;
  const dw = Math.min(Math.max(beside, below), safe.w * 0.62, (groundY - safe.y) / DRAWING_RATIO);
  drawing(S, pal, { right: sr, groundY, width: dw, linePx: Math.max(1.8, t * 0.8) });

  const ds = Math.min(safe.h * 0.045, ts * 0.6);
  const dom = line(fonts, spec.location ? `${LOCATION}  ·  ${DOMAIN}` : DOMAIN, {
    x: safe.x, y: groundY + (sb - groundY) * 0.62 + ds * 0.35, size: ds, fill: pal.soft, kind: 'sans', tracking: ds * 0.1,
  });
  S.add(dom.svg);
  S.need('web address', dom.bbox);
}

/** Portrait or story: stacked lockup on top, drawing on the ground line, brand line and address beneath. */
function layoutColumn(S, spec, pal, fonts) {
  const { w, h, safe } = spec;
  const cx = safe.x + safe.w / 2;
  const sb = safe.y + safe.h;
  const groundY = safe.y + safe.h * 0.66;
  const t = groundLine(S, pal, spec, groundY);

  const r = ratios(fonts, pal);
  const F = Math.min((safe.w * 0.56) / r.stW, (safe.h * 0.3) / r.stH);
  const top = safe.y + safe.h * 0.05;
  const st = stacked(fonts, pal, cx, top, F);
  S.add(st.svg);
  S.need('stacked lockup', st.bbox);

  const dw = Math.min(safe.w, (groundY - st.bbox.y1 - safe.h * 0.045) / DRAWING_RATIO);
  drawing(S, pal, { right: cx + dw / 2, groundY, width: dw, linePx: Math.max(2, t * 0.8) });

  const ts = safe.w * 0.062;
  const lines = BRAND_LINE_PARTS.map((txt, i) =>
    line(fonts, txt, { x: cx, y: groundY + safe.h * 0.07 + ts * 1.35 * i, size: ts, anchor: 'middle', fill: pal.fg }),
  );
  for (const l of lines) {
    S.add(l.svg);
    S.need('brand line', l.bbox);
  }
  const ds = ts * 0.4;
  const dom = line(fonts, DOMAIN, { x: cx, y: sb - ds * 0.4, size: ds, anchor: 'middle', fill: pal.soft, kind: 'sans', tracking: ds * 0.12 });
  S.add(dom.svg);
  S.need('web address', dom.bbox);
}

function layoutFor(spec) {
  if (spec.kind === 'avatar') return layoutAvatar;
  if (spec.kind === 'cover') return layoutBand;
  if (spec.kind === 'story') return layoutColumn;
  return spec.w / spec.h >= 1.3 ? layoutSplit : layoutColumn; // posts
}

/** The hidden guides layer: safe zone, keep-outs and circle crops. Visible only when the layer is switched on. */
export function guidesSvg(spec, { visible = false } = {}) {
  const u = Math.max(spec.w, spec.h) / 560;
  const sw = Math.max(1.5, u * 1.4);
  const out = [];
  if (spec.kind === 'avatar') {
    const r = (spec.w * spec.safe.circle) / 2;
    out.push(`<circle cx="${spec.w / 2}" cy="${spec.h / 2}" r="${spec.w / 2 - sw / 2}" stroke="#00a3c4" stroke-width="${f2(sw)}" fill="none"/>`);
    out.push(`<circle cx="${spec.w / 2}" cy="${spec.h / 2}" r="${f2(r)}" stroke="#e0007a" stroke-width="${f2(sw)}" stroke-dasharray="${f2(sw * 4)} ${f2(sw * 3)}" fill="none"/>`);
  } else {
    for (const k of spec.keepout || []) out.push(`<rect x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}" fill="#e0007a" fill-opacity=".2" stroke="none"/>`);
    const s = spec.safe;
    out.push(`<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" stroke="#e0007a" stroke-width="${f2(sw)}" stroke-dasharray="${f2(sw * 4)} ${f2(sw * 3)}" fill="none"/>`);
  }
  return `<g id="guides"${visible ? '' : ' display="none"'} fill="none">${out.join('')}</g>`;
}

/**
 * Build one platform template.
 * Returns { svg, bgFill, body, hidden } and throws if something essential is outside its safe zone.
 */
export function buildTemplate(fonts, spec, { guides = false } = {}) {
  const dark = spec.dark ?? !spec.light;
  const pal = PALETTES[dark ? 'pearl-on-ink' : 'ink-on-pearl'];
  const S = surface(spec);
  layoutFor(spec)(S, spec, pal, fonts);
  const failures = check(spec, S.essential);
  if (failures.length) throw new Error(`${spec.id}: ${failures.join('; ')}`);
  const title = `${BRAND} ${spec.platformName} ${spec.label}`;
  const desc = `${BRAND}, ${BRAND_LINE} Template, ${spec.w} by ${spec.h} pixels. Text is outlined.`;
  return svgDoc({ w: spec.w, h: spec.h, title, desc, bg: pal.bg, body: S.parts.join('\n'), hidden: guidesSvg(spec, { visible: guides }) });
}

/** Safe-zone assertions: every essential box inside the safe zone and clear of every keep-out. */
function check(spec, essential) {
  const bad = [];
  const eps = 0.75;
  for (const { label, bbox: b } of essential) {
    if (spec.kind === 'avatar') {
      const r = (spec.w * spec.safe.circle) / 2;
      const cx = spec.w / 2;
      const cy = spec.h / 2;
      for (const [x, y] of [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]]) {
        if (Math.hypot(x - cx, y - cy) > r + eps) bad.push(`${label} corner leaves the circle-safe zone`);
      }
      continue;
    }
    const s = spec.safe;
    if (b.x0 < s.x - eps || b.y0 < s.y - eps || b.x1 > s.x + s.w + eps || b.y1 > s.y + s.h + eps) {
      bad.push(`${label} outside the safe zone (${[b.x0, b.y0, b.x1, b.y1].map((n) => Math.round(n)).join(',')} vs ${s.x},${s.y},${s.x + s.w},${s.y + s.h})`);
    }
    for (const k of spec.keepout || []) {
      if (b.x0 < k.x + k.w && b.x1 > k.x && b.y0 < k.y + k.h && b.y1 > k.y) bad.push(`${label} overlaps keep-out "${k.label}"`);
    }
  }
  return bad;
}

