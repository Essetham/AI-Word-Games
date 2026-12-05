(function (root) {
  'use strict';
  const STORAGE_KEY = 'l0-verb-sound-v1';
  let ctx = null;
  let master = null;
  let reverb = null;
  let noiseCache = null;
  let vocalBusNode = null;
  function loadPref() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(STORAGE_KEY);
      return raw == null ? true : raw === 'true';
    } catch (_) { return true; }
  }
  let enabled = loadPref();
  function isEnabled() { return enabled; }
  function setEnabled(value) {
    enabled = Boolean(value);
    try { root.localStorage && root.localStorage.setItem(STORAGE_KEY, String(enabled)); } catch (_) {}
    if (!enabled && typeof root !== 'undefined' && root.speechSynthesis) {
      try { root.speechSynthesis.cancel(); } catch (_) {}
    }
  }
  function toggle() { setEnabled(!enabled); return enabled; }
  function context() {
    try {
      if (ctx) return ctx;
      const AudioContextClass = root.AudioContext || root.webkitAudioContext;
      if (!AudioContextClass) return null;
      ctx = new AudioContextClass();
      return ctx;
    } catch (_) { return null; }
  }
  function live() {
    const audio = context();
    if (!audio) return null;
    try { if (audio.state === 'suspended') audio.resume(); } catch (_) {}
    return audio;
  }
  function clampNum(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function masterBus(audio) {
    if (master && master.audio === audio) return master;
    const input = audio.createGain();
    input.gain.value = 0.9;
    const comp = audio.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 12;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.004;
    comp.release.value = 0.22;
    input.connect(comp);
    comp.connect(audio.destination);
    master = { audio, input, comp };
    return master;
  }
  function makeImpulse(audio, seconds, decay) {
    const len = Math.max(1, Math.floor(audio.sampleRate * seconds));
    const buffer = audio.createBuffer(2, len, audio.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (1 - Math.exp(-i / (audio.sampleRate * 0.012)));
      }
    }
    return buffer;
  }
  function reverbSend(audio) {
    if (reverb && reverb.audio === audio) return reverb;
    const convolver = audio.createConvolver();
    convolver.buffer = makeImpulse(audio, 1.6, 2.8);
    const wet = audio.createGain();
    wet.gain.value = 0.22;
    const send = audio.createGain();
    send.gain.value = 1;
    send.connect(convolver);
    convolver.connect(wet);
    wet.connect(masterBus(audio).input);
    reverb = { audio, send };
    return reverb;
  }
  function vocalBus(audio) {
    if (vocalBusNode && vocalBusNode.audio === audio) return vocalBusNode;
    const input = audio.createGain();
    input.gain.value = 3;
    const eq = audio.createBiquadFilter();
    eq.type = 'peaking';
    eq.frequency.value = 1050;
    eq.Q.value = 0.9;
    eq.gain.value = 6;
    input.connect(eq);
    eq.connect(masterBus(audio).input);
    vocalBusNode = { audio, input };
    return vocalBusNode;
  }
  function connectOutput(audio, node, opts, target) {
    let out = node;
    if (opts.pan && audio.createStereoPanner) {
      const panner = audio.createStereoPanner();
      panner.pan.value = clampNum(opts.pan, -1, 1);
      out.connect(panner);
      out = panner;
    }
    out.connect(target || masterBus(audio).input);
    if (opts.send) {
      const send = audio.createGain();
      send.gain.value = clampNum(opts.send, 0, 1);
      out.connect(send);
      send.connect(reverbSend(audio).send);
    }
  }
  function tone(opts) {
    if (!enabled) return;
    const audio = live();
    if (!audio) return;
    try {
      const t0 = audio.currentTime + (opts.at || 0);
      const dur = Math.max(0.02, opts.dur || 0.1);
      const peak = Math.max(0.0002, opts.gain || 0.06);
      const osc = audio.createOscillator();
      let head = osc;
      osc.type = opts.type || 'triangle';
      osc.frequency.setValueAtTime(opts.from, t0);
      if (opts.to && opts.to !== opts.from) osc.frequency.exponentialRampToValueAtTime(opts.to, t0 + (opts.glide || dur));
      if (opts.detune) osc.detune.setValueAtTime(opts.detune, t0);
      if (opts.filter) {
        const filter = audio.createBiquadFilter();
        filter.type = opts.filter.type || 'lowpass';
        filter.frequency.setValueAtTime(opts.filter.frequency || 2200, t0);
        filter.Q.value = opts.filter.Q === undefined ? 0.8 : opts.filter.Q;
        osc.connect(filter);
        head = filter;
      }
      const gain = audio.createGain();
      const attack = Math.min(Math.max(opts.attack || 0.008, 0.001), dur * 0.9);
      const hold = Math.min(dur * 0.95, Math.max(attack, opts.hold === undefined ? attack : opts.hold));
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
      if (hold > attack) gain.gain.setValueAtTime(peak, t0 + hold);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      head.connect(gain);
      connectOutput(audio, gain, opts);
      if (opts.vibrato) {
        const lfo = audio.createOscillator();
        const depth = audio.createGain();
        lfo.frequency.value = opts.vibrato.rate || 5.2;
        depth.gain.value = opts.vibrato.depth || 5;
        lfo.connect(depth);
        depth.connect(osc.detune);
        lfo.start(t0);
        lfo.stop(t0 + dur + 0.02);
      }
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (_) {}
  }
  function noiseBuffer(audio) {
    if (noiseCache && noiseCache.audio === audio) return noiseCache.buffer;
    const len = Math.max(1, Math.floor(audio.sampleRate));
    const buffer = audio.createBuffer(1, len, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    noiseCache = { audio, buffer };
    return buffer;
  }
  function noiseBurst(opts) {
    if (!enabled) return;
    const audio = live();
    if (!audio) return;
    try {
      const t0 = audio.currentTime + (opts.at || 0);
      const dur = Math.max(0.01, opts.dur || 0.08);
      const peak = Math.max(0.0002, opts.gain || 0.05);
      const src = audio.createBufferSource();
      src.buffer = noiseBuffer(audio);
      src.loop = true;
      const filter = audio.createBiquadFilter();
      filter.type = opts.filterType || 'bandpass';
      filter.frequency.setValueAtTime(opts.from || 400, t0);
      if (opts.to && opts.to !== opts.from) filter.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur);
      filter.Q.value = opts.q === undefined ? 1.2 : opts.q;
      const gain = audio.createGain();
      const attack = Math.min(Math.max(opts.attack || 0.004, 0.001), dur * 0.5);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      connectOutput(audio, gain, opts);
      const offset = Math.random() * Math.max(0, 0.9 - dur);
      src.start(t0, offset, dur + 0.02);
      src.stop(t0 + dur + 0.02);
    } catch (_) {}
  }
  function tap() {
    tone({ from: 520, to: 680, dur: 0.045, gain: 0.06, type: 'triangle', glide: 0.045 });
  }
  function wrong() {
    tone({ from: 290, to: 195, dur: 0.11, gain: 0.08, type: 'triangle', glide: 0.11 });
    tone({ from: 285, to: 190, dur: 0.11, gain: 0.05, type: 'triangle', glide: 0.11 });
    tone({ from: 165, to: 140, dur: 0.1, gain: 0.07, type: 'triangle', at: 0.1, glide: 0.1 });
  }
  function correct(streak) {
    streak = streak || 1;
    const shift = Math.pow(2, Math.min(streak - 1, 6) / 12);
    const base = [523.25, 659.25, 783.99].map(f => f * shift);
    base.forEach((freq, i) => {
      tone({ from: freq, dur: 0.14, gain: 0.07, type: 'triangle', at: i * 0.07 });
      tone({ from: freq * 2, dur: 0.12, gain: 0.02, type: 'sine', at: i * 0.07 });
    });
    if (streak >= 3) tone({ from: 2093 * shift, dur: 0.3, gain: 0.04, type: 'sine', at: 0.22 });
  }
  function star() {
    tone({ from: 1318, dur: 0.22, gain: 0.07, type: 'sine' });
    tone({ from: 2637, dur: 0.2, gain: 0.03, type: 'sine' });
  }
  function whoosh() {
    noiseBurst({ from: 350, to: 2600, dur: 0.13, gain: 0.05 });
    tone({ from: 300, to: 700, dur: 0.13, gain: 0.03, type: 'sine', glide: 0.13 });
  }
  function fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      tone({ from: freq, dur: 0.16, gain: 0.07, type: 'triangle', at: i * 0.09 });
      tone({ from: freq * 2, dur: 0.12, gain: 0.02, type: 'sine', at: i * 0.09 });
    });
    const at = notes.length * 0.09 + 0.05;
    [523.25, 659.25, 783.99].forEach(freq => {
      tone({ from: freq, dur: 0.55, gain: 0.05, type: 'triangle', at });
      tone({ from: freq * 2, dur: 0.4, gain: 0.015, type: 'sine', at });
    });
  }
  function speak(word, opts) {
    const options = opts || {};
    const rate = clampNum(options.rate === undefined ? 0.92 + (bpm - 120) * 0.004 : options.rate, 0.85, 1.35);
    const done = () => { try { options.onEnd && options.onEnd(); } catch (_) {} };
    if (!enabled) { if (options.onEnd) done(); return; }
    try {
      if (!root.speechSynthesis || typeof root.SpeechSynthesisUtterance === 'undefined') { if (options.onEnd) done(); return; }
      root.speechSynthesis.cancel();
      const utterance = new root.SpeechSynthesisUtterance(word);
      utterance.lang = 'en-US';
      utterance.rate = rate;
      utterance.pitch = 1.05;
      if (options.onEnd) {
        let fired = false;
        const fire = () => { if (!fired) { fired = true; done(); } };
        utterance.onend = fire;
        utterance.onerror = fire;
        setTimeout(fire, Math.max(700, Math.round(1400 / rate)));
      }
      root.speechSynthesis.speak(utterance);
    } catch (_) { if (options.onEnd) done(); }
  }
  function clapper() {
    noiseBurst({ from: 900, to: 3000, dur: 0.03, gain: 0.09 });
    tone({ from: 1300, to: 800, dur: 0.03, gain: 0.08, type: 'square', glide: 0.03 });
    tone({ from: 420, dur: 0.05, gain: 0.05, type: 'triangle', at: 0.012 });
  }
  function timeout() {
    tone({ from: 620, to: 470, dur: 0.22, gain: 0.07, type: 'triangle', glide: 0.22 });
    tone({ from: 470, to: 330, dur: 0.3, gain: 0.07, type: 'triangle', at: 0.24, glide: 0.3 });
  }

  // ---------- 4/4 beat clock + synth BGM ----------
  let bpm = 120;
  const perfSec = () => (root.performance && root.performance.now ? root.performance.now() : Date.now()) / 1000;
  function clockSource() {
    if (ctx && ctx.state === 'running') return 'audio';
    return 'perf';
  }
  function clockTime() {
    return clockSource() === 'audio' ? ctx.currentTime : perfSec();
  }
  let clock = { time: perfSec(), beat: 0, source: 'perf' };
  function getBeat() {
    const srcNow = clockSource();
    if (srcNow !== clock.source) {
      const t = clockTime();
      clock = { time: t, beat: beatAt(clock), source: srcNow };
    }
    return beatAt(clock);
  }
  function beatAt(c) {
    const t = c.source === 'audio' && ctx ? ctx.currentTime : (c.source === 'audio' ? clockTime() : perfSec());
    return c.beat + (t - c.time) * bpm / 60;
  }
  function reanchor() {
    const src = clockSource();
    const t = src === 'audio' ? ctx.currentTime : perfSec();
    clock = { time: t, beat: beatAt(clock), source: src };
  }
  function getBpm() { return bpm; }
  function setBpm(val) {
    const v = clampNum(Number(val) || 120, 70, 180);
    if (v === bpm) return;
    reanchor();
    bpm = v;
  }
  function getBarBeat() { return ((getBeat() % 4) + 4) % 4; }
  function nextGridBeat(grid, graceSec) {
    const g = grid || 0.5, grace = graceSec === undefined ? 0.055 : graceSec;
    const cur = getBeat();
    const prev = Math.floor(cur / g) * g;
    if ((cur - prev) * (60 / bpm) <= grace) return cur;
    return Math.ceil(cur / g) * g;
  }
  function nextWholeBeat(minBeatsAhead) {
    return Math.ceil(getBeat() + (minBeatsAhead || 0));
  }
  function beatsToMs(beats) { return beats * (60000 / bpm); }

  const CHORDS = [
    { name: 'C', bass: 130.81, fifth: 196.00, notes: [261.63, 329.63, 392.00], color: 523.25 },
    { name: 'G', bass: 196.00, fifth: 293.66, notes: [246.94, 293.66, 392.00], color: 493.88 },
    { name: 'Am', bass: 110.00, fifth: 164.81, notes: [220.00, 261.63, 329.63], color: 440.00 },
    { name: 'F', bass: 174.61, fifth: 261.63, notes: [261.63, 349.23, 440.00], color: 523.25 },
    { name: 'C', bass: 130.81, fifth: 196.00, notes: [261.63, 329.63, 392.00], color: 523.25 },
    { name: 'G', bass: 196.00, fifth: 293.66, notes: [246.94, 293.66, 392.00], color: 493.88 },
    { name: 'F', bass: 174.61, fifth: 261.63, notes: [261.63, 349.23, 440.00], color: 523.25 },
    { name: 'G7', bass: 196.00, fifth: 293.66, notes: [246.94, 293.66, 349.23], color: 392.00 }
  ];
  function chordAt(bar) { return CHORDS[((bar % CHORDS.length) + CHORDS.length) % CHORDS.length]; }
  const MELODY = [
    [[0, 659.25, 0.7], [1.5, 783.99, 0.45], [2, 659.25, 0.55], [3, 587.33, 0.45]],
    [[0, 587.33, 0.7], [1, 493.88, 0.45], [2, 392.00, 0.75], [3.5, 493.88, 0.35]],
    [[0, 523.25, 0.7], [1, 659.25, 0.45], [2, 440.00, 0.7], [3, 523.25, 0.45]],
    [[0, 440.00, 0.7], [1.5, 523.25, 0.45], [2, 698.46, 0.7], [3, 659.25, 0.45]],
    [[0, 392.00, 0.6], [1, 523.25, 0.45], [2, 659.25, 0.6], [3, 783.99, 0.6]],
    [[0, 698.46, 0.6], [1, 587.33, 0.45], [2, 493.88, 0.6], [3, 587.33, 0.45]],
    [[0, 659.25, 0.6], [1, 523.25, 0.45], [2, 440.00, 0.6], [3, 523.25, 0.45]],
    [[0, 587.33, 0.6], [1, 493.88, 0.45], [2, 392.00, 0.8]]
  ];
  const VOWELS = {
    ah: { f1: 800, f2: 1150, f3: 2900, q1: 5, q2: 6, q3: 7 },
    ooh: { f1: 320, f2: 800, f3: 2400, q1: 6, q2: 7, q3: 8 },
    oh: { f1: 500, f2: 1000, f3: 2600, q1: 6, q2: 7, q3: 8 },
    eh: { f1: 550, f2: 1800, f3: 2500, q1: 5, q2: 6, q3: 7 },
    da: { f1: 400, f2: 1600, f3: 2600, q1: 5, q2: 6, q3: 7 }
  };

  function buildBeatPlan(beatIdx, fever) {
    const pos = ((beatIdx % 4) + 4) % 4;
    const bar = Math.floor(beatIdx / 4);
    const barPos = ((bar % CHORDS.length) + CHORDS.length) % CHORDS.length;
    const chord = CHORDS[barPos];
    const events = [];
    const add = (voice, at, extra) => events.push(Object.assign({ voice, at }, extra));

    if (pos === 0 || pos === 2) add('kick', 0, { gain: 0.1 });
    if (pos === 2 && barPos % 2 === 0) add('kick', 0.75, { gain: 0.05 });
    if (pos === 3 && barPos % 2 === 1) add('kick', 0.5, { gain: 0.045 });
    if (fever) {
      if (pos === 1) add('kick', 0.5, { gain: 0.055 });
      if (pos === 3) add('kick', 0.75, { gain: 0.05 });
    }
    if (pos === 1 || pos === 3) add('snare', 0, { gain: 0.05 });
    if (fever && pos === 2) add('snare', 0.75, { gain: 0.025 });

    const hatStep = fever ? 0.25 : 0.5;
    for (let o = 0; o < 1; o += hatStep) {
      add(fever ? 'shaker' : 'hat', o, { gain: fever ? (o % 0.5 === 0 ? 0.011 : 0.006) : (o === 0 ? 0.02 : 0.013) });
    }
    if (pos === 3 && barPos % 2 === 1) add('openHat', 0.5, { gain: 0.025 });
    if (fever) {
      if (pos === 1 || pos === 3) add('tambourine', 0, { gain: 0.024 });
      if (pos === 3) add('openHat', 0.75, { gain: 0.018 });
    }
    if (pos === 0 && barPos % 4 === 0) add('crash', 0, { gain: 0.03 });
    if (pos === 3 && barPos % 4 === 3) {
      add('snare', 0.25, { gain: 0.03 });
      add('snare', 0.5, { gain: 0.035 });
      add('tom', 0.75, { gain: 0.05 });
    }

    const bassPattern = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
    for (const bp of bassPattern) {
      if (Math.floor(bp) !== pos) continue;
      let freq;
      if (bp === 0 || bp === 1 || bp === 2) freq = chord.bass;
      else if (bp === 0.5 || bp === 2.5) freq = chord.bass * 2;
      else if (bp === 1.5 || bp === 3) freq = chord.fifth;
      else freq = chord.bass * 2;
      add('bass', bp - pos, { freq, dur: fever ? 0.12 : 0.16, gain: fever ? 0.045 : 0.055 });
    }
    if (fever) {
      add('bass', 0.25, { freq: chord.bass * 2, dur: 0.09, gain: 0.03 });
      add('bass', 0.75, { freq: chord.bass, dur: 0.09, gain: 0.03 });
    }

    const stabs = fever ? [0.5, 1.5, 2.5, 3.5] : [1.5, 2.5, 3.5];
    for (const s of stabs) {
      if (Math.floor(s) !== pos) continue;
      add('epiano', s - pos, { notes: [chord.notes[1], chord.notes[2], chord.color], dur: fever ? 0.22 : 0.28, gain: fever ? 0.019 : 0.018 });
    }

    const arpBars = fever || [1, 2, 5, 6].indexOf(barPos) >= 0;
    if (arpBars) {
      const step = fever ? 0.25 : 0.5;
      const cycle = [chord.notes[0], chord.notes[1], chord.notes[2], chord.notes[1]];
      for (let i = 0; i < 1 / step; i++) {
        const note = cycle[(pos * (fever ? 4 : 2) + i) % cycle.length];
        add('arp', i * step, { freq: note, dur: fever ? 0.12 : 0.18, gain: fever ? 0.01 : 0.014 });
      }
    }

    for (const note of MELODY[barPos]) {
      if (Math.floor(note[0]) !== pos) continue;
      add('lead', note[0] - pos, { freq: note[1], dur: note[2], gain: fever ? 0.014 : 0.02 });
    }

    if (fever) {
      if (pos === 0) {
        const voices = [chord.notes[0], chord.notes[1], chord.notes[2], chord.color];
        const pans = [-0.35, 0.25, -0.1, 0.4];
        voices.forEach((freq, i) => add('vocal', 0, { freq, vowel: 'ah', dur: 2.6, gain: 0.065, pan: pans[i] }));
        if (barPos % 4 === 0) add('vocal', 0, { freq: chord.color * 2, vowel: 'ooh', dur: 2.2, gain: 0.032, pan: -0.1 });
      }
      if (pos === 2) {
        [chord.notes[1], chord.notes[2], chord.color].forEach((freq, i) => {
          add('vocal', 0, { freq, vowel: 'ooh', dur: 1.6, gain: 0.048, pan: [0.3, -0.2, 0.1][i] });
        });
      }
      if (pos === 1 || pos === 3) {
        add('vocal', 0, { freq: chord.notes[2], vowel: 'eh', dur: 0.16, gain: 0.075, pan: 0.2 });
        add('vocal', 0.5, { freq: chord.notes[1], vowel: 'da', dur: 0.12, gain: 0.05, pan: -0.2 });
      }
    }
    return events;
  }

  function kick(at, gain) {
    tone({ from: 150, to: 48, dur: 0.1, gain: gain || 0.1, type: 'sine', at, glide: 0.1 });
    noiseBurst({ from: 1800, to: 3200, dur: 0.018, gain: (gain || 0.1) * 0.18, at, filterType: 'highpass', q: 0.7 });
  }
  function snare(at, gain) {
    noiseBurst({ from: 1200, to: 2400, dur: 0.07, gain: gain || 0.05, at });
    tone({ from: 190, to: 150, dur: 0.05, gain: (gain || 0.05) * 0.55, type: 'triangle', at, glide: 0.05 });
  }
  function hat(at, gain) {
    noiseBurst({ from: 6500, to: 8000, dur: 0.025, gain: gain || 0.018, at, filterType: 'highpass', q: 0.8 });
  }
  function openHat(at, gain) {
    noiseBurst({ from: 5000, to: 7000, dur: 0.16, gain: gain || 0.025, at, filterType: 'highpass', q: 0.7 });
  }
  function shaker(at, gain) {
    noiseBurst({ from: 4500, to: 7500, dur: 0.04, gain: gain || 0.012, at, q: 1.6 });
  }
  function tambourine(at, gain) {
    noiseBurst({ from: 7000, to: 9000, dur: 0.09, gain: gain || 0.028, at, filterType: 'highpass', q: 0.9 });
    tone({ from: 2400, dur: 0.03, gain: (gain || 0.028) * 0.22, type: 'sine', at });
  }
  function crash(at, gain) {
    noiseBurst({ from: 3200, to: 2200, dur: 0.55, gain: gain || 0.03, at, filterType: 'highpass', q: 0.5 });
    noiseBurst({ from: 6000, to: 4200, dur: 0.35, gain: (gain || 0.03) * 0.5, at, q: 0.8 });
  }
  function tom(at, gain) {
    tone({ from: 230, to: 120, dur: 0.12, gain: gain || 0.05, type: 'sine', at, glide: 0.12 });
  }
  function epiano(freq, at, dur, gain) {
    tone({ from: freq, dur, gain, type: 'sine', at, attack: 0.005 });
    tone({ from: freq * 2, dur: dur * 0.62, gain: gain * 0.28, type: 'sine', at, attack: 0.004 });
    tone({ from: freq * 3, dur: dur * 0.4, gain: gain * 0.1, type: 'triangle', at, attack: 0.004 });
  }
  function pluck(freq, at, dur, gain) {
    tone({ from: freq, dur, gain, type: 'triangle', at, attack: 0.004, filter: { type: 'lowpass', frequency: 2800, Q: 0.8 }, send: 0.16 });
    tone({ from: freq * 2, dur: dur * 0.55, gain: gain * 0.22, type: 'sine', at, attack: 0.003, send: 0.12 });
  }
  function lead(freq, at, dur, gain) {
    tone({ from: freq, dur, gain, type: 'triangle', at, attack: 0.02, hold: dur * 0.62, vibrato: { rate: 5.4, depth: 4 }, filter: { type: 'lowpass', frequency: 3400, Q: 0.8 }, send: 0.2 });
  }
  function vocal(opts) {
    if (!enabled) return;
    const audio = live();
    if (!audio) return;
    try {
      const t0 = audio.currentTime + (opts.at || 0);
      const dur = Math.max(0.08, opts.dur || 0.3);
      const peak = Math.max(0.0002, opts.gain || 0.02);
      const vowel = VOWELS[opts.vowel] || VOWELS.ah;
      const oscA = audio.createOscillator();
      const oscB = audio.createOscillator();
      oscA.type = 'sawtooth';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(opts.from, t0);
      oscB.frequency.setValueAtTime(opts.from, t0);
      oscB.detune.setValueAtTime(9, t0);
      const body = audio.createBiquadFilter();
      body.type = 'lowpass';
      body.frequency.value = 3000;
      body.Q.value = 0.6;
      const mix = audio.createGain();
      mix.gain.value = 0.55;
      oscA.connect(body);
      oscB.connect(body);
      body.connect(mix);
      const env = audio.createGain();
      const attack = Math.min(0.18, dur * 0.35);
      const hold = Math.max(attack, dur * 0.62);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(peak, t0 + attack);
      env.gain.setValueAtTime(peak, t0 + hold);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      const bands = [
        [vowel.f1, vowel.q1, 1.0],
        [vowel.f2, vowel.q2, 0.65],
        [vowel.f3, vowel.q3, 0.35]
      ];
      for (const band of bands) {
        const filter = audio.createBiquadFilter();
        const level = audio.createGain();
        filter.type = 'bandpass';
        filter.frequency.value = band[0];
        filter.Q.value = band[1];
        level.gain.value = band[2];
        mix.connect(filter);
        filter.connect(level);
        level.connect(env);
      }
      const dry = audio.createGain();
      dry.gain.value = 0.12;
      mix.connect(dry);
      dry.connect(env);
      const lfo = audio.createOscillator();
      const depth = audio.createGain();
      lfo.frequency.value = 5.2;
      depth.gain.value = 5;
      lfo.connect(depth);
      depth.connect(oscA.detune);
      depth.connect(oscB.detune);
      connectOutput(audio, env, { pan: opts.pan, send: 0.42 }, vocalBus(audio).input);
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.02);
      oscA.start(t0);
      oscB.start(t0);
      oscA.stop(t0 + dur + 0.02);
      oscB.stop(t0 + dur + 0.02);
    } catch (_) {}
  }
  function feverSwell() {
    if (!enabled) return;
    const audio = live();
    if (!audio) return;
    noiseBurst({ from: 300, to: 5200, dur: 0.45, gain: 0.04, q: 1.4, send: 0.2 });
    [523.25, 783.99].forEach((freq, i) => {
      tone({ from: freq, to: freq * 2, dur: 0.5, gain: 0.026, type: 'triangle', at: i * 0.03, glide: 0.5, filter: { type: 'lowpass', frequency: 2400, Q: 1 }, send: 0.4, pan: (i - 1) * 0.3 });
    });
    const chord = chordAt(Math.floor(getBeat() / 4));
    chord.notes.forEach((freq, i) => {
      vocal({ from: freq, vowel: 'ah', dur: 0.55, gain: 0.06, at: i * 0.02, pan: (i - 1) * 0.3 });
    });
    crash(0.02, 0.035);
  }
  function feverTail() {
    if (!enabled) return;
    const audio = live();
    if (!audio) return;
    [783.99, 523.25, 392.00].forEach((freq, i) => {
      vocal({ from: freq, vowel: 'ooh', dur: 0.5, gain: 0.03, at: i * 0.08, pan: (i - 1) * 0.3 });
    });
    noiseBurst({ from: 2400, to: 600, dur: 0.5, gain: 0.02, q: 1.2, send: 0.2 });
  }

  let bgmOn = false, bgmTimer = null, bgmNextBeat = 0, feverOn = false;
  function setFever(active) {
    const next = Boolean(active);
    if (next === feverOn) return feverOn;
    feverOn = next;
    if (next) feverSwell();
    return feverOn;
  }
  function isFever() { return feverOn; }
  function scheduleBeatNote(beatIdx, audioTime) {
    if (!enabled) return;
    const audio = live();
    if (!audio) return;
    const spb = 60 / bpm;
    const at0 = Math.max(0, audioTime - audio.currentTime);
    const events = buildBeatPlan(beatIdx, feverOn);
    for (const event of events) {
      const at = at0 + (event.at || 0) * spb;
      const dur = (event.dur || 0.2) * spb;
      switch (event.voice) {
        case 'kick': kick(at, event.gain); break;
        case 'snare': snare(at, event.gain); break;
        case 'hat': hat(at, event.gain); break;
        case 'openHat': openHat(at, event.gain); break;
        case 'shaker': shaker(at, event.gain); break;
        case 'tambourine': tambourine(at, event.gain); break;
        case 'crash': crash(at, event.gain); break;
        case 'tom': tom(at, event.gain); break;
        case 'bass': tone({ from: event.freq, dur, gain: event.gain, type: 'triangle', at, attack: 0.006, send: 0.08 }); break;
        case 'epiano': event.notes.forEach((freq, i) => epiano(freq, at + i * 0.006, dur, event.gain)); break;
        case 'arp': pluck(event.freq, at, dur, event.gain); break;
        case 'lead': lead(event.freq, at, dur, event.gain); break;
        case 'vocal': vocal({ from: event.freq, vowel: event.vowel, dur, gain: event.gain, at, pan: event.pan }); break;
        default: break;
      }
    }
  }
  function bgmTick() {
    if (!bgmOn || !ctx || ctx.state !== 'running') return;
    const curBeat = beatAt(clock);
    const spb = 60 / bpm;
    const horizon = ctx.currentTime + 0.12;
    if (bgmNextBeat < curBeat - 1) bgmNextBeat = Math.ceil(curBeat);
    while (true) {
      const beatTime = clock.time + (bgmNextBeat - clock.beat) * spb;
      if (beatTime > horizon) break;
      if (beatTime >= ctx.currentTime - 0.02) scheduleBeatNote(bgmNextBeat, beatTime);
      bgmNextBeat += 1;
    }
  }
  function startBgm() {
    if (bgmOn) return;
    const audio = live();
    if (!audio) return;
    bgmOn = true;
    reanchor();
    bgmNextBeat = Math.ceil(getBeat());
    if (bgmTimer) clearInterval(bgmTimer);
    bgmTimer = setInterval(bgmTick, 25);
  }
  function stopBgm() {
    bgmOn = false;
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  }
  function isBgmPlaying() { return bgmOn; }
  function unlock() {
    const audio = live();
    if (audio && audio.state === 'running') reanchor();
    return audio;
  }
  const beat = { getBpm, setBpm, getBeat, getBarBeat, nextGridBeat, nextWholeBeat, beatsToMs, startBgm, stopBgm, isBgmPlaying, unlock };
  const music = { buildBeatPlan, chordAt, CHORDS, MELODY, VOWELS };
  const api = { isEnabled, setEnabled, toggle, tap, wrong, correct, star, whoosh, fanfare, speak, beat, clapper, timeout, setFever, isFever, feverTail, music };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root.L0VerbGame = root.L0VerbGame || {}, { audio: api });
})(typeof globalThis !== 'undefined' ? globalThis : this);
