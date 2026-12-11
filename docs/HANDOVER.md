# Handover: outstanding actions

Owners: **Lex** (site owner) or **Build** (whoever maintains this repository).

## State of play

- Repository: https://github.com/braidandhall/braidandhall.github.io (public; the organisation is on GitHub's Free plan, where Pages requires a public repository).
- Deployment: GitHub Actions to Pages, from `main` only.
- Domain: `braidandhall.uk` is verified in GitHub and set as the Pages custom domain. DNS (A, AAAA, `www` CNAME, verification TXT) is in place and correct on both nameservers and public resolvers.
- HTTPS: live. Let's Encrypt certificate for `braidandhall.uk` and `www.braidandhall.uk`, issued 29 November 2026, expires 27 February 2027 (GitHub renews it automatically). **Enforce HTTPS** is on. `node scripts/check-live.mjs https://braidandhall.uk` passes 53/53. The first issuance stalled for about 45 minutes; clearing and re-adding the custom domain in Pages settings restarted it and it was issued within a minute.
- Enquiry form: live. Lex confirmed that a manual test from the site arrived in the configured Formspree recipient inbox. `FORMSPREE_ENDPOINT` is set as a repository variable. The form has a subject selector (project enquiry, privacy request, partnership or referral, general question, something else).
- Privacy policy: a new notice covering the website, the client portal and work in homes went live on 11 December 2026 (PR 26), on Lex's instruction, with staging dummy values (`XXXX`, `YYYY`) for the company number, registered address and ICO registration number (see action 8). The previous version, dated 29 November 2026, covered the website only. Office address: 48 West George Street, 2nd Floor, Glasgow, G2 1BP, Scotland.
- Coverage wording: just "Scotland", decided by Lex on 29 November 2026 (it had said "all of Scotland" since commit `ae689e3`, which replaced Edinburgh and the Lothians). No region, criteria or distance is stated anywhere. See "Coverage decision" below.
- Every page is `noindex`. Indexing stays off until Lex explicitly asks for it.

## Actions

| # | Owner | Action | Status |
| :-- | :-- | :-- | :-- |
| 1 | Build | Enforce HTTPS and run the live checks. | **Done.** |
| 2 | Lex | Verify delivery from the live enquiry form to the configured recipient inbox. | **Done.** Lex received a manual test. |
| 3 | Lex | Follow up on the earlier dummy test that Formspree filed as spam. | **Closed.** The subsequent manual test reached the inbox. |
| 4 | Lex | **Company registration number.** Set `companyNumber` in `src/data/site.ts`. Until then a visible "[to be added]" placeholder appears in the footer, and the build warns. (The new privacy notice has its own bracketed placeholders; see action 8.) | Placeholder in place. |
| 5 | Lex | **Izabela Westfal's photo.** Published on her card (4:5 WebP, all metadata stripped). The source file's Content Credentials record it as generated with ChatGPT (`gpt-image`) on 2026-11-28. Lex was told this and decided on 2026-11-29 to keep it published (see `docs/IMAGE-SOURCES.md`). | **Decided: keep.** Izabela's own approval for website use remains Lex's to hold. |
| 6 | Lex | Review wording drafted from the brief: the five stage descriptions, change-record and milestone-evidence steps, FAQ answers, budget definitions, form budget bands (`src/data/enquiry-options.ts`), the design-stage wording on Project Examples and Services (what the design service includes, and that its fee is agreed in writing first), and the privacy policy's lawful-basis, retention and international-transfer paragraphs (drafted on Lex's confirmation; worth a quick check against Formspree's own terms). | Awaiting review. |
| 7 | Lex | Case studies, testimonials, memberships, accreditations, warranty terms, a public phone number or email: supply and approve before any are published. `scripts/check-dist.mjs` blocks a list of unapproved-claim terms until they are removed from its guard list. | Not yet supplied. (`privacy@braidandhall.uk` is now published on the privacy notice.) |
| 8 | Lex | **Privacy notice: replace the dummy values.** The new notice (website, client portal, work in homes) is live at https://braidandhall.uk/privacy/ in `src/pages/privacy.astro`. On Lex's instruction (11 December 2026) it went live showing `XXXX` (company number and ICO registration number) and `YYYY` (registered address) in "Who we are"; the build warns while they remain. Replace them there by hand with the real company number, registered address and ICO registration number, and set `lastUpdated` in `src/data/site.ts` to the date of the change. The footer's separate "[to be added]" company number (`companyNumber`) also needs setting. The notice says Braid & Hall is registered in Scotland and with the ICO, which is not true until it is. | Live with dummy values; waiting on Lex for the real ones. |
| 9 | Lex | **Privacy notice: Stripe's emails.** Confirm whether Stripe emails payers receipts or reminders. The notice currently includes "If Stripe emails you a receipt when you pay, it comes from Stripe." Remove that sentence only if Stripe never emails payers. | Lex answered "yes or unsure" on 11 December 2026, so the sentence stays. Revisit if Stripe is confirmed never to email payers. |
| 10 | Lex | **Privacy notice: Formspree's safeguard and its no-JavaScript page.** Formspree's confirmation page (shown when the form is sent with JavaScript off) shows a Google reCAPTCHA and also loads Google Tag Manager/Analytics, Google Ads (doubleclick), Cloudflare Insights, Amplitude and PostHog, which are Formspree's own choices. The notice covers it in one sentence plus a Google (reCAPTCHA) row in the providers table. Check that wording, and the Formspree transfer-safeguard paragraph, with whoever advises on data protection. | Waiting on Lex. |

## Walkthrough video

The Projects page now carries a 30 second silent video, `public/video/illustrative-interior-walkthrough.mp4`: an invented
kitchen and living extension, shown wireframe, then white model, then fully lit, inside a generic mock 3D editor. It is
original and computer-generated, labelled on the page and in the video as not a Braid & Hall project, and described in
text for people who cannot watch it. Source and re-render steps are in `video-source/README.md`.

For Lex to decide: whether to keep it as a placeholder until real project walkthroughs exist. The old "made with leading
AI-assisted visualisation tools" sentence has gone. The page now says only that some 3D views and walkthroughs are produced
with AI-assisted tools, in a secondary line. This video was made with AI assistance and a code-built 3D scene, not with a
commercial visualisation package.

## Home Detailing revision (29 November 2026)

What a homeowner can now see, page by page:

- **Homepage.** A "Home Detailing by Braid & Hall" section sits straight after the hero and ahead of the two service
  routes. It pairs the name with "home extensions and renovations", lists the three promises, and shows a labelled
  "Illustrative example" excerpt of the sample weekly update (Change 01, first-fix wiring for four additional socket
  points, +£480 excluding VAT, no programme effect, awaiting approval). "See a sample project update" deep-links to that update on How We Work. "Discuss your project"
  is untouched as the main action.
- **How We Work.** New "What Home Detailing looks like in practice" table (before the build, during, when scope changes,
  before a stage payment, at handover). The old three templates became one linked, fictional worked example in the
  same `#examples` section: a timeline, then (1) scope and quote extract with agreed scope, provisional allowance and
  excluded work visibly different, (2) week 6 update with Change 01 awaiting approval, (3) the written Change 01
  approval, (4) the Milestone 2 stage payment record. The money reconciles: £12,000 agreed milestone + £480 approved
  change = £12,480 example amount due, all excluding VAT, with the change carried into one invoice only. (The scope of
  Change 01 was corrected in the follow-up below.) Every record has a "Fictional example" label, with evidence described
  where it applies. The figures are computed from one data object, so they cannot drift apart.
- **Project Examples.** The rear kitchen extension brief gained "A detail worth getting right": where new glazing meets
  the original stone, with the design decision, why, the intended finish, an original drawing (`JunctionDetail.astro`)
  and three named checks against a (fictional) detail D-04. The same check appears in the stage payment record. The brief
  links to the worked example.
- **Services, homepage, Projects, How We Work.** Visualisation wording now says drawings, 3D views and walkthroughs are
  provided where the agreed design service includes them, and help you decide before you approve the construction scope. The
  claims "see it before you commit", "every design", and "leading AI-assisted visualisation tools" are gone, and
  `check-dist` fails if they return. AI-assisted production is one secondary line on Projects.

Checks run: `npm run verify` (passes; only the two known company-number warnings); a negative test of the new checks
against seven deliberately broken copies of the build (all caught); axe-core (WCAG 2.2 AA plus best practice) on the
homepage, How We Work, Projects and Services at 375, 768 and desktop widths with no violations; no horizontal overflow at
375 or 768 px; keyboard focus visible and the sample update link working from the keyboard; the contact form built with a
dummy endpoint (`check-dist` reports it READY) and submitted once to the local mock. **No live test enquiry was sent.**

### Follow-up: Change 01 corrected to first fix only (29 November 2026)

A live audit found that the fictional change approval priced "supply and fit" of four sockets, while the Milestone 2
record charged the full £480 against a photograph of cabling only. The example now keeps the work priced, approved,
completed, evidenced and invoiced identical.

**Charging approach used: the £480 is a first-fix-only change, kept in Milestone 2, so £12,480 stands.**

- **Change 01: first-fix wiring for four additional socket points.** Supply and install the cabling and back boxes for
  four additional socket points (two on the kitchen island, two on the garden wall). +£480 excluding VAT, no programme
  effect. Pending in the week 6 update, approved by the homeowner in week 7 before the work starts.
- **Where second fix sits.** Final socket fittings, connection and testing are second fix, after Milestone 2. The
  scope extract now has an agreed-scope line "Electrical second fix and testing" (charged at Milestone 3) and an excluded
  line "Extra socket points requested later". The four extra points' second fix is excluded from the £480, is priced and
  agreed separately in writing before it is instructed, and is charged once, at Milestone 3. No second-fix amount is
  invented in the example.
- **Evidence for both parts.** The written approval names the agreed locations (marked on the electrical layout issued
  with it) and the evidence at completion; the Milestone 2 line asks for dated photographs of the cabling and back boxes
  at all four locations, taken before they were covered. The evidence is described as illustrative.
- **Duplicate charges.** The stage payment record lists second fix under "Not in this milestone" and says Change 01 is
  charged in this milestone only; its second-fix work is charged once, at Milestone 3. The generic change-control copy
  now says approved changes are charged once, in the milestone where the changed work is completed and evidenced.
- **One source.** The title, figures and scope text live in `workedExample`, `changeTitle` and `exampleFigures` in
  `src/data/content.ts`, so the homepage preview, scope extract, timeline, week 6 update, written approval and
  milestone record cannot drift. `scripts/check-dist.mjs` now checks the shared title in all four places, the
  first-fix scope, the second-fix exclusion and separate agreement, the evidence, the "Not in this milestone" block, the
  week 6 pending versus week 7 approval, the reconciliation (12000 + 480 = 12480, exactly three amounts) and rejects
  the old "socket outlets" wording anywhere on the site. Twelve deliberately broken copies of the build were all caught.
- Anchors are unchanged (`#examples`, `#example-scope`, `#example-weekly-update`, `#example-change`, `#example-payment`,
  `/projects/#glazing-stone-detail`, `/projects/#rear-kitchen-extension`), and the glazing-to-stone check is still linked.

Launch items checked in this follow-up: **no confirmed information was supplied for any of them**, so wording, data and
the placeholder are unchanged. H1 has since been decided (see "Coverage decision"); the rest remain open as H2 to H5 below and in the first-case-study list.

### Coverage decision (29 November 2026)

Lex decided coverage should read as just **Scotland**, kept vague. Applied everywhere it appeared:

- Homepage hero eyebrow and lead, Services lead and meta description, About lead, "Where we work" and meta description,
  homepage meta description: "across Scotland" is now "in Scotland", and the hero eyebrow is the single word "Scotland".
- Footer: "Serving all of Scotland." is now the single word "Scotland". The Privacy policy already said "serving Scotland"
  and is unchanged. The office address line (Glasgow, Scotland) is unchanged.
- No core areas, distances or criteria for far-away projects are stated, and the enquiry form still asks for a project
  postcode or area, so the team can say yes or no case by case. The About page keeps its line inviting people to ask
  if they are unsure their location suits.
- `check-dist` now fails if "all of Scotland", "across Scotland", "throughout Scotland" or "nationwide" returns, until
  Lex approves region-level wording. It still rejects Edinburgh and Lothians wording.

### Depends on Lex

| # | Item | Why it is open |
| :-- | :-- | :-- |
| H1 | **Coverage.** Decided: the word "Scotland" only, kept deliberately vague. | **Done** on 29 November 2026. See "Coverage decision". |
| H2 | **Company number and appointments.** A search of the public Companies House register on 2026-11-29 found no company called Braid & Hall (only unrelated names), so no number was added and `companyNumber` in `src/data/site.ts` is still `null`. | The "[to be added]" placeholder stays in the footer and the privacy page until Lex supplies the registered name, number and officers. **Skipped for now, on Lex's instruction.** |
| H3 | **Design service and fee wording.** The copy says what the design service includes, and what it costs, is agreed in writing before design work starts. | Drafted from the existing "appointments confirmed in writing" wording. Confirm it matches the real design service and how its fee is set. **On hold: Lex is consulting the other directors.** Wording unchanged. |
| H4 | **Worked example facts.** Check the Milestone 2 scope, the 10 week timeline, what the engineer inspects and when, and that a first-fix-only change with its second fix charged separately at Milestone 3 is how Braid & Hall would run it. | Fictional, but a homeowner will read it as the way Braid & Hall works. Edit `workedExample` in `src/data/content.ts`; the checker will flag a total that no longer reconciles. **On hold: Lex is consulting the other directors.** Wording unchanged. |
| H5 | **Real detail drawing D-04.** Swap the invented reference and drawing for a real one when a project permits. | The current drawing is original and labelled illustrative. |

### First case study: the material needed

No approved real material has been supplied, so none is published and `hasApprovedCaseStudies` stays `false`. For the
first case study, built around one specific construction detail, send:

1. The drawing or brief for that detail, and which project and house it is for.
2. Photographs of the work in progress and of the finished junction, each dated, in the order drawing, work in progress,
   finished work.
3. Written permission from the homeowner to publish the images and to describe the project, plus confirmation that
   Braid & Hall (or the photographer) holds the right to publish them.
4. The actual role of each team member on that job. Work completed before Braid & Hall formed is credited to the person and
   the role they held.
5. Approved facts for anything named: client, project, testimonial, accreditation or guarantee. Leave out what cannot be
   evidenced.

New photographs also need adding to `ALLOWED_RASTER` in `scripts/check-dist.mjs` and a row in `docs/IMAGE-SOURCES.md`.

## Imagery rule

The hero and project examples are original drawings, and the one video is an original generated model. No stock or
third-party photographs or footage of buildings are used or allowed (`ALLOWED_RASTER` and `ALLOWED_VIDEO` in
`scripts/check-dist.mjs` enforce this). Photographs of Braid & Hall's own completed work, with the
homeowner's permission, can replace the drawings later; record each in `docs/IMAGE-SOURCES.md`.

## Known quirk

For a short time after Enforce HTTPS was switched on, some GitHub edge caches still served the old redirect for
`http://www.braidandhall.uk/...` (to `http://braidandhall.uk/...`, then on to https: two hops instead of one). It clears
by itself once the cached redirect expires. `https://www...` and `http://braidandhall.uk/...` always redirect in a single hop.

## Formspree spam filter

Formspree keeps submissions that its filter classes as spam in a separate **Spam** tab and does **not** email them. Real
enquiries can occasionally be caught, so check the Spam tab regularly, at least while the form is new, and mark genuine
ones as **Not spam**. Obvious test data (dummy `example.com` addresses, "test" messages) is the most likely to be flagged.
The form already includes Formspree's honeypot field (`_gotcha`), which stays empty for people.
