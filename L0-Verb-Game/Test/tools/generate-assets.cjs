'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { ACTIVE_VERBS } = require('../../Game/catalog.js');
const { renderFrame, successTime } = require('../../Game/animation.js');
const { KEYFRAMES } = require('../../Game/keyposes.js');
const root = path.join(__dirname, '../assets/verbs');
for (const { id } of ACTIVE_VERBS) {
  const directory = path.join(root, id);
  fs.mkdirSync(directory, { recursive: true });
  const prepare = renderFrame(id, { hero: KEYFRAMES[id].keys[KEYFRAMES[id].prepare].t, cloud: successTime(id), prefix: `${id}-prepare` });
  const success = renderFrame(id, { hero: successTime(id), cloud: null, prefix: `${id}-success` });
  fs.writeFileSync(path.join(directory, 'prepare.svg'), prepare, 'utf8');
  fs.writeFileSync(path.join(directory, 'success.svg'), success, 'utf8');
}
