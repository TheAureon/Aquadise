// The game as a Claude artifact (a page on claude.ai): what that page's host offers, used only when it's
// there. Anywhere else (a file, a web server, the zip) window.claude doesn't exist and nothing here runs.
//   DOWNLOADS  the artifact's frame blocks ordinary downloads, so backups, photos and the album's backup
//              are offered through the host instead (the viewer sees a confirmation and may say no).
//   CLOUD SAVE a copy of the save in the viewer's own private space on their Claude account (db, at
//              data/users/<their id>/save: nobody else, not even the artifact's owner, can read it). The
//              browser's save stays the main one; the copy follows it, a little behind. On opening, a
//              newer copy (another device or browser) is offered, never loaded over a game by itself,
//              except into a browser with no game at all (a cleared browser, a new device).
// The artifact declares the capabilities this uses: { downloads: true, db: {}, user: {} } (set on the
// artifact itself, not in these files). Tuning: AQ.TUNING.host.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Host = (function () {
  const H = { dl: null, db: null, uid: null, cloud: 'off', pushedAt: null, lastText: null, busy: false, again: false, warned: false };
  const cfg = () => AQ.TUNING.host;
  // the host's object, if this page is an artifact (window.claude carries only `use`)
  const claude = () => { try { const c = window.claude; return c && typeof c.use === 'function' ? c : null; } catch (e) { return null; } };
  H.inArtifact = () => !!claude();
  const use = (name) => { const c = claude(); if (!c) return Promise.resolve(null); try { return Promise.resolve(c.use(name)).catch(() => null); } catch (e) { return Promise.resolve(null); } };

  // ---------------------------------------------------------------- start (after the save has loaded)
  // localAt: when the save this browser loaded was written (null: no game here yet)
  H.start = function (game) {
    if (!H.inArtifact() || !cfg().enabled) return;
    H.localAt = AQ.Save && AQ.Save.status === 'ok' ? AQ.Save.lastSavedAt : null;
    use('downloads').then((d) => { H.dl = d; });
    if (!cfg().cloud) return;
    Promise.all([use('db'), use('user')]).then(([db, user]) => {
      if (!db || !user || typeof user.id !== 'function') return null;
      return Promise.resolve(user.id()).then((id) => {
        if (!id) return;                                            // signed out, or an outside visitor: this browser only
        H.db = db; H.uid = String(id); H.cloud = 'reading';
        return pull(game);
      });
    }).catch(() => { H.cloud = 'off'; });
    // a welcome-back note after a cleared browser took the copy (the page reloads to load it)
    try { if (sessionStorage.getItem(cfg().restoredKey)) { sessionStorage.removeItem(cfg().restoredKey); setTimeout(() => AQ.HUD && AQ.HUD.toast(AQ.t('host.cloud.restored'), '#8ff0b0', 5), 1500); } } catch (e) { /* no note */ }
  };

  // ---------------------------------------------------------------- downloads
  H.canDownload = () => !!H.dl;
  // offer a file: resolves 'saved', 'declined' or 'failed' (never rejects)
  H.download = function (filename, data) {
    if (!H.dl) return Promise.resolve('failed');
    let p;
    try { p = H.dl.save({ filename, data }); } catch (e) { return Promise.resolve('failed'); }
    return Promise.resolve(p).then(() => 'saved', (e) => {
      const code = e && e.code;
      if (code === 'declined' || code === 'rate_limited') return 'declined';
      if (code === 'unavailable' || code === 'host_unavailable' || code === 'not_granted' || code === 'capability_disabled' || code === 'capability_removed') H.dl = null;   // stop offering it
      return 'failed';
    });
  };

  // ---------------------------------------------------------------- cloud save
  const ref = () => H.db.doc(`data/users/${H.uid}/save`);
  const time = (iso) => (iso ? new Date(iso).getTime() || 0 : 0);
  H.cloudOn = () => H.cloud === 'ready' || H.cloud === 'asking';
  function pull(game) {
    const timer = setTimeout(() => { if (H.cloud === 'reading') H.cloud = 'off'; }, cfg().readTimeoutMs);   // the store never answered: this browser only
    return ref().get().then((snap) => {
      clearTimeout(timer);
      if (H.cloud !== 'reading') return;
      const body = snap && snap.exists ? snap.data() : null;
      let data = null;
      if (body && typeof body.json === 'string') { try { data = AQ.Save.parse(body.json); } catch (e) { data = null; } }
      if (!data || AQ.Save.check(data) !== 'ok') { H.cloud = 'ready'; H.pushSoon(); return; }   // nothing there (or nothing this build can load): this game goes up
      H.lastText = body.json; H.pushedAt = data.savedAt || null;
      if (time(data.savedAt) <= time(H.localAt) + cfg().sameWithinMs) { H.cloud = 'ready'; return; }   // this browser's game is as new: nothing to ask
      if (!H.localAt || !hasProgress()) { takeCopy(data, game); return; }                              // no game here: the copy is the game
      H.cloud = 'asking'; offer(data, game);
    }, () => { clearTimeout(timer); H.cloud = 'off'; });
  }
  const hasProgress = () => Object.keys(AQ.State.collection || {}).length > 0;
  function takeCopy(data, game) {
    try { sessionStorage.setItem(cfg().restoredKey, '1'); } catch (e) { /* no note after the reload */ }
    H.cloud = 'ready';
    if (AQ.SaveFile) AQ.SaveFile.loadSave(data, game, true);
  }
  // a newer game in the account: LOAD IT, or KEEP THIS ONE (which then goes up over it)
  function offer(data, game) {
    const SF = AQ.SaveFile;
    if (!SF) { H.cloud = 'ready'; return; }
    const show = () => {
      if (SF.panel) { setTimeout(show, 1000); return; }            // another question first (a recovery, a reminder)
      const caught = Object.keys(data.state.collection || {}).length, total = AQ.Collection.progress().total;
      SF.panel = { kind: 'confirm', data, title: 'host.cloud.newer',
        lines: [['host.cloud.newer.1', { n: caught, total, date: SF.shownDate ? SF.shownDate(data.savedAt) : data.savedAt }], 'host.cloud.newer.2'],
        buttons: [['cloudload', 'host.cloud.load'], ['cloudkeep', 'host.cloud.keep']] };
    };
    show();
  }
  H.onPick = function (pick, p, game) {
    if (pick === 'cloudload') { AQ.SaveFile.panel = null; takeCopy(p.data, game); return true; }
    if (pick === 'cloudkeep') { AQ.SaveFile.panel = null; H.cloud = 'ready'; H.pushNow(); return true; }
    return false;
  };
  // after each save in this browser: the copy follows, at most every AQ.TUNING.host.pushEvery seconds
  let lastPush = 0, soon = null;
  H.saved = function () {
    if (H.cloud !== 'ready') return;
    const wait = Math.max(0, lastPush + cfg().pushEvery * 1000 - Date.now());
    if (!soon) soon = setTimeout(() => { soon = null; H.pushNow(); }, wait);
  };
  H.pushSoon = () => H.saved();
  // one write at a time, and only when the save really changed
  H.pushNow = function () {
    if (H.cloud !== 'ready' || !AQ.Game || !AQ.Game.player) return;
    if (H.busy) { H.again = true; return; }
    let text;
    try { const store = window.localStorage; text = store && store.getItem(AQ.TUNING.save.key); } catch (e) { text = null; }
    if (!text) { try { text = JSON.stringify(AQ.Save.snapshot(AQ.Game)); } catch (e) { return; } }   // (storage blocked: the game as it is)
    if (text === H.lastText) return;
    if (text.length > cfg().maxChars) return;                      // (far bigger than any real save: left to the browser and backups)
    let savedAt = null;
    try { savedAt = AQ.Save.parse(text).savedAt || null; } catch (e) { return; }
    H.busy = true; lastPush = Date.now();
    ref().set({ json: text, savedAt, v: AQ.Save.VERSION }).then(() => {
      H.lastText = text; H.pushedAt = savedAt;
    }, (e) => {
      const code = e && e.code;
      if (code === 'revoked' || code === 'not_granted' || code === 'invalid_argument' || code === 'capability_disabled' || code === 'capability_removed') H.cloud = 'off';   // (a view-only visitor: this browser only)
      else if (!H.warned && AQ.HUD) { H.warned = true; AQ.HUD.toast(AQ.t('host.cloud.failed'), '#ffcf8a', 5); }
    }).then(() => { H.busy = false; if (H.again) { H.again = false; H.saved(); } });
  };
  // leaving the page (or hiding it): the copy catches up now
  try { document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && H.cloud === 'ready') { if (soon) { clearTimeout(soon); soon = null; } H.pushNow(); } }); } catch (e) { /* no document */ }

  return H;
})();
