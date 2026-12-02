// The Chronicle belongs to the player. A new week replaces the till, but keeps these pages.
const WirtChronicle = (() => {
  const key = "wirts-folly-chronicle-1";
  const charters = {
    pilgrim: { name: "Pilgrim", till: 500, upkeep: 65, icon: "candle", text: "Ogden leaves a little credit on the slate." },
    broker: { name: "Broker", till: 300, upkeep: 100, icon: "scales", text: "Wirt lends his usual purse and expects it back." },
    nightmare: { name: "Nightmare", till: 220, upkeep: 145, icon: "ember", text: "Credit is scarce. Lamp oil costs more each night you work." }
  };
  const seals = [
    { id: "first", name: "Cain’s apprentice", text: "Buy your first genuine unique relic.", icon: "tome" },
    { id: "eye", name: "The watchman’s eye", text: "Reach a bounty streak of three.", icon: "magnifier" },
    { id: "copy", name: "One mark too many", text: "Expose a duplicate by reporting its mark.", icon: "seal" },
    { id: "forgery", name: "False scripture", text: "Name the tell on a counterfeit unique.", icon: "blueflame" },
    { id: "orders", name: "The last caravan", text: "Fill all seven caravan orders in one week.", icon: "purse" },
    { id: "clean", name: "An honest living", text: "Pay the rent with no citations or false reports.", icon: "scales" },
    { id: "nightmare", name: "After the last bell", text: "Pay the rent on Nightmare terms.", icon: "moon" }
  ];
  const conclusions = { paid: "Rent paid", evicted: "Evicted", suspended: "License suspended" };
  let archive = { charter: "broker", relics: {}, seals: {}, runs: {} };
  function object(value) { return value && typeof value === "object" && !Array.isArray(value); }
  function refresh() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (!object(saved)) return;
      if (Object.hasOwn(charters, saved.charter)) archive.charter = saved.charter;
      for (const field of ["relics", "seals", "runs"]) {
        if (object(saved[field])) Object.assign(archive[field], saved[field]);
      }
    } catch {}
  }
  function write() { try { localStorage.setItem(key, JSON.stringify(archive)); } catch {} }
  function nextCharter() { refresh(); return archive.charter; }
  function terms(s) { return !s?.tut && Object.hasOwn(charters, s?.charter) ? charters[s.charter] : charters.broker; }

  let noticeTimer;
  function announce(message) {
    let notice = document.querySelector(".chr-notice");
    if (!notice) {
      notice = document.createElement("p");
      notice.className = "chr-notice";
      notice.setAttribute("role", "status");
      document.body.appendChild(notice);
    }
    notice.textContent = message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.remove(), 3200);
  }

  function record(s, playing = false) {
    if (!s || s.tut) return;
    refresh();
    let changed = false;
    const earned = [];
    const inscribe = (group, id, value) => {
      if (Object.hasOwn(archive[group], id)) return;
      archive[group][id] = value;
      if (group === "seals") earned.push(seals.find(seal => seal.id === id).name);
      changed = true;
    };
    for (const row of s.ledger || []) {
      if (!row.it?.unique || !Array.isArray(row.v) || row.v.some(v => v.c)) continue;
      inscribe("relics", row.it.unique, { day: row.day, seller: row.who });
      inscribe("seals", "first", true);
    }
    for (const c of s.q || []) {
      if (c.done?.act !== "nailed") continue;
      const evidence = c.v?.find(v => v.c && v.f.includes(c.done.field));
      if (evidence?.r === 4 && c.done.field === "k") inscribe("seals", "copy", true);
      if (c.it.unique && evidence?.r === 2) inscribe("seals", "forgery", true);
    }
    if (s.best >= 3) inscribe("seals", "eye", true);
    if (s.st.orders >= 7) inscribe("seals", "orders", true);
    if (s.end) {
      if (s.end === "paid" && s.cit === 0 && s.st.wrong === 0) inscribe("seals", "clean", true);
      if (s.end === "paid" && s.charter === "nightmare") inscribe("seals", "nightmare", true);
      const id = s.runId || String(s.seed);
      inscribe("runs", id, { end: s.end, day: s.day, till: s.till, charter: s.charter || "broker", caught: s.st.caught, time: Date.now() });
      const run = archive.runs[id];
      if (!run.town && s.hollowBell) {
        const ending = WirtCampaign.outcome(s);
        if (ending) {
          run.town = { title: ending.title, inn: ending.inn, watch: ending.watch };
          changed = true;
        }
      }
    }
    if (changed) write();
    if (playing && earned.length) announce("Seal earned · " + earned.join(" · "));
  }

  const escape = s => String(s).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  const gold = n => Number(n).toLocaleString("en-US") + "g";
  const emblem = (id) => '<img class="chr-emblem" src="img/u-' + id + '.webp" alt="">';
  const pages = { runs: "Weeks", relics: "Relics", seals: "Seals", charter: "Charter" };
  let dialog, state, changeCurrent, onClose, onSave, page, origin;
  function runsPage() {
    const runs = Object.values(archive.runs).sort((a,b) => b.time - a.time);
    if (!runs.length) return '<div class="chr-empty">' + emblem("purse") + '<h3>A fresh ledger</h3><p>Finish a week to record the fate of Wirt’s stall.</p></div>';
    const entries = runs.map((run, i) => {
      const town = run.town
        ? '<div class="chr-town"><strong>' + escape(run.town.title) + '</strong><small>Inn trust ' + Number(run.town.inn) + ' · Watch trust ' + Number(run.town.watch) + '</small></div>'
        : '';
      return '<li>' + emblem(run.end === "paid" ? "coins2" : "seal") + '<div><small>Week ' + (runs.length - i) + ' · ' + escape(terms(run).name) + '</small><h3>' + escape(conclusions[run.end] || "Week closed") + '</h3><p>Day ' + Number(run.day) + ' · ' + Number(run.caught) + ' caught</p>' + town + '</div><strong>' + gold(run.till) + '</strong></li>';
    });
    return '<ol class="chr-runs">' + entries.join("") + '</ol>';
  }
  function relicsPage() {
    const items = UNIQUE_ITEMS.filter(item => archive.relics[item.id]);
    if (!items.length) return '<div class="chr-empty">' + emblem("tome") + '<h3>The first empty page</h3><p>Buy an authentic gold-name item to preserve its likeness here.</p></div>';
    return '<div class="chr-relics">' + items.map(u => {
      const entry = archive.relics[u.id];
      return '<details><summary><img src="img/uniques/' + u.id + '.webp" alt=""><span><strong>' + escape(u.name) + '</strong><small>' + escape(u.base) + '</small></span></summary><div><p>First bought from ' + escape(entry.seller) + ' on day ' + Number(entry.day) + '.</p><ul>' + u.powers.map(p => '<li>' + escape(p) + '</li>').join("") + '</ul></div></details>';
    }).join("") + '</div>';
  }
  function sealsPage() {
    return '<ul class="chr-seals">' + seals.map(seal => '<li class="' + (archive.seals[seal.id] ? 'inscribed' : '') + '">' + emblem(seal.icon) + '<div><h3>' + seal.name + '</h3><p>' + seal.text + '</p></div><span>' + (archive.seals[seal.id] ? 'Earned' : 'Unclaimed') + '</span></li>').join("") + '</ul>';
  }
  function charterPage() {
    const active = changeCurrent ? state.charter || "broker" : archive.charter;
    return '<h3 class="chr-charter-title">' + (changeCurrent ? 'Set the terms for this week' : 'Set the terms for your next week') + '</h3><p class="chr-explain">' + (changeCurrent ? 'Rent falls due on the seventh night. Every charter owes 3,000g.' : 'Your current week uses ' + terms(state).name + ' terms. A new week starts with the charter selected below.') + '</p><div class="chr-charters">' + Object.entries(charters).map(([id,c]) => '<button type="button" data-charter="' + id + '" aria-pressed="' + (id === active) + '">' + emblem(c.icon) + '<strong>' + c.name + '</strong><span>' + c.text + '</span><b>' + gold(c.till) + ' starting gold<br>' + gold(c.upkeep) + ' nightly upkeep</b><em>' + (id === active ? 'Selected' : 'Select charter') + '</em></button>').join("") + '</div>';
  }
  function render() {
    const bodies = { runs: runsPage, relics: relicsPage, seals: sealsPage, charter: charterPage };
    const totals = { runs: Object.keys(archive.runs).length, relics: Object.keys(archive.relics).length + '/' + UNIQUE_ITEMS.length, seals: Object.keys(archive.seals).length + '/' + seals.length };
    dialog.innerHTML = '<header><div><p>Records of Tristram</p><h2 id="chronicle-title">The Chronicle</h2></div><button type="button" data-close aria-label="Close Chronicle">×</button></header><nav aria-label="Chronicle sections">' + Object.entries(pages).map(([id,label])=>'<button type="button" data-page="'+id+'" aria-pressed="'+(id===page)+'">'+label+(totals[id] !== undefined ? '<small>'+totals[id]+'</small>' : '')+'</button>').join('')+'</nav><div class="chr-body">'+bodies[page]()+'</div>';
  }
  function open(s, selectedPage, title, close, save) {
    if (s.tut) return;
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "chr-dialog";
      dialog.setAttribute("aria-labelledby", "chronicle-title");
      document.body.appendChild(dialog);
      dialog.addEventListener("click", e => {
        if (e.target.closest("[data-close]")) return dialog.close();
        const tab = e.target.closest("[data-page]"), choice = e.target.closest("[data-charter]");
        if (tab) { page = tab.dataset.page; render(); dialog.querySelector('[data-page="'+page+'"]').focus(); }
        if (choice && Object.hasOwn(charters, choice.dataset.charter)) {
          refresh();
          archive.charter = choice.dataset.charter;
          if (changeCurrent) {
            state.charter = archive.charter;
            state.till = terms(state).till;
          }
          write();
          onSave();
          render();
          dialog.querySelector('[data-charter="'+archive.charter+'"]').focus();
        }
      });
      dialog.addEventListener("close", () => {
        onClose();
        const target = [...document.querySelectorAll('[data-a]')].find(b => b.dataset.a === origin && b.offsetParent);
        target?.focus({preventScroll:true});
      });
    }
    refresh();
    state = s;
    onClose = close;
    onSave = save;
    changeCurrent = title && s.day === 1 && s.ph === "morning" && !s.charterSealed;
    page = selectedPage === "charter" ? "charter" : "runs";
    origin = selectedPage;
    render();
    dialog.showModal();
    dialog.querySelector('[data-page="'+page+'"]').focus();
  }
  return { terms, nextCharter, record, open, isOpen: () => Boolean(dialog?.open) };
})();
