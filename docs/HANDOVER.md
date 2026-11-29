# Handover: outstanding actions

Owners: **Lex** (site owner) or **Build** (whoever maintains this repository).

## State of play

- Repository: https://github.com/braidandhall/braidandhall.github.io (public; the organisation is on GitHub's Free plan, where Pages requires a public repository).
- Deployment: GitHub Actions to Pages, from `main` only.
- Domain: `braidandhall.uk` is verified in GitHub and set as the Pages custom domain. DNS (A, AAAA, `www` CNAME, verification TXT) is in place and correct on both nameservers and public resolvers.
- HTTPS: GitHub issues the certificate for `braidandhall.uk` automatically after the DNS check passes. **Enforce HTTPS** is switched on once the certificate exists.
- Enquiry form: live. `FORMSPREE_ENDPOINT` is set as a repository variable. The form has a subject selector (project enquiry, privacy request, partnership or referral, general question, something else).
- Privacy policy: confirmed by Lex. Office address: 48 West George Street, 2nd Floor, Glasgow, G2 1BP, Scotland.
- Coverage wording: all of Scotland.
- Every page is `noindex`. Indexing stays off until Lex explicitly asks for it.

## Actions

| # | Owner | Action | Status |
| :-- | :-- | :-- | :-- |
| 1 | Build | Enforce HTTPS once GitHub has issued the certificate, then run `node scripts/check-live.mjs https://braidandhall.uk`. | Waiting for the certificate. |
| 2 | Lex | In Formspree, link and verify the recipient inbox and select it as the form's target email. Confirm the form is activated. | Not verified from here. |
| 3 | Lex + Build | One production test submission with dummy data from the live site, then separately confirm the email reached the inbox. Optionally then set Formspree "Restrict to domain" to `braidandhall.uk` and repeat. | **Inbox delivery not yet verified.** |
| 4 | Lex | **Company registration number.** Set `companyNumber` in `src/data/site.ts`. Until then a visible "[to be added]" placeholder appears in the footer and the privacy policy, and the build warns. | Placeholder in place. |
| 5 | Lex | **Izabela Westfal's photo.** The file was not found in the working folder or nearby (Desktop, Downloads, Documents). Add it to the working folder; Build will crop it 4:5, strip all metadata, re-encode to WebP and publish it on her card. Confirm she has approved it for the website. | Waiting for the file. Her card uses the placeholder tile meanwhile. |
| 6 | Lex | Review wording drafted from the brief: the five stage descriptions, change-record and milestone-evidence steps, FAQ answers, budget definitions, form budget bands (`src/data/enquiry-options.ts`), the "leading AI-assisted visualisation tools" claim on Project Examples, and the privacy policy's lawful-basis, retention and international-transfer paragraphs (drafted on Lex's confirmation; worth a quick check against Formspree's own terms). | Awaiting review. |
| 7 | Lex | Case studies, testimonials, memberships, accreditations, warranty terms, a public phone number or email: supply and approve before any are published. `scripts/check-dist.mjs` blocks a list of unapproved-claim terms until they are removed from its guard list. | Not yet supplied. |

## Imagery rule

The hero and project examples are original drawings. No stock or third-party photographs of buildings are used or allowed
(`ALLOWED_RASTER` in `scripts/check-dist.mjs` enforces this). Photographs of Braid & Hall's own completed work, with the
homeowner's permission, can replace the drawings later; record each in `docs/IMAGE-SOURCES.md`.
