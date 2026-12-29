// Tiny 3x5 bitmap font so HUD text stays crisp on the low-res canvas.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Font = (function () {
  // the character table lives in data/glyphs.js (add glyphs there); anything missing draws as a small box
  const BOXKEY = '\u0000box';
  const G = Object.assign({}, AQ.data.glyphs, { [BOXKEY]: ['###', '#.#', '#.#', '#.#', '###'] });
  // Japanese letters (data/glyphs-cjk.js): N x N each (11), packed as 3 hex digits a row. They are made
  // for the interface layer's finer pixels (2 per game pixel, AQ.TUNING.view.textScale): 5.5 game pixels
  // square, advancing 6, standing half a pixel taller than the capitals on the same line. Drawn at 1x
  // (the world, an offscreen picture) they are shrunk smoothly instead.
  const CJK = AQ.data.glyphsCJK, CN = (CJK && CJK.size) || 11, HI = {};
  if (CJK) [...CJK.chars].forEach((ch, i) => {
    if (G[ch]) return;
    const rows = [];
    for (let r = 0; r < CN; r++) { const v = parseInt(CJK.rows.substr((i * CN + r) * 3, 3), 16); let s = ''; for (let x = CN - 1; x >= 0; x--) s += v & (1 << x) ? '#' : '.'; rows.push(s); }
    HI[ch] = rows;
    G[ch] = null;                                  // (known, but drawn from HI)
  });
  const known = (ch) => G[ch] !== undefined && ch !== BOXKEY;
  const unknown = new Set();               // characters drawn that have no glyph yet (tools/check-game.js lists them)
  // most glyphs are 3 wide; a few (♂ ♀) are wider - each glyph advances by its own width + 1
  // GW x CH: one atlas cell. GH: the capitals' height; TOP: rows above them (an accent on Ä, or the top
  // of a 7-row Japanese letter); every glyph sits on the same bottom line
  const GW = 8, GH = 5, LINE = 7, TOP = 2, CH = GH + TOP, COLS = 64, S = 2;      // S: the fine atlas's pixels per game pixel
  const gw = (k) => (HI[k] ? CN / S : G[k] ? G[k][0].length : 3);               // drawn width, game pixels
  const adv = (ch) => (HI[ch] ? 6 : gw(ch) + 1);
  const atlases = new Map();
  const keys = Object.keys(G);

  // every glyph, in white, in a grid of COLS columns (made once); each colour is a tinted copy of it.
  // Two masters: the FINE one (S canvas pixels per game pixel: the capitals as S x S blocks, the
  // Japanese letters at their own resolution) for the interface layer, and the 1x one for anywhere else.
  const index = {};
  const bases = {};
  function master(s) {
    if (bases[s]) return bases[s];
    const rows = Math.ceil(keys.length / COLS), w = COLS * GW * s, h = rows * CH * s;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), img = x.createImageData(w, h), d = img.data;
    const dot = (px, py) => { const p = (py * w + px) * 4; d[p] = d[p + 1] = d[p + 2] = d[p + 3] = 255; };
    keys.forEach((k, i) => {
      index[k] = i;
      const ox = (i % COLS) * GW * s, oy = Math.floor(i / COLS) * CH * s;
      if (HI[k]) {                                    // fine letters: bottom row on the capitals' bottom row
        if (s === 1) return;                          // (1x: shrunk from the fine master below)
        const top = CH * s - CN;
        HI[k].forEach((row, ry) => { for (let rx = 0; rx < CN; rx++) if (row[rx] === '#') dot(ox + rx, oy + top + ry); });
        return;
      }
      const top = TOP - (G[k].length - GH);           // (taller glyphs reach up)
      G[k].forEach((row, ry) => { for (let rx = 0; rx < row.length; rx++) if (row[rx] === '#') for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) dot(ox + rx * s + b, oy + (ry + top) * s + a); });
    });
    x.putImageData(img, 0, 0);
    if (s === 1 && Object.keys(HI).length) {          // the Japanese letters at 1x: the fine ones, shrunk smoothly
      const f = master(S);
      x.imageSmoothingEnabled = true;
      keys.forEach((k, i) => { if (HI[k]) { const cx = (i % COLS), cy = Math.floor(i / COLS); x.drawImage(f, cx * GW * S, cy * CH * S, GW * S, CH * S, cx * GW, cy * CH, GW, CH); } });
    }
    return (bases[s] = c);
  }
  function atlas(color, s) {
    const key = s + color;
    let a = atlases.get(key);
    if (a) return a;
    const m = master(s), c = document.createElement('canvas');
    c.width = m.width; c.height = m.height;
    const x = c.getContext('2d');
    x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
    a = { canvas: c, index, s };
    atlases.set(key, a);
    return a;
  }
  // the fine atlas where the canvas has the finer pixels to show it (the interface layer, a scaled-up picture)
  const fineFor = (ctx) => { const m = ctx.getTransform ? ctx.getTransform() : null; return m && Math.abs(m.d) >= S - 0.01 && !m.b && !m.c ? S : 1; };   // (d: a squeeze only narrows)

  // upper case with the current language's rules (English: the same as toUpperCase)
  const upper = (s) => { try { return String(s).toLocaleUpperCase(AQ.Lang ? AQ.Lang.locale() : 'en'); } catch (e) { return String(s).toUpperCase(); } };
  function width(str) { let w = 0; for (const ch of upper(str)) w += adv(ch); return Math.max(0, w - 1); }

  // opts: { align: 'left'|'center'|'right', shadow: color|false, max: px, edge: false (a sign on a wall:
  // it may run off the screen with its board, rather than squeeze to stay on it) }
  // Long text never overflows: a line wider than `max` (or, without one, wider than the room left on the
  // screen) is squeezed sideways to fit; past AQ.TUNING.text.squeezeMin it is cut short with "..".
  // Text that fits is drawn exactly as always.
  function room(ctx, x, align) {
    const c = ctx.canvas, m = ctx.getTransform ? ctx.getTransform() : null;
    if (!c || !m || m.b || m.c || !m.a) return Infinity;
    const edge = (AQ.TUNING.text && AQ.TUNING.text.screenMargin) || 2, px = m.a * x + m.e;
    const W = AQ.Render && c === AQ.Render.canvas ? AQ.TUNING.view.w * (AQ.Render.ui ? AQ.Render.scale || 1 : 1) : c.width;   // (the world layer: its 320 px corner)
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
    const max = Math.min(opts.max != null ? opts.max : Infinity, opts.edge === false ? Infinity : room(ctx, x, opts.align));
    lines.forEach((ln, li) => {
      const f = fit(ln, max), line = f.line, w = f.w * f.k;
      if (onFit && f.k < 1) onFit(ln, f.k, line !== ln);            // (testing: tools/check-game.js --squeeze)
      let sx = Math.round(opts.align === 'center' ? x - w / 2 : opts.align === 'right' ? x - w : x);
      const sy = Math.round(y + li * LINE);
      if (f.k < 1) { ctx.save(); ctx.translate(sx, sy); ctx.scale(f.k, 1); sx = 0; }
      const ly = f.k < 1 ? 0 : sy;
      const s = fineFor(ctx);
      if (opts.shadow !== false) drawLine(ctx, line, sx, ly, opts.shadow || 'rgba(0,0,0,0.55)', s, true);
      drawLine(ctx, line, sx, ly, color, s, false);
      if (f.k < 1) ctx.restore();
    });
  }
  // how wide a text will be drawn, squeezing included (for laying things out next to it)
  const drawnWidth = (str, max) => { const f = fit(upper(str), max == null ? Infinity : max); return Math.ceil(f.w * f.k); };
  // shadow: drawn one game pixel down and right (the fine Japanese letters: one fine pixel, so they stay sharp)
  function drawLine(ctx, line, x, y, color, s, shadow) {
    const a = atlas(color, s);
    let cx = x;
    for (const ch of line) {
      // a character the font doesn't have yet draws as a small box (never nothing, never an error)
      const k = known(ch) ? ch : BOXKEY, gi = a.index[k];
      if (k === BOXKEY) unknown.add(ch);
      const o = shadow ? (HI[k] && s > 1 ? 1 / s : 1) : 0, w = HI[k] && s === 1 ? GW : gw(k);
      if (gi !== undefined) ctx.drawImage(a.canvas, (gi % COLS) * GW * s, Math.floor(gi / COLS) * CH * s, w * s, CH * s, cx + o, y - TOP + o, w, CH);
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

  return { draw, width, drawnWidth, wrap, isWide, LINE, GH, has: known, unknown, watchFit: (fn) => { onFit = fn; } };
})();
