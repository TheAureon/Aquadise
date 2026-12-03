// The family tree: every baby born in your tanks is recorded with its parents, so the log can show each
// species' generations (a species' entry page: FAMILY TREE). Wild-caught parents are generation 0; a
// baby is one generation after its older parent. The tree shows each generation as a row of little
// portraits (♂ / ♀, rare colours marked ✦), with lines from parents to their babies, and a summary:
// generations, babies bred, rare colours and nursery graduates.
// Rare colours run in families: a baby with a rare-coloured parent is likelier to be one too
// (AQ.TUNING.breeding.variantFromParent, instead of the usual variantChance).
//
// Saved: AQ.State.family = { species: [[child, mother, father, childSex, childRare, gen, at, motherRare,
// fatherRare], ...] } (ids, numbers and 'm' / 'f'; the newest AQ.TUNING.family.keep births per species).
// Text: family.* in data/lang/en.js.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.Family = (function () {
  const F = () => AQ.Font;
  const FA = {};
  const st = () => (AQ.State.family = AQ.State.family && typeof AQ.State.family === 'object' ? AQ.State.family : {});
  FA.births = (id) => st()[id] || [];
  FA.has = (id) => FA.births(id).length > 0;
  // a creature (by uid) wherever it lives now: a tank, storage or the nursery
  FA.entry = function (uid) {
    if (!uid) return null;
    for (const id in (AQ.State.tanks || {})) {
      const t = AQ.State.tanks[id];
      const e = (t.creatures || []).find((x) => x.uid === uid) || (t.storage || []).find((x) => x.uid === uid);
      if (e) return e;
    }
    return null;
  };
  // a creature's generation: its birth record's, else 0 (caught wild)
  FA.gen = function (species, uid) { const r = FA.births(species).find((b) => b[0] === uid); return r ? r[5] : 0; };
  // the parents of a baby about to be born: which is the mother, which the father, and are they rare?
  FA.parents = function (species, a, b) {
    const ea = FA.entry(a), eb = FA.entry(b);
    const mother = ea && ea.sex === 'f' ? ea : eb && eb.sex === 'f' ? eb : ea, father = mother === ea ? eb : ea;
    return { mother: mother ? mother.uid : a, father: father ? father.uid : b, mRare: !!(mother && mother.variant), fRare: !!(father && father.variant) };
  };
  FA.rareChance = function (par) {
    const c = AQ.TUNING.breeding;
    return par && (par.mRare || par.fRare) ? c.variantFromParent : c.variantChance;
  };
  // a baby was born (src/breeding.js): write it down
  FA.record = function (species, baby, par, now) {
    if (!par) return;
    const gen = 1 + Math.max(FA.gen(species, par.mother), FA.gen(species, par.father));
    baby.gen = gen;
    const list = st()[species] = FA.births(species);
    list.push([baby.uid, par.mother, par.father, baby.sex || '', baby.variant ? 1 : 0, gen, now, par.mRare ? 1 : 0, par.fRare ? 1 : 0]);
    while (list.length > AQ.TUNING.family.keep) list.shift();
    const top = (AQ.State.badges && AQ.State.badges.counters && AQ.State.badges.counters.topGeneration) || 0;
    if (AQ.Badges && gen > top) AQ.Badges.add('topGeneration', gen - top);   // (a badge counter: the deepest generation bred)
  };

  // ---------------------------------------------------------------- the tree (the log's entry page)
  // individuals by generation: the parents (gen from their own record, or 0) and every baby
  function people(species) {
    const B = FA.births(species), who = new Map();
    const put = (uid, gen, sex, rare) => { const o = who.get(uid); if (!o) who.set(uid, { uid, gen, sex, rare, order: who.size }); else { o.gen = Math.max(o.gen, gen); o.sex = o.sex || sex; o.rare = o.rare || rare; } };
    B.forEach((b) => { put(b[1], FA.gen(species, b[1]), 'f', !!b[7]); put(b[2], FA.gen(species, b[2]), 'm', !!b[8]); put(b[0], b[5], b[3], !!b[4]); });
    who.forEach((o) => { const e = FA.entry(o.uid); if (e) { o.sex = e.sex || o.sex; o.rare = o.rare || !!e.variant; } });
    return [...who.values()];
  }
  FA.summary = function (species) {
    const B = FA.births(species), lg = AQ.Sex.logOf(species);
    return { gens: B.length ? Math.max(...B.map((b) => b[5])) + 1 : 1, bred: B.length, rare: B.filter((b) => b[4]).length, grads: lg.graduated || 0 };
  };
  FA.draw = function (g, d, C) {
    const P = people(d.id), S = FA.summary(d.id), rows = [];
    P.forEach((p) => { (rows[p.gen] = rows[p.gen] || []).push(p); });
    g.fillStyle = '#04101e'; g.fillRect(0, 0, 320, 180);
    F().draw(g, AQ.t('family.title', { name: d.name.toUpperCase() }), 160, 6, C.title, { align: 'center', max: 300 });
    F().draw(g, AQ.t('family.summary', { gens: S.gens, bred: S.bred, rare: S.rare, grads: S.grads }), 160, 16, C.info, { align: 'center', max: 310 });
    const show = rows.slice(-AQ.TUNING.family.rows), first = rows.length - show.length, rowH = Math.min(34, Math.floor(128 / Math.max(1, show.length))), maxN = 9;
    const pos = new Map();
    show.forEach((row, ri) => {
      const list = (row || []).slice(-maxN), y = 34 + ri * rowH, w = 300 / Math.max(1, list.length);
      F().draw(g, AQ.t('family.gen', { n: first + ri }), 6, y + rowH / 2 - 3, C.dim, { shadow: false, max: 30 });
      list.forEach((p, k) => pos.set(p.uid, { x: Math.round(40 + w * k + w / 2 - w / 2 * 0.3), y: Math.round(y + rowH / 2) }));
    });
    // lines: each baby to its parents
    g.fillStyle = 'rgba(150,200,230,0.35)';
    FA.births(d.id).forEach((b) => {
      const c = pos.get(b[0]);
      [b[1], b[2]].forEach((pu) => {
        const p = pos.get(pu);
        if (!c || !p) return;
        const n = Math.max(Math.abs(c.x - p.x), Math.abs(c.y - p.y));
        for (let k = 0; k <= n; k += 2) g.fillRect(Math.round(p.x + (c.x - p.x) * k / n), Math.round(p.y + 6 + (c.y - 12 - p.y) * k / n), 1, 1);
      });
    });
    // the little portraits
    P.forEach((p) => {
      const at = pos.get(p.uid);
      if (!at) return;
      const key = AQ.Sex.spriteKey(d, p.sex || undefined, p.rare), e = AQ.Assets.entry(key) || AQ.Assets.entry('creature.' + d.id);
      g.fillStyle = '#132b40'; g.fillRect(at.x - 9, at.y - 8, 18, 16);
      if (e) { const sc = Math.min(1, 14 / Math.max(e.fw, e.fh)); g.save(); g.translate(at.x, at.y + (e.anchor[1] === e.fh - 1 ? e.fh * sc / 2 : 0)); g.scale(sc, sc); AQ.Assets.draw(g, AQ.Assets.entry(key) ? key : 'creature.' + d.id, 'idle', 0, 0, { frame: 0 }); g.restore(); }
      if (p.sex) F().draw(g, p.sex === 'm' ? '♂' : '♀', at.x + 7, at.y - 9, AQ.Sex.COLOR[p.sex], { shadow: false });
      if (p.rare) F().draw(g, '✦', at.x - 10, at.y - 9, '#ffd25a', { shadow: false });
    });
    if (!P.length) F().draw(g, AQ.t('family.none'), 160, 90, C.dim, { align: 'center', max: 300 });
    F().draw(g, AQ.t('family.close'), 160, 170, C.hint, { align: 'center', max: 300 });
  };
  return FA;
})();
