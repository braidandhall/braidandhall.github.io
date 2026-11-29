// The two tables in README.md are generated from the same data as the assets, so they cannot drift out of date.
import { readFileSync, writeFileSync } from 'node:fs';

const link = (file) => `[${file.split('/').pop()}](${file})`;

const SOURCE = {
  official: 'Official help page (read 2026-11-29)',
  reported: 'Reported: search results quoting the platform, and guides that agree',
  unconfirmed: 'Not published by the platform; a cautious choice',
};

/** One row per asset: platform, what it is for, pixel size, and every file. */
export function fileTable(manifest) {
  const rows = [
    '| Platform | Asset | Purpose | Size at 1x (px) | SVG master | PNG exports |',
    '| :-- | :-- | :-- | :-- | :-- | :-- |',
  ];
  for (const m of manifest) {
    const pngs = m.pngs.map((p) => `${link(p.file)} (${p.scale}x)`).join('<br>');
    const alpha = m.transparent ? ' Transparent background.' : '';
    rows.push(`| ${m.platform} | ${m.label} | ${m.purpose}${alpha} | ${m.w} x ${m.h} | ${link(m.svg)} | ${pngs} |`);
  }
  return rows.join('\n');
}

const fmtRect = (s) => `x ${s.x}-${s.x + s.w}, y ${s.y}-${s.y + s.h}`;

/** Safe zones and what the platform covers, per template. */
export function safeZoneTable(platforms) {
  const rows = [
    '| Platform | Asset | Size (px) | Safe zone for text and logo | Covered or cropped by the platform | Basis |',
    '| :-- | :-- | :-- | :-- | :-- | :-- |',
  ];
  for (const p of platforms) {
    for (const i of p.items) {
      const safe = i.safe.circle ? `Inside a circle ${Math.round(i.safe.circle * 100)}% of the width` : fmtRect(i.safe);
      const cover = i.kind === 'avatar'
        ? 'Cropped to a circle (and sometimes a rounded square)'
        : (i.keepout || []).map((k) => `${k.label}: ${fmtRect(k)}`).join('; ') || 'Edges, depending on device';
      rows.push(`| ${p.name} | ${i.label} | ${i.w} x ${i.h} | ${safe} | ${cover} | ${SOURCE[i.source]}. ${i.note} |`);
    }
  }
  return rows.join('\n');
}

/** Replace the text between <!-- name:start --> and <!-- name:end --> in a file. */
export function inject(file, name, content) {
  const src = readFileSync(file, 'utf8');
  const re = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!re.test(src)) throw new Error(`${file} has no ${name} markers`);
  writeFileSync(file, src.replace(re, `$1\n${content}\n$2`));
}
