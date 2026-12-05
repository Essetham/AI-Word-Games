'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const catalog = require('../../Game/catalog.js');
const game = require('../../Game/game.js');

test('catalog matches the source CSV exactly', () => {
  const csv = path.join(__dirname, '../data/l0-words.csv');
  const script = "import csv,json,sys; r=list(csv.reader(open(sys.argv[1],encoding='utf-8-sig'))); print(json.dumps([[x[0],x[1],x[2]] for x in r[1:] if len(x)>2 and x[1].strip().startswith('\\u52a8\\u8bcd')]))";
  const rows = JSON.parse(execFileSync('python', ['-c', script, csv], { encoding: 'utf8' }));
  assert.deepEqual(catalog.VOCABULARY.map(x => [x.word, x.partOfSpeech, x.meaning]), rows);
  assert.equal(rows.length, 42);
  assert.equal(catalog.ACTIVE_VERBS.length, 39);
  assert.deepEqual(catalog.VOCABULARY.filter(x => x.status === 'deferred').map(x => x.word), ['want', 'like', 'can']);
  assert.equal(catalog.VOCABULARY[0].id, 'wake-up');
});

test('orders and options are stable, unique, symmetric and unambiguous', () => {
  for (const [a, conflicts] of Object.entries(catalog.CONFLICTS)) {
    for (const b of conflicts) assert.ok(catalog.CONFLICTS[b].includes(a));
  }
  const positions = new Set();
  for (let seed = 0; seed < 30; seed++) {
    const order = catalog.getOrder(seed);
    assert.equal(new Set(order).size, 39);
    assert.deepEqual(order, catalog.getOrder(seed));
    for (const id of order) {
      const options = catalog.getOptions(seed, id);
      assert.equal(new Set(options).size, 4);
      assert.equal(options.filter(x => x === id).length, 1);
      assert.deepEqual(options, catalog.getOptions(seed, id));
      for (const a of options) for (const b of options) assert.ok(!(catalog.CONFLICTS[a] || []).includes(b));
      positions.add(options.indexOf(id));
    }
  }
  assert.equal(positions.size, 4);
});

test('wrong answers, duplicate callbacks and full session progression', () => {
  let state = game.createGameState(123);
  for (let i = 0; i < 39; i++) {
    const answer = game.currentVerb(state);
    if (i === 0) {
      const wrong = game.currentOptions(state).find(x => x !== answer);
      state = game.chooseAnswer(state, wrong);
      assert.equal(game.chooseAnswer(state, wrong), state);
    }
    state = game.chooseAnswer(state, answer);
    assert.equal(state.phase, 'celebrating');
    assert.equal(game.advanceGame(state), state);
    assert.equal(game.chooseAnswer(state, answer), state);
    const token = state.sceneToken;
    assert.equal(game.completeCelebration(state, token + 1), state);
    state = game.completeCelebration(state, token);
    assert.equal(game.completeCelebration(state, token), state);
    state = game.advanceGame(state);
  }
  assert.equal(state.phase, 'finished');
  assert.equal(state.score, 38);
  assert.equal(game.advanceGame(state), state);
});

test('saved sessions are replayed strictly and in-flight success resumes solved', () => {
  let s = game.createGameState(19);
  s = game.chooseAnswer(s, game.currentVerb(s));
  const restored = game.validateSavedState(JSON.parse(JSON.stringify(s)));
  assert.equal(restored.phase, 'solved');
  for (const changes of [{ version: 999 }, { seed: -1 }, { score: 9 }, { round: 2 }, { phase: 'finished' }]) {
    assert.equal(game.validateSavedState({ ...s, ...changes }), null);
  }
  assert.equal(game.validateSavedState({ ...s, answers: [...s.answers, s.answers[0]] }), null);
  assert.equal(game.validateSavedState({ ...s, answers: [{ ...s.answers[0], correct: false }] }), null);
  let full = game.createGameState(88);
  for (let i = 0; i < 39; i++) {
    full = game.chooseAnswer(full, game.currentVerb(full));
    assert.equal(game.validateSavedState(full).phase, 'solved');
    full = game.completeCelebration(full, full.sceneToken);
    assert.equal(game.validateSavedState(full).phase, 'solved');
    full = game.advanceGame(full);
    assert.equal(game.validateSavedState(full).phase, full.phase);
  }
  assert.equal(game.validateSavedState({ ...full, sceneToken: 0 }), null);
  assert.equal(game.validateSavedState({ ...full, answers: full.answers.slice(0, -1) }), null);
});

test('challenge defaults and timed presets', () => {
  assert.deepEqual(game.CHALLENGE_DEFAULTS, { type: 'timed', timeSec: 30, count: 8 });
  assert.deepEqual(game.TIMED_PRESETS, [30, 60, 'endless']);
});

test('parseChallengeType falls back to timed unless count', () => {
  assert.equal(game.parseChallengeType('count'), 'count');
  assert.equal(game.parseChallengeType('timed'), 'timed');
  assert.equal(game.parseChallengeType(null), 'timed');
  assert.equal(game.parseChallengeType('endless'), 'timed');
  assert.equal(game.parseChallengeType(''), 'timed');
});

test('parseChallengeTime accepts only 30, 60 or endless', () => {
  assert.equal(game.parseChallengeTime('endless'), 'endless');
  assert.equal(game.parseChallengeTime(30), 30);
  assert.equal(game.parseChallengeTime('30'), 30);
  assert.equal(game.parseChallengeTime(60), 60);
  assert.equal(game.parseChallengeTime('60'), 60);
  assert.equal(game.parseChallengeTime(null), 30);
  assert.equal(game.parseChallengeTime(45), 30);
  assert.equal(game.parseChallengeTime('abc'), 30);
});

test('formatClockSec formats non-negative ms as M:SS', () => {
  assert.equal(game.formatClockSec(0), '0:00');
  assert.equal(game.formatClockSec(65000), '1:05');
  assert.equal(game.formatClockSec(59999), '0:59');
  assert.equal(game.formatClockSec(60000), '1:00');
  assert.equal(game.formatClockSec(-500), '0:00');
  assert.equal(game.formatClockSec(3600000), '60:00');
});

test('formatCountdownSec ceilings remaining ms into seconds', () => {
  assert.equal(game.formatCountdownSec(30000), '30s');
  assert.equal(game.formatCountdownSec(29500), '30s');
  assert.equal(game.formatCountdownSec(0), '0s');
  assert.equal(game.formatCountdownSec(-100), '0s');
  assert.equal(game.formatCountdownSec(1), '1s');
});

test('challengeRecordKey keys per challenge preset', () => {
  assert.equal(game.challengeRecordKey('timed', 60), 'timed:60');
  assert.equal(game.challengeRecordKey('timed', 30), 'timed:30');
  assert.equal(game.challengeRecordKey('timed', 'endless'), 'timed:endless');
  assert.equal(game.challengeRecordKey('count', 8), 'count:8');
  assert.equal(game.challengeRecordKey('count', 'endless'), 'count:endless');
});

test('applyChallengeCorrect adds +0.2x every 3 correct answers', () => {
  let st = { streak: 0, multTenths: 10, multProgress: 0 };
  const points = [];
  for (let i = 0; i < 7; i++) {
    st = { ...st, ...game.applyChallengeCorrect(st) };
    points.push(st.points);
  }
  assert.deepEqual(points, [100, 100, 120, 120, 120, 140, 140]);
  assert.equal(st.streak, 7);
  assert.equal(st.multTenths, 14);
  assert.equal(st.multProgress, 1);
});

test('applyChallengeCorrect caps multiplier at 3.0x', () => {
  let st = { streak: 0, multTenths: 10, multProgress: 0 };
  for (let i = 0; i < 60; i++) st = { ...st, ...game.applyChallengeCorrect(st) };
  assert.equal(st.multTenths, 30);
  assert.equal(st.points, 300);
});

test('applyChallengeCorrect applies speed bonus on top of the multiplier', () => {
  let st = { streak: 0, multTenths: 10, multProgress: 0 };
  st = { ...st, ...game.applyChallengeCorrect(st, 0.5) };
  assert.equal(st.points, 150);
  st = { ...st, ...game.applyChallengeCorrect(st, 0.25) };
  assert.equal(st.points, 125);
  st = { ...st, ...game.applyChallengeCorrect(st, 0.5) };
  assert.equal(st.points, 180);
});

test('speedBonusFor maps answer time to 50%, 25% or none', () => {
  assert.equal(game.speedBonusFor(900), 0.5);
  assert.equal(game.speedBonusFor(1500), 0.5);
  assert.equal(game.speedBonusFor(1501), 0.25);
  assert.equal(game.speedBonusFor(2500), 0.25);
  assert.equal(game.speedBonusFor(2501), 0);
  assert.equal(game.speedBonusFor(Infinity), 0);
  assert.equal(game.speedBonusFor(NaN), 0);
  assert.equal(game.SPEED_BONUS_FAST_MS, 1500);
  assert.equal(game.SPEED_BONUS_GOOD_MS, 2500);
});

test('applyChallengeWrong drops 0.4x without resetting to base', () => {
  assert.deepEqual(game.applyChallengeWrong(), { streak: 0, multTenths: 10, multProgress: 0, bpm: 96 });
  assert.deepEqual(game.applyChallengeWrong({ multTenths: 20 }), { streak: 0, multTenths: 16, multProgress: 0, bpm: 96 });
  assert.deepEqual(game.applyChallengeWrong({ multTenths: 12 }), { streak: 0, multTenths: 10, multProgress: 0, bpm: 96 });
  assert.equal(game.CHALLENGE_BASE_BPM, 96);
  assert.equal(game.CHALLENGE_MAX_BPM, 132);
  assert.equal(game.CHALLENGE_BASE_POINTS, 100);
  assert.equal(game.CHALLENGE_MAX_MULT_TENTHS, 30);
});

test('formatMult renders tenths as a one-decimal multiplier', () => {
  assert.equal(game.formatMult(10), '×1.0');
  assert.equal(game.formatMult(13), '×1.3');
  assert.equal(game.formatMult(30), '×3.0');
});

test('OPTION_REVEAL_STEP_BEATS is half a beat', () => {
  assert.equal(game.OPTION_REVEAL_STEP_BEATS, 0.5);
});

test('calcRevealedCount reveals one option per step from the start beat', () => {
  assert.equal(game.calcRevealedCount(10, 9.9, 4), 0);
  assert.equal(game.calcRevealedCount(10, 10, 4), 1);
  assert.equal(game.calcRevealedCount(10, 10.4, 4), 1);
  assert.equal(game.calcRevealedCount(10, 10.5, 4), 2);
  assert.equal(game.calcRevealedCount(10, 11.0, 4), 3);
  assert.equal(game.calcRevealedCount(10, 11.5, 4), 4);
});

test('calcRevealedCount clamps at totalCount and handles empty lists', () => {
  assert.equal(game.calcRevealedCount(10, 12, 4), 4);
  assert.equal(game.calcRevealedCount(10, 99, 4), 4);
  assert.equal(game.calcRevealedCount(10, 10, 0), 0);
  assert.equal(game.calcRevealedCount(10, 10, -2), 0);
  assert.equal(game.calcRevealedCount(0, 1.5, 5), 4);
});

const animals = require('../../Game/animals.js');
const animation = require('../../Game/animation.js');

test('fever constants', () => {
  assert.equal(game.FEVER_FIRST_THRESHOLD, 6);
  assert.equal(game.FEVER_SECOND_THRESHOLD, 16);
  assert.equal(game.FEVER_MAX_PER_RUN, 2);
  assert.equal(game.FEVER_WAVE_SECONDS, 5);
  assert.equal(game.FEVER_TOTAL_SECONDS, 10);
  assert.equal(game.FEVER_POINT_MULT, 2);
  assert.equal(game.FEVER_WAVE_BONUS, 100);
  assert.equal(game.FEVER_PERFECT_BONUS, 200);
  assert.equal(game.FEVER_SLOT_COUNT, 3);
  assert.equal(game.FEVER_WAVES_DEFAULT, 2);
});

test('fever charge combines correct answers and elapsed time', () => {
  assert.equal(game.feverChargeTotal(0, 0), 0);
  assert.equal(game.feverChargeTotal(3, 25000), 5);
  assert.equal(game.feverChargeTotal(6, 0), 6);
  assert.equal(game.feverChargeTotal(10, 60000), 16);
  assert.equal(game.feverChargeTotal(-2, -100), 0);
});

test('nextFeverThreshold is 6 then 16 and stays capped', () => {
  assert.equal(game.nextFeverThreshold(0), 6);
  assert.equal(game.nextFeverThreshold(1), 16);
  assert.equal(game.nextFeverThreshold(2), 16);
});

test('calcFeverSpanBeats keeps each wave at 5 seconds across BPM', () => {
  assert.equal(game.calcFeverSpanBeats(96), 8);
  assert.equal(game.calcFeverSpanBeats(132), 11);
  assert.equal(game.calcFeverSpanBeats(120), 10);
  assert.equal(game.calcFeverSpanBeats(60), 6);
  assert.equal(game.calcFeverSpanBeats(0), 8);
});

test('createFeverWave copies verbs and starts all pending', () => {
  const wave = game.createFeverWave(['sit', 'run', 'jump']);
  assert.deepEqual(wave.verbs, ['sit', 'run', 'jump']);
  assert.deepEqual(wave.statuses, ['pending', 'pending', 'pending']);
  const src = ['sit'];
  const w2 = game.createFeverWave(src);
  src.push('run');
  assert.deepEqual(w2.verbs, ['sit']);
});

test('selectFeverOption resolves non-leftmost picks instantly when W0 pending', () => {
  let wave = game.createFeverWave(['sit', 'run', 'jump']);
  let r = game.selectFeverOption(wave, 'run');
  assert.equal(r.isWrong, false);
  assert.equal(r.selectedIndex, -1);
  assert.deepEqual(r.resolvedIndices, [1]);
  assert.deepEqual(r.wave.statuses, ['pending', 'resolved', 'pending']);
  r = game.selectFeverOption(wave, 'jump');
  assert.deepEqual(r.resolvedIndices, [2]);
  assert.deepEqual(r.wave.statuses, ['pending', 'pending', 'resolved']);
});

test('selectFeverOption W0 becomes selected and resolves on belt exit', () => {
  let wave = game.createFeverWave(['sit', 'run', 'jump']);
  const r = game.selectFeverOption(wave, 'sit');
  assert.equal(r.selectedIndex, 0);
  assert.deepEqual(r.resolvedIndices, []);
  assert.deepEqual(r.wave.statuses, ['selected', 'pending', 'pending']);
  const ex = game.resolveFeverOnBeltExit(r.wave, 'sit');
  assert.deepEqual(ex.resolvedIndices, [0]);
  assert.deepEqual(ex.wave.statuses, ['resolved', 'pending', 'pending']);
  const ex2 = game.resolveFeverOnBeltExit(r.wave, 'run');
  assert.deepEqual(ex2.resolvedIndices, []);
  assert.equal(ex2.wave, r.wave);
});

test('selectFeverOption W2 while W0 selected resolves W2 but keeps W0 selected', () => {
  let wave = game.createFeverWave(['sit', 'run', 'jump']);
  let r = game.selectFeverOption(wave, 'sit');
  r = game.selectFeverOption(r.wave, 'jump');
  assert.equal(r.isTripleCombo, false);
  assert.deepEqual(r.resolvedIndices, [2]);
  assert.deepEqual(r.wave.statuses, ['selected', 'pending', 'resolved']);
});

test('selectFeverOption W0 then W1 both selected, each resolves on exit', () => {
  let wave = game.createFeverWave(['sit', 'run', 'jump']);
  let r = game.selectFeverOption(wave, 'sit');
  r = game.selectFeverOption(r.wave, 'run');
  assert.equal(r.selectedIndex, 1);
  assert.deepEqual(r.wave.statuses, ['selected', 'selected', 'pending']);
  let ex = game.resolveFeverOnBeltExit(r.wave, 'sit');
  assert.deepEqual(ex.resolvedIndices, [0]);
  ex = game.resolveFeverOnBeltExit(ex.wave, 'run');
  assert.deepEqual(ex.resolvedIndices, [1]);
  assert.deepEqual(ex.wave.statuses, ['resolved', 'resolved', 'pending']);
});

test('selectFeverOption W0+W1+W2 triple combo resolves all three at once', () => {
  let wave = game.createFeverWave(['sit', 'run', 'jump']);
  let r = game.selectFeverOption(wave, 'sit');
  r = game.selectFeverOption(r.wave, 'run');
  r = game.selectFeverOption(r.wave, 'jump');
  assert.equal(r.isTripleCombo, true);
  assert.equal(r.isWrong, false);
  assert.deepEqual(r.resolvedIndices, [0, 1, 2]);
  assert.deepEqual(r.wave.statuses, ['resolved', 'resolved', 'resolved']);
  assert.equal(game.isFeverWaveComplete(r.wave), true);
});

test('selectFeverOption wrong click resolves all currently selected slots', () => {
  let wave = game.createFeverWave(['sit', 'run', 'jump']);
  let r = game.selectFeverOption(wave, 'sit');
  r = game.selectFeverOption(r.wave, 'zzz-not-on-belt');
  assert.equal(r.isWrong, true);
  assert.deepEqual(r.resolvedIndices, [0]);
  assert.deepEqual(r.wave.statuses, ['resolved', 'pending', 'pending']);
  wave = game.createFeverWave(['sit', 'run', 'jump']);
  r = game.selectFeverOption(wave, 'sit');
  r = game.selectFeverOption(r.wave, 'run');
  r = game.selectFeverOption(r.wave, 'nope');
  assert.equal(r.isWrong, true);
  assert.deepEqual(r.resolvedIndices, [0, 1]);
  assert.deepEqual(r.wave.statuses, ['resolved', 'resolved', 'pending']);
});

test('selectFeverOption ignores picks on non-pending slots', () => {
  let wave = game.createFeverWave(['sit', 'run', 'jump']);
  let r = game.selectFeverOption(wave, 'run');
  const before = r.wave;
  r = game.selectFeverOption(before, 'run');
  assert.equal(r.wave, before);
  assert.deepEqual(r.resolvedIndices, []);
  assert.equal(r.selectedIndex, -1);
  assert.equal(r.isWrong, false);
});

test('isFeverWaveComplete only when all resolved', () => {
  assert.equal(game.isFeverWaveComplete({ verbs: ['a'], statuses: ['resolved'] }), true);
  assert.equal(game.isFeverWaveComplete({ verbs: ['a'], statuses: ['selected'] }), false);
  assert.equal(game.isFeverWaveComplete({ verbs: ['a'], statuses: ['pending'] }), false);
});

test('getSpotlightState dream is off, other modes use their colors', () => {
  const dream = game.getSpotlightState('dream', false, 3);
  assert.equal(dream.on, false);
  assert.equal(dream.beamOpacity, 0);
  assert.equal(dream.lamps.length, 4);
  assert.deepEqual(dream.lamps.map(l => l.angle), [-10, -4, 4, 10]);
  assert.equal(dream.lamps[0].color, null);
  for (const [mode, color] of Object.entries(game.TOP_SPOTLIGHT_COLORS)) {
    if (color === null) continue;
    const st = game.getSpotlightState(mode, false, 3);
    assert.equal(st.on, true, mode);
    assert.equal(st.beamOpacity, 0.62, mode);
    assert.ok(st.lamps.every(l => l.color === color), mode);
  }
  const fallback = game.getSpotlightState('random', false, 3);
  assert.equal(fallback.lamps[0].color, '#ffe169');
});

test('getSpotlightState fever sways angles and cycles rainbow colors', () => {
  const st = game.getSpotlightState('stage', true, 2.5);
  assert.equal(st.on, true);
  assert.equal(st.beamOpacity, 0.78);
  assert.equal(st.lamps.length, 4);
  st.lamps.forEach((lamp, i) => {
    const expected = [-10, -4, 4, 10][i] + Math.sin(2.5 * Math.PI + i * 0.85) * 22;
    assert.ok(Math.abs(lamp.angle - expected) < 1e-9);
    assert.match(lamp.color, /^hsl\(\d+, 95%, 62%\)$/);
  });
  const st2 = game.getSpotlightState('stage', true, 5);
  assert.notDeepEqual(st.lamps.map(l => l.color), st2.lamps.map(l => l.color));
});

test('animals include sentai as a non-chibi selectable character', () => {
  const entry = animals.CHARACTERS.find(c => c.id === 'sentai');
  assert.ok(entry);
  assert.equal(entry.name, '假面英雄');
  assert.equal(animals.isChibi('sentai'), false);
  assert.equal(animals.isChibi('fox'), true);
  assert.equal(animals.isChibi('hero'), false);
  const rig = require('../../Game/rig.js');
  const pose = rig.pose({ ground: true });
  const body = animals.drawCharacter(pose, 'sentai');
  assert.ok(body.length > 100);
  assert.doesNotMatch(body, /NaN|undefined|Infinity/);
  const avatar = animals.drawAvatarSvg('sentai');
  assert.match(avatar, /^<svg viewBox="-40 -40 80 80"/);
  assert.doesNotMatch(avatar, /NaN|undefined|Infinity/);
});

test('fever parade frame is valid in both snap and action phases', () => {
  const fv = beat => ({
    verbs: ['sit', 'run', 'jump'],
    statuses: ['pending', 'selected', 'resolved'],
    beat,
    roster: ['hero', 'fox', 'panda', 'bunny', 'shiba', 'frog', 'sentai']
  });
  for (const beat of [0.25, 1.5]) {
    const svg = animation.renderFrame('sit', { mode: 'fever', fever: fv(beat), prefix: 'fv-test' });
    assert.match(svg, /viewBox="0 0 960 720"/);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
    assert.doesNotMatch(svg, /<text/);
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(ids.length, new Set(ids).size, 'duplicate ids');
  }
});

test('calcBeltPosition piecewise speed profile', () => {
  const T1 = 0.5 / 1.3, T2 = 1.1 / 1.3;
  assert.strictEqual(game.calcBeltPosition(0), 0);
  assert.strictEqual(game.calcBeltPosition(1), 1);
  assert.strictEqual(game.calcBeltPosition(-0.2), 0);
  assert.strictEqual(game.calcBeltPosition(1.2), 1);
  assert.ok(Math.abs(game.calcBeltPosition(T1) - 0.5) < 1e-9);
  assert.ok(Math.abs(game.calcBeltPosition(T2) - 0.8) < 1e-9);
  // continuity at segment boundaries
  assert.ok(Math.abs(game.calcBeltPosition(T1 - 1e-7) - game.calcBeltPosition(T1 + 1e-7)) < 1e-5);
  assert.ok(Math.abs(game.calcBeltPosition(T2 - 1e-7) - game.calcBeltPosition(T2 + 1e-7)) < 1e-5);
  // exact half-speed ratio in slow zone vs fast zone
  const dt = 0.01;
  const fast = (game.calcBeltPosition(dt) - game.calcBeltPosition(0)) / dt;
  const slow = (game.calcBeltPosition(T1 + dt) - game.calcBeltPosition(T1)) / dt;
  assert.ok(Math.abs(slow / fast - 0.5) < 1e-6, `ratio ${slow / fast}`);
  // fast zone resumes full speed after slow zone
  const fast2 = (game.calcBeltPosition(T2 + dt) - game.calcBeltPosition(T2)) / dt;
  assert.ok(Math.abs(fast2 / fast - 1) < 1e-6);
});

test('calcFeverBeltSpanBeats monotonic across 2..6 with clamping', () => {
  assert.strictEqual(game.calcFeverBeltSpanBeats(2), 8.5);
  assert.strictEqual(game.calcFeverBeltSpanBeats(3), 11);
  assert.strictEqual(game.calcFeverBeltSpanBeats(4), 13.5);
  assert.strictEqual(game.calcFeverBeltSpanBeats(5), 16);
  assert.strictEqual(game.calcFeverBeltSpanBeats(6), 18.5);
  for (let n = 3; n <= 6; n++) assert.ok(game.calcFeverBeltSpanBeats(n) > game.calcFeverBeltSpanBeats(n - 1));
  assert.strictEqual(game.calcFeverBeltSpanBeats(1), 8.5);
  assert.strictEqual(game.calcFeverBeltSpanBeats(9), 18.5);
  assert.strictEqual(game.calcFeverBeltSpanBeats(2.7), 11);
  assert.strictEqual(game.FEVER_MIN_SLOTS, 2);
  assert.strictEqual(game.FEVER_MAX_SLOTS, 6);
});

test('selectFeverOption N=2 full combo resolves both simultaneously', () => {
  const wave = game.createFeverWave(['sit', 'run']);
  let r = game.selectFeverOption(wave, 'sit');
  assert.strictEqual(r.selectedIndex, 0);
  assert.strictEqual(r.wave.statuses[0], 'selected');
  r = game.selectFeverOption(r.wave, 'run');
  assert.strictEqual(r.isTripleCombo, true);
  assert.deepStrictEqual(r.resolvedIndices, [0, 1]);
  assert.ok(game.isFeverWaveComplete(r.wave));
});

test('selectFeverOption N=2 out-of-order pick instant resolves', () => {
  const wave = game.createFeverWave(['sit', 'run']);
  const r = game.selectFeverOption(wave, 'run');
  assert.deepStrictEqual(r.resolvedIndices, [1]);
  assert.strictEqual(r.wave.statuses[1], 'resolved');
  assert.strictEqual(r.wave.statuses[0], 'pending');
});

test('selectFeverOption N=5 full sequential combo resolves all five', () => {
  const ids = ['sit', 'run', 'jump', 'walk', 'eat'];
  let wave = game.createFeverWave(ids);
  for (let i = 0; i < 4; i++) {
    const r = game.selectFeverOption(wave, ids[i]);
    assert.strictEqual(r.selectedIndex, i);
    assert.strictEqual(r.isTripleCombo, false);
    wave = r.wave;
  }
  const last = game.selectFeverOption(wave, ids[4]);
  assert.strictEqual(last.isTripleCombo, true);
  assert.deepStrictEqual(last.resolvedIndices, [0, 1, 2, 3, 4]);
  assert.ok(game.isFeverWaveComplete(last.wave));
});

test('selectFeverOption N=5 skip breaks chain: later picks instant resolve', () => {
  const ids = ['sit', 'run', 'jump', 'walk', 'eat'];
  const wave = game.createFeverWave(ids);
  const r = game.selectFeverOption(wave, 'jump');
  assert.deepStrictEqual(r.resolvedIndices, [2]);
  assert.strictEqual(r.selectedIndex, -1);
});

test('selectFeverOption N=5 wrong pick resolves all selected', () => {
  const ids = ['sit', 'run', 'jump', 'walk', 'eat'];
  let wave = game.createFeverWave(ids);
  wave = game.selectFeverOption(wave, 'sit').wave;
  wave = game.selectFeverOption(wave, 'run').wave;
  const r = game.selectFeverOption(wave, 'dance');
  assert.strictEqual(r.isWrong, true);
  assert.deepStrictEqual(r.resolvedIndices, [0, 1]);
  assert.strictEqual(r.wave.statuses[0], 'resolved');
  assert.strictEqual(r.wave.statuses[1], 'resolved');
  assert.strictEqual(r.wave.statuses[2], 'pending');
});

test('getSpotlightState brightness floors', () => {
  for (const mode of ['tv', 'stage', 'manga', 'shadow', 'mirror', 'robot', 'dojo']) {
    const st = game.getSpotlightState(mode, false, 0);
    assert.ok(st.beamOpacity >= 0.55, `${mode} normal beamOpacity ${st.beamOpacity}`);
  }
  const fv = game.getSpotlightState('stage', true, 1.5);
  assert.ok(fv.beamOpacity >= 0.7, `fever beamOpacity ${fv.beamOpacity}`);
  assert.strictEqual(fv.on, true);
  const dream = game.getSpotlightState('dream', false, 0);
  assert.strictEqual(dream.on, false);
  assert.strictEqual(dream.beamOpacity, 0);
});

function assertValidFeverSvg(svg, label) {
  assert.ok(svg.includes('viewBox="0 0 960 720"'), label + ' viewBox');
  assert.ok(!/NaN|undefined|Infinity|<text/.test(svg), label + ' clean output');
  const ids = svg.match(/id="([^"]+)"/g) || [];
  assert.strictEqual(new Set(ids).size, ids.length, label + ' unique ids');
}

test('renderFrame fever mode supports 2 verbs incl come and go', () => {
  const fv = { verbs: ['come', 'go'], statuses: ['pending', 'selected'], roster: ['hero', 'fox', 'panda', 'bunny', 'shiba', 'frog', 'sentai'] };
  assertValidFeverSvg(animation.renderFrame('come', { mode: 'fever', fever: { ...fv, beat: 0.25 }, prefix: 'fv2a' }), '2-verb snap');
  assertValidFeverSvg(animation.renderFrame('come', { mode: 'fever', fever: { ...fv, beat: 1.5 }, prefix: 'fv2b' }), '2-verb action');
});

test('renderFrame fever mode supports 6 verbs incl come and go', () => {
  const fv = { verbs: ['come', 'go', 'sit', 'run', 'jump', 'walk'], statuses: ['pending', 'pending', 'selected', 'resolved', 'pending', 'resolved'], roster: ['hero', 'fox', 'panda', 'bunny', 'shiba', 'frog', 'sentai'] };
  assertValidFeverSvg(animation.renderFrame('come', { mode: 'fever', fever: { ...fv, beat: 0.25 }, prefix: 'fv6a' }), '6-verb snap');
  assertValidFeverSvg(animation.renderFrame('come', { mode: 'fever', fever: { ...fv, beat: 2.75 }, prefix: 'fv6b' }), '6-verb cheer/action');
});

test('feverCheerPose is continuous with wide outward arms', () => {
  const rig = require('../../Game/rig.js');
  let prev = null;
  for (let i = 0; i <= 200; i++) {
    const beat = i * 0.01;
    const res = animation.feverCheerPose(beat, 0);
    const sk = rig.skeleton(res.pose);
    for (const joint of ['leftElbow', 'rightElbow', 'leftHand', 'rightHand']) {
      if (prev) {
        const dx = sk[joint].x - prev[joint].x, dy = sk[joint].y - prev[joint].y;
        const step = Math.hypot(dx, dy);
        assert.ok(step < 12, `${joint} jumped ${step.toFixed(1)}px at beat ${beat}`);
      }
    }
    assert.ok(sk.leftHand.x < sk.leftShoulder.x - 40, `left hand not wide at beat ${beat}: ${sk.leftHand.x - sk.leftShoulder.x}`);
    assert.ok(sk.rightHand.x > sk.rightShoulder.x + 40, `right hand not wide at beat ${beat}: ${sk.rightHand.x - sk.rightShoulder.x}`);
    assert.ok(sk.leftElbow.x < sk.leftShoulder.x, `left elbow inward at beat ${beat}`);
    assert.ok(sk.rightElbow.x > sk.rightShoulder.x, `right elbow inward at beat ${beat}`);
    prev = sk;
  }
});
