// In-world HUD drawn on the low-res canvas with the bitmap font.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.HUD = (function () {
  const H = { banner: null, bannerT: 0, toasts: [], showHelp: true, helpT: 14, lastZone: '', helpAsked: false };
  // The controls hint line: shown for the first moments, or when asked for (H, or MENU > HELP on touch).
  // With touch controls the on-screen buttons replace it, so it only shows when asked for.
  H.helpOn = () => H.showHelp && H.helpT > 0 && (H.helpAsked || !(AQ.Touch && AQ.Touch.active()));
  H.askHelp = () => { H.showHelp = true; H.helpAsked = true; H.helpT = H.helpT > 0 ? 0 : 12; };

  H.toast = function (text, color = '#ffffff', time = 2.6) {
    H.toasts.push({ text, color, t: 0, life: time });
    AQ.Audio.play('toast');
    if (H.toasts.length > 3) H.toasts.shift();
  };

  H.update = function (dt, game) {
    const p = game.player;
    const zone = AQ.Scenes.zoneName(game);
    if (zone !== H.lastZone) {
      H.lastZone = zone; H.banner = zone; H.bannerT = 0;
      const b = game.scene === 'world' && AQ.World.biomeAt(p.x, p.y);
      if (b && AQ.Badges) AQ.Badges.addTo('biomes', b.id);   // (a badge: every part of the sea visited)
    }
    H.bannerT += dt;
    H.helpT -= dt;
    for (let i = H.toasts.length - 1; i >= 0; i--) { H.toasts[i].t += dt; if (H.toasts[i].t > H.toasts[i].life) H.toasts.splice(i, 1); }
  };

  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(8,22,40,0.62)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(160,220,240,0.35)';
    ctx.fillRect(x, y, w, 1);
  }
  H.panel = panel;

  // Minimal HUD: no boxes, just small shadowed text that stays out of the way of the scene.
  const SH = 'rgba(4,12,24,0.75)';
  H.clockText = function () {
    const h = AQ.Clock.hour(), hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 10) * 10;
    return AQ.t('clock.time', { phase: AQ.t(`clock.${AQ.Clock.phase()}`).toUpperCase(), h: String(hh).padStart(2, '0'), m: String(mm).padStart(2, '0') });
  };
  // 9x7 pixel icon for the current phase
  const SUN = ['..#.#.#..', '...###...', '.#######.', '..#####..', '.#######.', '...###...', '..#.#.#..'];
  const MOON = ['...###...', '..##.....', '.##......', '.##......', '.##......', '..##.....', '...###...'];
  const RISE = ['.........', '#...#...#', '..#####..', '.#######.', '#########', '.........', '#########'];
  function drawClockIcon(ctx, x, y) {
    const p = AQ.Clock.phase(), icon = p === 'day' ? SUN : p === 'night' ? MOON : RISE;
    const col = p === 'day' ? '#ffe36b' : p === 'night' ? '#d8e4ff' : '#ffb27a';
    ctx.globalAlpha = 0.9;
    icon.forEach((row, ry) => [...row].forEach((v, rx) => { if (v === '#') { ctx.fillStyle = 'rgba(4,12,24,0.75)'; ctx.fillRect(x + rx + 1, y + ry + 1, 1, 1); } }));
    icon.forEach((row, ry) => [...row].forEach((v, rx) => { if (v === '#') { ctx.fillStyle = col; ctx.fillRect(x + rx, y + ry, 1, 1); } }));
    ctx.globalAlpha = 1;
  }

  // one row per upgrade: label + pips (lit = your level)
  function upgradeRows(up) {
    return [
      [AQ.t('hud.net'), up.net, AQ.TUNING.net.maxLevel, '#ffd56b'], [AQ.t('hud.speed'), up.speed, AQ.TUNING.speedMaxLevel, '#7ef0c0'],
      [AQ.t('hud.lamp'), up.lantern || 0, AQ.TUNING.upgrades.lanternMax, '#ffe9a8'], [AQ.t('hud.deep'), up.depth || 0, AQ.TUNING.upgrades.depthMax, '#9fd8ff'],
      [AQ.t('hud.ear'), up.hydro || 0, AQ.TUNING.hydrophone.max, '#9ff3ff']
    ];
  }
  // row spacing: 7 px, or 8 when a label uses the taller kana/kanji glyphs (so rows don't touch)
  const rowPitch = (rows) => (rows.some((r) => [...r[0]].some(AQ.Font.isWide)) ? 8 : 7);
  const pipsX = (rows) => Math.max(23, 4 + Math.min(60, Math.max(...rows.map((r) => AQ.Font.width(r[0])))) + 4);   // pips sit after the longest label
  // how far right the upgrade rows reach (px): the tip and nudge boxes at the top stay clear of them
  H.leftWidth = function () {
    const up = AQ.Game && AQ.Game.upgrades;
    if (!up) return 0;
    const rows = upgradeRows(up);
    return pipsX(rows) + Math.max(...rows.map((r) => r[2])) * 5;
  };
  H.draw = function (ctx, game) {
    const F = AQ.Font, vw = AQ.TUNING.view.w, vh = AQ.TUNING.view.h;
    // biome name: fades in, lingers briefly, fades out
    if (H.banner && H.bannerT < 3) {
      ctx.globalAlpha = Math.min(1, H.bannerT * 2.5, (3 - H.bannerT) * 1.5);
      F.draw(ctx, H.banner, vw / 2, 7, '#f2fbff', { align: 'center', shadow: SH });
      const wl = AQ.Weather ? AQ.Weather.bannerLine(game) : '';     // ...and its weather under it
      if (wl) F.draw(ctx, wl, vw / 2, 15, '#bfe0ee', { align: 'center', shadow: SH, max: 120 });
      ctx.globalAlpha = 1;
    }
    // upgrades as quiet pips (top-left)
    const up = game.upgrades;
    if (up) {
      const rows = upgradeRows(up), px = pipsX(rows), pitch = rowPitch(rows);
      ctx.fillStyle = 'rgba(6,18,34,0.3)'; AQ.Kit.rounded(ctx, 1, 2, H.leftWidth() + 1, rows.length * pitch + 3);   // a soft backing: readable on a bright sky
      ctx.globalAlpha = 0.85;
      rows.forEach(([label, lvl, max, col], r) => {
        const y = 4 + r * pitch;
        F.draw(ctx, label, 4, y, '#cfeaf5', { shadow: SH, max: 60 });
        for (let i = 0; i < max; i++) {
          ctx.fillStyle = SH; ctx.fillRect(px + 1 + i * 5, y + 2, 4, 3);
          ctx.fillStyle = i < lvl ? col : 'rgba(255,255,255,0.22)'; ctx.fillRect(px + i * 5, y + 1, 4, 3);
        }
      });
      ctx.globalAlpha = 1;
    }
    // the time of day (sea only): sun, sunrise/sunset or moon
    if (game.scene !== 'station') drawClockIcon(ctx, vw - 12, 12);   // (the station floats in space: no sun there)
    if (AQ.Weather) AQ.Weather.drawHud(ctx, vw - 9, 16, game);       // the weather here, over the icon's corner
    if (AQ.Seasons) AQ.Seasons.drawHud(ctx, vw - 19, 13, game);    // the season (a small mark left of the sun / moon)
    if (AQ.Starfall) AQ.Starfall.drawHud(ctx, vw - 27, 13, game.time);   // a star waiting / a meteor-shower night
    // glass panes (top-right, under the clock), once you've found any
    if (AQ.Panes && AQ.Panes.known()) { ctx.globalAlpha = 0.85; AQ.Panes.drawCounter(ctx, vw - 3, 22); ctx.globalAlpha = 1; }
    if (AQ.Crates) AQ.Crates.drawHud(ctx, vw);                       // crates waiting to be opened (under the panes)
    // collection progress (top-right)
    // (it's also the collection-log button, with a little book: src/logbutton.js)
    if (AQ.LogButton) AQ.LogButton.draw(ctx, game);
    else if (AQ.Collection) {
      const c = AQ.Collection.progress();
      ctx.globalAlpha = 0.85;
      F.draw(ctx, `${c.discovered}/${c.total}`, vw - 4, 4, '#ffe9a8', { align: 'right', shadow: SH });
      ctx.globalAlpha = 1;
    }
    // (no wider than the rows above it, so it stays clear of the tip box)
    if (game.player.sneaking) { ctx.globalAlpha = 0.8; F.draw(ctx, AQ.t('hud.sneaking'), 4, game.upgrades ? 6 + 5 * rowPitch(upgradeRows(game.upgrades)) : 41, '#9fe8ff', { shadow: SH, max: H.leftWidth() - 3 }); ctx.globalAlpha = 1; }
    // toasts: at most two, newest at the bottom
    const shown = game.state === 'pause' ? [] : H.toasts.slice(-2), helpOn = H.helpOn();   // (paused: the pause screen speaks)
    const base = helpOn ? vh - 28 : vh - 20;                     // above the controls hint while it's showing
    shown.forEach((t, i) => {
      ctx.globalAlpha = Math.min(1, t.t * 5, (t.life - t.t) * 2.5);
      const q = Math.min(1, t.t * 6), rise = Math.round((1 - q) * (1 - q) * 6);   // slides up into place
      F.draw(ctx, t.text, vw / 2, base - (shown.length - 1 - i) * 8 + rise, t.color, { align: 'center', shadow: SH });
      ctx.globalAlpha = 1;
    });
    // help (first moments only, or when H is pressed)
    if (H.helpOn() && game.state !== 'pause') {
      ctx.globalAlpha = Math.min(1, H.helpT) * 0.9;
      // help.* in data/lang/en.js; the key names (from the bindings) drawn as key caps
      const tut = AQ.data.tutorial, touch = AQ.Touch && AQ.Touch.active() && tut.touchHelpLines, lines = touch ? tut.touchHelpLines : tut.helpLines;
      const lw = Math.min(vw - 2, Math.max(...lines.map((l) => F.width(AQ.Keys.fill(l)))) + 10);
      ctx.fillStyle = 'rgba(6,18,34,0.6)'; AQ.Kit.rounded(ctx, Math.round((vw - lw) / 2), vh - 19, lw, lines.length * 8 + 3);   // a soft strip behind it
      lines.forEach((l, i) => AQ.Kit.keyLine(ctx, l, vw / 2, vh - 16 + i * 8, { max: vw - 4, shadow: SH }));
      ctx.globalAlpha = 1;
    }
  };

  return H;
})();
