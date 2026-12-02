// A loose practice page. Only the charter lookup is shared with the real Chronicle.
const TrainingChronicle = (() => {
  const charters = ["pilgrim", "broker", "nightmare"];
  const pages = {
    weeks: "Weeks",
    relics: "Relics",
    seals: "Seals"
  };
  const entries = [
    { page: "weeks", icon: "purse", text: "On the seventh night Wirt pays Ogden. The stall stays open.", note: "Weeks keeps each finished run, its closing till and the fate of Tristram." },
    { page: "relics", icon: "tome", text: "Cain authenticates the Ring of Truth you bought. Where does its likeness belong?", note: "Relics keeps the genuine unique items you buy across all your weeks." },
    { page: "seals", icon: "seal", text: "You name three tells in a row and earn The Watchman’s Eye. Where does that honor go?", note: "Seals keeps the achievements you earn at the counter." }
  ];

  function start() {
    return { step: "charter", charter: "", entry: 0, note: "", complete: false };
  }

  function button(action, value, label) {
    return '<button class="btn" data-a="drill" data-do="' + action + '" data-value="' + value + '">' + label + '</button>';
  }

  function view(s) {
    if (s.complete) return '<p class="drill-result">The Watchman’s Eye goes under Seals. Your finished weeks, relic collection and earned seals carry into the next campaign.</p>';
    const note = s.note ? '<p class="drill-note" role="status">' + s.note + '</p>' : '';
    let icon, title, prompt, choices;
    if (s.step === "charter") {
      icon = "scales";
      title = "Sign a practice charter";
      prompt = "Wirt lays three purses on the counter. Each charter sets your opening gold and nightly upkeep. All three owe 3,000g rent on night seven.";
      choices = charters.map(id => {
        const c = WirtChronicle.terms({charter: id});
        return button("terms", id, '<span>' + c.name + '<br><small>' + c.till + 'g start · ' + c.upkeep + 'g per night</small></span>');
      }).join("");
    } else if (s.step === "balance") {
      const c = WirtChronicle.terms({charter: s.charter});
      icon = c.icon;
      title = c.name + " at closing time";
      prompt = "The till held " + c.till + "g this morning. No one traded today. Wirt takes " + c.upkeep + "g to keep the shutters, oil and scales. What carries over to tomorrow?";
      const balances = [c.till, c.upkeep, c.till - c.upkeep].sort((a,b) => a-b);
      choices = balances.map(n => button("balance", n, n + "g")).join("");
    } else {
      const entry = entries[s.entry];
      icon = entry.icon;
      title = "File the entry";
      prompt = entry.text + (s.entry === 0 ? " Which Chronicle page records the outcome?" : "");
      choices = Object.entries(pages).map(([id, name]) => button("file", id, name)).join("");
    }
    return '<section class="drill-card"><img class="drill-art" src="img/u-' + icon + '.webp" alt=""><h3>' + title + '</h3><p>' + prompt + '</p>' + note + '<div class="drill-options">' + choices + '</div></section>';
  }

  function act(s, action, dataset) {
    if (s.complete) return;
    const choice = dataset.value;
    if (s.step === "charter" && action === "terms" && charters.includes(choice)) {
      s.charter = choice;
      s.step = "balance";
    } else if (s.step === "balance" && action === "balance") {
      const c = WirtChronicle.terms({charter: s.charter});
      const balance = c.till - c.upkeep;
      if (choice !== String(balance)) {
        s.note = "Take the nightly upkeep out of the opening purse.";
        return;
      }
      s.note = c.till + "g less " + c.upkeep + "g leaves " + balance + "g. Now try the Chronicle’s three pages.";
      s.step = "archive";
    } else if (s.step === "archive" && action === "file" && Object.hasOwn(pages, choice)) {
      const entry = entries[s.entry];
      if (choice !== entry.page) {
        s.note = {weeks:"A whole week ended. Look for the page that records how the campaign closed.",relics:"Cain wants the item’s likeness entered in your collection.",seals:"Three precise reports earn an achievement. Look for the page for honors."}[entry.page];
        return;
      }
      s.note = entry.note;
      s.entry++;
      if (s.entry === entries.length) s.complete = true;
    }
  }

  return { start, view, act };
})();
