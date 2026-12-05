// Loot crates. Earned only by playing, never bought, and only ever holding cosmetic things and glass panes:
//   - now and then a sea crate washes up, floating at the surface somewhere you can reach (the map shows
//     it); swim into it to take it
//   - every badge you earn (or badge tier) comes with a crate (the badges' reserved "reward")
//   - an older save gets a small welcome gift (one crate per badge it already has, at most 5)
// Open them at the station's GIFT SHOP counter (the café, 3rd floor): the crate shakes, pops open in its
// rarity's colour (REDUCE FLASHING: a soft glow instead of rays) and shows what was inside. Rarities and
// their chances are shown on the crate screen (data/crates.js): common = a few glass panes; uncommon, rare
// and legendary = a crate-only decoration you don't have yet (one you already have becomes glass panes).
// At least a rare is guaranteed within AQ.data.crates.pity crates.
// Saved: AQ.State.crates = { have, opened, pity, welcomed, sea } (numbers only). Tuning: AQ.TUNING.crates.
// Text: crate.* in data/lang/en.js.
// LANG_PREFIX: 'crate.tier.'
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Crates = (function () {
  const U = AQ.U, F = () => AQ.Font;
  const CR = { screen: null, sea: null, spots: null, ui: [] };
  const cfg = () => AQ.TUNING.crates;
  const D = () => AQ.data.crates;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const st = () => {
    const s = AQ.State.crates = AQ.State.crates && typeof AQ.State.crates === 'object' ? AQ.State.crates : {};
    ['have', 'opened', 'pity'].forEach((k) => { if (typeof s[k] !== 'number') s[k] = 0; });
    return s;
  };
  CR.have = () => st().have;

  // ---------------------------------------------------------------- getting crates
  CR.give = function (n, why) {
    if (!cfg().enabled || n <= 0) return;
    st().have += n;
    if (AQ.HUD && why) AQ.HUD.toast(AQ.t(why === 'badge' ? 'crate.fromBadge' : why === 'welcome' ? 'crate.welcome' : 'crate.found', { n }), '#ffd8a0', 5);
    if (AQ.Save) AQ.Save.dirty();
  };
  // after a game loads: an older save's welcome gift (once); a new game simply starts with none
  CR.loaded = function (isNew) {
    const s = st();
    if (s.welcomed) return;
    s.welcomed = 1;
    const earned = AQ.Badges ? AQ.Badges.count().earned : 0;
    if (!isNew && earned > 0) setTimeout(() => CR.give(Math.min(cfg().welcomeMax, earned), 'welcome'), 4000);
  };

  // ---------------------------------------------------------------- what's inside
  const tier = (id) => D().tiers.find((t) => t.id === id);
  const owned = (id) => !!(AQ.State.unlocks && AQ.State.unlocks[id]);
  function roll() {
    const s = st(), T = D().tiers, rareAt = T.findIndex((t) => t.id === 'rare');
    let list = T;
    if (s.pity >= D().pity - 1) list = T.slice(rareAt);             // (a long run without a rare: this one is at least rare)
    let r = Math.random() * list.reduce((a, t) => a + t.weight, 0), pick = list[list.length - 1];
    for (const t of list) { r -= t.weight; if (r <= 0) { pick = t; break; } }
    s.pity = T.indexOf(pick) >= rareAt ? 0 : s.pity + 1;
    if (!pick.decor) { const n = Math.round(rnd(pick.panes[0], pick.panes[1])); return { tier: pick, panes: n }; }
    const pool = (D().decor[pick.id] || []).filter((id) => !owned(id));
    if (!pool.length) return { tier: pick, dupe: D().decor[pick.id][Math.floor(Math.random() * D().decor[pick.id].length)], panes: pick.dupePanes };
    return { tier: pick, decor: pool[Math.floor(Math.random() * pool.length)] };
  }
  function grant(res) {
    if (res.decor) { AQ.State.unlocks = AQ.State.unlocks || {}; AQ.State.unlocks[res.decor] = true; }
    if (res.panes && AQ.Panes) AQ.Panes.add(res.panes);
    st().opened++;
    if (AQ.Badges) { AQ.Badges.add('cratesOpened'); AQ.Badges.event('crate', { tier: res.tier.id }); }
    if (AQ.Save) AQ.Save.dirty();
  }

  // ---------------------------------------------------------------- the crate screen (at the gift shop)
  CR.open = function () { CR.screen = { phase: 'ready', t: 0, res: null }; AQ.Audio.play('menu_select'); };
  function begin() {
    if (!CR.have()) return;
    st().have--;
    const res = roll();
    CR.screen = { phase: 'shake', t: 0, res };
    AQ.Audio.play('menu_move');
  }
  CR.update = function (dt) {
    const S = CR.screen, I = AQ.Input, m = I.mouse;
    if (!S) return;
    S.t += dt;
    if (S.phase === 'shake' && S.t > cfg().shakeSeconds) {
      S.phase = 'pop'; S.t = 0; grant(S.res);
      AQ.Audio.play('chest');
      if (S.res.tier.decor && AQ.Music && AQ.Music.stinger) AQ.Music.stinger('reward');
    } else if (S.phase === 'pop' && S.t > 0.5) { S.phase = 'reveal'; S.t = 0; }
    CR.ui = [];
    const busy = S.phase === 'shake' || S.phase === 'pop';
    if (!busy) {
      CR.ui.push({ id: 'cr_open', x: 108, y: 150, w: 62, h: 12, label: AQ.t(S.phase === 'ready' ? 'crate.open' : 'crate.openNext'), off: !CR.have() });
      CR.ui.push({ id: 'cr_close', x: 176, y: 150, w: 40, h: 12, label: AQ.t('ui.close') });
    }
    const hov = CR.ui.find((r) => m.x >= r.x && m.y >= r.y && m.x < r.x + r.w && m.y < r.y + r.h);
    CR.hover = hov;
    if (busy) return;
    if ((m.pressed[0] && hov && hov.id === 'cr_open') || I.wasPressed('Enter', 'Space')) { if (CR.have()) begin(); else if (S.phase === 'reveal') CR.close(); }
    else if ((m.pressed[0] && hov && hov.id === 'cr_close') || I.wasPressed('Escape')) CR.close();
  };
  CR.close = function () { CR.screen = null; AQ.Audio.play('menu_select'); if (AQ.Save && AQ.Game) AQ.Save.save(AQ.Game); };

  // a wooden crate: planks, metal bands, a little shadow; lid = how far the lid has come off (0-1)
  function drawCrate(g, cx, cy, s, lid) {
    const w = 30 * s, h = 22 * s, x = Math.round(cx - w / 2), y = Math.round(cy - h / 2);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + 2, y + h, w - 4, 2);
    g.fillStyle = '#8a5a34'; g.fillRect(x, y, w, h);
    g.fillStyle = '#a8724a'; for (let k = 0; k < 4; k++) g.fillRect(x + 1, y + 1 + k * (h / 4), w - 2, Math.max(1, h / 4 - 2));
    g.fillStyle = '#6a7078'; g.fillRect(x + 3, y, 2, h); g.fillRect(x + w - 5, y, 2, h);
    g.fillStyle = '#ffd25a'; g.fillRect(Math.round(cx - 2), y + Math.round(h / 2) - 2, 4, 4);       // the latch
    const ly = y - 3 - Math.round(Math.sin(lid * Math.PI) * 14 - lid * (h - 1)), lx = x + Math.round(lid * (w + 6));   // (it hops off and lands beside the crate)
    g.fillStyle = '#9a6a40'; g.fillRect(lx - 1, ly, w + 2, 4); g.fillStyle = '#6a7078'; g.fillRect(lx + 3, ly, 2, 4); g.fillRect(lx + w - 5, ly, 2, 4);
  }
  CR.draw = function (g) {
    const S = CR.screen;
    if (!S) return;
    const calm = U.calm(), T = D().tiers, res = S.res, col = res ? res.tier.color : '#ffffff';
    g.fillStyle = 'rgba(4,10,20,0.92)'; g.fillRect(0, 0, 320, 180);
    F().draw(g, AQ.t('crate.title'), 160, 8, '#ffd8a0', { align: 'center' });
    F().draw(g, AQ.t('crate.have', { n: CR.have() }), 160, 18, '#cfe8f5', { align: 'center', max: 300 });
    const cx = 160, cy = 84;
    if (S.phase === 'ready') drawCrate(g, cx, cy, 1.2, 0);
    if (S.phase === 'shake') { const k = Math.min(1, S.t / cfg().shakeSeconds), a = calm ? 0 : Math.sin(S.t * 40) * 2 * k; drawCrate(g, cx + a, cy - Math.abs(a) * 0.5, 1.2, 0); }
    if (S.phase === 'pop' || S.phase === 'reveal') {
      const k = S.phase === 'pop' ? S.t / 0.5 : 1, c = U.hex(col);
      // the light: rays (REDUCE FLASHING: just a soft glow that fades in)
      g.save(); g.globalCompositeOperation = 'lighter';
      const gl = g.createRadialGradient(cx, cy - 10, 2, cx, cy - 10, 70);
      gl.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${(calm ? 0.25 : 0.45) * Math.min(1, k * 2)})`); gl.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      g.fillStyle = gl; g.fillRect(cx - 80, cy - 90, 160, 160);
      if (!calm) {
        g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},0.12)`;
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + S.t * 0.4; g.beginPath(); g.moveTo(cx, cy - 10); g.lineTo(cx + Math.cos(a) * 90, cy - 10 + Math.sin(a) * 90); g.lineTo(cx + Math.cos(a + 0.18) * 90, cy - 10 + Math.sin(a + 0.18) * 90); g.fill(); }
      }
      g.restore();
      drawCrate(g, cx, cy + 14, 1.2, Math.min(1, k * 1.6));
      // what was inside, rising out of the crate
      const iy = Math.round(cy + 6 - 34 * Math.min(1, k * 1.4));
      if (res.decor || res.dupe) {
        const key = 'decor.' + (res.decor || res.dupe), e = AQ.Assets.entry(key);
        if (e) { const sc = Math.min(2, 34 / Math.max(e.fw, e.fh)); g.save(); g.translate(cx, iy + (e.anchor[1] === e.fh - 1 ? e.fh * sc / 2 : 0)); g.scale(sc, sc); AQ.Assets.draw(g, key, 'idle', 0, 0, { frame: 0 }); g.restore(); }
      } else { g.save(); g.translate(cx, iy); g.scale(2, 2); AQ.Assets.draw(g, 'ui.pane', 'idle', 0, 0, { t: AQ.Render.t }); g.restore(); }
    }
    if (S.phase === 'reveal') {
      F().draw(g, AQ.t(`crate.tier.${res.tier.id}`).toUpperCase(), 160, 112, col, { align: 'center' });
      const line = res.decor ? AQ.t('crate.gotDecor', { name: (AQ.data.decorations.find((d) => d.id === res.decor) || {}).name || res.decor })
        : res.dupe ? AQ.t('crate.gotDupe', { name: (AQ.data.decorations.find((d) => d.id === res.dupe) || {}).name || res.dupe, n: res.panes })
        : AQ.t('crate.gotPanes', { n: res.panes });
      F().draw(g, line, 160, 122, '#ffffff', { align: 'center', max: 300 });
      if (res.decor) F().draw(g, AQ.t('crate.whereDecor'), 160, 132, '#9fc4d8', { align: 'center', max: 300 });
    } else if (S.phase === 'ready') F().draw(g, AQ.t(CR.have() ? 'crate.ready' : 'crate.none'), 160, 116, '#cfe8f5', { align: 'center', max: 300 });
    CR.ui.forEach((r) => AQ.Aquarium.button(g, r, CR.hover === r));
    // the odds, always shown
    const total = T.reduce((a, t) => a + t.weight, 0);
    const odds = T.map((t) => AQ.t('crate.odds', { tier: AQ.t(`crate.tier.${t.id}`).toUpperCase(), p: Math.round(t.weight / total * 1000) / 10 })).join('   ');
    F().draw(g, odds, 160, 167, '#8aa4b8', { align: 'center', max: 310 });
    F().draw(g, AQ.t('crate.pity', { n: D().pity }), 160, 174, '#6a8aa0', { align: 'center', max: 310 });
  };

  // ---------------------------------------------------------------- sea crates
  function spots() {
    if (CR.spots) return CR.spots;
    const W = AQ.World, reach = AQ.Bottles && AQ.Bottles.reachable ? AQ.Bottles.reachable() : () => true, out = [];
    for (let x = 40; x < W.w - 40; x += 10) if (W.water(x, W.sea + 2) && W.water(x, W.sea + 10) && W.air(x, W.sea - 2) && !W.poolAt(x, W.sea) && reach(x, W.sea + 4)) out.push(x);
    return (CR.spots = out);
  }
  CR.update2 = function (dt, game) {                               // (every frame: the sea crate)
    if (!cfg().enabled || game.scene !== 'world' || game.state !== 'play') return;
    const s = st();
    if (CR.sea == null && typeof s.sea === 'number') CR.sea = { x: s.sea, t: 0 };   // one still floating from last time
    if (!CR.sea) {
      CR.wait = (CR.wait == null ? rnd(cfg().seaEveryMinutes[0], cfg().seaEveryMinutes[1]) * 60 : CR.wait) - dt;
      if (CR.wait <= 0) { const L = spots(); if (L.length) { CR.sea = { x: L[Math.floor(Math.random() * L.length)], t: 0 }; s.sea = CR.sea.x; if (AQ.HUD) AQ.HUD.toast(AQ.t('crate.washedUp'), '#ffd8a0', 4); } CR.wait = null; }
      return;
    }
    CR.sea.t += dt;
    const P = game.player;
    if (Math.hypot(P.x - CR.sea.x, P.y - AQ.World.sea) < 14) {
      CR.sea = null; delete s.sea;
      AQ.Audio.play('bottle'); AQ.FX.sparkle(P.x, P.y, '#ffd8a0', 8);
      CR.give(1, 'sea');
    }
  };
  CR.drawSea = function (ctx) {                                     // world px (translated)
    if (!CR.sea) return;
    const x = Math.round(CR.sea.x), y = AQ.World.sea - 3 + Math.round(Math.sin(AQ.Render.t * 1.6) * 1);
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(x - 5, y - 4, 10, 7); ctx.fillStyle = '#a8724a'; ctx.fillRect(x - 4, y - 3, 8, 2); ctx.fillRect(x - 4, y + 1, 8, 1);
    ctx.fillStyle = '#6a7078'; ctx.fillRect(x - 3, y - 4, 1, 7); ctx.fillRect(x + 2, y - 4, 1, 7);
    if (U.calm() || Math.sin(AQ.Render.t * 2) > 0.6) { ctx.fillStyle = '#fff6d0'; ctx.fillRect(x + 4, y - 6, 1, 1); }   // a glint
  };
  CR.drawMap = function (g, ox, oy, S) { if (CR.sea) { g.fillStyle = '#d8945a'; g.fillRect(Math.round(ox + CR.sea.x / S) - 1, Math.round(oy + AQ.World.sea / S) - 2, 3, 3); } };
  // the HUD: how many crates you have to open (top right, under the glass panes)
  CR.drawHud = function (ctx, vw) {
    const n = CR.have();
    if (!n) return;
    ctx.fillStyle = 'rgba(4,12,24,0.75)'; ctx.fillRect(vw - 21, 32, 7, 6);
    ctx.fillStyle = '#a8724a'; ctx.fillRect(vw - 22, 31, 7, 6); ctx.fillStyle = '#6a7078'; ctx.fillRect(vw - 20, 31, 1, 6); ctx.fillRect(vw - 17, 31, 1, 6);
    F().draw(ctx, String(n), vw - 3, 31, '#ffd8a0', { align: 'right', shadow: 'rgba(4,12,24,0.75)' });
  };
  return CR;
})();
