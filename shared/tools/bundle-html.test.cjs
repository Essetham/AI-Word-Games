'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { bundleHtml, parseArgs } = require('./bundle-html.cjs');

const PROJECT = path.resolve(__dirname, '..', '..');
function tmpdir(name) {
  return fs.mkdtempSync(path.join(os.tmpdir(), `bundle-html-${name}-`));
}
function extractScripts(html) {
  return [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
}
function assertNoExternalCore(html) {
  assert.equal(/<script\b[^>]*\bsrc\s*=/i.test(html), false);
  assert.equal(/<link\b[^>]*rel\s*=\s*["']stylesheet/i.test(html), false);
}
function assertScriptsParse(html) {
  const scripts = extractScripts(html);
  assert.ok(scripts.length > 0);
  for (const [i, code] of scripts.entries()) {
    assert.doesNotThrow(() => new vm.Script(code, { filename: `inline-${i}.js` }), `inline script ${i}`);
  }
  return scripts;
}
function runScripts(scripts, endIndex) {
  const context = vm.createContext({ console, setTimeout, clearTimeout });
  context.window = context;
  context.self = context;
  for (let i = 0; i <= endIndex; i++) vm.runInContext(scripts[i], context, { filename: `inline-${i}.js` });
  return context;
}

test('parseArgs handles CLI options and help', () => {
  assert.deepEqual(parseArgs(['game', '--entry', 'preview.html', '--out', 'out.html', '--title', 'T']), {
    input: 'game', entry: 'preview.html', out: 'out.html', title: 'T', help: false
  });
  assert.equal(parseArgs(['--help']).help, true);
  assert.equal(parseArgs(['-h']).help, true);
});

test('bundles L0-Verb-Game/Game with deferred scripts moved in order before body end', () => {
  const outdir = tmpdir('l0');
  const result = bundleHtml({ input: path.join(PROJECT, 'L0-Verb-Game', 'Game'), out: path.join(outdir, 'l0.html') });
  assert.equal(result.js, 21);
  assert.equal(result.css, 1);
  const html = fs.readFileSync(result.out, 'utf8');
  assertNoExternalCore(html);
  const headEnd = html.search(/<\/head\s*>/i);
  const bodyEnd = html.search(/<\/body\s*>/i);
  const head = html.slice(0, headEnd);
  assert.equal(/<script\b/i.test(head), false, 'defer scripts must leave head');
  assert.equal(/<script\b[^>]*\bsrc\s*=/i.test(html), false);
  const tweenAt = html.indexOf('repo.tween = Object.assign');
  const catalogAt = html.indexOf("['wake up', '动词短语', '醒来']");
  const animationAt = html.indexOf('adapters.configure({ scenes, getAnimals })');
  assert.ok(tweenAt !== -1 && catalogAt !== -1 && animationAt !== -1);
  assert.ok(tweenAt < catalogAt && catalogAt < animationAt, 'deferred scripts retain original order');
  assert.ok(animationAt < bodyEnd, 'deferred scripts inserted before </body>');
  const scripts = assertScriptsParse(html);
  assert.equal(scripts.length, 21);
  const animationIndex = scripts.findIndex(code => code.includes('adapters.configure({ scenes, getAnimals })'));
  assert.notEqual(animationIndex, -1);
  const context = runScripts(scripts, animationIndex);
  const svg = vm.runInContext("L0VerbGame.renderFrame('kick', { mode: 'tv', tvState: 'acting', hero: 0.5 })", context);
  assert.match(svg, /^<svg[\s\S]*<\/svg>$/);
  assert.ok(svg.length > 500);
});

function assertISpyBundle(html, scripts) {
  assertNoExternalCore(html);
  assert.equal(scripts.length, 13);
  const animalsIndex = scripts.findIndex(code => code.includes('animals: api'));
  assert.notEqual(animalsIndex, -1);
  const context = runScripts(scripts, animalsIndex);
  const result = vm.runInContext(`(() => {
    const LV = window.L0VerbGame;
    const missing = [];
    for (const [name, value] of Object.entries({
      rig: LV.rig, keyposes: LV.keyposes, scenes: LV.scenes, easing: LV.easing,
      sampleAction: LV.sampleAction, lastKeyTime: LV.lastKeyTime, normalizePose: LV.normalizePose,
      blendPose: LV.blendPose, constraintSplit: LV.constraintSplit, blendDeep: LV.blendDeep,
      buildZzz: LV.buildZzz, animals: LV.animals
    })) if (!value) missing.push(name);
    let rendered = 0, bytes = 0;
    if (!missing.length) for (const id of Object.keys(LV.keyposes.KEYFRAMES)) {
      const raw = LV.sampleAction(id, LV.lastKeyTime(id) * 0.5);
      const frame = { ...raw, id: 'bundle-' + id, pose: { ...raw.pose, face: { ...raw.pose.face } } };
      const drawHero = (pp, part) => LV.animals.drawCharacter(pp, 'cat', part, id);
      const drawFriend = (pp, part) => LV.animals.drawFriend(pp, 'cat', part);
      const svg = LV.scenes.keyBody(id, frame, 'hero', undefined, { drawHero, drawFriend, theme: 'cat', hideGround: true });
      if (svg.length > 300) rendered++;
      bytes += svg.length;
    }
    return { missing, rendered, bytes };
  })()`, context);
  assert.equal(result.missing.length, 0, result.missing.join(','));
  assert.equal(result.rendered, 59);
  assert.ok(result.bytes > 100000);
}

test('bundles I-Spy index and preview entries with the shared action bridge ready', () => {
  const outdir = tmpdir('ispy');
  for (const [entry, outfile] of [['index.html', 'ispy-index.html'], ['preview.html', 'ispy-preview.html']]) {
    const result = bundleHtml({ input: path.join(PROJECT, 'I-Spy'), entry, out: path.join(outdir, outfile) });
    assert.equal(result.js, 13);
    assert.equal(result.css, 1);
    const html = fs.readFileSync(result.out, 'utf8');
    const scripts = assertScriptsParse(html);
    assertISpyBundle(html, scripts);
  }
});

test('inlines CSS urls and imports, HTML images, query paths, and escapes closing script text', () => {
  const dir = tmpdir('fixture');
  fs.mkdirSync(path.join(dir, 'css', 'img'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'js'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'img'), { recursive: true });
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  fs.writeFileSync(path.join(dir, 'css', 'img', 'pixel.png'), png);
  fs.writeFileSync(path.join(dir, 'img', 'logo.png'), png);
  fs.writeFileSync(path.join(dir, 'css', 'extra.css'), '.imported { background: url("img/pixel.png"); }\n');
  fs.writeFileSync(path.join(dir, 'css', 'main.css'), '@import url("extra.css");\n.main { background-image: url(./img/pixel.png?v=1#hash); }\n');
  fs.writeFileSync(path.join(dir, 'js', 'app.js'), 'const closing = "</scr' + 'ipt>";\nwindow.fixtureReady = closing;\n');
  fs.writeFileSync(path.join(dir, 'index.html'), [
    '<!doctype html><html><head><title>fixture</title>',
    '<link rel="stylesheet" href="css/main.css?v=1">',
    '</head><body>',
    '<img src="img/logo.png?v=2" alt="logo">',
    '<script src="js/app.js?v=3"></scr' + 'ipt>',
    '</body></html>'
  ].join('\n'));
  const result = bundleHtml({ input: dir, out: path.join(dir, 'fixture.bundle.html'), title: '重写标题' });
  const html = fs.readFileSync(result.out, 'utf8');
  assert.ok(html.includes('<title>重写标题</title>'));
  assertNoExternalCore(html);
  assert.equal(html.includes('@import'), false);
  assert.equal((html.match(/data:image\/png;base64,/g) || []).length >= 2, true);
  assert.ok(html.includes('fixtureReady'));
  const scripts = assertScriptsParse(html);
  assert.equal(scripts.length, 1);
  assert.ok(scripts[0].includes('<\\/script>'), 'literal closing script text must be escaped in bundled source');
  const context = vm.createContext({ console });
  context.window = context;
  vm.runInContext(scripts[0], context);
  assert.equal(context.fixtureReady, '</script>');
});

test('reports clear errors for missing entry and missing local references', () => {
  const empty = tmpdir('empty');
  assert.throws(() => bundleHtml({ input: empty }), /missing entry HTML file|缺少入口 HTML 文件/);
  const broken = tmpdir('broken');
  fs.writeFileSync(path.join(broken, 'index.html'), '<html><body><script src="missing.js"></scr' + 'ipt></body></html>');
  assert.throws(() => bundleHtml({ input: broken }), /missing local 脚本 reference|缺失本地脚本引用/);
});
