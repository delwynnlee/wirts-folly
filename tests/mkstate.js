// Plays a week with a perfect bot up to the morning of a given day and prints the saved state as JSON.
// node tests/mkstate.js [index.html] [day] [seed]
const fs = require("fs");
const src = fs.readFileSync(process.argv[2] || require("path").join(__dirname, "..", "index.html"), "utf8");
const day = +process.argv[3] || 5, seed = +process.argv[4] || 777;
const eng = src.split("/*ENGINE*/")[1].split("/*END*/")[0];
const E = {};
new Function("E", eng + ";Object.assign(E,{act,settle,arrive,morning,appr,queue,TAKE});")(E);
const S = {v: 2, seed, day: 1, ph: "morning", till: 300, cit: 0, heat: 0, nib: false, ledger: [], q: E.queue(1, seed, []), qi: 0, buys: [], night: null, news: "", settled: false,
  st: {bounty: 0, caught: 0, seized: 0, wrong: 0, back: 0, orders: 0}, streak: 0, best: 0, dn: {nail: 0, wrong: 0, half: 0}, fx: [], ui: {looked: true}, look: null, ctr: null, acc: false, err: "", end: "", anim: true, sure: false, copied: false};
while (S.day < day) {
  for (S.qi = 0; S.qi < S.q.length; S.qi++) {
    E.arrive(S);
    const c = S.q[S.qi], cr = c.v.find(x => x.c), lg = c.v.find(x => !x.c);
    if (cr) E.act(S, "accuse", cr.f[0]);
    else if (lg && lg.r == 5) E.act(S, "refuse");
    else if (c.ask <= E.appr(c) && c.ask <= S.till) E.act(S, "buy");
    else E.act(S, "refuse");
  }
  if (S.day == 5) S.nib = true;
  E.settle(S);
  if (S.end) break;
  E.morning(S);
}
S.fx = [];
process.stdout.write(JSON.stringify(S));
