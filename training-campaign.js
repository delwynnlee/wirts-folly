// This lesson owns its till, queue and promises. It never opens the player's save.
const TrainingCampaign = (() => {
  const button = (action, label, primary = false) =>
    `<button class="btn${primary ? " gold" : ""}" data-a="drill" data-do="${action}">${label}</button>`;
  const buttons = (...items) => '<div class="drill-options">' + items.join('') + '</div>';
  const card = (image, title, text) =>
    `<section class="drill-card"><img class="drill-art" src="img/${image}.webp" alt=""><div><h3>${title}</h3><p>${text}</p></div></section>`;

  function start() {
    return {step: 'pledge', run: {day: 1, ph: 'morning', till: 500, q: [], buys: []}, message: '', complete: false};
  }

  function view(s) {
    const inn = s.side === 0, ally = inn ? 'Inn' : 'Watch';
    if (s.step === 'pledge') {
      return card('u-candle', 'A promise before opening', 'Ogden needs oil to guide the lost home. The sergeant wants proof of a counterfeit. Pick the promise you will keep today.') +
        buttons(button('inn', 'Pledge 15g to the Inn'), button('watch', 'Swear to the Watch')) +
        '<p class="drill-note">The Inn pays 75g for a clean caravan shipment. The Watch pays 55g for reporting a criminal with the right evidence.</p>';
    }
    if (s.step === 'duty') {
      return card(inn ? 'u-candle' : 'u-seal', inn ? 'Light Ogden’s windows' : 'Post a bell watch',
        'One seller has a sound dagger worth 60g. Another claims his ring grants +40 Strength. Cain’s entry allows +1 to +5. You have time for one errand.') +
        buttons(button('ship', 'Ship the clean dagger'), button('report', 'Report the impossible strength')) +
        (s.message ? `<p class="drill-result" role="status">${s.message}</p>` : '');
    }
    if (s.step === 'paid') {
      return card(inn ? 'u-coins2' : 'u-seal', 'Your promise is kept', s.message) +
        '<p class="drill-note">Kept promises earn trust. Two successful Inn promises cover later Inn pledges. Inn and Watch trust shape what happens to Tristram at the end of the week.</p>' +
        buttons(button('witness', 'Meet tomorrow’s witness', true));
    }
    if (s.step === 'route') {
      return card('uniques/ring-of-truth', s.visitor.name,
        'You backed the ' + ally + ' again. Mara brings the Ring of Truth. All three powers match Cain’s Codex. You bought the genuine ring for 180g. The caravan offers its full 380g appraisal.') +
        '<p class="drill-note">Choose where the ring goes at dusk. Cain can trace its casting mark if you let him keep it.</p>' +
        buttons(button('cain', 'Give to Cain · recover 180g'), button('caravan', 'Sell to caravan · collect 380g'));
    }
    const studied = s.route === 'cain';
    return card(studied ? 'u-tome' : 'u-purse', studied ? 'Cain follows the mark' : 'The rent purse grows',
      studied ? 'Cain returns your 180g. He takes a rubbing and sends it on to the ferryman. When the next witness arrives, that trail will matter.' :
        'The caravan pays 380g. Your 200g profit goes toward the rent. The ring leaves town before Cain can study it. Cain will have to meet the next witness without that lead.') +
      '<p class="drill-result" role="status">' + (studied ?
        'In the campaign, evidence from linked sellers can change the town’s ending.' :
        'If a later witness brings a counterfeit, pointing out the tell can still give Cain evidence.') + '</p>';
  }

  function act(s, action, dataset = {}) {
    const choice = action === 'drill' ? dataset.do : action;
    const r = s.run;
    if (s.step === 'pledge' && (choice === 'inn' || choice === 'watch')) {
      s.side = choice === 'inn' ? 0 : 1;
      WirtCampaign.choose(r, s.side);
      s.step = 'duty';
    } else if (s.step === 'duty' && (choice === 'ship' || choice === 'report')) {
      if ((choice === 'ship') !== (s.side === 0)) {
        s.message = s.side === 0 ? 'Ogden needs clean goods on the caravan. Ship the dagger to keep your promise.' :
          'The sergeant needs proof. Report the impossible strength on the ring.';
        return;
      }
      r.q = choice === 'ship' ? [{v: [], done: {act: 'bought', paid: 40}}] : [{v: [{c: 1}], done: {act: 'nailed'}}];
      r.buys = choice === 'ship' ? [{ci: 0, paid: 40, route: 'caravan'}] : [];
      const lines = [];
      WirtCampaign.settle(r, lines, () => 60);
      s.message = lines[0][1];
      s.step = 'paid';
    } else if (s.step === 'paid' && choice === 'witness') {
      Object.assign(r, {day: 2, ph: 'morning', q: [], buys: []});
      WirtCampaign.choose(r, s.side);
      s.visitor = WirtCampaign.witness(r);
      r.q.push({bellWitness: true, ask: 200, v: [], done: {act: 'bought', paid: 180}});
      r.buys.push({ci: 0, paid: 180, route: 'caravan'});
      r.till -= 180;
      r.ph = 'night';
      s.step = 'route';
    } else if (s.step === 'route' && (choice === 'cain' || choice === 'caravan')) {
      r.buys[0].route = choice;
      if (choice === 'caravan') r.till += 380;
      WirtCampaign.settle(r, [], () => 380);
      s.route = WirtCampaign.current(r).clue ? 'cain' : 'caravan';
      s.step = 'result';
      s.complete = true;
    }
  }

  return {start, view, act};
})();
