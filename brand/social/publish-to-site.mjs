#!/usr/bin/env node
// Publishes the two brand/social files that the website serves into public/. Lex chose the logo ("Stacked capitals") on
// 2026-12-16 and both files were published from it on 2026-12-16, replacing the files approved on 2026-12-13 from the previous logo.
//
//   public/og-default-1200x630.png  the link-preview image, copied unchanged from png/og/
//   public/apple-touch-icon.png     the compact mark (ampersand between two rules), pearl on ink, drawn from its SVG master at 180 x 180
//
// Usage, from the repository root:   node brand/social/publish-to-site.mjs
//
// It needs sharp, which the generator already depends on. The site's own `npm ci` installs a copy for Astro and Node finds
// it from here, so nothing has to be installed in brand/social/. Re-run it after regenerating the set, then commit both files.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const PUBLIC = join(HERE, '../../public');

copyFileSync(join(HERE, 'png/og/og-default-1200x630.png'), join(PUBLIC, 'og-default-1200x630.png'));

// iOS rounds the corners itself and fills any transparency with black, so the icon is a full-bleed square with its own ground.
// The master is 512 px; density 72 x 180/512 makes the rasteriser draw the vectors at 180 px rather than scale a bitmap.
const svg = readFileSync(join(HERE, 'svg/logo/logo-mark-pearl-on-ink-512x512.svg'));
const icon = await sharp(svg, { density: (72 * 180) / 512 })
  .resize(180, 180, { fit: 'fill' })
  .flatten({ background: '#202D38' })
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toBuffer();
writeFileSync(join(PUBLIC, 'apple-touch-icon.png'), icon);

console.log('Wrote public/og-default-1200x630.png and public/apple-touch-icon.png (180 x 180).');
