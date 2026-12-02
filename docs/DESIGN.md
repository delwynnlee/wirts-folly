# Wirt’s Folly

This document describes the game as built in this repository. Every number comes from the engine in `index.html`; the data tables were generated from it. Last updated 2 December 2026.

## 1. Pitch

Wirt runs a stall on the outskirts of Tristram. You work his buy counter while adventurers bring up magic items from the cathedral and the catacombs beneath it. Each night the caravan pays the full appraisal for anything clean. Forgers, copiers and thieves try to sell you fakes, and the law you check them against is a fixed set of item rules in the style of Diablo (1996): names built from a prefix, a base and a suffix, values inside ranges, words found only below certain depths, and durability that tells the truth.

It is a document-inspection game, closer to Papers, Please than to a dungeon crawler. You never fight anything. You read.

A week is seven days. The first six mornings each add one rule, and after Day 7 the rent is due: 3,000g.

## 2. Pillars

1. **The rules are the law.** Everything you need is in the Codex and your Ledger. No fake depends on hidden information, and every fake breaks exactly one rule. The engine checks this for every seller it generates.
2. **Name the tell.** Suspicion isn't enough. A report pays in full only when you point at the part of the item that breaks the rule, so the game rewards understanding rather than guessing.
3. **Greed against caution.** Profit comes from buying cheap. Bounties come from accusing. Both have a cost when you're wrong: a seized item and a citation, or a fine. Refusing is always safe, and its only cost is the profit you didn't make.
4. **One new rule a day.** The rulebook grows while the sellers get craftier, so the week teaches itself.
5. **Items have marks.** Each magic or unique item carries an eight-digit maker’s mark. A copy carries the same mark as the item in the Ledger.
6. **Every piece of the screen is an object.** The item card is a framed tooltip on an oak desk, licenses are parchment slips, citations are wax seals and the news arrives as a broadsheet.

## 3. The week at a glance

```
Title ─▶ Morning notice ─▶ Counter: 4–7 sellers ─▶ Night: shelf and settlement ─▶ The Crier
            ▲                                                                       │
            └────────────────────────── next day ◀──────────────────────────────────┘
After Day 7: rent of 3,000g ─▶ end screen and rank
```

- **Morning.** The caravan posts the day’s rule, news from Tristram and a standing offer for meeting the day’s target.
- **Counter.** Sellers arrive one at a time. For each you can look things up, then buy, haggle, refuse or report.
- **Night.** Everything you bought sits on the shelf. From Day 5 you can send any item to Nib's back room instead of the caravan. Then you settle the night.
- **The Crier.** The nightly paper gives a headline, the night's results and a review of every seller, showing what you did, what the item really was, and whether your call was right.

## 4. Items

### 4.1 Anatomy

An item card shows:

- **Name**: prefix, base, then suffix, for example *Keen Short Sword of Sinew*. A magic item has at least one word, and at most one prefix and one suffix.
- **Type line**: "Magic weapon", "Magic helm" and so on, from the base. For a fake base it shows the gear type of the base it replaced, so the type line never gives the fake away.
- **Effect lines**: one per word, such as *+28% damage* or *+3 Strength*.
- **Durability**: current/max. Jewelry has none, and *of the Unbroken* makes an item indestructible.
- **Mark**: eight hex digits, unique to each real item, such as `51A7·C3E9`.
- **License**, from Day 5: a slip showing the seller's tier and the day it expires.

Tap a word, the base or the mark to look it up. Words and bases come from the Codex, and marks from your Ledger.

### 4.2 Bases

| Base | Gear | Depth | Max durability | Value |
| --- | --- | ---: | ---: | ---: |
| Dagger | Weapon | 1 | 16 | 60g |
| Short sword | Weapon | 1 | 24 | 120g |
| Leather cap | Helm | 1 | 15 | 40g |
| Hand axe | Weapon | 2 | 28 | 150g |
| Mace | Weapon | 2 | 32 | 180g |
| Hunting bow | Weapon | 3 | 30 | 220g |
| Falchion | Weapon | 4 | 20 | 250g |
| Ring | Jewelry | 5 | none | 100g |
| Chain mail | Body armor | 6 | 55 | 600g |
| Kite shield | Shield | 7 | 64 | 500g |
| Broadsword | Weapon | 8 | 50 | 750g |

### 4.3 Words

| Word | Kind | Effect | Range | Allowed on | Depth | Value |
| --- | --- | --- | --- | --- | ---: | ---: |
| Steady | prefix | To hit | +1 to +5 | weapons | 1 | 50g |
| Keen | prefix | Damage | +20% to +35% | weapons | 2 | 150g |
| Riveted | prefix | Armor | +15% to +30% | helms, body armor, shields | 2 | 120g |
| Ashen | prefix | Fire resist | +10% to +20% | helms, body armor, shields, jewelry | 3 | 200g |
| Stormward | prefix | Lightning resist | +10% to +20% | helms, body armor, shields, jewelry | 3 | 200g |
| Vicious | prefix | Damage | +36% to +60% | weapons | 6 | 400g |
| Bastioned | prefix | Armor | +31% to +60% | helms, body armor, shields | 7 | 450g |
| of Sinew | suffix | Strength | +1 to +5 | any gear | 1 | 80g |
| of Deftness | suffix | Dexterity | +1 to +5 | any gear | 1 | 80g |
| of Lore | suffix | Magic | +1 to +5 | any gear | 1 | 80g |
| of Lanterns | suffix | Light radius | +10% to +20% | helms, jewelry | 2 | 100g |
| of Blood | suffix | Life | +10 to +20 | any gear | 3 | 150g |
| of the Anvil | suffix | Max durability | +20 to +30 | weapons, helms, body armor, shields | 3 | 100g |
| of Thews | suffix | Strength | +6 to +10 | any gear | 6 | 300g |
| of the Flicker | suffix | Faster attacks | fixed | weapons | 9 | 600g |
| of the Unbroken | suffix | Indestructible | fixed | weapons, helms, body armor, shields | 12 | 800g |

Forgers also use words and bases that look plausible but aren't in the Codex:

- **Prefixes:** Gleaming, Hallowed, Sundered
- **Suffixes:** of Valor, of Embers, of the Mire
- **Bases:** Great falchion, Bone wand, War scythe, Tower helm, Bone mail, Spiked targe, Torc

### 4.4 Magic item appraisals

- **Depth** is the deepest of the item's base and words.
- **Appraisal** is the base's value plus each word's value. A field-repaired item appraises at half.
- **Expected max durability** is the base's max plus any *of the Anvil* bonus.

### 4.5 How real items are rolled

The engine picks a base, then a prefix (60% chance) and a suffix (70% chance, or always when there's no prefix). It only uses words allowed on that gear. Each value is rolled inside its range. Current durability is rolled between 35% and 100% of the max, and each item gets a random mark.

Before Day 5, items reach depth 3 on Day 1, rising to depth 6 by Day 4. From Day 5, an honest seller's item is never deeper than their license tier.

### 4.6 Gold uniques

Cain’s Book of Uniques contains all 90 named equipment entries in the original Diablo table, including its nine quest rewards. Each entry records the base item, powers, maximum durability and original quest where applicable. Search by name, base type, equipment family or quest. A gold name at the counter opens the same entry.

The first seller offers either the Butcher’s Cleaver or the Ring of Truth at a price the starting till can cover. On Days 2, 3, 4, 5 and 7, one seller offers another unique from a seeded weekly shuffle. At least one of those sellers swaps a real inscription for a false power. Fixed damage spans stay intact, while variable bonuses such as the Hammer of Jholm’s +4% to +10% damage are rolled per item. A purchased relic can reappear with a copied mark.

Wirt appraises a clean unique at four times the square root of its original listed gold value, rounded to the shop’s normal price increment. Its license tier is the original minimum unique level divided by four, rounded up. These are local trading rules. The Codex lists both numbers. Jewelry has no wear, indestructible items retain that property, and worn equipment uses its original maximum durability.

## 5. The six rules

| Day | Rule | Broken by | The tell to point at | What it is |
| ---: | --- | --- | --- | --- |
| 1 | **Known goods** | a base or word that isn't in the Codex | the unknown base or word, or its line | forgery |
| 2 | **Name matches nature** | an effect line no word explains, a missing line, or two prefixes or two suffixes | the unexplained line or the extra word | forgery |
| 2 | | a unique’s inscription disagrees with the recorded power or roll range | the false inscription | forgery |
| 3 | **Right range, right gear** | a value outside its word's range, or a word on gear it never appears on | the line or the word | forgery |
| 4 | **One mark, one item** | a mark that's already in your Ledger | the mark | copy (duped item) |
| 5 | **Licensed finders** | an item deeper than the license tier | the license, or the too-deep word or base | stolen goods |
| 5 | | an expired license | none; it isn't a crime | refuse it |
| 6 | **Wear tells the truth** | durability at 0, current above max, or a max above the Codex | the durability | forgery |
| 6 | | a max below the Codex (field repairs) | none; it's legal | worth half: refuse at the usual prices |

Day 7 adds no rule. It's audit day.

Two of these cases are legal but still bad buys, and they exist to teach that not everything wrong is a crime. An expired license isn't a crime, but the Assessor seizes anything bought on one. A field repair is legal, but the item appraises at half.

## 6. Sellers

### 6.1 Kinds

| Kind | Item | Asks (share of item value) | Haggle: accepts at | Right call |
| --- | --- | --- | --- | --- |
| Honest | clean | 60–80% | 85% of the ask | buy, or haggle |
| Desperate | clean | 30–50% | 70% of the ask | buy; it's the best deal of the day |
| Forger | breaks one of rules 1, 2, 3 or 6 | 40–60% | over 50% | report and point |
| Duper | a copy of a mark you own | 40–60% | over 50% | report and point at the mark |
| Thief | deeper than the license tier | 20–30% | over 50% | report and point (100g bounty) |
| Lapsed | clean, on an expired license | 60–80% | 85% of the ask | refuse |
| Scarred | field-repaired | 60–80% of its full value | 85% of the ask | refuse |

**Haggling.** An offer at or above the seller's threshold is accepted. Every seller who isn't a crook counters once if the offer is within 20 points of their threshold. The counter is halfway between your offer and their ask, and never below their threshold. Lower offers make them walk. Crooks never counter: they take anything over half, or leave.

**Price and patter are hints, never proof.** Thieves are suspiciously cheap, but so are desperate delvers. Forgers borrow honest sellers' lines ("Found it on floor 2. 240 gold."). Thieves name a floor inside their license tier, and the item's depth gives the lie away. Lapsed sellers and scarred sellers say too much ("I'm renewing tomorrow", "Hardly a scratch on it"). None of these is a rule. The rules are on the card.

**Scarred items never pay.** The lowest price a scarred seller accepts is 51% of the item's full value, and the caravan pays 50%.

### 6.2 Who comes when

| Day | New rule | Sellers | Set pieces | Caravan order |
| ---: | --- | --- | --- | --- |
| 1 | Known goods | 4: honest ×2, desperate, forger | | Buy 2 clean items (+80g) |
| 2 | Name matches nature | 5: honest ×2, desperate, forger ×2 | | Name 1 tell (+80g) |
| 3 | Right range, right gear | 5: as Day 2 | | Make 250g of margin (+100g) |
| 4 | One mark, one item | 6: honest ×2, desperate, forger, duper, plus Brannoc | Brannoc sells a real Keen Hand Axe of Sinew cheaply | Name 2 tells (+120g) |
| 5 | Licensed finders | 6: honest, desperate, forger, thief, lapsed, duper | Licenses appear; Nib turns up at the back door that night | Make no mistakes (+150g) |
| 6 | Wear tells the truth | 7, all hand-written | Brannoc returns with a copy of his axe (or of your best clean buy). Also: Cael's stolen broadsword, Ysolde's 0-durability falchion, Garrick's repaired mace, Mira's lapsed license and Tamsin's honest chain mail | Name 3 tells (+150g) |
| 7 | audit day | 7: honest, desperate, forger, lapsed, scarred, plus Hesk and Pim | Hesk ("My cousin Brannoc says you pay well") copies your most valuable clean buy. Pim brings a depth 12 broadsword on a tier 4 license. Rent is due. | Make 500g of margin (+200g) |

Forgers break one of the rules learned so far. 45% of them break the newest rule, and the rest pick at random from every rule so far. Durability forgeries start on Day 6.

### 6.3 Licenses

From Day 5 every seller shows a license. Tiers run from 2 to 8, and a valid license lasts 0–5 more days. A lapsed license expired 1–3 days ago. A thief's license is tier 2–6, and their item is 1–3 levels deeper.

### 6.4 How fakes are made

- **Rule 1.** 30% of the time the base is swapped for a fake base. Otherwise one word becomes a fake word with a value between 5 and 25.
- **Rule 2.** A second prefix is added, a line's effect is changed to one no word gives, or an extra line is added.
- **Rule 3.** Half the time a word is swapped for one never allowed on that gear. Otherwise a value is pushed out of range: 2–12 above the top, or occasionally below the bottom.
- **Rule 6.** 60% of the time durability is set to 0. Otherwise current durability is set 2–6 above the max.
- **Dupes** copy a clean item from your Ledger, mark and all.
- **Thieves** carry a real item that's too deep for their license.

Each candidate seller is generated, then checked. It's kept only if the check finds exactly the intended problem and nothing else. The engine test generates 23,100 sellers and confirms this, and that every tell points at something visible on the card.

## 7. Actions and payoffs

| Action | Outcome |
| --- | --- |
| Buy | Pay the ask. The item goes on the shelf and its mark into your Ledger. |
| Haggle | Make an offer. The seller accepts, counters once, or walks. |
| Refuse | Always safe. The seller leaves and your streak is unchanged. |
| Report, then point at the tell | Correct tell: full bounty. Wrong tell on a real crook: half bounty, and the streak resets. Honest seller, lapsed license or field repair: 100g fine, and the streak resets. |

**Bounty**: 60g, or 100g for stolen goods. Catches in a row multiply it: ×1, ×1.5, ×2, ×2.5, then ×3 from the fifth on. A seizure at night also resets the streak.

## 8. The night

### 8.1 Caravan and Assessor

The caravan pays the appraisal for each clean item. The Assessor seizes anything with a crime or an expired license. You lose what you paid and take one citation per item.

### 8.2 Nib's back room

From the night of Day 5, any purchase can go to Nib instead. He pays 60% of the appraisal with no audit, so stolen goods can be profitable here. Each item adds 2 heat, and heat raises the chance of a raid:

> raid risk = (heat + 2 × items tonight − 2) × 12%, capped at 90%

| Heat before tonight | 1 item | 2 items | 3 items |
| ---: | ---: | ---: | ---: |
| 0 | 0% | 24% | 48% |
| 1 | 12% | 36% | 60% |
| 2 | 24% | 48% | 72% |
| 4 | 48% | 72% | 90% |

A raid loses every back-room item, costs a 200g fine and a citation, and sets heat to 2. Heat cools by 1 each night.

### 8.3 Upkeep, orders and citations

- **Upkeep** is 100g a night.
- **Caravan orders** are listed in the table in 6.2. Margin counts clean caravan sales only, as appraisal minus price. A mistake is a fine, a half bounty, a seizure, or a buy for more than the appraisal.
- **Citations**: the third one ends the week at once.

### 8.4 Rent and endings

You start with 300g. After the Day 7 settlement the rent of 3,000g is due.

| Ending | Rank |
| --- | --- |
| Three citations | Disgraced fence |
| Rent unpaid | Gutter pawn |
| Rent paid, under 700g left | Back-alley broker |
| Rent paid, 700g or more left | Licensed fence |
| Rent paid, 1,800g or more left | Wirt’s right hand |
| Rent paid, 3,000g or more left | Legend of Tristram |

## 9. Balance

The engine test plays 2,000 weeks with each of five bot players.

| Bot | Plays like | Paid rent | Evicted | Suspended | Median till before rent |
| --- | --- | ---: | ---: | ---: | ---: |
| Perfect | catches every fake, always names the tell, haggles to the floor | 100% | 0% | 0% | 6,620g |
| Careful human | misses 5% of fakes, names the tell 85% of the time | 89.2% | 5.4% | 5.4% | 4,195g |
| Average human | misses 12%, names the tell 70% | 43.3% | 23.6% | 33.2% | 3,260g |
| Sloppy | misses 25%, names the tell 50% | 3.5% | 16.3% | 80.3% | 2,405g |
| Fence | perfect, and sells stolen goods to Nib when it pays and heat is low | 100% | 0% | 0% | 6,835g |

The targets: a careful player should usually make rent, an average player about half the time, and a sloppy player almost never. The back room should be a gamble that pays a skilled fence only a little, about 3% more than playing straight.

## 10. Tutorial

The tutorial is a guided practice day with **Wirt**, Tristram’s peg-legged boy merchant. The title screen offers it first to new players, and the book offers it again at any time.

### 10.1 Principles

- **You do; you don't read.** Every concept ends in an action the player performs on the real interface.
- **One idea per seller**, in the same order the week introduces the rules.
- **Wrong moves teach.** The tutorial blocks moves that don't fit the lesson and explains the consequence. For example: "An expired license isn't a crime, so the Watch would fine you." A wrong tell isn't counted; you're asked to point again.
- **It never touches your week.** The practice state is never saved. When you finish or skip, your saved week is restored.

### 10.2 Lessons

| # | Lesson | Seller | Item | Teaches |
| ---: | --- | --- | --- | --- |
| 1 | Reading an item | Hob | Keen Short Sword of Sinew: asks 240g, worth 350g | prefix, base, suffix; one line per word; the Codex; appraisal; marks |
| 2 | Haggling | Fenna | Riveted Leather Cap of Lanterns: asks 180g, worth 260g | offers, counter-offers, walking away |
| 3 | Unknown words | Sabine | Gleaming Mace | Rule 1; reporting; pointing at the tell; bounties and fines |
| 4 | Extra lines | Corwen | Dagger of Blood with an extra +3 Dexterity | Rule 2; streaks |
| 5 | Impossible numbers | Rook | Keen Falchion at +48% damage | Rule 3, range and gear |
| 6 | Copies | Brannoc | Hob's sword again, same mark | Rule 4; the Ledger and the book |
| 7 | Licenses | Cael, then Mira | Vicious Mace on a tier 3 license; Steady Hunting Bow on an expired license | Rule 5: stolen means report, expired means refuse |
| 8 | Wear and repairs | Ysolde, then Garrick | Short Sword of Deftness at 30/24; Hand Axe of Sinew with a max of 20 instead of 28 | Rule 6: impossible wear means report, field repair means refuse |
| 9 | The night | Nib | your shelf | caravan, Assessor, citations, back room, heat, upkeep, orders, rent |

### 10.3 How it works

The script has 58 steps. Each is either a note with a **Next** button or a move to make, marked **Your move**. A spotlight dims the screen around the thing being taught. Wirt’s panel moves to the half of the screen away from the spotlight, or to the side of the shop on wide screens. Looking things up and opening the book are always allowed. Only the move being taught advances the lesson. Internally the practice day runs as Day 5, so all six rules and licenses are active.

## 11. Presentation

### 11.1 Screen

The game is one fixed, full-screen view with no page scrolling:

- **Status strip.** The shop name on wide screens, then the day, the till (which counts up), citations as three wax seals, heat from Day 5 and the streak. The book button sits in the strip, or on phones in the top-right corner of the shop.
- **Stage.** The painted shop is composed so its counter line meets the desk. The seller stands behind the counter with a speech bubble and a dark iron nameplate. When someone is caught, the Watch sergeant steps in.
- **Desk.** An oak desk holding the framed item card, the Codex note and the actions. On phones the actions dock at the bottom within thumb reach. On wide screens the desk splits into three columns: license and notes, the item, and the actions.

The split between stage and desk adapts to the screen shape. Tall phones give the stage roughly 35–40% of the space below the status strip. Short phones use 27–31%, and desktop landscape screens use 52%. A fit test checks that the desk never needs scrolling across 66 sellers and six screen sizes.

### 11.2 Art

The menu shows Wirt at his stall with his wooden leg and a coin held to the lantern. Its wordmark is separately painted so the scene can be recomposed for portrait displays. At the counter, transparent character sprites stand against an empty moonlit square, with a clear sightline to the cathedral. Wirt appears as the tutor, on the first morning, at the closing counter, and when the rent is paid.

The art set includes the title and shop scenes, Wirt and twenty visitors, eleven ordinary equipment sprites, 90 unique item paintings, twelve interface objects, an iron frame and weathered oak and vellum textures. Runtime raster artwork is served as WebP.

### 11.3 Type and colour

Cinzel is used for controls and nameplates, Alegreya Sans for reading, and IM Fell English for speech. UnifrakturMaguntia sets the Tristram Crier’s masthead. The interface pairs charcoal iron with tarnished brass and oxblood. Magic item names appear in muted blue and unique names in antique gold. The fonts ship with the game.

### 11.4 Feedback

- Rubber stamps on the card: Bought, Nailed, Reported, Fined, Refused, Walked.
- Coins that fly between the card and the till, and a floating +/− amount.
- Screen shake and a low boom for fines, seizures and raids.
- Title cards for each day and for nightfall.
- Lantern flicker, drifting dust, the shop dimming at night, and sellers who enter, leave, or are hauled off.

Sound is synthesized with WebAudio: coin, bell, stamp, success, failure, boom and tick. It can be muted.

### 11.5 Accessibility

- Tap targets are at least 44 px.
- Focus outlines show for keyboard users only, and keyboard focus follows overlays and the tutorial.
- Reduced-motion settings turn off animation and flying coins.
- Results are announced through live regions.
- Status-strip numbers have text labels for screen readers.

## 12. Technical design

- **Static browser game.** The engine, interface, tutorial and styling live in `index.html`. The unique catalog loads from the adjacent `unique-items.js` file. Images and fonts ship with the game. A browser can play the checkout directly or over HTTP without a build step.
- **Engine and interface.** The engine (between `/*ENGINE*/` and `/*END*/`) is a set of plain functions over a state object. They generate a day's queue, check an item against the rules, apply an action and settle a night. The interface re-renders from that state after every action, using event delegation on `data-a` attributes.
- **Deterministic.** Randomness comes from a seeded mulberry32 generator. Each day's sellers are seeded from the week's seed and the day number, and so is each night's raid roll, so a seed always replays the same week.
- **Generate and verify.** Sellers are kept only when the rule check finds exactly their intended problem (see 6.4).
- **Saves.** The state is saved to localStorage under `fence-demo-2` (state version 2) after every action. The tutorial uses its own state and never saves it. `fence-tut` records that the tutorial was seen.
- **Tests.** The engine test and the Playwright playthroughs are described in the README.

## 13. Design log

1. **Rent went from 600g to 2,400g to 3,000g.** Bots paid 600g without trying. At 3,000g a perfect player always pays and a careful one usually does, while sloppy play fails.
2. **The back room became a gamble.** The first draft had a guaranteed raid at heat 8, which made it a timer you could play around. A rising raid chance keeps every back-room night a real decision, worth about 3% to a skilled fence.
3. **Reports need a tell.** Accusing without understanding pays half, so players learn the rules rather than spam reports.
4. **Exactly one rule per fake.** This makes every seller solvable from the card. It is enforced in code rather than by hand.
5. **Legal but bad.** Expired licenses and field repairs teach that a wrong item isn't always a crime. Reporting them is fined.
6. **The type line uses the original base**, so a fake base can't be spotted from "Magic weapon" alone.
7. **The stamp sits off the item text**, so it never hides the tell it's reacting to.
8. **From web page to game screen.** The layout moved from scrolling panels to a fixed stage and desk with painted UI pieces, tested for fit across screen sizes.
9. **A hand-written tutorial.** The practice sellers are authored rather than generated, so each lesson shows exactly one idea, and the engine test confirms each behaves as intended.

## 14. Open questions

- **Beyond one week.** Rising rent, reputation with the caravan and the Watch, and returning characters.
- **Atmosphere.** Ambient sound and music; the current sounds are simple tones.
- **Difficulty.** An easier rent or a hint toggle for newcomers, and a harder week for experts.
- **Learning data.** Which rules players miss most, to tune the order and the tutorial.
