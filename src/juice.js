// Game feel ("juice"): a soft camera shake, hit-stop (the world holds still for a blink on a catch),
// ring bursts and confetti, catch chains and the HUD counter's bump. Tuning: AQ.TUNING.juice.
// Gentle on purpose: REDUCE FLASHING turns the shake and the white flash ring off.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Juice = (function () {
  const U = AQ.U, R = U.R;
  const J = { trauma: 0, stop: 0, t: 0, bump: 0, chain: 0, chainT: 0 };
  const T = () => AQ.TUNING.juice || {};
  const on = () => T().enabled !== false;

  // camera shake: strength adds up (0-1), the offset is strength squared (small kicks stay small)
  J.kick = function (k) {
    if (!on() || T().shake === false || U.calm()) return;
    J.trauma = Math.min(1, J.trauma + (k || 0));
  };
  // hit-stop: the world (creatures, the player) holds still this long; the interface keeps moving
  J.hold = function (s) { if (on()) J.stop = Math.max(J.stop, s || 0); };
  J.frozen = () => J.stop > 0;

  J.update = function (dt) {
    J.t += dt;
    if (J.stop > 0) J.stop = Math.max(0, J.stop - dt);
    J.trauma = Math.max(0, J.trauma - (T().shakeDecay || 1.8) * dt);
    if (J.bump > 0) J.bump = Math.max(0, J.bump - dt);
    if (J.chainT > 0) { J.chainT -= dt; if (J.chainT <= 0) J.chain = 0; }
    const cam = AQ.Camera;
    if (!cam) return;
    if (J.trauma > 0) {
      const s = J.trauma * J.trauma * (T().shakeMax || 3), t = J.t * 38;
      // smooth wobble (two sines each axis) instead of white noise: reads as a bump, not a glitch
      cam.ox = Math.round(s * (Math.sin(t * 1.0) * 0.6 + Math.sin(t * 2.3 + 1.7) * 0.4));
      cam.oy = Math.round(s * (Math.sin(t * 1.3 + 0.5) * 0.6 + Math.sin(t * 2.9 + 3.1) * 0.4));
    } else { cam.ox = 0; cam.oy = 0; }
  };

  // the HUD counter jumps; 0..1 (1 = just bumped)
  J.bumpK = () => (T().bumpSeconds ? J.bump / T().bumpSeconds : 0);
  J.bumpOffset = function () {
    const k = J.bumpK();
    if (k <= 0) return 0;
    const p = 1 - k;                                                   // 0 -> 1 over the bump
    return -Math.round(Math.sin(p * Math.PI) * 3 * k * 1.4);
  };

  // a catch: how it feels. Returns the chain link (1 = no chain yet).
  J.caught = function (x, y, opts) {
    opts = opts || {};
    const C = T(), FX = AQ.FX;
    J.chain = J.chainT > 0 ? J.chain + 1 : 1;
    J.chainT = C.chainSeconds || 6;
    const big = opts.rare || opts.isNew;
    J.hold(opts.rare ? C.hitStop.rare : opts.isNew ? C.hitStop.catchNew : C.hitStop.catch);
    J.kick(opts.rare ? C.kick.rare : opts.isNew ? C.kick.catchNew : C.kick.catch);
    FX.ring(x, y, big ? '#ffe36b' : '#e8fbff', big ? 22 : 14);
    if (!U.calm()) FX.ring(x, y, 'rgba(255,255,255,0.9)', big ? 10 : 7, 0.18);   // a quick white flash at the middle
    FX.confetti(x, y, big ? 18 : 8, opts.rare ? ['#ffe36b', '#ff9de2', '#9ff3ff', '#b8ff9f'] : ['#fff7c2', '#ffe36b', '#cdf6ff']);
    for (let i = 0; i < (big ? 6 : 3); i++) FX.bubble(x + R.range(-4, 4), y + R.range(-3, 3), R.chance(0.5));
    if (opts.isNew) J.bump = C.bumpSeconds || 0.5;
    if (J.chain >= 2) FX.pop(x, y - 18, AQ.t('catch.chain', { n: J.chain }), J.chain >= 4 ? '#ff9de2' : '#9ff3ff', 1.4);
    return J.chain;
  };
  J.chainPitch = () => Math.min(Math.max(0, J.chain - 1), T().chainMaxPitch || 7);

  J.reset = function () { J.trauma = 0; J.stop = 0; J.bump = 0; J.chain = 0; J.chainT = 0; if (AQ.Camera) { AQ.Camera.ox = 0; AQ.Camera.oy = 0; } };

  return J;
})();
