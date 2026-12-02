# The Fence

A browser game about running the buy counter for dungeon loot in the town of Marrowgate. Delvers bring you magic items, and you decide what to buy, what to haggle over and who to report to the Watch. The item rules work like Diablo's (1996): every name is built from a prefix, a base item and a suffix, and each word has a value range, a depth and the gear it can appear on. Forgers, copiers and thieves break those rules. Catching them is the game.

You have seven days to make 3,000g rent. Each morning adds one new rule.

## Play

Open `index.html` in a browser. There's no build step. You can also serve the folder with `python3 -m http.server` and go to http://localhost:8000.

New players should start with **Learn the trade** on the title screen. It's a guided practice day with Old Vell, the counter's previous owner, and it takes about six minutes. You can replay it any time from the book in the top-right corner.

Progress saves in your browser (localStorage key `fence-demo-2`). The tutorial never touches your saved week.

## The rules

| Day | Rule | What breaks it |
| --- | --- | --- |
| 1 | Known goods | A base or word that isn't in the Codex |
| 2 | Name matches nature | More effect lines than words, or two prefixes or two suffixes |
| 3 | Right range, right gear | A value outside its word's range, or a word on gear it never appears on |
| 4 | One mark, one item | A mark that's already in your Ledger, which means the item is a copy |
| 5 | Licensed finders | An item deeper than the seller's license tier (stolen), or an expired license |
| 6 | Wear tells the truth | Durability at 0 or above its max, or a max that doesn't match the Codex |

Report a fake and point at the part that breaks the rule (the tell) to earn a bounty: 60g, or 100g for stolen goods. Catches in a row multiply the bounty, up to ×3. Each night the Guild caravan pays the full appraisal (the base's value plus each word's value) for clean goods. The Assessor seizes anything dirty and gives you a citation, and three citations close your counter. From Day 5, Nib buys items out the back for 60% of the appraisal, with no audit, but every item he takes raises the risk of a raid.

The full design, with every table, formula and balance result, is in [docs/DESIGN.md](docs/DESIGN.md).

## Layout

- `index.html` holds the whole game. The engine sits between the `/*ENGINE*/` and `/*END*/` markers: items, sellers, rule checks and the nightly settlement. The interface and the tutorial come after it.
- `img/` holds the painted art as WebP: the shop, seller portraits, item icons and UI pieces.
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

- The art was generated with OpenAI's image model through OpenRouter, then keyed and cut into sprites.
- Fonts come from Google Fonts: Cinzel, Alegreya Sans, IM Fell English and UnifrakturMaguntia.
- The item rules are inspired by Diablo (1996). This project isn't affiliated with Blizzard Entertainment.
