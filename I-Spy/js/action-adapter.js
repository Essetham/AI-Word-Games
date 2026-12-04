(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const shared = isNode ? {
    tween: require('../../shared/motion/tween.js'),
    rig: require('../../shared/motion/rig.js'),
    worldModels: require('../../shared/actions/worldModels.js'),
    keyposes: require('../../shared/actions/keyframes.js'),
    sample: require('../../shared/motion/sample.js'),
    fx: require('../../shared/kits/fx.js'),
    props: require('../../shared/kits/props.js'),
    meta: require('../../shared/actions/meta.js'),
    composer: require('../../shared/kits/composer.js'),
    reactions: require('../../shared/kits/reactions.js')
  } : (root.ActionRepo || {});
  const tweenApi = isNode ? shared.tween : {
    easing: shared.easing,
    tween: shared.tween,
    sequence: shared.sequence,
    parallel: shared.parallel,
    loop: shared.loop,
    sampleTimeline: shared.sampleTimeline,
    createClock: shared.createClock
  };
  const keyposes = isNode ? shared.keyposes : shared.keyposes;
  const sample = isNode ? shared.sample : shared.sample;
  const composer = isNode ? shared.composer : shared.composer;
  const reactions = isNode ? shared.reactions : shared.reactions;
  const meta = isNode ? shared.meta : shared.meta;
  const rig = isNode ? shared.rig : shared.rig;

  const I_SPY_ADAPTER_PROFILE = {
    id: 'i-spy',
    packRange: '>=1.0.0 <2.0.0',
    supports: {
      views: ['front', 'side', 'back'],
      cues: '*',
      anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'],
      allowsFlip: true,
      usesSnap: false,
      hideGround: true
    }
  };
  const version = meta.checkPackVersion(I_SPY_ADAPTER_PROFILE.packRange);
  if (!version.ok && typeof console !== 'undefined' && console.warn) {
    console.warn(`I-Spy action pack mismatch: required ${version.required}, current ${version.current}`);
  }
  function bridge() {
    return {
      ...tweenApi,
      rig,
      keyposes,
      scenes: composer,
      sampleAction: sample.sampleAction,
      lastKeyTime: sample.lastKeyTime,
      normalizePose: sample.normalizePose,
      blendPose: sample.blendPose,
      constraintSplit: sample.constraintSplit,
      blendDeep: sample.blendDeep,
      buildZzz: reactions.buildZzz,
      ACTION_PACK_VERSION: meta.ACTION_PACK_VERSION,
      adapterProfile: I_SPY_ADAPTER_PROFILE
    };
  }
  if (!isNode) Object.assign(root.L0VerbGame = root.L0VerbGame || {}, bridge());
  const api = { I_SPY_ADAPTER_PROFILE, version, bridge, shared };
  if (isNode) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
