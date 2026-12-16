# Braid & Hall: business cards

> **Proposal, awaiting Lex's approval.** Cards for the five people with a number (Lex Sobrinho, Marcin Weglicki, Peter
> Szalai, Zoltan Szalai, Thiago Wondrak) use the "Stacked capitals" logo Lex chose on 2026-12-16. Nothing here is served
> by the website.

One two-sided card per person, 85 x 55 mm (standard UK size), built from the brand kit: the logo, colours and fonts in
[`../social/`](../social/README.md) (artwork code) and `public/fonts/`. See [`../logo/README.md`](../logo/README.md)
for the lockups and their minimum sizes.

## The design

| Side | Design |
| :-- | :-- |
| **Front** | Pearl. Name in Baskervville, title in tracked Inter capitals in the bronze text colour (the way the site sets an eyebrow). A fine bronze ground line runs edge to edge. Below it: mobile, email and web address in Inter, with the compact mark (the italic ampersand between two short bronze rules) at the right, 15 mm wide, the ampersand on the last line's baseline. |
| **Back** | Ink, flooded to the edge. The stacked lockup (BRAID, the ampersand between two bronze rules, HALL, then HOME RENOVATIONS & BESPOKE DETAILING) in pearl and bronze, centred, 48 mm wide. |

Sizes on the back, measured from the drawn outlines by the generator: BRAID's capitals 7.76 mm tall, the descriptor's
capitals 1.45 mm (about 5.7 pt type), and 8.1 mm from the lockup to the nearest edge. 48 mm is the widest the lockup can go
and still keep its clear space (one BRAID cap height) above and below on a 55 mm card; the logo's own minimum is 45 mm.

- **Name and title** are read from [`src/data/leadership.ts`](../../src/data/leadership.ts), the same list the website's
  Leadership Team uses, so a card cannot disagree with the site. Change a title there and rebuild.
- **Email** is the first name at `braidandhall.uk`, for example `zoltan@braidandhall.uk`.
- **Phone number** comes from `contacts.local.json` (below). Numbers are shown as supplied.
- No address, company number, social handle, award or accreditation is on the card. None is approved for use yet.

## Files

For each person the generator writes `out/<name>/` (or `samples/<name>/` with `--samples`), including a short
`PRINTING.txt` that says which file to send, for whoever takes the folder to a printer.

### Which file to send

Most UK printers want the same thing: a PDF at 85 x 55 mm with 3 mm bleed, preferably CMYK. Crop marks are optional. Every
PDF is vector with the text outlined, and each page carries a TrimBox (the finished card) and a BleedBox (the card plus
3 mm), so the printer's software knows where to cut.

| The printer... | Send |
| :-- | :-- |
| Has no special requirements (most online and high-street printers) | `<name>-print-cmyk.pdf`: front and back, CMYK, 3 mm bleed |
| Asks for crop marks | `<name>-print-cmyk-crop-marks.pdf`: the same, with crop marks outside the bleed (page 105 x 75 mm) |
| Wants each side as a separate upload | `<name>-front-cmyk.pdf` and `<name>-back-cmyk.pdf` |
| Is printing on cream or natural card | `<name>-print-cmyk-natural-stock.pdf`: the cream (pearl) is not printed, so the card's own colour shows. On the back, the lettering knocks out to the bare card |
| Asks for RGB, or prefers to do its own colour conversion | `<name>-print-rgb.pdf` |
| Only takes images | `<name>-front-bleed.jpg` and `<name>-back-bleed.jpg`: 91 x 61 mm with bleed at 600 dpi (2150 x 1441 px), RGB |

MOO is the common exception: its standard card is 84 x 55 mm, 1 mm narrower. Check the fit in MOO's upload preview
(nothing important is within 5 mm of the edge), or make an 84 mm version if MOO is the printer.

### Other files

| File | What it is |
| :-- | :-- |
| `<name>-front.svg`, `<name>-back.svg` | Design masters, with bleed, for a design tool. A hidden `guides` layer marks the trim (magenta) and the 5 mm safe zone (cyan). 1 unit = 1 pt. RGB. |
| `<name>-front.png`, `<name>-back.png` | Proofs cut to the trim, 600 dpi (2008 x 1299 px). For looking at, not for print. |
| `<name>-preview.png` | Both sides on a neutral surface. For looking at, not for print. |

### Colour

| Colour | sRGB | CMYK (used in the CMYK files) |
| :-- | :-- | :-- |
| Navy (ink) | `#202D38` | 86 / 68 / 48 / 49 (251% total ink) |
| Cream (pearl) | `#F5F1E9` | 4 / 4 / 6 / 0 |
| Bronze (rules) | `#997A52` | 31 / 44 / 72 / 11 |
| Bronze text (titles) | `#6E5530` | 36 / 51 / 85 / 34 |

The CMYK builds were converted from the sRGB values with Apple's Generic CMYK Profile (the only press profile on the
machine that made them; relative colorimetric) and rounded. They are sensible, not certified: a printer working to FOGRA39
or FOGRA29 would land close but not identical. The cream carries no black so it does not print grey, and the navy stays
under the 300% ink limit for uncoated card. Crop marks are in registration colour. Change a build in `CMYK` in
`generate.mjs` if a printer or proof says so.

## Making the cards

Needs Node 22.18 or newer (it reads the TypeScript data file directly).

```bash
(cd brand/social && npm ci) && (cd brand/cards && npm ci)
cp brand/cards/contacts.example.json brand/cards/contacts.local.json   # then put the real numbers in it
cd brand/cards
node generate.mjs            # every person who has a number
node generate.mjs lex peter  # only these first names
node generate.mjs --samples  # the same designs with dummy numbers, into samples/ (this is the one that is committed)
```

The build stops with an error if:

- any text or logo falls inside the 5 mm safe zone, or text comes within 6 mm of the compact mark;
- the stacked lockup is narrower than 45 mm, closer to the edge than its clear space, or its descriptor's capitals are
  under 1.3 mm tall; or the compact mark is narrower than 12 mm;
- any wording on a card contains "extension" (the old descriptor);
- an SVG contains live text, or a PNG is not the size it should be.

It prints the measured sizes for each card. A person with no number is skipped and named in the output.

## The numbers stay out of the repository

The repository is public, and no phone number is approved for publication on the site (see `docs/HANDOVER.md`, action
7). So `contacts.local.json` and the whole `out/` folder are in `.gitignore`: the real numbers, and every file that shows
them, stay on the machine that made them. Do not force-add anything from `out/`. Send the PDFs to the printer directly.

What is committed instead:

- `contacts.example.json`, with dummy numbers (`+44 7000 0000nn`).
- `samples/`, the same cards rendered from those dummy numbers (`node generate.mjs --samples`), so the designs are in the
  repository and can be reviewed or reprinted from. `--samples` stops with an error if `contacts.example.json` holds
  anything but a dummy number.

The sample cards do show each person's work email (first name at `braidandhall.uk`) and their title from the site, which
are not secret but are not yet approved for publication either (action 7 covers emails as well as numbers).

## Printing notes

- Ask for a printed proof before a full run. The back is a solid navy flood with small light lettering (the descriptor
  is about 5.7 pt), which is where a press shows its limits.
- A heavy uncoated card (400 gsm or more) suits the design. The cream front prints as a light tint, which can look
  slightly grainy on uncoated stock; on a cream or natural card, use the natural-stock PDF instead.
- The bronze ground line is 0.5 pt. Do not thin it.
- The one-colour logo files in `../logo/` are the ones to use if the cards are ever foiled or letterpressed.

## Open items

- Lex to approve the design, then order a printed proof before a full run.
- Izabela Westfal is on the website's Leadership Team but has no number here, so no card is made for her. Add her number
  to `contacts.local.json` (and a dummy to `contacts.example.json`) and rebuild.
