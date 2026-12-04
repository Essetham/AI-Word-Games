(function (root) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = require('../../shared/motion/tween.js');
  else {
    const app = root.L0VerbGame = root.L0VerbGame || {};
    const repo = root.ActionRepo || {};
    for (const name of ['easing', 'tween', 'sequence', 'parallel', 'loop', 'sampleTimeline', 'createClock']) {
      if (repo[name] !== undefined) app[name] = repo[name];
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
