# Wirt’s Folly

Wirt has a stall at the edge of Tristram and a debt to Ogden. Adventurers bring up enchanted gear from beneath the cathedral. You work Wirt’s buy counter, check their goods against Cain’s Codex and decide what to buy, haggle over, refuse or report.

The caravan pays for clean goods at dusk. You have seven nights to earn 3,000 gold in rent. The first six mornings each add a rule. On the seventh, the Assessor returns for the final audit.

## Play

Open `index.html` in a browser, or serve the directory with `python3 -m http.server`. All artwork and fonts are included in the checkout.

Choose **Learn the trade** for a guided practice day with Wirt, or **Begin the week** to open the stall. The **Rulebook** button or **B** opens the rules, Cain’s Codex and your Ledger. Press **Escape** to close the book.

Progress saves in your browser under `fence-demo-2`, the same key used by the original game. Practice uses its own till and restores your week when you leave. Saves belong to the browser and site address where you played.

## The rules

| Day | Rule | What breaks it |
| --- | --- | --- |
| 1 | Known goods | A base or word that isn't in the Codex |
| 2 | Name matches nature | More effect lines than words, or two prefixes or two suffixes |
| 3 | Right range, right gear | A value outside its word's range, or a word on gear it never appears on |
| 4 | One mark, one item | A mark that's already in your Ledger, which means the item is a copy |
| 5 | Licensed finders | An item deeper than the seller's license tier (stolen), or an expired license |
| 6 | Wear tells the truth | Durability at 0 or above its max, or a max that doesn't match the Codex |

Report a fake and point at the part that breaks the rule (the tell) to earn a bounty: 60g, or 100g for stolen goods. Catches in a row multiply the bounty, up to ×3. Each night the caravan pays the full appraisal (the base's value plus each word's value) for clean goods. The Assessor seizes anything dirty and gives you a citation, and three citations close your counter. From Day 5, Nib buys items out the back for 60% of the appraisal, with no audit, but every item he takes raises the risk of a raid.

The full design, with every table, formula and balance result, is in [docs/DESIGN.md](docs/DESIGN.md).

## Layout

- `index.html` holds the whole game. The engine sits between the `/*ENGINE*/` and `/*END*/` markers: items, sellers, rule checks and the nightly settlement. The interface and the tutorial come after it.
- `img/` contains the title illustration, the stall, Wirt and the visiting traders, equipment and interface art.
- `fonts/` contains the typefaces and their licenses.
- `tests/` holds the engine checks and the browser playthroughs.
- `docs/DESIGN.md` is the design document.

## Tests

`node tests/engine.test.js` checks that the script parses. It then generates 23,100 sellers and confirms each fake breaks exactly one rule, with its tell visible on the item. Finally it plays 2,000 weeks for each of five bot players and prints the balance numbers.

The browser tests use Python Playwright (`pip install playwright`, then `playwright install chromium`). To use a browser you already have, set `CHROME=/path/to/chrome`. Screenshots go to `shots/`.

- `python3 tests/ui_tutorial.py` plays the tutorial the way a player would and tries wrong moves along the way. It also checks that your saved week survives.
- `python3 tests/ui_week.py` plays a full week at phone and laptop sizes.
- `python3 tests/ui_late.py` covers Day 5 licenses, Nib's back room and the Day 7 morning, using generated saves.
- `python3 tests/ui_fit.py` checks that the desk never needs scrolling, across 66 sellers and six screen sizes.

## Hosting on GitHub Pages

The game is a static site, so GitHub Pages can serve it as it is. Go to **Settings → Pages → Deploy from a branch** and pick `main` with the root folder.

## Credits

Wirt’s Folly is an unofficial fan game inspired by the original *Diablo* (1996). Diablo and its characters belong to Blizzard Entertainment.

The title scene, stall, character portraits and equipment illustrations were made for this game with OpenAI’s image model. Cinzel, Alegreya Sans, IM Fell English and UnifrakturMaguntia are distributed under the SIL Open Font License. Each family’s license is in `fonts/`.
