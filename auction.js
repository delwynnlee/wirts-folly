// Nib's after-hours auction keeps its own purse and can be left between bids.
const MidnightAuction = (() => {
  const key = 'wirt-midnight-auction-1';
  const records = [
    ['butchers-cleaver', 'A hook at the haft still holds a scrap of bloody apron.', 'An Ashwood buyer has set aside', 'the old slaughterhouse'],
    ['undead-crown', 'The metal under the velvet is cold enough to blister.', 'A collector of royal effects offers', 'Leoric’s tomb'],
    ['optic-amulet', 'Someone has stitched the jeweller’s eyes shut on the maker’s stamp.', 'A blind scholar promises', 'the Halls of the Blind'],
    ['ring-of-truth', 'The band smells of well water and bitter herbs.', 'Pepin can raise', 'the poisoned well'],
    ['harlequin-crest', 'Under the lining, a tavern token rattles against a bell.', 'Ogden’s old patron offers', 'the Tavern of the Rising Sun'],
    ['griswolds-edge', 'The wrapping is a smith’s glove, still warm at the fingertips.', 'A smith across the pass will pay', 'the Anvil of Fury'],
    ['veil-of-steel', 'The visor has been tied down with a strip of a knight’s shroud.', 'A knight of Westmarch has pledged', 'Lachdanan’s vigil'],
    ['arkaines-valor', 'The rings come away red on your fingers.', 'A pilgrim’s order will pay', 'the Blood Pedestal']
  ];
  const rivals = [
    ['Sister Ysolde', 'ysolde', 'She reads the old inventories before she touches her purse.'],
    ['Nib', 'nib', 'He raises in handfuls. Watch when he starts counting single coins.'],
    ['Brannoc', 'brannoc', 'Show him a weapon or a crown and he forgets what he meant to spend.']
  ];
  const qualities = [
    {name:'a casting', rate:.16, test:'Under the loupe, the maker’s device repeats a flaw from the mould. The piece is a casting.'},
    {name:'a restored original', rate:.63, test:'The maker’s device is genuine. A second hand has lifted and reset it during a repair.'},
    {name:'an intact original', rate:1, test:'The old device and its setting have aged together. The original mounting is intact.'}
  ];
  // Each observation changes the odds. A fresh receipt can accompany old goods.
  const papers = [
    ['The seller’s tally is still tacky. Even the receipt smells of this morning’s ink.', 'The caravan seal is clear, but Cain cannot place the scribe who signed it.'],
    ['The tally broke across the date. A caravan witness has signed the surviving half.', 'Two names have been crossed out on the wrapping. Only the third can be read.'],
    ['A water-stained inventory from Tristram names a piece like this one.', 'An old caravan seal hangs from the wrapping, with a thumbprint worn smooth.']
  ];
  const fittings = [
    ['A shallow maker’s device shines under the grime. The grime wipes away in a single streak.', 'Under the lamp, identical pits run round opposite sides of the device.'],
    ['A dark old maker’s device sits on a brighter patch. The join has been worked twice.', 'The setting around the device is fresh on one side and deeply worn on the other.'],
    ['The old device sits flush with its setting. Both carry the same soft wear.', 'Fine scratches cross from the device to the setting without a break.']
  ];
  const odds = {
    papers: [[.66,.23,.11],[.19,.27,.54],[.13,.20,.67]],
    fittings: [[.69,.19,.12],[.15,.69,.16],[.10,.19,.71]]
  };
  const pick = a => a[Math.floor(Math.random()*a.length)];
  function observation(table, weights) {
    const roll = Math.random(), band = roll < weights[0] ? 0 : roll < weights[0] + weights[1] ? 1 : 2;
    return {band, variant:Math.floor(Math.random()*table[band].length)};
  }
  const gold = n => n.toLocaleString('en') + 'g';
  const round = n => Math.round(n/5)*5;
  const shuffle = a => {for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  let saved;
  try { saved=JSON.parse(localStorage.getItem(key)) } catch {}
  let run=saved?.lots?.length===5 && Number.isInteger(saved.index) && saved.index>=0 && saved.index<=5 &&
    Number.isFinite(saved.purse) && saved.lots.every(l=>l && records[l.record] && rivals[l.rival] && qualities[l.quality] &&
      Number.isFinite(l.quote) && Number.isFinite(l.price) && Number.isFinite(l.limit)) ? saved : null;
  let best=Number(run?.best)||0;
  function save(){try{localStorage.setItem(key,JSON.stringify(run))}catch{}}
  function observeLot(lot){
    lot.paper = observation(papers, odds.papers[lot.quality]);
    lot.fitting = observation(fittings, odds.fittings[lot.quality]);
  }
  function rivalLimit(lot){
    const spread = Math.random() * .22, likes = [0,1,5].includes(lot.record);
    // Sister Ysolde sees the same paperwork as the player. Nib has a private reserve.
    if(lot.rival === 0) return round(lot.quote*(.32+.13*lot.paper.band+spread));
    if(lot.rival===1) return round(lot.quote*(pick([.26,.38,.58])+spread));
    return round(lot.quote*((likes ? .72 : .43) + spread));
  }
  function newSale(){
    const qualitiesForSale=shuffle([0,1,2,2,Math.floor(Math.random()*3)]);
    const lots=shuffle(records.map((_,i)=>i)).slice(0,5).map((record,i)=>{
      const quote=round(205+Math.random()*110+i*22);
      const lot={record,rival:Math.floor(Math.random()*rivals.length),quality:qualitiesForSale[i],
        quote,price:round(quote*(.10+Math.random()*.10)),raises:0,tested:false,result:null};
      observeLot(lot);
      lot.limit=rivalLimit(lot);
      return lot;
    });
    run={lots,index:0,purse:300,best};save();
  }
  function open(){
    if(!run) newSale();
    else if(run.lots.some(l=>!l.paper||!l.fitting)){
      run.lots.forEach(l=>{if(!l.paper||!l.fitting)observeLot(l)});
      save();
    }
  }
  const returnValue = lot => round(lot.quote * qualities[lot.quality].rate);
  function takeTurn(sale, action) {
    const lot = sale.lots[sale.index];
    if (!lot) return;
    if (action === 'next' && lot.result) {
      sale.index++;
      if (sale.index === sale.lots.length) sale.best = Math.max(Number(sale.best) || 0, sale.purse);
      return 'auction-bid';
    }
    if (lot.result) return;
    if (action === 'test' && !lot.tested && sale.purse >= 20) {
      lot.tested = true;
      sale.purse -= 20;
      return 'auction-test';
    }
    if (action === 'pass') {
      lot.result = {won:false, paid:0};
      return 'auction-pass';
    }
    const bid = lot.price + 15;
    if (action !== 'bid' || sale.purse < bid) return;
    if (bid >= lot.limit) {
      sale.purse += returnValue(lot) - bid;
      lot.result = {won:true, paid:bid};
      return 'auction-sold';
    }
    const jump = lot.rival === 0 ? 5 : lot.rival === 2 ? 20 : lot.raises === 0 ? 35 : 10;
    lot.price = Math.min(bid + jump, lot.limit);
    lot.raises++;
    return 'auction-bid';
  }
  function apply(action){
    if(!run)return;
    if(run.index===5){
      if(action==='again'){newSale();return 'auction-bid'}
      return;
    }
    const cue = takeTurn(run, action);
    if(cue) {best = Number(run.best) || 0; save()}
    return cue;
  }
  const button=(a,label,style='',disabled=false)=>`<button class="btn ${style}" data-a="auction-${a}" ${disabled?'disabled':''}>${label}</button>`;
  function screen(){
    open();
    let body;
    if(run.index===5){
      const won=run.lots.filter(l=>l.result?.won).length, profit=run.purse-300;
      body=`<div class="auction-final"><img src="img/u-purse.webp" alt=""><p class="ac-label">The hammer falls</p><h2>${profit>=200?'Master of the room':profit>0?'A profitable midnight':profit===0?'A quiet hand':'The house collects'}</h2><p>At first light, Nib weighs your purse. You leave with <strong>${gold(run.purse)}</strong>.</p><div class="auction-stats"><span>Lots won<b>${won} / 5</b></span><span>Net return<b>${profit>0?'+':''}${gold(profit)}</b></span><span>Best purse<b>${gold(best)}</b></span></div>${button('again','Enter a new auction','gold')}</div>`;
    }else{
      const lot=run.lots[run.index], [id,description,buyer,source]=records[lot.record], item=UNIQUE_ITEMS.find(x=>x.id===id);
      const [name,face,tell]=rivals[lot.rival],quality=qualities[lot.quality],realized=round(quality.rate*lot.quote);
      const fitting = lot.raises>0 ? " " + fittings[lot.fitting.band][lot.fitting.variant || 0] : "";
      const evidence = lot.tested ? quality.test : papers[lot.paper.band][lot.paper.variant || 0]+fitting;
      const net = lot.result ? (lot.result.won ? realized-lot.result.paid : 0) - (lot.tested?20:0) : 0;
      const closeout = lot.result?.won ? ` You paid ${gold(lot.result.paid)}. ${net>=0?"Net gain":"Net loss"} ${gold(Math.abs(net))}${lot.tested?" after the loupe fee":""}.` : "";
      const lastCoins = lot.limit-lot.price<=20;
      const gestures = ["Ysolde closes her inventory.", "Nib scratches out his tally.", "Brannoc ties his purse shut."];
      const rivalRead = lot.raises>0 && lastCoins ? gestures[lot.rival] : tell;
      const nextBid=lot.price+15, line=lot.result?lot.result.won?'Sold to Wirt’s table.':'The rival takes the lot.':lot.raises?`“${gold(lot.price)}.” ${name} raises again.`:`“I open at ${gold(lot.price)}.”`;
      body=`<div class="auction-grid"><section class="display-lot"><p class="ac-label">Lot ${String(run.index+1).padStart(2,'0')} of 05</p><div class="auction-relic"><i></i><img src="img/uniques/${id}.webp" alt="${item.name}"></div><p class="ac-label">${item.family} · ${source}</p><h2>${item.name}</h2><p>${description}</p></section>
      <section class="bidding"><div class="auction-buyer"><img src="img/p-${face}.webp" alt=""><div><small>Rival bidder</small><h3>${name}</h3></div></div><blockquote>${rivalRead}</blockquote>
      <p>${buyer} <b>${gold(lot.quote)}</b> for an intact original. A repair fetches <b>${gold(round(lot.quote*.63))}</b>, a casting <b>${gold(round(lot.quote*.16))}</b>.</p>
      <div class="auction-evidence"><small>${lot.tested?'Loupe reading':lot.raises?'Paper & setting':'The seller’s papers'}</small><p>${evidence}</p>${!lot.tested&&!lot.raises&&!lot.result?'<p class="ac-aside">A counterbid turns the piece in the light. The loupe gives a certain reading.</p>':''}</div>
      <strong class="bid-call" role="status">${line}</strong>
      ${lot.result?`<p>The appraiser certifies ${quality.name}, worth <b>${gold(realized)}</b>.${closeout}</p>${button('next',run.index===4?'Close the books':'Unwrap the next lot','gold')}`:`<div class="bid-buttons">${button('bid','Bid '+gold(nextBid),'gold',nextBid>run.purse)}${button('pass','Pass')}</div>${lot.tested?'':button('test','Inspect with loupe · 20g','test-lot',run.purse<20)}`}
      </section></div>`;
    }
    return ['auction',`<article class="auction-room" aria-label="Midnight auction"><header><div><p class="ac-label">The back room</p><h1>Midnight Auction</h1></div><button class="guide-control" data-a="auction-close">Leave auction</button></header><div class="auction-strip"><span>Five lots · Opening purse 300g</span><strong>Purse &nbsp; ${gold(run.purse)}</strong></div>${body}</article>`];
  }
  return {open,apply,screen,takeTurn,returnValue};
})();
