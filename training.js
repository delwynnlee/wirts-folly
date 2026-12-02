// Practice purses, witnesses and bids live only for the duration of a lesson.
const Apprenticeship = (() => {
  const lessons = {
    counter: {name:"Work the counter", icon:"purse", text:"Read a seller’s gear, haggle, report a forgery, and settle a night."},
    bench: {name:"Cain’s workbench", icon:"magnifier", text:"Test a gold-name cleaver and prove who copied its mark.", drill:TrainingBench},
    campaign: {name:"Promises and witnesses", icon:"candle", text:"Keep a promise to Tristram, then decide who gets a witness’s ring.", drill:TrainingCampaign},
    auction: {name:"Midnight Auction", icon:"scales", text:"Read Nib’s counterbid and work a five-lot sale with a practice purse.", drill:TrainingAuction},
    chronicle: {name:"Charters and Chronicle", icon:"tome", text:"Choose your terms, balance the till, and record what survives the week.", drill:TrainingChronicle}
  };
  let lesson = null, exercise = null, visible = false;
  const key = "wirts-folly-lessons-1";
  let completed = new Set();
  try { completed = new Set(JSON.parse(localStorage.getItem(key)) || []); } catch {}
  function finish(id) {
    completed.add(id);
    try { localStorage.setItem(key, JSON.stringify([...completed])); } catch {}
  }
  function open() { visible = true; lesson = null; exercise = null; }
  function close() { visible = false; lesson = null; exercise = null; }
  function enter(id) {
    if (!visible || !Object.hasOwn(lessons,id) || !lessons[id].drill) return;
    lesson = id;
    exercise = lessons[id].drill.start();
  }
  function act(data) {
    if (!lesson || exercise.complete) return;
    lessons[lesson].drill.act(exercise,data.do,data);
    if (exercise.complete) finish(lesson);
  }
  function screen() {
    const back = '<button class="guide-control" data-a="lessons">All lessons</button>';
    const exit = '<button class="guide-control" data-a="training-close">Leave training</button>';
    const title = lesson ? lessons[lesson].name : "Learn the trade";
    const menu = () => Object.entries(lessons).map(([id,l]) =>
      `<button class="practice-choice" data-a="lesson" data-k="${id}"><img src="img/u-${l.icon}.webp" alt=""><span><b>${l.name}</b><small>${l.text}</small></span>${completed.has(id)?'<span class="practice-check" aria-label="Completed" title="Completed">✓</span>':''}</button>`
    ).join("");
    const content = !lesson
      ? '<p class="practice-intro">New to the stall? Start at the counter. Returning apprentices can choose any lesson. Wirt supplies the practice gold.</p><div class="practice-list">'+menu()+'</div>'
      : lessons[lesson].drill.view(exercise) + (exercise.complete ? '<div class="training-finish"><strong>Lesson complete</strong><button class="btn gold" data-a="lessons">Choose another lesson</button></div>' : '');
    return ["training",`<article class="practice-panel" role="dialog" aria-modal="true" aria-labelledby="lesson-heading"><header><p>Wirt’s apprenticeship</p><nav aria-label="Lesson navigation">${lesson?back:''}${exit}</nav></header><h2 id="lesson-heading" tabindex="-1">${title}</h2>${content}</article>`];
  }
  return {open,close,enter,act,finish,screen,get visible(){return visible},get lesson(){return lesson}};
})();
