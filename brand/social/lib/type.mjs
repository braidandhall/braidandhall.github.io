// Text to outlines. Reads the site's self-hosted fonts (public/fonts/, SIL OFL 1.1) and turns strings into plain SVG
// path data, so the finished SVGs need no web fonts and render identically everywhere.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const fontkit = require('fontkit');
const wawoff2 = require('wawoff2');

/** Load the three typefaces. Inter is a variable font, so it is instanced at the weights the brand uses. */
export async function loadFonts(dir) {
  // fontkit cannot instance a variable font straight from WOFF2, so the WOFF2 is unpacked to TrueType first.
  const open = async (file) => fontkit.create(Buffer.from(await wawoff2.decompress(readFileSync(join(dir, file)))));
  const serif = await open('baskervville-latin-400-normal.woff2');
  const serifItalic = await open('baskervville-latin-400-italic.woff2');
  const inter = await open('inter-latin-wght-normal.woff2');
  return {
    serif, // Baskervville 400: wordmark and headings
    serifItalic, // Baskervville 400 italic: ampersand and brand line
    sans: inter.getVariation({ wght: 500 }), // Inter 500: descriptor, web address, captions
    sansBook: inter.getVariation({ wght: 400 }),
  };
}

const f2 = (n) => {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? '0' : String(v);
};

/**
 * Lay out one or more runs on a single line and return outlined geometry relative to the pen start (x = 0) and the
 * baseline (y = 0, y grows downwards).
 *   runs     [{ font, text }]
 *   size     font size in px
 *   tracking extra space after every glyph except the last, in px (negative tightens)
 */
export function outline(runs, { size, tracking = 0 }) {
  const parts = [];
  let pen = 0;
  let x0 = Infinity;
  let x1 = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  let count = 0;
  const total = runs.reduce((n, r) => n + [...r.text].length, 0);
  for (const { font, text } of runs) {
    const s = size / font.unitsPerEm;
    // Ligatures are switched off so tracked text keeps one glyph per character; kerning stays on.
    const run = font.layout(text, { liga: false, clig: false, dlig: false });
    run.glyphs.forEach((glyph, i) => {
      const pos = run.positions[i];
      const gx = pen + pos.xOffset * s;
      const gy = -pos.yOffset * s;
      const cmds = glyph.path.commands;
      if (cmds.length) {
        const P = (ax, ay) => `${f2(gx + ax * s)} ${f2(gy - ay * s)}`;
        for (const { command, args } of cmds) {
          if (command === 'moveTo') parts.push(`M${P(args[0], args[1])}`);
          else if (command === 'lineTo') parts.push(`L${P(args[0], args[1])}`);
          else if (command === 'quadraticCurveTo') parts.push(`Q${P(args[0], args[1])} ${P(args[2], args[3])}`);
          else if (command === 'bezierCurveTo') parts.push(`C${P(args[0], args[1])} ${P(args[2], args[3])} ${P(args[4], args[5])}`);
          else if (command === 'closePath') parts.push('Z');
        }
        const bb = glyph.path.bbox;
        x0 = Math.min(x0, gx + bb.minX * s);
        x1 = Math.max(x1, gx + bb.maxX * s);
        top = Math.min(top, gy - bb.maxY * s);
        bottom = Math.max(bottom, gy - bb.minY * s);
      }
      count += 1;
      pen += pos.xAdvance * s + (count < total ? tracking : 0);
    });
  }
  return { d: parts.join(''), x0, x1, top, bottom, width: x1 - x0, advance: pen };
}

/** Choose the tracking that makes a run exactly `target` px wide (ink to ink). */
export function trackingFor(runs, size, target) {
  const base = outline(runs, { size, tracking: 0 });
  const gaps = runs.reduce((n, r) => n + [...r.text].length, 0) - 1;
  return (target - base.width) / gaps;
}

/** Move outlined geometry to (x, y). anchor: 'start' aligns the first ink, 'middle' centres the ink, 'end' the last. */
export function place(o, x, y, anchor = 'start') {
  const dx = anchor === 'start' ? x - o.x0 : anchor === 'middle' ? x - (o.x0 + o.x1) / 2 : x - o.x1;
  return {
    d: shift(o.d, dx, y),
    bbox: { x0: o.x0 + dx, x1: o.x1 + dx, y0: o.top + y, y1: o.bottom + y },
  };
}

// Translate absolute path data by (dx, dy). Only the commands emitted above (M L Q C Z) can occur.
function shift(d, dx, dy) {
  return d.replace(/([MLQC])([^MLQCZ]*)/g, (_, cmd, nums) => {
    const v = nums.trim().split(/\s+/).map(Number);
    const out = v.map((n, i) => f2(n + (i % 2 === 0 ? dx : dy)));
    return cmd + out.join(' ');
  });
}

export { f2 };
