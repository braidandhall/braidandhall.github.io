# Braid & Hall: social media brand assets

> **New logo, chosen by Lex on 2026-12-16: "Stacked capitals"** (concept 3 of seven, drawn in
> [`../logo-concepts/`](../logo-concepts/README.md)). Every logo and template in this folder, and everything in
> [`../logo/`](../logo/README.md), is regenerated from it. It **supersedes the logo approved on 2026-12-13** (a serif B over a
> bronze rule, with an italic-ampersand wordmark). Lex chose the concept; he has not yet reviewed the files regenerated from
> it, or the layouts. **The website's two files from this folder** (the link-preview image and the touch icon) **were
> republished from this set on 2026-12-16**: see [Publishing to the site](#publishing-to-the-site). This folder records no upload to
> any social platform. If Lex wants changes, edit the generator (see [Regenerating](#regenerating-everything)) rather than
> the SVGs by hand.

Platform sizes and safe zones were last checked on **2026-11-29**. Platforms change these now and then, so re-check
before a big upload; the sizes live in one file, `lib/specs.mjs`.

![Contact sheet of every asset](contact-sheet.png)

`contact-sheet.png` is the whole set at a glance, with each square avatar shown beside its circular crop.
`safe-zones.png` is the same set with every safe zone drawn on, as proof that nothing important sits where a platform crops.

## What is in this folder

| Path | What it is |
| :-- | :-- |
| `svg/` | SVG masters. `svg/logo/` has the logo set, `svg/<platform>/` has the templates. All text is outlined. |
| `png/` | PNG exports of every SVG at 1x and 2x (3x for avatars and the YouTube thumbnail). Same folders as `svg/`. |
| `contact-sheet.png`, `safe-zones.png` | The two preview sheets. |
| `generate.mjs`, `lib/` | The generator. It makes everything above and the two tables below. |
| `publish-to-site.mjs` | Copies the link-preview image into `public/` and draws the 180 px touch icon there. See [Publishing to the site](#publishing-to-the-site). |
| `package.json`, `package-lock.json` | The generator's own dependencies. Separate from the site, so the site build never sees them. |
| `manifest.json` | Machine-readable list of every file with its size and scale. |

This folder is at the repository root and **not** under `public/` on purpose. `scripts/check-dist.mjs` fails the site
build on any PNG or JPEG in the deploy output. Only the two files named in
[Publishing to the site](#publishing-to-the-site) are served from braidandhall.uk.

## Publishing to the site

Two files on the website come from this folder: `public/og-default-1200x630.png` and `public/apple-touch-icon.png`. Lex chose
the new logo ("Stacked capitals") on 2026-12-16, and both files were published from it on 2026-12-16 by running
`node brand/social/publish-to-site.mjs` from the repository root. They replace the two files Lex approved on 2026-12-13 from the
previous logo. The site serves them once the change that published them is merged and deployed. Lex chose the concept; he has not
reviewed the regenerated link preview or touch icon themselves. The script puts them in `public/`:

| Published as | Made from | Used for |
| :-- | :-- | :-- |
| `public/og-default-1200x630.png` | `png/og/og-default-1200x630.png`, copied unchanged | The link preview (`og:image`, `twitter:card` = `summary_large_image`) on every page, and the structured data's `image`. WhatsApp, LinkedIn and Facebook do not reliably read SVG or WebP share images, which is why this one is a PNG. |
| `public/apple-touch-icon.png` | `svg/logo/logo-mark-pearl-on-ink-512x512.svg`, drawn at 180 x 180 | The iOS home-screen icon, and the structured data's `logo`. The compact mark (the italic ampersand between two bronze rules), pearl on ink, as in `public/favicon.svg` (which is the ampersand alone, the small-size cut). Full-bleed, because iOS rounds the corners itself and fills any transparency with black. |

`scripts/check-dist.mjs` allows exactly these two PNGs and still fails the build on any other PNG or JPEG. It also checks
their pixel size, that they carry no metadata, and that every page's tags point at them. Re-run the script after regenerating the
set, then commit both files.

## The design

| Piece | Design | Why |
| :-- | :-- | :-- |
| **Stacked lockup** (primary) | **BRAID** over **HALL** in Baskervville capitals tracked 0.3 em, centred; between them an **italic ampersand** centred between two bronze hairline rules that run out to the width of BRAID; under HALL, the descriptor **HOME RENOVATIONS & BESPOKE DETAILING** in tracked Inter capitals, set to exactly the width of BRAID. | Concept 3, chosen by Lex. Same typefaces as the site. The descriptor is the site's `brandLine`. It is 36 characters, so to fit BRAID's width it is set at 0.18 of the capitals' size with +0.086 em tracking. |
| **One-line wordmark** | BRAID, the italic ampersand and HALL on one line in the same capitals, then the descriptor between two bronze rules that run out to the width of the name (descriptor at 0.26 of the capitals' size, +0.12 em tracking). | For wide spaces: covers, banners, email headers, slides. The rule-descriptor-rule row is the stacked lockup's rule-ampersand-rule device, repeated. |
| **Name** | The same one line without the descriptor. | For small or very wide spaces. |
| **Compact mark** | The italic ampersand between two short bronze rules (the middle row of the stacked lockup). A **small-size cut**, the ampersand alone, is used at 16-48 px. | Tested at 16, 32, 48 and 180 px: with rules the ampersand is too small to read at 16 px, so favicons use the ampersand alone and avatars and larger icons use the full mark. Details and the comparison are in [`../logo/README.md`](../logo/README.md#the-compact-mark). |
| **Line drawing** | A stone house joined to a glazed, flat-roofed extension, in line, standing on the bronze ground line. | A simplified original drawing, in the spirit of the site's hero illustration. It is **illustrative, not a real project**. Replace it with Braid & Hall's own completed work, with the homeowner's permission, when there is some. |

The logo descriptor (HOME RENOVATIONS & BESPOKE DETAILING) is the site's `brandLine`. The brand line on the templates
(Home Extensions & Renovations. Carefully Managed.) is a different, deliberate thing: it matches the site's hero heading.
Neither replaces the other.

Layout rules the templates follow: the name and any text sit inside the platform's safe zone; the bronze ground line runs
the full width as decoration; the brand line is always the exact words **Home Extensions & Renovations. Carefully
Managed.** (split over two lines on tall formats, never reworded); the only other text is the web address
`braidandhall.uk` and, on the Google Business Profile and Houzz covers, "Glasgow, Scotland". No phone number, email
address, award, accreditation, year, testimonial or guarantee appears anywhere.

### Colour

Same tokens as the top of `src/styles/global.css`.

| Name | Hex | Used for |
| :-- | :-- | :-- |
| Pearl | `#F5F1E9` | Light ground; text on ink |
| Ink | `#202D38` | Dark ground; text on pearl |
| Bronze | `#997A52` | The rule and ground line only. Decoration, never text (it is only 3.5:1 on pearl). |
| Limestone | `#E3DBCF` | Secondary text on ink |
| Ink soft | `#46525D` | Secondary text on pearl |

### Logo colourways

Each logo (compact mark, one-line wordmark, stacked lockup) comes in four colourways:

| Colourway | Ground | Artwork | Use |
| :-- | :-- | :-- | :-- |
| `ink-on-pearl` | Pearl, included in the file | Ink with a bronze rule | Default on light backgrounds and paper |
| `pearl-on-ink` | Ink, included in the file | Pearl with a bronze rule | Default on dark backgrounds, avatars |
| `one-colour-ink` | Transparent | Ink only | Single-ink print, engraving, stamps, photographs with a light area |
| `one-colour-pearl` | Transparent | Pearl only | Single-ink print, signage vinyl, photographs with a dark area |

### Usage rules

- **Clear space.** Every logo artboard already includes clear space equal to the cap height of the "B" in BRAID, on all
  four sides. Do not crop into it and do not place anything inside it.
- **Minimum size.** Stacked lockup: 200 px wide on screen (45 mm in print). One-line wordmark: 320 px (70 mm). Below
  those, use the name alone (down to 120 px, 30 mm), or in a square space the compact mark (64 px, 12 mm) and below that
  the ampersand alone (16 px). The limit is the descriptor: it is the first thing to become unreadable. See
  [`../logo/README.md`](../logo/README.md#lockups) for how the numbers are worked out.
- **Avatars** use the `pearl-on-ink` compact mark at the platform's size. It is sized to 68% of the width so its rules
  and ampersand sit inside a circle 84% of the width, and a circular crop never touches them.
- Do not recolour (other than the four colourways), stretch, rotate, outline, add effects, re-set the name in another
  typeface, change the tracking, or redraw the ampersand.
- Always write the name exactly **Braid & Hall**.
- The text is outlines, so it cannot be edited in a design tool. To change wording, change it in the generator and rebuild.
- Never put a leadership portrait, stock photograph or photograph of a building Braid & Hall did not build on these templates.

## Files

One row per asset. PNG names carry the pixel size, and `@2x` / `@3x` mark the scaled exports, so
`linkedin-cover-1512x256.png` is the platform's size and `linkedin-cover-3024x512@2x.png` is double it. Upload the 1x
file unless the platform asks for more (YouTube wants the 3x thumbnail); the 2x and 3x files are for sharper display,
archive and print. Avatars and covers have a solid ground, so nothing depends on transparency; only the one-colour logos
are transparent.

<!-- files:start -->
| Platform | Asset | Purpose | Size at 1x (px) | SVG master | PNG exports |
| :-- | :-- | :-- | :-- | :-- | :-- |
| All | Compact mark / avatar mark, ink on pearl | Compact mark (the ampersand between two bronze rules) on a square artboard, for avatars and stamps. | 512 x 512 | [logo-mark-ink-on-pearl-512x512.svg](svg/logo/logo-mark-ink-on-pearl-512x512.svg) | [logo-mark-ink-on-pearl-512x512.png](png/logo/logo-mark-ink-on-pearl-512x512.png) (1x)<br>[logo-mark-ink-on-pearl-1024x1024@2x.png](png/logo/logo-mark-ink-on-pearl-1024x1024@2x.png) (2x)<br>[logo-mark-ink-on-pearl-1536x1536@3x.png](png/logo/logo-mark-ink-on-pearl-1536x1536@3x.png) (3x) |
| All | Compact mark / avatar mark, pearl on ink | Compact mark (the ampersand between two bronze rules) on a square artboard, for avatars and stamps. | 512 x 512 | [logo-mark-pearl-on-ink-512x512.svg](svg/logo/logo-mark-pearl-on-ink-512x512.svg) | [logo-mark-pearl-on-ink-512x512.png](png/logo/logo-mark-pearl-on-ink-512x512.png) (1x)<br>[logo-mark-pearl-on-ink-1024x1024@2x.png](png/logo/logo-mark-pearl-on-ink-1024x1024@2x.png) (2x)<br>[logo-mark-pearl-on-ink-1536x1536@3x.png](png/logo/logo-mark-pearl-on-ink-1536x1536@3x.png) (3x) |
| All | Compact mark / avatar mark, one colour ink | Compact mark (the ampersand between two bronze rules) on a square artboard, for avatars and stamps. Transparent background. | 512 x 512 | [logo-mark-one-colour-ink-512x512.svg](svg/logo/logo-mark-one-colour-ink-512x512.svg) | [logo-mark-one-colour-ink-512x512.png](png/logo/logo-mark-one-colour-ink-512x512.png) (1x)<br>[logo-mark-one-colour-ink-1024x1024@2x.png](png/logo/logo-mark-one-colour-ink-1024x1024@2x.png) (2x)<br>[logo-mark-one-colour-ink-1536x1536@3x.png](png/logo/logo-mark-one-colour-ink-1536x1536@3x.png) (3x) |
| All | Compact mark / avatar mark, one colour pearl | Compact mark (the ampersand between two bronze rules) on a square artboard, for avatars and stamps. Transparent background. | 512 x 512 | [logo-mark-one-colour-pearl-512x512.svg](svg/logo/logo-mark-one-colour-pearl-512x512.svg) | [logo-mark-one-colour-pearl-512x512.png](png/logo/logo-mark-one-colour-pearl-512x512.png) (1x)<br>[logo-mark-one-colour-pearl-1024x1024@2x.png](png/logo/logo-mark-one-colour-pearl-1024x1024@2x.png) (2x)<br>[logo-mark-one-colour-pearl-1536x1536@3x.png](png/logo/logo-mark-one-colour-pearl-1536x1536@3x.png) (3x) |
| All | One-line wordmark, ink on pearl | BRAID & HALL on one line with the descriptor between two bronze rules, for headers, signatures and documents. | 1200 x 309 | [logo-wordmark-ink-on-pearl-1200x309.svg](svg/logo/logo-wordmark-ink-on-pearl-1200x309.svg) | [logo-wordmark-ink-on-pearl-1200x309.png](png/logo/logo-wordmark-ink-on-pearl-1200x309.png) (1x)<br>[logo-wordmark-ink-on-pearl-2400x618@2x.png](png/logo/logo-wordmark-ink-on-pearl-2400x618@2x.png) (2x)<br>[logo-wordmark-ink-on-pearl-3600x927@3x.png](png/logo/logo-wordmark-ink-on-pearl-3600x927@3x.png) (3x) |
| All | One-line wordmark, pearl on ink | BRAID & HALL on one line with the descriptor between two bronze rules, for headers, signatures and documents. | 1200 x 309 | [logo-wordmark-pearl-on-ink-1200x309.svg](svg/logo/logo-wordmark-pearl-on-ink-1200x309.svg) | [logo-wordmark-pearl-on-ink-1200x309.png](png/logo/logo-wordmark-pearl-on-ink-1200x309.png) (1x)<br>[logo-wordmark-pearl-on-ink-2400x618@2x.png](png/logo/logo-wordmark-pearl-on-ink-2400x618@2x.png) (2x)<br>[logo-wordmark-pearl-on-ink-3600x927@3x.png](png/logo/logo-wordmark-pearl-on-ink-3600x927@3x.png) (3x) |
| All | One-line wordmark, one colour ink | BRAID & HALL on one line with the descriptor between two bronze rules, for headers, signatures and documents. Transparent background. | 1200 x 309 | [logo-wordmark-one-colour-ink-1200x309.svg](svg/logo/logo-wordmark-one-colour-ink-1200x309.svg) | [logo-wordmark-one-colour-ink-1200x309.png](png/logo/logo-wordmark-one-colour-ink-1200x309.png) (1x)<br>[logo-wordmark-one-colour-ink-2400x618@2x.png](png/logo/logo-wordmark-one-colour-ink-2400x618@2x.png) (2x)<br>[logo-wordmark-one-colour-ink-3600x927@3x.png](png/logo/logo-wordmark-one-colour-ink-3600x927@3x.png) (3x) |
| All | One-line wordmark, one colour pearl | BRAID & HALL on one line with the descriptor between two bronze rules, for headers, signatures and documents. Transparent background. | 1200 x 309 | [logo-wordmark-one-colour-pearl-1200x309.svg](svg/logo/logo-wordmark-one-colour-pearl-1200x309.svg) | [logo-wordmark-one-colour-pearl-1200x309.png](png/logo/logo-wordmark-one-colour-pearl-1200x309.png) (1x)<br>[logo-wordmark-one-colour-pearl-2400x618@2x.png](png/logo/logo-wordmark-one-colour-pearl-2400x618@2x.png) (2x)<br>[logo-wordmark-one-colour-pearl-3600x927@3x.png](png/logo/logo-wordmark-one-colour-pearl-3600x927@3x.png) (3x) |
| All | Stacked lockup, ink on pearl | BRAID over HALL with the ampersand between two bronze rules, then the descriptor: the primary logo, for square and portrait spaces. | 1000 x 855 | [logo-stacked-ink-on-pearl-1000x855.svg](svg/logo/logo-stacked-ink-on-pearl-1000x855.svg) | [logo-stacked-ink-on-pearl-1000x855.png](png/logo/logo-stacked-ink-on-pearl-1000x855.png) (1x)<br>[logo-stacked-ink-on-pearl-2000x1710@2x.png](png/logo/logo-stacked-ink-on-pearl-2000x1710@2x.png) (2x)<br>[logo-stacked-ink-on-pearl-3000x2565@3x.png](png/logo/logo-stacked-ink-on-pearl-3000x2565@3x.png) (3x) |
| All | Stacked lockup, pearl on ink | BRAID over HALL with the ampersand between two bronze rules, then the descriptor: the primary logo, for square and portrait spaces. | 1000 x 855 | [logo-stacked-pearl-on-ink-1000x855.svg](svg/logo/logo-stacked-pearl-on-ink-1000x855.svg) | [logo-stacked-pearl-on-ink-1000x855.png](png/logo/logo-stacked-pearl-on-ink-1000x855.png) (1x)<br>[logo-stacked-pearl-on-ink-2000x1710@2x.png](png/logo/logo-stacked-pearl-on-ink-2000x1710@2x.png) (2x)<br>[logo-stacked-pearl-on-ink-3000x2565@3x.png](png/logo/logo-stacked-pearl-on-ink-3000x2565@3x.png) (3x) |
| All | Stacked lockup, one colour ink | BRAID over HALL with the ampersand between two bronze rules, then the descriptor: the primary logo, for square and portrait spaces. Transparent background. | 1000 x 855 | [logo-stacked-one-colour-ink-1000x855.svg](svg/logo/logo-stacked-one-colour-ink-1000x855.svg) | [logo-stacked-one-colour-ink-1000x855.png](png/logo/logo-stacked-one-colour-ink-1000x855.png) (1x)<br>[logo-stacked-one-colour-ink-2000x1710@2x.png](png/logo/logo-stacked-one-colour-ink-2000x1710@2x.png) (2x)<br>[logo-stacked-one-colour-ink-3000x2565@3x.png](png/logo/logo-stacked-one-colour-ink-3000x2565@3x.png) (3x) |
| All | Stacked lockup, one colour pearl | BRAID over HALL with the ampersand between two bronze rules, then the descriptor: the primary logo, for square and portrait spaces. Transparent background. | 1000 x 855 | [logo-stacked-one-colour-pearl-1000x855.svg](svg/logo/logo-stacked-one-colour-pearl-1000x855.svg) | [logo-stacked-one-colour-pearl-1000x855.png](png/logo/logo-stacked-one-colour-pearl-1000x855.png) (1x)<br>[logo-stacked-one-colour-pearl-2000x1710@2x.png](png/logo/logo-stacked-one-colour-pearl-2000x1710@2x.png) (2x)<br>[logo-stacked-one-colour-pearl-3000x2565@3x.png](png/logo/logo-stacked-one-colour-pearl-3000x2565@3x.png) (3x) |
| LinkedIn | Page logo | Company Page logo. Shown square on the Page and as a circle or rounded square in feeds and comments. | 400 x 400 | [linkedin-profile-400x400.svg](svg/linkedin/linkedin-profile-400x400.svg) | [linkedin-profile-400x400.png](png/linkedin/linkedin-profile-400x400.png) (1x)<br>[linkedin-profile-800x800@2x.png](png/linkedin/linkedin-profile-800x800@2x.png) (2x)<br>[linkedin-profile-1200x1200@3x.png](png/linkedin/linkedin-profile-1200x1200@3x.png) (3x) |
| LinkedIn | Page cover | Company Page cover banner. The Page logo overlaps the lower left. | 1512 x 256 | [linkedin-cover-1512x256.svg](svg/linkedin/linkedin-cover-1512x256.svg) | [linkedin-cover-1512x256.png](png/linkedin/linkedin-cover-1512x256.png) (1x)<br>[linkedin-cover-3024x512@2x.png](png/linkedin/linkedin-cover-3024x512@2x.png) (2x) |
| LinkedIn | Post / link image | Image post or shared-link image (1.91:1). | 1200 x 627 | [linkedin-post-1200x627.svg](svg/linkedin/linkedin-post-1200x627.svg) | [linkedin-post-1200x627.png](png/linkedin/linkedin-post-1200x627.png) (1x)<br>[linkedin-post-2400x1254@2x.png](png/linkedin/linkedin-post-2400x1254@2x.png) (2x) |
| Facebook | Page profile picture | Page profile picture. Displayed as a circle, about 176 px on computers and 196 px on phones. | 320 x 320 | [facebook-profile-320x320.svg](svg/facebook/facebook-profile-320x320.svg) | [facebook-profile-320x320.png](png/facebook/facebook-profile-320x320.png) (1x)<br>[facebook-profile-640x640@2x.png](png/facebook/facebook-profile-640x640@2x.png) (2x)<br>[facebook-profile-960x960@3x.png](png/facebook/facebook-profile-960x960@3x.png) (3x) |
| Facebook | Page cover photo | Page cover. Desktop shows 820 x 312, phones show a centred 16:9 crop (640 x 360); the profile picture overlaps the lower left. | 851 x 315 | [facebook-cover-851x315.svg](svg/facebook/facebook-cover-851x315.svg) | [facebook-cover-851x315.png](png/facebook/facebook-cover-851x315.png) (1x)<br>[facebook-cover-1702x630@2x.png](png/facebook/facebook-cover-1702x630@2x.png) (2x) |
| Facebook | Shared link image | Link-share image (1.91:1). Facebook takes this from the page's og:image when a link is posted. | 1200 x 630 | [facebook-link-1200x630.svg](svg/facebook/facebook-link-1200x630.svg) | [facebook-link-1200x630.png](png/facebook/facebook-link-1200x630.png) (1x)<br>[facebook-link-2400x1260@2x.png](png/facebook/facebook-link-2400x1260@2x.png) (2x) |
| Facebook | Feed post (4:5) | Portrait feed post. | 1080 x 1350 | [facebook-post-1080x1350.svg](svg/facebook/facebook-post-1080x1350.svg) | [facebook-post-1080x1350.png](png/facebook/facebook-post-1080x1350.png) (1x)<br>[facebook-post-2160x2700@2x.png](png/facebook/facebook-post-2160x2700@2x.png) (2x) |
| Facebook | Story (9:16) | Facebook Story or Reel cover. The top and bottom are covered by the app's own controls. | 1080 x 1920 | [facebook-story-1080x1920.svg](svg/facebook/facebook-story-1080x1920.svg) | [facebook-story-1080x1920.png](png/facebook/facebook-story-1080x1920.png) (1x)<br>[facebook-story-2160x3840@2x.png](png/facebook/facebook-story-2160x3840@2x.png) (2x) |
| Instagram | Profile picture | Profile picture. Always shown as a circle. | 320 x 320 | [instagram-profile-320x320.svg](svg/instagram/instagram-profile-320x320.svg) | [instagram-profile-320x320.png](png/instagram/instagram-profile-320x320.png) (1x)<br>[instagram-profile-640x640@2x.png](png/instagram/instagram-profile-640x640@2x.png) (2x)<br>[instagram-profile-960x960@3x.png](png/instagram/instagram-profile-960x960@3x.png) (3x) |
| Instagram | Feed post (4:5) | Portrait feed post. The profile grid now shows posts at 3:4, so a 4:5 post loses about 3% from each side there. | 1080 x 1350 | [instagram-post-1080x1350.svg](svg/instagram/instagram-post-1080x1350.svg) | [instagram-post-1080x1350.png](png/instagram/instagram-post-1080x1350.png) (1x)<br>[instagram-post-2160x2700@2x.png](png/instagram/instagram-post-2160x2700@2x.png) (2x) |
| Instagram | Story / Reel cover (9:16) | Story, Reel or Reel cover. | 1080 x 1920 | [instagram-story-1080x1920.svg](svg/instagram/instagram-story-1080x1920.svg) | [instagram-story-1080x1920.png](png/instagram/instagram-story-1080x1920.png) (1x)<br>[instagram-story-2160x3840@2x.png](png/instagram/instagram-story-2160x3840@2x.png) (2x) |
| X | Profile photo | Profile photo. Always shown as a circle. | 400 x 400 | [x-profile-400x400.svg](svg/x/x-profile-400x400.svg) | [x-profile-400x400.png](png/x/x-profile-400x400.png) (1x)<br>[x-profile-800x800@2x.png](png/x/x-profile-800x800@2x.png) (2x)<br>[x-profile-1200x1200@3x.png](png/x/x-profile-1200x1200@3x.png) (3x) |
| X | Header image | Profile header (3:1). The profile photo overlaps the lower left and some displays trim about 60 px top and bottom. | 1500 x 500 | [x-header-1500x500.svg](svg/x/x-header-1500x500.svg) | [x-header-1500x500.png](png/x/x-header-1500x500.png) (1x)<br>[x-header-3000x1000@2x.png](png/x/x-header-3000x1000@2x.png) (2x) |
| X | Post image (16:9) | Single-image post, shown in full. | 1600 x 900 | [x-post-1600x900.svg](svg/x/x-post-1600x900.svg) | [x-post-1600x900.png](png/x/x-post-1600x900.png) (1x)<br>[x-post-3200x1800@2x.png](png/x/x-post-3200x1800@2x.png) (2x) |
| YouTube | Channel icon | Channel icon. Always shown as a circle. | 800 x 800 | [youtube-profile-800x800.svg](svg/youtube/youtube-profile-800x800.svg) | [youtube-profile-800x800.png](png/youtube/youtube-profile-800x800.png) (1x)<br>[youtube-profile-1600x1600@2x.png](png/youtube/youtube-profile-1600x1600@2x.png) (2x) |
| YouTube | Channel banner | Channel banner (16:9). Phones show only the centre; desktop shows a wide strip; TVs show everything. | 2048 x 1152 | [youtube-banner-2048x1152.svg](svg/youtube/youtube-banner-2048x1152.svg) | [youtube-banner-2048x1152.png](png/youtube/youtube-banner-2048x1152.png) (1x)<br>[youtube-banner-4096x2304@2x.png](png/youtube/youtube-banner-4096x2304@2x.png) (2x) |
| YouTube | Video thumbnail | Video thumbnail. The duration badge covers the bottom right. | 1280 x 720 | [youtube-thumbnail-1280x720.svg](svg/youtube/youtube-thumbnail-1280x720.svg) | [youtube-thumbnail-1280x720.png](png/youtube/youtube-thumbnail-1280x720.png) (1x)<br>[youtube-thumbnail-2560x1440@2x.png](png/youtube/youtube-thumbnail-2560x1440@2x.png) (2x)<br>[youtube-thumbnail-3840x2160@3x.png](png/youtube/youtube-thumbnail-3840x2160@3x.png) (3x) |
| Google Business Profile | Logo | Business logo. Shown as a circle on Search and Maps. | 720 x 720 | [google-logo-720x720.svg](svg/google/google-logo-720x720.svg) | [google-logo-720x720.png](png/google/google-logo-720x720.png) (1x)<br>[google-logo-1440x1440@2x.png](png/google/google-logo-1440x1440@2x.png) (2x) |
| Google Business Profile | Cover photo | Cover photo (16:9), shown at the top of the profile and cropped differently on Search, Maps and phones. | 1080 x 608 | [google-cover-1080x608.svg](svg/google/google-cover-1080x608.svg) | [google-cover-1080x608.png](png/google/google-cover-1080x608.png) (1x)<br>[google-cover-2160x1216@2x.png](png/google/google-cover-2160x1216@2x.png) (2x) |
| Google Business Profile | Update post (4:3) | Image for a Business Profile update post. | 1200 x 900 | [google-post-1200x900.svg](svg/google/google-post-1200x900.svg) | [google-post-1200x900.png](png/google/google-post-1200x900.png) (1x)<br>[google-post-2400x1800@2x.png](png/google/google-post-2400x1800@2x.png) (2x) |
| Houzz | Profile photo | Professional profile photo or logo. Treated as a circle crop to be safe. | 1000 x 1000 | [houzz-profile-1000x1000.svg](svg/houzz/houzz-profile-1000x1000.svg) | [houzz-profile-1000x1000.png](png/houzz/houzz-profile-1000x1000.png) (1x)<br>[houzz-profile-2000x2000@2x.png](png/houzz/houzz-profile-2000x2000@2x.png) (2x) |
| Houzz | Profile cover photo | Large profile cover photo. | 1200 x 400 | [houzz-cover-1200x400.svg](svg/houzz/houzz-cover-1200x400.svg) | [houzz-cover-1200x400.png](png/houzz/houzz-cover-1200x400.png) (1x)<br>[houzz-cover-2400x800@2x.png](png/houzz/houzz-cover-2400x800@2x.png) (2x) |
| Link preview (Open Graph) | Default link preview | Default Open Graph / Twitter card image (1.91:1) for braidandhall.uk. Used on the website: copied to public/ by publish-to-site.mjs. | 1200 x 630 | [og-default-1200x630.svg](svg/og/og-default-1200x630.svg) | [og-default-1200x630.png](png/og/og-default-1200x630.png) (1x)<br>[og-default-2400x1260@2x.png](png/og/og-default-2400x1260@2x.png) (2x) |
<!-- files:end -->

## Safe zones

Coordinates are px at 1x, measured from the top-left of the image. The text, logo and web address are held inside the safe
zone and clear of anything the platform covers; the generator refuses to build a template that breaks this. The line
drawing and ground line are decoration and may run outside it.

Every template SVG also carries a hidden layer, `<g id="guides" display="none">`, drawing the safe zone (magenta
dashed), covered areas (magenta tint) and circle crops (cyan = full crop, dashed magenta = circle-safe limit). Switch it
on in Figma, Illustrator or Inkscape when building a new design on a template.

<!-- safe-zones:start -->
| Platform | Asset | Size (px) | Safe zone for text and logo | Covered or cropped by the platform | Basis |
| :-- | :-- | :-- | :-- | :-- | :-- |
| LinkedIn | Page logo | 400 x 400 | Inside a circle 84% of the width | Cropped to a circle (and sometimes a rounded square) | Official help page (read 2026-11-29). 400 x 400 recommended, 268 x 268 minimum, PNG or JPEG, up to 3 MB. |
| LinkedIn | Page cover | 1512 x 256 | x 189-1323, y 31-225 | Logo overlaps: x 0-210, y 110-256 | Official help page (read 2026-11-29). 1512 x 256 is both the minimum and the recommended size, up to 3 MB. |
| LinkedIn | Post / link image | 1200 x 627 | x 72-1128, y 48-579 | Edges, depending on device | Official help page (read 2026-11-29). 1200 x 627 (1.91:1) for images added to a post with a link. |
| Facebook | Page profile picture | 320 x 320 | Inside a circle 84% of the width | Cropped to a circle (and sometimes a rounded square) | Reported: search results quoting the platform, and guides that agree. Upload at least 320 x 320. Larger squares stay sharper on high-density screens, hence 2x and 3x. |
| Facebook | Page cover photo | 851 x 315 | x 146-706, y 24-291 | Profile picture overlaps: x 0-340, y 215-315 | Reported: search results quoting the platform, and guides that agree. 851 x 315 is the size Meta lists as fastest to load. The safe zone is the centred 16:9 phone crop (560 x 315), inset. |
| Facebook | Shared link image | 1200 x 630 | x 72-1128, y 48-582 | Edges, depending on device | Reported: search results quoting the platform, and guides that agree. At least 1200 x 630 for the large link preview. |
| Facebook | Feed post (4:5) | 1080 x 1350 | x 80-1000, y 80-1270 | Edges, depending on device | Reported: search results quoting the platform, and guides that agree. 1080 x 1350 (4:5). |
| Facebook | Story (9:16) | 1080 x 1920 | x 64-1016, y 250-1580 | Profile and progress bar: x 0-1080, y 0-250; Reply bar: x 0-1080, y 1580-1920 | Reported: search results quoting the platform, and guides that agree. 1080 x 1920. Keep text out of the top 250 and bottom 340 px. |
| Instagram | Profile picture | 320 x 320 | Inside a circle 84% of the width | Cropped to a circle (and sometimes a rounded square) | Reported: search results quoting the platform, and guides that agree. Stored at 320 x 320 and displayed at about 110 px. |
| Instagram | Feed post (4:5) | 1080 x 1350 | x 94-986, y 80-1270 | Edges, depending on device | Reported: search results quoting the platform, and guides that agree. 1080 x 1350 (4:5). Instagram downsizes anything wider than 1080, so 2x is for archive and print. |
| Instagram | Story / Reel cover (9:16) | 1080 x 1920 | x 64-1016, y 250-1580 | Profile and progress bar: x 0-1080, y 0-250; Caption and reply bar: x 0-1080, y 1580-1920 | Reported: search results quoting the platform, and guides that agree. 1080 x 1920. Sources give different margins; 250 px top and 340 px bottom is the conservative reading. |
| X | Profile photo | 400 x 400 | Inside a circle 84% of the width | Cropped to a circle (and sometimes a rounded square) | Reported: search results quoting the platform, and guides that agree. 400 x 400, up to 2 MB. |
| X | Header image | 1500 x 500 | x 250-1250, y 70-430 | Profile photo overlaps: x 0-390, y 335-500 | Reported: search results quoting the platform, and guides that agree. 1500 x 500. |
| X | Post image (16:9) | 1600 x 900 | x 96-1504, y 60-840 | Edges, depending on device | Reported: search results quoting the platform, and guides that agree. 1600 x 900 (16:9). Any single photo between 2:1 and 3:4 is shown uncropped. |
| YouTube | Channel icon | 800 x 800 | Inside a circle 84% of the width | Cropped to a circle (and sometimes a rounded square) | Reported: search results quoting the platform, and guides that agree. 800 x 800 is the figure guides use; YouTube displays it at about 98 px. |
| YouTube | Channel banner | 2048 x 1152 | x 407-1642, y 407-745 | Edges, depending on device | Reported: search results quoting the platform, and guides that agree. 2048 x 1152 minimum. Text and logos must sit inside the central 1235 x 338. Up to 6 MB. |
| YouTube | Video thumbnail | 1280 x 720 | x 64-1216, y 40-680 | Duration badge: x 1040-1280, y 640-720 | Official help page (read 2026-11-29). YouTube recommends 3840 x 2160 (that is the 3x file); 1280 x 720 is the long-standing minimum. JPG or PNG. |
| Google Business Profile | Logo | 720 x 720 | Inside a circle 84% of the width | Cropped to a circle (and sometimes a rounded square) | Official help page (read 2026-11-29). 720 x 720 recommended, 250 x 250 minimum, JPG or PNG, 10 KB to 5 MB. |
| Google Business Profile | Cover photo | 1080 x 608 | x 108-972, y 61-547 | Edges, depending on device | Reported: search results quoting the platform, and guides that agree. Google's help page gives no cover-photo size. 1080 x 608 is the common working size; keep content in the central 80%. |
| Google Business Profile | Update post (4:3) | 1200 x 900 | x 72-1128, y 54-846 | Edges, depending on device | Reported: search results quoting the platform, and guides that agree. 1200 x 900 (4:3) is the commonly cited size; not stated on Google's help page. |
| Houzz | Profile photo | 1000 x 1000 | Inside a circle 84% of the width | Cropped to a circle (and sometimes a rounded square) | Not published by the platform; a cautious choice. Houzz publishes no pixel size for the profile photo. 1000 x 1000 is the square size Houzz recommends for photos. |
| Houzz | Profile cover photo | 1200 x 400 | x 300-900, y 50-350 | Edges, depending on device | Not published by the platform; a cautious choice. Houzz asks for a cover photo at least 1200 px wide and does not publish the aspect ratio; 3:1 with a centred safe zone is a cautious choice. |
| Link preview (Open Graph) | Default link preview | 1200 x 630 | x 90-1110, y 70-560 | Edges, depending on device | Reported: search results quoting the platform, and guides that agree. 1200 x 630. X trims about 15 px top and bottom, so nothing important sits in the outer 70 px. |
<!-- safe-zones:end -->

## Sources and what could not be confirmed

Checked 2026-11-29. A script could read three platforms' own help pages (LinkedIn, Google Business Profile and YouTube's
thumbnail page), so those figures are **official**. Meta's page returned an error to automated requests, Houzz's help page
loads its text with JavaScript, and Instagram's and X's pages were not tried, so the rest are **reported**: search results
that quote the platform plus several guides that agree. The tables say which is which, and a reported figure should be
re-checked in the platform's own upload screen before relying on it.

| Platform | Confirmed from the platform's own page | Not confirmed |
| :-- | :-- | :-- |
| LinkedIn | [Page image specifications](https://www.linkedin.com/help/linkedin/answer/a563309/image-specifications-for-your-linkedin-pages-and-career-pages): logo 400 x 400 (min 268), cover 1512 x 256, link-post image 1200 x 627, PNG or JPEG up to 3 MB. Many guides still say 1128 x 191 for the cover; that is the old figure. | Where the logo overlaps the cover (estimated). |
| Google Business Profile | [Photo guidelines](https://support.google.com/business/answer/6103862): 720 x 720 recommended, 250 x 250 minimum, JPG or PNG, 10 KB to 5 MB. | Cover photo size and post size: the page gives none. 1080 x 608 and 1200 x 900 are the common working sizes. |
| YouTube | [Thumbnail help](https://support.google.com/youtube/answer/72431): 3840 x 2160 recommended, minimum width 640, JPG or PNG. | Banner (2048 x 1152 minimum, 1235 x 338 safe area) and channel icon (800 x 800) are from guides that agree; the help page read did not state them. |
| Facebook | [Page picture and cover help](https://www.facebook.com/help/125379114252045) as quoted in search results: profile 320 x 320, cover 851 x 315, link image 1200 x 630 or larger. | The page refused an automated read. The cover safe zone is worked out from the reported phone crop (16:9, 640 x 360), not published by Meta. |
| Instagram | None read directly. | Profile 320 x 320, feed 1080 x 1350, story 1080 x 1920 are widely agreed. The profile grid moved to 3:4 in early 2025. Story margins vary between sources: 250 px top and 340 px bottom is the conservative reading. |
| X | None read directly. | Profile 400 x 400, header 1500 x 500, post 1600 x 900 are widely agreed. Header crop of about 60 px top and bottom and the profile-photo overlap are reported, not published. |
| Houzz | None read directly. [Cover photo help](https://help.houzz.com/s/article/How-do-I-change-my-large-profile-cover-photo?language=en_US), as quoted in search results, asks for a cover at least 1200 px wide. | Profile photo size and the cover's aspect ratio are not published. 1000 x 1000 (Houzz's square size for photos) and 3:1 are cautious choices with centred safe zones. |
| Open Graph | The 1.91:1 link image (1200 x 627 on LinkedIn, 1200 x 630 elsewhere) is confirmed for LinkedIn and reported for Meta. | How each chat app crops its small preview. Nothing important is within 70 px of the edge. |

## Regenerating everything

Needs Node 22 or newer. No browser, ffmpeg or network is needed beyond `npm ci`.

```bash
cd brand/social
npm ci
npm run build
```

The build reads the site's self-hosted fonts from `../../public/fonts/` (Baskervville and Inter, SIL Open Font License 1.1,
licence files alongside), turns every piece of text into path outlines, writes `svg/` and `png/`, rebuilds both preview
sheets and `manifest.json`, and refreshes the two generated tables in this README. It deletes and rewrites `svg/` and
`png/` each time, so do not keep hand edits there. It then checks its own work and stops with an error if an SVG contains
live text or an external reference, a PNG is not the size in its name, or any text, logo or address sits outside a safe zone.

| To change | Edit |
| :-- | :-- |
| A platform size, safe zone or keep-out; add a platform or an asset | `lib/specs.mjs` |
| The compact mark, wordmark, stacked lockup, descriptor, line drawing, colours, brand line or web address | `lib/art.mjs` |
| How a template is laid out (`avatar`, band for covers, split for landscape posts, column for portrait and stories) | `lib/templates.mjs` |
| The contact sheets | `lib/sheet.mjs` |

Identical output on every run: the same inputs produce the same files.

## Open items

- The logo is **Stacked capitals**, chosen by Lex on 2026-12-16. The previous logo (monogram B over a rule, italic-ampersand wordmark, approved 2026-12-13) is superseded. Lex has not yet reviewed the regenerated templates and files.
- The website's link preview and touch icon were republished from the new logo on 2026-12-16 (see [Publishing to the site](#publishing-to-the-site)); they go live when that change is merged and deployed.
- The line drawing is illustrative. Swap in photographs of Braid & Hall's own completed work, with the homeowner's permission recorded in `docs/IMAGE-SOURCES.md`, when they exist.
- No social handles, phone number or email address are on any asset, because none has been approved for publication.
