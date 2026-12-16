#!/usr/bin/env node
// Seven exploratory logo concepts for Braid & Hall, drawn next to the current logo for comparison.
// PROPOSALS ONLY: nothing here is approved, and nothing is wired into the site, the social set or the business cards.
// Uses the approved colours and the site's own typefaces (text is outlined) via ../social/lib. Run from this folder:
//   node generate.mjs        writes out/concepts-sheet.png and one SVG per concept in out/
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFonts, outline, place, trackingFor, f2 } from '../social/lib/type.mjs';
import { C, PALETTES, DESCRIPTOR, capHeight, wordmark, stacked, mark } from '../social/lib/art.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(resolve(HERE, '../social/package.json'))('sharp');
const fonts = await loadFonts(resolve(HERE, '../../public/fonts'));
const OUT = join(HERE, 'out');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const INK = PALETTES['ink-on-pearl']; // dark artwork on a light ground
const PEARL = PALETTES['pearl-on-ink']; // light artwork on a dark ground
const RULE = 0.045; // the brand's rule thickness, as a share of cap height

// ---- tiny drawing kit ------------------------------------------------------------------------------------------------
const P = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const R = (x, y, w, h, fill) => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${fill}"/>`;
const S = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${f2(w)}" ${extra}/>`;
const G = (inner, dx, dy) => `<g transform="translate(${f2(dx)} ${f2(dy)})">${inner}</g>`;
const union = (...bs) => ({ x0: Math.min(...bs.map((b) => b.x0)), x1: Math.max(...bs.map((b) => b.x1)), y0: Math.min(...bs.map((b) => b.y0)), y1: Math.max(...bs.map((b) => b.y1)) });
const moved = (b, dx, dy) => ({ x0: b.x0 + dx, x1: b.x1 + dx, y0: b.y0 + dy, y1: b.y1 + dy });
const runs = (...r) => r.map(([font, text]) => ({ font, text }));
const nameRuns = () => runs([fonts.serif, 'Braid '], [fonts.serifItalic, '&'], [fonts.serif, ' Hall']);
/** Outlined text, placed by its ink. */
const T = (rs, { x = 0, y = 0, size, fill, tracking = 0, anchor = 'start' }) => {
  const o = outline(rs, { size, tracking });
  const p = place(o, x, y, anchor);
  return { svg: P(p.d, fill), bbox: p.bbox, o };
};
const capSans = (s) => -outline([{ font: fonts.sans, text: 'H' }], { size: s }).top;
/** The descriptor, set to exactly `width` wide, with its baseline at y. */
const descriptor = (p, size, width, x, y, anchor = 'start') => {
  const rs = runs([fonts.sans, DESCRIPTOR]);
  return T(rs, { x, y, size, fill: p.fg, tracking: trackingFor(rs, size, width), anchor });
};

// ---- the seven concepts (each draws at font size F and returns { svg, bbox }) --------------------------------------------

// 0. The current logo, for comparison.
const concept0 = (F, p) => stacked(fonts, p, 0, 0, F);

// 1. B & H monogram: the answer to "why only a B?". Serif B, italic ampersand, serif H, over the datum rule.
const concept1 = (F, p) => {
  const cap = capHeight(fonts, F);
  const b = T(runs([fonts.serif, 'B']), { x: 0, y: cap, size: F, fill: p.fg });
  const a = T(runs([fonts.serifItalic, '&']), { x: b.bbox.x1 + 0.17 * F, y: cap, size: 0.74 * F, fill: p.fg });
  const h = T(runs([fonts.serif, 'H']), { x: a.bbox.x1 + 0.17 * F, y: cap, size: F, fill: p.fg });
  const over = 0.1 * F;
  const rule = R(b.bbox.x0 - over, cap + 0.3 * cap, h.bbox.x1 - b.bbox.x0 + 2 * over, RULE * cap, p.accent);
  const width = h.bbox.x1 - b.bbox.x0 + 2 * over;
  const rs = runs([fonts.sans, 'BRAID & HALL']);
  const size = 0.2 * F;
  const nm = T(rs, { x: b.bbox.x0 - over, y: cap + 0.3 * cap + 0.55 * F + capSans(size), size, fill: p.fg, tracking: trackingFor(rs, size, width) });
  return { svg: b.svg + a.svg + h.svg + rule + nm.svg, bbox: union(b.bbox, h.bbox, nm.bbox, { x0: b.bbox.x0 - over, x1: h.bbox.x1 + over, y0: 0, y1: cap + 0.3 * cap + RULE * cap }) };
};

// 2. Braided rule: the name over a three-strand plait in bronze, the one literal pun in the name.
const concept2 = (F, p) => {
  const cap = capHeight(fonts, F);
  const name = T(nameRuns(), { x: 0, y: cap, size: F, fill: p.fg, tracking: 0.01 * F });
  const x0 = name.bbox.x0;
  const Wn = name.bbox.x1 - x0;
  const yc = cap + 0.62 * F;
  const L = 0.115 * F; // lane spacing: must exceed w + gap, or a halo would cut into the neighbouring lane
  const w = 0.052 * F; // strand weight
  const gap = 0.024 * F; // paper-coloured halo that lets one strand pass over another
  const n = 2 * Math.round(Wn / (0.5 * F) / 2);
  const step = Wn / n;
  const ly = (l) => yc + (l - 1) * L;
  let lane = [0, 1, 2];
  const d = [0, 1, 2].map((i) => `M${f2(x0)} ${f2(ly(lane[i]))}`);
  const overs = [];
  for (let s = 0; s < n; s++) {
    const xa = x0 + s * step;
    const xb = xa + step;
    const xm = (xa + xb) / 2;
    const outer = s % 2 === 0 ? 0 : 2;
    const iOut = lane.indexOf(outer);
    const iMid = lane.indexOf(1);
    const next = [...lane];
    next[iOut] = 1;
    next[iMid] = outer;
    for (let i = 0; i < 3; i++) {
      const ya = ly(lane[i]);
      const yb = ly(next[i]);
      d[i] += lane[i] === next[i] ? `L${f2(xb)} ${f2(yb)}` : `C${f2(xm)} ${f2(ya)} ${f2(xm)} ${f2(yb)} ${f2(xb)} ${f2(yb)}`;
    }
    // The halo covers exactly this step. The coloured redraw runs a hair further along the strand's flat ends, so the
    // halo's antialiased edge never shows as a seam.
    const e = 0.012 * F;
    overs.push({
      halo: `M${f2(xa)} ${f2(ly(outer))}C${f2(xm)} ${f2(ly(outer))} ${f2(xm)} ${f2(ly(1))} ${f2(xb)} ${f2(ly(1))}`,
      ink: `M${f2(xa - e)} ${f2(ly(outer))}H${f2(xa)}C${f2(xm)} ${f2(ly(outer))} ${f2(xm)} ${f2(ly(1))} ${f2(xb)} ${f2(ly(1))}H${f2(xb + e)}`,
    });
    lane = next;
  }
  let braid = d.map((s) => S(s, p.accent, w)).join('');
  for (const o of overs) braid += S(o.halo, p.bg, w + 2 * gap) + S(o.ink, p.accent, w);
  const size = 0.235 * F;
  const desc = descriptor(p, size, Wn, x0, yc + L + w / 2 + 0.3 * F + capSans(size));
  return { svg: name.svg + braid + desc.svg, bbox: union(name.bbox, desc.bbox) };
};

// 3. Stacked capitals: BRAID over HALL, the italic ampersand between two rules. All type, no mark.
const concept3 = (F, p) => {
  const cap = capHeight(fonts, F);
  const tr = 0.3 * F;
  const l1 = T(runs([fonts.serif, 'BRAID']), { x: 0, y: cap, size: F, fill: p.fg, tracking: tr, anchor: 'middle' });
  const top2 = cap + 1.3 * F;
  const l2 = T(runs([fonts.serif, 'HALL']), { x: 0, y: top2 + cap, size: F, fill: p.fg, tracking: tr, anchor: 'middle' });
  const W = l1.bbox.x1 - l1.bbox.x0;
  const yc = (cap + top2) / 2;
  const A = outline(runs([fonts.serifItalic, '&']), { size: 1.05 * F });
  const amp = T(runs([fonts.serifItalic, '&']), { x: 0, y: yc - (A.top + A.bottom) / 2, size: 1.05 * F, fill: p.fg, anchor: 'middle' });
  const t = Math.max(0.028 * F, RULE * cap);
  const gap = 0.4 * F;
  const rules = R(-W / 2, yc - t / 2, amp.bbox.x0 - gap + W / 2, t, p.accent) + R(amp.bbox.x1 + gap, yc - t / 2, W / 2 - amp.bbox.x1 - gap, t, p.accent);
  const size = 0.19 * F;
  const desc = descriptor(p, size, W, 0, top2 + cap + 0.7 * F + capSans(size), 'middle');
  return { svg: l1.svg + rules + amp.svg + l2.svg + desc.svg, bbox: union(l1.bbox, l2.bbox, desc.bbox) };
};

// 4. Dimension line: the name set into an architect's dimension line, with oblique ticks and extension lines.
const concept4 = (F, p) => {
  const cap = capHeight(fonts, F);
  const name = T(nameRuns(), { x: 0, y: cap, size: F, fill: p.fg, tracking: 0.01 * F });
  const Wn = name.bbox.x1 - name.bbox.x0;
  const ym = cap / 2;
  const gap = 0.55 * F;
  const len = 1.7 * F;
  const xl = -gap - len;
  const xr = Wn + gap + len;
  const half = 0.52 * F;
  const t = 0.15 * F;
  const sw = 0.026 * F;
  const art =
    S(`M${f2(xl)} ${f2(ym)}H${f2(-gap)}M${f2(Wn + gap)} ${f2(ym)}H${f2(xr)}`, p.accent, sw) +
    S(`M${f2(xl)} ${f2(ym - half)}V${f2(ym + half)}M${f2(xr)} ${f2(ym - half)}V${f2(ym + half)}`, p.accent, sw) +
    S(`M${f2(xl - t)} ${f2(ym + t)}L${f2(xl + t)} ${f2(ym - t)}M${f2(xr - t)} ${f2(ym + t)}L${f2(xr + t)} ${f2(ym - t)}`, p.accent, 0.055 * F);
  const size = 0.235 * F;
  const desc = descriptor(p, size, Wn, 0, cap + 0.75 * F + capSans(size));
  return { svg: name.svg + art + desc.svg, bbox: union(name.bbox, desc.bbox, { x0: xl - t, x1: xr + t, y0: ym - half, y1: ym + half }) };
};

// 5. Arch: a doorway arch holding the B, standing on the bronze ground line, over the name.
const concept5 = (F, p) => {
  const aw = 2.4 * F;
  const ah = 3.5 * F;
  const sw = 0.06 * F;
  const arch = (w, top) => `M${f2(-w / 2)} ${f2(ah)}V${f2(top + w / 2)}A${f2(w / 2)} ${f2(w / 2)} 0 0 1 ${f2(w / 2)} ${f2(top + w / 2)}V${f2(ah)}`;
  const outer = S(arch(aw, 0), p.fg, sw);
  const inner = S(arch(aw - 0.42 * F, 0.21 * F), p.accent, 0.022 * F);
  const Fb = 1.95 * F;
  const b = T(runs([fonts.serif, 'B']), { x: 0, y: ah - 0.42 * F, size: Fb, fill: p.fg, anchor: 'middle' });
  const ground = R(-aw / 2 - 1.0 * F, ah - 0.02 * F, aw + 2.0 * F, 0.055 * F, p.accent);
  const w = wordmark(fonts, p, 0, ah + 0.95 * F, F);
  const ww = w.bbox.x1 - w.bbox.x0;
  return {
    svg: outer + inner + b.svg + ground + G(w.svg, -ww / 2, 0),
    bbox: union({ x0: -aw / 2 - 1.0 * F, x1: aw / 2 + 1.0 * F, y0: -sw / 2, y1: ah + 0.04 * F }, moved(w.bbox, -ww / 2, 0)),
  };
};

// 6. Elevation: a one-weight line drawing of a house with a glazed flat-roofed extension, on the ground line.
const concept6 = (F, p) => {
  const u = 0.55 * F;
  const sw = 0.07;
  const house =
    S('M-0.15 1.2L1.3 0L2.75 1.2Z', p.fg, sw, 'stroke-linejoin="miter"') +
    S('M0 1.2V3.2M2.6 1.2V3.2', p.fg, sw) +
    S('M1.95 0.538V0.25H2.3V0.828', p.fg, sw) +
    S('M0.35 1.75h0.5v0.7h-0.5ZM1.75 1.75h0.5v0.7h-0.5ZM1.05 2.2h0.5V3.2h-0.5Z', p.fg, sw * 0.8) +
    R(2.5, 2.0, 3.8, 0.2, p.fg) +
    S('M2.6 2.2H6.1V3.2H2.6Z', p.fg, sw) +
    S('M3.767 2.2V3.2M4.933 2.2V3.2', p.fg, sw * 0.6) +
    S('M-0.9 3.2H7.1', p.accent, sw * 1.2);
  const wBox = 8.0 * u;
  const mk = G(`<g transform="scale(${(u).toFixed(4)})">${house}</g>`, -3.1 * u, 0);
  const w = wordmark(fonts, p, 0, 3.2 * u + 0.85 * F, F);
  const ww = w.bbox.x1 - w.bbox.x0;
  return {
    svg: mk + G(w.svg, -ww / 2, 0),
    bbox: union({ x0: -wBox / 2, x1: wBox / 2, y0: 0, y1: 3.2 * u + 0.04 * u }, moved(w.bbox, -ww / 2, 0)),
  };
};

// 7. Roundel: a seal. Name round the top, descriptor round the bottom, the monogram in the middle.
function arcText(str, { font, size, tracking, R: rad, centreDeg, dir, fill }) {
  const glyphs = [...str].map((ch) => outline([{ font, text: ch }], { size }));
  const total = glyphs.reduce((n, g) => n + g.advance + tracking, 0) - tracking;
  let s = -total / rad / 2;
  let out = '';
  glyphs.forEach((g, i) => {
    const mid = s + g.advance / 2 / rad;
    const a = (centreDeg * Math.PI) / 180 + dir * mid;
    s += (g.advance + tracking) / rad;
    if (!g.d) return;
    const rot = (a * 180) / Math.PI + (dir > 0 ? 90 : -90);
    out += `<g transform="translate(${f2(rad * Math.cos(a))} ${f2(rad * Math.sin(a))}) rotate(${f2(rot)}) translate(${f2(-g.advance / 2)} 0)">${P(g.d, fill)}</g>`;
  });
  return { svg: out, span: ((total / rad) * 180) / Math.PI };
}
const concept7 = (F, p) => {
  const r0 = 3.05 * F;
  const rIn = 2.05 * F;
  const band = (r0 - 0.04 * F + rIn) / 2;
  const sTop = 0.6 * F;
  const sBot = 0.3 * F;
  const hTop = capHeight(fonts, sTop);
  const hBot = capSans(sBot);
  const top = arcText('BRAID & HALL', { font: fonts.serif, size: sTop, tracking: 0.2 * sTop, R: band - hTop / 2, centreDeg: -90, dir: 1, fill: p.fg });
  const bot = arcText(DESCRIPTOR, { font: fonts.sans, size: sBot, tracking: 0.16 * sBot, R: band + hBot / 2, centreDeg: 90, dir: -1, fill: p.fg });
  const dot = (x) => `<path d="M${f2(x)} ${f2(-0.1 * F)}L${f2(x + 0.1 * F)} 0L${f2(x)} ${f2(0.1 * F)}L${f2(x - 0.1 * F)} 0Z" fill="${p.accent}"/>`;
  const m = mark(fonts, p, 0, 0, 1.75 * F);
  const svg =
    `<circle r="${f2(r0)}" fill="none" stroke="${p.fg}" stroke-width="${f2(0.04 * F)}"/>` +
    `<circle r="${f2(rIn)}" fill="none" stroke="${p.accent}" stroke-width="${f2(0.026 * F)}"/>` +
    top.svg + bot.svg + dot(-band) + dot(band) + m.svg;
  roundelSpans = { top: top.span, bot: bot.span };
  return { svg, bbox: { x0: -r0 - 0.02 * F, x1: r0 + 0.02 * F, y0: -r0 - 0.02 * F, y1: r0 + 0.02 * F } };
};
let roundelSpans = null;

// ---- the sheet -----------------------------------------------------------------------------------------------------------
const TILE = { w: 640, h: 480 };
const CONCEPTS = [
  { n: 0, name: 'Current logo', note: 'The approved stacked lockup, for comparison', draw: concept0, pal: INK, max: [380, 310] },
  { n: 1, name: 'B & H monogram', note: 'B, italic ampersand and H over the datum rule', draw: concept1, pal: PEARL, max: [340, 300] },
  { n: 2, name: 'Braided rule', note: 'Three bronze strands plaited under the name', draw: concept2, pal: INK, max: [440, 300] },
  { n: 3, name: 'Stacked capitals', note: 'BRAID over HALL, the ampersand between two rules', draw: concept3, pal: PEARL, max: [330, 330] },
  { n: 4, name: 'Dimension line', note: "The name set inside an architect's dimension line", draw: concept4, pal: PEARL, max: [520, 300] },
  { n: 5, name: 'Arch', note: 'A doorway arch holding the B, on the ground line', draw: concept5, pal: INK, max: [420, 380] },
  { n: 6, name: 'Elevation', note: 'A line-drawn house with a glazed extension', draw: concept6, pal: PEARL, max: [420, 360] },
  { n: 7, name: 'Roundel', note: 'A seal: name and descriptor round the monogram', draw: concept7, pal: INK, max: [380, 380] },
];

function fit(c) {
  const probe = c.draw(100, c.pal);
  const w = probe.bbox.x1 - probe.bbox.x0;
  const h = probe.bbox.y1 - probe.bbox.y0;
  const s = Math.min(c.max[0] / w, c.max[1] / h);
  const a = c.draw(100 * s, c.pal);
  const dx = TILE.w / 2 - (a.bbox.x0 + a.bbox.x1) / 2;
  const dy = TILE.h / 2 - (a.bbox.y0 + a.bbox.y1) / 2;
  const b = moved(a.bbox, dx, dy);
  if (b.x0 < 40 || b.x1 > TILE.w - 40 || b.y0 < 40 || b.y1 > TILE.h - 40) console.warn(`concept ${c.n}: artwork comes within 40 px of the tile edge`);
  return { svg: R(0, 0, TILE.w, TILE.h, c.pal.bg) + G(a.svg, dx, dy), bbox: b };
}

const MARGIN = 56;
const GAP = 40;
const LABEL = 96;
const HEAD = 128;
const cols = 4;
const SHEET = { w: MARGIN * 2 + cols * TILE.w + (cols - 1) * GAP, h: HEAD + MARGIN + 2 * (TILE.h + LABEL) + GAP };
let sheet = R(0, 0, SHEET.w, SHEET.h, C.limestone);
sheet += T(runs([fonts.serif, 'Braid & Hall: logo concepts']), { x: MARGIN, y: 70, size: 40, fill: C.ink }).svg;
sheet += T(runs([fonts.sansBook, 'Seven proposals beside the current logo. Drawn from the approved colours and typefaces. None is approved or in use.']), { x: MARGIN, y: 104, size: 17, fill: C.inkSoft }).svg;

for (const c of CONCEPTS) {
  const t = fit(c);
  const col = c.n % cols;
  const row = Math.floor(c.n / cols);
  const x = MARGIN + col * (TILE.w + GAP);
  const y = HEAD + row * (TILE.h + LABEL + GAP - 0);
  sheet += G(t.svg, x, y);
  sheet += T(runs([fonts.sans, String(c.n)]), { x, y: y + TILE.h + 38, size: 19, fill: C.bronzeText }).svg;
  sheet += T(runs([fonts.serif, c.name]), { x: x + 34, y: y + TILE.h + 38, size: 26, fill: C.ink }).svg;
  sheet += T(runs([fonts.sansBook, c.note]), { x, y: y + TILE.h + 66, size: 15.5, fill: C.inkSoft }).svg;
  writeFileSync(
    join(OUT, `concept-${c.n}-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.svg`),
    `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Braid & Hall logo concept ${c.n}: ${c.name}. PROPOSAL, not approved. Generated by brand/logo-concepts/generate.mjs. Text is outlined. -->\n` +
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TILE.w} ${TILE.h}" width="${TILE.w}" height="${TILE.h}" role="img" aria-label="Braid &amp; Hall logo concept ${c.n}, ${c.name}">\n${t.svg}\n</svg>\n`,
  );
}

const sheetSvg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SHEET.w} ${SHEET.h}" width="${SHEET.w}" height="${SHEET.h}">\n${sheet}\n</svg>\n`;
writeFileSync(join(OUT, 'concepts-sheet.svg'), sheetSvg);
await sharp(Buffer.from(sheetSvg), { density: 72 }).png({ compressionLevel: 9 }).toFile(join(OUT, 'concepts-sheet.png'));
console.log(`sheet ${SHEET.w} x ${SHEET.h}; roundel arc spans: name ${roundelSpans.top.toFixed(0)} deg, descriptor ${roundelSpans.bot.toFixed(0)} deg`);
