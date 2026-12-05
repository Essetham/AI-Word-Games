'use strict';
// Bundles the entire Game/ into a single standalone offline HTML file.
const fs = require('node:fs');
const path = require('node:path');

const GAME = path.join(__dirname, '..', '..', 'Game');
const SHARED = path.join(__dirname, '..', '..', '..', 'shared');
const OUT = path.join(__dirname, '..', '..', '..', '节奏动作地狱.html');
const SHARED_FILES = ['motion/tween.js', 'motion/rig.js', 'actions/worldModels.js', 'actions/keyframes.js', 'motion/sample.js', 'kits/fx.js', 'kits/props.js', 'actions/meta.js', 'kits/composer.js', 'kits/reactions.js', 'adapters/profiles.js', 'adapters/renderers.js'];
const GAME_FILES = ['catalog.js', 'tween.js', 'rig.js', 'keyposes.js', 'scenes.js', 'animation.js', 'audio.js', 'animals.js', 'game.js'];

function escScript(code) { return code.replace(/<\/script/gi, '<\\/script'); }
function escStyle(code) { return code.replace(/<\/style/gi, '<\\/style'); }

let html = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(GAME, 'styles.css'), 'utf8');

html = html.replace(/<title>[^<]*<\/title>/, '<title>节奏动作地狱</title>');
html = html.replace(/<link rel="stylesheet" href="styles\.css[^"]*">/, () => '<style>\n' + escStyle(css) + '\n</style>');
html = html.replace(/[ \t]*<script defer src="[^"]*"><\/script>\n?/g, '');

const blocks = [
  ...SHARED_FILES.map(f => [SHARED, f]),
  ...GAME_FILES.map(f => [GAME, f])
].map(([dir, f]) => {
  const code = fs.readFileSync(path.join(dir, f), 'utf8');
  return '<script>\n' + escScript(code) + '\n</script>';
}).join('\n');
html = html.replace('</body>', blocks + '\n</body>');

fs.writeFileSync(OUT, html, 'utf8');
console.log('written', OUT, fs.statSync(OUT).size, 'bytes');
