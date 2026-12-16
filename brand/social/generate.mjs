#!/usr/bin/env node
// Generates every Braid & Hall social asset: SVG masters (text outlined), PNG exports, the contact sheet and the
// file table in README.md.   Usage:  npm ci && npm run build        (from brand/social/)
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { loadFonts } from './lib/type.mjs';
import { PALETTES, markFit, wordmark, stacked, capHeight, svgDoc, BRAND, DESCRIPTOR } from './lib/art.mjs';
import { PLATFORMS, LOGOS, LOGO_VARIANTS, LOGO_SCALES, CHECKED } from './lib/specs.mjs';
import { buildTemplate } from './lib/templates.mjs';
import { contactSheet } from './lib/sheet.mjs';
import { fileTable, safeZoneTable, inject } from './lib/readme.mjs';
import { C } from './lib/art.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FONT_DIR = resolve(HERE, '../../public/fonts');
const SVG_DIR = join(HERE, 'svg');
const PNG_DIR = join(HERE, 'png');

const fonts = await loadFonts(FONT_DIR);

// Start clean so a renamed or removed asset cannot leave a stale file behind.
rmSync(SVG_DIR, { recursive: true, force: true });
rmSync(PNG_DIR, { recursive: true, force: true });

/** Rasterise an SVG string to an exact pixel size. Text is already outlined, so no fonts are needed. */
async function rasterise(svg, w, h, scale, file) {
  mkdirSync(dirname(file), { recursive: true });
  const buf = await sharp(Buffer.from(svg), { density: 72 * scale })
    .resize(w * scale, h * scale, { fit: 'fill' })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
  writeFileSync(file, buf);
  return buf.length;
}

const suffix = (s) => (s === 1 ? '' : `@${s}x`);

/** Logo masters: compact mark, one-line wordmark and stacked lockup in the four colourways. */
function logoSvg(logo, variant) {
  const pal = PALETTES[variant];
  const label = variant.replace(/-/g, ' ');
  if (logo.id === 'logo-mark') {
    const { w, h } = logo;
    // The mark is wide and short: size it by width (68% of the file, as on the avatars), centred.
    const body = markFit(fonts, pal, w / 2, h / 2, w * 0.68, h).svg;
    return { w, h, svg: svgDoc({ w, h, title: `${BRAND} compact mark, ${label}`, desc: `The Braid & Hall compact mark: an italic ampersand between two fine rules. Text is outlined.`, bg: pal.bg, body }) };
  }
  const build = logo.id === 'logo-wordmark' ? wordmark : (f, p, cx, y, F) => stacked(f, p, 0, y, F);
  // Find the type size at which the artboard (ink plus one cap height of clear space each side) is `logo.w` wide.
  const probe = (F) => {
    const b = logo.id === 'logo-wordmark' ? wordmark(fonts, pal, 0, 0, F).bbox : stacked(fonts, pal, 0, 0, F).bbox;
    return { iw: b.x1 - b.x0, ih: b.y1 - b.y0, cap: capHeight(fonts, F), x0: b.x0, y0: b.y0 };
  };
  const p100 = probe(100);
  const F = (logo.w * 100) / (p100.iw + 2 * p100.cap);
  const p = probe(F);
  const w = logo.w;
  const h = Math.ceil(p.ih + 2 * p.cap);
  const y = (h - p.ih) / 2 - p.y0; // y is the top of the B; the A's apex rises a hair above it
  const body =
    logo.id === 'logo-wordmark'
      ? wordmark(fonts, pal, (w - p.iw) / 2, y, F).svg
      : stacked(fonts, pal, w / 2, y, F).svg;
  void build;
  const what = logo.id === 'logo-wordmark' ? 'one-line wordmark' : 'stacked lockup';
  return { w, h, svg: svgDoc({ w, h, title: `${BRAND} ${what}, ${label}`, desc: `${BRAND}, ${DESCRIPTOR}. Text is outlined.`, bg: pal.bg, body }) };
}

const manifest = [];
const rel = (p) => relative(HERE, p).split('\\').join('/');

for (const logo of LOGOS) {
  for (const variant of LOGO_VARIANTS) {
    const { w, h, svg } = logoSvg(logo, variant);
    const base = `${logo.id}-${variant}-${w}x${h}`;
    const svgFile = join(SVG_DIR, 'logo', `${base}.svg`);
    mkdirSync(dirname(svgFile), { recursive: true });
    writeFileSync(svgFile, svg);
    const pngs = [];
    for (const s of LOGO_SCALES) {
      const name = `logo-${logo.id.replace('logo-', '')}-${variant}-${w * s}x${h * s}${suffix(s)}.png`;
      const file = join(PNG_DIR, 'logo', name);
      const bytes = await rasterise(svg, w, h, s, file);
      pngs.push({ scale: s, w: w * s, h: h * s, file: rel(file), bytes });
    }
    manifest.push({ group: 'Logo masters', platform: 'All', id: `${logo.id}-${variant}`, label: `${logo.label}, ${variant.replace(/-/g, ' ')}`, purpose: logo.purpose, kind: 'logo', variant, w, h, svg: rel(svgFile), svgText: svg, pngs, transparent: !PALETTES[variant].bg });
  }
}

for (const platform of PLATFORMS) {
  for (const item of platform.items) {
    const spec = { ...item, platformName: platform.name };
    const svg = buildTemplate(fonts, spec);
    const base = `${item.id}-${item.w}x${item.h}`;
    const svgFile = join(SVG_DIR, platform.id, `${base}.svg`);
    mkdirSync(dirname(svgFile), { recursive: true });
    writeFileSync(svgFile, svg);
    const pngs = [];
    for (const s of item.scales) {
      const file = join(PNG_DIR, platform.id, `${item.id}-${item.w * s}x${item.h * s}${suffix(s)}.png`);
      const bytes = await rasterise(svg, item.w, item.h, s, file);
      pngs.push({ scale: s, w: item.w * s, h: item.h * s, file: rel(file), bytes });
    }
    manifest.push({ group: platform.name, platform: platform.name, ...item, svg: rel(svgFile), svgText: svg, guidesSvg: buildTemplate(fonts, spec, { guides: true }), pngs });
  }
}

// Contact sheets: one clean preview of everything, one proof sheet with safe zones and circle crops drawn on.
const sheetItems = (useGuides) =>
  manifest.map((m) => ({
    section: m.group,
    kind: m.kind === 'avatar' ? 'avatar' : m.kind,
    caption: m.kind === 'logo' ? m.label : `${m.platform}: ${m.label}`,
    sub: `${m.w} \u00d7 ${m.h} px  \u00b7  ${m.pngs.map((p) => `${p.scale}x`).join(' ')}`,
    doc: useGuides && m.guidesSvg ? m.guidesSvg : m.svgText,
    w: m.w,
    h: m.h,
    ground: m.transparent ? (m.variant === 'one-colour-pearl' ? C.inkSoft : '#ffffff') : null,
  }));

const clean = contactSheet(fonts, sheetItems(false), {
  title: 'Braid & Hall: social media brand assets',
  subtitle: `New logo (Stacked capitals, chosen 2026-12-16). Sizes checked ${CHECKED}. Square files are shown beside their circular crop.`,
});
await rasterise(clean.svg, clean.w, clean.h, 1, join(HERE, 'contact-sheet.png'));
const proof = contactSheet(fonts, sheetItems(true).filter((i) => i.section !== 'Logo masters'), {
  title: 'Safe-zone check',
  subtitle: 'Magenta dashed line: safe zone. Magenta tint: covered by the platform. Cyan circle: the full crop. Pink circle: circle-safe limit.',
});
await rasterise(proof.svg, proof.w, proof.h, 1, join(HERE, 'safe-zones.png'));

// Self-checks: fail the build if the output breaks a promise made in README.md.
const problems = [];
for (const m of manifest) {
  // 1. Outlined text only: nothing that needs a font or an external file at render time.
  for (const bad of ['<text', 'font-family', '@font-face', '<image', '<foreignObject', '<style', 'href=']) {
    if (m.svgText.includes(bad)) problems.push(`${m.svg} contains "${bad}"`);
  }
  // 2. Every PNG is exactly the pixel size in its name and the size the platform wants.
  for (const p of m.pngs) {
    const meta = await sharp(join(HERE, p.file)).metadata();
    if (meta.width !== p.w || meta.height !== p.h) problems.push(`${p.file} is ${meta.width}x${meta.height}, expected ${p.w}x${p.h}`);
    if (!p.file.includes(`${p.w}x${p.h}`)) problems.push(`${p.file} does not carry its pixel size in the name`);
    if (p.bytes > 3 * 1024 * 1024 && /^png\/(linkedin)\//.test(p.file)) problems.push(`${p.file} is over LinkedIn's 3 MB limit`);
  }
}
const seen = new Set();
for (const m of manifest) for (const f of [m.svg, ...m.pngs.map((p) => p.file)]) {
  if (seen.has(f)) problems.push(`duplicate file name ${f}`);
  seen.add(f);
}
if (problems.length) {
  console.error('Checks failed:\n  ' + problems.join('\n  '));
  process.exit(1);
}

inject(join(HERE, 'README.md'), 'files', fileTable(manifest));
inject(join(HERE, 'README.md'), 'safe-zones', safeZoneTable(PLATFORMS));

writeFileSync(join(HERE, 'manifest.json'), JSON.stringify(manifest.map(({ svgText, guidesSvg, ...m }) => m), null, 2) + '\n');
console.log(`${manifest.length} assets, ${manifest.reduce((n, m) => n + m.pngs.length, 0)} PNGs (specs checked ${CHECKED}).`);
