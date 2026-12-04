'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { ACTIVE_VERBS } = require('../../Game/catalog.js');
const { KEYFRAMES } = require('../../Game/keyposes.js');
const { keySvg } = require('../../Game/scenes.js');

const output = path.join(__dirname, '..', 'references');
fs.rmSync(output, { recursive: true, force: true });
for (const { id } of ACTIVE_VERBS) {
  const directory = path.join(output, id);
  fs.mkdirSync(directory, { recursive: true });
  KEYFRAMES[id].keys.forEach((key, index) => {
    const name = `${String(index + 1).padStart(2, '0')}-${key.id}.svg`;
    fs.writeFileSync(path.join(directory, name), keySvg(id, index), 'utf8');
  });
}
console.log(`wrote ${ACTIVE_VERBS.reduce((sum, { id }) => sum + KEYFRAMES[id].keys.length, 0)} reference SVGs to ${output}`);
