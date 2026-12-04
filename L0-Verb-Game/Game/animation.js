(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const scenes = isNode ? require('./scenes.js') : root.L0VerbGame.scenes;
  const sample = isNode ? require('../../shared/motion/sample.js') : root.ActionRepo.sample;
  const reactions = isNode ? require('../../shared/kits/reactions.js') : root.ActionRepo.reactions;
  const profiles = isNode ? require('../../shared/adapters/profiles.js') : root.ActionRepo.profiles;
  const adapters = isNode ? require('../../shared/adapters/renderers.js') : root.ActionRepo.adapters;
  function getAnimals() {
    if (isNode) { try { return require('./animals.js'); } catch (_) { return null; } }
    return root.L0VerbGame && root.L0VerbGame.animals ? root.L0VerbGame.animals : null;
  }
  adapters.configure({ scenes, getAnimals });
  const api = {
    TIMING: sample.TIMING,
    normalizeKey: sample.normalizeKey,
    sampleAction: sample.sampleAction,
    successTime: sample.successTime,
    lastKeyTime: sample.lastKeyTime,
    renderFrame: adapters.renderFrame,
    cloudKeyframes: sample.cloudKeyframes,
    sampleCloudStep: sample.sampleCloudStep,
    snappyKeys: sample.snappyKeys,
    snappyDuration: sample.snappyDuration,
    sampleSnappyHero: sample.sampleSnappyHero,
    sampleTransition: sample.sampleTransition,
    tvWatchPose: reactions.tvWatchPose,
    buildTvFrame: adapters.buildTvFrame,
    buildSweat: reactions.buildSweat,
    sleepPose: reactions.sleepPose,
    buildQuilt: reactions.buildQuilt,
    buildZzz: reactions.buildZzz,
    buildSleepSet: reactions.buildSleepSet,
    buildZzzAt: reactions.buildZzzAt,
    charIdOf: adapters.charIdOf,
    friendDrawerOf: adapters.friendDrawerOf,
    buildQuiltDecor: reactions.buildQuiltDecor,
    hipBounceAmp: sample.hipBounceAmp,
    HIP_FULL_DISP: sample.HIP_FULL_DISP,
    tvWatchX: profiles.tvWatchX,
    tvStagedProps: adapters.tvStagedProps,
    buildStageSpotlights: adapters.buildStageSpotlights,
    buildWrongBadge: reactions.buildWrongBadge,
    airMime: reactions.airMime,
    beatSchedule: sample.beatSchedule,
    sampleBeatHero: sample.sampleBeatHero,
    pivotScaleTransform: sample.pivotScaleTransform,
    buildImpactSpark: sample.buildImpactSpark,
    mangaSitPose: reactions.mangaSitPose,
    feverCheerPose: reactions.feverCheerPose,
    startsAtK0: profiles.startsAtK0,
    mangaStageSpec: profiles.mangaStageSpec,
    drawDirectorChair: reactions.drawDirectorChair
  };
  if (isNode) module.exports = api;
  else Object.assign(root.L0VerbGame = root.L0VerbGame || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
