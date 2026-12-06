// Daily surprises: each new real day you play brings one small surprise (data/daily.js): a bottle with a
// note washed up at sea, a shell on the sand in shallow water, or a visiting decoration in one of your
// tanks for the day. A toast says which; the map marks a bottle or a shell. No streaks, and nothing lost
// for days you don't play: an uncollected surprise just makes way for the next day's.
// Saved: AQ.State.daily = { day, kind, x, y, item, tank, got, n, notes, shells: { id: count } } (ids and
// numbers only; day = days since 1970 in your own time zone). Tuning: AQ.TUNING.daily. Text: daily.*,
// shell.* in data/lang/en.js.
// LANG_PREFIX: 'daily.new.'
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Daily = (function () {
  const U = AQ.U, F = () => AQ.Font;
  const DY = { checkT: 0 };
  const cfg = () => AQ.TUNING.daily;
  const D = () => AQ.data.daily;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const st = () => {
    const s = AQ.State.daily = AQ.State.daily && typeof AQ.State.daily === 'object' ? AQ.State.daily : {};
    if (!s.shells || typeof s.shells !== 'object') s.shells = {};
    ['n', 'notes'].forEach((k) => { if (typeof s[k] !== 'number') s[k] = 0; });
    return s;
  };
  // today, in the player's own time zone (a new day starts at their midnight)
  DY.today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000) + (cfg().dayOffset || 0);
  DY.shellDef = (id) => D().shells.find((s) => s.id === id);
  DY.shellName = (id) => AQ.t(`shell.${id}`);

  // ---------------------------------------------------------------- where things can be
  const reach = () => (AQ.Bottles && AQ.Bottles.reachable ? AQ.Bottles.reachable() : () => true);
  function surfaceSpot() {
    const W = AQ.World, ok = reach(), out = [];
    for (let x = 60; x < W.w - 60; x += 12) if (W.water(x, W.sea + 2) && W.water(x, W.sea + 10) && W.air(x, W.sea - 2) && !W.poolAt(x, W.sea) && ok(x, W.sea + 4)) out.push(x);
    return out.length ? { x: pick(out), y: W.sea } : null;
  }
  function sandSpot() {
    const W = AQ.World, ok = reach(), out = [];
    for (let x = 40; x < W.w - 40; x += 8) {
      if (!W.water(x, W.sea + 6)) continue;
      const y = W.groundBelow(x, W.sea + 6, cfg().shellDepth);
      if (y != null && W.water(x, y - 3) && W.water(x, y - 10) && ok(x, y - 4)) out.push({ x, y });
    }
    return out.length ? pick(out) : null;
  }
  const tanksWithLife = () => AQ.Tanks.list().filter((d) => { const t = AQ.State.tanks && AQ.State.tanks[d.id]; return t && (t.creatures || []).length; });

  // ---------------------------------------------------------------- a new day
  function make(game) {
    const s = st(), day = DY.today(), was = s.kind;
    const can = D().kinds.filter((k) => (k === 'visitor' ? tanksWithLife().length > 0 : !!AQ.World && !!AQ.World.w));
    const fresh = can.length > 1 ? can.filter((k) => k !== was) : can;
    Object.assign(s, { day, got: 0 });
    delete s.x; delete s.y; delete s.item; delete s.tank;
    s.kind = fresh.length ? pick(fresh) : null;
    if (s.kind === 'bottle') { const p = surfaceSpot(); if (p) { s.x = p.x; s.y = p.y; } else s.kind = null; }
    else if (s.kind === 'shell') {
      const p = sandSpot(), missing = D().shells.filter((h) => !s.shells[h.id]);
      if (p) { s.x = p.x; s.y = p.y; s.item = pick(missing.length ? missing : D().shells).id; } else s.kind = null;
    } else if (s.kind === 'visitor') {
      const T = tanksWithLife(), d = pick(T), others = D().visitors.filter((v) => v !== s.lastVisitor);
      s.tank = d.id; s.item = pick(others); s.lastVisitor = s.item; s.seed = Math.floor(Math.random() * 1000);
    }
    if (AQ.Save) AQ.Save.dirty();
    if (s.kind) DY.announceT = cfg().announceDelay;                // (a moment after arriving: the toast)
  }
  DY.announce = function () {
    const s = st();
    if (!s.kind || s.got || !AQ.HUD) return;
    const tank = s.tank && AQ.Tanks.get(s.tank);
    AQ.HUD.toast(AQ.t(`daily.new.${s.kind}`, { tank: tank ? tank.name : '', name: s.item ? (s.kind === 'visitor' ? AQ.t(`decor.${s.item}`) : DY.shellName(s.item)) : '' }), '#ffe8b0', 6);
  };
  // the surprise is found: what it gives
  function found(game) {
    const s = st();
    if (s.got) return;
    s.got = 1; s.n++;
    if (AQ.Badges) AQ.Badges.add('dailySurprises');
    if (s.kind === 'bottle') {
      s.notes++;
      const k = ((s.notes - 1) % D().notes) + 1;
      if (AQ.HUD) AQ.HUD.toast(AQ.t('daily.note', { text: AQ.t(`daily.note.${k}`) }), '#e8f6ff', 9);
      if (AQ.Panes) AQ.Panes.add(cfg().bottlePanes);
      AQ.Audio.play('bottle');
    } else if (s.kind === 'shell') {
      const first = !s.shells[s.item];
      s.shells[s.item] = (s.shells[s.item] || 0) + 1;
      if (AQ.HUD) AQ.HUD.toast(AQ.t(first ? 'daily.shellNew' : 'daily.shellAgain', { name: DY.shellName(s.item), n: DY.shellCount(), total: D().shells.length }), '#ffe8b0', 6);
      if (AQ.Panes) AQ.Panes.add(cfg().shellPanes);
      AQ.Audio.play('chest');
      if (AQ.Badges) AQ.Badges.addTo('shells', s.item);
    }
    if (game && game.player && AQ.FX && game.scene === 'world') AQ.FX.sparkle(game.player.x, game.player.y, '#ffe8b0', 8);
    if (AQ.Save) AQ.Save.dirty();
  }
  DY.shellCount = () => Object.keys(st().shells).filter((id) => DY.shellDef(id)).length;

  // ---------------------------------------------------------------- every frame
  DY.update = function (dt, game) {
    if (!cfg().enabled || !game.player || game.state === 'title' || game.state === 'loading') return;
    const s = st();
    DY.checkT -= dt;
    if (DY.checkT <= 0) { DY.checkT = 5; if (s.day !== DY.today()) make(game); }
    if (DY.announceT != null && game.state === 'play' && !(AQ.Idle && AQ.Idle.on)) { DY.announceT -= dt; if (DY.announceT <= 0) { DY.announceT = null; DY.announce(); } }
    if (s.got || !s.kind) return;
    // a visitor is found by visiting its tank
    if (s.kind === 'visitor') { if (game.state === 'aquarium' && AQ.Aquarium.biome === s.tank && !(AQ.Idle && AQ.Idle.on)) found(game); return; }
    // a bottle or a shell: swim to it
    if (game.scene !== 'world' || game.state !== 'play' || s.x == null || (AQ.Idle && AQ.Idle.on)) return;
    const P = game.player;
    if (Math.hypot(P.x - s.x, P.y - (s.kind === 'bottle' ? s.y : s.y - 3)) < cfg().pickupRange) found(game);
  };

  // ---------------------------------------------------------------- drawing
  const out = () => { const s = st(); return s.kind && !s.got && s.x != null && (s.kind === 'bottle' || s.kind === 'shell') ? s : null; };
  DY.drawSea = function (ctx) {                                     // world px (translated)
    const s = out();
    if (!s) return;
    const t = AQ.Render.t, glint = U.calm() || Math.sin(t * 2.2) > 0.55;
    if (s.kind === 'bottle') {
      ctx.save(); ctx.translate(s.x, s.y - 2 + Math.round(Math.sin(t * 1.5))); ctx.rotate(Math.sin(t * 1.2) * 0.15);
      AQ.Assets.draw(ctx, 'misc.bottle', 'idle', 0, 0, { t });
      ctx.restore();
      if (glint) { ctx.fillStyle = '#fff6d0'; ctx.fillRect(s.x + 3, s.y - 9, 1, 1); }
    } else {
      const d = DY.shellDef(s.item) || D().shells[0], x = Math.round(s.x), y = Math.round(s.y);
      ctx.fillStyle = d.accent; ctx.fillRect(x - 3, y - 1, 7, 1);           // a little fan shell on the sand
      ctx.fillStyle = d.color; ctx.fillRect(x - 3, y - 3, 7, 2); ctx.fillRect(x - 2, y - 4, 5, 1); ctx.fillRect(x - 1, y - 5, 3, 1);
      ctx.fillStyle = d.accent; ctx.fillRect(x - 1, y - 4, 1, 3); ctx.fillRect(x + 1, y - 4, 1, 3);
      if (glint) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 2, y - 6, 1, 1); }
    }
  };
  DY.drawMap = function (g, ox, oy, S) { const s = out(); if (s) { g.fillStyle = '#ffe8b0'; g.fillRect(Math.round(ox + s.x / S) - 1, Math.round(oy + s.y / S) - 1, 2, 2); } };
  // today's visitor, if it's in this tank: { id, seed } (the tank screen places and draws it)
  DY.visitorIn = function (tankId) { const s = st(); return cfg().enabled && s.kind === 'visitor' && s.tank === tankId && s.day === DY.today() && s.item ? { id: s.item, seed: s.seed || 0 } : null; };
  // the shells you've found, on the café counter (building px)
  DY.drawShells = function (ctx, x, y) {
    const have = D().shells.filter((h) => st().shells[h.id]);
    have.forEach((d, k) => {
      const sx = x + k * 5;
      ctx.fillStyle = d.color; ctx.fillRect(sx, y - 2, 4, 2); ctx.fillRect(sx + 1, y - 3, 2, 1);
      ctx.fillStyle = d.accent; ctx.fillRect(sx, y, 4, 1);
    });
  };
  return DY;
})();
