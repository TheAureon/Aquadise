#!/usr/bin/env node
// Makes data/glyphs-cjk.js: the Japanese letters for the pixel font (kana, Japanese punctuation, the
// JIS level-1 kanji and any other character the language files use), as 11x11 bitmaps taken from the
// 12px Japanese face of Fusion Pixel Font (TakWolf; its Japanese glyphs come from the Ark Pixel font).
// SIL Open Font License 1.1: see assets/fonts/LICENSE-fusion-pixel.txt. The game draws them at the
// text layer's finer resolution (2 of its pixels to one game pixel: src/font.js).
//
//   node tools/gen-cjk-glyphs.js <dir>
//
// <dir> is the folder with Fusion-Pixel-12px-Monospaced-Japanese.css and its .woff2 files (from the
// Fusion Pixel Font release, or the npm package @vp-tw/cjk-web-fonts-fusion-pixel-font, under
// dist/12px/monospaced/ja). Only needed to make the file again (to add letters); the game itself
// never loads the font. Needs Playwright (see tools/check-game.js).
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const dir = process.argv[2];
const PX = 12, N = 11, C = 20;                 // font size, the glyph square kept, the scratch canvas
if (!dir || !fs.existsSync(path.join(dir, 'Fusion-Pixel-12px-Monospaced-Japanese.css'))) {
  console.error('usage: node tools/gen-cjk-glyphs.js <folder with Fusion-Pixel-12px-Monospaced-Japanese.css>'); process.exit(1);
}
function loadPlaywright() {
  try { return require('playwright'); } catch (e) { /* not local */ }
  try { return require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); } catch (e) { /* not global */ }
  console.error('Playwright is needed: npm install --no-save playwright'); process.exit(1);
}

// which characters: JIS X 0208 rows 1-8 (symbols, full-width forms, kana, box drawing) and 16-47
// (level-1 kanji), plus every CJK character in data/lang/*.js
const chars = new Set();
for (let r = 1; r <= 47; r++) {
  if (r > 8 && r < 16) continue;
  for (let c = 1; c <= 94; c++) {
    const b = Buffer.from([0xa0 + r, 0xa0 + c]);
    const ch = new TextDecoder('euc-jp', { fatal: false }).decode(b);
    if (ch.length === 1 && ch !== '\ufffd') chars.add(ch);
  }
}
const isCJK = (ch) => /[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch);
for (const f of fs.readdirSync(path.join(ROOT, 'data/lang'))) for (const ch of fs.readFileSync(path.join(ROOT, 'data/lang', f), 'utf8')) if (isCJK(ch)) chars.add(ch);
// keep only what the 3x5 font doesn't draw itself, and only wide (CJK) characters
const list = [...chars].filter(isCJK).sort();

(async () => {
  const server = http.createServer((q, s) => {
    const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, ''));
    if (q.url === '/') { s.end('<!doctype html><link rel="stylesheet" href="Fusion-Pixel-12px-Monospaced-Japanese.css"><canvas id="c" width="${C}" height="${C}"></canvas>'); return; }
    if (!f.startsWith(path.resolve(dir)) || !fs.existsSync(f)) { s.statusCode = 404; s.end(); return; }
    s.setHeader('Content-Type', f.endsWith('.css') ? 'text/css' : 'font/woff2'); s.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await loadPlaywright().chromium.launch();
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/`);
  const out = await page.evaluate(async ([list, PX, C]) => {
    const fam = `"Fusion Pixel ${PX}px Monospaced Japanese"`;
    await document.fonts.load(PX + 'px ' + fam, list.join(''));
    const c = document.getElementById('c'), g = c.getContext('2d', { willReadFrequently: true });
    const res = {};
    for (const ch of list) {
      g.clearRect(0, 0, C, C); g.fillStyle = '#000'; g.font = PX + 'px ' + fam; g.textBaseline = 'top'; g.fillText(ch, 4, 4);
      const d = g.getImageData(0, 0, C, C).data, rows = [];
      for (let y = 0; y < C; y++) { let v = 0; for (let x = 0; x < C; x++) if (d[(y * C + x) * 4 + 3] > 127) v |= 1 << (C - 1 - x); rows.push(v); }
      res[ch] = rows;
    }
    return res;
  }, [list, PX, C]);
  await browser.close(); server.close();
  // where the glyphs fall: the box all of them share (the font draws each in an 11x11 square of its 12x12 cell)
  const bit = (v, x) => (v >> (C - 1 - x)) & 1;
  let top = 99, bot = -1, left = 99, right = -1;
  for (const ch of list) (out[ch] || []).forEach((v, y) => { if (!v) return; top = Math.min(top, y); bot = Math.max(bot, y); for (let x = 0; x < C; x++) if (bit(v, x)) { left = Math.min(left, x); right = Math.max(right, x); } });
  console.log(`glyph box: rows ${top}-${bot}, columns ${left}-${right}`);
  // use the N x N square that holds the most ink (the odd symbol reaching past it is cut)
  let best = null;
  for (let y0 = top; y0 <= Math.max(top, bot - N + 1); y0++) for (let x0 = left; x0 <= Math.max(left, right - N + 1); x0++) {
    let ink = 0;
    for (const ch of list) (out[ch] || []).slice(y0, y0 + N).forEach((v) => { for (let x = x0; x < x0 + N; x++) ink += bit(v, x); });
    if (!best || ink > best.ink) best = { y0, x0, ink };
  }
  let cut = 0, body = '';
  const keep = [];
  for (const ch of list) {
    const r = out[ch];
    if (!r || r.every((v) => !v)) continue;                       // (not in the font: left out)
    const rows = r.slice(best.y0, best.y0 + N).map((v) => (v >> (C - best.x0 - N)) & ((1 << N) - 1));
    let total = 0; r.forEach((v) => { for (let x = 0; x < C; x++) total += bit(v, x); });
    let kept = 0; rows.forEach((v) => { for (let x = 0; x < N; x++) kept += (v >> x) & 1; });
    if (kept < total) cut++;
    keep.push(ch); body += rows.map((v) => v.toString(16).padStart(3, '0')).join('');
  }
  const wide = cut;
  const js = `// Japanese letters for the pixel font (made by tools/gen-cjk-glyphs.js; don't edit by hand).
// From the 12px Japanese face of Fusion Pixel Font by TakWolf (its Japanese glyphs come from Ark Pixel
// Font). SIL Open Font License 1.1: assets/fonts/LICENSE-fusion-pixel.txt.
// chars: the characters, in order; rows: ${N} rows of ${N} pixels per character (3 hex digits a row,
// high bit = left). src/font.js unpacks them; they are drawn at the text layer's 2x resolution, so
// each is ${N / 2} game pixels square, on the line.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};
AQ.data = AQ.data || {};
AQ.data.glyphsCJK = {
  size: ${N},
  chars: ${JSON.stringify(keep.join(''))},
  rows: '${body}'
};
`;
  fs.writeFileSync(path.join(ROOT, 'data/glyphs-cjk.js'), js);
  console.log(`${keep.length} characters (${list.length - keep.length} not in the font) -> data/glyphs-cjk.js, ${Math.round(js.length / 1024)} KB${wide ? `; ${wide} reach past the square (cut)` : ''}`);
})();
