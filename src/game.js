// Boot + main loop. Fixed-timestep update, render every animation frame.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Game = (function () {
  const G = {
    state: 'loading',     // loading | title | play | pause | aquarium | log | map | soundtest | touchtest
    scene: 'world',       // where the player is: world | hill | station  (see src/scenes.js)
    time: 0,
    player: null,
    upgrades: { net: 1, speed: 1, lantern: 0, depth: 0 },
    lights: []
  };
  const STEP = 1 / 60;
  // what the player "presses" while a transition has control
  const NO_INPUT = { isDown: () => false, wasPressed: () => false, axis: () => ({ x: 0, y: 0 }) };
  let acc = 0, last = 0;

  G.boot = async function () {
    const canvas = document.getElementById('game');
    const ts = Math.max(1, Math.round(AQ.TUNING.view.textScale || 1));   // the interface layer's finer pixels (src/render.js)
    canvas.width = AQ.TUNING.view.w * ts; canvas.height = AQ.TUNING.view.h * ts;
    AQ.Camera.w = AQ.TUNING.view.w; AQ.Camera.h = AQ.TUNING.view.h;
    AQ.Input.attach(canvas);
    AQ.Audio.attach();                          // sound starts on the first click / key press / touch
    AQ.Render.init(canvas);
    if (AQ.Gfx) AQ.Gfx.init(canvas);            // presenting each finished frame (src/gfx/)
    if (AQ.Touch) AQ.Touch.attach(canvas);      // touch controls (src/touch.js)
    fit(); window.addEventListener('resize', fit);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);

    setLoading(AQ.t('game.loadingSprites'));
    await AQ.Assets.load((p) => setLoading(AQ.t('game.loadingSpritesPct', { n: Math.round(p * 100) })));
    setLoading(AQ.t('game.loadingSeabed'));
    await frame();
    AQ.World.build(AQ.data.world);
    setLoading(AQ.t('game.loadingTerrain'));
    await frame();
    AQ.Terrain.build(AQ.World);
    AQ.World.releaseBackShapes();               // scenery-only shapes stop being walls once painted
    AQ.Render.buildTintField();
    for (const id in AQ.Scenes.list) if (AQ.Scenes.list[id].build) AQ.Scenes.list[id].build();

    const save = AQ.Save ? AQ.Save.load() : null;
    const start = AQ.data.world.playerStart;
    G.player = new AQ.Player(start[0], start[1]);
    if (save) AQ.Save.apply(save, G);
    else { if (AQ.Panes) AQ.Panes.debugTopUp(); if (AQ.Hydro) AQ.Hydro.debugTopUp(); if (AQ.Badges) AQ.Badges.newGame(); }   // TESTING ONLY flags (a loaded save does this in Save.apply)
    AQ.Lang.refresh();                          // the saved LANGUAGE, else the browser's (if we have it), else English
    if (AQ.Gfx) AQ.Gfx.setup();                 // the saved GRAPHICS level (a first run picks one for this device)
    // a brand-new game has tutorial progress from the start, so its saves are never mistaken for an older save
    if (!AQ.State.tutorial) AQ.State.tutorial = { seen: {} };
    G.upgrades = AQ.State.upgrades;
    G.player.speedLevel = G.upgrades.speed;

    if (AQ.Bottles) AQ.Bottles.init();           // before the doors exist: shut doors open by themselves anyway
    if (AQ.Doors) AQ.Doors.init();
    if (AQ.Creatures) AQ.Creatures.init(G);
    if (AQ.Chests) AQ.Chests.init(G);
    if (AQ.Grottoes) AQ.Grottoes.init();         // hidden grottoes (after the chests and bottles: they keep away from them)
    if (AQ.Starfall) AQ.Starfall.init();           // stars still waiting from last time (after the creatures)
    AQ.Scenes.restore(G, G.scene, G.player.x, G.player.y);
    document.getElementById('loading').style.display = 'none';
    AQ.Title.open(G);
    if (AQ.SaveFile) { AQ.SaveFile.checkPersisted(); AQ.SaveFile.loadOneFile(); }   // is the save kept? which one backup file this browser remembers
    if (AQ.Host) AQ.Host.start(G);              // as a Claude artifact: downloads, and the copy in the viewer's account (src/host.js)
    if (AQ.Save && AQ.Save.blocked && AQ.SaveFile) AQ.SaveFile.openRecover();   // the save couldn't be read: ask, never overwrite silently
    requestAnimationFrame(loop);
  };

  function setLoading(t) { const el = document.getElementById('loading-text'); if (el) { el.removeAttribute('data-t'); el.textContent = t; } }
  const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

  // Scale the 320 x 180 game to the window. Keyboard + mouse: whole-number steps (crisp pixels).
  // Touch: the biggest size that fits inside the safe area (phones have small screens), keeping the shape.
  function fit() {
    const canvas = document.getElementById('game');
    const vw = AQ.TUNING.view.w, vh = AQ.TUNING.view.h;
    const sf = (AQ.Touch && AQ.Touch.safe) || { t: 0, r: 0, b: 0, l: 0 };
    const aw = window.innerWidth - sf.l - sf.r, ah = window.innerHeight - sf.t - sf.b;
    const fill = Math.min(aw / vw, ah / vh);
    const s = AQ.Touch && AQ.Touch.active() ? Math.max(0.5, fill) : Math.max(1, Math.floor(fill));
    canvas.style.width = Math.floor(vw * s) + 'px'; canvas.style.height = Math.floor(vh * s) + 'px';
    if (AQ.Gfx) AQ.Gfx.sync(true);              // the shader layer's canvas follows (same box)
    document.documentElement.style.setProperty('--px', s + 'px');
  }
  G.fit = fit;

  function loop(ts) {
    const dt = Math.min(0.1, (ts - last) / 1000 || 0);
    last = ts;
    acc += dt;
    let n = 0;
    // Safety net: an error in one frame is logged, but never stops the game (or leaves it stuck on
    // a black transition screen).
    try {
      if (AQ.Touch && AQ.Touch.portrait) { acc = 0; AQ.Input.endFrame(); }   // "rotate your device" is up: the game waits
      while (acc >= STEP && n < 6) { update(STEP); acc -= STEP; n++; }
      if (n === 6) acc = 0;
      draw();
    } catch (e) {
      acc = 0;
      if (!G.errorShown) { G.errorShown = true; console.error('[Aquadise] frame error:', e); }
      AQ.Input.endFrame();
    }
    requestAnimationFrame(loop);
  }

  function update(dt) {
    const I = AQ.Input;
    G.time += dt;
    AQ.Render.t = G.time;
    if (AQ.Juice) AQ.Juice.update(dt);          // game feel: the camera shake fades, hit-stop counts down
    if (AQ.Touch) AQ.Touch.update(dt, G);
    if (AQ.Gfx) AQ.Gfx.update(G);               // (testing keys for the graphics, when debug.gfx is on)
    // REDO TUTORIAL's question (from any screen) has the input to itself while it's up
    if (AQ.Redo && AQ.Redo.dialog && !AQ.Transition.active) { AQ.Redo.update(G); AQ.Transition.update(dt); I.endFrame(); return; }

    if (AQ.Idle && AQ.Idle.watch(dt, G)) { AQ.Transition.update(dt); I.endFrame(); return; }   // (the key / tap that ended idle mode is used up)

    if (AQ.Idle && AQ.Idle.on) {
      AQ.Idle.tick(dt, G);                         // idle mode: the camera drifts through the sea and your tanks
    } else if (AQ.Touch && AQ.Touch.updateMenu(G)) {
      // the touch MENU panel is open: the game waits underneath
    } else if (AQ.Crates && AQ.Crates.screen) {
      AQ.Crates.update(dt);                        // the crate screen (the gift shop): the game waits underneath
    } else if (G.state === 'play' || G.state === 'map') {
      const frozen = AQ.Transition.blocking(), inWorld = G.scene === 'world';
      AQ.Clock.update(dt);                         // one day/night clock for everywhere (the sea, the hill, the station)
      if (AQ.Starfall) AQ.Starfall.update(dt, G);   // falling stars + meteor showers: on schedule wherever you are
      if (AQ.LogButton && AQ.LogButton.update(dt, G)) return;   // the HUD counter is the log button (a click on it is used up)
      if (AQ.Tips) AQ.Tips.update(dt, G);           // one-time tips (first, so an Esc / click that closes a tip is used up)
      if (AQ.Dive) AQ.Dive.update(dt, G);           // the optional guided dive (its buttons' clicks never swing the net)
      if (AQ.Nudges) AQ.Nudges.update(dt, G);       // friendly nudges for a player who seems stuck (src/nudges.js)
      if (AQ.Quests) AQ.Quests.update(dt, G);       // station requests: the tracker, its menu, the one-time question
      if (AQ.TUNING.debug.tutorialReset && I.wasPressed(AQ.TUNING.debug.tutorialResetKey) && AQ.Dive) { AQ.Tips.reset(); AQ.Dive.start(G); AQ.HUD.toast(AQ.t('debug.tutorialReset'), '#cfe8ff'); }
      if (!frozen) {
        if (AQ.TUNING.debug.timeSkip && I.wasPressed(AQ.TUNING.debug.timeSkipKey)) { AQ.Clock.set(AQ.Clock.hour() + AQ.TUNING.clock.skipHours); AQ.HUD.toast(AQ.t('debug.timeSkip', { time: AQ.HUD.clockText() }), '#cfe8ff'); }
        if (AQ.TUNING.debug.starKeys && AQ.Starfall) {
          if (I.wasPressed(AQ.TUNING.debug.fallStarKey) && !AQ.Starfall.fall(G)) AQ.HUD.toast(AQ.t('debug.noStarSpot'), '#cfe8ff');
          if (I.wasPressed(AQ.TUNING.debug.showerKey)) AQ.Starfall.startShower(G);
        }
        if (AQ.Keys.pressed('help')) AQ.HUD.askHelp();
        if (AQ.Keys.pressed('map')) { if (inWorld) G.state = G.state === 'map' ? 'play' : 'map'; else AQ.HUD.toast(AQ.t('map.onlySea'), '#cfe8ff'); }
        if (I.wasPressed('Tab') && AQ.Aquarium && AQ.TUNING.debug.tabOpensAquarium) { AQ.Aquarium.open(G); I.endFrame(); return; }
        if (AQ.Keys.pressed('log') && AQ.LogUI) { AQ.LogUI.open(G); I.endFrame(); return; }
        if (AQ.Keys.pressed('guide') && AQ.Guide) { AQ.Guide.open(G, 'play'); I.endFrame(); return; }
        if (AQ.Keys.pressed('pause')) { if (G.state === 'map') G.state = 'play'; else { G.state = 'pause'; AQ.PauseUI.sel = 0; I.endFrame(); return; } }
      }
      if (!(AQ.Juice && AQ.Juice.frozen())) AQ.Scenes.cur(G).update(dt, G, frozen ? NO_INPUT : I);   // (hit-stop: the world holds still a blink)
      else AQ.FX.update(dt * 0.25, AQ.World);       // ...while the catch's sparkles keep blooming, slowly
      if (AQ.Gulls) AQ.Gulls.update(dt, G);         // distant seagulls in the sky (sea + hill)
      if (AQ.ShootingStars) AQ.ShootingStars.update(dt, G);   // night streaks (sky, water glow, portholes)
      AQ.HUD.update(dt, G);
      if (AQ.Save) AQ.Save.tick(dt, G);
    } else if (G.state === 'aquarium') {
      AQ.Clock.update(dt);                         // time keeps passing while you tend a tank
      if (AQ.Starfall) AQ.Starfall.update(dt, G);
      if (AQ.Tips) AQ.Tips.update(dt, G);
      AQ.Aquarium.update(dt, G);
    } else if (G.state === 'log') {
      AQ.LogUI.update(dt, G);
    } else if (G.state === 'pause') {
      AQ.PauseUI.update(dt, G);
    } else if (G.state === 'title') {
      AQ.Title.update(dt, G);
    } else if (G.state === 'soundtest') {
      AQ.SoundTest.update(dt, G);
    } else if (G.state === 'touchtest') {
      AQ.TouchTest.update(dt, G);
    } else if (G.state === 'guide') {
      AQ.Guide.update(dt, G);
    } else if (G.state === 'jukebox') {
      AQ.Jukebox.update(dt, G);
    }
    if (AQ.Hydro && G.player) AQ.Hydro.update(dt, G);   // the hydrophone: ripples, LISTEN (ends by itself off the sea / in menus)
    if (AQ.Badges && G.player) AQ.Badges.update(dt, G);   // badges: events come in from the game; checks every few seconds
    if (AQ.SaveFile && G.player) AQ.SaveFile.tick(dt, G);   // play time, keeping the save, the gentle backup reminder
    if (AQ.Quests && G.player) AQ.Quests.tick(dt, G);       // station requests: checked wherever you are
    if (AQ.SoundDirector) AQ.SoundDirector.update(dt, G);
    if (AQ.Seasons && G.player) AQ.Seasons.update(dt, G);
    if (AQ.NightLights && G.player) AQ.NightLights.update(dt, G);
    if (AQ.Migrations && G.player) AQ.Migrations.update(dt, G);
    if (AQ.Crates && G.player) AQ.Crates.update2(dt, G);
    if (AQ.Daily && G.player) AQ.Daily.update(dt, G);
    if (AQ.Retention && G.player) AQ.Retention.update(dt, G);       // dive days (a crate every few days you play)               // the day's surprise: a bottle, a shell or a tank's visitor             // a sea crate washing up now and then
    if (AQ.Grottoes && G.player) AQ.Grottoes.update(dt, G);         // a grotto's message bottle
    if (AQ.Friends && G.player) AQ.Friends.update(dt, G);           // creature friendships: calm visits, friends following, gifts   // a whale, mantas or turtles crossing the open ocean now and then   // glowing plankton in your wake, glowing creatures' trails   // the season: redraws plants when it turns, drifting specks
    if (AQ.Weather && G.player) AQ.Weather.update(dt, G);   // each sea region's weather (rain, fog, waves, storms)
    if (AQ.SlowWatch) AQ.SlowWatch.update(G);       // a slow device: lighter music, and a LOW EFFECTS hint once
    AQ.Transition.update(dt);
    if (AQ.Breeding && G.state !== 'loading') AQ.Breeding.update(dt);   // tanks live on wherever you are
    I.endFrame();
  }

  function draw() {
    AQ.Render.worldLayer();                     // the world draws at 1x, in the canvas's top-left corner
    if (AQ.Gfx) AQ.Gfx.beginFrame(G);
    drawScene();
    if (AQ.Gfx) AQ.Gfx.markWorld();             // (if a screen didn't mark it: everything so far is the world)
    if (AQ.Redo) AQ.Redo.draw(AQ.Render.ctx);  // REDO TUTORIAL's question, over whatever screen asked
    AQ.Transition.draw(AQ.Render.ctx);
    if (AQ.Idle) AQ.Idle.draw(AQ.Render.ctx);   // idle mode: the fades between views, each view's name
    if (AQ.Gfx) { AQ.Gfx.drawOverlay(AQ.Render.ctx); AQ.Gfx.present(G); }   // show the frame (CLASSIC: #game as it is); (testing: frame times)
    if (AQ.Touch) AQ.Touch.drawOverlay(G);     // the on-screen touch controls (their own canvas, screen px)
  }
  function drawScene() {
    const ctx = AQ.Render.ctx, cam = AQ.Camera;
    const mark = () => { if (AQ.Gfx) AQ.Gfx.markWorld(); };            // the world is done; interface from here on
    if (G.state === 'soundtest') { mark(); AQ.SoundTest.draw(ctx); return; }
    if (G.state === 'touchtest') { mark(); AQ.TouchTest.draw(ctx); return; }
    if (G.state === 'aquarium' || (G.state === 'log' && AQ.LogUI.from === 'aquarium')) {
      AQ.Aquarium.draw(ctx, G);                  // (marks the world itself, between the tank and its interface)
      if (G.state === 'log') { mark(); AQ.LogUI.draw(ctx, G); }
      else if (!(AQ.Idle && AQ.Idle.on)) { if (AQ.Tips) AQ.Tips.draw(ctx, G); if (AQ.Badges) AQ.Badges.drawToast(ctx, G); }
      return;
    }
    const title = G.state === 'title' || (G.state === 'log' && AQ.LogUI.from === 'title') || (G.state === 'guide' && AQ.Guide.from === 'title');
    if (!title && G.scene !== 'world') {
      // side scenes draw themselves; overlays go on top as usual
      const sc = AQ.Scenes.cur(G);
      sc.draw(ctx, G);
      mark();
      if (sc.drawUI && !(AQ.Idle && AQ.Idle.on)) sc.drawUI(ctx, G);                                 // (its prompts and labels: interface)
      drawOverlays(ctx);
      return;
    }
    AQ.Render.background(cam);
    if (G.state === 'title') AQ.Title.drawBack(ctx);
    else { if (AQ.ShootingStars) AQ.ShootingStars.draw(ctx, G); if (AQ.Gulls) AQ.Gulls.draw(ctx, G); if (AQ.Migrations) AQ.Migrations.draw(ctx, cam); }   // far behind everything, just after the sky
    AQ.Terrain.draw(ctx, cam);
    ctx.save();
    ctx.translate(-cam.left(), -cam.top());
    if (AQ.Chests) AQ.Chests.draw(ctx, G);
    if (AQ.Grottoes && !title) AQ.Grottoes.draw(ctx, G);                   // cracks in the rock, open grottoes
    if (AQ.Bottles && !title) AQ.Bottles.draw(ctx);
    if (AQ.Crates && !title) AQ.Crates.drawSea(ctx);
    if (AQ.Daily && !title) AQ.Daily.drawSea(ctx);
    if (!title) AQ.Scenes.drawEntranceCue(ctx, G);
    if (AQ.Doors) AQ.Doors.draw(ctx);
    if (AQ.Creatures) AQ.Creatures.drawBack(ctx, G);
    if (!title) {
      G.player.draw(ctx);
      if (AQ.Catching) AQ.Catching.draw(ctx, G);
      if (AQ.Creatures) AQ.Creatures.drawFront(ctx, G);
      if (AQ.Friends) AQ.Friends.draw(ctx);                                 // friends' hearts, their gifts
    }
    AQ.FX.draw(ctx);
    ctx.restore();
    if (AQ.Terrain.drawFront) AQ.Terrain.drawFront(ctx, cam);
    AQ.Render.surface(cam);
    if (!title && AQ.Seasons) AQ.Seasons.drawSea(ctx, cam);                // coral spawn, snow over the ice, ice floes
    if (!title && AQ.Weather) AQ.Weather.drawSea(ctx, cam);                // rain and its rings on the surface
    AQ.Render.lighting(cam, collectLights(), targetDarkness());
    if (!title && AQ.NightLights) AQ.NightLights.draw(ctx, cam);          // ...glowing over the dark
    AQ.Render.twilightTint(cam);
    if (!title && AQ.Seasons) AQ.Seasons.drawWater(ctx, cam);              // the season's tint on the sunlit water
    if (!title && AQ.Weather) AQ.Weather.drawOver(ctx, cam);               // the fog veil, the lightning
    if (!title && AQ.ShootingStars) AQ.ShootingStars.drawWater(ctx, G);   // a star's glow passing through the water
    if (!title && AQ.Starfall) AQ.Starfall.draw(ctx, G);                   // falling stars + light columns over landings
    if (!title && AQ.Dive) AQ.Dive.drawWorld(ctx, G);                      // the guided dive's glowing marker
    if (!title && AQ.Hydro) AQ.Hydro.draw(ctx, G);                         // hydrophone ripples, LISTEN dim + edge arrows
    AQ.Render.heavyHaze(G.player.heavy || 0);
    AQ.Terrain.drawGlow(ctx, cam);
    mark();
    if (title) { if (G.state === 'log') AQ.LogUI.draw(ctx, G); else if (G.state === 'guide') AQ.Guide.draw(ctx); else AQ.Title.draw(ctx, G); return; }
    drawOverlays(ctx);
  }
  function drawOverlays(ctx) {
    if (AQ.Idle && AQ.Idle.on) return;                                   // idle mode: just the view (src/idle.js draws its fades)
    if (G.state === 'guide') { AQ.Guide.draw(ctx); return; }              // the book covers the HUD (no text underneath)
    if (G.state === 'jukebox') { AQ.Jukebox.draw(ctx); return; }          // the MUSIC page too
    AQ.HUD.draw(ctx, G);
    if (G.state === 'play' && AQ.Tips) AQ.Tips.draw(ctx, G);
    if (G.state === 'play' && AQ.Dive) AQ.Dive.draw(ctx, G);
    if (G.state === 'play' && AQ.Nudges) AQ.Nudges.draw(ctx, G);
    if (AQ.Quests) AQ.Quests.draw(ctx, G);                             // the station requests' tracker (left, under the HUD)
    if (AQ.Badges) AQ.Badges.drawToast(ctx, G);                         // a badge's toast (it waits while anything is in the way)
    if (G.state === 'map') AQ.MapUI.draw(ctx, G);
    if (G.state === 'log') AQ.LogUI.draw(ctx, G);
    if (G.state === 'pause') AQ.PauseUI.draw(ctx, G);
    if (AQ.Crates && AQ.Crates.screen) AQ.Crates.draw(ctx);           // the crate screen, over everything
    if (AQ.Badges) AQ.Badges.drawOverlay(ctx);   // (testing only: every badge counter)
    if (AQ.Quests) AQ.Quests.drawOverlay(ctx);   // (testing only: the current request)
    if (AQ.Touch) AQ.Touch.drawGame(ctx);             // the touch MENU panel
  }

  function targetDarkness() {
    const W = AQ.World, cx = AQ.Camera.x, cy = AQ.Camera.y;
    const b = W.biomeAt(cx, cy);
    const depth = AQ.U.clamp((cy - W.sea - 320) / 900, 0, 0.65);
    // night darkens the sunlit sea; places that are already darker (deep water, caves) are unchanged
    const night = G.state === 'title' ? 0 : (1 - AQ.Clock.daylight()) * AQ.TUNING.clock.nightDarkness;
    const weather = G.state === 'title' || !AQ.Weather ? 0 : AQ.Weather.dark();   // rain and storms darken the sunlit sea a little
    return Math.max(b.dark || 0, depth, night, weather);
  }

  function collectLights() {
    const p = G.player, L = G.lights;
    L.length = 0;
    if (G.state === 'title') L.push({ x: AQ.Camera.x, y: AQ.Camera.y, r: 90 });
    else {
      const extra = AQ.TUNING.upgrades.lanternRadius[G.upgrades.lantern || 0] || 0;   // the LANTERN upgrade
      L.push({ x: p.x + p.facing * 6, y: p.y, r: 58 + extra, cone: p.facing }); L.push({ x: p.x, y: p.y, r: 26 + extra * 0.5 });   // (cone: the shader layer draws the lamp as a soft cone ahead)
    }
    for (const l of AQ.Terrain.lights) L.push(l);
    for (const f of AQ.Terrain.fireflies) L.push({ x: f.x, y: f.y, r: 9, color: '#ffe36b', power: 0.5 });
    if (AQ.Creatures) AQ.Creatures.lights(L);
    if (AQ.Chests) AQ.Chests.lights(L);
    if (AQ.Bottles && G.state !== 'title') AQ.Bottles.lights(L);
    if (AQ.Starfall && G.state !== 'title') AQ.Starfall.lights(L);
    if (AQ.NightLights && G.state !== 'title') AQ.NightLights.lights(L);
    if (AQ.Grottoes && G.state !== 'title') AQ.Grottoes.lights(L);
    if (AQ.Friends && G.state !== 'title') AQ.Friends.lights(L);
    return L;
  }

  return G;
})();

window.addEventListener('load', () => AQ.Game.boot());
