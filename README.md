# Wirt’s Folly

Wirt has a stall at the edge of Tristram and a debt to Ogden. Adventurers bring up enchanted gear from beneath the cathedral. You work Wirt’s buy counter, check their goods against Cain’s Codex and decide what to buy, haggle over, refuse or report.

The caravan pays for clean goods at dusk. You have seven nights to earn 3,000 gold in rent. The first six mornings each add a rule. On the seventh, the Assessor returns for the final audit.

## Play

Open `index.html` in a browser, or serve the directory with `python3 -m http.server`. All artwork and fonts are included in the checkout.

Choose **Learn the trade** to practice at Wirt’s counter, inspect a relic at Cain’s workbench, fulfill a town promise, bid at Midnight Auction, or explore charters and the Chronicle. Choose any lesson in any order. **Begin campaign** opens the seven-night story. The **Rulebook** button or **B** opens the rules, Cain’s Codex and your Ledger. Press **Escape** to close the book.

Choose **Unique items** on the title screen to browse all 90 uniques from the original Diablo. At the counter, tap a gold item name to see its recorded powers and Wirt’s appraisal. A real Butcher’s Cleaver has +10 Strength, deals 4–24 damage and has a maximum durability of 10. Starting on Day 2, a forger may offer a familiar relic with the wrong inscription. Report it and select the offending line to earn the bounty.

Progress saves in your browser under `fence-demo-2`, the same key used by the original game. Practice uses a separate till and auction purse. Completed lessons are marked in the lesson menu. Saves belong to the browser and site address where you played.

## The rules

| Day | Rule | What breaks it |
| --- | --- | --- |
| 1 | Known goods | A base or word that isn't in the Codex |
| 2 | Name matches nature | An unexplained effect, a second prefix or suffix, or a unique with powers outside its Codex entry |
| 3 | Right range, right gear | A value outside its word's range, or a word on gear it never appears on |
| 4 | One mark, one item | A mark that's already in your Ledger, which means the item is a copy |
| 5 | Licensed finders | An item deeper than the seller's license tier (stolen), or an expired license |
| 6 | Wear tells the truth | Durability at 0 or above its max, or a max that doesn't match the Codex |

Report a fake and point at the part that breaks the rule to earn 60g, or 100g for stolen goods. Catches in a row multiply the bounty, up to ×3. The caravan pays full appraisal for clean goods at dusk. Blue gear is worth its base plus each word. Gold uniques have individual appraisals scaled to the seven-day economy. The Assessor seizes dirty goods and gives you a citation. Three citations close your counter. From Day 5, Nib buys items out the back for 60% of the appraisal, and each item he takes raises the risk of a raid.

The full design, with every table, formula and balance result, is in [docs/DESIGN.md](docs/DESIGN.md).

## Layout

- `index.html` holds the game engine, interface and original counter lesson. The apprenticeship menu and its four additional lessons live in the `training*.js` files. The engine sits between the `/*ENGINE*/` and `/*END*/` markers.
- `unique-items.js` contains the 90 classic item records. Each has a matching inventory painting in `img/uniques/`.
- `img/` contains the title illustration, the stall, Wirt and the visiting traders, equipment and interface art.
- `fonts/` contains the typefaces and their licenses.
- `tests/` holds the engine checks and the browser playthroughs.
- `docs/DESIGN.md` is the design document.

## Tests

`node tests/engine.test.js` checks that the script parses. It then generates 23,100 sellers and confirms each fake breaks exactly one rule, with its tell visible on the item. Finally it plays 2,000 weeks for each of five bot players and prints the balance numbers.

`node tests/uniques.test.js` checks all 90 items, their art, fixed and rolled powers, stock rotation, copied marks, bounties and caravan payouts.

The browser tests use Python Playwright (`pip install playwright`, then `playwright install chromium`). To use a browser you already have, set `CHROME=/path/to/chrome`. Screenshots go to `shots/`.

- `python3 tests/ui_tutorial.py` plays the tutorial the way a player would and tries wrong moves along the way. It also checks that your saved week survives.
- `python3 tests/ui_week.py` plays a full week at phone and laptop sizes.
- `python3 tests/ui_late.py` covers Day 5 licenses, Nib's back room and the Day 7 morning, using generated saves.
- `python3 tests/ui_fit.py` checks that the desk never needs scrolling, across 66 sellers and six screen sizes.
- `python3 tests/ui_ios_home_screen.py` checks the status bar, counter and rulebook with simulated iPhone safe areas and rotation.
- `python3 tests/ui_uniques.py` searches the register, buys and resumes a unique, sells it to the caravan and identifies a forged six-power item on phone and desktop.

## Hosting on GitHub Pages

The game is a static site, so GitHub Pages can serve it as it is. Go to **Settings → Pages → Deploy from a branch** and pick `main` with the root folder.

## Credits

Wirt’s Folly is an unofficial fan game inspired by the original *Diablo* (1996). Diablo and its characters belong to Blizzard Entertainment.

The title scene, stall, character portraits and equipment illustrations were made for this game with OpenAI’s image model. Cinzel, Alegreya Sans, IM Fell English and UnifrakturMaguntia are distributed under the SIL Open Font License. Each family’s license is in `fonts/`.

The unique catalog follows the original item table and Jarulf’s records of in-game effects and quest rewards. [Retail item table](https://github.com/diasurgical/devilution/blob/b30d45557f8f6f2610e7da6782c56bf624a8e926/Source/itemdat.cpp#L502) · [Jarulf’s Guide, unique items](https://wheybags.gitlab.io/jarulfs-guide/#properties-of-unique-items)
