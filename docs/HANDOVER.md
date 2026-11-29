# Handover: outstanding actions

Owners: **Lex** (site owner) or **Build** (whoever maintains this repository).

## State of play

- Repository: https://github.com/braidandhall/braidandhall.github.io (public; the organisation is on GitHub's Free plan, where Pages requires a public repository).
- Deployment: GitHub Actions to Pages, from `main` only.
- Domain: `braidandhall.uk` is verified in GitHub and set as the Pages custom domain. DNS (A, AAAA, `www` CNAME, verification TXT) is in place and correct on both nameservers and public resolvers.
- HTTPS: live. Let's Encrypt certificate for `braidandhall.uk` and `www.braidandhall.uk`, issued 29 November 2026, expires 27 February 2027 (GitHub renews it automatically). **Enforce HTTPS** is on. `node scripts/check-live.mjs https://braidandhall.uk` passes 53/53. The first issuance stalled for about 45 minutes; clearing and re-adding the custom domain in Pages settings restarted it and it was issued within a minute.
- Enquiry form: live. `FORMSPREE_ENDPOINT` is set as a repository variable. The form has a subject selector (project enquiry, privacy request, partnership or referral, general question, something else).
- Privacy policy: confirmed by Lex. Office address: 48 West George Street, 2nd Floor, Glasgow, G2 1BP, Scotland.
- Coverage wording: all of Scotland.
- Every page is `noindex`. Indexing stays off until Lex explicitly asks for it.

## Actions

| # | Owner | Action | Status |
| :-- | :-- | :-- | :-- |
| 1 | Build | Enforce HTTPS and run the live checks. | **Done.** |
| 2 | Lex | In Formspree, link and verify the recipient inbox and select it as the form's target email. Confirm the form is activated. | Not verified from here. |
| 3 | Lex | **Spam folder.** The 29 November test ("TEST - website launch check", a dummy `example.com` address) was accepted by Formspree (HTTP 200, `ok: true`) but filed in Formspree's **Spam** tab, so no email was sent. In Formspree: open the form's Submissions, Spam tab, mark the test as **Not spam**, then send a realistic test yourself from a real browser or phone using your own details. If a realistic submission still lands in Spam, note exactly what you entered and check the form's spam-protection settings. Then optionally set "Restrict to domain" to `braidandhall.uk`. | Form works. **Real-world delivery not yet confirmed.** |
| 4 | Lex | **Company registration number.** Set `companyNumber` in `src/data/site.ts`. Until then a visible "[to be added]" placeholder appears in the footer and the privacy policy, and the build warns. | Placeholder in place. |
| 5 | Lex | **Izabela Westfal's photo.** Published on her card (4:5 WebP, all metadata stripped). The source file's Content Credentials record it as generated with ChatGPT (`gpt-image`) on 2026-11-28. Lex was told this and decided on 2026-11-29 to keep it published (see `docs/IMAGE-SOURCES.md`). | **Decided: keep.** Izabela's own approval for website use remains Lex's to hold. |
| 6 | Lex | Review wording drafted from the brief: the five stage descriptions, change-record and milestone-evidence steps, FAQ answers, budget definitions, form budget bands (`src/data/enquiry-options.ts`), the "leading AI-assisted visualisation tools" claim on Project Examples, and the privacy policy's lawful-basis, retention and international-transfer paragraphs (drafted on Lex's confirmation; worth a quick check against Formspree's own terms). | Awaiting review. |
| 7 | Lex | Case studies, testimonials, memberships, accreditations, warranty terms, a public phone number or email: supply and approve before any are published. `scripts/check-dist.mjs` blocks a list of unapproved-claim terms until they are removed from its guard list. | Not yet supplied. |

## Walkthrough video

The Projects page now carries a 30 second silent video, `public/video/illustrative-interior-walkthrough.mp4`: an invented
kitchen and living extension, shown wireframe, then white model, then fully lit, inside a generic mock 3D editor. It is
original and computer-generated, labelled on the page and in the video as not a Braid & Hall project, and described in
text for people who cannot watch it. Source and re-render steps are in `video-source/README.md`.

For Lex to decide: whether to keep it as a placeholder until real project walkthroughs exist, and whether the existing
"leading AI-assisted visualisation tools" wording (action 6) still describes how Braid & Hall will make these. This video
was made with AI assistance and a code-built 3D scene, not with a commercial visualisation package.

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
