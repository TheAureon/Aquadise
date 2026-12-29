// The aquarium building, floating in space. A cosy side-view interior with normal gravity:
// walk, jump, climb ladders between floors, and walk up to a tank display to tend it (interact).
// Ground floor: the beam pad (back down to the hill) and the tank directory (overview of all tanks).
// Layout: data/scenes.js (AQ.data.station). Art: space backdrop, planets, wall/floor/hull/ladder
// tiles, tank frame, console and beam pad sprites (all swappable, see docs/SPRITE_SPEC.md).
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Station = (function () {
  const U = AQ.U, R = U.R, F = () => AQ.Font;
  const St = { mode: 'walk', t: 0, dust: [] };
  let W = null, L = null, canvas = null, tanks = [];
  AQ.Lang.onChange(() => { canvas = null; });           // the signs are painted into the background: repaint in the new language

  St.build = function () {
    L = AQ.data.station;
    const h = L.hull, T = h.thick;
    W = AQ.MiniWorld(L.width, L.height);
    W.fillRect(h.x, h.y, h.w, T);                                        // roof
    W.fillRect(h.x, h.y, T, h.h); W.fillRect(h.x + h.w - T, h.y, T, h.h); // side walls
    W.fillRect(h.x, L.floors[0], h.w, h.y + h.h - L.floors[0]);           // ground floor + underside
    const wg = L.wing;
    if (wg) {                                                            // the trophy wing off the ground floor
      W.fillRect(h.x + h.w - T, wg.top + T, T, L.floors[0] - wg.top - T, AQ.World.AIR);   // a doorway through the hull
      W.fillRect(wg.x, wg.top, wg.w, T);                                 // its roof...
      W.fillRect(wg.x + wg.w - T, wg.top, T, h.y + h.h - wg.top);        // ...end wall...
      W.fillRect(wg.x, L.floors[0], wg.w, h.y + h.h - L.floors[0]);      // ...and floor
    }
    for (let i = 1; i < L.floors.length; i++) W.fillRect(h.x, L.floors[i], h.w, L.floorThick);
    L.ladders.forEach((ld) => {
      const top = L.floors[ld.floor + 1], bottom = L.floors[ld.floor];
      W.fillRect(ld.x - 7, top, 14, L.floorThick, AQ.World.AIR);         // hole through the floor above...
      W.addOneWay(ld.x - 7, top, 14);                                    // ...that you can still stand on
      W.addLadder(ld.x, top, bottom);
    });
    canvas = null;
  };
  St.world = () => W;
  St.zoneName = () => AQ.t('station.name');
  // the building's outline: the hull, plus the trophy wing
  St.bounds = () => { const h = L.hull, wg = L.wing; return { x: h.x, y: h.y, w: (wg ? Math.max(h.x + h.w, wg.x + wg.w) : h.x + h.w) - h.x, h: h.h }; };
  St.valid = (x, y) => { const b = St.bounds(); return W.standable(x, y) && W.boxHits(x, y + 3, 5, 4) && x > b.x + 10 && x < b.x + b.w - 10 && y > L.hull.y && y < L.floors[0]; };

  // tank slots straight from data/scenes.js (b = the tank def, or null for an empty slot)
  function layoutTanks() {
    tanks = L.tanks.map((t) => ({ x: t.x, floor: t.floor, y: L.floors[t.floor], b: t.tank ? AQ.Tanks.get(t.tank) : null }));
  }

  St.enter = function (game, spawn) {
    const P = game.player, fy = L.floors[0];
    layoutTanks();
    St.t = 0; St.leaving = false;
    P.x = L.pad.x; P.y = fy - AQ.TUNING.swim.hitbox.h / 2 - 0.01; P.facing = -1; P.anim = 'stand';
    St.mode = spawn === 'fromHill' ? 'beamin' : 'walk';
  };

  // what's in front of the player right now: a tank, the console or the pad
  function nearby(P) {
    const feet = P.y + AQ.TUNING.swim.hitbox.h / 2;
    const fl = L.floors.findIndex((y) => Math.abs(feet - y) < 3);
    if (fl < 0 || P.mode !== 'walk') return null;
    if (fl === 0 && Math.abs(P.x - L.pad.x) < 13) return { kind: 'pad', text: AQ.t('station.beamDown') };
    if (fl === 0 && Math.abs(P.x - L.console.x) < 11) return { kind: 'console', text: AQ.t('station.directory') };
    if (fl === 0 && L.jukebox && Math.abs(P.x - L.jukebox.x) < 9) return { kind: 'jukebox', text: AQ.t('station.jukebox') };
    if (fl === 0 && L.trophyWall && P.x > L.trophyWall.x0 + 4 && P.x < L.trophyWall.x1 - 4) return { kind: 'trophy', text: AQ.t('station.trophies') };
    if (AQ.Cafe && AQ.Cafe.near(fl, P.x)) { const n = AQ.Crates ? AQ.Crates.have() : 0; return { kind: 'cafe', text: n ? AQ.t('station.openCrates', { n }) : AQ.t('station.cafe') }; }
    const t = tanks.find((k) => k.b && k.floor === fl && Math.abs(P.x - k.x) < 26);
    if (t) return { kind: 'tank', tank: t, text: AQ.t('station.tend', { tank: (t.b.short || t.b.name).toUpperCase() }) };
    return null;
  }

  St.update = function (dt, game, input) {
    const P = game.player;
    St.t += dt;
    if (!tanks.length) layoutTanks();
    if (St.mode === 'walk') {
      if (input.wasPressed(AQ.TUNING.station.zoomKey)) St.toggleZoom();
      trophyHover();
      P.update(dt, W, input);
      const n = nearby(P);
      if (n && input.wasPressed(...AQ.TUNING.interactKeys)) {
        if (n.kind === 'pad') { St.mode = 'beamout'; St.t = 0; P.vx = 0; P.x = L.pad.x; }
        else if (n.kind === 'tank') { AQ.Aquarium.open(game, 'station', n.tank.b.id); return; }
        else if (n.kind === 'console') { AQ.Aquarium.open(game, 'station', AQ.Aquarium.biome || 'tide_pools'); AQ.Aquarium.openOverview(); return; }
        else if (n.kind === 'trophy') { AQ.LogUI.openBadges(game, 'play'); return; }      // the log's BADGES tab
        else if (n.kind === 'jukebox' && AQ.Jukebox) { AQ.Jukebox.open(game); return; }   // the MUSIC page
        else if (n.kind === 'cafe' && AQ.Crates && AQ.Crates.have()) AQ.Crates.open();   // crates to open at the gift shop
        else if (n.kind === 'cafe' && AQ.Cafe) AQ.Cafe.order();                         // a drink at the café
      }
    } else if (St.mode === 'beamin' || St.mode === 'beamout') {
      P.t += dt; P.anim = 'stand';
      if (R.chance(dt * 18)) AQ.FX.sparkle(P.x + R.range(-6, 6), P.y + R.range(-14, 6), '#bff6ff', 2);
      if (St.mode === 'beamin' && St.t > 0.9) St.mode = 'walk';
      if (St.mode === 'beamout' && St.t > 0.5 && !St.leaving) { St.leaving = true; AQ.Scenes.go(game, 'hill', 'fromStation'); }
    }
    AQ.Camera.update(dt, P, W);
    if (zoomAmt >= 0) zoomAmt = U.approach(zoomAmt, St.zoomedOut() ? 1 : 0, dt / AQ.TUNING.station.zoomSeconds);
    AQ.FX.update(dt, W);
    if (St.dust.length < 30 && R.chance(dt * 8)) St.dust.push({ x: R.range(0, L.width), y: R.range(0, L.height), vx: R.range(-3, 3), vy: R.range(-2, 2), life: R.range(6, 12), t: 0 });
    for (let i = St.dust.length - 1; i >= 0; i--) { const d = St.dust[i]; d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.t > d.life) St.dust.splice(i, 1); }
  };

  // ---------------------------------------------------------------- building bitmap (painted once)
  // Only drawImage / patterns are used to paint (no pixel reads), so this works from file:// too.
  function paint() {
    const h = L.hull, T = h.thick;
    canvas = document.createElement('canvas'); canvas.width = L.width; canvas.height = L.height;
    const g = canvas.getContext('2d');
    const pat = (key, fallback) => { const sp = AQ.Assets.sprites[key]; return sp ? g.createPattern(sp.img, 'repeat') : fallback; };
    const inner = { x0: h.x + T, x1: h.x + h.w - T, y0: h.y + T };
    const corner = 14;   // rounded hull corners
    g.save();
    g.beginPath();
    g.moveTo(h.x + corner, h.y); g.lineTo(h.x + h.w - corner, h.y); g.arc(h.x + h.w - corner, h.y + corner, corner, -Math.PI / 2, 0);
    g.lineTo(h.x + h.w, h.y + h.h - corner); g.arc(h.x + h.w - corner, h.y + h.h - corner, corner, 0, Math.PI / 2);
    g.lineTo(h.x + corner, h.y + h.h); g.arc(h.x + corner, h.y + h.h - corner, corner, Math.PI / 2, Math.PI);
    g.lineTo(h.x, h.y + corner); g.arc(h.x + corner, h.y + corner, corner, Math.PI, Math.PI * 1.5);
    g.closePath(); g.clip();
    g.fillStyle = pat('tile.station_hull', '#8a96a6'); g.fillRect(h.x, h.y, h.w, h.h);
    g.fillStyle = pat('tile.station_wall', '#2c3e52'); g.fillRect(inner.x0, inner.y0, inner.x1 - inner.x0, L.floors[0] - inner.y0);
    g.restore();
    const wg = L.wing;
    if (wg) {                                                             // the trophy wing: its shell (rounded outer corners) and inside
      const x1 = wg.x + wg.w, y1 = h.y + h.h, c = 10;
      g.save(); g.beginPath();
      g.moveTo(wg.x - 1, wg.top); g.lineTo(x1 - c, wg.top); g.arc(x1 - c, wg.top + c, c, -Math.PI / 2, 0);
      g.lineTo(x1, y1 - c); g.arc(x1 - c, y1 - c, c, 0, Math.PI / 2); g.lineTo(wg.x - 1, y1); g.closePath(); g.clip();
      g.fillStyle = pat('tile.station_hull', '#8a96a6'); g.fillRect(wg.x - 1, wg.top, wg.w + 1, y1 - wg.top);
      g.restore();
      g.fillStyle = pat('tile.station_wall', '#2c3e52'); g.fillRect(h.x + h.w - T, wg.top + T, x1 - T - (h.x + h.w - T), L.floors[0] - wg.top - T);
      g.fillStyle = 'rgba(255,210,120,0.06)'; g.fillRect(wg.x, wg.top + T, wg.w - T, L.floors[0] - wg.top - T);   // a warm, gallery-like glow
      g.save(); g.beginPath(); g.rect(h.x + h.w - 14, L.floors[0], 15, y1 - L.floors[0]); g.clip();               // (fill the hull's rounded corner where they join)
      g.fillStyle = pat('tile.station_hull', '#8a96a6'); g.fillRect(h.x + h.w - 14, L.floors[0], 15, y1 - L.floors[0]); g.restore();
      // the wall's wooden backing board and its shelves (the plaques are drawn live: src/station.js drawTrophyWall)
      const tw = L.trophyWall, rows = AQ.data.badgeGroups.filter((x) => x !== 'final').length;
      g.fillStyle = '#3a2a1e'; g.fillRect(tw.x0 - 3, tw.top - 3, tw.x1 - tw.x0 + 6, rows * tw.row + 4);
      g.fillStyle = '#4a3626'; g.fillRect(tw.x0 - 2, tw.top - 2, tw.x1 - tw.x0 + 4, rows * tw.row + 2);
      for (let r = 0; r < rows; r++) { g.fillStyle = '#7a5a3a'; g.fillRect(tw.x0 - 2, tw.top + r * tw.row + 6, tw.x1 - tw.x0 + 4, 1); g.fillStyle = '#2e2016'; g.fillRect(tw.x0 - 2, tw.top + r * tw.row + 7, tw.x1 - tw.x0 + 4, 1); }
    }
    // portholes in the back wall: cut out so space shows through
    const holes = L.windows.map(([wx, fl]) => ({ x: wx, y: L.floors[fl] - 50, r: 11 }));
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    holes.forEach((w) => { for (let y = -w.r; y <= w.r; y++) { const half = Math.floor(Math.sqrt(Math.max(0, (w.r - 0.5) ** 2 - y * y))); if (half > 0) g.fillRect(w.x - half, w.y + y, half * 2, 1); } });
    g.restore();
    holes.forEach((w) => {                                                // brass window rims + glass glint
      for (let a = 0; a < Math.PI * 2; a += 0.04) {
        g.fillStyle = Math.sin(a) < -0.3 ? '#e8c27a' : '#a8844a';
        g.fillRect(Math.round(w.x + Math.cos(a) * (w.r + 0.5)), Math.round(w.y + Math.sin(a) * (w.r + 0.5)), 1, 1);
      }
      g.fillStyle = 'rgba(220,240,255,0.18)'; g.fillRect(w.x - 6, w.y - 6, 2, 2); g.fillRect(w.x - 4, w.y - 7, 2, 1);
    });
    // floors (tile), with the ladder holes left open
    const floorT = AQ.Assets.sprites['tile.station_floor'];
    L.floors.forEach((fy, fi) => {
      const xEnd = fi === 0 && L.wing ? L.wing.x + L.wing.w - T : inner.x1;   // (the ground floor runs on into the trophy wing)
      for (let x = inner.x0; x < xEnd; x += 32) {
        if (floorT) g.drawImage(floorT.img, 0, 0, Math.min(32, xEnd - x), 8, x, fy, Math.min(32, xEnd - x), 8);
        else { g.fillStyle = '#9aa8b4'; g.fillRect(x, fy, Math.min(32, xEnd - x), 8); }
      }
    });
    L.ladders.forEach((ld) => {
      const top = L.floors[ld.floor + 1];
      g.clearRect(ld.x - 7, top + 1, 14, L.floorThick - 1);
      g.fillStyle = '#d8e2ea'; g.fillRect(ld.x - 7, top, 14, 1);          // the walkable lip over the hole
      const lad = AQ.Assets.sprites['tile.ladder'];
      for (let y = top - 4; y < L.floors[ld.floor]; y += 8) {
        if (lad) g.drawImage(lad.img, 0, 0, 16, Math.min(8, L.floors[ld.floor] - y), ld.x - 8, y, 16, Math.min(8, L.floors[ld.floor] - y));
        else { g.fillStyle = '#c8a050'; g.fillRect(ld.x - 6, y, 12, 2); }
      }
    });
    // ceiling lamps (warm) in every room
    L.floors.forEach((fy, i) => {
      const ceil = i === L.floors.length - 1 ? inner.y0 : L.floors[i + 1] + L.floorThick;
      for (let x = inner.x0 + 40; x < inner.x1 - 20; x += 96) { g.fillStyle = '#3a4a5a'; g.fillRect(x - 5, ceil, 10, 2); g.fillStyle = '#ffe6a8'; g.fillRect(x - 4, ceil + 2, 8, 1); }
    });
    if (L.wing) { const lx = L.wing.x + L.wing.w / 2 - 4, ly = L.wing.top + T; g.fillStyle = '#3a4a5a'; g.fillRect(lx - 5, ly, 10, 2); g.fillStyle = '#ffe6a8'; g.fillRect(lx - 4, ly + 2, 8, 1); }
    // signs
    // (the boards only: their words are drawn each frame, signWords, so they can be crisp)
    signs().forEach(({ x, y, text, col }) => { const w = Math.min(F().width(text), 68) + 6; g.fillStyle = '#16283a'; g.fillRect(x - w / 2, y - 2, w, 9); g.fillStyle = col; g.fillRect(x - w / 2, y - 2, w, 1); });
    // potted plants
    L.plants.forEach(([px, fl]) => {
      const fy = L.floors[fl];
      g.fillStyle = '#b4643a'; g.fillRect(px - 4, fy - 6, 8, 6); g.fillStyle = '#d07a48'; g.fillRect(px - 5, fy - 7, 10, 2);
      g.fillStyle = '#5fa04a'; for (let k = 0; k < 7; k++) g.fillRect(px - 5 + k * 1.6, fy - 9 - (k % 3) * 3, 1, 3 + (k % 3) * 2);
      g.fillStyle = '#8fd06a'; g.fillRect(px - 1, fy - 15, 1, 2); g.fillRect(px + 3, fy - 12, 1, 2);
    });
    // outside: antenna, solar wings and soft thrusters (the building floats)
    const ax = h.x + Math.round(h.w / 2);
    g.fillStyle = '#7a8696'; g.fillRect(ax, h.y - 16, 2, 16); g.fillStyle = '#ff9fd0'; g.fillRect(ax - 1, h.y - 18, 4, 3);
    for (const [x0, dir] of [[h.x, -1], [h.x + h.w, 1]]) {
      g.fillStyle = '#6a7686'; g.fillRect(dir < 0 ? x0 - 18 : x0, h.y + 100, 18, 3);
      for (let k = 0; k < 2; k++) {
        const px = dir < 0 ? x0 - 18 - 30 : x0 + 18, py = h.y + 70 + k * 40;
        g.fillStyle = '#24407a'; g.fillRect(px, py, 30, 28);
        g.fillStyle = '#3a64a8'; for (let yy = py + 1; yy < py + 28; yy += 4) g.fillRect(px + 1, yy, 28, 1);
        for (let xx = px + 1; xx < px + 30; xx += 6) g.fillRect(xx, py + 1, 1, 26);
        g.fillStyle = '#8a96a6'; g.fillRect(px, py, 30, 1); g.fillRect(px, py + 27, 30, 1);
      }
      g.fillStyle = '#6a7686'; g.fillRect(dir < 0 ? x0 - 18 : x0, h.y + 84, 3, 40);
    }
  }

  // ---------------------------------------------------------------- drawing
  function drawSpace(ctx, left, top, vw = 320, vh = 180) {
    const sp = AQ.Assets.sprites['bg.space'], t = AQ.Render.t;
    if (sp) {
      const ox = -(((left * 0.15) % 320) + 320) % 320, oy = -(((top * 0.15) % 180) + 180) % 180;
      for (let x = ox; x < vw; x += 320) for (let y = oy; y < vh; y += 180) ctx.drawImage(sp.img, x, y);
    } else { ctx.fillStyle = '#0b0f26'; ctx.fillRect(0, 0, vw, vh); }
    const pr = AQ.Assets.sprites['bg.planet_ringed'], ps = AQ.Assets.sprites['bg.planet_small'];
    if (pr) ctx.drawImage(pr.img, Math.round(230 - left * 0.3 + 60), Math.round(30 - top * 0.3 + 40));
    if (ps) ctx.drawImage(ps.img, Math.round(40 - left * 0.25 + 30), Math.round(120 - top * 0.25 + 30));
    for (let i = 0; i < 14; i++) {                                         // a few twinkling stars on top
      const x = (i * 97 + 13) % 320, y = (i * 53 + 29) % 180, a = 0.5 + 0.5 * Math.sin(t * (1 + i % 3) + i);
      ctx.fillStyle = `rgba(255,255,255,${(a * 0.8).toFixed(2)})`; ctx.fillRect(x, y, 1, 1);
    }
    if (AQ.ShootingStars) AQ.ShootingStars.drawSpace(ctx, left, top);   // a streak outside the portholes
  }
  function drawTank(ctx, tk) {
    const frame = AQ.Assets.sprites['misc.tank_frame'], fw = 64, fh = 44, x0 = tk.x - fw / 2, y0 = tk.y - fh;
    const ix = x0 + 4, iy = y0 + 4, iw = fw - 8, ih = fh - 12, b = tk.b, t = AQ.Render.t;
    if (!b && AQ.Cafe && AQ.Cafe.covers(tk.floor, tk.x)) return;   // (the café is there now)
    if (!b) {
      // an empty, unlit slot waiting for a future tank
      ctx.fillStyle = '#0a1420'; ctx.fillRect(ix, iy, iw, ih);
      ctx.fillStyle = 'rgba(160,200,230,0.06)'; ctx.fillRect(ix + 2, iy + 1, 6, ih - 2);
      if (frame) { ctx.globalAlpha = 0.6; AQ.Assets.draw(ctx, 'misc.tank_frame', 'idle', tk.x, tk.y, {}); ctx.globalAlpha = 1; }
      return;
    }
    const tank = AQ.Collection.tank(b.id), st = AQ.Aquarium.styleOf(b.id);
    // a station request about this tank was done: a soft sparkle on its window, the next time it's on screen
    if (AQ.Quests && AQ.Quests.takeSparkle(b.id)) {
      const n = AQ.U.calm() ? 3 : 8;
      for (let i = 0; i < n; i++) AQ.FX.sparkle(ix + U.R.range(2, iw - 2), iy + U.R.range(2, ih - 2), i % 2 ? '#fff6dc' : '#bff6ff', AQ.U.calm() ? 1 : 2);
    }
    // a calm, warm glow around a tank's window (the Nursery), so it's easy to spot from the walkway
    if (st.windowGlow) {
      const c = AQ.U.hex(st.windowGlow), a = AQ.U.calm() ? 0.22 : 0.2 + 0.04 * Math.sin(t * 0.9);
      const rg = ctx.createRadialGradient(tk.x, iy + ih / 2, 4, tk.x, iy + ih / 2, fw * 0.75);
      rg.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`); rg.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      ctx.fillStyle = rg; ctx.fillRect(tk.x - fw, y0 - 14, fw * 2, fh + 24);
    }
    // the tank's own water + backdrop, cropped to the window
    // (a bigger tank is wider than its window: the view pans slowly from one end to the other and back,
    // AQ.TUNING.station.windowPanSeconds; a size-0 tank shows its middle, as always)
    const bd = AQ.Aquarium.backdropOf(b), sw = Math.round(bd.height * iw / ih), spare = bd.width - sw, base = AQ.Tanks.width(b.id, 0) - sw;
    const pan = spare > base ? 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / AQ.TUNING.station.windowPanSeconds) : 0.5;
    ctx.drawImage(bd, Math.round(spare * pan), 0, sw, bd.height, ix, iy, iw, ih);
    if (st.dark) { ctx.fillStyle = `rgba(${(st.darkCol || [2, 6, 16]).join(',')},${st.dark * 0.6})`; ctx.fillRect(ix, iy, iw, ih); }
    if (st.tint) { ctx.fillStyle = `rgba(${st.tint.join(',')},${st.tintA})`; ctx.fillRect(ix, iy, iw, ih); }   // (its LIGHT mood)
    // its creatures, drifting about
    tank.creatures.slice(0, 7 + 3 * AQ.Tanks.size(b.id)).forEach((e, k) => {   // (a bigger tank shows a few more)
      const def = AQ.Creatures.defs[e.id], juv = AQ.Breeding.isJuvenile(e);
      const key = !def ? 'creature.' + e.id : juv && AQ.Sex.babyKey(def, e.variant) ? AQ.Sex.babyKey(def, e.variant) : AQ.Sex.spriteKey(def, e.sex, e.variant), en = AQ.Assets.entry(key);
      if (!en || !def) return;
      const sc = Math.min(0.6, 11 / Math.max(en.fw, en.fh));
      const u = String(e.uid), seed = (u.charCodeAt(0) + u.charCodeAt(u.length - 1) * 7 + k * 13) % 100;
      const crawl = def.category === 'crustacean' || def.category === 'gastropod' || def.tank === 'crawl' || def.tank === 'still';
      const sx = Math.sin(t * (0.25 + seed / 400) + seed), fx = ix + iw / 2 + sx * (iw / 2 - 7);
      const fy = crawl ? iy + ih - 4 : iy + 8 + ((seed * 3) % (ih - 16)) + Math.sin(t * 0.8 + seed) * 2;
      const facing = Math.cos(t * (0.25 + seed / 400) + seed) >= 0 ? 1 : -1;
      ctx.save(); ctx.translate(Math.round(fx), Math.round(fy)); ctx.scale(sc, sc);
      AQ.Assets.draw(ctx, key, 'idle', 0, 0, { t: t + k, flip: facing < 0 });
      ctx.restore();
    });
    (tank.eggs || []).slice(0, 5).forEach((egg, k) => {                    // eggs resting on the sand
      const ex = Math.round(ix + 8 + k * 9), ey = iy + ih - 4;
      ctx.fillStyle = 'rgba(40,30,20,0.5)'; ctx.fillRect(ex - 1, ey - 2, 4, 3);
      ctx.fillStyle = '#fff0dc'; ctx.fillRect(ex, ey - 2, 2, 2); ctx.fillRect(ex, ey - 3, 1, 1);
    });
    if (!deferText) tankText(ctx, tk, 1);
    ctx.fillStyle = 'rgba(220,245,255,0.12)'; ctx.fillRect(ix + 2, iy + 1, 6, ih - 2);       // glass sheen
    if (frame) AQ.Assets.draw(ctx, 'misc.tank_frame', 'idle', tk.x, tk.y, {});
    // name above, star pips on the plate
    if (!deferText) tankText(ctx, tk, 2);
    if (!tk.v || t - tk.vT > 1) { tk.v = AQ.Vibe.evaluate(b.id); tk.vT = t; }   // refreshed once a second
    const v = tk.v;
    if (v.nursery) {                                // no stars: how full it is (and a warning mark when it's full: breeding pauses)
      if (!deferText) tankText(ctx, tk, 3);
      if (AQ.Nursery.full()) AQ.Nursery.drawWarning(ctx, ix + iw - 10, iy + 2, t);
      return;
    }
    for (let i = 0; i < 5; i++) { ctx.fillStyle = v.stars >= i + 1 ? '#ffd25a' : v.stars >= i + 0.5 ? '#c8a050' : '#3a4a5a'; ctx.fillRect(tk.x - 10 + i * 4, tk.y - 4, 3, 2); }
  }
  // a tank's words (part: 1 "empty", 2 its name, 3 the nursery's count; 0 all). With the shader layer on
  // they're drawn after the world (St.drawUI), so light, glow and grading never touch them.
  function tankText(ctx, tk, part) {
    const b = tk.b, tank = AQ.Collection.tank(b.id), y0 = tk.y - 44, iy = y0 + 4, ih = 32;
    if ((!part || part === 1) && !tank.creatures.length && !(tank.eggs || []).length) F().draw(ctx, AQ.t('station.empty'), tk.x, iy + ih / 2 - 2, 'rgba(230,250,255,0.55)', { align: 'center', shadow: false });
    if ((!part || part === 2) && !noLabels) F().draw(ctx, AQ.Tanks.labelFor(b, 90), tk.x, y0 - 7, '#e8fbff', { align: 'center', shadow: 'rgba(4,12,24,0.8)', max: 90 });
    if ((!part || part === 3) && AQ.Tanks.isNursery(b.id)) F().draw(ctx, `♥ ${AQ.Nursery.occupancy()}/${AQ.Nursery.capacity()}`, tk.x, tk.y - 6, AQ.Nursery.full() ? '#ffcf8a' : '#ffd8e8', { align: 'center', shadow: false });
  }

  // ---------------------------------------------------------------- optional zoomed-out view
  // V toggles between following the player and a view of the whole building (every tank at once).
  // You keep full control of the robot either way. Default + key: AQ.TUNING.station; the choice is saved.
  let zoomAmt = -1, full = null, noLabels = false, fullN = 0, deferText = false;
  const VIEW = { sx: 0, sy: 0, z: 1, zoomed: false };                    // how the building maps to the screen this frame
  St.zoomedOut = () => {
    const s = AQ.State.settings;
    return s && s.stationZoomOut != null ? s.stationZoomOut : AQ.TUNING.station.zoomedOutByDefault;
  };
  St.toggleZoom = () => {
    AQ.State.settings = AQ.State.settings || {};
    AQ.State.settings.stationZoomOut = !St.zoomedOut();
    AQ.Save && AQ.Save.dirty();
  };
  const ease = (x) => x * x * (3 - 2 * x);

  // porthole centres (building space), for streaks passing outside
  St.portholes = () => (L ? L.windows : []).map(([wx, fl]) => ({ x: wx, y: L.floors[fl] - 50 }));
  // the building's words (tank names, the café sign...) are drawn after the world, over it: crisp on the
  // interface layer's finer pixels, and untouched by the shader layer's light and grading
  St.textLater = () => (AQ.Gfx && AQ.Gfx.active()) || (AQ.Render.scale || 1) > 1;
  St.deferring = () => deferText;                                      // (this frame's words wait for St.drawUI)
  St.draw = function (ctx, game) {
    if (!canvas) paint();
    if (!tanks.length) layoutTanks();
    const cfg = AQ.TUNING.station, want = St.zoomedOut() ? 1 : 0;
    if (zoomAmt < 0) zoomAmt = want;                                     // first frame: no animation
    const P = game.player, cam = AQ.Camera;
    VIEW.zoomed = zoomAmt > 0;
    if (zoomAmt <= 0) {
      VIEW.sx = cam.left(); VIEW.sy = cam.top(); VIEW.z = 1;
      deferText = St.textLater();
      renderScene(ctx, game, cam.left(), cam.top(), 320, 180);
      deferText = false;
    } else {
      // render the whole building once, then show a (scaled) window of it
      if (!full) { full = document.createElement('canvas'); full.width = L.width; full.height = L.height; }
      const fg = full.getContext('2d'); fg.imageSmoothingEnabled = false;
      // LOW EFFECTS: the whole building is redrawn only every few frames (it moves slowly at this size)
      const low = U.lowFx(), every = low ? AQ.TUNING.lowEffects.wholeViewEvery : 1;
      fullN = (fullN + 1) % every;
      if (fullN === 0 || zoomAmt < 1) {
        noLabels = zoomAmt > 0.5;                                         // shrunk labels blur; redrawn crisp below
        renderScene(fg, game, 0, 0, L.width, L.height);
        noLabels = false;
      }
      const h = St.bounds(), e = ease(zoomAmt);
      const fit = Math.min(320 / (h.w + cfg.zoomMargin * 2), 180 / (h.h + cfg.zoomMargin * 2));
      const z = U.lerp(1, fit, e);
      const cx = U.lerp(cam.x, h.x + h.w / 2, e), cy = U.lerp(cam.y, h.y + h.h / 2, e);
      const sw = 320 / z, sh = 180 / z;
      const sx = U.clamp(cx - sw / 2, 0, Math.max(0, L.width - sw)), sy = U.clamp(cy - sh / 2, 0, Math.max(0, L.height - sh));
      ctx.fillStyle = '#0b0f26'; ctx.fillRect(0, 0, 320, 180);
      ctx.save();
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = low ? 'low' : 'high';   // soft downscale instead of dropped pixels
      ctx.drawImage(full, sx, sy, sw, sh, 0, 0, 320, 180);
      ctx.restore();
      VIEW.sx = sx; VIEW.sy = sy; VIEW.z = z;
    }
  };
  // interface on top of the building (after the world: the shader layer's effects never touch it)
  St.drawUI = function (ctx, game) {
    const P = game.player, sx = VIEW.sx, sy = VIEW.sy, z = VIEW.z;
    if (!VIEW.zoomed) {
      if (St.textLater()) {                                              // (the tanks' words and the wall's count, held back from the world)
        ctx.save(); ctx.translate(-sx, -sy);
        tanks.forEach((tk) => { if (tk.b && tk.x + 66 >= sx && tk.x - 66 <= sx + 320 && tk.y + 12 >= sy && tk.y - 62 <= sy + 180) tankText(ctx, tk, 0); });
        wallCount(ctx);
        if (AQ.Cafe) { const c = AQ.Cafe.room(); if (c && c.x1 >= sx && c.x0 <= sx + 320) AQ.Cafe.drawSign(ctx); }
        signWords(ctx, sx, 320);
        ctx.restore();
      }
      drawPrompt(ctx, P, sx, sy, 1);
      drawTrophyTip(ctx, sx, sy);
    } else {
      if (zoomAmt > 0.5) {
        ctx.globalAlpha = U.clamp((zoomAmt - 0.5) * 3, 0, 1);
        // room for each label = distance to the nearest neighbouring slot on the same floor
        const room = (tk) => Math.min(...tanks.filter((o) => o !== tk && o.floor === tk.floor).map((o) => Math.abs(o.x - tk.x)), 200) * z - 4;
        tanks.filter((tk) => tk.b).forEach((tk) => F().draw(ctx, AQ.Tanks.labelFor(tk.b, room(tk)), Math.round((tk.x - sx) * z), Math.round((tk.y - 44 - sy) * z) - 7, '#e8fbff', { align: 'center', shadow: 'rgba(4,12,24,0.9)', max: room(tk) }));
        // a full nursery: its warning mark, crisp and full size over the shrunk building
        const nt = AQ.Nursery && AQ.Nursery.full() && tanks.find((tk) => tk.b && AQ.Nursery.is(tk.b.id));
        if (nt) AQ.Nursery.drawWarning(ctx, Math.round((nt.x - sx) * z) - 3, Math.round((nt.y - 44 - sy) * z) + 1, AQ.Render.t);
        if (L.wing) F().draw(ctx, AQ.t('sign.trophies'), Math.round((L.wing.x + L.wing.w / 2 - 4 - sx) * z), Math.round((L.trophyWall.top - 16 - sy) * z) - 4, '#ffe9a8', { align: 'center', shadow: 'rgba(4,12,24,0.9)', max: 70 });   // the trophy wing
        ctx.globalAlpha = 1;
      }
      drawPrompt(ctx, P, sx, sy, z);
    }
    if (St.mode === 'walk' && !AQ.Transition.active) {
      const F = AQ.Font, txt = AQ.t(St.zoomedOut() ? 'station.followRobot' : 'station.seeAll', { key: AQ.Keys.name('stationView') });
      const helpOn = AQ.HUD.helpOn();              // above the controls hint while it's showing
      const touch = AQ.Touch && AQ.Touch.active();                     // (touch: centred, clear of the on-screen buttons in the corners)
      ctx.globalAlpha = 0.75; F.draw(ctx, txt, touch ? 160 : 316, helpOn ? 158 : 172, '#cfe8ff', { align: touch ? 'center' : 'right', shadow: 'rgba(4,12,24,0.85)', max: touch ? 180 : 312 }); ctx.globalAlpha = 1;
    }
  };
  function drawPrompt(ctx, P, left, top, z) {
    const n = St.mode === 'walk' && !AQ.Transition.active && nearby(P);
    if (n) AQ.Scenes.prompt(ctx, (P.x - left) * z, (P.y - top) * z - 10 - 12 * z, n.text);
  }

  // ---------------------------------------------------------------- the trophy wall (badges)
  // One shelf per badge group (data/achievements.js), a plaque for every badge earned (bronze / silver /
  // gold for a tiered one's highest tier) and a faint empty slot for each one still to come (hidden
  // badges only once earned; badges.trophyEmptySlots off hides the empty slots). Aquadise stands on top.
  // Plaques earned while you were away pop into place, with a little sparkle, when you next see the wall.
  function wallSlots() {
    const tw = L.trophyWall, B = AQ.Badges, out = [];
    if (!tw || !B) return out;
    const groups = AQ.data.badgeGroups.filter((x) => x !== 'final');
    groups.forEach((grp, r) => {
      const list = AQ.data.badges.filter((b) => b.group === grp), step = 6, w = list.length * step - 2;
      const x0 = Math.round((tw.x0 + tw.x1) / 2 - w / 2);
      list.forEach((b, k) => out.push({ b, x: x0 + k * step, y: tw.top + r * tw.row, w: 4, h: 5 }));
    });
    const fin = AQ.data.badges.find((b) => b.group === 'final');
    if (fin) out.push({ b: fin, x: tw.x0 + 2, y: tw.top - 14, w: 7, h: 9, big: true });   // the final goal: a cup on top, left of the sign
    return out;
  }
  const popping = new Map();                                               // id -> seconds since its pop started
  function drawTrophyWall(ctx, left, vw) {
    const B = AQ.Badges, tw = L.trophyWall;
    if (!B || !tw) return;
    const st = AQ.State.badges, shown = st.wall || (st.wall = {}), empty = AQ.TUNING.badges.trophyEmptySlots, calm = AQ.U.calm(), t = AQ.Render.t;
    const visible = tw.x1 > left - 4 && tw.x0 < left + vw + 4;
    let delay = 0;
    for (const s of wallSlots()) {
      const tier = B.tier(s.b.id), was = shown[s.b.id] || 0;
      if (tier > was && visible && !popping.has(s.b.id)) {                  // earned while you were away: pops in (one after another)
        popping.set(s.b.id, -delay); delay += 0.12; shown[s.b.id] = tier; AQ.Save && AQ.Save.dirty();
      }
      if (tier < was) shown[s.b.id] = tier;                                 // (reset by the testing keys)
      const p = popping.get(s.b.id);
      if (tier === 0 || (p != null && p < 0) || (tier > (shown[s.b.id] || 0))) {
        if (!(s.b.hidden && tier === 0) && empty) { ctx.fillStyle = 'rgba(255,240,200,0.10)'; ctx.fillRect(s.x, s.y, s.w, 1); ctx.fillRect(s.x, s.y + s.h - 1, s.w, 1); ctx.fillRect(s.x, s.y, 1, s.h); ctx.fillRect(s.x + s.w - 1, s.y, 1, s.h); }
        continue;
      }
      let k = 1;
      if (p != null) { k = Math.min(1, p / 0.35); if (p >= 0 && p - 1 / 60 < 0) AQ.FX.sparkle(s.x + s.w / 2, s.y + s.h / 2, '#ffe9a8', calm ? 2 : 6); }
      const col = s.b.tiers ? B.TIER_COL[Math.min(tier, 4) - 1] : '#ffd25a', w = Math.max(1, Math.round(s.w * k)), h = Math.max(1, Math.round(s.h * k));
      const x = Math.round(s.x + (s.w - w) / 2), y = Math.round(s.y + s.h - h);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 1, y + 1, w, h);
      ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
      if (k >= 1) {
        ctx.fillStyle = B.groupCol(s.b.group); ctx.fillRect(x + 1, y + 1, w - 2, s.big ? 4 : 2);   // the badge's little colour mark
        if (s.big) { ctx.fillStyle = col; ctx.fillRect(x - 1, y + 1, 1, 3); ctx.fillRect(x + w, y + 1, 1, 3); }   // cup handles
        if (!calm && (Math.floor(t * 0.7 + s.x * 0.37) % 9) === 0) { ctx.fillStyle = '#fffbe8'; ctx.fillRect(x, y, 1, 1); }   // a slow glint
      }
    }
    for (const [id, p] of popping) { const n = p + 1 / 60; if (n > 0.5) popping.delete(id); else popping.set(id, n); }
    if (!deferText) wallCount(ctx);
  }
  // the count, top right of the wall
  function wallCount(ctx) {
    const B = AQ.Badges, tw = L.trophyWall;
    if (!B || !tw) return;
    const n = B.count();
    F().draw(ctx, `${n.earned}/${n.total}`, tw.x1, tw.top - 11, '#ffe9a8', { align: 'right', shadow: false });
  }
  // a tiny tooltip with the badge's name (mouse hover, or where a finger last tapped)
  let tipSlot = null;
  function trophyHover() {
    tipSlot = null;
    if (St.zoomedOut() || !L.trophyWall) return;
    const m = AQ.Input.mouse, wx = m.x + AQ.Camera.left(), wy = m.y + AQ.Camera.top(), B = AQ.Badges;
    for (const s of wallSlots()) {
      if (wx >= s.x - 1 && wx < s.x + s.w + 1 && wy >= s.y - 1 && wy < s.y + s.h + 1 && !(s.b.hidden && !B.earned(s.b.id))) { tipSlot = s; break; }
    }
  }
  function drawTrophyTip(ctx, left, top) {
    if (!tipSlot) return;
    const B = AQ.Badges, s = tipSlot, got = B.earned(s.b.id), text = (got ? B.name(s.b) : B.name(s.b, 1)).toUpperCase() + (got ? '' : '  ' + AQ.t('badge.notYet'));
    const w = Math.min(200, F().width(text) + 6), x = Math.round(U.clamp(s.x - left + s.w / 2 - w / 2, 2, 318 - w)), y = Math.round(s.y - top - 11);
    AQ.Kit.panel(ctx, { x: x, y: y, w: w, h: 9 }, { edge: got ? '#ffd25a' : '#5fc6d9' });
    F().draw(ctx, text, x + 3, y + 2, got ? '#ffe9a8' : '#c3dfec', { shadow: false, max: w - 6 });
  }
  St.wallSlots = wallSlots;

  // ---------------------------------------------------------------- the station requests' reactions (src/quests.js)
  // joy(): the console does a little happy dance (hops, wiggles, its screen blinks); blink(): its screen
  // blinks for a moment (a new request). REDUCE FLASHING: no hopping, the screen just glows softly once.
  let joyAt = -99, blinkAt = -99;
  St.joy = () => { joyAt = AQ.Render.t; };
  St.blink = () => { blinkAt = AQ.Render.t; };
  function consoleJoy(t) {
    const c = AQ.TUNING.quests, calm = AQ.U.calm(), j = t - joyAt, b = t - blinkAt, out = { dx: 0, hop: 0, lit: 0 };
    if (!AQ.Quests || !AQ.Quests.on()) return out;
    if (j >= 0 && j < c.joySeconds) {
      if (calm) out.lit = 0.35 * Math.sin(j / c.joySeconds * Math.PI);
      else { out.hop = Math.round(Math.abs(Math.sin(j * 9)) * 2 * (1 - j / c.joySeconds)); out.dx = Math.round(Math.sin(j * 18) * (1 - j / c.joySeconds)); out.lit = Math.floor(j * 6) % 2 ? 0.55 : 0; }
    }
    if (b >= 0 && b < 1.2) out.lit = Math.max(out.lit, calm ? 0.3 * Math.sin(b / 1.2 * Math.PI) : (Math.floor(b * 5) % 2 ? 0.5 : 0));
    return out;
  }

  // the wall signs: where, what (signs stay narrow: a long name squeezes)
  const signs = () => (L.signs || []).map(([id, x, fl, col]) => ({ x, y: L.floors[fl] - (fl === 0 ? 66 : 72), text: AQ.t(`sign.${id}`), col }));
  function signWords(ctx, left, vw) {
    signs().forEach(({ x, y, text, col }) => { if (x + 40 >= left && x - 40 <= left + vw) F().draw(ctx, text, x, y, col, { align: 'center', shadow: false, max: 68, edge: false }); });
  }
  function renderScene(ctx, game, left, top, vw, vh) {
    const t = AQ.Render.t, P = game.player;
    drawSpace(ctx, left, top, vw, vh);
    ctx.save(); ctx.translate(-left, -top);
    ctx.fillStyle = 'rgba(230,240,255,0.5)';
    for (const d of St.dust) { ctx.globalAlpha = Math.sin(d.t / d.life * Math.PI) * 0.6; ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 1); }
    ctx.globalAlpha = 1;
    // soft thruster glow under the building
    const h = L.hull;
    for (const x of [h.x + 120, h.x + h.w - 120]) { ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 4 + x); ctx.fillStyle = '#9feff0'; ctx.fillRect(x - 6, h.y + h.h, 12, 3); ctx.globalAlpha *= 0.5; ctx.fillRect(x - 4, h.y + h.h + 3, 8, 4); }
    ctx.globalAlpha = 1;
    ctx.drawImage(canvas, 0, 0);
    if (!deferText) signWords(ctx, left, vw);                            // (or later, over the world: St.drawUI)
    // warm pools of lamp light
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    L.floors.forEach((fy, i) => {
      const ceil = i === L.floors.length - 1 ? h.y + h.thick : L.floors[i + 1] + L.floorThick;
      for (let x = h.x + h.thick + 40; x < h.x + h.w - h.thick - 20; x += 96) {
        ctx.globalAlpha = 0.05; ctx.fillStyle = '#ffd890';
        ctx.beginPath(); ctx.moveTo(x - 4, ceil + 3); ctx.lineTo(x + 4, ceil + 3); ctx.lineTo(x + 22, fy); ctx.lineTo(x - 22, fy); ctx.fill();
      }
    });
    ctx.restore();
    // (only the tanks in view: a tank, its label and the nursery's glow reach at most 64 px past its centre
    // sideways, 58 up and 10 down)
    tanks.forEach((tk) => { if (tk.x + 66 >= left && tk.x - 66 <= left + vw && tk.y + 12 >= top && tk.y - 62 <= top + vh) drawTank(ctx, tk); });
    drawTrophyWall(ctx, left, vw);
    if (AQ.Cafe) AQ.Cafe.draw(ctx, left, vw);                            // the café & gift shop (3rd floor)
    // the console: a little happy dance when a station request is done, a blink when one arrives
    const joy = consoleJoy(t), cx = L.console.x + joy.dx, cy = L.floors[0] - joy.hop;
    AQ.Assets.draw(ctx, 'misc.console', 'idle', cx, cy, { t });
    if (joy.lit > 0) { ctx.save(); ctx.globalAlpha = joy.lit; ctx.fillStyle = '#bff6ff'; ctx.fillRect(cx - 7, cy - 25, 14, 8); ctx.restore(); }
    if (L.jukebox) AQ.Assets.draw(ctx, 'misc.jukebox', 'idle', L.jukebox.x, L.floors[0], AQ.U.calm() || !(AQ.Delta && AQ.Delta.playing()) ? { frame: 0 } : { t });   // its lights chase while a song plays
    AQ.Assets.draw(ctx, 'misc.beampad', 'idle', L.pad.x, L.floors[0] + 2, AQ.U.calm() ? { frame: 0 } : { t });
    // the pad's idle shimmer, brighter while beaming
    const beaming = St.mode !== 'walk';
    // REDUCE FLASHING: the beam eases up instead of jumping bright, and doesn't pulse
    St.beamK = U.approach(St.beamK || 0.18, beaming ? (AQ.U.calm() ? 0.45 : 0.75) : 0.18, AQ.U.calm() ? 0.02 : 1);
    AQ.Hill.drawBeam(ctx, L.pad.x, L.floors[0] - 60, L.floors[0], St.beamK * AQ.TUNING.beam.glow * (AQ.U.calm() ? 0.85 : 0.85 + 0.15 * Math.sin(t * 3)));
    // the player (fades in / out while beaming)
    const a = St.mode === 'beamin' ? U.clamp(St.t / 0.8, 0, 1) : St.mode === 'beamout' ? U.clamp(1 - St.t / 0.5, 0, 1) : 1;
    ctx.globalAlpha = a; P.draw(ctx); ctx.globalAlpha = 1;
    AQ.FX.draw(ctx);
    ctx.restore();
  }

  // ---------------------------------------------------------------- for the shader layer (src/gfx/; MEDIUM / HIGH)
  // Where things are on screen this frame (texture px): the rooms (dimmed inside, space outside), floors and
  // ceilings (soft contact shadows), portholes (space shows through), the planets (rim light), what stands
  // on the floors, and the building's lights: the robot, the pad, the console, each tank's window, warm
  // ceiling lamps, the trophy wall, the portholes. Nothing is allocated once it has run a frame.
  const GI = { rooms: [0, 0, 0, 0, 0, 0, 0, 0], floors: [0, 0, 0, 0], ceils: [0, 0, 0, 0], holes: [], ao: [], planets: [0, 0, 0, 0, 0, 0, 0, 0], lights: [] };
  const pool = []; let pn = 0;
  function light(x, y, r, color, power, cone) {
    const o = pool[pn] || (pool[pn] = {});
    pn++; o.x = x; o.y = y; o.r = r; o.color = color; o.power = power; o.cone = cone; o.flicker = false;
    GI.lights.push(o);
  }
  St.gfxInfo = function (game) {
    if (!L || !canvas) return null;
    const h = L.hull, T = h.thick, sx = VIEW.sx, sy = VIEW.sy, z = VIEW.z, zoomed = VIEW.zoomed;
    const X = (x) => (x - sx) * z, Y = (y) => (y - sy) * z, far = -9999;
    const r = GI.rooms, wg = L.wing;
    r[0] = X(h.x + T); r[1] = Y(h.y + T); r[2] = X(h.x + h.w - T); r[3] = Y(L.floors[0]);
    if (wg) { r[4] = X(h.x + h.w - T); r[5] = Y(wg.top + T); r[6] = X(wg.x + wg.w - T); r[7] = Y(L.floors[0]); } else r[4] = r[5] = r[6] = r[7] = far;
    for (let i = 0; i < 4; i++) {
      const fy = L.floors[i];
      GI.floors[i] = fy == null ? far : Y(fy);
      GI.ceils[i] = fy == null ? far : Y(i === L.floors.length - 1 ? h.y + T : L.floors[i + 1] + L.floorThick);
    }
    // portholes (only following the robot: zoomed out they're specks)
    GI.holes.length = 0;
    if (!zoomed) for (const [wx, fl] of L.windows) { const x = X(wx), y = Y(L.floors[fl] - 50); if (x > -12 && x < 332 && y > -12 && y < 192) GI.holes.push(x, y, 11); }
    // the planets (drawSpace: parallax in the normal view, fixed on the whole-building picture)
    const pl = GI.planets, ps = zoomed ? 1 : 0;
    const pr = AQ.Assets.sprites['bg.planet_ringed'], psm = AQ.Assets.sprites['bg.planet_small'];
    if (pr) { const px = 290 + 28, py = 70 + 16; pl[0] = ps ? X(px) : px - sx * 0.3; pl[1] = ps ? Y(py) : py - sy * 0.3; pl[2] = 10.2 * z; pl[3] = 1; } else pl[3] = 0;
    if (psm) { const px = 70 + 10, py = 150 + 10; pl[4] = ps ? X(px) : px - sx * 0.25; pl[5] = ps ? Y(py) : py - sy * 0.25; pl[6] = 9 * z; pl[7] = 1; } else pl[7] = 0;
    // things standing on the floors
    GI.ao.length = 0;
    const ao = (x, fy, half, k) => { const xx = X(x); if (xx > -40 && xx < 360) GI.ao.push(xx, Y(fy), half * z, k); };
    ao(L.console.x, L.floors[0], 9, 0.4); ao(L.pad.x, L.floors[0], 11, 0.25); if (L.jukebox) ao(L.jukebox.x, L.floors[0], 8, 0.4);
    tanks.forEach((tk) => ao(tk.x, tk.y, 31, tk.b ? 0.35 : 0.25));
    L.plants.forEach(([px, fl]) => ao(px, L.floors[fl], 6, 0.4));
    // the lights (most important first: the shader takes as many as the quality level allows)
    GI.lights.length = 0; pn = 0;
    const P = game.player, inner0 = h.x + T, inner1 = h.x + h.w - T;
    light(P.x, P.y, 36, null, 0.5, 0);
    light(L.pad.x, L.floors[0] - 8, 34, '#9feff0', Math.min(1, (St.beamK || 0.18) * 1.6), 0);
    light(L.console.x, L.floors[0] - 12, 26, '#ffe08a', 0.55, 0);
    if (L.jukebox) light(L.jukebox.x, L.floors[0] - 14, 20, '#ffb0d8', 0.4, 0);
    tanks.forEach((tk) => { if (tk.b) { const st = AQ.Aquarium.styleOf(tk.b.id); light(tk.x, tk.y - 24, 46, st.windowGlow || st.lamp, 0.8, 3); } });
    L.floors.forEach((fy, i) => {
      const ceil = i === L.floors.length - 1 ? h.y + T : L.floors[i + 1] + L.floorThick;
      for (let x = inner0 + 40; x < inner1 - 20; x += 96) light(x, ceil + 3, 84, '#ffd890', 1, 2);
    });
    if (wg) { light(wg.x + wg.w / 2 - 4, wg.top + T + 3, 84, '#ffd890', 1, 2); const tw = L.trophyWall; light((tw.x0 + tw.x1) / 2, tw.top + 14, 60, '#ffe2a0', 0.6, 3); }
    if (!zoomed) for (const [wx, fl] of L.windows) light(wx, L.floors[fl] - 50, 22, '#a8c0ff', 0.4, 3);
    GI.ox = sx; GI.oy = sy; GI.z = z;
    return GI;
  };

  AQ.Scenes.register('station', St);
  return St;
})();
