// SOUND settings panel (title screen + pause menu) and the SOUND TEST screen.
//   AQ.SoundUI     MUSIC / EFFECTS volume, MUTE, a way into the sound test. Saved with the game.
//   AQ.SoundTest   every effect, ambience bed and music piece, each playable (state 'soundtest').
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.SoundUI = (function () {
  const F = () => AQ.Font, A = AQ.Audio;
  // The SETTINGS panel (title screen + pause menu), in tabs: SOUND, OPTIONS, TOUCH. Everything is saved
  // with the game (AQ.State.settings / the audio settings).
  const S = { sel: 0, ui: [], tab: 'sound' };
  const BOX = { x: 52, y: 12, w: 216, h: 164 };
  const TABS = ['sound', 'options', 'touch'];                      // labels: settings.tab.<id>
  const set = () => (AQ.State.settings = AQ.State.settings || {});
  const touchMode = () => set().touchControls || 'auto';
  // the rows of each tab: bar (a volume), btn (a toggle / cycle, `value` is its label), wide (an action)
  function rows() {
    const st = A.settings();
    if (S.tab === 'sound') return [
      { id: 'music', kind: 'bar', label: AQ.t('settings.music'), bar: st.music }, { id: 'sfx', kind: 'bar', label: AQ.t('settings.effects'), bar: st.sfx },
      { id: 'mute', kind: 'btn', label: AQ.t('settings.mute'), value: AQ.t(st.mute ? 'settings.muted' : 'settings.soundOn'), warn: st.mute },
      { id: 'delta', kind: 'btn', label: AQ.t('settings.delta'), value: AQ.t(`settings.delta.${AQ.Delta.frequency()}`), cycle: true },   // how often songs play
      { id: 'titles', kind: 'btn', label: AQ.t('settings.songTitles'), value: AQ.t(AQ.Delta.titlesOn() ? 'settings.on' : 'settings.off'), on: AQ.Delta.titlesOn(), toggle: true },   // NOW PLAYING
      { id: 'ataraxia', kind: 'btn', label: AQ.t('settings.ataraxia'), value: AQ.t(AQ.Delta.ataraxiaOn() ? 'settings.on' : 'settings.off'), on: AQ.Delta.ataraxiaOn(), toggle: true },
      { id: 'test', kind: 'wide', value: AQ.t('settings.soundTest') }];
    if (S.tab === 'options') return [
      { id: 'hints', kind: 'btn', label: AQ.t('settings.tips'), value: AQ.t(!AQ.Tips || AQ.Tips.hintsOn() ? 'settings.hintsOn' : 'settings.hintsOff'), on: !AQ.Tips || AQ.Tips.hintsOn(), toggle: true },
      { id: 'resettips', kind: 'btn', label: AQ.t('settings.seeAgain'), value: AQ.t(S.resetDone > 0 ? 'settings.tipsReset' : 'settings.resetTips') },
      ...(AQ.Quests && AQ.Quests.enabled() ? [{ id: 'requests', kind: 'btn', label: AQ.t('settings.requests'), value: AQ.t(AQ.Quests.on() ? 'settings.on' : 'settings.off'), on: AQ.Quests.on(), toggle: true }] : []),   // station requests on / off
      { id: 'nudges', kind: 'btn', label: AQ.t('settings.nudges'), value: AQ.t(AQ.Nudges && AQ.Nudges.playerOn() ? 'settings.on' : 'settings.off'), on: !!AQ.Nudges && AQ.Nudges.playerOn(), off: !AQ.Nudges, toggle: true },
      { id: 'reminders', kind: 'btn', label: AQ.t('settings.backupReminders'), value: AQ.t(AQ.SaveFile && AQ.SaveFile.remindersOn() ? 'settings.on' : 'settings.off'), on: !!AQ.SaveFile && AQ.SaveFile.remindersOn(), toggle: true },
      { id: 'autograd', kind: 'btn', label: AQ.t('settings.autoGraduate'), value: AQ.t(set().autoGraduate ? 'settings.on' : 'settings.off'), on: !!set().autoGraduate, toggle: true },
      { id: 'graphics', kind: 'btn', label: AQ.t('settings.graphics'), value: AQ.t(AQ.Gfx && AQ.Gfx.supported === false ? 'settings.gfx.unavailable' : `settings.gfx.${AQ.Gfx ? AQ.Gfx.level() : 'classic'}`), off: !AQ.Gfx || AQ.Gfx.supported === false || !AQ.TUNING.graphics.enabled, cycle: true },   // HIGH / MEDIUM / LOW / CLASSIC
      { id: 'flashing', kind: 'btn', label: AQ.t('settings.flashing'), value: AQ.t(AQ.U.calm() ? 'settings.reduced' : 'settings.normal'), on: AQ.U.calm(), cycle: true },
      ...(AQ.Seasons && AQ.Seasons.on() ? [{ id: 'seasons', kind: 'btn', label: AQ.t('settings.seasons'), value: AQ.Seasons.paused() ? AQ.t('settings.seasons.paused', { season: AQ.t(`season.${AQ.Seasons.id()}`) }) : AQ.t('settings.seasons.flowing'), on: !AQ.Seasons.paused(), toggle: true }] : []),   // stay in one season
      ...(AQ.Idle ? [{ id: 'idle', kind: 'btn', label: AQ.t('settings.idle'), value: AQ.t(`settings.idle.${AQ.Idle.after()}`), on: AQ.Idle.after() > 0, cycle: true }] : []),   // idle mode: after how long
      { id: 'lowfx', kind: 'btn', label: AQ.t('settings.lowEffects'), value: AQ.t(AQ.U.lowFx() ? 'settings.on' : 'settings.off'), on: AQ.U.lowFx(), toggle: true },   // for slow phones
      { id: 'language', kind: 'btn', label: AQ.t('settings.language'), value: AQ.Lang.name(AQ.Lang.code), off: AQ.Lang.available().length < 2, cycle: true }];
    return [
      { id: 'touchmode', kind: 'btn', label: AQ.t('settings.touchControls'), value: AQ.t(`settings.touch.${touchMode()}`), cycle: true },
      { id: 'swap', kind: 'btn', label: AQ.t('settings.sides'), value: AQ.t(set().swapSides ? 'settings.swapped' : 'settings.normal'), on: !!set().swapSides, cycle: true },
      { id: 'csize', kind: 'btn', label: AQ.t('settings.controlSize'), value: AQ.t(`settings.size.${AQ.Touch ? AQ.Touch.sizeName() : 'medium'}`), cycle: true },
      // (iPhones and some browsers can't vibrate: the row says so and does nothing)
      { id: 'vibe', kind: 'btn', label: AQ.t('settings.vibration'), value: AQ.t(!AQ.Touch || !AQ.Touch.canVibrate() ? 'settings.vibration.none' : AQ.Touch.vibrateOn() ? 'settings.on' : 'settings.off'), on: !!AQ.Touch && AQ.Touch.canVibrate() && AQ.Touch.vibrateOn(), off: !AQ.Touch || !AQ.Touch.canVibrate(), toggle: AQ.Touch && AQ.Touch.canVibrate() },
      { id: 'touchtest', kind: 'wide', value: AQ.t('settings.touchTest') }];
  }
  const order = () => ['tabs'].concat(rows().map((r) => r.id), ['back']);
  S.open = function () { S.sel = 0; };
  function layout() {
    const ui = [];
    TABS.forEach((id, i) => ui.push({ id: 'tab:' + id, row: 'tabs', x: BOX.x + 10 + i * 66, y: BOX.y + 14, w: 64, h: 11, label: AQ.t(`settings.tab.${id}`), on: S.tab === id }));
    const list = rows(), step = Math.min(15, Math.floor((BOX.h - 22 - 37) / list.length));   // squeeze a little when a tab has many rows
    list.forEach((r, i) => {
      const y = BOX.y + 34 + i * step;
      if (r.kind === 'bar') {
        ui.push({ id: r.id + '-', row: r.id, x: 146, y, w: 10, h: 9, label: '-' });
        ui.push({ id: r.id + '+', row: r.id, x: 224, y, w: 10, h: 9, label: '+' });
        ui.push({ id: r.id + 'bar', row: r.id, x: 159, y, w: 62, h: 9, bar: r.bar });
      } else if (r.kind === 'wide') ui.push({ id: r.id, row: r.id, x: 110, y, w: 100, h: 11, label: r.value });
      else ui.push({ id: r.id, row: r.id, x: 146, y, w: 106, h: Math.min(10, step - 1), label: r.value, warn: r.warn, on2: r.on, off: r.off, toggle: r.toggle, cycle: r.cycle });
      if (r.label != null) ui.push({ id: 'label:' + r.id, row: r.id, label: r.label, y, text: true });   // (a wide button has no label)
    });
    ui.push({ id: 'back', row: 'back', x: 110, y: BOX.y + BOX.h - 22, w: 100, h: 11, label: AQ.t('ui.back') });
    return ui;
  }
  function nudge(row, dir) {
    if (row === 'tabs') { const i = TABS.indexOf(S.tab); S.tab = TABS[(i + dir + TABS.length) % TABS.length]; A.play('menu_move'); return; }
    if (row === 'delta') { const F = AQ.Delta.FREQS; AQ.Delta.setFrequency(F[Math.max(0, Math.min(F.length - 1, F.indexOf(AQ.Delta.frequency()) + dir))]); A.play('menu_move'); return; }   // (stops at OFF / ALWAYS)
    if (row !== 'music' && row !== 'sfx') return;
    A.setVolume(row, A.settings()[row] + dir * 0.1);
    A.play('menu_move');
  }
  function activate(id, game, onBack, onTest) {
    const dirty = () => { A.play('menu_select'); AQ.Save && AQ.Save.dirty(); };
    if (id.startsWith('tab:')) { S.tab = id.slice(4); A.play('menu_move'); }
    else if (id === 'mute') { A.toggleMute(); A.play('menu_select'); }
    else if (id === 'delta') { const F = AQ.Delta.FREQS; AQ.Delta.setFrequency(F[(F.indexOf(AQ.Delta.frequency()) + 1) % F.length]); A.play('menu_select'); }
    else if (id === 'titles') { AQ.Delta.setTitles(!AQ.Delta.titlesOn()); A.play('menu_select'); }
    else if (id === 'ataraxia') { AQ.Delta.setAtaraxia(!AQ.Delta.ataraxiaOn()); if (AQ.Music.layers) AQ.Music.layers(2); A.play('menu_select'); }
    else if (id === 'hints') { AQ.Tips.setHints(!AQ.Tips.hintsOn()); dirty(); }
    else if (id === 'flashing') { set().reduceFlashing = !AQ.U.calm(); dirty(); }
    else if (id === 'graphics' && AQ.Gfx && AQ.Gfx.supported !== false && AQ.TUNING.graphics.enabled) { const L = AQ.Gfx.LEVELS, i = L.indexOf(AQ.Gfx.level()); AQ.Gfx.choose(L[(i + 1) % L.length], true); dirty(); }   // your choice: always kept
    else if (id === 'lowfx') { set().lowEffects = !AQ.U.lowFx(); dirty(); }
    else if (id === 'idle' && AQ.Idle) { AQ.Idle.cycle(); dirty(); }
    else if (id === 'seasons' && AQ.Seasons) { AQ.Seasons.setPaused(!AQ.Seasons.paused()); dirty(); }   // pause the seasons / let them flow
    else if (id === 'nudges' && AQ.Nudges) { set().nudges = !AQ.Nudges.playerOn(); if (!set().nudges) AQ.Nudges.cur = null; dirty(); }   // friendly nudges on / off (saved)
    else if (id === 'requests' && AQ.Quests) { AQ.Quests.setOn(!AQ.Quests.on()); dirty(); }   // station requests on / off (saved; resumes where it was)
    else if (id === 'reminders') { set().backupReminders = !(AQ.SaveFile && AQ.SaveFile.remindersOn()); dirty(); }   // backup reminders on / off
    else if (id === 'autograd') { set().autoGraduate = !set().autoGraduate; dirty(); if (set().autoGraduate && AQ.Breeding) AQ.Breeding.autoGraduate(); }   // grown babies go home by themselves
    else if (id === 'language') {                 // the next language that exists (only the ones with a file)
      const list = AQ.Lang.available(), next = list[(list.indexOf(AQ.Lang.code) + 1) % list.length];
      if (list.length > 1) { set().language = AQ.Lang.set(next); dirty(); }
    }
    else if (id === 'resettips') { AQ.Tips.reset(); S.resetDone = 2; dirty(); }
    else if (id === 'touchmode') { const m = ['auto', 'on', 'off'], i = m.indexOf(touchMode()); set().touchControls = m[(i + 1) % 3]; if (AQ.Touch) AQ.Touch.refresh(); dirty(); }
    else if (id === 'swap') { set().swapSides = !set().swapSides; dirty(); }
    else if (id === 'csize') { const m = Object.keys(AQ.TUNING.touch.sizes), i = m.indexOf(AQ.Touch.sizeName()); set().controlSize = m[(i + 1) % m.length]; dirty(); }   // small / medium / large
    else if (id === 'vibe') { if (AQ.Touch.canVibrate()) { set().vibration = !AQ.Touch.vibrateOn(); dirty(); if (set().vibration) AQ.Touch.buzz('catch'); } }
    else if (id === 'touchtest' && AQ.TouchTest) { A.play('menu_select'); AQ.TouchTest.open(game, game.state === 'title' ? 'title' : 'pause'); }
    else if (S.activateExtra && S.activateExtra(id, game, dirty)) { /* handled by a later addition */ }
    else if (id === 'test') { A.play('menu_select'); onTest(); }
    else if (id === 'back') { A.play('menu_select'); AQ.Save && AQ.Save.save(game); onBack(); }
    else if (/[-+]$/.test(id)) nudge(id.slice(0, -1), id.endsWith('+') ? 1 : -1);
  }
  // returns nothing; calls onBack() / onTest() when the player leaves the panel
  S.update = function (game, onBack, onTest) {
    const I = AQ.Input, m = I.mouse;
    S.resetDone = Math.max(0, (S.resetDone || 0) - 1 / 60);
    S.ui = layout();
    const ord = order();
    if (S.sel >= ord.length) S.sel = ord.length - 1;
    if (I.rawPressed('Escape')) { AQ.Save && AQ.Save.save(game); A.play('menu_select'); onBack(); return; }
    if (I.rawPressed('ArrowUp', 'KeyW')) { S.sel = (S.sel + ord.length - 1) % ord.length; A.play('menu_move'); }
    if (I.rawPressed('ArrowDown', 'KeyS')) { S.sel = (S.sel + 1) % ord.length; A.play('menu_move'); }
    if (I.rawPressed('ArrowLeft', 'KeyA')) nudge(ord[S.sel], -1);
    if (I.rawPressed('ArrowRight', 'KeyD')) nudge(ord[S.sel], 1);
    S.hover = S.ui.find((r) => !r.text && m.x >= r.x && m.y >= r.y && m.x < r.x + r.w && m.y < r.y + r.h);
    if (S.hover && (m.x !== S.mx || m.y !== S.my)) S.sel = Math.max(0, ord.indexOf(S.hover.row));
    S.mx = m.x; S.my = m.y;
    // a volume bar can be dragged too (handy with a finger)
    if (S.barDrag && m.down[0]) { const r = S.ui.find((u) => u.id === S.barDrag); if (r) { const v = Math.round(AQ.U.clamp((m.x - r.x + 3) / r.w, 0, 1) * 10) / 10; if (v !== A.settings()[r.row]) { A.setVolume(r.row, v); A.play('menu_move'); } } }
    else S.barDrag = null;
    if (m.pressed[0] && S.hover) {
      if (S.hover.bar != null) { A.setVolume(S.hover.row, (m.x - S.hover.x + 3) / S.hover.w); A.play('menu_move'); S.barDrag = S.hover.id; }
      else activate(S.hover.id, game, onBack, onTest);
    } else if (I.rawPressed('Enter', 'Space')) {
      const row = ord[S.sel];
      if (row === 'tabs') nudge('tabs', 1);
      else if (row !== 'music' && row !== 'sfx') activate(row, game, onBack, onTest);
    }
  };
  S.draw = function (g) {
    const st = A.settings(), ord = order(), selRow = ord[S.sel];
    AQ.Kit.enter(g, 'settings'); AQ.Kit.rise(g);
    AQ.Kit.panel(g, BOX, { edge: '#4fb8c8', title: AQ.t('settings.title'), titleColor: '#6ef0ef' });
    g.fillStyle = 'rgba(110,240,239,0.25)'; g.fillRect(BOX.x + 8, BOX.y + 28, BOX.w - 16, 1);
    for (const r of S.ui) {
      if (r.text) { F().draw(g, r.label, 66, r.y + ((rows().find((x) => x.id === r.row) || {}).kind === 'bar' ? 2 : 3), selRow === r.row ? '#ffffff' : '#9fd3ee', { shadow: false, max: (S.ui.find((u) => u.row === r.row && !u.text) || { x: 146 }).x - 70 }); continue; }
      if (r.bar != null) {
        for (let i = 0; i < 10; i++) { g.fillStyle = i < Math.round(r.bar * 10) ? (st.mute ? '#5f7a8c' : '#6ef0ef') : '#16334a'; g.fillRect(r.x + i * 6 + 1, r.y + 2, 5, 5); }
        F().draw(g, AQ.t('ui.percent', { n: Math.round(r.bar * 100) }), 258, r.y + 2, '#c3dfec', { align: 'right', shadow: false });
      } else if (r.row === 'tabs') AQ.Aquarium.button(g, r, S.hover === r || (selRow === 'tabs' && r.on));   // the open tab is lit
      else if (r.toggle) {                          // on / off: a switch, and the word beside it
        AQ.Kit.button(g, Object.assign({}, r, { label: '' }), S.hover === r || selRow === r.row);
        AQ.Kit.toggle(g, r.x + 4, r.y + Math.floor((r.h - 7) / 2), r.on2, r.off);
        F().draw(g, r.label, r.x + 18 + (r.w - 20) / 2, r.y + Math.floor((r.h - 5) / 2), r.off ? '#5f7a8c' : r.on2 ? '#e8fbff' : '#8fb0c4', { align: 'center', shadow: false, max: r.w - 22 });
      } else {                                       // a choice that steps on with each click (< >), or an action
        AQ.Kit.button(g, Object.assign({}, r, { on: false }), S.hover === r || selRow === r.row);   // (lit = picked; the ring shows it)
        if (r.cycle && !r.off) AQ.Kit.cycle(g, r);
      }
    }
    if (selRow !== 'tabs' && selRow !== 'back') { const r = S.ui.find((u) => u.text && u.row === selRow); if (r) F().draw(g, '>', 59, r.y + 3, '#6ef0ef', { shadow: false }); }
    const foot = S.tab === 'sound' ? AQ.t('settings.foot.sound', { key: AQ.Keys.name('mute') }) : S.tab === 'touch' ? AQ.t(AQ.Touch && AQ.Touch.active() ? 'settings.foot.touchOn' : 'settings.foot.touchOff') : AQ.t('settings.foot.saved');
    F().draw(g, foot, 160, BOX.y + BOX.h - 8, '#7fa4ba', { align: 'center', shadow: false, max: BOX.w - 8 });
    AQ.Kit.leave(g);
  };
  return S;
})();

AQ.SoundTest = (function () {
  const F = () => AQ.Font, A = AQ.Audio;
  const T = { tab: 0, sel: 0, ui: [], from: 'title' };
  // (the hydrophone's sounds have their own tab: they're sfx with group 'hydro', and playing one also shows
  // the ripple the game draws for it, since every hydrophone sound is also seen)
  // (the station requests' sounds have a tab only while requests are on: when they're off, nothing about
  // them plays anywhere)
  const ALL_TABS = [['sfx', 'soundtest.effects'], ['amb', 'soundtest.ambience'], ['music', 'soundtest.ataraxia'], ['delta', 'soundtest.delta'], ['hydro', 'soundtest.hydro'], ['badges', 'soundtest.badges'], ['requests', 'soundtest.requests']];
  const tabs = () => ALL_TABS.filter(([k]) => k !== 'requests' || (AQ.Quests && AQ.Quests.on()));
  let TABS = tabs();
  const OWN_TAB = ['hydro', 'badges', 'requests'];                 // sfx groups with a tab of their own
  const PREV = { x: 160, y: 126 };                                 // where the ripple preview plays (hydrophone tab)
  T.ripples = []; T.pulses = [];
  const COLS = 4, CW = 76, CH = 8, STEP = 9, X0 = 8, Y0 = 28;
  const cols = () => (TABS[T.tab] && TABS[T.tab][0] === 'delta' ? 2 : COLS);   // songs: two wide columns (title + length)
  const cw = () => (cols() === 2 ? CW * 2 + 2 : CW);

  T.open = function (game, from) {
    T.from = from; T.prevState = game.state; T.sel = 0;
    game.state = 'soundtest';
  };
  function items() {
    TABS = tabs(); if (T.tab >= TABS.length) T.tab = 0;
    const kind = TABS[T.tab][0];
    if (kind === 'delta') return AQ.Delta.all().map((s) => ({ id: s.id, song: true, key: 'song:' + s.id, label: AQ.t('soundtest.songItem', { title: AQ.Delta.title(s), len: AQ.Delta.clock(AQ.Delta.length(s)) }) }));
    if (kind === 'music') return AQ.Music.catalog().map((p) => ({ id: p.id, label: p.label, stinger: p.stinger, key: 'music:' + p.id.split(':')[0] }));
    const list = OWN_TAB.indexOf(kind) >= 0 ? A.list('sfx').filter((s) => s.group === kind) : A.list(kind).filter((s) => kind !== 'sfx' || OWN_TAB.indexOf(s.group) < 0);
    if (kind === 'sfx') {
      const order = [];
      list.forEach((s) => { if (order.indexOf(s.group) < 0) order.push(s.group); });
      list.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
    }
    return list.map((s) => ({ id: kind === 'amb' ? s.bed : s.id, label: s.label, key: s.id, ripple: s.ripple }));
  }
  function layout() {
    TABS = tabs();
    const tw = Math.floor(305 / TABS.length);                      // (the tabs share the row: a 6th one makes them a little narrower)
    const ui = TABS.map(([, name], i) => ({ id: 'tab', i, x: 8 + i * tw, y: 14, w: tw - 2, h: 10, label: AQ.t(name), on: i === T.tab }));
    ui.push({ id: 'back', x: 270, y: 2, w: 46, h: 10, label: AQ.t('ui.back') });
    const list = items(), tight = Math.ceil(list.length / cols()) * STEP > 130;   // a long list: rows a pixel closer, clear of the line below
    list.forEach((it, i) => ui.push({ id: 'item', i, it, x: X0 + (i % cols()) * (cw() + 2), y: Y0 + Math.floor(i / cols()) * (tight ? STEP - 1 : STEP), w: cw(), h: tight ? CH - 1 : CH, label: it.label }));
    if (TABS[T.tab][0] === 'delta' && AQ.Delta.playing()) ui.push({ id: 'stopsong', x: 270, y: 146, w: 42, h: 10, label: AQ.t('soundtest.stop') });
    // a sound with a recording: hear the recording or the built-in (generated) one, to compare
    const k = TABS[T.tab][0], sel = items()[T.sel];
    if (k !== 'amb' && k !== 'music' && k !== 'delta' && sel && A.hasRecording(sel.key)) ui.push({ id: 'hear', x: 226, y: 160, w: 86, h: 10, label: AQ.t(A.builtIn ? 'soundtest.hear.builtIn' : 'soundtest.hear.recording') });
    // TESTING (debug.musicPreview): the picked one, or all of this tab, rendered to WAV files
    if (AQ.TUNING.debug.musicPreview && AQ.MusicPreview && AQ.MusicPreview.can() && (TABS[T.tab][0] === 'delta' || TABS[T.tab][0] === 'music')) {
      const busy = !!AQ.MusicPreview.busy;
      ui.push({ id: 'preview', x: 8, y: 136, w: 60, h: 10, label: AQ.t('soundtest.preview'), off: busy });
      ui.push({ id: 'exportall', x: 72, y: 136, w: 72, h: 10, label: AQ.t('soundtest.exportAll'), off: busy });
    }
    return ui;
  }
  const playing = (it) => (TABS[T.tab][0] === 'amb' ? AQ.Ambience.test === it.id : TABS[T.tab][0] === 'music' ? AQ.Music.test === it.id
    : TABS[T.tab][0] === 'delta' ? !!AQ.Delta.playing() && AQ.Delta.playing().id === it.id : false);
  function trigger(it) {
    const kind = TABS[T.tab][0];
    if (kind === 'sfx' || kind === 'requests') A.play(it.id, { important: true });
    else if (kind === 'hydro') { A.play(it.id, { important: true }); preview(it); }
    else if (kind === 'badges') { A.play(it.id, { important: true }); T.toastPreview = { id: it.id, t: 0 }; }   // with the toast it plays under
    else if (kind === 'amb') AQ.Ambience.test = AQ.Ambience.test === it.id ? null : it.id;
    else if (kind === 'delta') AQ.Delta.test(it.id);               // click again: it stops
    else if (it.stinger) AQ.Music.stinger(it.id);
    else AQ.Music.test = AQ.Music.test === it.id ? null : it.id;
  }
  // the ripple a hydrophone sound shows in the game (big while listening; an echo adds a fainter, later one)
  function preview(it) {
    const r = it.ripple, c = AQ.TUNING.hydrophone.ripple;
    if (!r) return;
    const add = (dx, dy, delay, faint) => T.ripples.push({ x: PREV.x + dx, y: PREV.y + dy, t: -delay, life: r.big ? c.bigLife : c.life, r1: r.big ? c.bigRadius : c.radius, a: faint ? c.faintAlpha : 1 });
    add(0, 0, 0, false);
    for (let i = 1; i < (r.burst || 1); i++) add(0, 0, i * r.gap, false);      // several calls in a row
    if (r.echo) add(r.echo.dx, r.echo.dy, r.echo.delay, true);                  // the fainter echo
    if (r.edge) T.pulses.push({ t: 0, life: AQ.TUNING.hydrophone.edgePulse.life, k: 1 });   // the screen's edges pulse
    // (the burst's later calls play their sound with their ripple)
    for (let i = 1; i < (r.burst || 1); i++) A.play(it.id, { important: true, delay: i * r.gap, key: it.id + ':' + i });
  }
  // what a preview renders: the picked song or place (ATARAXIA: day or night as listed), or every one of the tab
  function exportWavs(all) {
    const kind = TABS[T.tab][0], MP = AQ.MusicPreview;
    if (kind === 'delta') return MP.export((all ? AQ.Delta.all() : [AQ.Delta.all()[T.sel]]).filter(Boolean).map((s) => ({ song: s.id })));
    const places = (it) => { const [place, mode] = it.id.split(':'); return { place, night: mode === 'night' }; };
    const list = items().filter((it) => !it.stinger);
    if (all) MP.export(list.map((it) => Object.assign(places(it), { seconds: AQ.TUNING.debug.exportAllSeconds })));
    else { const it = items()[T.sel]; if (it && !it.stinger) MP.export([places(it)]); }
  }
  // HEAR: RECORDING / BUILT-IN (R): switch, and play the picked sound the new way
  function hear() { A.builtIn = !A.builtIn; const it = items()[T.sel]; if (it) trigger(it); }
  function setTab(i) { T.tab = (i + TABS.length) % TABS.length; T.sel = 0; A.play('menu_move'); }
  function close(game) {
    AQ.Music.test = null; AQ.Ambience.test = null; A.builtIn = false;
    if (AQ.Delta.isTest) AQ.Delta.stop(1.5);                         // a song started here stops when you leave
    A.play('menu_select');
    if (T.from === 'title') { AQ.Title.open(game); AQ.Title.panel = 'sound'; }
    else { game.state = 'pause'; AQ.PauseUI.panel = 'sound'; }
  }

  T.update = function (dt, game) {
    const I = AQ.Input, m = I.mouse;
    T.ui = layout();
    for (let i = T.ripples.length - 1; i >= 0; i--) if ((T.ripples[i].t += dt) > T.ripples[i].life) T.ripples.splice(i, 1);
    for (let i = T.pulses.length - 1; i >= 0; i--) if ((T.pulses[i].t += dt) > T.pulses[i].life) T.pulses.splice(i, 1);
    const n = items().length;
    if (I.rawPressed('Escape')) { close(game); return; }
    if (I.rawPressed('KeyQ', 'Tab')) setTab(T.tab + (I.isDown('ShiftLeft', 'ShiftRight') ? -1 : 1));
    if (I.rawPressed('KeyE')) setTab(T.tab + 1);
    const mv = (d) => { T.sel = Math.max(0, Math.min(n - 1, T.sel + d)); A.play('menu_move'); };
    if (I.rawPressed('ArrowLeft', 'KeyA')) mv(-1);
    if (I.rawPressed('ArrowRight', 'KeyD')) mv(1);
    if (I.rawPressed('ArrowUp', 'KeyW')) mv(-cols());
    if (I.rawPressed('ArrowDown', 'KeyS')) mv(cols());
    T.hover = T.ui.find((r) => m.x >= r.x && m.y >= r.y && m.x < r.x + r.w && m.y < r.y + r.h);
    if (T.hover && T.hover.id === 'item' && (m.x !== T.mx || m.y !== T.my)) T.sel = T.hover.i;
    T.mx = m.x; T.my = m.y;
    if (m.pressed[0] && T.hover) {
      if (T.hover.id === 'tab') setTab(T.hover.i);
      else if (T.hover.id === 'back') close(game);
      else if (T.hover.id === 'stopsong') { AQ.Delta.stop(1.5); A.play('menu_select'); }
      else if (T.hover.id === 'hear') hear();
      else if ((T.hover.id === 'preview' || T.hover.id === 'exportall') && !T.hover.off) { A.play('menu_select'); exportWavs(T.hover.id === 'exportall'); }
      else if (T.hover.id === 'item') trigger(T.hover.it);
    } else if (I.rawPressed('Enter', 'Space')) { const it = items()[T.sel]; if (it) trigger(it); }
    else if (I.rawPressed('KeyR') && T.ui.some((r) => r.id === 'hear')) hear();
  };

  T.draw = function (g) {
    g.fillStyle = '#06101e'; g.fillRect(0, 0, 320, 180);
    F().draw(g, AQ.t('soundtest.title'), 8, 4, '#ffe9a8', { max: 90 });
    const st = A.settings();
    if (st.mute) F().draw(g, AQ.t('soundtest.muted', { key: AQ.Keys.name('mute') }), 160, 4, '#ffb08a', { align: 'center' });
    let cur = null;
    for (const r of T.ui) {
      if (r.id !== 'item') { AQ.Aquarium.button(g, r, T.hover === r); continue; }
      const sel = r.i === T.sel, on = playing(r.it);
      if (sel) cur = r.it;
      g.fillStyle = on ? '#2e7d96' : sel ? '#24506b' : '#132b40'; g.fillRect(r.x, r.y, r.w, r.h);
      if (sel) { g.fillStyle = '#6ef0ef'; g.fillRect(r.x, r.y + r.h - 1, r.w, 1); }
      F().draw(g, (on ? '> ' : '') + r.label, r.x + 3, r.y + 1, on ? '#ffffff' : '#c3dfec', { shadow: false, max: r.w - 4 });
    }
    const kind = TABS[T.tab][0];
    if (kind === 'badges' && T.toastPreview && AQ.Badges) {        // the toast this chime plays under
      F().draw(g, AQ.t('soundtest.ripple'), 160, 92, '#5f7f96', { align: 'center', max: 300 });
      const id = T.toastPreview.id, b = AQ.data.badges.find((x) => x.id === (id === 'badge_hidden' ? 'second_chances' : id === 'badge_big' ? 'aquadise' : 'sneaky_steps'));
      AQ.Badges.drawToastBox(g, { b, tier: 1, kind: id, t: 1, life: 4 }, 110);
    }
    if (kind === 'hydro') {                                       // the ripple preview: what the game shows for the sound
      F().draw(g, AQ.t('soundtest.ripple'), PREV.x, PREV.y - 34, '#5f7f96', { align: 'center', max: 300 });
      for (const p of T.pulses) AQ.Hydro.drawEdgePulse(g, p);
      for (const r of T.ripples) if (r.t >= 0) {
        const k = r.t / r.life, rad = 1 + (r.r1 - 1) * k, a = (1 - k) * r.a;
        AQ.Hydro.ring(g, r.x, r.y, rad, a * 0.9, AQ.TUNING.hydrophone.ripple.color);
        if (r.r1 > 20 && k > 0.25) AQ.Hydro.ring(g, r.x, r.y, rad * 0.6, a * 0.5, AQ.TUNING.hydrophone.ripple.color);
      }
    }
    if (AQ.MusicPreview && AQ.MusicPreview.busy) { const b = AQ.MusicPreview.busy; F().draw(g, AQ.t('soundtest.rendering', { name: b.name, n: b.n, total: b.total }), 8, 152, '#ffe9a8', { max: 304 }); }
    else if (AQ.MusicPreview && AQ.MusicPreview.done && Date.now() - AQ.MusicPreview.done.at < 6000) F().draw(g, AQ.t('soundtest.exported', { n: AQ.MusicPreview.done.total }), 8, 152, '#8ff0b0', { max: 304 });
    if (kind === 'delta') {                                         // the playing song: where it is, and how long it is
      const s = AQ.Delta.playing();
      if (s) {
        const len = AQ.Delta.length(s), pos = AQ.Delta.position(), w = 256;
        g.fillStyle = '#132b40'; g.fillRect(8, 150, w, 3);
        g.fillStyle = '#6ef0ef'; g.fillRect(8, 150, Math.round(w * Math.min(1, pos / len)), 3);
        F().draw(g, AQ.t('soundtest.info.song', { title: AQ.Delta.title(s), pos: AQ.Delta.clock(pos), len: AQ.Delta.clock(len) }), 8, 162, '#8fb6cc', { max: 304 });
      } else F().draw(g, AQ.t('soundtest.info.songIdle'), 8, 162, '#8fb6cc', { max: 304 });
      F().draw(g, AQ.t('soundtest.footer'), 160, 172, '#5f7f96', { align: 'center' });
      return;
    }
    // (the font has no '_': ids show it as a space, as they always looked)
    if (cur) F().draw(g, AQ.t(`soundtest.info.${kind === 'sfx' || OWN_TAB.indexOf(kind) >= 0 ? 'sfx' : kind === 'amb' ? 'amb' : cur.stinger ? 'stinger' : 'music'}`, { id: cur.key.replace(/_/g, ' '), rec: A.hasRecording(cur.key) ? AQ.t('soundtest.recording') : '' }), 8, 162, '#8fb6cc', { max: A.hasRecording(cur.key) && kind !== 'amb' && kind !== 'music' ? 214 : 304 });
    F().draw(g, AQ.t('soundtest.footer'), 160, 172, '#5f7f96', { align: 'center' });
  };
  return T;
})();
