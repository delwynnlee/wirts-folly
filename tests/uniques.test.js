const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const engine = require("./engine-source")();
const E = new Function(engine + ";return {UNIQUE_ITEMS, uniques, uniqueItem, iname, value, depth, check, rng, stockUnique, queue, arrive, act, settle, review, dupeOf};")();
const random = E.rng(1996);
const all = E.UNIQUE_ITEMS;
const art = path.join(__dirname, "..", "img", "uniques");
assert.equal(all.length, 90);
assert.equal(E.uniques.size, all.length);
assert.deepEqual(fs.readdirSync(art).sort(), all.map(u => u.id + ".webp").sort());

const cleaver = E.uniques.get("butchers-cleaver");
const ring = E.uniques.get("ring-of-truth");
assert.deepEqual(cleaver.powers, ["+10 Strength", "4–24 damage", "Durability 10"]);
assert.deepEqual(ring.powers, ["+10 Life", "Damage taken reduced by 1", "+10% to all resistances"]);
assert.equal(E.uniques.get("stormshield").maxDur, -1);
assert.equal(E.uniques.get("stormshield").powers.length, 5);

for (const u of all) {
  assert.equal(fs.readFileSync(path.join(art, u.id + ".webp")).toString("ascii", 8, 12), "WEBP");
  const it = E.uniqueItem(u, random, "00000001");
  assert.equal(E.iname(it), u.name);
  assert.equal(it.l.length, u.powers.length);
  assert.ok(E.value(it) > 0);
  assert.ok(E.depth(it) >= 1 && E.depth(it) <= 8);
  if (u.maxDur > 0) assert.equal(it.d[1], u.maxDur);
  else assert.equal(it.d, u.maxDur === 0 ? null : "ind");
  assert.deepEqual(E.check(it, {tier: E.depth(it), exp: 7}, 5, []), []);
  const entry = {it, k: it.k, v: [], day: 1, who: "Hob"};
  const copy = E.dupeOf([entry], "Brannoc", "brannoc", "Fresh off floor three.", 8);
  assert.deepEqual(E.check(copy.it, copy.lic, 6, [entry]).map(v => v.f), [["k"]]);
  const fake = E.uniqueItem(u, random, "00000002", true);
  const verdict = E.check(fake, null, 2, []);
  assert.equal(verdict.length, 1);
  assert.equal(verdict[0].r, 2);
  assert.equal(verdict[0].c, 1);
  assert.equal(verdict[0].f.length, 1);
  assert.match(verdict[0].f[0], /^l[0-5]$/);
}

const hammer = E.uniques.get("hammer-of-jholm");
const rolls = new Set();
for (let i = 0; i < 200; i++) {
  const it = E.uniqueItem(hammer, random, "00000003");
  rolls.add(it.l.find(p => /^\+\d+% damage$/.test(p)));
  assert.deepEqual(E.check(it, null, 2, []), []);
}
assert.deepEqual([...rolls].sort(), [4,5,6,7,8,9,10].map(n => `+${n}% damage`).sort());
const worn = E.uniqueItem(cleaver, random, "00000004");
worn.d = [4, 8];
assert.ok(E.check(worn, null, 6, [])[0].scar);
assert.ok(E.check(E.uniqueItem(hammer, random, "00000005"), {tier: 0, exp: 7}, 5, [])[0].stolen);

// Exercise the same daily stock selection used by the game with both seller slots available.
const seen = {honest: new Set(), forger: new Set()};
for (let seed = 1; seed <= 1400; seed++) {
  let fakes = 0;
  for (const day of [1,2,3,4,5,7]) {
    const sellers = ["forger","honest"].map(kind => ({kind, it: {k: "A0000010"}}));
    const q = E.stockUnique(sellers, day, seed);
    const seller = q.find(c => c.it.unique);
    const unchanged = JSON.stringify(q);
    assert.equal(JSON.stringify(E.stockUnique(q, day, seed)), unchanged);
    if (day === 1) {
      assert.equal(q[0], seller);
      assert.equal(seller.kind, "honest");
      assert.ok([cleaver.id,ring.id].includes(seller.it.unique));
      assert.ok(seller.ask <= 300);
    }
    if (seller.kind === "forger") fakes++;
    seen[seller.kind].add(seller.it.unique);
  }
  assert.ok(fakes >= 1);
}
assert.equal(seen.honest.size, 90);
assert.equal(seen.forger.size, 90);
assert.deepEqual(E.queue(1, 1996, []), E.queue(1, 1996, []));

function counter(forged) {
  const it = E.uniqueItem(cleaver, random, "00000006", forged);
  return {day: 2, till: 300, ledger: [], buys: [], fx: [], heat: 0, cit: 0, st: {caught:0, bounty:0, wrong:0, seized:0, orders:0},
    dn: {nail:0, wrong:0, half:0}, streak:0, best:0, qi:0, q:[{it, name:"Hob", ask:100, val:E.value(it), kind:forged?"forger":"honest"}]};
}
for (const forged of [false,true]) {
  const s = counter(forged);
  E.arrive(s);
  E.act(s, "buy");
  assert.equal(s.ledger[0].it.unique, cleaver.id);
  E.settle(s);
  assert.equal(s.cit, forged ? 1 : 0);
  assert.equal(s.till, forged ? 100 : 340);
  assert.equal(E.review(s)[0].item, cleaver.name);
  const report = counter(forged);
  E.arrive(report);
  E.act(report, "accuse", forged ? report.q[0].v[0].f[0] : "u");
  assert.equal(report.q[0].done.act, forged ? "nailed" : "fined");
  assert.equal(report.till, forged ? 360 : 200);
}
console.log("Verified all 90 unique items and images, rolled powers, genuine and forged stock, copies, licenses, wear, reports and nightly appraisals.");
