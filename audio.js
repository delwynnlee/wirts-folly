// Original score and Foley for Wirt's counter. All audio is generated locally.
window.WirtAudio = (() => {
  let ctx, room, wind, master, noise, windSource;
  let muted = false, scene = "title", late = false, permitted = false;
  let nextBar = 0, bar = 0, timer, ensemble, schedulingScore = false;

  // Four phrases for paired lute strings, in D minor with a low E-flat turn.
  // Entries give the beat within the bar and the note's MIDI number.
  const phrases = [
    [[0,50],[.75,57],[1.5,62],[2.5,65],[3,64]],
    [[0,46],[1,53],[1.75,60],[2.75,62]],
    [[0,48],[.75,55],[1.5,63],[2,62],[3.25,55]],
    [[0,45],[1.25,52],[2,61],[3,57]]
  ];
  const evening = [
    [[0,38],[1.5,57],[2.5,62]],
    [[0,39],[1.75,58],[3,55]],
    [[0,43],[1,50],[2.75,58]],
    [[0,45],[1.5,57],[3,61]]
  ];
  const responses = [
    [[2.25,69],[3.5,67]], [[2,65],[3.25,62]],
    [[1.25,67],[3.5,63]], [[2.25,64],[3.5,61]]
  ];
  // In the auction cellar a low viol holds while a single string plays in gaps.
  const cellar = [
    [[0,43],[1.5,50],[2.75,58]], [[0,42],[2,50],[3,57]],
    [[0,39],[1.5,51],[2.75,56]], [[0,38],[2,45],[3.25,54]]
  ];
  const strings = new Map();
  const hz = note => 440 * 2 ** ((note - 69) / 12);

  function create() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    master = ctx.createGain();
    master.gain.value = .72;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -15;
    limiter.ratio.value = 5;
    master.connect(limiter).connect(ctx.destination);

    // Short, diffuse stone-room reflections. The impulse is computed once.
    room = ctx.createConvolver();
    const length = Math.floor(ctx.sampleRate * 1.45);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < length; i++) {
        last = .36 * last + .64 * (Math.random() * 2 - 1);
        data[i] = i > ctx.sampleRate * .024 ? last * (1-i/length) ** 4 : 0;
      }
    }
    room.buffer = impulse;
    const wet = ctx.createGain();
    wet.gain.value = .19;
    room.connect(wet).connect(master);
    setEnsemble();

    noise = ctx.createBuffer(1, 2 * ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    windSource = ctx.createBufferSource();
    windSource.buffer = noise;
    windSource.loop = true;
    const low = ctx.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 530;
    const high = ctx.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = 90;
    wind = ctx.createGain();
    wind.gain.value = .036;
    windSource.connect(high).connect(low).connect(wind).connect(master);
    windSource.start();
  }

  function setEnsemble() {
    if (ensemble) {
      const fading = ensemble;
      fading.gain.setTargetAtTime(.00001, ctx.currentTime, .075);
      setTimeout(() => fading.disconnect(), 450);
    }
    ensemble = ctx.createGain();
    ensemble.connect(master);
    ensemble.connect(room);
  }

  function voice(source, time, duration, peak, attack, pan = 0, reverberate = true) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(.00001, time);
    gain.gain.linearRampToValueAtTime(peak, time + attack);
    gain.gain.exponentialRampToValueAtTime(.00001, time + duration);
    const nodes = [source, gain];
    let out = source.connect(gain);
    if (pan && ctx.createStereoPanner) {
      const position = ctx.createStereoPanner();
      position.pan.value = pan;
      out = out.connect(position);
      nodes.push(position);
    }
    out.connect(schedulingScore ? ensemble : master);
    if (reverberate && !schedulingScore) out.connect(room);
    return () => nodes.forEach(node => node.disconnect());
  }

  // Karplus–Strong waveguide. Store the impulse response for each played note.
  function string(note, time, volume, pan, detune = 0) {
    if (!strings.has(note)) {
      const length = Math.max(2, Math.round(ctx.sampleRate / hz(note) - .5));
      const loop = new Float32Array(length);
      for (let i = 0; i < length; i++) loop[i] = Math.random() * 2 - 1;
      // A pluck away from the bridge suppresses a regular series of harmonics.
      const excitation = loop.slice();
      const offset = Math.round(length * .19);
      for (let i = 0; i < length; i++) loop[i] -= excitation[(i + offset) % length];
      const sample = ctx.createBuffer(1, Math.ceil(ctx.sampleRate*2.7), ctx.sampleRate);
      const data = sample.getChannelData(0);
      for (let i = 0, k = 0; i < data.length; i++) {
        const v = loop[k], next = (k+1) % length;
        data[i] = v;
        loop[k] = .498 * (v + loop[next]);
        k = next;
      }
      strings.set(note, sample);
    }
    const src = ctx.createBufferSource();
    src.buffer = strings.get(note);
    src.playbackRate.value = 2 ** (detune / 1200);
    src.onended = voice(src, time, 2.6, volume, .008, pan);
    src.start(time);
    src.stop(time + 2.6);
  }

  function tone(frequency, time, duration, volume, attack = .006, pan = 0, endFrequency) {
    const src = ctx.createOscillator();
    src.frequency.setValueAtTime(frequency, time);
    if (endFrequency) src.frequency.exponentialRampToValueAtTime(endFrequency, time + duration);
    src.onended = voice(src, time, duration, volume, attack, pan);
    src.start(time);
    src.stop(time + duration);
  }

  function scrape(time, duration, center, volume, pan = 0) {
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    src.buffer = noise;
    src.loop = true;
    filter.type = "bandpass";
    filter.frequency.value = center;
    filter.Q.value = .7;
    src.connect(filter);
    const clear = voice(filter, time, duration, volume, .008, pan, false);
    src.onended = () => {src.disconnect(); clear();};
    src.start(time, Math.random());
    src.stop(time + duration);
  }

  function bell(f, t, volume, pan, duration) {
    [[1,1],[2.37,.34],[2.94,.21],[4.11,.11]].forEach(([partial, gain], i) => {
      tone(f * partial, t + i*.002, duration/(1+.45*i), volume*gain, .005, pan);
    });
  }

  function playCellarBar(time) {
    const notes = cellar[bar % cellar.length], beat = .96;
    for (const [b, note] of notes) string(note, time + b*beat, .112, -.32);
    const bass = hz(notes[0][1] - 12);
    tone(bass, time, beat*3.9, .059, .67, .12);
    tone(bass*2.01, time+.2, beat*3.25, .025, .58, .22);
    // The rafters tick, and the street wind falls away behind the cellar door.
    wind.gain.setTargetAtTime(.012, time, .65);
    if (bar % 2 === 0) {
      scrape(time+beat*2, .22, 340, .082, .66);
      tone(154, time+beat*2.04, .16, .018, .01, .65, 109);
    }
    bar++;
    return 4*beat;
  }

  function playBar(time) {
    if (scene === "auction") return playCellarBar(time);
    const dark = scene === "night" || scene === "end";
    const beat = dark ? 1.03 : .86;
    const phrase = (dark ? evening : phrases)[bar % 4];
    const volume = scene === "counter" ? .094 : .14;
    for (const [b, note] of phrase) {
      const t = time + beat*b;
      string(note, t, volume, -.21);
      string(note, t + .027, volume*.56, .26, 5);
    }
    // A second player answers only in alternating phrases.
    if (!dark && bar % 8 >= 4) {
      for (const [b, note] of responses[bar % 4]) {
        string(note, time + beat*b, volume*.68, .54, -2);
      }
    }
    if ((late && bar % 2 === 0) || dark) {
      const f = hz(phrase[0][1] - (dark ? 0 : 12));
      tone(f, time+.1, beat*3.9, .045, .85, -.15);
      tone(f*1.502, time+.35, beat*3, .016, .55, .2);
    }
    wind.gain.setTargetAtTime(dark ? .06 : .027 + (bar % 3)*.008, time, 1);
    if (bar % 8 === 4 && scene !== "counter") bell(hz(43), time+.2, .04, -.64, 3.5);
    if (bar % 2 === 1) scrape(time+beat*2.6, .09, 1900, .05, .57);
    bar++;
    return beat*4;
  }

  function schedule() {
    if (!ctx || muted || document.hidden || ctx.state !== "running") return;
    const now = ctx.currentTime;
    if (nextBar < now) nextBar = now + .12;
    if (nextBar <= now + .32) {
      schedulingScore = true;
      try { nextBar += playBar(nextBar); }
      finally { schedulingScore = false; }
    }
  }

  function sync() {
    if (!ctx) return;
    clearInterval(timer);
    if (muted || document.hidden || !permitted) {
      ctx.suspend().catch(() => {});
      return;
    }
    ctx.resume().then(schedule).catch(() => {});
    timer = setInterval(schedule, 220);
  }

  function unlock() {
    if (muted || document.hidden) return;
    try {
      if (!ctx) create();
      if (!ctx) return;
      if (!permitted || ctx.state !== "running") {
        permitted = true;
        sync();
      }
    } catch { /* Browsers without audio can still play the complete campaign. */ }
  }

  function setMuted(value) {
    const changed = muted !== Boolean(value);
    muted = Boolean(value);
    if (changed) sync();
  }

  function setScene(next, day) {
    if (ctx && next !== scene && (scene === "auction" || next === "auction")) {
      setEnsemble();
      bar = 0;
      nextBar = ctx.currentTime + .13;
    }
    scene = next;
    late = day >= 5;
  }

  function cue(kind) {
    if (!ctx || muted || document.hidden || !permitted) return;
    const t = ctx.currentTime + .012;
    switch (kind) {
      case "coin":
        [.0,.071,.162].forEach((d,i) => {
          bell(1290+i*137, t+d, .052-i*.008, .27-i*.25, .34-i*.06);
          scrape(t+d, .046, 3100, .065);
        });
        break;
      case "auction-bid":
        // A knuckle on the table, answered by a rival on the far side.
        tone(194,t,.115,.15,.004,-.4,90); scrape(t,.075,715,.20,-.4);
        tone(227,t+.155,.10,.10,.004,.48,127); scrape(t+.155,.075,880,.12,.48);
        break;
      case "auction-sold":
        // The hammer and brass ring are neutral: a winning bid may lose money.
        tone(255,t,.20,.20,.004,.22,56); scrape(t,.105,1190,.31,.22);
        tone(370,t+.006,.13,.055,.004,.25);
        bell(730,t+.24,.069,-.18,.68); bell(1110,t+.32,.036,-.28,.34);
        break;
      case "auction-pass":
        scrape(t,.25,830,.19,-.32); scrape(t+.20,.23,510,.13,.4);
        tone(125,t+.32,.105,.083,.012,.43,86);
        break;
      case "auction-test":
        scrape(t,.16,1330,.13,-.3); bell(1180,t+.10,.047,.18,.52);
        tone(1645,t+.15,.31,.027,.035,.2);
        break;
      case "bell": bell(237, t, .08, -.37, 1.6); break;
      case "stamp": tone(138,t,.18,.23,.008,0,48); scrape(t,.13,570,.28); break;
      case "good":
        [57,62,65,69].forEach((n,i) => string(n, t+i*.085, .28, -.2+i*.13));
        break;
      case "bad":
        bell(125,t,.125,-.16,.9); bell(118,t+.19,.085,.16,1.2);
        break;
      case "boom": tone(72,t,.76,.15,.045,0,36); scrape(t,.44,175,.20); break;
      case "book": scrape(t,.25,1420,.20,-.17); scrape(t+.065,.26,2450,.09,.17); break;
      case "slide": scrape(t,.32,730,.21,-.29); tone(155,t+.20,.08,.068); break;
      case "offer": bell(811,t,.055,.17,.32); break;
      case "inspect": scrape(t,.07,2400,.09); tone(1320,t+.025,.14,.024,.003,.18); break;
      case "tick": tone(590,t,.075,.05); break;
    }
  }
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", () => { clearInterval(timer); ctx?.suspend().catch(() => {}); });
  window.addEventListener("pageshow", sync);
  return { cue, unlock, setMuted, setScene };
})();
