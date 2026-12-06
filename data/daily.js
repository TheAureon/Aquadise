// Daily surprises (src/daily.js): each new real day you play brings one small surprise, one of
//   bottle   a bottle washed up at the surface somewhere you can reach, with a short note (and a few
//            glass panes); the notes come in order, daily.note.1, 2, ... (data/lang/en.js), then start over
//   shell    a shell on the sand in shallow water; collect them all (they go on the café counter)
//   visitor  a visiting decoration in one of your tanks, for the day (it doesn't count for the tank's vibe)
// No streaks and nothing lost for a day you don't play; an uncollected surprise just makes way for the
// next day's. Names: shell.<id>, decor.<id> (the visitors are in data/decorations.js, visitor: true).
var AQ = (typeof AQ !== 'undefined') ? AQ : {};
AQ.data = AQ.data || {};

AQ.data.daily = {
  kinds: ['bottle', 'shell', 'visitor'],
  notes: 12,                                       // how many notes there are (daily.note.1 .. 12)
  shells: [
    { id: 'cowrie', color: '#f0d8b0', accent: '#8a5a3a' },
    { id: 'scallop', color: '#ff9a7a', accent: '#ffd8c8' },
    { id: 'whelk', color: '#e8e0d0', accent: '#a89880' },
    { id: 'moon_snail', color: '#c8b8e8', accent: '#6a5a9a' },
    { id: 'cone', color: '#ffd070', accent: '#8a4a2a' },
    { id: 'abalone', color: '#7fd8d0', accent: '#e0a0ff' },
    { id: 'murex', color: '#f4f0ff', accent: '#c8a0b8' },
    { id: 'sunrise_tellin', color: '#ffb0c0', accent: '#ffe8a0' }
  ],
  visitors: ['sandcastle', 'toy_pail', 'star_friend', 'toy_lighthouse', 'red_float', 'old_amphora']
};
