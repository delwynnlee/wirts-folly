const TrainingBench = (() => {
  const mark = '7C1E·0B42';
  const priorSeller = 'Gilda';
  const tools = {flame:'Witchlight', gauge:'Smith’s gauge', seal:'Seal press'};
  const unique = () => UNIQUE_ITEMS.find(item => item.id === 'butchers-cleaver');
  const control = (action, label, gold=false) =>
    `<button class="btn${gold ? ' gold' : ''}" data-a="drill" data-do="${action}">${label}</button>`;

  function start() {
    // A clean unique with a copied mark lets one lot teach two independent rule domains.
    const u = unique();
    const lot = {
      name:'Brannoc', it:{unique:u.id, b:u.base, w:[], l:[...u.powers], d:[8,u.maxDur], k:'7C1E0B42'},
      v:[{r:4,c:1,f:['k'],why:`Mark ${mark} already belongs to ${priorSeller}’s purchase.`}]
    };
    return {step:'inspect', complete:false, hint:'', table:{ph:'counter', day:4, qi:0, q:[lot], till:0, fx:[]}};
  }

  function assay(s, tool, prediction) {
    // Run the same nightly charge and fee calculation as a live assay, using only this practice lot.
    const quiet = () => {};
    Workbench.handle(s.table, 'assay-open', {}, quiet);
    Workbench.handle(s.table, 'assay-tool', {k:tool}, quiet);
    Workbench.handle(s.table, 'assay-test', {k:prediction}, quiet);
    Workbench.handle(s.table, 'assay-close', {}, quiet);
  }

  function act(s, action, dataset={}) {
    if (s.complete) return;
    const choice = action === 'drill' ? dataset.do : action;
    s.hint='';
    switch (s.step) {
      case 'inspect':
        if(choice==='read-name') s.step='choose-flame';
        break;
      case 'choose-flame':
      case 'choose-seal': {
        const expected = s.step==='choose-flame' ? 'flame' : 'seal';
        if(choice===expected) s.step='predict-'+expected;
        else if(Object.hasOwn(tools, choice)) s.hint = expected==='flame'
          ? 'The witchlight checks a name against its powers. Changing instruments costs no oil.'
          : 'The seal press compares a mark with past purchases. Choosing a tool is free.';
        break;
      }
      case 'predict-flame':
      case 'predict-seal': {
        if(choice!=='clear' && choice!=='fault') break;
        const tool = s.step==='predict-flame' ? 'flame' : 'seal';
        assay(s,tool,choice);
        s.step='result-'+tool;
        break;
      }
      case 'result-flame':
        if(choice==='read-ledger') s.step='choose-seal';
        break;
      case 'result-seal':
        if(choice==='report') s.step='evidence';
        break;
      case 'evidence':
        if(choice==='mark') {s.step='done';s.complete=true}
        else if(choice==='power') s.hint='Cain confirmed each power. Name the copied mark to prove this report.';
        break;
    }
  }

  function view(s) {
    const u = unique(), lot = s.table.q[0], assays = lot.assays || {};
    const controls = (...items) => `<div class="drill-options">${items.join('')}</div>`;
    const powerText = u.powers.join(' · ');
    const paper = `<p class="drill-note"><b>Stamp on the cleaver</b> &nbsp;${mark}<br><b>Ledger, day two</b> &nbsp;${mark} · bought from ${priorSeller}</p>`;
    const choose = () => controls(...Object.entries(tools).map(([id,name])=>control(id,name)));
    const predict = () => controls(control('clear','In order'),control('fault','Irregular'));
    const pay = (tool,expected) => assays[tool].prediction===expected ? 'Cain pays 15g for your prediction.' : 'Your prediction missed. The reading still goes in your notes.';
    let body;
    switch(s.step) {
      case 'inspect':
        body=`<p>Brannoc lays a cleaver across the scales. A gold name identifies a unique relic. Open its entry in Cain’s Codex.</p>${controls(control('read-name',u.name,true))}`;
        break;
      case 'choose-flame':
        body=`<p class="drill-note"><b>Cain records</b><br>${powerText}</p><p>You have two measures of oil for the whole day. Which instrument checks the cleaver’s powers?</p>${choose()}`;
        break;
      case 'predict-flame':
        body=`<h3>Witchlight</h3><p class="drill-note"><b>Inscribed on the lot</b><br>${lot.it.l.join(' · ')}<br><b>In the Codex</b><br>${powerText}</p><p>Predict the reading, then burn one measure. Cain pays 15g for calling it correctly.</p>${predict()}`;
        break;
      case 'result-flame':
        body=`<p class="drill-result"><b>The powers agree.</b> ${pay('flame','clear')}</p><p>A clean witchlight reading tells you about the inscription. There is still a stamp to check.</p>${controls(control('read-ledger','Read the ledger',true))}`;
        break;
      case 'choose-seal':
        body=`${paper}<p>The stamp looks familiar. Choose an instrument for the last measure of oil.</p>${choose()}`;
        break;
      case 'predict-seal':
        body=`<h3>Seal press</h3>${paper}<p>Compare the two marks and predict the press reading.</p>${predict()}`;
        break;
      case 'result-seal':
        body=`<p class="drill-result"><b>The wax lifts a duplicate.</b> ${pay('seal','fault')}</p><p>The oil is gone until dawn. Both readings stay with the lot. The Watch needs the precise field that proves the fraud.</p>${controls(control('report','Report the lot',true))}`;
        break;
      case 'evidence':
        body=`<p>Point out the evidence for the Watch.</p>${controls(control('power',u.powers[0]),control('mark','Mark '+mark))}`;
        break;
      case 'done':
        body=`<p class="drill-result"><b>The Watch accepts the rubbing.</b> ${priorSeller} carried that mark two days ago. Cain paid ${s.table.till}g in survey fees for your two predictions.</p>`;
        break;
    }
    return `<div class="drill-card"><img class="drill-art" src="img/uniques/${u.id}.webp" alt="${u.name}"><p><b>${2-Object.keys(assays).length} / 2 oil</b> · Practice fees ${s.table.till}g</p>${body}${s.hint?`<p class="drill-note" role="status">${s.hint}</p>`:''}</div>`;
  }
  return {start,view,act};
})();
