# Braid & Hall website

Static brochure site for [braidandhall.uk](https://braidandhall.uk) using the brand line **Home Renovations & Bespoke Detailing**.
Built with [Astro](https://astro.build) (static output), deployed to GitHub Pages by GitHub Actions.

> **Indexing is OFF.** Every HTML page carries `<meta name="robots" content="noindex">`, emitted by the shared layout and
> enforced in CI. This is an instruction to search engines, not access control: the live site and this public repository
> remain reachable by anyone with the URL. Do not change this until Lex explicitly authorises indexing (see
> [Turning indexing on later](#turning-indexing-on-later)).

## Local development

Requires the Node version in `.nvmrc` (24.22.3). Astro needs Node 22.23.4 or newer.

```bash
npm ci                # install exactly what package-lock.json specifies
npm run dev           # dev server at http://localhost:4321
npm run verify        # production build + all pre-deploy checks (what CI runs)
npm run preview       # serve the built dist/ locally
```

Try the enquiry form states without touching the real form service:

```bash
npm run dev:mock      # site at http://localhost:4322 + a local stand-in for Formspree
```

In the "About your project" box, type `[mock-error]`, `[mock-validation]`, `[mock-network]` or `[mock-slow]` to simulate a
provider error, a field error, a dropped connection or a slow response. Use dummy data only. The mock is ignored when `CI`
is set and `check-dist` fails the build if `localhost` ever appears in the output.

## Where things live

| To change | Edit |
| :-- | :-- |
| Brand line, coverage, navigation, footer links, "Project Examples" vs "Projects" label | `src/data/site.ts` |
| Leadership Team (names, titles, remits, portraits) | `src/data/leadership.ts` (single source for the homepage and About) |
| Services, process stages, budget, FAQs, illustrative briefs | `src/data/content.ts` |
| Home Detailing copy (homepage section, "in practice" table), the worked example on How We Work and its figures, the glazing-to-stone detail | `src/data/content.ts` (`homeDetailing`, `practiceRows`, `exampleFigures`, `workedExample`, and `detail` on the rear kitchen extension brief). The junction drawing is `src/components/JunctionDetail.astro`. |
| Enquiry form option lists | `src/data/enquiry-options.ts` |
| Page layout and wording specific to one page | `src/pages/*.astro` |
| Colours, type, spacing | `src/styles/global.css` (design tokens at the top) |
| The walkthrough video on Projects | `public/video/illustrative-interior-walkthrough.mp4`, embedded in `src/pages/projects.astro`. Made by `video-source/` (see its README). |
| Office address and company registration number (footer) | `src/data/site.ts` (`office`, `companyNumber`) |
| Privacy notice text. It shows `[To be added]` in six places until Lex supplies the values: the company number, registered address and ICO registration number under "Who we are"; the provider that holds our quotes and contracts (providers table); ImprovMX's and 123-reg's safeguards ("Where it's processed"); and ImprovMX's retention period (retention table). They are filled in by hand in this file. The build expects exactly six and warns while they show, so lower `PRIVACY_PLACEHOLDERS_EXPECTED` in `scripts/check-dist.mjs` when you fill one in or remove its row. | `src/pages/privacy.astro` |
| Privacy notice "Last updated" date (set it to the day a change goes live) | `src/data/site.ts` (`lastUpdated`) |
| Hero image | `hero` constant at the top of `src/pages/index.astro` (a 1280 px still, plus a 640 px one for phones) |
| The five named areas (Edinburgh, East Lothian, West Lothian, Glasgow, Dundee) and the one visible line that names them | `serviceAreas` and `coverageLine` in `src/data/site.ts`. The line appears on About and Contact only; the areas are also in the structured data. Nowhere else, and never as hidden text. `check-dist` keeps its own copy of the list. |
| Which pages exist for the sitemap and breadcrumbs | `pages` in `src/data/site.ts`. A new page must be added there; the build stops if a page passes a `path` that is not in the list. |
| Structured data (the JSON-LD block on every page except 404) | `src/lib/structured-data.ts`, written by `src/layouts/Base.astro`. The business description is `businessDescription` in `src/data/site.ts`. It carries no company number, address or telephone until those are real. |
| Link-preview image and touch icon | `shareImage` and `touchIcon` in `src/data/site.ts`. The files come from `social/` in the private `braidandhall/brand-assets` repository (shown below as `brand-assets/...`), via `node social/publish-to-site.mjs /path/to/this/checkout` run there (see its README). They are made from the "Stacked capitals" logo Lex chose on 2026-12-16, and were published on that date. They are the only PNGs the build allows. If you regenerate the link preview, look at it again and keep `shareImage.alt` true to it. |
| Favicon | `public/favicon.svg`, a copy of `brand-assets/logo/favicon/favicon.svg` (the italic ampersand, outlined, on a rounded ink tile). Keep the file name: the layout links `/favicon.svg` and `scripts/check-dist.mjs` requires it. |
| The name and brand line in the header and footer | `src/components/Header.astro` and `Footer.astro`, styled by the `.wordmark*` rules in `src/styles/global.css`. Live text, not an image: BRAID & HALL in tracked Baskervville capitals with the italic ampersand, then the brand line (`brandLine` in `src/data/site.ts`) in small tracked Inter capitals between two bronze rules, after `brand-assets/logo/svg/wordmark/`. The capitals come from CSS, so the text still reads "Braid & Hall". |
| Logo files (SVG, PDF, PNG, WebP, JPG, favicons, fixed-ratio canvases) | `brand-assets/logo/`, made by its own generator. The site serves only the favicon, link-preview image and touch icon copied from there (rows above), and the header and footer are drawn in CSS. See `brand-assets/logo/README.md`. |
| The sitemap | `src/pages/sitemap.xml.ts`, built from `pages`. It is not advertised in `robots.txt` yet (see [Turning indexing on later](#turning-indexing-on-later)). |

Images live in `public/images/` and the one video in `public/video/`. Record the source and permission of every image in
[`docs/IMAGE-SOURCES.md`](docs/IMAGE-SOURCES.md) when you add or replace one. Fonts are self-hosted in `public/fonts/`
with their licences.

### Adding or replacing a photograph

**Only publish photographs of Braid & Hall's own completed work, used with the homeowner's permission.** Never use stock
photography or photographs of buildings Braid & Hall did not build, even if the licence allows it. Until real project
photographs exist, the site uses original drawings, and every example on the Projects page is tagged "Illustrative brief".

1. Export the photo at 2x its display size, as WebP (`cwebp -q 80 in.jpg -o public/images/name.webp`). Strip metadata
   (`cwebp` does this unless you pass `-metadata`).
2. Set `src`, `width`, `height` and `alt` in the `hero` constant, and set `illustrative: false` only for a real,
   permissioned photograph of a Braid & Hall project.
3. Add the new file name to `ALLOWED_RASTER` in `scripts/check-dist.mjs` (the build fails on any other photograph) and
   record its source and the homeowner's permission in `docs/IMAGE-SOURCES.md`.
4. Never commit original/source files. `.gitignore` excludes `/Lex-Sobrinho.png`, `/Izabela Westfal.png`, `/Thiago Wondrak.png`, `/Marcin Weglicki.png`, `/Zoltan Szalai.png`, `/Peter Szalai.png` and `/source-assets/`.

### Leadership portraits

Only portraits approved for the website are published: all six directors' (Lex Sobrinho, Izabela Westfal, Thiago
Wondrak, Peter Szalai, Zoltan Szalai and Marcin Weglicki). A card without one falls back to a decorative placeholder
tile. `check-dist` fails the build if any other portrait is published or if a
portrait derivative contains EXIF, XMP, ICC or embedded Content Credentials (C2PA) metadata, so the published files are
re-encoded from pixels only (`cwebp -q 82 -m 6 -metadata none`).

The portraits are one set: each person is cut out from their supplied photo and placed on the same studio backdrop with
the same 4:5 frame and eye line, so they read as a single photoshoot. Lex, Izabela and Thiago were rebuilt on
2026-12-09; Peter, Zoltan and Marcin were added on 2026-12-10 from transparent cut-outs (see the framing note below). A
new director's portrait should follow the same recipe to match:

- **Cut-out.** Remove the background without touching the face or body. Only the soft edge band is un-mixed from the old
  backdrop, so fine hair stays. Do not recolour, retouch or rotate the person.
- **Framing.** 4:5. The distance between the pupils is 18.5% of the frame width, and the midpoint of the eyes sits 50%
  across and 37% down. Nothing is resampled above its source resolution. Where a supplied photo is cropped so tightly
  that this frame would run past its edge (shoulders that stop at the source's side or bottom edge would show a hard cut
  or a gap), frame the largest window that stays inside the source instead, and keep the eye line at 37%. Peter, Zoltan
  and Marcin were framed this way, all at the same head size (pupil distance about 22% of the frame width), so their
  heads read about 19% larger than Lex's, Izabela's and Thiago's. Horizontal centring is allowed to drift by a percent or
  so for the same reason.
- **Backdrop.** A warm stone radial gradient, `#e2dacd` at the centre to `#cbc1b2` at the edges. It is centred 50% across
  and 40% down, and falls off over 62% of the width and 78% of the height (a smoothstep-like curve, measured from the
  published portraits, which the three new ones match to within about half a grey level), with about 1.4 levels of fine
  monochrome grain so the soft gradient never bands.
- **Output.** Opaque WebP at 400 x 500 and 720 x 900, no metadata, under 150 KB each.

The cut-out and compositing were done with a one-off script (Apple's Vision subject mask plus a colour-line matte) that
is not kept in the repository, and source photos are never committed. `docs/IMAGE-SOURCES.md` records where each portrait
came from and what was done to it.

## Enquiry form (Formspree)

The form posts to Formspree. The endpoint is public configuration (it is visible in the HTML) and is set at build time. It is already set as the
repository variable `FORMSPREE_ENDPOINT` (**Settings > Secrets and variables > Actions > Variables**). To change it, edit
that variable and re-run the **Build and deploy** workflow.

The form has a **subject** selector (project enquiry, privacy request, partnership or referral, general question,
something else). The chosen subject becomes the email subject line, and only "Project enquiry" shows the project fields.
The privacy page links to `/contact/?subject=privacy`, which preselects "Privacy request".

Still to do in Formspree (not in this repo):

1. Link and verify the recipient inbox and select it as the form's target email. The recipient address is deliberately not stored in the site.
2. After the production hostname works, optionally set Formspree's **Restrict to domain** to `braidandhall.uk`. The site
   sends `Referrer-Policy: strict-origin-when-cross-origin` (via `<meta name="referrer">`), which is compatible. Submit
   once from the live site with dummy data and confirm the email arrives.

The endpoint is validated as `https://formspree.io/f/<id>`. If it is missing or invalid, the contact page shows an honest
"not open yet" state with no active submission and no fake success message. With JavaScript disabled, the form still posts
natively and Formspree shows its own confirmation page.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`: install from the lockfile, build, run `npm run check`, upload the
Pages artifact and deploy through the `github-pages` environment. Pull requests build and check but never deploy.
Third-party actions are pinned to commit SHAs.

Repository settings that must stay as they are: **Pages > Source: GitHub Actions**, and the `github-pages` environment
limited to the `main` branch. No `CNAME` file is needed with Actions deployments; the custom domain is set in Pages
settings.

### Domain and DNS (123 Reg)

The domain is registered at 123-Reg and is served by `ns05.domaincontrol.com` / `ns06.domaincontrol.com`; edit records in
the 123 Reg control panel under **Domain > DNS**. Leave any mail records and unrelated DNS entries alone.

1. In GitHub, **organisation Settings > Pages > Add a domain** `braidandhall.uk`. GitHub shows a TXT challenge. Add it at
   123 Reg with host `_github-pages-challenge-braidandhall` and the exact value shown. Keep it after verification.
2. Replace the existing parking records for `@` and `www` with these (one record per value):

   | Type | Host | Value |
   | :-- | :-- | :-- |
   | A | `@` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
   | AAAA | `@` | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
   | CNAME | `www` | `braidandhall.github.io` |

3. In the repository **Settings > Pages**, set the custom domain to `braidandhall.uk`, wait for the DNS check, then tick
   **Enforce HTTPS** once the certificate is issued.
4. Verify: `node scripts/check-live.mjs https://braidandhall.uk`.

## Checks

`npm run check` walks the real `dist/` output and fails on: missing or conflicting noindex; a crawl-blocking robots.txt or
a sitemap advertised in robots.txt, or a sitemap that misses a built page or lists anything else; wrong canonical URLs, titles or descriptions (too long, at about 60 and 155 characters, or duplicated), heading order, landmarks or skip link; missing link-preview tags, a PNG or JPEG other than the two approved ones, or structured data that does not parse, lacks the business fields or the five areas, or carries a telephone, address or placeholder; the five areas named anywhere except the structured data and the one visible line on About and Contact (hidden text, keyword blocks, a keywords meta); images without alt text or
dimensions; broken links or anchors; mixed content and any third-party host; brand misspellings, the brand line, all six
leadership names and titles; extra portraits or portrait metadata; credentials or private source files; confidential or
unapproved-claim terms; a malformed enquiry form; the Home Detailing section not sitting straight after the homepage hero,
the name "Home Detailing" written any other way, or visualisation wording that implies every design is shown before
commitment; and a worked example on How We Work that is not labelled fictional, states no VAT basis, or whose stage payment
does not reconcile with its change approval. The term lists are at the top of `scripts/check-dist.mjs`.

`node scripts/check-live.mjs <origin>` runs read-only checks against a deployed site (status codes, noindex in each live
head, a real HTTP 404, robots, redirects).

## Rolling back

Every deploy is a workflow run on `main`. To restore an earlier version, either revert the offending commit
(`git revert <sha>` and push) or open **Actions > Build and deploy**, choose the last good run and **Re-run all jobs**.
The first release is commit `099528d` (workflow run 46205013600); it has no earlier deployment, so to take the site down entirely, unpublish Pages in **Settings > Pages**.

## Turning indexing on later

Only on Lex's explicit written instruction, and not before the company is registered at Companies House and the real
company number, registered address and ICO number have replaced the placeholders. The steps are in
[`docs/HANDOVER.md`](docs/HANDOVER.md#switching-indexing-on); `grep -rn SWITCH-ON src scripts public` finds each place to change. The
sitemap, structured data, share image and touch icon are already built and checked, so switching on is a small change.
Until then, leave it alone.
