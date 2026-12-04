(function (root) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = require('../../shared/actions/keyframes.js');
  else {
    const app = root.L0VerbGame = root.L0VerbGame || {};
    app.keyposes = root.ActionRepo && root.ActionRepo.keyposes;
    app.ACTION_PACK_VERSION = root.ActionRepo && root.ActionRepo.ACTION_PACK_VERSION;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
