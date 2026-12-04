(function (root) {
  'use strict';
  const STORAGE_KEY = 'l0-verb-sound-v1';
  let ctx = null;
  function loadPref() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(STORAGE_KEY);
      return raw === null ? true : raw === 'true';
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
  function tone(opts) {
    if (!enabled) return;
    const audio = live();
    if (!audio) return;
    try {
      const t0 = audio.currentTime + (opts.at || 0);
      const osc = audio.createOscillator(), gain = audio.createGain();
      osc.type = opts.type || 'triangle';
      osc.frequency.setValueAtTime(opts.from, t0);
      if (opts.to && opts.to !== opts.from) osc.frequency.exponentialRampToValueAtTime(opts.to, t0 + (opts.glide || opts.dur));
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(opts.gain || 0.06, t0 + (opts.attack || 0.008));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(t0); osc.stop(t0 + opts.dur + 0.02);
    } catch (_) {}
  }
  function noiseBurst(opts) {
    if (!enabled) return;
    const audio = live();
    if (!audio) return;
    try {
      const t0 = audio.currentTime + (opts.at || 0);
      const len = Math.max(1, Math.floor(audio.sampleRate * opts.dur));
      const buffer = audio.createBuffer(1, len, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = audio.createBufferSource(); src.buffer = buffer;
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(opts.from || 400, t0);
      filter.frequency.exponentialRampToValueAtTime(opts.to || 2400, t0 + opts.dur);
      filter.Q.value = 1.2;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(opts.gain || 0.05, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
      src.connect(filter); filter.connect(gain); gain.connect(audio.destination);
      src.start(t0); src.stop(t0 + opts.dur + 0.02);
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
  function clampNum(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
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

  // BGM scheduler
  let bgmOn = false, bgmTimer = null, bgmNextBeat = 0;
  const BAR_CHORDS = [
    [130.81, 196.0],   // C
    [174.61, 220.0],   // F
    [196.0, 246.94],   // G
    [130.81, 196.0]    // C
  ];
  function scheduleBeatNote(beatIdx, audioTime) {
    if (!enabled) return;
    const posInBar = ((beatIdx % 4) + 4) % 4;
    const bar = Math.floor(beatIdx / 4) % 4;
    const at = Math.max(0, audioTime - (ctx ? ctx.currentTime : 0));
    // kick on 0 & 2 (+ syncopated 3.5 ghost), clap on 1 & 3, hats on eighths
    if (posInBar === 0 || posInBar === 2) {
      tone({ from: 150, to: 48, dur: 0.1, gain: 0.1, type: 'sine', at, glide: 0.1 });
    }
    if (posInBar === 1 || posInBar === 3) {
      noiseBurst({ from: 1200, to: 2400, dur: 0.07, gain: 0.05, at });
    }
    // hats on eighths
    for (const off of [0, 0.5]) {
      noiseBurst({ from: 5200, to: 7600, dur: 0.025, gain: off === 0 ? 0.02 : 0.013, at: at + off * (60 / bpm) });
    }
    // bouncy bass progression C-F-G-C
    const chord = BAR_CHORDS[bar];
    const bassPattern = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
    for (const bp of bassPattern) {
      if (Math.floor(bp) !== posInBar) continue;
      const off = (bp - posInBar) * (60 / bpm);
      const oct = (bp % 2 === 0.5) ? 2 : 1;
      tone({ from: chord[0] * oct, dur: 0.16, gain: 0.055, type: 'triangle', at: at + off });
    }
    // soft chord pad sparkle on beat 0
    if (posInBar === 0) {
      for (const f of chord) {
        tone({ from: f * 2, dur: 0.5, gain: 0.018, type: 'sine', at });
      }
    }
  }
  function bgmTick() {
    if (!bgmOn || !ctx || ctx.state !== 'running') return;
    const curBeat = beatAt(clock);
    const spb = 60 / bpm;
    const horizon = ctx.currentTime + 0.12;
    // initialize scheduler position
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
  const api = { isEnabled, setEnabled, toggle, tap, wrong, correct, star, whoosh, fanfare, speak, beat, clapper, timeout };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root.L0VerbGame = root.L0VerbGame || {}, { audio: api });
})(typeof globalThis !== 'undefined' ? globalThis : this);
