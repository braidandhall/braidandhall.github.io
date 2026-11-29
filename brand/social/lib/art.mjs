// Brand artwork: colour tokens, the monogram, wordmark and stacked lockup, and the line drawing used on templates.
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
export const DESCRIPTOR = 'HOME EXTENSIONS & RENOVATIONS'; // site masthead descriptor, set in capitals
export const DOMAIN = 'braidandhall.uk';
export const LOCATION = 'Glasgow, Scotland';

const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const rect = (x, y, w, h, fill) => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${fill}"/>`;

// Proportions shared by every lockup, so the rule always looks like the same rule.
const RULE = 0.045; // rule thickness as a share of the cap height it belongs to

/** Measure the cap height of the wordmark's "B" at font size F. */
export function capHeight(fonts, F) {
  return -outline([{ font: fonts.serif, text: 'B' }], { size: F }).top;
}

/**
 * Monogram: a Baskervville "B" over a fine bronze rule (the datum line), centred on (cx, cy).
 * `height` is the height of the whole block, B plus rule.
 */
export function mark(fonts, pal, cx, cy, height) {
  // Size the B so that B + gap + rule comes to `height`.
  const unit = outline([{ font: fonts.serif, text: 'B' }], { size: 1000 });
  const bh1 = -unit.top / 1000; // cap height per px of font size
  const k = 1 + 0.3 + RULE; // block height in cap heights
  const size = height / (bh1 * k);
  const B = outline([{ font: fonts.serif, text: 'B' }], { size });
  const bh = -B.top;
  const gap = 0.3 * bh;
  const ruleH = RULE * bh;
  const ruleW = B.width * 1.16;
  const top = cy - height / 2;
  const base = top + bh;
  const g = place(B, cx, base, 'middle');
  const svg = path(g.d, pal.fg) + rect(cx - ruleW / 2, base + gap, ruleW, ruleH, pal.accent);
  return { svg, bbox: { x0: Math.min(g.bbox.x0, cx - ruleW / 2), x1: Math.max(g.bbox.x1, cx + ruleW / 2), y0: top, y1: top + height } };
}

/** Set to false to use the upright ampersand exactly as the website masthead does. */
export const ITALIC_AMPERSAND = true;

/** Name run: Baskervville, with an italic ampersand. */
const nameRuns = (fonts) => [
  { font: fonts.serif, text: 'Braid ' },
  { font: ITALIC_AMPERSAND ? fonts.serifItalic : fonts.serif, text: '&' },
  { font: fonts.serif, text: ' Hall' },
];

/**
 * Horizontal wordmark: "Braid & Hall", a fine rule, then the descriptor set to exactly the width of the name.
 * (x, y) is the top-left of the ink (top of the B). F is the name's font size.
 */
export function wordmark(fonts, pal, x, y, F, { descriptor = true } = {}) {
  const tracking = 0.01 * F; // same 0.01em as the site masthead
  const name = outline(nameRuns(fonts), { size: F, tracking });
  const cap = -outline([{ font: fonts.serif, text: 'B' }], { size: F }).top;
  const base = y + cap;
  const n = place(name, x, base, 'start');
  let svg = path(n.d, pal.fg);
  let y1 = base;
  if (descriptor) {
    const s = 0.235 * F;
    const runs = [{ font: fonts.sans, text: DESCRIPTOR }];
    const t = trackingFor(runs, s, name.width);
    const d = outline(runs, { size: s, tracking: t });
    const capS = -outline([{ font: fonts.sans, text: 'H' }], { size: s }).top;
    const ruleY = base + 0.2 * F;
    const ruleH = RULE * cap;
    const dBase = ruleY + ruleH + 0.2 * F + capS;
    svg += rect(n.bbox.x0, ruleY, name.width, ruleH, pal.accent);
    svg += path(place(d, n.bbox.x0, dBase, 'start').d, pal.fg);
    y1 = dBase;
  }
  return { svg, bbox: { x0: n.bbox.x0, x1: n.bbox.x1, y0: y, y1 } };
}

/**
 * Stacked lockup: the monogram, then the name and descriptor centred beneath it.
 * cx is the centre line, y the top of the B. F is the name's font size.
 */
export function stacked(fonts, pal, cx, y, F, { descriptor = true } = {}) {
  const cap = capHeight(fonts, F);
  const bh = 1.5 * F; // cap height of the large B
  const markH = bh * (1 + 0.3 + RULE);
  const m = mark(fonts, pal, cx, y + markH / 2, markH);
  const nameTop = y + markH + 0.62 * F;
  const w = wordmark(fonts, pal, cx, nameTop, F, { descriptor });
  const wWidth = w.bbox.x1 - w.bbox.x0;
  // wordmark() left-aligns at x, so shift it left by half its width to centre it on cx.
  const svg = m.svg + `<g transform="translate(${f2(-wWidth / 2)} 0)">${w.svg}</g>`;
  void cap;
  return {
    svg,
    bbox: { x0: Math.min(m.bbox.x0, cx - wWidth / 2), x1: Math.max(m.bbox.x1, cx + wWidth / 2), y0: y, y1: w.bbox.y1 },
  };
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
    `<!-- Braid & Hall brand asset. PROPOSAL, awaiting owner approval. Generated by brand/social/generate.mjs: do not edit by hand. -->\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">\n` +
    `<title>${title}</title>\n<desc>${desc}</desc>\n` +
    (bg ? `${rect(0, 0, w, h, bg)}\n` : '') +
    `${body}\n${hidden}</svg>\n`
  );
}
