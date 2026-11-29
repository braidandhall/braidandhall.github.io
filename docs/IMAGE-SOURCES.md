# Image, font and asset sources

Keep this record up to date whenever an image is added, replaced or removed.

| Asset | Where used | Source | Permission / licence | Notes |
| :-- | :-- | :-- | :-- | :-- |
| `public/images/hero-illustrative-extension.svg` | Homepage hero | Original vector drawing created for this site. No third-party imagery. | Created for Braid & Hall. No licence restrictions. | No caption overlay. The alt text describes it as an illustrative drawing and every example on the Projects page is tagged "Illustrative brief". Replace with a photograph of Braid & Hall's own work, with the homeowner's permission, when available. |
| `src/components/PlanExtension.astro` | Project Examples, homepage thumbnail | Original plan drawing created for this site. | Created for Braid & Hall. | Tagged "Illustrative brief" on the Projects page. |
| `src/components/PlanRemodel.astro` | Project Examples, homepage thumbnail | Original plan drawing created for this site. | Created for Braid & Hall. | As above. |
| `public/images/lex-sobrinho-400.webp`, `lex-sobrinho-720.webp` | Leadership Team card for Lex Sobrinho | Portrait supplied by Lex Sobrinho for his own card. | Supplied by the subject for this use. | Cropped 4:5 around the face and re-encoded to WebP. All metadata removed, including an embedded Content Credentials (C2PA) manifest present in the original. The original is not in the repository. |
| `public/images/izabela-westfal-400.webp`, `izabela-westfal-720.webp` | Leadership Team card for Izabela Westfal | Portrait supplied by Lex Sobrinho for Izabela's card (`Izabela Westfal.png`, 1122 x 1402, added 2026-11-29). | Supplied by Lex for this use. Izabela's own approval for website use is for Lex to confirm. | Already 4:5, so kept whole and re-encoded to WebP. All metadata removed. The original carried a Content Credentials (C2PA) manifest recording that it was created with OpenAI ChatGPT (`gpt-image`) on 2026-11-28, digital source type "trained algorithmic media" (AI-generated or AI-edited). The original is not in the repository. On 2026-11-29 Lex was told about this provenance and decided to keep the portrait published. |
| `public/video/illustrative-interior-walkthrough.mp4` | Projects page, "See it before you commit" | Original computer-generated video made for this site (29 November 2026): an invented kitchen and living extension, modelled in code and rendered with three.js. No photographs, stock models or third-party imagery; every texture is procedural. Silent, 30 s, 1920 x 1080 H.264, 8 MB. Source in `video-source/` (see its README to re-render). It was produced with AI assistance (Claude); the file carries no Content Credentials. | Created for Braid & Hall. No licence restrictions. The only third-party code is the MIT-licensed three.js, used to render it and not shipped to visitors. | Labelled on the page and inside the video as illustrative, not a Braid & Hall project. The editing window shown is a generic illustration and imitates no real product. The page describes the video in text because it has no sound. Replace with real project walkthroughs, with the homeowner's permission, when available. |
| `public/favicon.svg` | Browser tab icon | Original: letter "B" in a system serif on ink blue. | Created for Braid & Hall. | |
| `public/fonts/baskervville-latin-400-normal.woff2`, `...-400-italic.woff2` | Headings | Baskervville, via the Fontsource package `@fontsource/baskervville` 5.3.0. | SIL Open Font License 1.1 (`public/fonts/LICENSE-Baskervville-OFL.txt`). | Latin subset, self-hosted. |
| `public/fonts/inter-latin-wght-normal.woff2` | Body and interface text | Inter variable, via `@fontsource-variable/inter` 5.3.0. | SIL Open Font License 1.1 (`public/fonts/LICENSE-Inter-OFL.txt`). | Latin subset, self-hosted. |

## Not used

- No portrait of any other director yet. Their cards use a decorative placeholder tile with initials.
- No stock footage, and no video of any building Braid & Hall did not build. `ALLOWED_VIDEO` in `scripts/check-dist.mjs`
  enforces this the same way `ALLOWED_RASTER` does for images.
- No stock photography, and no photographs of any building Braid & Hall did not build. This is a firm rule: do not add
  stock or third-party images of houses, even where the licence permits it.
- No client or project photography has been published yet. Add it only for Braid & Hall's own completed work, with the
  homeowner's permission recorded in this table.
