# Braid & Hall: logo files

The approved logo (see [`../social/README.md`](../social/README.md)) in the formats, resolutions and aspect ratios you are
likely to need. Everything is drawn from the same code as the social set (`../social/lib/art.mjs`), so nothing here is a
redraw. All text is outlined: no fonts are needed to open, print or place any file.

Not served by the website. The site still uses only the files named in the social README's
[Publishing to the site](../social/README.md#publishing-to-the-site) section.

## Which file do I want?

| I need to... | Use |
| :-- | :-- |
| Print, sign-write, engrave or send to a designer | `pdf/` (vector, one page cut exactly to the logo) or `svg/` |
| Put it on a light page, slide or letterhead | `*-colour-on-light` (ink and bronze) |
| Put it on a dark page, photo or video | `*-colour-on-dark` (pearl and bronze) |
| Print in one ink, emboss, foil or etch | `*-one-colour-ink` (light stock) or `*-one-colour-pearl` (dark stock) |
| Word, Google Docs, email, anywhere a PNG is awkward | `jpg/` (opaque, with clear space) |
| A website or app | `svg/` first; `webp/` or `png/` if a bitmap is needed |
| A favicon, home-screen or app icon | `favicon/` |
| A picture with the logo centred on a ready-made ground | `canvas/<ratio>/` |

## Lockups

| Name | What it is | Tight aspect (w : h) |
| :-- | :-- | :-- |
| `mark` | Monogram: serif B over the bronze rule | 0.71 : 1 |
| `wordmark` | Name, rule and descriptor on one line | 4.31 : 1 |
| `stacked` | Monogram over the name and descriptor | 1.45 : 1 |
| `name` | The name alone, without rule or descriptor. Use where the descriptor would be too small to read | 7.76 : 1 |

Ratios are rounded here; the SVG and PDF are exact. Use `name` instead of `wordmark` below
roughly 120 px wide, where the descriptor stops being legible.

## What is in this folder

| Folder | Contents | Background | Padding |
| :-- | :-- | :-- | :-- |
| `svg/<lockup>/` | Vector masters, 4 lockups x 4 colourways | Transparent | None: cropped to the ink |
| `pdf/<lockup>/` | The same, as one-page vector PDFs (1 unit = 1 pt, RGB) | Transparent | None |
| `png/<lockup>/` | Four widths each: `mark` 128 / 256 / 512 / 1024 px; the others 600 / 1200 / 2400 / 4800 px | Transparent | None |
| `webp/<lockup>/` | Lossless WebP, two widths each (`mark` 256 / 512; the others 1200 / 2400) | Transparent | None |
| `jpg/` | `wordmark`, `stacked` and `name`, 2400 px wide, on pearl (colour-on-light) and ink (colour-on-dark) | Solid | Clear space on every side (28% of the logo's height) |
| `canvas/<ratio>/` | The logo centred on a solid ground, 1x and 2x PNG, pearl and ink | Solid | Built in |
| `favicon/` | `favicon.ico` (16, 32, 48), PNGs at 16 / 32 / 48 / 180 / 192 / 512 / 1024, a maskable 512, and two SVG icons | Ink tile | Built in |
| `manifest.json` | Machine-readable list of every file | | |

File names carry their pixel size, for example `wordmark-colour-on-light-2400x900.png`.

### Colourways

| Name | Colours | For |
| :-- | :-- | :-- |
| `colour-on-light` | Ink `#202d38` and bronze `#997a52` | Pearl, white and other light grounds |
| `colour-on-dark` | Pearl `#f5f1e9` and bronze `#997a52` | Ink and other dark grounds |
| `one-colour-ink` | Ink only | Single-ink print, engraving, embossing on light stock |
| `one-colour-pearl` | Pearl only | Foil, etching, single-ink print on dark stock |

### Canvases

| Folder | Ratio | Pixels (1x) | Logo | Good for |
| :-- | :-- | :-- | :-- | :-- |
| `1x1` | 1:1 | 1000 x 1000 | stacked | Square posts, avatars |
| `1x1-mark` | 1:1 | 1000 x 1000 | monogram | Avatars and stamps |
| `4x5` | 4:5 | 1080 x 1350 | stacked | Portrait feed posts |
| `4x3` | 4:3 | 1200 x 900 | stacked | 4:3 slides, print |
| `3x2` | 3:2 | 1200 x 800 | stacked | Cards, photo-shaped prints |
| `9x16` | 9:16 | 1080 x 1920 | stacked | Stories, reels, vertical video |
| `16x9` | 16:9 | 1920 x 1080 | wordmark | Slides, video title cards |
| `2x1` | 2:1 | 1600 x 800 | wordmark | Wide cards, link previews |
| `3x1` | 3:1 | 1500 x 500 | wordmark | Banners, headers |
| `4x1` | 4:1 | 1600 x 400 | wordmark | Email headers, thin banners |

For a ratio that is not here, take the SVG and place it on your own ground. Keep clear space around it of at least the
height of the capital B in the name.

### Favicons

`favicon/favicon.svg` is a pearl B over the bronze rule on a rounded ink tile, the same look as `public/favicon.svg`
but drawn from outlines so it needs no font. The site's own favicon is **unchanged**; swapping it is a separate decision.

| File | Use |
| :-- | :-- |
| `favicon.ico` | Legacy browsers (16, 32, 48 px in one file) |
| `favicon-16x16.png`, `-32x32`, `-48x48` | Rounded tile, transparent corners |
| `apple-touch-icon-180x180.png` | iOS home screen. Full bleed: iOS rounds the corners and fills transparency with black |
| `icon-192x192.png`, `icon-512x512.png` | Web app manifest icons |
| `icon-maskable-512x512.png` | Android adaptive icon. Monogram kept inside the central circle so any mask shape works |
| `app-icon-1024x1024.png` | App-store style icon, full bleed |
| `icon-full-bleed.svg` | The square, unrounded tile as a vector |

## Regenerating

From the repository root:

```bash
(cd brand/social && npm ci) && (cd brand/logo && npm ci && npm run build)
```

`brand/social` is needed first because the logo code and its font tooling live there. The generator deletes and rebuilds
every folder listed above, crops each lockup to its true ink, then fails the build if a file has the wrong pixel size, a
background where there should be none, padding where there should be none, or any live text in an SVG. Do not edit the
generated files by hand: change `generate.mjs` (this folder) or `../social/lib/art.mjs` (the artwork) and rebuild.

## Notes

- The PDFs are RGB, not CMYK. A printer that needs CMYK should convert the one-colour files (ink and pearl are single
  colours) and match the bronze to a swatch.
- The 16 px favicon is the same drawing scaled down, not a hand-tuned pixel version, so the bronze rule is about one
  pixel thick at that size.
