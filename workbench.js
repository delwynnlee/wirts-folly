// The instruments use the same rule findings as the Watch. An assay only clears its own domain.
const Workbench = (() => {
  const instruments = {
    flame: {
      name: "Witchlight", icon: "blueflame", domain: "Names & powers", rules: [1, 2, 3],
      instruction: "Under Adria’s blue flame, a false inscription burns black. Read the name against the powers it promises.",
      clear: "The name, base and powers agree with Cain’s Codex."
    },
    gauge: {
      name: "Smith’s gauge", icon: "scales", domain: "Wear & repairs", rules: [6],
      instruction: "Griswold filed these jaws to the old patterns. A shaved edge or a broken temper changes the reading.",
      clear: "The wear lies within the smith’s pattern."
    },
    seal: {
      name: "Seal press", icon: "seal", domain: "Marks & papers", rules: [4, 5],
      instruction: "Take a rubbing of the mark. The caravan’s register keeps the names of past sellers and the depths they may claim.",
      clear: "The mark is fresh in your ledger and the seller’s papers are in order."
    }
  };
  const dailyOil = 2;
  const fee = 15;
  let active = false;
  let selected = "flame";

  const available = s => !s.tut && s.ph === "counter" && !s.q[s.qi]?.done && !s.acc;
  const oil = s => Math.max(0, dailyOil - s.q.reduce((sum, c) => sum + Object.keys(c.assays || {}).length, 0));
  const current = s => s.q[s.qi];
  const issues = (c, key) => (c.v || []).filter(v => instruments[key].rules.includes(v.r));
  const oilLabel = s => `${oil(s)} / ${dailyOil} oil`;
  const ready = s => active && available(s);

  function button(s) {
    if (!available(s)) return "";
    return `<button class="wb-open" data-a="assay-open"><img src="img/u-magnifier.webp" alt=""><span>Examine at bench</span><small>${oilLabel(s)}</small></button>`;
  }

  function handle(s, action, data, sound) {
    if (action === "assay-close") { active = false; return; }
    if (!available(s)) return;
    const c = current(s);
    if (action === "assay-open") {
      active = true;
      selected = Object.keys(c.assays || {})[0] || "flame";
      return;
    }
    if (!active) return;
    if (action === "assay-tool" && Object.hasOwn(instruments, data.k)) {
      selected = data.k;
      sound("tick");
      return;
    }
    if (action !== "assay-test" || !["clear", "fault"].includes(data.k) || !oil(s) || c.assays?.[selected]) return;
    const result = issues(c, selected).length ? "fault" : "clear";
    c.assays ||= {};
    c.assays[selected] = { prediction: data.k };
    if (result === data.k) {
      s.till += fee;
      s.fx.push(fee);
    }
    sound(selected === "seal" ? "stamp" : selected === "flame" ? "bell" : "inspect");
  }

  function sample(c, info) {
    const {esc, line, mark, depth} = info, it = c.it;
    if (selected === "flame") {
      const powers = it.l.map(p => esc(Array.isArray(p) ? line(...p) : p));
      return powers.join(" · ") || esc(it.b);
    }
    if (selected === "seal") return `Mark ${esc(mark(it.k))} · ${c.lic ? `Tier ${c.lic.tier} · expires day ${c.lic.exp} · item depth ${depth(it)}` : "Licenses required from day five"}`;
    if (it.d === "ind") return "Indestructible · no measurable wear";
    return Array.isArray(it.d) ? `Durability ${it.d[0]} / ${it.d[1]}` : "Jewelry · no durability";
  }

  function dialog(s, info) {
    const c = current(s), tool = instruments[selected], finding = issues(c, selected);
    const {esc, itemImage, iname} = info, record = c.assays?.[selected];
    const abnormal = finding.length > 0;
    const result = record && (abnormal ? (finding.some(v => v.c) ? "Reportable tell" : "Irregularity found") : "Test passed");
    const status = record && (abnormal ? "warn" : "clear");
    const passedPrediction = record && record.prediction === (abnormal ? "fault" : "clear");
    const image = itemImage(c.it);
    let clear = tool.clear;
    if (selected === "seal" && !c.lic) clear = "No matching mark appears in your ledger. Licenses are checked from day five.";
    if (selected === "gauge" && !Array.isArray(c.it.d)) clear = c.it.d === "ind" ? "The gauge leaves no scratch on the indestructible surface." : "Jewelry carries no durability reading.";
    const report = record ? `
      <section class="wb-results ${status}" role="status" tabindex="-1"><h3>${result}</h3>
      <p>${abnormal ? finding.map(v => esc(v.why)).join(". ") + "." : clear}</p>
      ${abnormal && !finding.some(v => v.c) ? "<p>The Watch pays no bounty for this finding.</p>" : ""}
      <div class="wb-pay">${passedPrediction ? "You called it. Cain pays 15g." : "Your prediction missed. No fee earned."}</div></section>` :
      oil(s) ? `<div class="wb-predict"><p><b>Predict the reading</b> · 1 oil per test</p><div>
      <button class="wb-choice" data-a="assay-test" data-k="clear">In order</button>
      <button class="wb-choice wb-choice-fault" data-a="assay-test" data-k="fault">Irregular</button></div>
      <small>Cain pays 15g for a correct prediction.</small></div>` :
      `<p class="wb-dry">The oil flask is dry. Wirt refills it at dawn.</p>`;
    return `<article class="wb-dialog" role="dialog" aria-modal="true" aria-labelledby="wb-title">
      <header class="wb-head"><div><p>Tristram · Day ${s.day}</p><h2 id="wb-title">Appraisal Bench</h2></div>
      <button class="wb-exit" data-a="assay-close" aria-label="Close appraisal bench">×</button></header>
      <div class="wb-layout"><div class="wb-specimen wb-${selected}">
        <div class="wb-mount"><div class="wb-ring"></div>${image ? `<img class="wb-item" src="${esc(image)}" alt="">` : ""}</div>
        <div class="wb-caption"><p>${esc(c.name)}’s lot</p><h3>${esc(iname(c.it))}</h3>
        <span>${sample(c, info)}</span></div></div>
        <div class="wb-tools"><div class="wb-supply"><h3>Instruments</h3><span><i></i>${oilLabel(s)}</span></div>
          <div class="wb-rack" role="group" aria-label="Choose an instrument">${Object.entries(instruments).map(([key, t]) => `<button data-a="assay-tool" data-k="${key}" aria-pressed="${key === selected}"><img src="img/u-${t.icon}.webp" alt=""><span>${t.name}</span></button>`).join("")}</div>
          <h3 class="wb-domain">${tool.domain}</h3><p class="wb-instruction">${tool.instruction}</p>
          ${report}
        </div></div><footer><button data-a="assay-close" class="btn">Back to seller</button></footer>
      </article>`;
  }
  return { button, dialog, handle, ready };
})();
