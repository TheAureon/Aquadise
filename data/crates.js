// Loot crates (src/crates.js): what a crate can hold, and how likely each rarity is. Shown openly on the
// crate screen. Crates are only ever earned by playing (never bought) and only hold cosmetic things and
// glass panes. Names: crate.tier.<id>; the decorations' names: decor.<id> (data/lang/en.js).
//
//   tiers   in order, rarest last: weight (out of the total), colour, and what it gives: panes [min, max], or
//           decor (a crate-only decoration of that tier you don't have yet; a duplicate becomes dupePanes)
//   pity    a crate after this many in a row without a rare (or better) is at least rare
var AQ = (typeof AQ !== 'undefined') ? AQ : {};
AQ.data = AQ.data || {};

AQ.data.crates = {
  tiers: [
    { id: 'common',    weight: 70, color: '#cfe8f5', panes: [2, 4] },
    { id: 'uncommon',  weight: 22, color: '#7ef0c0', decor: true, dupePanes: 5 },
    { id: 'rare',      weight: 7,  color: '#9fb8ff', decor: true, dupePanes: 8 },
    { id: 'legendary', weight: 1,  color: '#ffd25a', decor: true, dupePanes: 15 }
  ],
  pity: 10,
  // crate-only decorations, by tier (each is in data/decorations.js with unlock: { crate: tier })
  decor: {
    uncommon: ['brass_buoy', 'blue_glass_float', 'ship_wheel', 'pink_shell_cradle'],
    rare: ['sea_lantern', 'violet_geode', 'jade_idol'],
    legendary: ['gilded_idol', 'gilded_anchor']
  }
};
