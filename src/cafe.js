// The café & gift shop: a small room on the station's third floor (where two empty tank slots were),
// purely to walk through and enjoy. It fills up as you play:
//   posters   your latest photos from the album (src/album.js), framed on the back wall
//   plushies  a soft toy of every kind of creature you've bred, on the gift-shop shelves
//   decor     a few of the decorations you've unlocked, dotted about the room
// plus the café counter with its coffee machine (stand at it and press the interact key for a drink:
// a little line, nothing more). Everything is drawn each frame from your progress, so it's always up to
// date. Layout: AQ.data.station.cafe. Text: cafe.* and sign.cafe in data/lang/en.js.
// LANG_PREFIX: 'cafe.order.'
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Cafe = (function () {
  const U = AQ.U, F = () => AQ.Font;
  const CF = { orderN: 0 };
  const L = () => AQ.data.station;
  CF.room = () => L().cafe;
  // is this tank slot inside the café? (the station skips drawing an empty slot there)
  CF.covers = (floor, x) => { const c = CF.room(); return !!c && floor === c.floor && x > c.x0 && x < c.x1; };

  const bred = () => AQ.data.creatures.filter((d) => !d.is_plant && AQ.Sex && AQ.Sex.logOf(d.id).bred).map((d) => d.id);
  const unlocked = () => AQ.data.decorations.filter((d) => d.unlock && AQ.State.unlocks && AQ.State.unlocks[d.id]).map((d) => d.id);

  // ---------------------------------------------------------------- drawing (building px, ctx translated)
  // the sign's words (its board is drawn with the room)
  CF.drawSign = function (ctx) {
    const c = CF.room();
    if (!c) return;
    const S = L(), ceil = S.floors[c.floor + 1] + S.floorThick;
    F().draw(ctx, AQ.t('sign.cafe'), c.counter, ceil + 6, '#ffc8a0', { align: 'center', shadow: false, max: 80, edge: false });
  };
  CF.draw = function (ctx, left, vw) {
    const c = CF.room();
    if (!c || c.x1 < left || c.x0 > left + vw) return;
    const S = L(), fy = S.floors[c.floor], ceil = S.floors[c.floor + 1] + S.floorThick, t = AQ.Render.t;
    // the room: warm striped wallpaper, a skirting board, the counter's back shelf
    for (let x = c.x0; x < c.x1; x++) { ctx.fillStyle = (x >> 3) % 2 ? '#4a3a44' : '#523f4a'; ctx.fillRect(x, ceil, 1, fy - ceil); }
    ctx.fillStyle = '#6a4e40'; ctx.fillRect(c.x0, fy - 4, c.x1 - c.x0, 4);
    ctx.fillStyle = '#2e2228'; ctx.fillRect(c.x0, ceil, 1, fy - ceil); ctx.fillRect(c.x1 - 1, ceil, 1, fy - ceil);
    // its sign, over the counter (drawn here: the room's wallpaper would cover a sign on the wall behind it)
    const label = AQ.t('sign.cafe'), sw = Math.min(F().width(label), 80) + 6, sx = c.counter, sy = ceil + 6;
    ctx.fillStyle = '#16283a'; ctx.fillRect(sx - sw / 2, sy - 2, sw, 9); ctx.fillStyle = '#ffc8a0'; ctx.fillRect(sx - sw / 2, sy - 2, sw, 1);
    if (!(AQ.Station && AQ.Station.deferring())) CF.drawSign(ctx);   // (or after the world: St.drawUI)
    // a warm lamp over the counter and one over the shelves
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const lx of [c.x0 + 60, c.counter]) {
      const g = ctx.createRadialGradient(lx, ceil + 6, 2, lx, ceil + 6, 50);
      g.addColorStop(0, 'rgba(255,214,150,0.18)'); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.fillRect(lx - 50, ceil, 100, fy - ceil);
    }
    ctx.restore();
    // posters: your latest photos, framed
    const photos = AQ.Album ? AQ.Album.photos().slice(-3).reverse() : [];
    for (let k = 0; k < 3; k++) {
      const px = c.x0 + 10 + k * 42, py = ceil + 14, pw = 36, ph = 22;
      ctx.fillStyle = '#e8dcc0'; ctx.fillRect(px - 2, py - 2, pw + 4, ph + 4);
      ctx.fillStyle = '#c8b898'; ctx.fillRect(px - 2, py + ph + 1, pw + 4, 1);
      const im = photos[k] && AQ.Album.img(photos[k]);
      if (im) { const s = Math.max(pw / im.naturalWidth, ph / im.naturalHeight), sw = pw / s, sh = ph / s; ctx.imageSmoothingEnabled = true; ctx.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, px, py, pw, ph); ctx.imageSmoothingEnabled = false; }
      else { ctx.fillStyle = '#9ab8c8'; ctx.fillRect(px, py, pw, ph); ctx.fillStyle = '#c8e0ea'; ctx.fillRect(px, py + ph - 6, pw, 6); ctx.fillStyle = '#6a8aa0'; ctx.fillRect(px + 8, py + 8, 6, 3); ctx.fillRect(px + 22, py + 12, 5, 2); }   // (a placeholder sea)
    }
    // the gift-shop shelves: a plushie of each kind you've bred
    const ids = bred(), shelfY = [fy - 34, fy - 18], per = 7;
    shelfY.forEach((sy) => { ctx.fillStyle = '#8a6448'; ctx.fillRect(c.x0 + 6, sy, 124, 2); ctx.fillStyle = '#5a4030'; ctx.fillRect(c.x0 + 6, sy + 2, 124, 1); });
    if (!ids.length) F().draw(ctx, AQ.t('cafe.shelfEmpty'), c.x0 + 68, fy - 43, '#d8c0b0', { align: 'center', shadow: false, max: 124 });
    ids.slice(0, per * 2).forEach((id, k) => {
      const e = AQ.Assets.entry('creature.' + id);
      if (!e) return;
      const sc = Math.min(0.8, 14 / Math.max(e.fw, e.fh)), x = c.x0 + 14 + (k % per) * 17, y = shelfY[Math.floor(k / per)];
      const bob = U.calm() ? 0 : Math.round(Math.sin(t * 0.8 + k) * 0.4);
      ctx.save(); ctx.translate(x, y - 1 + bob); ctx.scale(sc, sc);
      AQ.Assets.draw(ctx, 'creature.' + id, 'idle', 0, -e.fh / 2 + (e.anchor[1] === e.fh - 1 ? e.fh / 2 : 0), { frame: 0 });
      ctx.restore();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 4, y - 4, 2, 2); ctx.fillStyle = '#ff9fc0'; ctx.fillRect(x + 4, y - 4, 1, 1);   // its little tag
    });
    // a few unlocked decorations dotted about the floor
    unlocked().slice(-3).forEach((id, k) => {
      const e = AQ.Assets.entry('decor.' + id);
      if (!e) return;
      const sc = Math.min(0.8, 18 / Math.max(e.fw, e.fh)), x = c.x0 + 146 + k * 16;
      ctx.save(); ctx.translate(x, fy - 4); ctx.scale(sc, sc); AQ.Assets.draw(ctx, 'decor.' + id, 'idle', 0, 0, { frame: 0 }); ctx.restore();
    });
    // the café counter: a long wooden counter, a coffee machine (steam), a cake stand, two stools
    const cx = c.counter;
    ctx.fillStyle = '#7a5038'; ctx.fillRect(cx - 22, fy - 16, 44, 12); ctx.fillStyle = '#a87850'; ctx.fillRect(cx - 24, fy - 18, 48, 3);
    ctx.fillStyle = '#5a3a28'; ctx.fillRect(cx - 22, fy - 7, 44, 1);
    ctx.fillStyle = '#c8ccd4'; ctx.fillRect(cx + 4, fy - 30, 12, 12); ctx.fillStyle = '#888c98'; ctx.fillRect(cx + 4, fy - 30, 12, 2); ctx.fillStyle = '#2a2a30'; ctx.fillRect(cx + 8, fy - 24, 4, 4);
    ctx.fillStyle = '#e8524a'; ctx.fillRect(cx + 13, fy - 27, 2, 1);                                   // its little red light
    if (!U.calm()) for (let k = 0; k < 3; k++) { const a = (t * 0.6 + k / 3) % 1; ctx.fillStyle = `rgba(240,240,250,${(0.5 * (1 - a)).toFixed(2)})`; ctx.fillRect(cx + 9 + Math.round(Math.sin(t * 2 + k) * 1.5), fy - 32 - Math.round(a * 10), 1, 1); }   // steam
    ctx.fillStyle = '#f0e0d0'; ctx.fillRect(cx - 16, fy - 21, 9, 1); ctx.fillStyle = '#ffb8c8'; ctx.fillRect(cx - 15, fy - 24, 7, 3); ctx.fillStyle = '#ffe0a0'; ctx.fillRect(cx - 15, fy - 25, 7, 1);   // a cake
    // a little ledge of the shells you've found (daily surprises, src/daily.js)
    if (AQ.Daily && AQ.Daily.shellCount()) { ctx.fillStyle = '#8a6448'; ctx.fillRect(cx - 24, fy - 41, 44, 2); AQ.Daily.drawShells(ctx, cx - 22, fy - 42); }   // (on the wall, over the counter)
    for (const sx of [cx - 32, c.x1 - 8]) { ctx.fillStyle = '#4a3a30'; ctx.fillRect(sx, fy - 9, 1, 5); ctx.fillStyle = '#c86a50'; ctx.fillRect(sx - 2, fy - 10, 5, 2); }   // stools
  };

  // ---------------------------------------------------------------- the counter
  CF.near = function (fl, x) { const c = CF.room(); return !!c && fl === c.floor && Math.abs(x - c.counter) < 16; };
  CF.order = function () {
    const n = AQ.TUNING.cafe.lines;
    CF.orderN = (CF.orderN % n) + 1;
    if (AQ.HUD) AQ.HUD.toast(AQ.t(`cafe.order.${CF.orderN}`), '#ffd8b0', 4);
    AQ.Audio.play('bottle');
    if (AQ.Badges) AQ.Badges.event('cafe');
  };
  return CF;
})();
