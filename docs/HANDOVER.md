# Handover: outstanding actions

Status at first release. Owners: **Lex** (site owner) or **Build** (whoever maintains this repository).

## State of play

- Repository: https://github.com/braidandhall/braidandhall.github.io (public; the organisation is on GitHub's Free plan, where Pages requires a public repository).
- Deployment: GitHub Actions to Pages, from `main` only. First release commit `099528d`.
- Custom domain `braidandhall.uk` is set in the repository's Pages settings. HTTPS cannot be enforced until DNS points at GitHub and the certificate is issued.
- Every page is `noindex`. Indexing stays off until Lex explicitly asks for it.

## DNS values recorded before cutover

| Item | Value found on 2026-11-28 |
| :-- | :-- |
| Registrar | 123-Reg (domain registered 2026-11-28) |
| Authoritative nameservers | `ns05.domaincontrol.com`, `ns06.domaincontrol.com` |
| `@` A | `13.248.213.45`, `76.223.67.189` (registrar placeholder page, HTTP only) |
| `@` AAAA, MX, TXT, CAA | none |
| `www` CNAME | `braidandhall.uk.` |

The placeholder A records and the `www` CNAME conflict with GitHub Pages and must be replaced. There are no mail or verification records to preserve.

## Actions

| # | Owner | Action | Why it is blocked |
| :-- | :-- | :-- | :-- |
| 1 | Lex | **Verify the domain.** GitHub organisation `braidandhall` > Settings > Pages > Add a domain > `braidandhall.uk`. Copy the TXT challenge. At 123 Reg (Domain > DNS) add a TXT record, host `_github-pages-challenge-braidandhall`, value exactly as GitHub shows. Return to GitHub and select Verify. Keep the record afterwards. | The challenge is only issued in the signed-in GitHub UI. The available token cannot create it, and no authorised 123 Reg access was provided. |
| 2 | Lex | **Point the domain at GitHub Pages.** At 123 Reg replace the `@` A records and the `www` CNAME with the records in the README (four A, four AAAA, `www` CNAME to `braidandhall.github.io`). | No authorised 123 Reg access. |
| 3 | Build | After DNS resolves: `node scripts/check-live.mjs https://braidandhall.uk`. | Needs step 2. |
| 4 | Lex | In repository Settings > Pages, tick **Enforce HTTPS** once the certificate is issued (usually within an hour of DNS resolving). If it stalls, check for a CAA record (none exists today) and for conflicting web records. | Needs step 2. |
| 5 | Lex | Create the Formspree form. Add its endpoint as repository variable `FORMSPREE_ENDPOINT` (`https://formspree.io/f/<FORM_ID>`) and re-run the workflow. In Formspree, link and verify the recipient inbox and select it as the form's target email. | Form and endpoint not yet supplied. Until then the contact page shows an honest "not open yet" state. |
| 6 | Lex + Build | After step 5: one production test submission with dummy data from the live site, then separately confirm the email arrived in the inbox. Optionally set Formspree "Restrict to domain" to `braidandhall.uk` and repeat the test. | **Inbox delivery is not yet verified.** Provider acceptance and mailbox delivery are separate checks. |
| 7 | Lex | **Privacy notice.** Confirm the items marked "To be confirmed" in `src/pages/privacy.astro` (controller identity and address, lawful basis, retention period, transfer safeguards, privacy contact) before live enquiries open. Then set `confirmedByOwner` to `true` and replace the placeholders. Also confirm the short privacy notice beside the submit button. | Details must come from Lex. |
| 8 | Lex | **Hero and project imagery.** The hero and project examples are original drawings labelled "Illustrative project image". No stock or third-party photographs of buildings will be used. When you have photographs of Braid & Hall's own completed work and the homeowner's permission, supply them and they will replace the drawings (record the permission in `docs/IMAGE-SOURCES.md`). | No project photography supplied yet. |
| 9 | Lex | Review wording that describes how the firm works and was drafted from the brief: the five stage descriptions, change-record and milestone-evidence steps, FAQ answers, budget definitions, and the budget bands in the enquiry form (`src/data/enquiry-options.ts`). Confirm each reflects real practice and the bands suit the business. | Only Lex can confirm business practice. |
| 10 | Lex | Case studies, testimonials, memberships, accreditations, warranty terms, a contact address or phone number: supply and approve before any are published. `scripts/check-dist.mjs` blocks a list of unapproved-claim terms until they are removed from its guard list. | Not yet supplied or approved. |

## Not needed

- Izabela Westfal's portrait: deliberately not published. Only Lex's portrait is used; the other five directors have placeholder tiles.
