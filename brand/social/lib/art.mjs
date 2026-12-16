// Brand artwork: colour tokens, the logo lockups (compact mark, one-line wordmark, stacked) and the line drawing used on templates.
// Every function returns SVG markup (text already outlined) plus the bounding box it occupies, in px.
import { outline, place, trackingFor, f2 } from './type.mjs';

/** Colour tokens. Same values as the top of src/styles/global.css. */
export const C = {
  pearl: '#f5f1e9',
  limestone: '#e3dbcf',
  ink: '#202d38',
  bronze: '#997a52',
  inkSoft: '#46525d',
  bronzeText: '#6e5530',
};

/**
 * The four logo colourways. `bg` is painted behind the artwork (null = transparent), `fg` is the main colour,
 * `accent` the fine rule, `soft` a quieter text colour for secondary lines. The one-colour versions use one colour for
 * everything, so they can be printed, engraved or embossed in any single ink.
 */
export const PALETTES = {
  'ink-on-pearl': { bg: C.pearl, fg: C.ink, accent: C.bronze, soft: C.inkSoft },
  'pearl-on-ink': { bg: C.ink, fg: C.pearl, accent: C.bronze, soft: C.limestone },
  'one-colour-ink': { bg: null, fg: C.ink, accent: C.ink, soft: C.ink },
  'one-colour-pearl': { bg: null, fg: C.pearl, accent: C.pearl, soft: C.pearl },
};

export const BRAND = 'Braid & Hall';
export const BRAND_LINE = 'Home Extensions & Renovations. Carefully Managed.';
export const DESCRIPTOR = 'HOME RENOVATIONS & BESPOKE DETAILING'; // the site's brandLine (src/data/site.ts), set in capitals
export const DOMAIN = 'braidandhall.uk';
export const LOCATION = 'Glasgow, Scotland';

const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const rect = (x, y, w, h, fill) => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${fill}"/>`;
const runs = (font, text) => [{ font, text }];

// ---------------------------------------------------------------------------------------------------------------------
// The logo: "Stacked capitals", chosen by Lex on 2026-12-16 from seven concepts (brand/logo-concepts/).
//
//   B R A I D            Baskervville capitals, tracked 0.3em
//   ----- & -----        the italic ampersand between two bronze hairline rules that run out to the width of BRAID
//   H A L L
//   HOME RENOVATIONS & BESPOKE DETAILING     Inter capitals, fitted to the width of BRAID
//
// Every lockup is drawn from the same few numbers, all multiples of F, the font size of the capitals, so the family
// keeps one set of proportions at every size.
// ---------------------------------------------------------------------------------------------------------------------
const RULE = 0.045; // rule thickness as a share of cap height (the brand's hairline), floored at 0.028 F
const TRACK = 0.3; // tracking of the capitals, in em
const AMP = 1.05; // ampersand font size, in F
const STACK_GAP = 1.3; // BRAID baseline to HALL cap top, in F: the ampersand and its rules sit in this gap
const AMP_GAP = 0.4; // ampersand ink to the end of each rule, in F (stacked lockup)
const DESC_STACK = { size: 0.18, drop: 0.7 }; // descriptor under HALL: font size and HALL baseline to descriptor cap top, in F. Tracking is whatever sets it exactly as wide as BRAID (about 0.086em)
const LINE_GAP = 0.6; // one-line name: ink gap either side of the ampersand, in F
const DESC_LINE = { size: 0.26, drop: 0.62, track: 0.12, gap: 0.5 }; // one-line descriptor: size, drop below the baseline, tracking (em), gap to each rule

/** Measure the cap height of the name's capital "B" at font size F. */
export function capHeight(fonts, F) {
  return -outline(runs(fonts.serif, 'B'), { size: F }).top;
}

const capSans = (fonts, s) => -outline(runs(fonts.sans, 'H'), { size: s }).top;
const ruleThickness = (fonts, F) => Math.max(0.028 * F, RULE * capHeight(fonts, F));

/** Outlined text placed by its ink. Returns markup, the ink box and the raw outline. */
function setText(font, text, { x, y, size, fill, tracking = 0, anchor = 'start' }) {
  const o = outline(runs(font, text), { size, tracking });
  const p = place(o, x, y, anchor);
  return { svg: path(p.d, fill), bbox: p.bbox, o };
}

const union = (...bs) => ({ x0: Math.min(...bs.map((b) => b.x0)), x1: Math.max(...bs.map((b) => b.x1)), y0: Math.min(...bs.map((b) => b.y0)), y1: Math.max(...bs.map((b) => b.y1)) });

/** The italic ampersand at `size`, with its ink vertically centred on yc and horizontally placed by `x` / `anchor`. */
function ampersand(fonts, { x, yc, size, fill, anchor = 'middle' }) {
  const A = outline(runs(fonts.serifItalic, '&'), { size });
  return setText(fonts.serifItalic, '&', { x, y: yc - (A.top + A.bottom) / 2, size, fill, anchor });
}

/**
 * Compact mark: the ampersand between two short bronze hairline rules, centred on (cx, cy). It is the middle row of the
 * stacked lockup, shortened. `height` is the height of the ampersand, which is the tallest part of the block.
 * `rules: false` gives the small-size cut (the ampersand alone) for favicons and anything below about 64 px, where the
 * rules would turn to noise: see brand/logo/README.md, "The compact mark".
 */
export const MARK = { rule: 0.5, gap: 0.3, thickness: 0.045 }; // rule length, gap to the ampersand, rule thickness: all in ampersand heights
export function mark(fonts, pal, cx, cy, height, { rules = true } = {}) {
  const unit = outline(runs(fonts.serifItalic, '&'), { size: 1000 });
  const size = (height / (unit.bottom - unit.top)) * 1000;
  const a = ampersand(fonts, { x: cx, yc: cy, size, fill: pal.fg });
  if (!rules) return { svg: a.svg, bbox: a.bbox };
  const L = MARK.rule * height;
  const g = MARK.gap * height;
  const t = MARK.thickness * height;
  const svg = a.svg + rect(a.bbox.x0 - g - L, cy - t / 2, L, t, pal.accent) + rect(a.bbox.x1 + g, cy - t / 2, L, t, pal.accent);
  return { svg, bbox: { x0: a.bbox.x0 - g - L, x1: a.bbox.x1 + g + L, y0: a.bbox.y0, y1: a.bbox.y1 } };
}

/** Width : height of the mark's ink (with or without rules), for sizing it into a box. */
export function markAspect(fonts, { rules = true } = {}) {
  const b = mark(fonts, { fg: '#000', accent: '#000' }, 0, 0, 1000, { rules }).bbox;
  return (b.x1 - b.x0) / (b.y1 - b.y0);
}

/** Draw the mark as large as will fit a `w` x `h` box centred on (cx, cy). */
export function markFit(fonts, pal, cx, cy, w, h, opts) {
  return mark(fonts, pal, cx, cy, Math.min(h, w / markAspect(fonts, opts)), opts);
}

/**
 * Set to false to use the upright ampersand exactly as the website masthead does. (The logo's ampersand is italic;
 * the flag is kept so the lockups can be redrawn with the upright one.)
 */
export const ITALIC_AMPERSAND = true;
const ampFont = (fonts) => (ITALIC_AMPERSAND ? fonts.serifItalic : fonts.serif);

/**
 * One-line wordmark: BRAID & HALL on a line, then, unless `descriptor` is false, the descriptor between two bronze
 * hairline rules that run out to the width of the name. (x, y) is the top-left of the ink. F is the font size of the capitals.
 * With `descriptor: false` it is the name alone.
 */
export function wordmark(fonts, pal, x, y, F, { descriptor = true } = {}) {
  const cap = capHeight(fonts, F);
  const tr = TRACK * F;
  const aSize = AMP * F;
  // The ampersand is a little taller than the capitals and centred on them; the box starts at whichever is higher.
  const A = outline(runs(ampFont(fonts), '&'), { size: aSize });
  const over = Math.max(0, (A.bottom - A.top) / 2 - cap / 2);
  const base = y + over + cap;
  const yc = base - cap / 2;
  const b = setText(fonts.serif, 'BRAID', { x, y: base, size: F, fill: pal.fg, tracking: tr });
  const a = setText(ampFont(fonts), '&', { x: b.bbox.x1 + LINE_GAP * F, y: yc - (A.top + A.bottom) / 2, size: aSize, fill: pal.fg });
  const h = setText(fonts.serif, 'HALL', { x: a.bbox.x1 + LINE_GAP * F, y: base, size: F, fill: pal.fg, tracking: tr });
  let svg = b.svg + a.svg + h.svg;
  const x0 = b.bbox.x0;
  const x1 = h.bbox.x1;
  let bb = union(b.bbox, a.bbox, h.bbox);
  if (descriptor) {
    const s = DESC_LINE.size * F;
    const dBase = base + DESC_LINE.drop * F + capSans(fonts, s);
    const d = setText(fonts.sans, DESCRIPTOR, { x: (x0 + x1) / 2, y: dBase, size: s, fill: pal.fg, tracking: DESC_LINE.track * s, anchor: 'middle' });
    const t = ruleThickness(fonts, F);
    const ry = dBase - capSans(fonts, s) / 2 - t / 2;
    const g = DESC_LINE.gap * F;
    svg += d.svg + rect(x0, ry, d.bbox.x0 - g - x0, t, pal.accent) + rect(d.bbox.x1 + g, ry, x1 - d.bbox.x1 - g, t, pal.accent);
    bb = union(bb, d.bbox);
  }
  return { svg, bbox: { x0, x1, y0: bb.y0, y1: bb.y1 } };
}

/**
 * Stacked lockup: BRAID over HALL with the ampersand between two bronze rules, then the descriptor set to exactly the
 * width of BRAID. cx is the centre line, y the top of the B, F the font size of the capitals.
 */
export function stacked(fonts, pal, cx, y, F, { descriptor = true } = {}) {
  const cap = capHeight(fonts, F);
  const tr = TRACK * F;
  const base1 = y + cap;
  const top2 = base1 + STACK_GAP * F; // cap top of HALL
  const base2 = top2 + cap;
  const yc = (base1 + top2) / 2;
  const l1 = setText(fonts.serif, 'BRAID', { x: cx, y: base1, size: F, fill: pal.fg, tracking: tr, anchor: 'middle' });
  const l2 = setText(fonts.serif, 'HALL', { x: cx, y: base2, size: F, fill: pal.fg, tracking: tr, anchor: 'middle' });
  const a = ampersand(fonts, { x: cx, yc, size: AMP * F, fill: pal.fg });
  const W = l1.bbox.x1 - l1.bbox.x0;
  const t = ruleThickness(fonts, F);
  const g = AMP_GAP * F;
  const left = l1.bbox.x0;
  const right = l1.bbox.x1;
  let svg = l1.svg + rect(left, yc - t / 2, a.bbox.x0 - g - left, t, pal.accent) + a.svg + rect(a.bbox.x1 + g, yc - t / 2, right - a.bbox.x1 - g, t, pal.accent) + l2.svg;
  let bb = union(l1.bbox, l2.bbox, a.bbox);
  if (descriptor) {
    const s = DESC_STACK.size * F;
    const rs = runs(fonts.sans, DESCRIPTOR);
    const d = setText(fonts.sans, DESCRIPTOR, { x: cx, y: base2 + DESC_STACK.drop * F + capSans(fonts, s), size: s, fill: pal.fg, tracking: trackingFor(rs, s, W), anchor: 'middle' });
    svg += d.svg;
    bb = union(bb, d.bbox);
  }
  return { svg, bbox: { x0: left, x1: right, y0: bb.y0, y1: bb.y1 } };
}

/**
 * A short line of text in outlines. kind: 'tagline' (italic serif), 'caps' (tracked Inter capitals) or 'sans'.
 */
export function line(fonts, text, { x, y, size, anchor = 'start', fill, kind = 'tagline', tracking = 0 }) {
  const font = kind === 'tagline' ? fonts.serifItalic : kind === 'serif' ? fonts.serif : fonts.sans;
  const o = outline([{ font, text }], { size, tracking });
  const p = place(o, x, y, anchor);
  return { svg: path(p.d, fill), bbox: p.bbox };
}

/**
 * Original line drawing of a stone house joined to a glazed flat-roofed extension, drawn for this brand. It echoes the
 * hero illustration on the site but is a separate, simplified drawing. It is illustrative, not a real project.
 * Drawn in a 1000 x 500 unit box and scaled to `width` px; (x, y) is the top-left of that box.
 */
export function elevation({ x, y, width, fg, accent, line: linePx = 2, bleed = false, ground = true }) {
  const k = width / 1000;
  const w1 = linePx / k; // primary line, in drawing units
  const w2 = Math.max(linePx * 0.55, 0.9) / k; // secondary detail
  const S = `stroke="${fg}" fill="none" stroke-linejoin="miter"`;
  const soft = `stroke="${fg}" stroke-opacity=".5" fill="none"`;
  const g = [];
  // ground
  if (ground) g.push(`<path d="M${bleed ? -400 : 0} 480H${bleed ? 1400 : 1000}" stroke="${accent}" stroke-width="${f2(w1 * 1.1)}" fill="none"/>`);
  // main house: roof band, chimneys, walls, windows
  g.push(`<rect x="40" y="108" width="600" height="102" ${S} stroke-width="${f2(w1)}"/>`);
  g.push(`<path d="M40 133H640M40 158H640M40 183H640" ${soft} stroke-width="${f2(w2)}"/>`);
  for (const cx of [115, 545]) {
    g.push(`<path d="M${cx - 24} 108V46H${cx + 24}V108" ${S} stroke-width="${f2(w1)}"/>`);
    g.push(`<rect x="${cx - 31}" y="34" width="62" height="12" ${S} stroke-width="${f2(w1)}"/>`);
    g.push(`<path d="M${cx - 12} 34V16M${cx + 12} 34V16" ${S} stroke-width="${f2(w1 * 1.5)}"/>`);
  }
  g.push(`<path d="M56 210V480M624 210V480" ${S} stroke-width="${f2(w1)}"/>`);
  const sash = (cx, top, h) => {
    const wd = 64;
    const l = cx - wd / 2;
    return (
      `<rect x="${l}" y="${top}" width="${wd}" height="${h}" ${S} stroke-width="${f2(w1)}"/>` +
      `<path d="M${cx} ${top}V${top + h}M${l} ${top + h / 3}H${l + wd}M${l} ${top + (2 * h) / 3}H${l + wd}" ${soft} stroke-width="${f2(w2)}"/>` +
      `<path d="M${l - 7} ${top + h + 7}H${l + wd + 7}" ${S} stroke-width="${f2(w1)}"/>`
    );
  };
  for (const cx of [150, 340, 530]) g.push(sash(cx, 228, 84));
  g.push(sash(150, 372, 90));
  // glazed extension
  g.push(`<rect x="285" y="345" width="40" height="135" ${S} stroke-width="${f2(w1)}"/>`);
  g.push(`<path d="${Array.from({ length: 4 }, (_, i) => `M${293 + i * 8} 345V480`).join('')}" ${soft} stroke-width="${f2(w2)}"/>`);
  g.push(`<rect x="325" y="372" width="455" height="108" ${S} stroke-width="${f2(w1 * 1.4)}"/>`);
  g.push(`<path d="M439 372V480M553 372V480M667 372V480" ${S} stroke-width="${f2(w1 * 1.2)}"/>`);
  g.push(`<path d="M325 402H780" ${soft} stroke-width="${f2(w2)}"/>`);
  g.push(`<path d="M330 478L372 372M444 478L486 372M558 478L600 372" ${soft} stroke-width="${f2(w2)}"/>`);
  g.push(`<rect x="272" y="350" width="520" height="22" fill="${fg}"/>`);
  g.push(`<path d="M272 372H792" stroke="${accent}" stroke-width="${f2(w1 * 1.1)}"/>`);
  // rooflight
  g.push(`<path d="M440 350L466 328H600L626 350" ${S} stroke-width="${f2(w1)}"/>`);
  g.push(`<path d="M492 328L482 350M533 328V350M574 328L584 350" ${soft} stroke-width="${f2(w2)}"/>`);
  // tree
  g.push(`<path d="M905 480V318M905 408L930 372M905 432L882 398" ${S} stroke-width="${f2(w1 * 1.3)}"/>`);
  g.push(`<circle cx="905" cy="270" r="66" ${S} stroke-width="${f2(w1)}"/>`);
  g.push(`<circle cx="880" cy="262" r="34" ${soft} stroke-width="${f2(w2)}"/>`);
  g.push(`<circle cx="930" cy="290" r="28" ${soft} stroke-width="${f2(w2)}"/>`);
  return `<g transform="translate(${f2(x)} ${f2(y)}) scale(${k.toFixed(5)})">${g.join('')}</g>`;
}

/** Aspect of the drawing box (width / height of the part that carries ink: y from 16 to 480, x from 0 to 1000). */
export const ELEVATION = { width: 1000, inkTop: 14, inkBottom: 482, height: 468 };

/** Wrap content as a standalone SVG document. */
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function svgDoc({ w, h, title, desc, bg, body, hidden = '' }) {
  title = esc(title);
  desc = esc(desc);
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<!-- Braid & Hall brand asset. Logo: Stacked capitals, chosen by the owner on 2026-12-16. Generated by brand/social/generate.mjs: do not edit by hand. Text is outlined. -->\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">\n` +
    `<title>${title}</title>\n<desc>${desc}</desc>\n` +
    (bg ? `${rect(0, 0, w, h, bg)}\n` : '') +
    `${body}\n${hidden}</svg>\n`
  );
}
