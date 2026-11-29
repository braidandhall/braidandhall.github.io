// Contact sheets: every asset on one page. The sheet is itself an SVG (labels outlined like everything else) that
// nests the asset SVGs, then it is rasterised to PNG.
import { C, svgDoc, BRAND } from './art.mjs';
import { outline, place, f2 } from './type.mjs';

const text = (font, str, x, y, size, fill, { anchor = 'start', tracking = 0 } = {}) => {
  const p = place(outline([{ font, text: str }], { size, tracking }), x, y, anchor);
  return `<path d="${p.d}" fill="${fill}"/>`;
};
const measure = (font, str, size, tracking = 0) => outline([{ font, text: str }], { size, tracking }).width;

/** Strip an asset document down to something that can be nested: no prolog, comment, title or description. */
const inner = (doc) =>
  doc
    .replace(/<\?xml[^>]*>\s*/, '')
    .replace(/<!--[\s\S]*?-->\s*/g, '')
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<desc>[\s\S]*?<\/desc>\s*/, '')
    .replace(/<svg [^>]*>/, '')
    .replace(/<\/svg>\s*$/, '');

const nest = (doc, x, y, w, h, vw, vh) => `<svg x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" viewBox="0 0 ${vw} ${vh}">${inner(doc)}</svg>`;

/**
 * Lay assets out in wrapping rows under section headings.
 *   items   [{ section, caption, sub, doc, w, h, kind, ground }]
 *   opts    { width, maxW, maxH, guides }
 */
export function contactSheet(fonts, items, { width = 2800, cellW = 560, cellH = 340, title, subtitle, guides = false }) {
  const M = 64; // page margin
  const G = 40; // gap between cells
  const parts = [];
  let y = M;

  parts.push(text(fonts.serif, title, M, y + 46, 56, C.ink));
  parts.push(text(fonts.sansBook, subtitle, M, y + 92, 20, C.inkSoft));
  parts.push(`<rect x="${M}" y="${y + 120}" width="${width - 2 * M}" height="2" fill="${C.bronze}"/>`);
  y += 168;

  let section = null;
  let x = M;
  let rowH = 0;
  const flush = () => {
    y += rowH;
    rowH = 0;
    x = M;
  };
  let uid = 0;

  for (const it of items) {
    if (it.section !== section) {
      if (section !== null) {
        flush();
        y += 36;
      }
      section = it.section;
      parts.push(text(fonts.serif, section, M, y + 34, 34, C.ink));
      y += 64;
      x = M;
    }
    const isAvatar = it.kind === 'avatar';
    // Avatars get two cells' worth of width: the square file and how a circular crop shows it.
    const maxW = isAvatar ? cellH * 0.62 : cellW;
    const maxH = cellH;
    const k = Math.min(maxW / it.w, maxH / it.h, isAvatar ? 1 : 2);
    let dw = it.w * k;
    let dh = it.h * k;
    const blockW = isAvatar ? dw * 2 + 24 : dw;
    if (x + blockW > width - M && x > M) flush();
    const top = y;
    // card behind transparent logos
    const bgc = it.ground;
    if (bgc) parts.push(`<rect x="${f2(x)}" y="${f2(top)}" width="${f2(dw)}" height="${f2(dh)}" fill="${bgc}"/>`);
    parts.push(nest(it.doc, x, top, dw, dh, it.w, it.h));
    parts.push(`<rect x="${f2(x - 0.5)}" y="${f2(top - 0.5)}" width="${f2(dw + 1)}" height="${f2(dh + 1)}" fill="none" stroke="${C.rule || '#cfc6b7'}" stroke-width="1"/>`);
    if (isAvatar) {
      const cx = x + dw + 24;
      const id = `crop${uid++}`;
      parts.push(`<clipPath id="${id}"><circle cx="${f2(cx + dw / 2)}" cy="${f2(top + dh / 2)}" r="${f2(dw / 2)}"/></clipPath>`);
      parts.push(`<g clip-path="url(#${id})">${nest(it.doc, cx, top, dw, dh, it.w, it.h)}</g>`);
      parts.push(`<circle cx="${f2(cx + dw / 2)}" cy="${f2(top + dh / 2)}" r="${f2(dw / 2)}" fill="none" stroke="#cfc6b7" stroke-width="1"/>`);
    }
    const capY = top + dh + 26;
    parts.push(text(fonts.sans, it.caption, x, capY, 17, C.ink));
    parts.push(text(fonts.sansBook, it.sub, x, capY + 22, 15, C.inkSoft));
    rowH = Math.max(rowH, dh + 70);
    x += blockW + G;
  }
  flush();
  y += M - 8;
  const height = Math.ceil(y);
  void guides;
  void BRAND;
  return { w: width, h: height, svg: svgDoc({ w: width, h: height, title: `${title}`, desc: `${subtitle}`, bg: C.pearl, body: parts.join('\n') }) };
}
