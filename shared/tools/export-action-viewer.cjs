#!/usr/bin/env node
'use strict';
const path = require('path');
const { bundleHtml } = require('./bundle-html.cjs');

function exportActionViewer() {
  const root = path.resolve(__dirname, '..', '..');
  return bundleHtml({
    input: path.join(root, 'shared', 'viewer', 'index.html'),
    out: path.join(root, 'shared', 'action-viewer.html'),
    title: '动作仓库查看器'
  });
}
if (require.main === module) {
  try {
    const result = exportActionViewer();
    console.log(`action viewer written: ${result.out}`);
    console.log(`size: ${result.bytes} bytes`);
    console.log(`inlined: CSS ${result.css}, JS ${result.js}, assets ${result.assets}`);
    if (result.warnings.length) console.log(`warnings:\n${result.warnings.join('\n')}`);
  } catch (err) {
    console.error(`ERROR ${err.message}`);
    process.exit(1);
  }
}
module.exports = { exportActionViewer };
