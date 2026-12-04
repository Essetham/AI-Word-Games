'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const catalog = require('../../Game/catalog.js');
const { renderFrame, successTime } = require('../../Game/animation.js');
const { KEYFRAMES } = require('../../Game/keyposes.js');
const root = path.join(__dirname, '../assets/verbs');

test('all 78 checked-in illustrations are byte-identical to the generator rules and transparent', () => {
  assert.deepEqual(fs.readdirSync(root).sort(), catalog.ACTIVE_VERBS.map(x => x.id).sort());
  for (const { id } of catalog.ACTIVE_VERBS) {
    assert.deepEqual(fs.readdirSync(path.join(root, id)).sort(), ['prepare.svg', 'success.svg']);
    const expected = {
      'prepare.svg': renderFrame(id, { hero: KEYFRAMES[id].keys[KEYFRAMES[id].prepare].t, cloud: successTime(id), prefix: `${id}-prepare` }),
      'success.svg': renderFrame(id, { hero: successTime(id), cloud: null, prefix: `${id}-success` })
    };
    for (const name of ['prepare.svg', 'success.svg']) {
      const svg = fs.readFileSync(path.join(root, id, name), 'utf8');
      assert.equal(svg, expected[name], `${id}/${name}`);
      assert.match(svg, /viewBox="0 0 960 720"/);
      assert.doesNotMatch(svg, /<image|<script|<foreignObject|(?:href|src)=|<text|<rect[^>]*width="960"[^>]*height="720"/i);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
    }
  }
});
