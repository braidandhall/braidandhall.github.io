# Braid & Hall: logo concepts (exploration)

Seven proposals for a new logo, drawn beside the current one on `out/concepts-sheet.png`. They use only the approved
colours and the site's own typefaces (all text is outlined). Nothing in this folder is served by the website.

**Chosen by Lex on 2026-12-16: concept 3, "Stacked capitals"** (`out/concept-3-stacked-capitals.svg`): BRAID over HALL in
tracked Baskervville capitals, the italic ampersand between two bronze rules, and the descriptor beneath. The logo and
social asset sets in `../logo/` and `../social/` are rebuilt around it. The other six are kept here as a record.

| # | Concept |
| :-- | :-- |
| 0 | The previous logo, shown for comparison (approved 2026-12-13, now superseded) |
| 1 | B & H monogram |
| 2 | Braided rule |
| 3 | **Stacked capitals (chosen)** |
| 4 | Dimension line |
| 5 | Arch |
| 6 | Elevation |
| 7 | Roundel |

## Do not regenerate `out/`

`out/` is a record of the choice and was drawn before the logo sets were rebuilt. `generate.mjs` calls the shared
lockup functions and the descriptor text in `../social/lib/art.mjs`, which now draw the NEW logo. Running it again would
redraw tile 0 (it would no longer show the previous logo), the lockups in tiles 5 and 6 and the monogram in tile 7, and
would change the descriptor in tiles 2, 3, 4, 5, 6 and 7. To reproduce the original sheet, check out the commit that
added this folder.

The descriptor drawn in these tiles reads HOME EXTENSIONS & RENOVATIONS. After the choice, Lex changed it to HOME
RENOVATIONS & BESPOKE DETAILING to match the website, so the rebuilt logo files differ from tile 3 in that one line.
