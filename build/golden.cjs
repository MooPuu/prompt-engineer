/* Golden test of the prompt the apps build: every preset, in three
   languages, with the main flag combinations, on desktop and mobile.
   Run:    npx electron build/golden.cjs           (compare with the saved output)
           npx electron build/golden.cjs --update  (save the current output)
   It needs no build: it serves the folder and loads both pages. */
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const outDir = process.env.GOLDEN_DIR || path.join(__dirname, 'golden');
const UPDATE = process.argv.includes('--update');

/* desktop from a file, as Electron loads it; mobile over http, as the web serves it */
const PAGES = { desktop: 'file:index.html', mobile: '/mobile/index.html' };

/* served over http: the mobile page will not load from file:// */
const http = require('http');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
function serve() {
  return new Promise(ok => {
    const srv = http.createServer((q, r) => {
      const fp = path.join(root, decodeURIComponent(q.url.split('?')[0]));
      if (!fp.startsWith(root)) { r.writeHead(403); return r.end(); }
      fs.readFile(fp, (e, d) => {
        if (e) { r.writeHead(404); return r.end(); }
        r.writeHead(200, { 'Content-Type': TYPES[path.extname(fp)] || 'application/octet-stream' });
        r.end(d);
      });
    }).listen(0, '127.0.0.1', () => ok(srv));
  });
}
let BASE = '';
const LANGS = ['ar', 'en', 'de'];
/* flags to switch on, and the answer language picked in the form */
const COMBOS = [
  { flags: {}, answer: 'same' },
  { flags: { cot: true, self: true, ask: true }, answer: 'same' },
  { flags: { phased: true }, answer: 'same' },
  { flags: {}, answer: 'en' }
];

/* runs inside the page: the app's own globals do the work.
   Records the text prompt (T), the image prompt (I) and the gap ids (G). */
const COLLECT = `(async () => {
  const out = {};
  const LANGS = ${JSON.stringify(LANGS)}, COMBOS = ${JSON.stringify(COMBOS)};
  const flagKeys = Object.keys(FLAGS);
  for (const lg of LANGS) {
    setLang(lg, true);
    for (let i = 0; i < PRESETS.length; i++) {
      for (let c = 0; c < COMBOS.length; c++) {
        flagKeys.forEach(k => { if (typeof FLAGS[k] === 'boolean') setFlag(k, false); });
        applyPreset(i);
        Object.entries(COMBOS[c].flags).forEach(([k, v]) => setFlag(k, v));
        document.getElementById('lang').value = COMBOS[c].answer;
        render();
        const v = readV(), key = lg + '|' + i + '|' + c;
        out[key + '|T'] = substituteVars(buildText(v));
        if (c === 0) out[key + '|I'] = substituteVars(buildImage(v));
        out[key + '|G'] = findGaps().map(g => g.id || g.f || JSON.stringify(g)).join(',');
      }
    }
  }
  /* the library's compare view: a line diff, checked on a known case */
  const dl = diffLines('a\\nb\\nc', 'a\\nc\\nd').map(x => x.join('')).join('|');
  out['self|diffLines'] = dl === ' a|-b| c|+d' ? 'ok' : 'BAD ' + dl;
  return out;
})()`;

async function collect(file) {
  const win = new BrowserWindow({
    show: false,
    webPreferences: { partition: 'golden-' + Date.now(), contextIsolation: true }
  });
  const errors = [];
  win.webContents.on('console-message', (_e, level, msg) => { if (level >= 3) errors.push(msg); });
  const fails = [];
  win.webContents.on('did-fail-load', (_e, code, desc, url, main) => fails.push(code + ' ' + desc + ' ' + url + (main ? ' (main)' : '')));
  try { await (file.startsWith('file:') ? win.loadFile(path.join(root, file.slice(5))) : win.loadURL(BASE + file)); } catch (e) { console.log('  load: ' + e.message + '\n  ' + fails.join('\n  ')); }
  await new Promise(r => setTimeout(r, 500));
  const out = await win.webContents.executeJavaScript(COLLECT);
  win.destroy();
  return { out, errors };
}

/* keep running between pages: closing the first window would quit the app */
app.on('window-all-closed', () => {});

app.whenReady().then(async () => {
  let failed = 0;
  fs.mkdirSync(outDir, { recursive: true });
  const srv = await serve();
  BASE = 'http://127.0.0.1:' + srv.address().port;
  for (const [name, file] of Object.entries(PAGES)) {
    let res;
    try { res = await collect(file); }
    catch (e) { console.log(name + ': could not run - ' + e.message); failed++; continue; }
    if (res.errors.length) { console.log(name + ': console errors:\n  ' + res.errors.join('\n  ')); failed++; }
    const keys = Object.keys(res.out);
    const goldFile = path.join(outDir, name + '.json');
    if (UPDATE || !fs.existsSync(goldFile)) {
      fs.writeFileSync(goldFile, JSON.stringify(res.out, null, 1));
      console.log(name + ': saved ' + keys.length + ' prompts');
      continue;
    }
    const gold = JSON.parse(fs.readFileSync(goldFile, 'utf8'));
    const diff = keys.filter(k => gold[k] !== res.out[k]);
    const missing = Object.keys(gold).filter(k => !(k in res.out));
    if (!diff.length && !missing.length) { console.log(name + ': ' + keys.length + ' prompts match'); continue; }
    failed++;
    console.log(name + ': ' + diff.length + ' changed, ' + missing.length + ' missing (of ' + keys.length + ')');
    diff.slice(0, 3).forEach(k => {
      const a = gold[k] || '', b = res.out[k] || '';
      let p = 0; while (p < a.length && a[p] === b[p]) p++;
      console.log('  ' + k + ' first change at ' + p + ':\n    was: ' + JSON.stringify(a.slice(p, p + 90)) + '\n    now: ' + JSON.stringify(b.slice(p, p + 90)));
    });
  }
  srv.close();
  app.exit(failed ? 1 : 0);
});
