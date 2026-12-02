// Five repeatable lots, settled by the same auctioneer as the live sale.
const TrainingAuction = (() => {
  const consignments = [
    {id:"ring-of-truth", name:"Ring of Truth", rival:"Nib", bidder:1, quote:240, price:40, limit:90, quality:1,
      paper:"An old caravan seal hangs from Pepin’s wrapping.",
      fitting:"A bright patch circles the worn maker’s device.",
      reading:"The device is genuine. A second hand lifted it to repair the band."},
    {id:"butchers-cleaver", name:"The Butcher’s Cleaver", rival:"Brannoc", bidder:2, quote:250, price:45, limit:185, quality:0,
      paper:"The slaughterhouse tally is still wet. The blood on the handle is dry.",
      fitting:"Two matching pits run round opposite faces of the device.",
      reading:"A flaw repeats in the mould. This cleaver is a casting."},
    {id:"undead-crown", name:"The Undead Crown", rival:"Brannoc", bidder:2, quote:265, price:45, limit:125, quality:2,
      paper:"A water-stained inventory lists a crown from Leoric’s tomb.",
      fitting:"A scratch crosses the setting and maker’s device in one stroke.",
      reading:"The device and its setting have aged together. The crown is intact."},
    {id:"optic-amulet", name:"Optic Amulet", rival:"Sister Ysolde", bidder:0, quote:275, price:45, limit:110, quality:0,
      paper:"A caravan witness signed the scrap. The date is missing.",
      fitting:"The shallow device lifts clear of the grime when the silver turns.",
      reading:"A mould flaw repeats on both sides. This amulet is a casting."},
    {id:"griswolds-edge", name:"Griswold’s Edge", rival:"Nib", bidder:1, quote:290, price:55, limit:115, quality:2,
      paper:"Griswold’s old thumbprint marks a receipt for the blade.",
      fitting:"Fine wear runs unbroken from the device onto the guard.",
      reading:"The original guard and its device share the same wear. The blade is intact."}
  ];
  const qualityNames = ["a casting", "a restored original", "an intact original"];
  const gold = value => value.toLocaleString("en") + "g";
  const signed = value => (value < 0 ? "−" : "+") + gold(Math.abs(value));
  function start() {
    return {
      lots:consignments.map(c => ({
        rival:c.bidder, quote:c.quote, price:c.price, limit:c.limit, quality:c.quality,
        raises:0, tested:false, result:null
      })),
      index:0, purse:300, best:0, complete:false
    };
  }
  function moves(s) {
    const lot = s.lots[s.index];
    if (!lot) return ["finish"];
    if (lot.result) return ["next"];
    if (s.index === 0) return [lot.raises && !lot.tested ? "test" : "bid"];
    if (s.index === 1) return ["pass"];
    return ["bid", "pass", "test"].filter(action =>
      (action !== "bid" || s.purse >= lot.price + 15) &&
      (action !== "test" || (!lot.tested && s.purse >= 20))
    );
  }
  function guidance(s, lot) {
    if (s.index === 0) {
      if (!lot.raises) return "Wirt sets 300g on the table. “This purse belongs to the auction. My shop till stays locked. Nib opens at 40g. Raise him by 15g and watch his hands.”";
      if (!lot.tested) return "Nib counters at 90g. As he turns the ring, the setting catches the light. That second clue costs you nothing. Pay 20g for the loupe to settle its condition.";
      return "The repair will fetch 150g. Nib has scratched out his tally. A 105g bid still leaves a margin, even after your 20g inspection.";
    }
    if (s.index === 1) return "“I saw him pour that one,” whispers Wirt. A casting fetches 40g. Brannoc wants 60g for the next bid. Let him have it.";
    if (lot.tested) return "The loupe has settled the condition. Compare the return with the next bid before you raise again.";
    if (lot.raises) return "The rival has countered. Read the setting alongside the papers, inspect it with the loupe, or let the rival keep the risk.";
    return "Wirt tips his chair back. “Your purse now.” The papers offer a clue. An intact relic earns the full quote, a repair about 63%, and a casting about 16%.";
  }
  function button(action, label, primary=false) {
    return `<button type="button" class="btn${primary ? " gold" : ""}" data-a="drill" data-do="${action}">${label}</button>`;
  }
  function view(s) {
    const lot = s.lots[s.index];
    if (!lot) {
      const won = s.lots.filter(l => l.result?.won).length;
      return `<section class="drill-card"><img class="drill-art" src="img/u-purse.webp" alt=""><h3>The books close</h3><p>You took ${won} of five lots. From the opening 300g, your practice purse ended at <strong>${gold(s.purse)}</strong> (${signed(s.purse-300)}).</p><p class="drill-note">The live auction records your best closing purse after the fifth lot. These were practice coins. Your live auction and best purse are safe.</p><div class="drill-options">${button("finish","Finish auction practice",true)}</div></section>`;
    }
    const c = consignments[s.index];
    const result = lot.result;
    const earned = MidnightAuction.returnValue(lot);
    const delta = (result?.won ? earned-result.paid : 0) - (lot.tested ? 20 : 0);
    const offers = ["casting", "repair", "intact"].map((name, quality) =>
      `${name} ${gold(MidnightAuction.returnValue({...lot,quality}))}`
    ).join(" · ");
    const evidence = lot.tested ? c.reading : c.paper + (lot.raises ? " " + c.fitting : "");
    const feedback = result
      ? `<p class="drill-result">${result.won ? `Sold for ${gold(result.paid)}. The buyer pays you ${gold(earned)} immediately.` : `${c.rival} keeps the lot.`} The appraiser certifies ${qualityNames[lot.quality]}. Your return on this lot is <strong>${signed(delta)}</strong>${lot.tested ? ", including the 20g loupe fee" : ""}.</p>`
      : `<p><strong>${lot.tested ? "Loupe reading" : lot.raises ? "Papers and setting" : "Seller’s papers"}</strong> · ${evidence}</p><p class="drill-note">${guidance(s,lot)}</p>`;
    const labels = {bid:"Bid "+gold(lot.price+15), test:"Use loupe · 20g", pass:"Pass the lot", next:s.index===4 ? "Close the books" : "Unwrap next lot"};
    return `<section class="drill-card"><img class="drill-art" src="img/uniques/${c.id}.webp" alt=""><p>Lot ${s.index+1} of 5 · Purse <strong>${gold(s.purse)}</strong></p><h3>${c.name}</h3><p>Buyer’s offers · ${offers}</p>${!result ? `<p><strong>${c.rival}</strong> stands at ${gold(lot.price)}.</p>` : ""}${feedback}<div class="drill-options">${moves(s).map((action,i)=>button(action,labels[action],i===0)).join("")}</div></section>`;
  }
  function act(s, action) {
    if (s.complete || !moves(s).includes(action)) return;
    if (action === "finish") { s.complete = true; return; }
    return MidnightAuction.takeTurn(s, action);
  }
  return {start, view, act};
})();
