/* The Hollow Bell — story decisions and the trading promises that pay for them. */
const WirtCampaign = (() => {
  const acts = [
    ["I", "The tolling", "Tristram"],
    ["II", "Beneath the stones", "The ossuary"],
    ["III", "The seventh toll", "The belfry"]
  ];
  const chapters = [
    {
      title: "The bell without a rope",
      scene: "Wirt has cut the cathedral bell rope into seven lengths. He puts them on your counter. Across the creek, the bell strikes once. At the sound, every dog in Tristram crawls under a bed.",
      choice: [
        ["Light Ogden’s windows", "haven", 15, "caravan", 1, 75, "Ogden takes the first coil to lash lanterns above the inn.", "Before dark, a missing girl follows the lights home."],
        ["Post a bell watch", "watch", 0, "proof", 1, 55, "The sergeant sets a boy to counting the strokes. You promise him evidence.", "The sergeant makes a rubbing of your evidence. The same mark stains the bell rope."]
      ]
    },
    {
      title: "Wax behind the ear",
      scene: "A man comes to Pepin with wax in both ears. He can still hear his dead wife calling from the well. On the wax is a print of a little crown, every tooth of it sharp.",
      choice: [
        ["Keep Pepin’s door open", "haven", 20, "bargain", 1, 95, "Pepin lays a second pallet by the hearth. The coin from your next bargain will pay the night nurse.", "The man wakes at dawn and asks for water. The voice in the well has gone."],
        ["Trace the crown stamp", "watch", 0, "proof", 1, 65, "Cain pins a wax impression inside your ledger. Check the goods coming up from below.", "Cain matches the stamp to the locksmith who once served King Leoric."]
      ]
    },
    {
      title: "The king’s empty bier",
      scene: "Under Leoric’s tomb, Griswold finds a funeral bier stripped down to its nails. Four sets of scratches run out of the crypt. A fifth set leads back inside.",
      choice: [
        ["Equip the bearers", "haven", 30, "caravan", 2, 120, "Two bearers will go back for the fifth man if you can outfit them.", "Griswold carries the fifth man over the bridge himself. The bells on his harness never stir."],
        ["Follow the nail marks", "watch", 0, "halt", 2, 80, "The Watch needs two suspect sellers stopped before the trail goes cold.", "Two sets of tracks meet behind the ossuary. Someone has been hauling the bell underground."]
      ]
    },
    {
      title: "The name on the tongue",
      scene: "Adria lays a bell clapper on a folded cloth. A name has been scratched along the iron. Wirt reads it twice, then limps out of the room without his purse.",
      choice: [
        ["Pay for a hiding place", "haven", 35, "margin", 180, 140, "Ogden can hide the boy in the old cider cellar. Set aside some of today’s trade.", "The clapper strikes Wirt’s name at midnight. The cellar walls swallow the sound."],
        ["Make Cain a copy", "watch", 0, "proof", 1, 90, "Cain needs an example of a false mark to make a convincing substitute.", "Cain hangs a false clapper. At midnight the thing in the tower calls a name nobody remembers."]
      ]
    },
    {
      title: "Ferry of the dead",
      scene: "The ferryman drags his boat out of the Talsande. One seat is wet where nobody sat. From the far bank he hears his own voice demanding the fare.",
      choice: [
        ["Buy passage for the sick", "haven", 45, "caravan", 1, 145, "Pepin marks a crate of remedies for the ferry. A clean shipment will hide its weight.", "Three sickbeds cross the water. The ferryman leaves the wet seat empty."],
        ["Seal the ferry manifest", "watch", 0, "license", 1, 100, "The passenger list bears a stolen seal. Find one stolen item by checking its finder’s license.", "The sergeant scratches one name from the manifest. On the far bank a lantern goes out."]
      ]
    },
    {
      title: "The ladder of teeth",
      scene: "At the foot of the belfry, each rung of the ladder shines like a new tooth. Griswold gives you his heavy gloves. He has pulled things out of this town before.",
      choice: [
        ["Secure the escape road", "haven", 50, "caravan", 1, 160, "Ogden asks for an honest caravan to escort the last families past the tower.", "Wagon wheels turn through the night. Wirt knows each axle by its squeak."],
        ["Take a watchman upstairs", "watch", 0, "proof", 2, 125, "The captain will spare his best climber if you can finish two of his cases.", "The climber returns with bloody gloves. He has wedged the ringing wheel for one more night."]
      ]
    },
    {
      title: "A hand on the wheel",
      scene: "Before dawn, Wirt sits on the counter with the last piece of rope in his fist. Someone must hold the wheel while the town gets out, or climb high enough to break it.",
      choice: [
        ["Hold for the last wagon", "haven", 60, "margin", 250, 200, "Ogden takes the drivers’ wages on your word. Earn their fare before nightfall.", "At the seventh stroke, the final wagon clears the bridge. The rope comes apart in Wirt’s hand."],
        ["Break the crown wheel", "watch", 0, "proof", 2, 150, "Cain needs two true names for the ward. Take them from the false goods at your counter.", "Cain reads out both names. From the belfry comes the noise of a crown falling down a stone stair."]
      ]
    }
  ];
  // The same chain of witnesses passes through the actual seller queue.
  const witnesses = {
    2: {
      title: "The wax impression", name: "Mara, Pepin’s runner", portrait: "raven", relic: "ring-of-truth",
      good: "The ring left its mark in Pepin’s wax. See those three little cuts on the inside?",
      bad: "A voice by Pepin’s well told me to bring you this ring. It used my brother’s name.",
      clue: "Inside the band, Cain finds the die of a ferryman’s toll token."
    },
    5: {
      title: "The ferryman’s token", name: "Avel, the ferryman", portrait: "brannoc", relic: "empyrean-band",
      good: "Mara sent the rubbing ahead. I pulled this out of the box under the empty seat.",
      bad: "A hand came up through the boards with a ring for my fare. Cain can tell you its worth.",
      clue: "On the token Cain makes out a bell-founder’s initials. Eda is still alive."
    },
    7: {
      title: "The founder’s hammer", name: "Eda, the bell-founder", portrait: "ysolde", relic: "lightforge",
      good: "Mara’s rubbing, Avel’s token. You kept both. This is the hammer I used to cast the bell.",
      bad: "Something came out of my furnace carrying my hammer. Look at the iron. I won’t touch it.",
      clue: "Cain completes the impression of the casting mark. Wirt finally learns whose hand set the bell tolling."
    }
  };

  function witness(s) {
    if (s.tut || !current(s) || !witnesses[s.day] || s.q.some(c => c.bellWitness)) return null;
    const info = witnesses[s.day], days = decisions(s);
    // A kept local connection authenticates the runner. Later links depend on what actually
    // went to Cain or the Watch at the counter, independent of the player's daily contract.
    let clean = false;
    if (s.day === 2) clean = Boolean(days[1]?.result && days[1].answer === days[2].answer);
    if (s.day === 5) clean = Boolean(days[2]?.clue);
    if (s.day === 7) clean = Boolean(days[2]?.clue && days[5]?.clue);
    return { ...info, clean };
  }

  function recordWitness(s, entry, lines) {
    const i = s.q.findIndex(c => c.bellWitness);
    if (i < 0) return;
    const c = s.q[i], info = witnesses[s.day], purchase = s.buys.find(b => b.ci === i);
    const authentic = !(c.v || []).some(v => v.c || v.r === 5);
    entry.clue = false;
    if (purchase?.route === 'cain') {
      if (authentic) {
        s.till += purchase.paid;
        entry.clue = true;
        lines.push(['good', 'Cain takes the genuine relic and returns your ' + purchase.paid + 'g. ' + info.clue]);
      } else {
        lines.push(['bad', 'The metal comes apart in Cain’s hands. Your ' + purchase.paid + 'g is lost.']);
      }
    } else if (!authentic && c.done?.act === 'nailed') {
      entry.clue = true;
      lines.push(['good', 'Your report gives Cain the forger’s mould. ' + info.clue]);
    } else if (authentic && purchase?.route === 'caravan') {
      lines.push(['', 'The caravan carries the relic beyond Tristram. Its price is in the till, but Cain loses the trail.']);
    } else {
      lines.push(['', 'Cain returns to his books without the evidence from ' + info.name + '.']);
    }
  }

  function routing(s, c, purchase, i) {
    if (!c.bellWitness && !s.nib) return '';
    const options = [['caravan', 'Caravan']];
    if (c.bellWitness) options.push(['cain', 'Give to Cain']);
    if (s.nib) options.push(['back', 'Back room']);
    const buttons = options.map(([route, label]) => '<button class="btn" data-a="route" data-i="' + i + '" data-r="' + route +
      '" aria-pressed="' + (route === (purchase.route || 'caravan')) + '">' + label + '</button>').join('');
    return '<div class="seg bell-routing" role="group" aria-label="Where it goes">' + buttons + '</div>' +
      (c.bellWitness ? '<span class="bell-route-help">Cain repays your purchase price for a genuine relic and keeps its evidence.</span>' : '');
  }

  function caseLabel(day) {
    return witnesses[day]?.title || '';
  }

  const sides = {haven: "Inn", watch: "Watch"};
  const units = {
    caravan: n => 'Ship ' + n + ' clean item' + (n === 1 ? '' : 's') + ' by caravan',
    proof: n => 'Report ' + n + ' criminal seller' + (n === 1 ? '' : 's') + ' with the right tell',
    bargain: () => 'Buy a clean item below the asking price',
    halt: n => 'Refuse or report ' + n + ' criminal sellers',
    margin: n => 'Earn ' + n + 'g margin on clean caravan goods',
    license: () => 'Report a thief using the license as evidence'
  };
  const actIndex = day => day <= 2 ? 0 : day <= 5 ? 1 : 2;
  const decisions = s => s.hollowBell?.days || {};
  const current = s => decisions(s)[s.day];
  const option = (day, answer) => chapters[day - 1].choice[answer];
  const trust = (s, side) => Object.entries(decisions(s)).filter(([day, record]) => record.result === true && option(day, record.answer)[1] === side).length;
  const deposit = (s, pick) => trust(s, pick[1]) >= 2 ? 0 : pick[2];

  function choose(s, index) {
    if (s.tut || s.ph !== 'morning' || current(s) || (index !== 0 && index !== 1)) return false;
    const pick = option(s.day, index);
    const cost = deposit(s, pick);
    if (cost > 0 && s.till < cost) return false;
    s.hollowBell ||= {days: {}};
    s.hollowBell.days[s.day] = {answer: index, paid: cost, result: null};
    s.till -= cost;
    return true;
  }

  function progress(s, task, appraisal) {
    let n = 0;
    for (const c of s.q) {
      if (!c.done) continue;
      const criminal = c.v?.some(v => v.c);
      if (task === 'proof' && c.done.act === 'nailed') n++;
      if (task === 'halt' && criminal && ['refused', 'nailed', 'reported'].includes(c.done.act)) n++;
      if (task === 'license' && c.done.act === 'nailed' && c.done.field === 'lic' && c.v?.some(v => v.stolen)) n++;
      if (task === 'bargain' && c.done.act === 'bought' && c.done.paid < c.ask && !c.v?.some(v => v.c || v.r === 5)) n++;
    }
    if (task === 'caravan' || task === 'margin') {
      for (const purchase of s.buys) {
        const item = s.q[purchase.ci];
        if ((purchase.route && purchase.route !== 'caravan') || item.v?.some(v => v.c || v.r === 5)) continue;
        n += task === 'caravan' ? 1 : appraisal(item) - purchase.paid;
      }
    }
    return n;
  }

  function settle(s, lines, appraisal) {
    const entry = current(s);
    if (s.tut || !entry || entry.result !== null) return;
    recordWitness(s, entry, lines);
    const [label, side, , task, target, pay, , ending] = option(s.day, entry.answer);
    entry.result = progress(s, task, appraisal) >= target;
    if (entry.result) {
      s.till += pay;
      lines.push(['good', label + ' · +' + pay + 'g and +1 ' + sides[side] + ' trust. ' + ending]);
    } else {
      lines.push(['', label + ' · Promise unfulfilled. ' + sides[side] + ' trust holds.']);
    }
  }

  function history(s) {
    const records = Object.entries(decisions(s)).filter(([, r]) => r.result !== null);
    if (!records.length) return '';
    return '<details class="bell-history"><summary>Town chronicle · ' + records.length + '</summary><ol>' +
      records.map(([day, r]) => {
        const pick = option(day, r.answer);
        return '<li><b>Day ' + day + ' · ' + pick[0] + '</b><span>' +
          (r.result ? pick[7] : 'The promised help never came.') + (r.clue ? ' ' + witnesses[day].clue : '') + '</span></li>';
      }).join('') + '</ol></details>';
  }

  function outcome(s) {
    if (!Object.keys(decisions(s)).length) return null;
    const inn = trust(s, 'haven'), watch = trust(s, 'watch');
    let title, story;
    if (inn >= 3 && watch >= 3) {
      title = 'The dawn bell';
      story = 'When the Watch comes down the ladder, the last wagon is waiting. For the first time in seven mornings, the bell sounds only when somebody pulls the rope. Wirt charges Ogden a copper to try it.';
    } else if (inn >= 3) {
      title = 'The lights across the creek';
      story = 'The belfry keeps calling into empty houses. Across the creek, Ogden counts his guests by candlelight. There is a bowl at every place, and one more for whoever may still come.';
    } else if (watch >= 3) {
      title = 'Iron at rest';
      story = 'The Watch lowers the broken bell into the Talsande. Its mouth fills with silt. Cain writes the missing names on the bridge posts, where no king can scratch them out.';
    } else {
      title = 'An eighth toll';
      story = 'Wirt hears it while packing the scales. He puts a hand over the weights to stop them ringing. Somewhere down the road a traveler turns and starts walking back to Tristram.';
    }
    if (s.day < 7) {
      title = 'Unfinished business';
      story = 'The Assessor seals the shutters before the week is out. Wirt leaves the coils of rope with ' + (watch > inn ? 'the sergeant' : 'Ogden') + '. From the hill, the bell counts another day.';
    }
    if ([2, 5, 7].every(day => decisions(s)[day]?.clue)) {
      title = 'The founder’s reckoning';
      story = 'With the ring, the ferryman’s token and the hammer laid out on his counter, Wirt sees the mark change hands three times. Eda turns the wheel the other way. One by one, voices come out of the bronze and speak their own names. The last voice is small. Wirt puts down his crutch to listen.';
    } else if (decisions(s)[7]?.clue === true) {
      story += ' In the margin of Cain’s chronicle, Wirt enters the bell-founder’s mark in his own hand.';
    } else if (decisions(s)[7]?.clue === false) {
      story += ' The maker’s page in Cain’s chronicle stays blank.';
    }
    return {title, story, inn, watch};
  }

  function epilogue(s) {
    const ending = outcome(s);
    if (!ending) return '';
    const {title, story, inn, watch} = ending;
    return '<section class="bell-ending"><p class="bell-small">The fate of Tristram</p><h3>' + title + '</h3><p>' + story +
      '</p><p class="bell-trust">Inn trust ' + inn + ' &nbsp;·&nbsp; Watch trust ' + watch + '</p>' + history(s) + '</section>';
  }

  function aftermath(s) {
    const previous = decisions(s)[s.day - 1];
    if (!previous || previous.result !== true) return '';
    return '<p class="bell-echo">' + option(s.day - 1, previous.answer)[7] + '</p>';
  }

  function mission(s) {
    const r = current(s);
    if (s.tut || !r) return '';
    const [label, , , task, count, pay] = option(s.day, r.answer);
    return '<details class="bell-mission"><summary>' + label + '</summary><p>' + units[task](count) + ' for ' + pay + 'g and 1 trust.</p></details>';
  }

  function dawn(s, rule, order, news, firstDayHelp) {
    const day = s.day, act = actIndex(day), [numeral, name, place] = acts[act], chapter = chapters[day - 1], entry = current(s);
    const cards = chapter.choice.map((pick, i) => {
      const [label, side, nominal, task, goal, pay] = pick, cost = deposit(s, pick);
      const price = cost ? cost + 'g pledge' : nominal ? 'Pledge covered by ' + sides[side] : 'No pledge';
      const locked = cost > 0 && s.till < cost;
      return '<button class="bell-offer" data-a="vow" data-i="' + i + '"' + (locked ? ' disabled' : '') +
        '><span class="bell-offer-meta">' + sides[side] + ' · ' + price + (locked ? ' · insufficient funds' : '') +
        '</span><strong>' + label + '</strong><span>' + units[task](goal) + '.</span><b>+' + pay + 'g · +1 trust</b></button>';
    }).join('');
    const active = entry && option(day, entry.answer);
    const terms = active ? '<div class="bell-reply"><p class="bell-small">Your promise to the ' + sides[active[1]] + '</p><h3>' + active[0] +
      '</h3><p>' + active[6] + '</p><b>' + units[active[3]](active[4]) + ' · +' + active[5] + 'g</b></div>' : '<div class="bell-choices">' + cards + '</div>';
    const briefing = '<div class="bell-brief"><p><b>' + (rule?.[0] || 'Audit day') + '</b> ' +
      (rule?.[1] || 'Every rule in Cain’s Codex applies today.') + '</p><p><b>Caravan order</b> ' + order[0] + ' · +' + order[1] + 'g</p>' +
      '<p>' + news + '</p>' + (day === 1 ? '<details class="bell-rules"><summary>Working the counter</summary>' + firstDayHelp + '</details>' : '') + '</div>';
    return ['bell', '<article class="bell-panel" role="dialog" aria-labelledby="bell-heading"><div class="bell-scene bell-act-' + (act + 1) + '"><div class="bell-setting"><p class="bell-small">The Hollow Bell · Act ' + numeral + '</p><p>' + name + '</p><span>' + place + '</span></div></div>' +
      '<div class="bell-body"><p class="bell-small">Dawn ' + day + ' of 7 &nbsp;·&nbsp; ' + s.till + 'g in the till</p><h2 id="bell-heading">' + chapter.title + '</h2>' +
      (entry ? '' : '<p class="bell-story">' + chapter.scene + '</p>') + terms +
      (entry ? briefing + (witnesses[day] ? '<p class="bell-arrival"><b>Expected at the counter</b> ' + witnesses[day].name + '. Reserve a genuine relic for Cain, or expose a fake by its tell.</p>' : '') + '<button class="btn gold wide" data-a="open">Open the shop</button>' : '<details class="bell-rules"><summary>Today’s trading rules</summary>' + briefing + '</details>') +
      (day > 1 ? '<div class="bell-standing"><span>Inn trust <b>' + trust(s, 'haven') + '</b></span><span>Watch trust <b>' + trust(s, 'watch') + '</b></span></div>' + (entry ? '' : aftermath(s)) + history(s) : '') + '<button class="bell-menu" data-a="menu">Main menu</button></div></article>'];
  }

  return {choose, dawn, epilogue, outcome, mission, settle, current, witness, routing, caseLabel};
})();
