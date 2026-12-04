(function (root) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) {
    const sample = require('../../shared/motion/sample.js');
    const reactions = require('../../shared/kits/reactions.js');
    module.exports = { ...sample, buildZzz: reactions.buildZzz };
  } else {
    const repo = root.ActionRepo || {};
    Object.assign(root.L0VerbGame = root.L0VerbGame || {}, repo.sample || {}, { buildZzz: repo.reactions && repo.reactions.buildZzz });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
