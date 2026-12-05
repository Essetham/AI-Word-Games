#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');

const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf'
};
const ASSET_EXTENSIONS = new Set(Object.keys(MIME));

function usage() {
  return `通用单文件 HTML 打包工具 / Generic single-file HTML bundler

用法 / Usage:
  node shared/tools/bundle-html.cjs <input-dir-or-html> [--entry <file.html>] [--out <output.html>] [--title <title>]

参数 / Arguments:
  <input-dir-or-html>  输入目录（默认入口 index.html）或直接指定入口 HTML 文件
  --entry <file.html>  目录模式下覆盖入口 HTML，例如 preview.html
  --out <output.html>  输出文件路径；省略时自动生成 *.bundle.html
  --title <title>      覆盖 HTML <title> 内容
  --help, -h           显示本说明并退出

说明 / Notes:
  本地 JS、CSS、图片/字体资源会内联；http(s)、data: 等外部引用会保留并输出警告。
  Local JS, CSS, image and font assets are inlined; external references are kept with warnings.`;
}
function parseArgs(argv) {
  const args = { input: null, entry: null, out: null, title: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--entry') args.entry = argv[++i];
    else if (arg === '--out') args.out = argv[++i];
    else if (arg === '--title') args.title = argv[++i];
    else if (arg.startsWith('--')) throw new Error(`未知参数 / unknown option: ${arg}`);
    else if (!args.input) args.input = arg;
    else throw new Error(`多余的位置参数 / unexpected positional argument: ${arg}`);
  }
  for (const key of ['entry', 'out', 'title']) {
    if (argv.includes(`--${key}`) && args[key] === undefined) throw new Error(`--${key} 缺少参数值 / missing value`);
  }
  return args;
}
function stripQueryHash(value) {
  return String(value || '').split('#')[0].split('?')[0];
}
function isExternalRef(value) {
  return /^(?:https?:)?\/\//i.test(value) || /^(?:data|mailto|javascript):/i.test(value);
}
function escapeScript(code) {
  return code.replace(/<\/script/gi, '<\\/script');
}
function escapeStyle(code) {
  return code.replace(/<\/style/gi, '<\\/style');
}
function readRequired(file, what) {
  if (!fs.existsSync(file)) throw new Error(`缺少${what} / missing ${what}: ${file}`);
  return fs.readFileSync(file);
}
function resolveLocalRef(ref, baseDir, what, state) {
  const raw = String(ref || '').trim();
  if (!raw) return null;
  if (isExternalRef(raw)) {
    state.warnings.push(`跳过外部${what} / skipped external ${what}: ${raw}`);
    return null;
  }
  if (raw.startsWith('#')) return null;
  const clean = stripQueryHash(raw);
  if (!clean) return null;
  const full = path.resolve(baseDir, clean);
  if (!fs.existsSync(full)) throw new Error(`缺失本地${what}引用 / missing local ${what} reference: ${raw} -> ${full}`);
  return full;
}
function dataUri(file) {
  const ext = path.extname(file).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
}
function replaceCssUrls(css, cssDir, state) {
  return css.replace(/\burl\(\s*(['"]?)([^'")]+)\1\s*\)/g, (match, quote, ref0) => {
    const ref = ref0.trim();
    if (ref.startsWith('#')) return match;
    if (isExternalRef(ref)) {
      state.warnings.push(`跳过外部 CSS url() / skipped external CSS url(): ${ref}`);
      return match;
    }
    const clean = stripQueryHash(ref);
    const ext = path.extname(clean).toLowerCase();
    if (!ASSET_EXTENSIONS.has(ext)) return match;
    const full = path.resolve(cssDir, clean);
    if (!fs.existsSync(full)) throw new Error(`缺失本地 CSS url() 引用 / missing local CSS url() reference: ${ref} -> ${full}`);
    state.assets++;
    return `url("${dataUri(full)}")`;
  });
}
function inlineCssFile(file, state, stack = []) {
  const full = path.resolve(file);
  if (stack.includes(full)) throw new Error(`检测到循环 CSS @import / circular CSS @import: ${[...stack, full].join(' -> ')}`);
  let css = readRequired(full, 'CSS 文件').toString('utf8');
  const dir = path.dirname(full);
  css = css.replace(/@import\s+(?:url\(\s*)?(['"]?)([^'");\s]+)\1\s*\)?\s*;/g, (match, quote, ref0) => {
    const ref = ref0.trim();
    if (isExternalRef(ref)) {
      state.warnings.push(`跳过外部 CSS @import / skipped external CSS @import: ${ref}`);
      return match;
    }
    const clean = stripQueryHash(ref);
    const imported = path.resolve(dir, clean);
    if (!fs.existsSync(imported)) throw new Error(`缺失本地 CSS @import 引用 / missing local CSS @import reference: ${ref} -> ${imported}`);
    return inlineCssFile(imported, state, [...stack, full]);
  });
  css = replaceCssUrls(css, dir, state);
  state.css++;
  return escapeStyle(css);
}
function parseAttributes(tag, tagName) {
  const start = tag.indexOf(tagName) + tagName.length;
  const end = tag.indexOf('>', start);
  const text = tag.slice(start, end);
  const attrs = Object.create(null);
  const order = [];
  const re = /([:@\w-]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m;
  while ((m = re.exec(text))) {
    const name = m[1].toLowerCase();
    attrs[name] = m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : m[5] !== undefined ? m[5] : true;
    order.push(name);
  }
  return { attrs, order };
}
function attrText(attrs, order, skip) {
  const skipped = new Set(skip);
  return order.filter(name => !skipped.has(name)).map(name => {
    if (attrs[name] === true) return ` ${name}`;
    return ` ${name}="${String(attrs[name]).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`;
  }).join('');
}
function replaceRefAttribute(tag, attrName, replacement) {
  const re = new RegExp(`(\\s${attrName}\\s*=\\s*)(["'])([^"']+)\\2`, 'i');
  if (re.test(tag)) return tag.replace(re, `$1$2${replacement}$2`);
  const bare = new RegExp(`(\\s${attrName}\\s*=\\s*)([^\\s>]+)`, 'i');
  return tag.replace(bare, `$1"${replacement}"`);
}
function inlineAssetRef(tag, attrName, baseDir, state, what) {
  const { attrs } = parseAttributes(tag, attrName === 'src' ? 'img' : 'link');
  const ref = attrs[attrName];
  if (!ref || typeof ref !== 'string') return tag;
  const full = resolveLocalRef(ref, baseDir, what, state);
  if (!full) return tag;
  state.assets++;
  return replaceRefAttribute(tag, attrName, dataUri(full));
}
function inlineExistingStyles(html, baseDir, state) {
  return html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (match, attrs, css) => {
    return `<style${attrs}>${escapeStyle(replaceCssUrls(css, baseDir, state))}</style>`;
  });
}
function inlineStylesheetLinks(html, baseDir, state) {
  return html.replace(/<link\b[^>]*>/gi, (tag) => {
    const { attrs } = parseAttributes(tag, 'link');
    const rel = String(attrs.rel || '').toLowerCase().split(/\s+/);
    if (rel.includes('stylesheet') && typeof attrs.href === 'string') {
      const full = resolveLocalRef(attrs.href, baseDir, '样式表', state);
      if (!full) return tag;
      return `<style>\n${inlineCssFile(full, state)}\n</style>`;
    }
    if ((rel.includes('icon') || rel.includes('shortcut') && rel.includes('icon')) && typeof attrs.href === 'string') {
      return inlineAssetRef(tag, 'href', baseDir, state, '图标');
    }
    return tag;
  });
}
function inlineImages(html, baseDir, state) {
  return html.replace(/<img\b[^>]*>/gi, tag => {
    const { attrs } = parseAttributes(tag, 'img');
    if (typeof attrs.src !== 'string') return tag;
    return inlineAssetRef(tag, 'src', baseDir, state, '图片');
  });
}
function inlineScripts(html, baseDir, state) {
  const headClose = html.search(/<\/head\s*>/i);
  const deferred = [];
  const scriptRe = /<script\b[^>]*>[\s\S]*?<\/script\s*>/gi;
  let out = html.replace(scriptRe, (tag, offset) => {
    const { attrs, order } = parseAttributes(tag, 'script');
    if (typeof attrs.src !== 'string') return tag;
    if (attrs.type && String(attrs.type).toLowerCase() === 'module') {
      state.warnings.push('检测到 type="module"；file:// 下静态 ESM import 可能受限 / type="module" detected; static ESM imports may be restricted under file://');
    }
    const full = resolveLocalRef(attrs.src, baseDir, '脚本', state);
    if (!full) return tag;
    const code = escapeScript(readRequired(full, '脚本').toString('utf8'));
    state.js++;
    const remaining = attrText(attrs, order, ['src', 'defer']);
    const inline = `<script${remaining}>\n${code}\n</script>`;
    const inHead = headClose !== -1 && offset < headClose;
    if (inHead && attrs.defer !== undefined) {
      deferred.push(inline);
      return '';
    }
    return inline;
  });
  if (deferred.length) {
    const block = deferred.join('\n') + '\n';
    if (/<\/body\s*>/i.test(out)) out = out.replace(/<\/body\s*>/i, block + '</body>');
    else out += '\n' + block;
  }
  return out;
}
function setTitle(html, title) {
  if (title == null) return html;
  const escaped = String(title).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (/<title>[\s\S]*?<\/title>/i.test(html)) return html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escaped}</title>`);
  return html.replace(/<head(\s[^>]*)?>/i, match => `${match}\n<title>${escaped}</title>`);
}
function resolveInput(options) {
  if (!options.input) throw new Error('缺少输入目录或 HTML 文件 / missing input directory or HTML file');
  const input = path.resolve(options.input);
  if (!fs.existsSync(input)) throw new Error(`输入不存在 / input does not exist: ${input}`);
  const stat = fs.statSync(input);
  let inputDir, entry;
  if (stat.isDirectory()) {
    inputDir = input;
    entry = options.entry || 'index.html';
  } else {
    inputDir = path.dirname(input);
    entry = path.basename(input);
    if (options.entry) throw new Error('直接传入 HTML 文件时不能再使用 --entry / --entry is invalid when input is already an HTML file');
  }
  if (!/\.html?$/i.test(entry)) throw new Error(`入口必须是 HTML 文件 / entry must be an HTML file: ${entry}`);
  const entryPath = path.resolve(inputDir, entry);
  if (!fs.existsSync(entryPath)) throw new Error(`缺少入口 HTML 文件 / missing entry HTML file: ${entryPath}`);
  return { inputDir, entry, entryPath };
}
function defaultOutput(inputDir, entry) {
  const base = entry.replace(/\.html?$/i, '');
  if (base.toLowerCase() === 'index') return path.join(path.dirname(inputDir), `${path.basename(inputDir)}.bundle.html`);
  return path.join(inputDir, `${base}.bundle.html`);
}
function bundleHtml(options = {}) {
  const state = { css: 0, js: 0, assets: 0, warnings: [] };
  const { inputDir, entry, entryPath } = resolveInput(options);
  let html = readRequired(entryPath, '入口 HTML 文件').toString('utf8');
  html = inlineExistingStyles(html, inputDir, state);
  html = inlineStylesheetLinks(html, inputDir, state);
  html = inlineImages(html, inputDir, state);
  html = inlineScripts(html, inputDir, state);
  html = setTitle(html, options.title);
  const out = path.resolve(options.out || defaultOutput(inputDir, entry));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html, 'utf8');
  const bytes = fs.statSync(out).size;
  return { out, bytes, inputDir, entry, entryPath, css: state.css, js: state.js, assets: state.assets, warnings: state.warnings, html };
}
function formatResult(result) {
  return [
    `打包完成 / bundle written: ${result.out}`,
    `大小 / size: ${result.bytes} bytes`,
    `内联 / inlined: CSS ${result.css}, JS ${result.js}, assets ${result.assets}`,
    `警告 / warnings: ${result.warnings.length}`,
    ...result.warnings.map(w => `WARNING ${w}`)
  ].join('\n');
}
if (require.main === module) {
  try {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
      console.log(usage());
      process.exit(0);
    }
    const result = bundleHtml(args);
    console.log(formatResult(result));
  } catch (err) {
    console.error(`ERROR ${err.message}`);
    process.exit(1);
  }
}
module.exports = { bundleHtml, parseArgs, usage, formatResult };
