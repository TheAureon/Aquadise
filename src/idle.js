// Idle mode: leave the game untouched for a while (SETTINGS > OPTIONS > IDLE MODE: after 2, 5 or 10
// minutes, or off), or choose IDLE in the pause menu, and it becomes a slow screensaver with the music:
// the camera drifts through the sea after its creatures (or along the station / the hill, wherever you
// are), then into one of your tanks, then back out, each view fading into the next with its name shown
// for a moment. Nothing is played for you: you don't move, catch or earn anything. Any key, click or tap
// ends it and puts you back exactly where you were.
// Tuning: AQ.TUNING.idle. Saved: AQ.State.settings.idleAfter (minutes, 0 = off). Text: idle.* in data/lang/en.js.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Idle = (function () {
  const U = AQ.U, F = () => AQ.Font;
  const ID = { on: false, quiet: 0, poked: false, shot: null, n: 0 };
  const cfg = () => AQ.TUNING.idle;
  const NO_INPUT = { isDown: () => false, wasPressed: () => false, axis: () => ({ x: 0, y: 0 }) };
  ID.CHOICES = [0, 2, 5, 10];                                        // minutes (0 = off); names: settings.idle.<n>
  ID.after = () => {
    const v = AQ.State.settings && AQ.State.settings.idleAfter;
    return ID.CHOICES.indexOf(v) >= 0 ? v : cfg().defaultMinutes;
  };
  ID.cycle = function () {
    const s = (AQ.State.settings = AQ.State.settings || {});
    s.idleAfter = ID.CHOICES[(ID.CHOICES.indexOf(ID.after()) + 1) % ID.CHOICES.length];
    if (AQ.Save) AQ.Save.dirty();
  };

  // anything the player does counts (a mouse that only drifts a pixel or two doesn't)
  let mx = null, my = null;
  const poke = () => { ID.poked = true; };
  if (typeof window !== 'undefined') {
    ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((e) => window.addEventListener(e, poke, { passive: true, capture: true }));
    window.addEventListener('pointermove', (e) => { if (mx != null && Math.hypot(e.clientX - mx, e.clientY - my) > 6) poke(); mx = e.clientX; my = e.clientY; }, { passive: true, capture: true });
  }

  // a calm moment to drift off from: just playing, or looking at a tank (nothing open, nothing held)
  function calmNow(game) {
    if (AQ.Transition.active || (AQ.Crates && AQ.Crates.screen) || (AQ.Touch && AQ.Touch.menuOpen)) return false;
    if (AQ.Dive && AQ.Dive.active()) return false;
    if (AQ.Quests && (AQ.Quests.menu || AQ.Quests.asking || AQ.Quests.confirm)) return false;
    if (game.state === 'play') return !!game.player;
    const A = AQ.Aquarium;
    return game.state === 'aquarium' && A.view === 'tank' && !A.dialog && !A.photo.on && !A.holding && !A.build;
  }
  // once a frame, before everything else. true = this frame's input is used up (the key that woke it)
  ID.watch = function (dt, game) {
    const poked = ID.poked;
    ID.poked = false;
    if (ID.on) { if (poked) { ID.stop(game); return true; } return false; }
    if (poked || !calmNow(game)) { ID.quiet = 0; return false; }
    ID.quiet += dt;
    if (ID.after() > 0 && ID.quiet >= ID.after() * 60) ID.start(game);
    return false;
  };

  // ---------------------------------------------------------------- starting and stopping
  ID.start = function (game) {
    if (ID.on || !game.player) return;
    const A = AQ.Aquarium;
    ID.on = true; ID.quiet = 0; ID.n = 0; ID.poked = false;
    ID.back = { state: game.state, biome: A.biome, returnTo: A.returnTo, camX: A.camX };
    if (game.state === 'aquarium') leaveTank(game);
    next(game);
  };
  ID.stop = function (game) {
    if (!ID.on) return;
    const A = AQ.Aquarium, B = ID.back;
    ID.on = false;
    if (ID.shot && ID.shot.kind === 'tank') leaveTank(game);
    ID.shot = null;
    if (B.state === 'aquarium') { A.open(game, B.returnTo, B.biome); A.scrollTo(B.camX || 0); }
    else game.state = 'play';
    AQ.Camera.snap(game.player, AQ.Scenes.worldOf(game));           // (the camera finds you again)
  };
  function leaveTank(game) {
    const A = AQ.Aquarium;
    A.idleView = false;
    game.state = 'play';
    AQ.FX.list.length = 0;
    A.fish = [];
  }

  // ---------------------------------------------------------------- the views
  // your tanks with creatures in them
  const tanks = () => AQ.Tanks.list().filter((d) => { const t = AQ.State.tanks && AQ.State.tanks[d.id]; return t && (t.creatures || []).length; });
  // creatures out in the sea, near enough to stay alive (not plants)
  const swimmers = (game) => (AQ.Creatures ? AQ.Creatures.list : []).filter((c) => c.def && !c.def.is_plant && Math.abs(c.x - game.player.x) < cfg().seaRange);
  function next(game) {
    const T = tanks(), sea = game.scene === 'world', fishes = sea ? swimmers(game) : [];
    const wantTank = T.length && (ID.n % 2 === 1 || (sea && !fishes.length && Math.random() < 0.5));
    if (ID.shot && ID.shot.kind === 'tank') leaveTank(game);
    ID.n++;
    if (wantTank) {
      const last = ID.shot && ID.shot.tank, pick = T.length > 1 ? T.filter((d) => d.id !== last) : T, d = pick[Math.floor(Math.random() * pick.length)];
      const A = AQ.Aquarium;
      A.open(game, 'play', d.id);
      A.idleView = true;
      A.scrollTo(0);
      ID.shot = { kind: 'tank', tank: d.id, t: 0, len: cfg().tankSeconds, name: d.name, dir: 1 };
      return;
    }
    const cam = AQ.Camera, P = game.player;
    const S = { kind: 'scene', t: 0, len: cfg().sceneSeconds, x: P.x, y: P.y, vx: (Math.random() < 0.5 ? -1 : 1) * cfg().driftSpeed };
    if (sea) {
      const c = fishes[Math.floor(Math.random() * fishes.length)];
      if (c) { S.follow = c; S.x = c.x; S.y = c.y; }
      else {                                                       // no one about: somewhere under water nearby
        const W = AQ.World;
        for (let k = 0; k < 40; k++) {
          const x = P.x + (Math.random() - 0.5) * 2 * cfg().seaRange, y = W.sea + 20 + Math.random() * 140;
          if (W.water(x, y) && W.water(x, y + 30)) { S.x = x; S.y = y; break; }
        }
      }
      const b = AQ.World.biomeAt(S.x, S.y);
      S.name = b ? b.name : '';
    } else S.name = AQ.t(`music.${game.scene}`);
    cam.x = S.x; cam.y = S.y; cam.clamp(AQ.Scenes.worldOf(game));
    ID.shot = S;
  }
  // this frame of idle mode (in place of the usual update; the world keeps living)
  ID.tick = function (dt, game) {
    const S = ID.shot;
    if (!S) return;
    S.t += dt;
    AQ.Clock.update(dt);
    if (S.kind === 'tank') {
      const A = AQ.Aquarium;
      if (game.state !== 'aquarium') { next(game); return; }
      A.update(dt, game);                                          // (A.idleView: the creatures live, nothing else)
      const max = A.maxScroll ? A.maxScroll() : 0;                 // a bigger tank: look slowly along it
      if (max > 0) { const x = A.camX + S.dir * cfg().driftSpeed * 0.6 * dt; if (x <= 0 || x >= max) S.dir *= -1; A.scrollTo(U.clamp(x, 0, max)); }
    } else {
      AQ.Scenes.cur(game).update(dt, game, NO_INPUT);
      const cam = AQ.Camera, sea = game.scene === 'world';
      if (S.follow && AQ.Creatures.list.indexOf(S.follow) < 0) S.follow = null;   // it swam off (or away)
      if (S.follow) { S.x = S.follow.x; S.y = S.follow.y; }
      else S.x += S.vx * dt;
      const k = 1 - Math.exp(-cfg().ease * dt);
      cam.x += (S.x - cam.x) * k; cam.y += (S.y - cam.y) * k;
      const before = cam.x, Wd = AQ.Scenes.worldOf(game);
      cam.clamp(Wd);
      if (!S.follow && cam.x !== before) { S.vx = -S.vx; S.x = cam.x; }      // (the end of the building / the hill: drift back)
      if (sea) AQ.Terrain.update(dt, cam);
    }
    if (S.t >= S.len) next(game);
  };

  // ---------------------------------------------------------------- drawing: the fades and the view's name
  ID.draw = function (g) {
    const S = ID.shot;
    if (!ID.on || !S) return;
    const f = cfg().fadeSeconds, a = Math.max(0, 1 - Math.min(S.t, S.len - S.t) / f);
    if (a > 0) { g.fillStyle = `rgba(2,6,14,${a.toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
    const nameA = Math.max(0, Math.min(1, (S.t - f) / 1, (cfg().nameSeconds + f - S.t) / 1.5));
    if (nameA > 0 && S.name) { g.globalAlpha = nameA * 0.9; F().draw(g, String(S.name).toUpperCase(), 8, 164, '#e8f6ff', { shadow: 'rgba(2,8,18,0.7)', max: 200 }); g.globalAlpha = 1; }
    const hintA = Math.max(0, Math.min(1, (cfg().hintSeconds - (ID.n === 1 ? S.t : 99)) / 1.5));
    if (hintA > 0) { g.globalAlpha = hintA * 0.8; F().draw(g, AQ.t('idle.hint'), 312, 164, '#9fc4d8', { align: 'right', shadow: 'rgba(2,8,18,0.7)', max: 150 }); g.globalAlpha = 1; }
  };
  return ID;
})();
