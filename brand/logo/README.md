# Braid & Hall: logo files

The logo in the formats, resolutions and aspect ratios you are likely to need. It is **Stacked capitals**, chosen by Lex on
2026-12-16 from seven concepts (see [`../logo-concepts/README.md`](../logo-concepts/README.md)): BRAID over HALL in tracked
Baskervville capitals, the italic ampersand between two bronze hairline rules, and the descriptor HOME RENOVATIONS &
BESPOKE DETAILING beneath. It replaces the logo approved on 2026-12-13 (a serif B over a rule, with an italic-ampersand
wordmark). Everything here is drawn from the same code as the social set (`../social/lib/art.mjs`), so nothing is a redraw.
All text is outlined: no fonts are needed to open, print or place any file. The artwork and the layouts built on it have not
yet been reviewed by Lex beyond his choice of the concept.

**The website uses the new logo from the day this change is merged to `main` (2026-12-16).** Nothing in this folder is
served by the site. The site serves four files made from these: its favicon (`public/favicon.svg`, a copy of
`favicon/favicon.svg`), plus the link-preview image and the touch icon (listed in the social README's
[Publishing to the site](../social/README.md#publishing-to-the-site) section). Its header and footer set the name and
brand line as live text in CSS, styled to match the one-line wordmark.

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

| Name | What it is | Tight aspect (w : h) | Use it at least this wide |
| :-- | :-- | :-- | :-- |
| `stacked` | BRAID over HALL, the ampersand between two bronze rules, then the descriptor. The primary logo | 1.24 : 1 | 200 px on screen, 45 mm in print |
| `wordmark` | BRAID & HALL on one line, then the descriptor between two bronze rules that run out to the width of the name | 6.53 : 1 | 320 px, 70 mm |
| `name` | BRAID & HALL on one line, nothing else. Use where the descriptor would be too small to read, or the space is very wide | 13.12 : 1 | 120 px, 30 mm |
| `mark` | Compact mark: the italic ampersand between two short bronze rules | 2.68 : 1 | 64 px, 12 mm |
| `mark-small` | The compact mark's small-size cut: the italic ampersand alone | 1.08 : 1 | 16 px, 4 mm |

Ratios are rounded here; the SVG and PDF are exact. The minimum widths are set by what has to stay readable: the
descriptor (Inter, 8 px / 5 pt font size or more) on `stacked` and `wordmark`, the hairline serifs of the capitals (cap
height 8 px or more) on `name`. Below a minimum, step down: `wordmark` to `name`, `stacked` to `name` (or `mark` in a square
space), `mark` to `mark-small`. Do not shrink a lockup past its minimum to make it fit.

**On a business card.** The stacked lockup at 46 mm wide has its descriptor at 1.88 mm (5.3 pt) font size, 1.37 mm cap
height, and BRAID's capitals 7.4 mm tall. That is just above the 45 mm limit: do not print it narrower.

## The lockups

- **Proportions** (all in multiples of F, the font size of the capitals; the cap height of the B is 0.713 F). BRAID and HALL
  are tracked 0.3 em. In `stacked`, the ampersand (1.05 F) is centred in a 1.3 F gap between BRAID's baseline and HALL's cap
  height, and the two rules run from the ampersand's clear space (0.4 F) out to the width of BRAID. The descriptor sits 0.7 F
  under HALL.
- **Descriptor fit.** HOME RENOVATIONS & BESPOKE DETAILING is 36 characters, seven more than the descriptor in the old logo.
  Set to exactly the width of BRAID (as concept 3 sets it), it needs a font size of **0.18 F, which is 4.1% of BRAID's
  width, with +0.086 em tracking**, so it stays positive and the letters do not crowd. At the concept's size (0.19 F) the
  tracking would have been only +0.05 em. In `wordmark` the descriptor is larger, **0.26 F with +0.12 em tracking**, centred
  between two rules; it is not the full width of the name, the rules complete it.
- **Why the one-line version has two rules.** The stacked logo's one flourish is "rule, ampersand, rule" running out to the
  edges of BRAID. In the one-line version the same device frames the descriptor ("rule, descriptor, rule" running out to the
  edges of the name), so the two read as one family.
- **Bronze** is used for the rules only, never for text.

### The compact mark

The natural reduction of the logo is its middle row: the italic ampersand between the two bronze rules. It was tested
against two other candidates (the ampersand alone, and the ampersand with very short rules) at 16, 32, 48 and 180 px on the
ink tile:

| Candidate | At 16 px | At 32-48 px | At 180 px and larger |
| :-- | :-- | :-- | :-- |
| Ampersand between two rules (long, like the logo's row) | The ampersand shrinks to about 3-4 px: unreadable | Ampersand about 6-9 px, rules faint | Good, and the most like the logo |
| Ampersand between two short rules | About 5-6 px: a smudge with two specks | Readable but small | Good |
| Ampersand alone, large | About 10 px high: still reads as an ampersand | Clear | Clear but plain, loses the bronze |

So there are two cuts of one mark, chosen by size:

- **`mark`**, the ampersand between two short rules (each half the ampersand's height long, 0.3 of that height clear of the ampersand, 0.045 of it thick),
  for avatars, stamps, social profile pictures and anything from 64 px wide up. It is the middle row of the logo, so it is
  recognisably the same logo.
- **`mark-small`**, the ampersand alone and as large as the space allows, for the 16, 32 and 48 px favicons, the SVG favicon
  and anything that would put `mark` under 64 px wide. The ampersand is the most legible part of the logo at small sizes
  (hairline rules disappear below that), and it is the one italic character in the logo, so it still belongs to it.

Social avatars use `mark`, sized to 68% of the square so the rules stay inside the circle-safe area, with the ampersand
about a quarter of the file high (about 12 px at the 48 px size some feeds show). It is legible there; the 16 px case is
what `mark-small` is for.

## What is in this folder

| Folder | Contents | Background | Padding |
| :-- | :-- | :-- | :-- |
| `svg/<lockup>/` | Vector masters, 5 lockups x 4 colourways | Transparent | None: cropped to the ink |
| `pdf/<lockup>/` | The same, as one-page vector PDFs (1 unit = 1 pt, RGB) | Transparent | None |
| `png/<lockup>/` | Four widths each: `mark` 128 / 256 / 512 / 1024 px, `mark-small` 64 / 128 / 256 / 512 px; the others 600 / 1200 / 2400 / 4800 px | Transparent | None |
| `webp/<lockup>/` | Lossless WebP, two widths each (`mark` and `mark-small` 256 / 512; the others 1200 / 2400) | Transparent | None |
| `jpg/` | `wordmark`, `stacked` and `name`, 2400 px wide, on pearl (colour-on-light) and ink (colour-on-dark) | Solid | Clear space on every side (one cap height of BRAID) |
| `canvas/<ratio>/` | The logo centred on a solid ground, 1x and 2x PNG, pearl and ink | Solid | Built in |
| `favicon/` | `favicon.ico` (16, 32, 48), PNGs at 16 / 32 / 48 / 180 / 192 / 512 / 1024, a maskable 512, and two SVG icons | Ink tile | Built in |
| `manifest.json` | Machine-readable list of every file | | |

File names carry their pixel size, for example `wordmark-colour-on-light-2400x367.png`.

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
| `1x1-mark` | 1:1 | 1000 x 1000 | compact mark | Avatars and stamps |
| `4x5` | 4:5 | 1080 x 1350 | stacked | Portrait feed posts |
| `4x3` | 4:3 | 1200 x 900 | stacked | 4:3 slides, print |
| `3x2` | 3:2 | 1200 x 800 | stacked | Cards, photo-shaped prints |
| `9x16` | 9:16 | 1080 x 1920 | stacked | Stories, reels, vertical video |
| `16x9` | 16:9 | 1920 x 1080 | wordmark | Slides, video title cards |
| `2x1` | 2:1 | 1600 x 800 | wordmark | Wide cards, link previews |
| `3x1` | 3:1 | 1500 x 500 | wordmark | Banners, headers |
| `4x1` | 4:1 | 1600 x 400 | wordmark | Email headers, thin banners |

For a ratio that is not here, take the SVG and place it on your own ground. Keep clear space around it of at least the
height of the capital B in BRAID.

### Favicons

`favicon/favicon.svg` is the pearl ampersand (the small-size cut) on a rounded ink tile. The site's own favicon
(`public/favicon.svg`) is a copy of it, swapped in on 2026-12-16; re-copy it if this file is regenerated.

| File | Use |
| :-- | :-- |
| `favicon.svg` | Browser tab icon as a vector. Small-size cut |
| `favicon.ico` | Legacy browsers (16, 32, 48 px in one file). Small-size cut |
| `favicon-16x16.png`, `-32x32`, `-48x48` | Rounded tile, transparent corners. Small-size cut, each drawn from the vector rather than hand-tuned |
| `apple-touch-icon-180x180.png` | iOS home screen. The full compact mark, full bleed: iOS rounds the corners and fills transparency with black |
| `icon-192x192.png`, `icon-512x512.png` | Web app manifest icons. Full compact mark on a rounded tile |
| `icon-maskable-512x512.png` | Android adaptive icon. Full compact mark kept inside the central circle so any mask shape works |
| `app-icon-1024x1024.png` | App-store style icon, full bleed. Full compact mark |
| `icon-full-bleed.svg` | The square, unrounded tile with the full compact mark, as a vector |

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
- The 16 px favicon is the same drawing scaled down, not a hand-tuned pixel version. At that size the ampersand is about 10
  px high and its hairline strokes soften, which is why the small-size cut is the ampersand alone and as large as it can be.
- The bronze rules are about 0.03 F thick (the brand's hairline). At the minimum widths above they are about one pixel, which
  is as intended; they are decoration and the logo reads without them.
