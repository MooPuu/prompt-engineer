import asar from '@electron/asar';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const asarPath = path.join(root, 'dist', 'win-unpacked', 'resources', 'app.asar');

/* the script moved to core.js (engine) and desktop.js (UI): read all three as one page */
const html = asar.extractFile(asarPath, 'index.html').toString('utf8') + '\n' + asar.extractFile(asarPath, 'core.js').toString('utf8')
  + '\n' + asar.extractFile(asarPath, 'desktop.js').toString('utf8');
const i18nRaw = asar.extractFile(asarPath, 'i18n.js').toString('utf8');
const css = asar.extractFile(asarPath, 'themes.css').toString('utf8');
const main = asar.extractFile(asarPath, 'main.js').toString('utf8');

/* ---- the languages ---- */
const langs = ['ar', 'en', 'fa', 'sv', 'de', 'ru', 'zh', 'tr', 'fr', 'es'];
/* i18n.js is plain JS (const LANGS = [...]; const I18N = {code: {...}}) and touches no DOM: evaluate it */
const { LANGS, I18N } = vm.runInNewContext(i18nRaw + '\n;({ LANGS, I18N })');
const enKeys = Object.keys(I18N.en || {});

console.log('=== i18n.js ===');
console.log('  languages :', LANGS.length);
for (const l of LANGS) {
  const d = I18N[l.code] || {};
  const missing = enKeys.filter(k => !(k in d)).length;
  console.log('   ' + String(l.code).padEnd(4) + String(l.native).padEnd(14) + Object.keys(d).length + ' keys'
    + (missing ? '  (' + missing + ' missing vs en)' : ''));
}
const codes = LANGS.map(l => l.code);
console.log('  unexpected :', codes.filter(c => !langs.includes(c)).join(', ') || 'none');
console.log('  missing    :', langs.filter(c => !codes.includes(c)).join(', ') || 'none');

/* ---- the features ---- */
const count = (re) => (html.match(re) || []).length;
const modelBlock = (html.match(/const MODEL_TUNE\s*=\s*\{([\s\S]*?)\n\};/g) || [''])[0];
const modelKeys = modelBlock.split('\n')
  .filter(l => /^\s*['"]?[a-z0-9_-]+['"]?\s*:\s*\{/.test(l))
  .map(l => l.trim().replace(/[:{].*$/, '').replace(/['"]/g, ''))
  .filter(k => k !== 'note');

console.log('\n=== features ===');
console.log('  presets              :', count(/\{name:\['/g));
console.log('  target models        :', modelKeys.length, '->', modelKeys.join(' '));
console.log('  tone checkboxes      :', count(/type="checkbox" id="t\d+"/g));
console.log('  format checkboxes    :', count(/type="checkbox" id="f\d+"/g));
console.log('  phased response      :', /id="phaseBar"/.test(html) && /id="phaseCountSel"/.test(html) && /id="phaseList"/.test(html) ? 'yes' : 'NO');
console.log('  model select         :', /id="targetModel"/.test(html) ? 'yes' : 'NO');
console.log('  gap analyzer         :', /findGaps/.test(html) ? 'yes' : 'NO');
console.log('  token estimator      :', /tokenEstimate/.test(html) ? 'yes' : 'NO');
console.log('  cost estimator       :', /costEstimate/.test(html) ? 'yes' : 'NO');
console.log('  dynamic variables    :', /collectVars/.test(html) ? 'yes' : 'NO');
console.log('  css themes           :', [...new Set((css.match(/data-theme="([a-z]+)"/g) || []))].join(' '));
console.log('  heroicons svgs       :', count(/class="hi"/g));
console.log('  korean characters    :', (html.match(/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/g) || []).length);
console.log('  welcome heading      :', /<h2[^>]*>[^<]*مرحبا/.test(html) ? 'STILL THERE' : 'removed');
console.log('  main.js loads        :', /index\.html/.test(main) ? 'index.html' : 'NO');
