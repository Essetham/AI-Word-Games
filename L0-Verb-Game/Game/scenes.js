(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const composer = isNode ? require('../../shared/kits/composer.js') : root.ActionRepo.composer;
  const kp = isNode ? require('./keyposes.js') : root.L0VerbGame.keyposes;
  const { KEYFRAMES } = kp;
  function mockupSvg(id) {
    const frames = isNode ? require('./animation.js') : root.L0VerbGame;
    const v = KEYFRAMES[id];
    return frames.renderFrame(id, { hero: v.keys[v.prepare].t, cloud: frames.successTime(id), prefix: `mock-${id}` });
  }
  const api = { ...composer, mockupSvg };
  if (isNode) module.exports = api;
  else Object.assign(root.L0VerbGame, { scenes: api });
})(typeof globalThis !== 'undefined' ? globalThis : this);
