// Reasons to come back (all kind, nothing ever lost):
//   - DIVE DAYS: each real day you play counts once. Every few dive days gives a crate. Days you miss
//     cost nothing (it's a running total, not a streak that breaks).
//   - SIZES: every catch has a size in cm. A new personal best per species gets a toast and shows in the
//     log entry. Now and then a GIANT turns up.
//   - BIOME PROGRESS: a new species tells you how many are left in its biome when only a few remain, and
//     the last one gets a big moment (the biome badge already brings its crate).
//   - CHAIN REWARDS: every chainPanesEvery catch chain links (src/juice.js) drops a few glass panes.
// Saved: AQ.State.retention = { days, lastDay, best: { id: cm } } (numbers and ids only).
// Tuning: AQ.TUNING.retention. Text: retain.* in data/lang/en.js.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Retention = (function () {
  const U = AQ.U, R = U.R;
  const RT = { checkT: 0 };
  const cfg = () => AQ.TUNING.retention;
  const st = () => {
    const s = AQ.State.retention = AQ.State.retention && typeof AQ.State.retention === 'object' ? AQ.State.retention : {};
    if (typeof s.days !== 'number') s.days = 0;
    if (!s.best || typeof s.best !== 'object') s.best = {};
    return s;
  };
  RT.state = st;
  const today = () => (AQ.Daily ? AQ.Daily.today() : Math.floor(Date.now() / 86400000));

  // ---------------------------------------------------------------- dive days
  RT.update = function (dt, game) {
    if (!cfg().enabled || !game.player || game.state !== 'play' || (AQ.Idle && AQ.Idle.on)) return;
    RT.checkT -= dt;
    if (RT.checkT > 0) return;
    RT.checkT = 5;
    const s = st(), d = today();
    if (s.lastDay === d) return;
    s.lastDay = d; s.days++;
    if (AQ.Save) AQ.Save.dirty();
    const every = cfg().crateEveryDays, left = every - (s.days % every);
    if (s.days > 1 && s.days % every === 0 && AQ.Crates) {
      AQ.Crates.give(1);
      AQ.HUD.toast(AQ.t('retain.dayCrate', { n: s.days }), '#ffd8a0', 6);
    } else if (s.days > 1) {
      AQ.HUD.toast(AQ.t('retain.day', { n: s.days }), '#ffe8b0', 4);
      AQ.HUD.toast(AQ.t('retain.dayNext', { n: left === every ? every : left }), '#cfe8ff', 5);
    }
  };

  // ---------------------------------------------------------------- sizes
  const BASE = { tiny: 4, small: 9, medium: 18, mediumlong: 24, tall: 20, wide: 22, large: 34, widelarge: 50, huge: 80 };
  RT.baseCm = (def) => (def.size_cm || BASE[def.sprite_size] || 12);
  // a size for one catch: most land near the usual size, a few are small or big, and rarely a giant
  RT.rollSize = function (def) {
    const C = cfg(), base = RT.baseCm(def);
    let k = 1 + (R() + R() + R() - 1.5) * C.sizeSpread;            // a soft bell curve
    const giant = R.chance(C.giantChance);
    if (giant) k = R.range(C.giant[0], C.giant[1]);
    const cm = Math.round(base * k * 10) / 10;
    return { cm, giant };
  };
  RT.best = (id) => st().best[id] || 0;
  RT.fmt = (cm) => (cm >= 10 ? String(Math.round(cm)) : cm.toFixed(1));

  // a catch: its size (with a best-ever toast) and the biome's progress. Called from src/catching.js.
  RT.caught = function (def, x, y, isNew) {
    if (!cfg().enabled) return;
    const s = st(), roll = RT.rollSize(def), was = s.best[def.id] || 0;
    if (roll.cm > was) { s.best[def.id] = roll.cm; if (AQ.Save) AQ.Save.dirty(); }
    const size = RT.fmt(roll.cm);
    if (roll.giant) {
      AQ.FX.pop(x, y - 26, AQ.t('retain.giant'), '#ff9de2', 1.6);
      if (AQ.Juice) AQ.Juice.kick(0.35);
    }
    if (!isNew && roll.cm > was) AQ.HUD.toast(AQ.t('retain.newBest', { name: def.name, size }), '#9ff3ff', 4);
    else if (!isNew) AQ.FX.text(x, y + 6, AQ.t('retain.size', { size }), '#cdf6ff');
    if (isNew) biomeProgress(def, x, y);
  };
  RT.harvested = function (def, x, y, isNew) { if (cfg().enabled && isNew) biomeProgress(def, x, y); };

  // ---------------------------------------------------------------- biome progress
  function biomeProgress(def, x, y) {
    if (cfg().skipBiomes.indexOf(def.biome) >= 0) return;          // (falling stars: not a place you can finish)
    const all = AQ.data.creatures.filter((d) => d.biome === def.biome);
    const left = all.filter((d) => !AQ.Collection.has(d.id)).length;
    const name = AQ.t(`biome.${def.biome}.name`);
    if (left === 0 && all.length > 1) {
      AQ.FX.pop(x, y - 34, AQ.t('retain.biomeDone', { biome: name }), '#ffe36b', 2.4);
      AQ.FX.confetti(x, y, 30, ['#ffe36b', '#ff9de2', '#9ff3ff', '#b8ff9f', '#ffffff']);
      AQ.FX.ring(x, y, '#ffe36b', 34, 0.6);
      if (AQ.Juice) { AQ.Juice.kick(0.7); AQ.Juice.hold(0.18); }
      AQ.Audio.play('catch_rare', { delay: 0.5 });
      AQ.HUD.toast(AQ.t('retain.biomeDone', { biome: name }), '#ffe36b', 6);
    } else if (left > 0 && left <= cfg().almostLeft) {
      AQ.HUD.toast(AQ.t('retain.almost', { n: left, biome: name }), '#ffe8b0', 5);
    }
  }

  // ---------------------------------------------------------------- chain rewards
  RT.chain = function (n, x, y) {
    const C = cfg();
    if (!C.enabled || !AQ.Panes || n < C.chainPanesEvery || n % C.chainPanesEvery) return;
    const p = C.chainPanes + Math.floor(n / C.chainPanesEvery) - 1;
    AQ.Panes.add(p);
    AQ.FX.pop(x, y - 42, AQ.t('retain.chainPanes', { n: p }), '#9ff3ff', 1.8);
    AQ.HUD.toast(AQ.t('retain.chainPanesToast', { n: p }), '#9ff3ff', 4);
  };

  RT.newGame = () => { AQ.State.retention = { days: 0, best: {} }; };
  return RT;
})();
