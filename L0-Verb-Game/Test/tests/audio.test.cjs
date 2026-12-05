'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const audio = require('../../Game/audio.js');

function barEvents(bar, fever) {
  const events = [];
  for (let beat = bar * 4; beat < bar * 4 + 4; beat++) {
    events.push(...audio.music.buildBeatPlan(beat, fever));
  }
  return events;
}

test('normal bar includes the expanded band arrangement without vocals', () => {
  const events = barEvents(0, false);
  const voices = new Set(events.map(event => event.voice));
  ['kick', 'snare', 'hat', 'bass', 'epiano', 'lead'].forEach(voice => {
    assert.ok(voices.has(voice), `missing ${voice}`);
  });
  assert.equal(voices.has('vocal'), false);
  assert.equal(voices.has('strings'), false);
  assert.ok(events.length >= 20, `normal bar only had ${events.length} events`);
});

test('fever bar layers vocal harmony and rhythmic slices on top', () => {
  const normal = barEvents(0, false);
  const fever = barEvents(0, true);
  const vocals = fever.filter(event => event.voice === 'vocal');
  const vowels = new Set(vocals.map(event => event.vowel));
  assert.ok(fever.length > normal.length, `fever ${fever.length} should exceed normal ${normal.length}`);
  assert.ok(vocals.length >= 3, `fever only had ${vocals.length} vocal events`);
  assert.ok(vowels.has('ah'), 'missing sustained ah harmony');
  assert.ok(vowels.has('ooh'), 'missing ooh harmony');
  assert.ok(vowels.has('eh') || vowels.has('da'), 'missing rhythmic vocal slices');
  assert.ok(new Set(vocals.filter(event => event.vowel === 'ah').map(event => event.freq)).size >= 3, 'ah harmony needs at least three parts');
  assert.ok(Math.max(...vocals.map(event => event.gain)) >= 0.06, 'vocal harmony must be loud enough to hear');
  const voices = new Set(fever.map(event => event.voice));
  ['tambourine', 'shaker', 'openHat'].forEach(voice => assert.ok(voices.has(voice), `missing fever ${voice}`));
});

test('eight-bar chord progression returns to C and ends on G7', () => {
  assert.equal(audio.music.chordAt(0).name, 'C');
  assert.equal(audio.music.chordAt(4).name, 'C');
  assert.equal(audio.music.chordAt(7).name, 'G7');
  assert.equal(audio.music.chordAt(8).name, 'C');
  assert.equal(audio.music.CHORDS.length, 8);
});

test('bpm stays clamped and fever flag can be toggled without audio context', () => {
  audio.beat.setBpm(200);
  assert.equal(audio.beat.getBpm(), 180);
  audio.beat.setBpm(50);
  assert.equal(audio.beat.getBpm(), 70);
  audio.beat.setBpm(120);
  assert.equal(audio.isFever(), false);
  assert.equal(audio.setFever(true), true);
  assert.equal(audio.isFever(), true);
  assert.equal(audio.setFever(false), false);
  assert.equal(audio.isFever(), false);
});

test('bgm calls are safe before an AudioContext exists', () => {
  assert.doesNotThrow(() => audio.beat.startBgm());
  assert.equal(audio.beat.isBgmPlaying(), false);
  assert.doesNotThrow(() => audio.feverTail());
});
