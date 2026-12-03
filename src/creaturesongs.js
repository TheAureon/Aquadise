// Creature songs: every family of creature hums its own tiny motif (fish a quick rising marimba figure,
// crabs a plucked harp, squid and jellies a slow glass phrase...). In a tank, the creatures you keep add
// their motifs to the tank's ATARAXIA, softly and now and then, so a full tank sings a little: the more
// kinds live there, the more often one of them sings. Each motif is built from the chord Ataraxia is
// playing right now, so it always fits; each species varies its family's motif a little (where it starts,
// its rhythm). A tiny music note rises over a creature of that kind as it sings (nothing needs hearing).
// Quiet when ATARAXIA is off, while a DELTA song plays, in photo mode and in the nursery (babies sleep).
// Motifs per family and tuning: AQ.TUNING.creatureSongs.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.CreatureSongs = (function () {
  const CS = { wait: 4, notes: [] };
  const cfg = () => AQ.TUNING.creatureSongs;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

  // the kinds living in the tank you're looking at (plants don't sing)
  function singers() {
    const A = AQ.Aquarium;
    if (!A || !A.biome || !AQ.Collection) return [];
    if (AQ.Tanks && AQ.Tanks.isNursery && AQ.Tanks.isNursery(A.biome)) return [];
    const ids = [...new Set(AQ.Collection.tank(A.biome).creatures.map((e) => e.id))];
    return ids.map((id) => AQ.Creatures.defs[id]).filter((d) => d && !d.is_plant && cfg().families[d.category]);
  }
  CS.update = function (dt, game) {
    for (let i = CS.notes.length - 1; i >= 0; i--) { const n = CS.notes[i]; n.t += dt; if (n.t > 1.6) CS.notes.splice(i, 1); }
    if (!cfg().enabled || game.state !== 'aquarium' || !AQ.Music || !AQ.Music.mix) return;
    const X = AQ.Ataraxia, A = AQ.Aquarium;
    if (X.quiet || (AQ.Delta && AQ.Delta.playing()) || (A.photo && A.photo.on) || AQ.Audio.settings().mute) return;
    const list = singers();
    if (!list.length) return;
    CS.wait -= dt;
    if (CS.wait > 0) return;
    const E = cfg().everySeconds;
    CS.wait = rnd(E[0], E[1]) / Math.sqrt(list.length);              // (a fuller tank sings more often)
    sing(list[Math.floor(Math.random() * list.length)]);
  };
  // one creature's motif, from Ataraxia's chord right now
  function sing(d) {
    const X = AQ.Ataraxia, chord = X.chordNotes && X.chordNotes();
    if (!chord) return;
    const fam = cfg().families[d.category], h = hash(d.id), mix = AQ.Music.mix, now = mix.ctx.currentTime + 0.05;
    // the chord's tones, spread over two octaves in the family's register
    const tones = [];
    chord.forEach((m) => { for (let k = m + fam.octave * 12; k < m + fam.octave * 12 + 24; k += 12) tones.push(k); });
    tones.sort((a, b) => a - b);
    const start = h % 3, beat = fam.beat * (h % 2 ? 1 : 1.25);
    let t = now;
    fam.steps.forEach((s, i) => {
      const m = tones[Math.max(0, Math.min(tones.length - 1, start + s))];
      AQ.Instruments.play(mix, 'ataraxia', fam.inst, t, m, fam.vel * cfg().level * (i ? 0.85 : 1), fam.len, { pan: ((h % 7) - 3) / 6 });
      t += beat * (i === fam.steps.length - 2 && h % 3 === 0 ? 1.5 : 1);
    });
    // a little note rises over one of them in the tank
    const f = AQ.Aquarium.fish.find((x) => x.def && x.def.id === d.id);
    if (f) CS.notes.push({ x: f.x + 3, y: f.y - f.r - 3, t: 0 });
  }
  // the rising notes (the tank screen draws them, with the creatures)
  CS.draw = function (g) {
    for (const n of CS.notes) {
      const k = n.t / 1.6, x = Math.round(n.x + Math.sin(n.t * 3) * 1.5), y = Math.round(n.y - k * 10);
      g.globalAlpha = Math.min(1, (1 - k) * 1.5) * 0.9; g.fillStyle = '#e8f6ff';
      g.fillRect(x + 2, y, 1, 4); g.fillRect(x + 3, y, 1, 1); g.fillRect(x, y + 3, 2, 2);   // a little quaver
      g.globalAlpha = 1;
    }
  };
  return CS;
})();
