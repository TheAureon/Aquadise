// Tiny 3x5 bitmap font so HUD text stays crisp on the low-res canvas.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Font = (function () {
  // the character table lives in data/glyphs.js (add glyphs there); anything missing draws as a small box
  const BOXKEY = '\u0000box';
  const G = Object.assign({}, AQ.data.glyphs, { [BOXKEY]: ['###', '#.#', '#.#', '#.#', '###'] });
  // Japanese letters (data/glyphs-cjk.js): 7x7 each, packed as 2 hex digits a row; they stand 2 pixels
  // taller than the capitals, on the same line
  const CJK = AQ.data.glyphsCJK;
  if (CJK) [...CJK.chars].forEach((ch, i) => {
    if (G[ch]) return;
    const rows = [];
    for (let r = 0; r < 7; r++) { const v = parseInt(CJK.rows.substr((i * 7 + r) * 2, 2), 16); let s = ''; for (let x = 6; x >= 0; x--) s += v & (1 << x) ? '#' : '.'; rows.push(s); }
    G[ch] = rows;
  });
  const known = (ch) => G[ch] !== undefined && ch !== BOXKEY;
  const unknown = new Set();               // characters drawn that have no glyph yet (tools/check-game.js lists them)
  // most glyphs are 3 wide; a few (♂ ♀) are wider - each glyph advances by its own width + 1
  // GW x CH: one atlas cell. GH: the capitals' height; TOP: rows above them (an accent on Ä, or the top
  // of a 7-row Japanese letter); every glyph sits on the same bottom line
  const GW = 8, GH = 5, LINE = 7, TOP = 2, CH = GH + TOP, COLS = 64;
  const gw = (k) => (G[k] ? G[k][0].length : 3);
  const adv = (ch) => gw(ch) + 1;
  const atlases = new Map();
  const keys = Object.keys(G);

  // every glyph, in white, in a grid of COLS columns (made once); each colour is a tinted copy of it
  const index = {};
  let base = null;
  function master() {
    if (base) return base;
    const rows = Math.ceil(keys.length / COLS), w = COLS * GW, h = rows * CH;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), img = x.createImageData(w, h), d = img.data;
    keys.forEach((k, i) => {
      index[k] = i;
      const ox = (i % COLS) * GW, oy = Math.floor(i / COLS) * CH, top = TOP - (G[k].length - GH);   // (taller glyphs reach up)
      G[k].forEach((row, ry) => { for (let rx = 0; rx < row.length; rx++) if (row[rx] === '#') { const p = ((oy + ry + top) * w + ox + rx) * 4; d[p] = d[p + 1] = d[p + 2] = d[p + 3] = 255; } });
    });
    x.putImageData(img, 0, 0);
    return (base = c);
  }
  function atlas(color) {
    let a = atlases.get(color);
    if (a) return a;
    const m = master(), c = document.createElement('canvas');
    c.width = m.width; c.height = m.height;
    const x = c.getContext('2d');
    x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
    a = { canvas: c, index };
    atlases.set(color, a);
    return a;
  }

  // upper case with the current language's rules (English: the same as toUpperCase)
  const upper = (s) => { try { return String(s).toLocaleUpperCase(AQ.Lang ? AQ.Lang.locale() : 'en'); } catch (e) { return String(s).toUpperCase(); } };
  function width(str) { let w = 0; for (const ch of upper(str)) w += adv(ch); return Math.max(0, w - 1); }

  // opts: { align: 'left'|'center'|'right', shadow: color|false, max: px }
  // Long text never overflows: a line wider than `max` (or, without one, wider than the room left on the
  // screen) is squeezed sideways to fit; past AQ.TUNING.text.squeezeMin it is cut short with "..".
  // Text that fits is drawn exactly as always.
  function room(ctx, x, align) {
    const c = ctx.canvas, m = ctx.getTransform ? ctx.getTransform() : null;
    if (!c || !m || m.b || m.c || !m.a) return Infinity;
    const edge = (AQ.TUNING.text && AQ.TUNING.text.screenMargin) || 2, W = c.width, px = m.a * x + m.e;
    const r = align === 'center' ? 2 * Math.min(px - edge, W - edge - px) : align === 'right' ? px - edge : W - edge - px;
    return r / m.a;
  }
  function fit(line, max) {
    const w = width(line);
    if (!(w > max)) return { line, w, k: 1 };
    const lo = (AQ.TUNING.text && AQ.TUNING.text.squeezeMin) || 0.55;
    if (w * lo <= max) return { line, w, k: max / w };
    let cut = line;                                                 // too long even squeezed: cut it short
    while (cut.length > 1 && width(cut + '..') * lo > max) cut = cut.slice(0, -1);
    cut = cut.trimEnd() + '..';
    const cw = width(cut);
    return { line: cut, w: cw, k: Math.min(1, max / cw) };
  }
  function draw(ctx, str, x, y, color = '#fff', opts = {}) {
    str = upper(str);
    const lines = str.split('\n');
    const max = Math.min(opts.max != null ? opts.max : Infinity, room(ctx, x, opts.align));
    lines.forEach((ln, li) => {
      const f = fit(ln, max), line = f.line, w = f.w * f.k;
      if (onFit && f.k < 1) onFit(ln, f.k, line !== ln);            // (testing: tools/check-game.js --squeeze)
      let sx = Math.round(opts.align === 'center' ? x - w / 2 : opts.align === 'right' ? x - w : x);
      const sy = Math.round(y + li * LINE);
      if (f.k < 1) { ctx.save(); ctx.translate(sx, sy); ctx.scale(f.k, 1); sx = 0; }
      const ly = f.k < 1 ? 0 : sy;
      if (opts.shadow !== false) drawLine(ctx, line, sx + 1, ly + 1, opts.shadow || 'rgba(0,0,0,0.55)');
      drawLine(ctx, line, sx, ly, color);
      if (f.k < 1) ctx.restore();
    });
  }
  // how wide a text will be drawn, squeezing included (for laying things out next to it)
  const drawnWidth = (str, max) => { const f = fit(upper(str), max == null ? Infinity : max); return Math.ceil(f.w * f.k); };
  function drawLine(ctx, line, x, y, color) {
    const a = atlas(color);
    let cx = x;
    for (const ch of line) {
      // a character the font doesn't have yet draws as a small box (never nothing, never an error)
      const k = known(ch) ? ch : BOXKEY, gi = a.index[k];
      if (k === BOXKEY) unknown.add(ch);
      if (gi !== undefined) ctx.drawImage(a.canvas, (gi % COLS) * GW, Math.floor(gi / COLS) * CH, gw(k), CH, cx, y - TOP, gw(k), CH);
      cx += adv(ch);
    }
  }

  // testing: onFit(line, k, cut) is told about every line squeezed narrower (k < 1) or cut short
  let onFit = null;
  // split text into lines no wider than px: at spaces, and between Japanese characters (which have no
  // spaces); a line never starts with closing punctuation (、。」 ...), which stays on the line before
  const WIDE = /[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/;
  const NOSTART = '、。，．・：；？！ー」』）］｝〉》】〕ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ…々';
  function wrap(text, px) {
    const toks = String(text).match(/\s+|[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]|[^\s\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]+/g) || [];
    const out = [];
    let cur = '', space = false;
    for (const t of toks) {
      if (/^\s+$/.test(t)) { space = true; continue; }
      const next = cur + (space && cur ? ' ' : '') + t;
      space = false;
      if (cur && width(next) > px && !(t.length === 1 && NOSTART.indexOf(t) >= 0)) { out.push(cur); cur = t; } else cur = next;
    }
    if (cur) out.push(cur);
    return out;
  }
  const isWide = (ch) => WIDE.test(ch);
  // line spacing for a block of lines: base, or one more when any line uses the taller kana/kanji glyphs
  // (7-row glyphs at the usual 7 px pitch would touch); for boxes whose height follows their lines
  const pitch = (texts, base = 7) => (texts.some((t) => WIDE.test(String(t))) ? base + 1 : base);

  return { draw, width, drawnWidth, wrap, isWide, pitch, LINE, GH, has: known, unknown, watchFit: (fn) => { onFit = fn; } };
})();
