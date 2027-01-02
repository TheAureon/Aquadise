# Aquadise

A cozy 2D pixel-art diving game: swim an open underwater world, catch fictional creatures with a
net, and bring them home to biome-themed aquarium tanks.

**Stack:** plain HTML5 Canvas + vanilla JavaScript. No build step and no dependencies.

## Run it

Open `index.html` in a browser. Double-clicking works in Chrome, Edge, and Firefox. A local server is
the most reliable option:

```sh
npx http-server -c-1 .      # or: python3 -m http.server
# then open http://localhost:8080
```

## Controls

| action              | keys                                     |
|---------------------|------------------------------------------|
| swim / walk         | WASD / arrow keys                        |
| jump (on land)      | Space (or W / Up)                        |
| sneak (slow, quiet) | hold Shift                               |
| net                 | left-click (aims at the mouse)           |
| pry a stuck creature| keep holding left-click after the swing  |
| drop bait           | B / K, or right-click                    |
| listen (hydrophone 1+, in the sea) | hold Q                    |
| interact (beam up/down, open a tank) | E                         |
| climb a ladder      | W / S (or Up / Down) on a ladder         |
| building: whole-view toggle | V                                |
| field guide         | I (Left/Right: turn the page, Esc: close)  |
| collection log      | L, or click / tap the counter in the top right (Left/Right: tabs, WASD or Up/Down: move, Q/E or the dots: biome, wheel: scroll, Enter: open entry, then Left/Right: prev/next species, Esc: back / close) |
| map                 | M                                        |
| pause / home / reset | Esc                                     |
| help overlay        | H                                        |
| mute / unmute sound | O (anywhere)                             |

### Touch screens (phones, tablets)

Touch controls turn on by themselves with the first touch (**SETTINGS > TOUCH > TOUCH CONTROLS**:
AUTO / ON / OFF, saved). Hold the device sideways: in portrait a "Rotate your device" screen shows and
the game waits. The game fills the screen (keeping its shape, clear of notches and the home bar),
and the controls sit in the black side bars where there's room, or over the game's edges:

| action | touch |
|---|---|
| swim / walk / climb ladders | the joystick: put a thumb down anywhere in the lower part of the left side and slide (it appears under your thumb; a small push does nothing) |
| jump | **JUMP** (up arrow), or push the joystick far up on land |
| sneak | **SNEAK** (footprints) turns it on / off; it lights up and SNEAKING shows in the HUD |
| net | tap the game where you want to swing; keep the finger down after the swing to pry. A quick tap in the joystick area swings there too |
| drop bait | **BAIT** (sea only) |
| listen | hold **LISTEN** (an ear; in the sea, once you have a hydrophone) |
| interact (beam up/down, a tank, the directory) | **INTERACT** (a hand) shows up whenever the game shows a prompt |
| log, map, guide, help, mute, pause, settings, full screen | **MENU** (top corner) opens a panel with all of them (FULL SCREEN only where the browser allows it: Android, iPad, desktop; not iPhone Safari) |

**Full screen and the home screen:** MENU > FULL SCREEN hides the browser's bars (and keeps the phone
sideways on Android); EXIT FULL brings them back. Added to the home screen (Android: Install app / Add to
Home screen; iPhone and iPad: Share > Add to Home Screen) the game opens on its own, without the browser's
bars, sideways, with its own icon (`manifest.webmanifest`, `assets/icons/`). On a 16:9 phone or a tablet,
where there are no side bars, MENU sits on the right under the clock, glass panes and crates
(`touch.menuGameRect`).

Every other screen works by tapping its own buttons, and:

- **The map:** a tap anywhere (or the X button) closes it.
- **The building:** an eye button beside the hand shows the whole building (the V key) and back.
- **The log:** drag a list with a finger to scroll it (the wheel's job). A tap selects a card; tapping
  the selected card again (without dragging) opens its page.
- **The Guide:** swipe sideways across the book to turn the page (or the < > buttons).
- **Settings:** the volume bars can be dragged as well as tapped.
- **The tank screen:** tap the stars for the "what's helping / missing" box (it stays until your next
  tap); tap a tray item, then the water, to place it; tap a placed piece for FLIP / LAYER / PUT BACK /
  REMOVE (right-click's job); tap a creature for its card. FEED, UNDO, CLEAR, TANKS, PHOTO, LOG, BACK
  and the < > tank switches are all buttons. Photo mode has buttons for every toggle, SNAP and EXIT.
- **Small buttons are easier to hit:** a tap that misses a button by up to `touch.snapPx` (14 screen
  px) counts as on the nearest one, so two buttons never share a tap. They look the same, and a mouse
  is unaffected. (Taps in the tank's water are never moved.)
- **Wording:** any text with a touch version in `data/lang/` (the key name plus `.touch`, like
  `map.legend.touch`) uses it while touch controls are on, so screen hints say TAP instead of naming
  keys ("TAP TO CLOSE", "FLIP" instead of "FLIP (X)"). Key names in tips, the Guide, the guided dive and
  the CONTROLS panel (`{k:jump}`) come from one set of **touch names**, `touchName.<action>` in
  `data/lang/en.js` ("the JUMP button", "the joystick", "a tap", "MENU > MAP"): change a word there and
  every sentence follows. Sentences that need other words by touch (SNEAK is a tap on / tap off, there's
  no hovering) have their own `.touch` version. The keyboard hint line at the bottom doesn't show by
  itself on touch (the buttons replace it); MENU > HELP still shows a touch version of it.
- **Learning it:** a one-time tip the first time touch controls are on, and a **Playing by touch** page in
  the Guide.

Keyboard and mouse keep working at the same time. **SETTINGS > TOUCH** (saved with the game):
**TOUCH CONTROLS** (auto / on / off), **SWAP SIDES** (the joystick on the right and the buttons on the
left), **CONTROL SIZE** (small / medium / large: `touch.sizes`), **VIBRATION** (a light buzz on a catch,
a chest upgrade, a tank unlock and a badge, `touch.vibrate`; on by default; it says NOT ON THIS DEVICE
where the browser can't vibrate, iPhones included) and **TOUCH TEST**: a screen that shows every control,
a numbered ring under each finger, what each finger is doing, the joystick's values, the buttons held,
the screen and button sizes, the safe area and a BUZZ button, for checking the controls on a real phone. The controls fade when you haven't touched them
for a few seconds. Sizes, positions, fading and the joystick's feel are in `AQ.TUNING.touch`. To try
them on a computer, set `AQ.TUNING.debug.forceTouch: true`: the controls show and the mouse acts as a
finger (drag in the joystick area, click the buttons).

**Slow phones:** **LOW EFFECTS** (SETTINGS > OPTIONS, off by default) makes night and cave lighting
lighter (3 light rings instead of 8, no coloured glow), drops the marine snow and light shafts, halves
the sparkles and puffs (at most 250 particles), and redraws the aquarium's whole-building view every 3rd
frame (`AQ.TUNING.lowEffects`). Measured in Chromium with the CPU slowed down 6x (about a slow phone),
844x390 at 2x: the sea runs at 34-50 fps (36-52 with LOW EFFECTS), a meteor shower while listening at
23 (34), the building at 40, its whole view 16 (32), a busy tank 35 (40), the log 27-29; at 4x most
scenes run at 50-60 and the whole view at 26. At full speed every scene takes 1-5 ms a frame.
When the game runs slowly for a while anyway, the music quietly plays fewer notes at once and a toast
suggests LOW EFFECTS, once per save (`src/slowwatch.js`, `AQ.TUNING.slowWatch`). LOW EFFECTS changes
the music's note limit at once; the reverb's length only changes after a reload.

**iPhone, iPad, Android and Safari:** sound starts on the first tap and comes back after a phone call,
an alarm or switching apps; save codes from newer browsers open in older Safari too (a small built-in
decompressor); songs from audio files are kept compressed and only decoded while they play (a decoded
3-minute song is about 70 MB). A checklist for trying it on a real device: `docs/DEVICE_TESTING.md`.
(Two changes made it faster for everyone with nothing visible changing: the touch controls' layer is only
redrawn when something on it changes, and the water backdrop is drawn in 32 px columns, the size of its
colour cells. The building also skips tanks that are off screen.)

**Trying it on a phone:** run a local server on the computer (`python3 -m http.server 8123` in this
folder), find the computer's address on the local network (e.g. 192.168.1.20) and open
`http://192.168.1.20:8123/` on the phone, on the same Wi-Fi. (Over plain http on a network address the
browser won't allow the clipboard, the one-file backup or asking to keep the save; COPY SAVE CODE then
shows the code in a box to copy by hand. Everything else works.) In a desktop browser: the developer
tools' device mode (Chrome: F12, then the phone icon) imitates a phone and its touches, landscape.

In the aquarium: **Q/E** switch tanks, **F** feeds, **T** (or TANKS) shows every tank at a glance.
In a bigger (expanded) tank: **A/D** or **Left/Right** scroll it sideways (Q/E still switch tanks;
in a size-0 tank the arrows switch tanks as before), or drag the water, use the mouse wheel over it,
or click / drag the thin strip on the tank's lower rim.
Drag a tray item into the tank (or click it, then click in the tank). Drag a placed item to move it;
right-click or **Delete** removes it. Tray pieces show ♥ when a creature in the tank loves them and a
green dot when they suit the tank's theme (best ones first; hover for details). While carrying a piece,
a toolbar offers FLIP, LAYER, PUT BACK and REMOVE. **X** flips the held or hovered piece, **Z** moves it in front of / behind everything,
**U** (or UNDO, Ctrl+Z) undoes the last decor change, and CLEAR (click twice) empties the tank's decor.
Click a creature for its info card. Hover the stars for what's helping and what's missing. The
**FISH** tray moves creatures between the tank and storage.

**Photo mode** (tank screen: the PHOTO button or **P**): the buttons, trays, hints and info cards
hide and a camera frame shows. **Space** or a click in the tank takes a picture: a shutter sound, a
quick white flash, and a PNG downloads at 3x the game's pixels (nearest-neighbour, no blurring), named
like `Aquadise-TidePools-2026-10-03.png`, with a small "Saved!" preview. **Z** freezes the creatures
so you can pose a shot, **I** hides or shows hearts and mood icons, **F** cycles the frame (none,
pixel border, polaroid) and **C** turns the caption (tank name, stars, date) on for the first two
(the polaroid always has one). **P** or **Esc** leaves. Works on every tank, predator tanks included.
Tuning: `AQ.TUNING.photo` (key, scale, default frame, flash, preview time). When the game is opened
straight from disk (file://) the sprites load from `assets/sprites-embedded.js` (kept in sync by
`tools/gen-placeholders.js`, or run `node tools/embed-sprites.js` after replacing art), because
browsers won't let a page save pictures made from file:// images.

**The family tree** (`src/family.js`): every baby born in your tanks is recorded with its parents
(older saves start recording from now on). In the log, a species' entry page has FAMILY TREE (or **F**):
each generation as a row of little portraits (♂ / ♀, rare colours ✦; wild-caught parents are generation
0), lines joining each baby to its parents, and a summary (generations, babies bred, rare colours,
graduates). Rare colours run in families: a baby with a rare-coloured parent is a rare colour 25% of the
time (`breeding.variantFromParent`) instead of 4%. Badge: FAMILY LINE (generation 2 / 3 / 5).

**The café & gift shop** (`src/cafe.js`, `AQ.data.station.cafe`): a small room on the station's third
floor, where the two empty tank slots were. Your latest three album photos hang on the wall as posters, a
plushie of every kind of creature you've bred sits on the gift-shop shelves, and a few of your unlocked
decorations are dotted about. Stand at the counter and press the interact key for a drink (a little
line each time). Purely to walk through and enjoy; badge: THE REGULAR.

**Loot crates** (`src/crates.js`, `data/crates.js`, `AQ.TUNING.crates`): wooden crates holding a surprise,
earned only by playing (never bought) and only ever holding cosmetic things:
- a **sea crate** washes up every 7–14 minutes of play at sea, floating at the surface somewhere you can
  reach (a toast says so and the map shows it); swim into it to take it;
- every **badge** you earn, and every badge tier, comes with a crate;
- an older save gets a **welcome gift**: one crate per badge it already has (at most 5).

Open them at the café's gift-shop counter (the prompt becomes OPEN YOUR CRATES). The crate shakes, pops
open in its rarity's colour (REDUCE FLASHING: a soft glow instead of rays) and shows what was inside:
- Common (70%): 2–4 glass panes;
- Uncommon (22%), Rare (7%), Legendary (1%): a crate-only decoration you don't have yet (9 in all:
  `unlock: { crate: tier }` in data/decorations.js). Once you have them all, a duplicate turns into glass
  panes (5 / 8 / 15).

The chances are always shown on the crate screen, and at least one Rare (or better) is guaranteed in every
10 crates. A count of crates to open sits under the glass panes, top right. Badges: CRATE OPENER (1 / 10 /
50) and JACKPOT (secret: a legendary piece). Saved as numbers only (`AQ.State.crates`).

**Idle mode** (`src/idle.js`, `AQ.TUNING.idle`): leave the game untouched for a while (SETTINGS > OPTIONS >
IDLE MODE: after 2, 5 (the default) or 10 minutes, or OFF), or choose IDLE in the pause menu, and it
becomes a slow screensaver with the music: the camera drifts through the sea after its creatures (along
the station or the hill if you're there), then into one of your tanks, then back out, fading between
views and showing each one's name for a moment. Nothing plays for you: you don't move, catch or earn
anything. Any key, click or tap ends it and puts you back exactly where you were (in a tank, that tank).

**Daily surprises** (`src/daily.js`, `data/daily.js`, `AQ.TUNING.daily`): each new real day you play (your
own midnight) brings one small surprise, announced by a toast:
- a **bottle** washed up at the surface somewhere you can reach, with a short note (12, in turn) and
  3 glass panes;
- a **shell** on the sand in shallow water (8 kinds, 2 glass panes; your shells sit on a little ledge
  over the café counter);
- a **visitor** in one of your tanks for the day (a sandcastle, a toy pail, a starfish friend, a toy
  lighthouse, a red float or an old amphora). It doesn't count for the tank's vibe and can't be moved.
A bottle or shell shows on the map. No streaks: a day you don't play costs nothing, and an uncollected
surprise just makes way for the next. Badges: BEACHCOMBER (1 / 7 / 30) and SHELL COLLECTOR (every shell).

**Tank lighting moods:** the small light icon left of PHOTO switches a tank between DAYLIGHT, GOLDEN HOUR
(a warm sunset wash), MOONLIGHT (a cool blue dark with a pale beam) and GLOW (deep dark: glowing creatures
and decor shine, and every creature gets a soft halo of its colour). Saved per tank; photos, the TANKS
overview and the station's windows show it too. Tuning: `AQ.TUNING.tankLights`. Badge: MOOD LIGHTING.

**The photo album** (`src/album.js`): every photo is also kept in the game, in the log's PHOTOS tab
(tank and date). Click a photo twice (or Enter) to see it big; SAVE PNG downloads it again, COVER makes it
that tank's picture in TANKS (the overview), DELETE asks once more. At most 24 photos
(`AQ.TUNING.album.max`), each a small JPEG of the picture as framed, kept in their own browser storage,
apart from the save, so game backups stay small; the album has its own BACK UP / RESTORE (an
`.aquadise-photos` file). Badges: PHOTO ALBUM (1 / 10 / 24 kept) and COVER STORY.

## Uploading (one file)

`node tools/build.js` packs the whole game into **one file**: `build/Aquadise/index.html` holds the style
sheet, every script, the sprites and the recordings. It also writes `build/Aquadise.zip` (that one file,
about 800 KB). Upload the zip as an HTML5 game (itch.io and similar), or put the HTML file on any web
host. It also works opened straight from disk. Run the build again after any change; `build/` is not
kept in git. `node tools/check-game.js --build` checks every screen of the built file.

**As a Claude artifact** (the built file published as a page on claude.ai), `src/host.js` uses what that
page's host offers, and nothing changes anywhere else:
- **Downloads:** the artifact's frame blocks ordinary downloads, so BACK UP MY GAME, the album's SAVE PNG
  and its photo backup are offered through the host (the viewer confirms each). Backups are `.json` there
  (RESTORE A BACKUP reads both). A photo snap goes into the album without a download each time.
- **Cloud save:** a copy of the save in the viewer's own private space on their Claude account (nobody
  else, not even the artifact's owner, can read it), following the browser's save at most every 20 s
  and when the page is hidden. On opening, a newer copy (another device or browser) is offered: LOAD
  IT or KEEP THIS ONE; a browser with no game at all (cleared, or a new device) takes it by itself.
- The artifact declares `{ downloads: true, db: {}, user: {} }`. Tuning: `AQ.TUNING.host`.

## How it plays

- **Title screen (home):** the world drifts by behind the logo. Continue, New Game (asks to
  confirm when a save exists) or Controls. Esc → Home returns to it from the game.

- **Catching.** Creatures react to how close and how fast you are. Sneak, or drop bait to lure
  them out, then net them. Each species uses a reusable catch behaviour (hides, darts, schools,
  camouflage, timing windows, patrols, needs coaxing, and so on). The log lists a tip for every species.
- **Collection log tabs:** SPECIES (each biome's species, families grouped under a heading),
  VARIANTS (every rare colour variant, grouped by biome, with a "VARIANTS n/total" count) and NOTES
  (field notes from message bottles). Left/Right arrows or a click switch tabs; Q/E or the < >
  buttons switch biome. All counts are worked out from the data.
- **Tide Pools are dry land** (merged from the Milestone 2 prototype): you walk and jump on the
  shore and only swim once the water is deep enough to submerge you. Shallow pools are splashed
  through and deep ones can be swum in. Tap a pool with the net to try for a Glasswinged Minnow.
- **The sunken ship** in the Sunken Ruins has a door at the bow, a cabin door and two hatches.
  They open by themselves as you swim up and close behind you (listed in `data/world.js` `doors`).
- **Upgrades from chests:** NET, SPD, LAMP (wider light in dark places) and DEEP (how deep you can
  dive before the water gets heavy: you slow down, the view softens and you drift back up, never
  any damage). Limits are in `upgrades.depthLimitY`; level 0 reaches everything except the bottom of the
  trench's rounded floor, which each level lets you sink a little further into (level 3 reaches the bottom).
- **The HYDROPHONE (EAR, the fifth upgrade, levels 0-3):** found in chests like the others (older
  saves start at 0). It shows as an **EAR** row with pips under DEEP in the HUD (SNEAKING moved below
  it). The toast says "HYDROPHONE! (EAR LV n)" and a sonar blip plays, with a big ripple at the chest.
  - **Hearing:** some hidden creatures call now and then. A call is heard within
    `hydrophone.range` world px (100 / 200 / 340 / 520 for EAR 0-3): it plays from where it is
    (panned left / right, quieter and duller the further away it is, silent beyond the range:
    `AQ.Audio.playAt`, tuned in `audio.spatial`), and a small ripple shows there. The ripple's centre is
    a little vague (up to `hydrophone.jitter` 16 px off), less so close up and with a better hydrophone.
    A call you hear off screen shows a short arrow at the screen's edge pointing to it.
  - **Nothing needs hearing:** every call that makes a sound also shows a ripple or an edge arrow at
    the same range, so with the sound off (or for a player who can't hear) the game is the same.
  - **LISTEN (EAR 1+):** hold **Q** (`keys.listen`; on touch, hold the ear button beside SNEAK). The
    world dims a little, music and ambience fade down, you move at 60% speed (`listen.slow`), every
    source in range pulses with big ripples, and sources off screen get an arrow at the screen's edge
    (bigger and brighter = closer). Letting go brings everything back smoothly. It never pauses the
    game and the net still works; leaving the sea or opening any menu ends it.
  - Sounds (SONAR BLIP, LISTEN START, LISTEN STOP, TEST CALL) are on their own **HYDROPHONE** tab in the
    Sound Test, which also plays the ripple each one shows. They follow the volume, mute, the rate limit
    and the underwater muffling like every other sound.
  - Tips: the first hydrophone ("Hold Q to listen.") and the first call you hear. The Guide has a
    LISTENING page (and an EAR line on "Upgrades and chests"); the help line and the title's
    CONTROLS list mention LISTEN.
  - Nothing of it shows on the hill or in the building (ripples and arrows are cleared when you leave
    the sea). Ripple rings are drawn once per size into small cached canvases: with the maximum of 60
    ripples on screen while listening, the hydrophone's drawing takes about 0.3 ms a frame.
  - Tuning: `AQ.TUNING.hydrophone` (ranges, jitter, ripple sizes and timing, `listen.fade` / `duck` /
    `slow` / `dim` / `pulseEvery`, edge arrow sizes) and `AQ.TUNING.audio.spatial`.
  - **Testing:** set `debug.hydrophone: true` in `src/config.js`. Every game you load or start has EAR 3,
    four testing sources near the start call every few seconds (needing EAR 0, 1, 2 and 3), and an
    overlay shows every hidden sound source's true position (magenta crosses with labels; dim ones are
    out of your hearing), your level and range.
- **The collection-log button:** the discovered counter in the HUD's top-right corner ("31/83") is also
  a button, with a small book beside it. Click or tap it to open the collection log, just like L (which
  still works, as do the touch MENU and the title screen). It still shows the count exactly as before.
  - **Looks:** it lights up on hover with a tooltip, "COLLECTION LOG (L)" (the key name follows the
    binding; there's no tooltip with touch), and presses in while held.
  - **Safe to click:** a click or tap on it is used up, so it never swings the net or reaches anything
    underneath. With touch, its hit area grows to a thumb-sized 44 screen pixels without looking any
    different, and it never covers the touch MENU button.
  - **When it works:** everywhere the counter shows: the sea (also with the map open), the hill and the
    aquarium building. It's dimmed and does nothing whenever the log key wouldn't work (a scene
    transition, the guided dive's first question, the touch MENU panel, pause and the other menus), so
    it never opens on top of another menu.
  - **The glow:** until you've clicked it once (saved), it glows gently every few seconds, so players who
    don't read know it's a button.
  - The controls hint, the Guide's log page, the catch tip and the guided dive's log step ("click the
    counter, or press L"; on touch, "tap the counter") mention it.
  - Tuning: `AQ.TUNING.logButton` (`pulseEvery` 6 s, `pulseSeconds` 1.2 s, `touchPx` 44).
- **Glass panes (building material):** the one material used for every tank. Every chest holds 2-4
  panes on top of its upgrade; once all five upgrades are maxed, a chest holds only panes ("You found
  3 glass panes!"). The amount shows in the chest's toast. A small counter (a pane icon and the
  number) sits in the top-right corner of the HUD under the clock, once you've found any, and on the
  TANKS overview. Saved with the game; older saves start with 0. The first time you get some, a tip
  explains them. The name is `pane.name` in `data/lang/en.js` (change it there and every text follows).
  Tuning: `AQ.TUNING.panes` (`chestMin`, `chestMax`). **Testing:** set `debug.hundredPanes: true` in
  `src/config.js` and every game you load or start has 100 panes.
- **Bigger tanks (SIZE 0-3):** every tank, the nursery included, has a SIZE level, saved per tank
  (`AQ.State.tanks[id].size`; older saves are all size 0, today's tank). The tank screen's third tray
  tab, **TANK**, shows `SIZE n/3`, the counts and your panes, and an **EXPAND: 20** button with a pane
  icon. It's greyed out with the reason beside it ("Need 12 more glass panes." / "As big as a tank
  gets.", MAX SIZE). Pressing it asks first (what it costs, how much room the next size gives), then
  plays a soft building sound (TANK EXPANDED in the Sound Test) while a seam of new glass sweeps out
  to the new end of the tank, a blueprint until it arrives, and the view follows it.
  - **Physically wider, never squashed:** each size is wider (312, 468, 624, 780 px), drawn at the same
    crisp scale. The screen shows 312 px at a time and scrolls sideways (keys above, dragging the water
    with a mouse or a finger, the wheel, the strip on the lower rim, or carrying a piece to the edge of
    the view). Small arrows at the view's edges show there's more tank that way. Placing, moving,
    flipping and layering decor, info cards, hover and tap tooltips, the vibe tooltip, feeding (the
    shaker sprinkles where you're looking), undo and photo mode all work anywhere along it.
  - **Photo mode** captures the whole tank, however wide (in photo mode, scroll with the keys or by
    dragging; a tap that doesn't drag takes the photo).
  - **Room:** creatures spawn and swim across the whole width; capacity is read from the tank's size
    everywhere (new catches, moving creatures in from storage, graduates, old-save moves, the "12/18"
    count in the top bar, the nursery's room and its "breeding paused" limit). Crowding scales with the
    room: a tank's "comfortable" and "nervous above" numbers grow in proportion, so 12 creatures in a
    size-1 tank feel roomy, not crowded.
  - **In the building:** each tank's window keeps its size; a bigger tank's window slowly pans across
    the whole tank and back (`station.windowPanSeconds`), and shows a few more of its creatures.
  - Tuning (`AQ.TUNING.tank`): `capacity` [12, 18, 24, 30], `decorCapacity` [40, 60, 80, 100],
    `expandCost` [10, 20, 35] panes, `width` [312, 468, 624, 780]; the nursery's room by size is
    `nursery.capacity` [40, 60, 80, 100]; scrolling speeds `aquarium.scroll`; the animation length
    `aquarium.buildSeconds`; the keys `keys.scrollLeft` / `keys.scrollRight`.
- **ONE PAIR EACH (TANK tab):** arranges the tank to show one ♂ and one ♀ of every species that
  lives there (two of a species without sexes), bringing creatures in from the tank's storage and
  sending the extras to storage. It always asks first ("Move 7 extras to storage and bring 2 from
  storage into the tank?", CONFIRM / CANCEL) and never removes anything: creatures only move between
  the tank and its own storage. Which one is shown, best first: a rare variant (✦), an adult over a
  still-growing baby, one already in the tank (so nothing swaps for no reason), then the oldest. A
  courting pair always stays (it is already a ♂ and a ♀), so breeding carries on; that's the one case a
  rare variant may wait in storage instead. A species with only one sex collected shows the one it has.
  If every pair doesn't fit the room, complete pairs go in first (the species you have the most of
  first), then singles, and the question says what waits in storage and which size fits them all
  ("A pair of each needs room for 18: expand the tank to size 1"). Logic: `src/pairs.js`. Not in the
  nursery.
- **Releasing creatures:** every info card has **RELEASE**: a creature in the tank (click it), one
  waiting in storage (the small "i" on its FISH-tray tile opens its card, with INTO TANK and RELEASE) or a
  baby in the nursery. The TANK tab has **RELEASE EXTRAS** and **SELECT TO RELEASE**. A released creature
  swims up and away with a sparkle and a soft chime (RELEASE CHIME in the Sound Test), with a quiet note
  ("Goodbye, Ribbonmane! Released into the sea."). It's simply removed from your collection: no wild
  respawn trick, and nothing else changes. The log's discovered species, the ♂ / ♀ slots, the
  rare-variant marks, the "bred" marker and the catch counts all stay exactly as they are
  (`src/release.js` never touches the log). A courting pair that loses one simply stops courting.
  - **Always asks:** every release asks for confirmation first.
  - **A second, clearly worded question** comes before releasing a rare variant (✦), the last ♂ or ♀ of
    a species you have (or the last one of a species without sexes), a nursery baby or one still growing
    ("This is a rare variant (✦). Release it anyway?", RELEASE ANYWAY / CANCEL).
  - **RELEASE EXTRAS** only takes from the tank's storage, never from the tank itself or the nursery. It
    keeps one pair of every species (the same pair ONE PAIR EACH would show), every rare variant, the
    last of a sex and anything still growing, and shows a preview first ("Release 9 creatures from
    storage? Keeping one pair of every species, all rare variants and anything still growing.").
  - **SELECT TO RELEASE** is the careful way: the tray shows the storage creatures, a tap or click
    picks one (a warm frame and a tick), and RELEASE n / DONE replace the tabs. If any picked one
    deserves a second look, you're asked about those first (RELEASE THEM TOO / KEEP THOSE), then the
    final CONFIRM. Esc or DONE leaves select mode.
  - Tuning: `aquarium.releaseSeconds` (how long the swim-away takes).
- **New catch behaviours:** `mirror` (copies your swimming mirrored; hold still and it drifts in),
  `lure` (a glowing decoy on a stalk; net the dim creature beside it, not the light) and `midair`
  (leaps out of the water; only nettable in the air). See the header of data/creatures.js.
- **The TRACKER behaviour (hidden callers, for the hydrophone):** the creature hides, camouflaged
  (nearly see-through), at one of a few spots near its home (`params.spots`, `spotAt`, `spotR`). It
  calls at random intervals (`callEvery`), with its own sound and a ripple (heard and shown only
  within your hearing range, and only at its `requires_hydro` level or above). Every few calls
  (`callsPerSpot`) it slips off, unseen, to another of its spots. A net landing on its spot catches
  it. A near miss (the net within `hydrophone.nearMiss` = 2x its catch distance) makes it go quiet
  for a few seconds (`quiet`) and move. Within `hydrophone.shimmerR` (60 px) it shimmers faintly at
  any level, so it can always be found by chance close up, even below its hydrophone level. Extras:
  `burst` (several calls in a row), `echo` (a fainter, later, offset second ripple) and `edgePulse`
  (the screen's edges pulse gently with each call). The log shows "needs hydrophone n" and "Hides
  and calls" lines. Hidden callers make no creature-voice sounds (their call is the only cue, and it
  is always also shown). Swings that miss count toward the net-spam nudge like any other.
- **Six hidden callers (the hydrophone update, roster 83):** each hides (nearly see-through), calls
  with its own sound and ripple, and has a log hint, likes, field notes and a message bottle you can
  reach without any upgrade. Their calls are on the Sound Test's HYDROPHONE tab.
  - **Chime Shrimp** (Coral Shelf, crustacean, EAR 0): "tink-tink" every 3-5 s, moving between three
    crevices just past where you first dive in.
  - **Chirrup Frog** (Mangrove, amphibian, night only, EAR 1): three chirps (three ripples), then a pause.
  - **Hollow Piper** (Sunken Ruins, fish, EAR 1): a low hum that moves between walls, pipes and hull openings.
  - **Echoshell Snail** (Flooded Cave, gastropod, EAR 2): each call makes two ripples, the real one
    and a fainter, later echo a little to one side.
  - **Murmur Seal Pup** (Ice Shelf, mammal, EAR 2): a lullaby hum just under the floes; it doesn't
    startle (`calm`), so it's easy to net once found.
  - **Deep Drummer** (Trench, large slow fish, EAR 3): a heartbeat thump; the screen's edges pulse
    gently with each beat while you can hear it, with a big ripple.
  - Tuning: each one's `params` in `data/creatures.js`; their sounds are `call_*` in `src/sfx.js`.
- **Nine new creatures:** Auroravein Squid (ice, night), Moonshell Crab (tide pools,
  night), Ribbonmane (kelp, mirror), Candlepolyp (coral plant, blooms at night), Skyleap Flyfish
  (open ocean, mid-air), Sail Turtle (open ocean), Pressure Tortoise (bottom of the trench, depth 3),
  Bellcrab (ruins) and Firefly Frog (mangrove, night, lure). Existing creatures have no new gates.
- **Axolotls (Lush Cave):** five natural colours, each its own species with its own log entry,
  sexes and breeding: Azalea (pink), Aurum (gold), Pluvia (cyan), Viridis (green) and Navious (blue).
  A pair always has babies of its own colour. They share a `family: 'axolotl'` tag, so the log groups
  them under an AXOLOTL heading. Azalea and Viridis are common, Pluvia and Navious uncommon and Aurum
  rare: the weights (and how many axolotls are out at once) are `AQ.data.families.axolotl` in
  `data/creatures.js`. Their rare bred variant is a pattern (white with gold speckles), not a hue
  shift, so it never looks like one of the five colours. Older saves: the pale pink lush-cave species
  they replace becomes the Azalea Axolotl (catches, log, tanks, storage, eggs and courting pairs).
- **Message bottles + field notes:** one bottle per species, lying on the seabed, on the Tide Pools
  shore or bobbing at the surface in that species' biome. They glint softly; swim (or walk) into one
  to pick it up, like a chest. Found bottles are saved and never come back. Each holds a field
  researcher's notes on its species (`lore.<id>.*` in `data/lang/en.js`): an epithet, an invented scientific name and a
  few lines of biology. The species' name only appears once you've caught it ("this creature"
  until then). Read them on a species' entry page (ENTER or click in the SPECIES tab, in its Field
  Notes section) or in the NOTES tab, grouped by biome. The log header shows "BOTTLES FOUND n/total". Pickup toasts (and every other toast)
  sit just above the controls hint at the bottom of the screen while it is showing, never on top of it.
  Placement is the same every time (seeded), never inside terrain, and every bottle can be reached
  without any upgrade (checked with the sea scene's own "can the player be here" test and a flood
  fill from the start that stops at the level-0 depth limit). Tuning: `AQ.TUNING.bottles`
  (pickup radius, glint, glow, spacing, share floating at the surface).
- **Distant seagulls:** wherever the sky shows (the sea surface, the Tide Pools shore and the hill),
  a small flock of 1-4 tiny V-shaped gulls now and then drifts slowly across, flapping between two
  wing frames and moving less than the camera so they feel far away. Day, dawn and dusk only (they
  fade away at night), tinted to suit the sky; scenery only. A very faint, rate-limited gull cry plays
  as a flock passes, through the ambience volume (and mute). Tuning: `AQ.TUNING.gulls` (how often,
  most flocks at once, flock size, speed, parallax, flap speed, cry volume and gap).
- **Shooting stars (scenery):** at night (the shared day/night clock) a thin bright streak with a short
  fading trail now and then crosses the sky wherever it shows: the sea surface, the Tide Pools shore and
  the hill. Under the surface you see a faint glow sliding through the water instead (fading with
  depth). In the aquarium building, which is in space, a streak now and then passes outside a porthole
  you can see, day or night. Each streak has a very soft whoosh on the ambience volume (and mute);
  it's in the Sound Test as SHOOTING STAR. Tuning: `AQ.TUNING.shootingStars` (how often, speed, trail
  length, angle, tints, underwater glow, sound volume).
- **No fail state.** Hostile creatures only knock you back. Air is unlimited.
- **Progression** comes only from chests: a bigger net (3 levels) and faster swimming (3 levels),
  the LAMP, DEEP and EAR (hydrophone) upgrades, and glass panes for building bigger tanks.
  Six chests exist at a time, and they despawn and respawn around the world.
- **Getting to the aquarium.** Walk left off the far edge of Tide Pools (by the little signpost)
  and the screen fades to a separate hill scene. Walk up the hill and stand in the UFO's beam,
  then press **E**: you're lifted up and arrive in the aquarium building, which floats in space.
  Inside there's normal gravity. Walk, jump and climb the ladders, and press **E** at a tank to tend
  it, or at the DIRECTORY console for the overview of every tank. The BEAM PAD on the ground floor
  (**E**) sends you back to the hilltop. Optional: **V** zooms out to the whole building so you see every
  tank at once, while you keep control of the robot (default in `AQ.TUNING.station`, your choice is saved); walk down the hill's right edge to return to Tide Pools.
  The hill and the building are their own scenes and never appear on the world map. The game
  saves which scene you're in. Caught creatures still go straight to their tank. (The old Tab
  shortcut is a test-only setting: `AQ.TUNING.debug.tabOpensAquarium`, off by default.)
- **One-time tips (optional, never blocking).** Short, friendly tips pop up the first time something
  happens: a creature notices you, your first bait, first catch, closing the log for the first time,
  your first chest, heavy deep water, the first evening, a message bottle, a falling star or meteor
  shower, the hill's UFO beam, the aquarium building, your first tank, a new star level or unlock, a
  ♂/♀ pair sharing a tank, the first courtship and baby, and a creature's first bump. One at a time,
  with a quiet gap between them, in a small box where nothing else draws (out in the world: the top
  centre under the area name; on the tank screen: the bottom-left, over the sand). They never show
  mid-netting, during a transition, in photo mode or in a menu, and any key or click closes one (Esc
  and clicks on the box don't do anything else). Each shows once; seen tips are saved. HINTS ON/OFF and
  RESET TIPS are in the Sound settings (pause menu or title). Older saves skip every tip their own
  progress shows they already know. Text: `tip.*` in `data/lang/en.js` (key names are filled in from the real
  bindings, see below). Sounds: NEW TIP and STEP COMPLETE in the Sound Test. Tuning: `AQ.TUNING.tips`.
- **Optional guided first dive.** NEW GAME on a fresh save asks "Want a quick guided dive?" (YES /
  NO THANKS; Esc is no thanks, and the answer is saved). It's a short checklist shown one step at a
  time in the top-left corner (STEP n OF 9), with a soft glowing ring and arrow near the thing to do:
  walk, hop onto the rocks, wade into the deep water and swim, sneak up on a little minnow, swing the
  net, catch it (a very easy Glasswinged Minnow waits in the water for you: it's a real catch), drop
  bait, open the log, done. Each step completes when you actually do it (a soft chime), nothing ever
  pauses or takes your controls, and if you wander off it just waits (it dims, and hides away from the
  sea). SKIP skips a step, STOP ALL ends it. The last step points out the log button (the counter) and
  the Guide. It never changes your progress.
- **REDO TUTORIAL** (pause menu, title screen under CONTROLS and GUIDE, and the Guide's left page) runs the
  guided dive again from anywhere (`src/redo.js`).
  - **It asks first:** "Redo the tutorial?" with "Also show the tips again?" YES / NO (NO by default:
    tips are marked unseen only if you say YES), LET'S GO / CANCEL (Enter / Esc work too).
  - **The trip there:** away from the Tide Pools' start (the hill, the building, a tank screen, far out at
    sea, or the title screen), it says "You'll go to the Tide Pools and come back here after", then fades
    to the starting spot and starts the dive.
  - **The trip back:** when the dive finishes, is skipped through or stopped (STOP ALL), it fades back to
    where you were (the same scene and spot, or the tank screen you came from), with the scene's own
    safety check, and a toast: "Tutorial done! Back where you were." The way back is kept in the save
    (`tutorial.redo`), so a reload mid-dive still brings you back.
  - **Progress stays as it is:** the log, upgrades, bottles, panes, tanks and breeding never change.
    The dive's easy minnow is a real creature, so catching it counts as a normal catch.
  - Tuning: `redo.nearStart` (closer than 400 px to the start, the dive just begins where you are, with
    no trip). Text: `dive.*` in `data/lang/en.js`. Tuning: `AQ.TUNING.dive`. Testing: set
  `debug.tutorialReset: true` and press **R** to restart the dive and reset every tip
  (`debug.tutorialResetKey`).
- **Friendly nudges for players who struggle** (`src/nudges.js`): now and then, a short, light line in
  the tip-box style (top centre, with a small icon and the soft "new tip" sound) when someone seems
  stuck. They never mention the log or the Guide and are never bossy, never pause or block anything,
  and go after 5 seconds or when you do something else (a click on the box closes it too).
  - **Where they can happen:** only active play in the sea counts. Never in a menu, the guided dive (or
    its question), a transition, photo mode or the tank and nursery screens.
  - **Three situations,** each with its own 12 lines (`nudge.*` in `data/lang/en.js`), shuffled so a
    line doesn't repeat until all of its kind have shown (the shuffle is saved):
    - **net spam** (teasing): 12 swings in 20 seconds with no catch (holding to pry isn't a swing), or 4+
      clicks a second for 3 seconds;
    - **no catch for a long time** (encouraging): 4 minutes of active play without a catch (3 in a game
      with nothing caught yet); being away from the keys for more than 20 seconds doesn't count. A bigger
      collection waits longer, since the rare ones take time (`nudges.drought.bySpecies`): 5 minutes
      with 20+ species, 6 with 40+, 7 with 50+, 8 with 60+, 10 with 70+. Never once every species is
      caught (`nudges.drought.maxSpecies` can also stop it from a number of species on). These
      also show a small REDO TUTORIAL button (`nudges.droughtRedoButton`);
    - **key mashing** (silly): the same key that does nothing in the sea (the interact key, say), 6
      times in 8 seconds.
  - **Rate limits:** at most one every 90 seconds and 3 per 10 minutes, none within 60 seconds of a
    catch, and none while a tip or toast is showing (tips wait for a nudge, too). Players can turn them
    off with **NUDGES** (SETTINGS > OPTIONS, ON / OFF, saved, on by default; tips stay on), or with HINTS
    off (tips and nudges); `nudges.enabled` turns the whole feature off for everyone.
  - Tuning: `AQ.TUNING.nudges`. **Testing:** set `debug.nudges: true` and press **Y** in the sea to show
    one right now (it skips the rate limits), cycling net spam, no catch, key mashing
    (`debug.nudgeKey`).
- **The GUIDE.** A small paged field-guide book: from the title screen (GUIDE), the pause menu
  (GUIDE) or the help line's key (**I** by default, `keys.guide`). Left/right, A/D or the arrows turn
  the page; Esc or the guide key closes it. Ten short pages, each with a picture: moving, swimming and
  sneaking; catching (the net, bait and how creatures behave); upgrades and chests; day, night and
  night events; getting to the aquarium; tanks; sexes, breeding and rare colors; the log and message
  bottles; photo mode; sound and settings. A page (or line) about a feature the build doesn't have is
  left out. Text: `guide.*` in `data/lang/en.js` (the page list: `data/tutorial.js`); key names and numbers like the day length or the
  rare-color odds are filled in live from the bindings and config.js (`{k:...}`, `{c:...}`, `{inv:...}`).
- **REDUCE FLASHING.** In SETTINGS > OPTIONS (pause menu or title), saved with your other settings.
  When it's on: the photo camera flash becomes a faint, slow fade instead of a white flash; shooting
  stars, the underwater glow and falling stars are dimmer and slower (and meteor-shower skies calmer);
  a storm's lightning is a soft distant glow instead of a flash;
  a falling star lands with a soft glow instead of a sparkle burst; the UFO beam, its lights and the
  beam pad hold still instead of animating and pulsing (and the station beam eases up instead of
  jumping bright); scene fades are smooth instead of stepped; and fast blinking is held steady: your
  stun blink, the firefly frog's flickering decoy, the map's "you" dot and star marker, the HUD star,
  the meteor-shower sparkle, tank nervous drops, the photo REC dot, NEW labels, the selected-creature
  marker and the Variants outline. A one-time tip mentions it the first time a flash plays; the
  Guide's Sound page too. Tuning: `AQ.TUNING.calm`.
- **SAVE & BACKUP** (one button, full width, on the title screen and in the pause menu;
  `src/savefile.js`). The game uses plain words: BACK UP and RESTORE, never export / import.
  - **The panel:** a status block ("Your progress saves automatically in this browser.", "Last saved:
    just now / 3 minutes ago", "Last backup: never / today / 3 days ago"; the last backup's time is kept
    in the save, `AQ.State.backups`, and survives a restore), two big buttons, BACK UP MY GAME and
    RESTORE A BACKUP, a short explainer, and a small ERASE MY PROGRESS apart at the bottom. On the title
    screen with no save, RESTORE is the highlighted one ("Have a backup? Restore it here."). Keys
    (up / down / Enter / Esc), the mouse and touch all work.
  - **BACK UP MY GAME** makes `Aquadise-backup-YYYY-MM-DD-HHMM.aquadise` (local time to the minute, so a
    second backup the same day never gets the same name) with the same save data inside as always. It
    uses the generic file type `application/octet-stream`, so browsers keep the `.aquadise` ending
    instead of adding `.json` or `.txt` (checked in Chromium: the download is named exactly that). On a
    phone that can share files it opens the share sheet; everywhere else it's a download. Then
    "Backup saved!" with the file name, "Your browser put it in your Downloads folder." and **WHERE IS
    IT?**: 3 short steps for the player's browser (Chrome, Edge, Firefox, Safari, iPhone / iPad,
    Android, or a general answer) and a reminder to keep the file somewhere they'll remember.
  - **RESTORE A BACKUP** opens the file picker (backups, and the older `Aquadise-save-DATE.json` files,
    which still restore), checks the file carefully (an Aquadise save, the right structure, a version
    this game understands) and refuses anything else with a friendly message, asks before replacing the
    current game, and loads it through the normal loading and migration. The current game becomes the
    safety copy.
  - **BACK UP TO ONE FILE** (only where the browser can: Chrome and Edge on a computer, through the File
    System Access API; the button is hidden everywhere else). The first time, the browser's own save
    dialog asks where to keep the file (suggested name `saveFile.oneFileName`). The game remembers that
    file (its handle, in IndexedDB, per browser) and the button becomes **UPDATE MY BACKUP**, which
    writes over the same file without asking again. If the browser wants permission again, a calm "One
    quick check" panel explains it and the ALLOW click asks the browser. If the file was moved, renamed
    or deleted, "Can't find your backup file" offers CHOOSE AGAIN; USE ANOTHER FILE switches files. Closing
    the dialog changes nothing. The file is the same backup as BACK UP MY GAME, so RESTORE A BACKUP reads it.
  - **COPY SAVE CODE / PASTE SAVE CODE:** the save as one line of text, for a note or an email:
    `AQ1.<z|j>.<length>.<checksum>.<data>` (code version; compressed with CompressionStream 'deflate', or
    plain where that's missing; the data's length, so a cut-off code is told apart from a damaged one; a
    CRC-32; base64url). A full collection is about 3,000 characters. COPY puts it on the clipboard and
    says roughly how long it is; if the browser won't allow the clipboard, the code shows in a box to
    copy by hand (SHOW CODE shows it again). PASTE opens a box; spaces and line breaks are ignored (emails
    wrap long lines); a cut-off, damaged, unknown or newer code gets a friendly message (with TRY AGAIN);
    a good one goes through the same checks, confirm and restore as a file. A whole save pasted as text
    works too.
  - **Last backup** counts all three kinds (a file, the one file, a code), and the status block says which
    ("Last backup: today, as a save code"). A backup only counts once it really happened: a closed
    dialog or a refused share changes nothing.
  - **ERASE MY PROGRESS** asks twice: first "Back up first?" (BACK UP FIRST / ERASE ANYWAY / CANCEL),
    then "Erase everything?". Backups already made are never touched.
  - **Safety:** before every save the previous good one is kept as the **SAFETY COPY** (an automatic
    hidden copy). If your save can't be read, the title asks whether to use the safety copy (or restore a
    backup) or start fresh, and the unreadable save is never overwritten: starting fresh keeps it aside
    (`aquadise.save.v1.unreadable`). If the browser blocks saving (e.g. private browsing), the game keeps
    running, says so once, the title / pause screens show a small note, and BACK UP MY GAME and RESTORE
    still work (a restore then lasts for the session).
  - **Why it waits for the click to finish:** some browsers only allow a download, the file picker or the
    share sheet during the click or tap itself, and the game sees a click a frame later. So these run
    when the button is let go (`saveFile.gestureWaitMs`).
  - **Keeping the save:** after the first catch the game quietly asks the browser to treat its storage as
    important (`navigator.storage.persist`, once per browser; Firefox may show its own small question,
    the others decide by themselves). If the browser says yes, the status block adds "Your browser will
    try to keep this save safe." (and nothing if not). It makes the browser less likely to tidy the save
    away when space runs low; it doesn't protect against clearing browser data, so backups still matter.
    The answer is checked each session and never stored in the save.
  - **Backup reminder:** only when all of these hold: real progress (`saveFile.remindPlaySeconds` of
    play, counted in the save as `AQ.State.backups.play`, or `remindSpecies` species); no backup yet or
    the last one older than `remindDays`; a calm screen (the title or pause menu with nothing else open,
    never mid-play, mid-transition, on tank screens or in the guided dive); at most once a session. It
    offers BACK UP NOW, LATER (asks again after `remindLaterDays`) and DON'T REMIND ME (off for good;
    SETTINGS > OPTIONS > BACKUP REMINDERS turns it back on). While a reminder is due, the SAVE & BACKUP
    button has a small dot and the last-backup line is highlighted. The pause menu shows "LAST BACKUP:
    ..." only once the last backup is older than `remindDays`.
  - A one-time tip after `saveFile.tipAfterPlaySeconds` of play points to SAVE & BACKUP (skipped for
    players who already made a backup), and the Guide has a **Saving and backups** page.
  - Tuning: `saveFile.maxImportBytes`, `saveFile.gestureWaitMs`, `remindPlaySeconds`, `remindSpecies`,
    `remindDays`, `remindLaterDays`, `tipAfterPlaySeconds`, `oneFileName`.
- **Key bindings in one place:** `AQ.TUNING.keys` in config.js (plus `interactKeys`, `audio.muteKey`,
  `photo.key`, `station.zoomKey`). The game reads them, and the help line, the title's CONTROLS panel
  and every tip show key names from them (`src/keys.js`), so changing a key changes the text too.
- **Weather.** Each part of the sea that reaches the surface (tide pools, coral, ruins, open ocean,
  kelp, mangrove, ice) has its own weather: calm, breezy, choppy, rain, fog, or a rare storm night. It
  follows real time, a stretch at a time (45 minutes, `AQ.TUNING.weather.stretchMinutes`), changing
  slowly, and blends from one region into the next as you swim along. A storm only rages at night (by
  day it's rain, building at dusk). How it looks: a greyer sky and clouds, rain streaks and rings on the
  surface, taller waves with whitecaps, a fog veil (thicker depth haze on GRAPHICS LOW-HIGH), a darker
  sea in rain and storms, and lightning: a short flash with a far-off bolt, or with REDUCE FLASHING
  only a soft distant glow. Every graphics level has it, CLASSIC included. The HUD's sun / moon icon
  shows the weather where you are, a region's weather shows under its name as you swim in, a short line
  says when it changes, and the map (M) shows each region's weather above it. The hill shares the tide
  pools' weather. Never bad for you: nothing is lost and nothing gets harder. Kinds and how likely each
  is per region: `data/weather.js`; saved: a seed only. Testing: `debug.weather` (one kind everywhere),
  `debug.weatherKeys` (3 steps the weather where you are).
  **How it sounds** (`src/weathersound.js`, `AQ.TUNING.weather.sound`): above the water, rain is a hiss
  and a patter of drops; just below the surface it becomes a low drumming with soft plinks, fading out as
  you dive (silent below `hearDepth`). Wind rushes in gusts, rough water washes, and thunder rolls in a
  moment after each lightning flash (farther = later and softer). ATARAXIA leans with it: darker and
  softer in rain, hazier in fog (softer, longer notes), lower and slower in a storm
  (`AQ.TUNING.ataraxia.weather`). In a storm the hydrophone's calls sound quieter and duller, with a
  faint crackle while you LISTEN; what you can hear and its ripples stay exactly the same. The Sound
  Test's AMBIENCE tab plays each weather sound on its own, and THUNDER is an effect a recording can
  replace.
  **Weather life:** three creatures only come out in some weather (`weather:` in `data/creatures.js`):
  the Mistbell Jelly drifts under the ice in fog, the Raindrop Darter leaps for raindrops in the
  mangroves when it rains (or storms), and the Thunderhead Ray glides in under any stormy sea at night
  (it lives in the open-ocean tank). When the weather moves on they slip away, like night creatures at
  dawn. Each has field notes in a bottle and a log tag (FOG ONLY, RAIN ONLY, STORM NIGHTS); the Guide
  has a WEATHER page; badges: WEATHER WATCHER (be out in 3, then all 6 kinds of weather) and RAIN OR
  SHINE (catch all three).
- **Creature friendships.** Stay calmly near a wild creature for a few seconds (slow or sneaking, net
  away): that's a visit, one per stay. After 6 visits on different trips, that species is your friend
  (`src/friends.js`, `AQ.TUNING.friends`). Friends swim along beside you for a while, glow softly when
  you're near, and now and then leave a gift to swim into: a shell (a keepsake) or a shiny bit of glass
  (+1 glass pane). In your tanks a friend's cousins show a small heart, and the log tags friends with ♥.
  Badges: NEW FRIEND (1 / 5 / 15 kinds) and KEEPSAKES. A Guide page explains it. Nothing is lost if you
  never do it, and catching works as before.
- **Hidden grottoes.** Cracks in the rock (a dark fissure, loose pebbles, now and then a glint) hide
  small rooms, a couple in each part of the sea where the rock is thick enough (`src/grottoes.js`).
  Swing the net at a crack and hold it there to pry the rock loose: it crumbles into a little
  water-filled room with a scene (an old treasure corner, a crystal garden, a forgotten statue), a plant
  growing in the dark, or a message bottle holding a letter (the log: NOTES > GROTTOES). Found grottoes
  stay open (saved) and are marked on the map; badge: GROTTO FINDER. Placement is worked out from the
  world, the same every time: only where the rock is thick enough (it never breaks into other water),
  reachable from the start without upgrades, away from chests and bottles. Closed grottoes are solid
  rock, so nothing can spawn inside one. Tuning: `AQ.TUNING.grottoes`.
- **Migrations.** Now and then (every 9-18 minutes of play in the sea, `AQ.TUNING.migrations`) a whale,
  a school of mantas or a line of sea turtles crosses the open ocean, far off behind the scenery
  (`src/migrations.js`, `data/migrations.js`). They call as they go, so with the hydrophone you hear
  them (ripples, edge arrows, LISTEN's pulses) before you see them. Never catchable, just watched. The
  first time you see each, a field note is added (log > NOTES > SIGHTINGS) and a badge is earned (Whale
  Watcher, Manta Parade, Turtle Train). Each is likelier in its season (whales in winter, mantas in
  summer, turtles in autumn) and while you haven't seen it yet. Testing: `debug.migrationKeys` (5).
- **Night lights.** In the dark (night in the sunlit sea, and always in caves and the deep), swimming
  stirs up glowing plankton: blue-green sparks in your wake, a little cloud of them when you swing the
  net, and glowing creatures leave a soft trail in their own colour (`src/nightlights.js`). The darker
  it is the brighter they are; clouds and rain dim them (clear nights are best). On GRAPHICS MEDIUM /
  HIGH a soft real light follows your wake; REDUCE FLASHING: no twinkle; LOW EFFECTS: half as many.
  Tuning: `AQ.TUNING.nightLights`.
- **Seasons.** Spring, summer, autumn and winter cycle over real days (7 each,
  `AQ.TUNING.seasons.daysPerSeason`); a new game (or an older save, the first time) starts on the first
  day of spring, and each season eases into the next over its last 12 hours. How each looks
  (`data/seasons.js`): the sky and the sunlit water lean toward the season (spring's green shallows,
  summer's brightness, autumn's warm gold, winter's cold pale blue); the coral, kelp and seagrass change
  colour (the terrain is redrawn when the season turns, one region a frame; nothing moves); coral spawn
  drifts up off the reef in spring; in winter ice floes drift past the ice shelf and snow falls over the
  ice; on the hill the grass turns gold with leaves drifting down in autumn and lies under snow in
  winter. Every graphics level, CLASSIC included. The HUD shows a small season mark left of the sun /
  moon, the map shows the season and its day, and a short line says when a new one arrives. Saved: when
  the first spring began (a number). Testing: `debug.season`, `debug.seasonKeys` (4 = the next season).
  **Seasonal life** (`season:` in `data/creatures.js`): the Blossom Nudibranch on the spring coral, the
  Sunfleck Butterflyfish on the summer coral shelf, the Amberleaf Pipefish hiding in autumn's golden kelp,
  the Frostfin Icefish under the winter ice, and two plants: Sea Blossom (spring, the tide-pool slope)
  and Frost Lace (winter, the icy seabed). Each has field notes in a bottle and a season tag in the log.
  Catching each season's creature unlocks its decoration (Blossom Coral, Sun Shell, Amber Kelp, Snow
  Chunk; `unlock: { species }` in `data/decorations.js`). Spring is spawning season: in the tanks,
  courting starts more often and tanks rest half as long between babies (`breeding.spring`).
  **Seasonal sound and settings:** ATARAXIA takes on each season's colour (spring lighter and livelier,
  summer bright and full, autumn warmer and slower, winter sparse with frosty glass notes;
  `AQ.TUNING.ataraxia.seasons`), and songs tagged for a season (`seasons:` in `data/songs.js`: coral in
  spring, tide pools in summer, kelp in autumn, open ocean in winter) are picked twice as often then
  (`delta.seasonFavour`). SETTINGS > OPTIONS > SEASONS: CHANGING / STAY IN (season) pauses the seasons
  exactly where they are and lets them flow on from there (saved with the game). The Guide has a SEASONS
  page; badges: A WHOLE YEAR (play in all four seasons) and FOUR SEASONS (find every seasonal creature
  and plant).
- **Falling stars and meteor showers.** Some nights a star visibly falls and lands somewhere in the
  sea or on the shore: always a spot you can reach at upgrade level 0 (the same scan and checks as the
  message bottles), with a clear drop from the sky (never in a cave), never inside terrain, past the
  depth limit or on top of you. It lands with a burst and a soft descending chime, and a soft light
  column rises from the spot so you can find it from far away. In open water a small group of Starfall
  Minnows appears; on the shore or the sandy seabed, an Aerolite Crab. They glow, wait a few real
  minutes (`lingerMinutes`, default 3) and then fade out slowly (once faint they can't be netted).
  They're caught like anything else and follow the usual ♂/♀ balancing (the sex you're missing is more
  likely). A toast says where it fell ("A shooting star fell near the Kelp Forest!"), the map (M) shows
  a sparkling star at the spot, and a little star sits next to the HUD moon while something is waiting.
  - **Meteor showers:** on rarer nights (about one in 5-6) the sky fills with shooting stars all night
    and 2-4 stars land at different spots; each landing may also bring a Comet Ray. It's announced at
    dusk ("The sky is full of falling stars tonight") with a gentle shimmering music cue and a small
    sparkle next to the HUD moon. The cue (METEOR SHOWER) and the landing chime (STAR LANDS) are in the
    Sound Test.
  - **Schedule:** nights are counted at dusk and each night's plan is seeded from the world seed and
    the night number and saved, so reloading never re-rolls it. Catch-up: a star always falls at least
    every 3 nights. Stars only fall at night and only in the sea, but it all keeps going wherever you
    are (the hill, the building, a tank): come back and the star may still be waiting. Waiting stars
    are saved too.
  - Tuning: `AQ.TUNING.starfall` (star / shower chances, catch-up, stars per shower, Comet Ray chance,
    when in the night they fall, water vs shore, group size, how long they wait and fade, distances,
    the light column, chime volume).
  - Testing: set `debug.starKeys: true` in config.js; then (any time, even by day) **G** makes a
    star fall right now and **J** starts a meteor shower right now (2-4 stars over the next ~20 s).
    The keys are `debug.fallStarKey` / `debug.showerKey`.
- **Starfall tank and its three creatures.** The building's 3rd floor has a new tank, STARFALL: deep
  indigo water, drifting twinkling star motes and a faint glow welling up from the middle. It's in every
  list of tanks (the DIRECTORY / TANKS overview, the whole-building view, Q/E switching, vibe tooltips,
  photo mode). Four themed decorations: Stardust Patch (always available), Meteorite Rock, Crater Bowl
  and Star Lantern (unlock at its 1st, 2nd and 3rd star tiers). Its creatures have no wild spawn; they
  only appear through night events (falling stars and meteor showers):
  - **Starfall Minnow** (fish, darts): tiny and glowing, in small groups where a star lands in water.
  - **Aerolite Crab** (crustacean, wary): a shell like a space rock, where a star lands on the shore or sand.
  - **Comet Ray** (fish, curious): larger, with a glowing tail; only during meteor showers, the rarest.
  They follow the same rules as everything else (♂/♀, breeding, rare variants, likes, moods, photo
  mode). The log gives them their own STARFALL page with "FALLING STARS ONLY" / "METEOR SHOWERS ONLY"
  tags. Each has field notes in a message bottle: the minnow's on the Open Ocean seabed, the crab's
  on the Tide Pools shore, the ray's on the Coral Reef seabed (set by `bottle` in `data/creatures.js`).
  Data: `AQ.data.specialTanks` + `tankStyles.starfall` (data/aquarium.js), the creatures' `event` field.
- **Predator wing.** The building's 4th floor holds 5 predator tanks (Reef, Open-Water, Deep, Cave
  and Swamp Hunters). Every creature marked `predator` lives there instead of in its biome's tank;
  the grouping is data in `data/aquarium.js` (`predatorTanks`). Each floor has 5 tank slots
  (`data/scenes.js`); unused slots stay dark. Old saves move predators over automatically.
  Creatures only get nervous when a tank is crowded (more than `aquarium.nervousAbove`).
- **Sexes.** Every animal is ♂ or ♀ (plants have none; `sexes: 'none'` in data/creatures.js
  opts a species out). Males have a small cyan marking. The log tracks both: a species is
  *discovered* when you catch either sex and *complete* with both. Once you have one sex, the other
  spawns more often (`sexes.missingBias`).
- **Breeding (optional).** A ♂ and ♀ of the same species living in one tank may court (they swim
  together with hearts) when the tank has at least `breeding.minStars`, was fed recently and nobody
  is nervous. When the courtship finishes, the egg (a baby for mammals) appears in the **Universal
  Nursery**, never in the parents' tank, with a little sparkle by the parents if you're watching
  them; eggs hatch there and babies grow up over `breeding.growMinutes`. It all runs on real time,
  wherever you are in the game. The log marks species you've bred with a ♥. Nothing requires it.
  The parents' tank's star tooltip says when an egg is on its way or a baby is in the nursery.
- **The Universal Nursery** (3rd floor, next to Starfall; NURSERY in the directory, the TANKS
  overview, the whole-building view and Q/E). A soft, warm, pastel tank where babies of every species
  and biome live together, predators included: babies never stress, scare or eat each other, so no
  predator rules apply. Only bred babies can be in it, never caught adults. It has its own room
  (`nursery.capacity`: 40 at size 0, then 60, 80 and 100 if expanded, counting babies, grown babies
  and eggs; shown as ♥ n/40); when it's full, breeding pauses everywhere and the parents' tooltip says
  "BREEDING PAUSED: THE NURSERY IS FULL, GRADUATE SOME BABIES".
  - **A full nursery is easy to spot.** The moment it fills up, a toast says "The nursery is full.
    Breeding is paused. Graduate some babies." (once: it only comes back after the nursery has had room
    and filled up again; saved as `flags.nurseryFullWarned`). While it's full, a small amber warning
    mark shows on the nursery's window in the building (and in the whole-building view), on its card
    in the directory / TANKS overview, and next to its counter.
  - **The counter.** On the nursery's tank screen, the sand shows how full it is and how many are
    ready: "14/40, 5 ready to graduate". GRADUATE ALL shows the number too: "GRADUATE ALL (5)".
  - **AUTO-GRADUATE** (SETTINGS > OPTIONS, ON / OFF, saved, OFF by default so graduating by hand still
    works as before). When it's on, every grown baby graduates by itself to its home tank's storage,
    with a quiet toast ("Ribbonmane graduated and is waiting in the Kelp tank's storage"; several at
    once: "3 babies graduated to their tanks' storage") and the graduate chime, so grown babies never
    fill up the nursery. It runs with the breeding check, wherever you are in the game. The nursery has no vibe stars, stress or unlocks; feeding still works (just
  for fun). Its four decorations (Shell Cradle, Bubble Mobile, Soft Sand Mound, Little Pebble Nest)
  are free from the start. Older saves: babies still growing and eggs in any tank (or its storage)
  move into the nursery when the save loads, keeping sex, colour and birth time; if it's full the
  rest stay where they are (nothing is ever deleted). Code: `src/nursery.js`, `src/breeding.js`.
  - **Growing up and graduating.** Babies grow up over `breeding.growMinutes`. In the nursery, hover
    (or tap) a baby to see how long it has left; its info card shows its name, sex, rare colour and
    time left, and grown babies wear a little graduation cap. Each grown baby has a GRADUATE button
    (on its card, and under it in the nursery's FISH tray); it sends the baby to the **storage** of
    its home tank (its biome tank, its predator tank, or Starfall for the falling-star creatures),
    with a soft chime (`graduate`, also in the Sound Test) and a message saying where it went.
    GRADUATE ALL (bottom right of the nursery) sends every grown baby at once and says how many went
    where. Babies still growing can't graduate yet (the button shows the time left). If a home tank's
    storage ever has a limit (`tank.storageCapacity`, none by default) and it's full, the baby simply
    stays in the nursery and the message says why. The log's entry shows BRED, how many are IN
    NURSERY and how many GRADUATED.
  - Testing: set `debug.fastNursery: true` in config.js. Courting, hatching, growing up and the rest
    after a birth then take seconds (`debug.fastNurserySeconds`), and a ready pair starts courting at
    once. The usual requirements still apply (a ♂ and ♀ adult in a fed tank with enough stars).
- **Day and night.** A new game starts in the bright mid-morning (10:00, `clock.startHour`); saves keep
  their own time. The sea has a calm clock (`clock.dayMinutes`, 6 real minutes per day by default)
  with dawn, day, dusk and night; nights are darker and bluer near the surface, while deep and cave
  areas look the same as before. The HUD shows a sun, sunrise or moon. Creatures with
  `active: 'night'` only come out at night and fade away at dawn. Testing: set
  `debug.timeSkip: true` and press **N** in the sea to jump ahead `clock.skipHours`.
- **Rare colour variants.** A baby born in a tank has a small chance (`breeding.variantChance`, 4%) to
  be a rare colour variant (✦). Only bred babies, never wild ones. The log's VARIANTS tab lists every
  species that can have one (every animal that can breed: plants and sexless species can't) as a
  "normal > rare" card. The rare colour stays hidden until you breed it; until then its box shows the
  next step (the missing ♂ or ♀, ♂♀ = put a pair in its tank, ♥ = a pair is breeding), and the panel
  below spells it out.
- **Aquarium.** One tank per biome, and a creature can only live in its own biome's tank.
  Nothing ever dies and nothing is punished:
  - **Tank vibe (0-5 stars):** decor variety and amount, biome-themed pieces, plants, being fed
    recently, calm (no predator stress), room to swim, and creatures having things they like.
    Weights and targets are in `AQ.TUNING.aquarium` (`src/vibe.js` does the maths).
  - **Likes and mood:** each creature has one or two `likes` (decor/plant tags). It visits liked
    things and does a happy idle there with hearts and sparkles. A small icon shows its mood:
    heart = delighted, sparkle = happy, ".." = uneasy, blinking drop = nervous.
  - **Everyday life:** creatures rest on rocks and logs, tuck into hideouts, graze plants, swim
    in schools, nap, drift and blow bubbles. FEED tips a shaker and everyone gathers to munch.
    Predators make smaller tankmates nervous (they hide but are never hurt).
  - **Decor:** basics plus themed pieces for every biome. Dark tanks (trench, cave, vents, lush
    cave) glow around light pieces. Each biome has its own water colours, light and particles
    (`data/aquarium.js`).
  - **Unlocks:** when a tank first reaches 2, 3.5 and 5 stars it unlocks new themed decor for
    that biome. There is no currency or shop.
  - **Overview (TANKS):** stars, species count and who's nervous or hungry, for every tank.

## Badges

Badges (achievements) are a cozy extra: none is missable, timed or lost, none is ever required for
anything, and nothing about them changes the game. There are 75, in groups: First Steps, Collecting,
Aquarium, Breeding, Exploring, Day/Night/Sky, Skill and Quirks (two of them hidden) and the final goal,
Aquadise (every species, both sexes, every rare color). Six have tiers (Collector I-IV, Glass Collector,
Proud Parent, Rainbow Collector, Treasure Hunter, Bottle Collector).

- **The data** is `data/achievements.js`: each badge is one entry (id, group, icon, hidden, the reserved
  `reward` field, and a condition). Conditions are reusable kinds, so new badges need no code: a
  **counter** the game keeps (`{ counter: 'chests' }`, with a `target` or `tiers`), a **check** worked out
  from the save (`{ check: 'discovered', where: { biome: 'coral' } }`, target `'all'`), or a one-time
  **event** (`{ event: 'catch', match: { sneaking: true } }`, optionally `also` a check for older saves).
  Names and descriptions are `badge.<id>.name` / `.desc` in `data/lang/en.js`.
- **The engine** is `src/achievements.js` (`AQ.Badges`). The game calls it in a few places
  (`AQ.Badges.event('catch', {...})`, `add('chests')`, `addTo('biomes', id)`). Event badges are checked
  when their event happens; checks from the save run every `badges.checkSeconds` (3 s; about 1 ms).
- **Saved** in the save file (`badges`: earned badges with their tier and dates, and the new counters), so
  BACK UP MY GAME / RESTORE A BACKUP carry it. **Older saves** earn everything their progress already shows, silently,
  and see one message the first time they play: "Welcome back! You've already earned 14 badges". Counters
  that were never tracked start from what the save shows (chests from your upgrades, panes from what you
  have and have built, decorations from your tanks, births from graduates and the nursery), or 0.
- **The BADGES tab** in the collection log (beside SPECIES, VARIANTS, NOTES; same keys, wheel, finger drag
  and tabs): the header shows "BADGES 12/75" (tiers count once). Badges are grouped under headings. Earned
  ones show their icon in colour; the rest a dark silhouette with a progress bar and numbers ("18/77")
  where there's something to count, or NOT YET; hidden ones show "???" and "A SECRET". Tiered badges are
  one card with their level, a bar to the next target and a bronze / silver / gold mark. The selected
  badge's full description, its progress and the date it was earned sit in the panel at the bottom.
- **NEW dot:** on the BADGES tab and the log button (the counter in the top right) while there are
  badges you haven't looked at (saved, so it survives closing the game). Opening the tab clears it, and
  the new cards wear a NEW tag while you look.
- **The toast:** "BADGE: Sneaky Steps" with its icon, for 4 seconds, centred between the tip box and the
  HUD's toasts. Badges wait in a queue and show one at a time with a short gap; three or more at once
  become one "3 new badges!". Nothing shows during a scene change, in photo mode or while a menu or
  dialog is open: they wait. With REDUCE FLASHING the sparkles around it stay still and soft.
- **The chime:** a soft three-note chime, a bigger one for a higher tier or Aquadise, a hushed one for a
  hidden badge (one per toast, so they never overlap). They're on the Sound Test's BADGES tab, which also
  shows the toast each one plays under. A tip explains badges the first time you earn one.
- Tuning: `badges.toastSeconds`, `toastGap`, `summaryAt` (3), `toastY`.
- **The trophy wall** (aquarium building): the ground floor now runs on, through a doorway past the right
  ladder, into a small **trophy wing** (`AQ.data.station.wing` and `trophyWall` in `data/scenes.js`). Its
  wall has one shelf per group (First Steps, Collecting, Aquarium, Breeding, Exploring, Sky, Skill), a
  small gold plaque for every badge earned (bronze / silver / gold for a tiered badge's highest tier, a
  dot in the group's colour) and a faint empty slot for each one still to earn (`badges.trophyEmptySlots`:
  false hides them). Hidden badges only appear once earned. The Aquadise badge is a cup on top, and the
  count ("12/75") sits at the top right. Standing in front of it shows "SEE YOUR BADGES": interact (or the
  touch hand button) opens the log's BADGES tab. Hovering a plaque (or tapping it) shows its name.
  Plaques earned while you were away pop into place one after another with a little sparkle (softer with
  REDUCE FLASHING) the next time you see the wall. The whole-building view takes in the wing too, with a
  TROPHY WALL label; the ladders, tanks, directory and beam pad are where they were.
- **Icons:** `badge.<icon>` sprites (`tools/gen-placeholders.js`): a medallion per kind (shell, fish,
  heart, egg, bottle, moon, star, camera, crown, ear, secret), with a silhouette frame for badges not
  earned yet and tier-mark frames; `docs/SPRITE_SPEC.md` says how to swap in real icons. The Guide has a
  BADGES page and a tip explains them the first time you earn one.
- **Performance:** the checks from the save take 0.1-2.5 ms every 3 seconds (never per frame); the game
  stays at 60 fps in the sea and in the building with the wall full and plaques popping in.
- **Checking the data:** `node tools/check-badges.js` reports duplicate ids, unknown species / biomes /
  families / checks, events nobody sends, counters nobody counts, tiers out of order, badges that can't
  be reached and missing text.
- Tuning: `AQ.TUNING.badges` (`checkSeconds`, `envSeconds`, `deepestY` for Deep Diver, `vibingSeconds`
  for Just Vibing, `happyTankMin`).
- **Testing:** set `debug.badges: true` in `src/config.js`. Then **7** awards the next badge (or tier),
  **8** awards every badge, **9** resets every badge (the counters stay, so badges your save already shows
  come back within a few seconds, as they would for a player), and **0** shows / hides an overlay with
  every counter and check.

## Station requests

The station's directory console (a little friendly voice called **STATION**: the name is `quest.station`
in `data/lang/en.js`) sends short, gentle requests by radio, one at a time, wherever you are: "Catch
your first creature", "The Kelp tank would love a Ribbonmane". **There are no rewards:** nothing is
given (no panes, items, decorations, badges, unlocks or upgrades), and finishing or ignoring a request
changes nothing about the game. No timers, no failure, no expiry, nothing missable.

- **The requests** are `data/quests.js`: 40 of them in 7 chapters (FIRST DIVE, HOME, PAIRS, NIGHT AND SKY,
  TINKERING, LISTENING, COLLECTING), in a gentle order. Each is one entry: id, chapter, icon (a badge
  icon), a condition and its target, and optional prerequisites (`after` another request, `needs` a
  feature, `requires` a condition such as having the hydrophone, so nothing is asked before it's
  possible). The words are `quest.<id>` (the tracker line), `quest.<id>.intro` (the radio message),
  `quest.<id>.thanks` and an optional `quest.<id>.progress` count label.
- **Conditions are the badges' own:** a counter, a check worked out from the save, or a moment
  (`AQ.Badges.event`), read from the badge system, so nothing is counted twice. Five checks were added
  there for both: `badge` (a badge already earned), `pairsInTanks`, `biomesComplete`,
  `predatorTanksComplete` and `tanksWith` (`quests.fillMin` creatures). Two counters are kept only while
  requests are on: `listens` (holding LISTEN) and `starsFound` (getting within `starfall.foundRadius` of a
  landed star). Every request is possible for anyone without luck: no rare variants, no Comet Ray, no
  meteor showers, no specific chest reward.
- **When it starts:** after the first catch (or once the guided dive is over or skipped), at a calm
  moment (playing, nothing else up, not mid-catch), the game asks once: "STATION REQUESTS? ... Want
  them?" with YES and NO THANKS, looking the same. NO THANKS turns them off and never asks again. Older
  saves get the same question, and every request their progress already shows is marked done quietly,
  so they start at the first unfinished one. A new game keeps the answer.
- **The tracker** (left, under the HUD's upgrade rows; it steps below a tip box, and folds to its icon
  while a building prompt is over it): the radio, the request in a line or two, a count like 2/3 and the
  request's icon. A click or tap folds it to just the radio icon and back. Its **...** button: SKIP
  THIS ONE (to the back of the line, no penalty) and TURN OFF REQUESTS (asks once). A new request
  arrives `quests.arriveDelay` seconds (20) after one is finished, with the radio message for
  `introSeconds`, a soft sound and a blinking radio light (in the building, the console blinks too).
  It's only on screen while playing (sea, hill, building), never during the guided dive, a scene
  change or a menu; completion is noticed anywhere.
- **The celebration** (all under about two seconds, never blocking anything, never over the HUD or the
  controls):
  - *a step:* when a count goes up (1/3 to 2/3) the count hops, a little spark flies from the diver to it
    and a soft tick sounds, a little higher each step; one step from done, the tracker shimmers gently;
  - *done:* the tracker pops and a checkmark draws itself in, confetti and sparkles burst out in the
    game's colours, the **REQUEST COMPLETE!** banner slides in (where badge toasts sit) with the
    thank-you line and the running count, **REQUESTS 12/40**, whose bar fills and ticks up; a short rising
    chime with a sparkle on top, a light buzz on touch (VIBRATION), and a soft glow round the screen
    edges for a moment;
  - *streaks:* requests done within `streakMinutes` (5) of each other build a streak, x2 up to x5: more
    sparkles, a higher chime, a fancier banner. A streak that runs out just resets, with no message;
  - *a chapter done:* a bigger one: **CHAPTER COMPLETE: HOME**, a second burst, a short musical phrase;
  - *in the building:* the console does a little happy dance; a request about a tank (`tank` in
    `data/quests.js`) makes that tank's window sparkle the next time it's on screen;
  - *elsewhere:* on the tank screen it's a compact note in its note area; during a scene change, a menu
    or photo mode it waits and plays the moment it's free (at most 2 wait; more become "3 requests
    done!"). It never plays at the same time as a badge toast or a tip (they wait for each other, with a
    short gap), and nudges stay away while it plays;
  - *REDUCE FLASHING:* no burst, no pop, no screen glow, no blinking, no hopping console: a soft fade-in,
    a few slow dim sparkles, quieter, gentler sounds, a little shorter;
  - *sounds* (they follow the volumes and mute): a message arriving, progress ticks, a completion for
    each streak step, the chapter phrase, the skip whoosh, the tracker folding / opening. The Sound
    Test has a REQUESTS tab with all of them (only while requests are on).
  Measured on the CLASSIC canvas, a chapter + x5 celebration (the biggest) kept every frame at 60 fps
  (worst frame gap 16.8 ms); the game's own work per frame stayed under 7 ms (median 2.4 ms).
- **The OFF switch:** SETTINGS > OPTIONS > REQUESTS (title screen and pause menu), or TURN OFF REQUESTS
  in the tracker's menu. Off means nothing about requests is drawn, played, announced or counted.
  Progress stays in the save; turning them back on resumes where it was, marking done (quietly)
  anything finished meanwhile. `AQ.TUNING.quests.enabled: false` turns the whole feature off for
  everyone (no question, no tracker, no setting).
- **Saved** in `AQ.State.quests` (`asked`, `on`, `done` with dates, `cur`, `skips`, `collapsed`), so it
  travels in backups and save codes like everything else.
- The Guide has a **Station requests** page, and a one-time tip comes with the first request.
- Tuning: `AQ.TUNING.quests` (`askDelay`, `firstDelay`, `arriveDelay`, `skipDelay`, `introSeconds`,
  `blinkSeconds`, `trackerY`, `trackerW`, `messageW`, `fillMin`; the celebration: `celebrateSeconds`,
  `chapterSeconds`, `calmSeconds`, `gapSeconds`, `bannerY`, `bannerW`, `confetti`, `sparkles`,
  `maxParticles`, `edgeGlow`, `streakMinutes`, `streakMax`, `calmVolume`, `tickSpark`, `joySeconds`),
  and the buzz pattern `touch.vibrate.quest`.
- **Checking the data:** `node tools/check-quests.js` (no browser) checks `data/quests.js` against the
  game: duplicate ids, unknown chapters / icons / tanks, missing words, unknown species / biomes /
  families / fields, unknown checks / badges / flags, events nobody sends (and `match` fields an event
  never carries), counters nobody counts, prerequisites that point nowhere or loop, requests that can't be
  reached (a target higher than what exists, or coming after one that can't), requests that depend on
  luck (rare variants, meteor showers, shower-only species, a chest reward), and any reward at all.
  Requests whose feature isn't in the build are listed as skipped. Exit code 1 if anything is wrong.
- **Testing:** set `AQ.TUNING.debug.quests: true`. Then **3** completes the current request, **4** skips it,
  **5** resets every request (on, nothing done; the first arrives a second later) and **6** shows an overlay
  with the current request's condition, its counter or check value, `also`, and what comes next.

## Graphics

SETTINGS > OPTIONS > **GRAPHICS**: HIGH, MEDIUM, LOW or **CLASSIC** (the original look, no WebGL at all).
The game still draws its 320 x 180 pixel art exactly as before; above CLASSIC a WebGL shader layer
(`src/gfx/`, plan and pipeline in `docs/GRAPHICS_PLAN.md`) adds effects to the **world** only. The
interface (HUD, tips, toasts, menus, buttons, the requests tracker, the touch controls) is drawn on top,
untouched, so it stays crisp.

- **Sharp upscale:** pixels stay square at any window size, including the in-between sizes phones use
  ("sharp bilinear": flat inside each pixel, a one-screen-pixel seam between them), so no shimmer.
- **Colour grading** by place and time of day: a warm dawn, a bright clear noon, golden-orange dusk and
  deep indigo night, blended smoothly by the day / night clock (`graphics.grade`); the building, tanks and
  title have their own fixed moods. It replaces the old flat dawn / dusk tint.
- **Depth fog** in the sea: the deeper the camera, the more the picture leans to deep blue-teal, flattens
  and softens away from the middle of the screen (never on the diver); the dark stays dark
  (`graphics.fog`).
- **Bloom:** bright things (lamps, glows, stars, the beam, white highlights) get a soft glow
  (`graphics.bloom`; MEDIUM and HIGH).
- **Vignette** (all levels) and a very faint **film grain** (MEDIUM / HIGH; never with REDUCE FLASHING).
- **Real light** (MEDIUM / HIGH, `graphics.lights`): night, caves and the deep are darkened in the shader,
  and every light in the game's light list (up to 24 on HIGH, 12 on MEDIUM) cuts a smooth hole. The LAMP
  shines as a soft warm cone ahead of the diver with a little light all round; coloured lights tint what
  they touch. Glowing creatures read a `glow: { color, radius, strength, pulse }` entry in
  `data/creatures.js`, so their glow can be edited per species; it gets stronger the darker it is.
- **Water** (MEDIUM / HIGH, `graphics.water`): slow god rays from the surface (warm by day, faint blue by
  moonlight), caustics dancing on rock and sand near open water, plankton and specks drifting at a few
  depths (near ones sharp, far ones soft and dim; in the dark you only see them near light), a soft
  reflection band under the surface and a glint path under the sun or moon. HIGH also sways the water
  rows just under the surface by whole pixels (refraction; sprites never move).
- **Sky** (MEDIUM / HIGH, `graphics.sky`): soft drifting clouds with light edges (dim at night), a glow
  around the sun and moon, a warm sunset sun on the hill, and a soft volumetric glow around the UFO beam
  (gentle by day, full at night).
- **Tanks** (MEDIUM / HIGH, `graphics.tanks`): real-feeling glass (slightly brighter edges, faint fixed
  reflections, a soft highlight sweeping very slowly across), soft rays from the lid and caustics on the
  sand instead of the old flat shafts, drifting specks, and the water leaning a little to the tank's own
  colour. Glowing creatures and decor light up dark tanks. Photos get the same look.
- **Moods** (`graphics.grade` + `graphics.moods`): the Nursery is warm and soft, predator tanks darker and
  more dramatic, and the title screen is a slow, warm sunset sea.
- **The station** (MEDIUM / HIGH, `graphics.station`): the rooms are softly dim between warm pools of
  lamp light, tank windows glow in their water's colour, and soft shadows sit where things meet the
  floor. Outside: a soft nebula, stars at two depths (the bright ones with a little lens glow), and a
  distant sun lighting the planets' rims. The tank names, the trophy wall's count and every prompt are
  drawn on top, untouched by the effects.
- **Streaks** (`graphics.streaks`): shooting stars, falling stars and meteors get a soft glowing trail and
  head; a landing swells into a soft light on the water and fades (no flash).
- **Beam-up and transitions:** the diver glows as the UFO beam lifts them (`graphics.lift`); changing
  screens (a tank, the station, the title) cross-fades softly (`graphics.transitions.crossfade`), and the
  fade to black is smooth instead of stepped.
- **Levels** (`graphics.levels`): HIGH = everything (three ray bands, two caustic layers, three plankton
  layers, refraction, finer clouds, 24 lights), bloom at half size blurred twice, effects worked out at 3x
  the game's size, screen up to 2x pixel density; MEDIUM = a lighter version (two ray bands, one caustic
  layer, two plankton layers, no refraction, 12 lights), bloom at quarter size, effects at 2x, up to 1.5x
  density; LOW = colour grading, vignette and cheap fog only (lights stay the old stepped 2D ones), 1x.
  The effects run at a fixed multiple of 320 x 180 (`fxScale`) and are then scaled up sharply, so their
  cost doesn't grow with a big window; the lights (and the station's soft shadows) are worked out once
  per game pixel in a small light map. Tanks, the station, streaks, the beam-up glow and cross-fades are
  MEDIUM / HIGH (`scenes`); LOW keeps the old tank and station look.
- **REDUCE FLASHING:** every moving effect runs at half speed (`graphics.calmSpeed`), no grain, no light
  flicker, no star twinkle (sky and space), the surface glint becomes a steady soft path instead of
  sparkles, the tank glass's highlight is fainter, streaks are dimmer and the beam-up glow gentler.
- **First run** picks a level: phones and tablets start at MEDIUM, weak machines (`graphics.detect`) at
  LOW, a software renderer (no real graphics chip) at CLASSIC. A **governor** steps down one level if the
  frame rate stays under `governor.minFps` for `governor.seconds` ("Switched to lighter graphics. You can
  change this in SETTINGS."), never up, and never over the player's own choice. It waits
  `warmupSeconds` after loading or any level change, `settleSeconds` after each step, and if a step didn't
  make the game at least `minGain` faster (a 30 Hz screen, a busy machine) it stops for the session instead
  of sliding all the way down; it never goes below `lowest`. Its steps are in `AQ.Gfx.govLog`. Saved in
  `AQ.State.settings.graphics` (`level`, `manual`); older saves get the first-run pick.
- **Safety:** no WebGL, a shader that won't compile, a lost graphics context or a canvas WebGL may not
  read: CLASSIC, quietly (one note in the console). A restored context comes back to the chosen level.
  Opened from a local file (`file://`), the game uses its built-in copy of the sprites, which WebGL may
  read, so the effects work there too (tested in Chromium).
- **Photos** taken in a tank include the effects (the frame and caption stay crisp).
- **Art pass:** the placeholder sprites are shaded with one light from the top-left (lit left edges, shaded
  right edges, a faint cool rim), and the most visible ones got hand touches (the diver's visor glint, fish
  gills + swaying side fins, pinching crab claws, nodding snails, shines; a glass dome on the UFO; lit
  rivets on the station hull; a lit title logo). Sizes and hitboxes are unchanged. Every changed sprite is
  listed in `docs/ART_CHANGES.md`, with how to get an original back from git history. All lighting
  works from the colour sprites alone, so your own art never breaks it; where an optional glow map would go
  is in `docs/SPRITE_SPEC.md`.
- **Effects list:** `src/gfx/effects.js` lists every effect, the levels that draw it, and how REDUCE
  FLASHING tames it.
- **Checking:** `node tools/check-graphics.js` checks every shader the game builds (balanced `#if`s and
  brackets, fixed loops, every uniform declared, the uniform room each needs), lists every effect per level,
  flags an effect that moves without REDUCE FLASHING handling, and simulates the governor (it must only step
  down, one level at a time, stop when stepping doesn't help, and never touch a chosen level). Add
  `--browser` to also compile and link every shader for real (needs Playwright). `node tools/check-game.js
  --gfx high` (or `medium`, `low`, `classic`) visits every screen at that level.
- **Testing:** `AQ.TUNING.debug.gfx: true` adds **-** (next quality level), **=** (pick the next effect:
  grade, fog, bloom, vignette, grain, light, water, sky, glass, space, streaks, lift, fade), **\\** (switch the picked effect off / on) and **`** (a frame-time
  overlay: fps, ms per frame, level, effects off, canvas size, graphics chip).

## Sound and music

Everything you hear is generated in code: soft effects, a quiet ambience bed for each place, and
the music: ATARAXIA, the calm background, and DELTA, composed songs that play now and then (docs/MUSIC_PLAN.md). Sound starts on your first click or key press (browsers don't allow it
before that), and pauses while the tab is hidden.

- **Settings:** title screen → SOUND, or Esc → SOUND. MUSIC and EFFECTS volume, MUTE, DELTA (how
  often a song plays: OFF, RARELY, SOMETIMES, OFTEN, ALWAYS), SONG TITLES (the NOW PLAYING
  toast), ATARAXIA (on / off), and the SOUND TEST. They're saved with the game (New Game keeps them). **O** mutes or unmutes anywhere.
- **Sound test:** SOUND → SOUND TEST lists every effect and ambience bed, and on the ATARAXIA tab
  every place's background music (by day and at night, plus the two reward phrases), and on the
  DELTA tab every song with its length (while one plays: where it is, a position bar and STOP).
  Click one to hear it. Beds and music play until clicked again. Each entry shows its id.
- **Feel:** effects and ambience are muffled while you're underwater and open up on land (hill,
  shore, station). Places crossfade into each other, and the log, map and pause menu duck the
  music to about half.
- **ATARAXIA** (`src/ataraxia.js`, places in `data/music.js`): calm music that is always there and
  never asks for attention. A held pad glides between a place's few slow chords, a deep bass note
  sits under it, and now and then a single bell, piano or plucked note sounds, with long silences
  between (never a tune). It never restarts: moving to another place glides the same pad to the new
  place's notes over a few seconds. The deeper you swim, the darker and quieter it gets; at night it
  is softer and slower, with a faint chiptune sparkle; on a meteor-shower night a high glass shimmer
  joins in. It sits quiet enough to talk over. Tuning: `AQ.TUNING.ataraxia`.
- **DELTA** (`src/delta.js`, the songs in `data/songs.js`): ten composed songs, one album sharing
  DELTA's motif: DELTA (the title theme), SEA GLASS MORNING (tide pools), CORAL LANTERNS, GREEN
  CATHEDRAL (kelp), BLUE MILE (open ocean), LANTERN BELOW (the deep), DRIP GARDEN (caves), KITE
  WEATHER (the hill), ORBIT GARDEN (the station) and MOON POOL (night). Each is 2 to 3.5 minutes with
  a real beginning, middle and end; several change key for their last section. A song is picked for
  the place you're in when it begins and the time of day (MOON POOL only at night; the sunny ones only
  by day), never the same twice in a row, and less often one you heard recently. It doesn't change
  when you move, and Ataraxia dips to a thin bed under it, coming back when it ends. A song never
  begins while you LISTEN with the hydrophone, in photo mode, during the guided dive's first steps,
  or while the sound is muted: it waits. The title screen plays DELTA each time you arrive (unless
  DELTA is OFF). Turning DELTA OFF fades a playing song out; any other change lets it finish. With
  ATARAXIA and DELTA both off there's no music (effects and ambience still play). How often, the
  dip, the waits: `AQ.TUNING.delta`. The songs heard are saved (they'll fill the jukebox).
  When a song begins by itself, a small NOW PLAYING toast (a note and its name) shows in the badge
  toasts' place and queue, so it never covers the HUD, tips, the requests tracker or touch buttons;
  SONG TITLES or HINTS off hides it.
  Checking: `node tools/check-music.js` (the data, offline renders measured for loudness, peaks,
  silences and tone; `--live` plays the game through every music situation). Listening without the
  game: `musicPreview: true` in `AQ.TUNING.debug` adds PREVIEW / EXPORT ALL (WAV files) to the Sound
  Test (docs/MUSIC_PLAN.md, "Previews"); `musicKeys: true` makes **2** start the next song now.
  How to write a song: the top of `data/songs.js`. A mistake (a bar with the wrong number of beats,
  an unknown chord or note) is shown as a warning in the browser console when the music starts.
- **The jukebox** (`src/jukebox.js`): MUSIC in the pause menu, or the jukebox by the station's
  directory. Every song is listed; one you've heard begin shows by name, the rest as ??? with
  their place. Play any heard song: PREVIOUS / PLAY-PAUSE / STOP / NEXT, a position bar, SHUFFLE
  and REPEAT ONE (saved). While it plays, Ataraxia is a thin bed underneath and songs don't come by
  themselves; closing the page keeps the music going until STOP. Keyboard: up / down, Enter to
  play, Space to pause, left / right to skip, Esc. Just for listening: nothing is gated behind it.
- **Your own songs** (`assets/music/`, `docs/ADDING_MUSIC.md`): drop an MP3 or OGG in the folder and
  add a line to `assets/music/manifest.js` (title, file, place, day / night). It then plays like a
  built-in song (frequency, toast, jukebox, Sound Test), loudness-matched to them
  (`delta.fileLoudness`). Opened from disk, run `node tools/embed-music.js` first; the one-file
  build does it for you.
- **Creature songs** (`src/creaturesongs.js`, `AQ.TUNING.creatureSongs`): every family of creature hums a
  tiny motif (fish a quick rising marimba figure, crabs a plucked harp, squid and jellies a slow glass
  phrase, snails two soft glass notes, frogs a chiptune chirp, reptiles a low bell, mammals a few piano
  notes). In a tank, the creatures you keep add their motifs to ATARAXIA now and then, softly, built from
  the chord it's playing so they always fit; the more kinds live there, the more often one sings, and a
  tiny note rises over it. Quiet with ATARAXIA off, during a DELTA song, in photo mode and in the nursery.
- **The nursery lullaby** (LITTLE TIDES, `lullaby` in data/songs.js): a slow music-box waltz in F that
  quotes DELTA's motif. A few seconds after you open the nursery with babies or eggs in it, it begins
  (in place of any other song, unless DELTA is OFF; `delta.lullabyDelay`), and it fades when you leave
  (`delta.lullabyFade`). Never picked anywhere else (`only: true`); in the jukebox once heard.
- **The music mixer and instruments** (`src/musicmix.js`, `src/instruments.js`): all synthesized.
  A felt piano, bells, glass, harp, marimba, warm / glassy / airy pads, a sub bass, a soft chiptune
  voice and hushed percussion, with small human touches (timing, velocity, slow pitch drift). The
  music has its own warm reverb, a soft tape echo bouncing left and right, a gentle low-pass, a glue
  compressor and a limiter (it can't clip, and effects never pull it down); a master safety limiter
  sits after everything. At most `music.maxVoices` notes ring at once (fewer with LOW EFFECTS);
  every note frees its nodes when it ends. Levels, reverb, echo and each instrument's mix:
  `AQ.TUNING.music`.
- **Creature sounds:** rare and quiet. One nearby creature makes a little sound every so often,
  by category, or its own `voice:` in `data/creatures.js`.
- **Recordings:** footsteps on sand and grass, and going into and climbing out of the water, use real recordings
  (single steps cut from the walking clips in `assets/audio/`; a random one plays each step).
  To swap any other sound for a file (`docs/ADDING_SOUNDS.md`), put it in `assets/audio/`, add its
  line to `assets/audio/manifest.js` (ready-made lines for bubbles, the net swish, catches, splashes
  and the sonar ping), and run `node tools/embed-audio.js` so it also plays when the game is opened
  straight from disk. Each recording is matched to the loudness of the sound it replaces
  (`AQ.TUNING.audio.recordings`; `level` adjusts it, `vol` sets it by hand); several takes are
  picked at random, never the same twice in a row. The Sound Test's HEAR: RECORDING / BUILT-IN (R)
  compares the two. Effects use their id and beds use `amb:<place>`; the two reward phrases can be
  replaced as `music:reward` and `music:shower`.
- **Tuning** (`AQ.TUNING.audio` in `src/config.js`): `master` (overall volume), `creatureVoiceEvery` (seconds between creature
  sounds), plus the default volumes, ambience level, crossfade time, menu duck, underwater muffle
  and the mute key.

## Languages

The game speaks **English**, **German** (DEUTSCH, `data/lang/de.js`: informal "du"), **Russian**
(РУССКИЙ, `data/lang/ru.js`: informal "ты", with Russian's four plural forms; the pixel font has the
whole Cyrillic alphabet) and **Japanese** (日本語, `data/lang/ja.js`: friendly, kana-heavy wording;
kana and about 3,000 kanji in an 11×11 pixel font, `data/glyphs-cjk.js`). Every text the player sees
comes from a language file in `data/lang/` (English: `data/lang/en.js`), looked up with `t()`
(`src/lang.js`). A key missing in a language falls back to English. **SETTINGS > OPTIONS > LANGUAGE**
picks the language (saved with your settings); by default the game uses the browser's language if
there's a file for it, otherwise English. Dates in photo captions use the language's format (photo
file names stay plain ASCII), and the pixel font's characters live in `data/glyphs.js`: a character
it doesn't have yet draws as a small box. **Text has twice the pixels of the art:** the world is drawn
at 320×180 as always, then everything after it (HUD, menus, every word) goes on a layer with 2 canvas
pixels per game pixel (`AQ.TUNING.view.textScale`, `src/render.js`). The capitals look the same; a
squeezed line keeps its letters readable, and the Japanese letters use the finer pixels. Rules for adding text: `CLAUDE.md`.

**Translating:** see `docs/TRANSLATING.md` for how to add a language, how to test it, which
letters the font has, and a checklist for new text. Right-to-left languages aren't supported yet.
- `node tools/lang-csv.js export de de.csv`: every text in a spreadsheet (key, English,
  translation, where it's used). `node tools/lang-csv.js import de de.csv` turns it back into
  `data/lang/de.js`.
- `node tools/lang-check.js de` (or `--all`): checks a language file against English (missing
  and unknown keys, placeholders that don't match, missing plural forms, letters the font lacks).
- **PSEUDO test language:** set `debug.pseudoLanguage: true` in `src/config.js`, and PSEUDO appears
  under LANGUAGE. Every text is about 40% longer and wrapped in `[!! !!]`, which shows missed
  English and layout trouble.
- **Long text never overflows:** text in buttons, cards, tooltips and titles has a width limit.
  Text that doesn't fit is squeezed narrower, down to `text.squeezeMin` in `src/config.js`, then
  cut short with "..". Button rows widen and re-flow when a label needs more room. None of this
  changes anything in English, where everything already fits.

**Checking the game:** `node tools/check-game.js` opens the game in a headless browser, visits every
main screen (title, settings, sound test, the sea, the map, pause, the guided dive, a tip, the hill,
the building, the directory, every tank, the info cards, photo mode, every log tab, every Guide page,
the touch controls, a save panel) and reports console errors and characters missing from the font.
Options: `--lang en` (or `pseudo`, or any language file; the default is English, then PSEUDO), `--keys` (check language keys), `--dump file.json` (save the text drawn on every screen) and
`--compare a.json b.json` (compare two dumps), `--shots dir` (screenshots), `--squeeze 0.8` (list the text
on each screen squeezed below 80% of its width or cut short: where a translation is too long). It needs Playwright:
`npm install --no-save playwright && npx playwright install chromium` (a test tool only; the game itself
has no dependencies).

## Project layout

```
index.html, style.css
data/world.js         world layout: floor profile, biome rects/palettes/props, terrain shapes, tide pools
data/creatures.js     every creature + plant (behaviour, params, spawn rules, hints)
data/decorations.js   aquarium decorations (tags, theme biomes, unlock tiers, glow)
data/crates.js        loot crates: rarities, their chances, pity, the crate-only decorations
data/daily.js         daily surprises: the kinds, the shells, the tank visitors, how many notes
data/aquarium.js      per-biome tank looks (water colours, light, darkness, particles)
data/scenes.js        layout of the aquarium building (floors, ladders, tank spots, pad, windows)
data/sprite-spec.js   sprite size classes + animation rows
assets/manifest.js    sprite list (generated) -> assets/sprites/**.png
src/config.js         ALL tuning constants (swim speed/accel/drag, camera, net, bait, chests...)
src/world.js          builds the pixel mask from data; spatial queries
src/terrain.js        paints each biome into its own low-res pixel bitmap + props
src/behaviors.js      reusable catch behaviour types
src/creatures.js      spawning / simulation / drawing of creatures + plants
src/catching.js       net, pry, bait
src/aquarium.js       tanks, decorating, creature life + moods, info card, overview, undo
src/vibe.js           tank happiness (stars), helping/missing reasons, unlock milestones
src/logbutton.js      the HUD counter as the collection-log button (hover, press, touch area, gentle glow)
src/panes.js          glass panes: the building material for the tanks (count, add, spend, the counter)
src/achievements.js   badges: events, counters, checks from the save, awarding, older saves catching up
data/achievements.js  the badges, one entry each (checked by tools/check-badges.js)
src/quests.js         station requests: the tracker, the question, checking, skipping, the off switch
data/quests.js        the station requests, one entry each (conditions shared with the badges)
src/hydrophone.js     the HYDROPHONE upgrade: hearing hidden callers, ripples, edge arrows, LISTEN
src/pairs.js          ONE PAIR EACH: which creatures a tank shows (a pair of every species) and the moves
src/release.js        releasing creatures: which ones need a second look, RELEASE EXTRAS' choice, removing them
src/transition.js     reusable fade-to-black scene transition (AQ.Transition.go)
src/scenes.js         scene system: world / hill / station, scene switching, save restore, prompts
src/miniworld.js      small collision maps for side scenes (ladders, one-way platforms)
src/hill.js           the hill scene with the UFO and its beam
src/station.js        the aquarium building in space (tanks on the walls, directory, beam pad)
src/ui.js             collection log, map, pause
src/uikit.js          the shared look: buttons, panels, on/off switches, key caps, menus fading in (AQ.TUNING.ui)
src/gulls.js          distant seagull flocks in the sky (sea + hill)
src/shootingstars.js  night shooting-star streaks (sky, underwater glow, station portholes)
src/keys.js           key bindings: pressed / held checks and key names for the text
src/lang.js           languages: t() lookups, English fallback, plurals, name sorting, date format
data/lang/en.js       every player-visible text, in English (the master copy for translations)
data/glyphs.js        the pixel font's characters (add letters for other languages here)
data/glyphs-cjk.js    kana and kanji, 11×11 on the finer text layer (generated by tools/gen-cjk-glyphs.js
                      from the Fusion Pixel font, SIL Open Font License: assets/fonts/LICENSE-fusion-pixel.txt)
src/tips.js           one-time tips: events, queue, safe placement, saved as seen
src/dive.js           the optional guided first dive: prompt, steps, checklist, markers
src/redo.js           REDO TUTORIAL: the question, the trip to the Tide Pools and back
src/nudges.js         friendly nudges: noticing a stuck player (net spam, no catch, key mashing), rate limits
src/guide.js          the GUIDE: a paged field-guide book (title, pause menu, help-line key)
src/savefile.js       SAVE & BACKUP: backing up (file, one file, save code), restoring (checks + confirm), erasing, reminders, the save-recovery choice
src/starfall.js       falling stars + meteor showers: nightly plan, landings, light columns, map/HUD marks
src/creaturesongs.js  creature songs: each family's motif, sung over a tank's ATARAXIA
src/family.js         the family tree: birth records, generations, rare colours passed down, the tree
src/cafe.js           the station's café & gift shop: posters, plushies, decor, the counter
src/crates.js         loot crates: sea crates, badge rewards, the crate screen (odds, pity), what's inside
src/idle.js           idle mode: the screensaver tour of the sea and your tanks, waking on any input
src/daily.js          daily surprises: a bottle, a shell or a tank's visitor each new real day
src/album.js          the photo album: kept photos, the log's PHOTOS tab, covers, its own backup
src/friends.js        creature friendships: calm visits, friends following, gifts, hearts
src/grottoes.js       hidden grottoes behind cracked rock: placement, prying open, contents, letters
src/migrations.js     rare migrations (whale, mantas, turtles) crossing the open ocean; sightings
src/nightlights.js    glowing plankton in your wake at night / in caves, glowing creatures' trails
src/seasons.js        the seasons: the real-day clock, sky / water / plant colours, spawn, floes, snow, hill
src/weather.js        each sea region's weather: real-time stretches, rain, waves, fog, clouds, lightning, HUD/map
src/weathersound.js   how the weather sounds: rain above / below, wind, waves, thunder, hydrophone static
src/bottles.js        message bottles: deterministic, reachable placement, pickup, glint
assets/sprites-embedded.js   base64 copy of the sprites for file:// (tools/embed-sprites.js)
src/audio.js          audio engine: mixer, voice limit, underwater filter, settings, file mapping
src/sfx.js            every sound effect recipe (registered by id)
src/ambience.js       the looping place sounds + their crossfading director
src/music.js          the music director: place, depth, time of day; the reward phrases
src/musicmix.js       the music mixer: reverb, tape echo, warmth, compressor, limiter, voice cap
src/instruments.js    the music's synthesized instruments (piano, bells, harp, pads, sub, chip...)
src/ataraxia.js       ATARAXIA: the calm music that is always there
src/delta.js          DELTA: the song notation, voicing, player, when songs play, songs from audio files
src/jukebox.js        the JUKEBOX: the MUSIC page (play any song you've heard)
src/musicpreview.js   music previews: offline renders, measuring, WAV files (Sound Test, tools/check-music.js)
src/sounddirector.js  per-frame sound hooks: steps, splashes, beam, chimes, creature voices
src/slowwatch.js      the slow-device watch: lighter music and a LOW EFFECTS hint when frames are slow
src/soundtest.js      the SETTINGS panel (SOUND / OPTIONS / TOUCH tabs) and the SOUND TEST screen
src/touch.js          touch controls: pointers, joystick, on-screen buttons, MENU panel, rotate screen, vibration
src/gfx/gfx.js        GRAPHICS: presenting the frame (CLASSIC or the shader layer), levels, governor, photos
src/gfx/gl.js         WebGL helpers (context, shaders, textures, framebuffers)
src/gfx/shaders.js    the shaders (GLSL strings): sharp upscale, grading, fog, bloom, vignette, grain
src/touchtest.js      the TOUCH TEST screen (SETTINGS > TOUCH): every finger, button and the joystick, live
data/tutorial.js      tutorial structure: tips, guided dive steps, Guide pages (their text is in data/lang/)
src/langdata.js       gives the data files their text (names, hints, field notes...) from data/lang/
data/migrations.js    what migrates, when it's likeliest, how it's heard
data/seasons.js       how each season looks: sky, water tints, plant colours, the hill, what drifts
data/weather.js       the weather's kinds (how each looks) and how likely each is per region
data/music.js         ATARAXIA's setting for each place, the reward phrases, creature voice map, audio files
data/songs.js         DELTA: the ten composed songs
assets/music/         your own songs (audio files) and their list, manifest.js (docs/ADDING_MUSIC.md)
assets/audio/         recorded sounds (+ embedded.js, generated by tools/embed-audio.js)
tools/gen-placeholders.js   writes placeholder PNGs + manifest from the data files
tools/check-game.js         headless check of every main screen (console errors, text dumps, language keys)
tools/check-music.js        the music: song data, offline renders measured, --live situations (check-music-live.js)
tools/embed-music.js        packs your own songs (assets/music) for file:// use
tools/check-graphics.js     checks the shaders, the effects per level, REDUCE FLASHING and the governor
tools/check-quests.js       checks the station requests' data (reachable, no luck, no rewards)
tools/check-badges.js       checks the badge data
tools/lang-check.js         checks a translation against English (keys, placeholders, plural forms, letters)
tools/lang-csv.js           exports all text to a CSV for translators, and imports it back
docs/TRANSLATING.md         how to translate the game
docs/DEVICE_TESTING.md      a checklist for trying the game on a real iPhone, iPad and Android phone
docs/ADDING_SOUNDS.md       how to use real recordings in place of the game's sounds
tools/sprites.html          animated preview of every sprite
docs/SPRITE_SPEC.md         how to make sprites that drop in cleanly
docs/GRAPHICS_PLAN.md       the shader layer: how it works, each stage, measurements
docs/ART_CHANGES.md         the art pass: every changed sprite, and how to put an original back
```

### Adding content (data only)

- **New creature:** add an entry to `data/creatures.js` that uses an existing `catch_behavior`,
  add its name and log hint to `data/lang/en.js` (`creature.<id>.name`, `creature.<id>.hint`, and
  field notes as `lore.<id>.*` if it has some), run `node tools/gen-placeholders.js` for a placeholder
  sprite, and it spawns in its biome.
- **New biome:** add a biome rect, palette and props to `data/world.js` (its names go in
  `data/lang/en.js`: `biome.<id>.name` / `.short`), adjust the `floor`
  profile or add `shapes`, then add creatures with that `biome` id. Its tank, log page and map
  label appear automatically.
- **Text:** every text the player sees lives in `data/lang/en.js` (see `CLAUDE.md`); run
  `node tools/check-game.js --keys --lang none` to check that every key exists and is used.
- **Real art:** drop PNGs over the placeholders, following `docs/SPRITE_SPEC.md`.

## Milestones

1. Swimming, camera, pixel pipeline: done
2. Tide Pools terrain (terrain-first bitmaps): done
3. Creature data, behaviours, net catching: done
4. Tanks, decorations, idle behaviour, collection log: done
5. Chests with upgrades and respawn: done
6. Remaining biomes through data and terrain: done

## Simple choices made for the open questions

- **Bait:** unlimited. One piece in the water at a time, and dropping a new one replaces it.
  It sinks, lasts 22 s, and lures nearby calm creatures.
- **Decorations:** 13 base pieces plus one themed piece per biome are always available and
  unlimited. Three more per biome unlock through tank happiness. Harvested plants are added with
  counts, and placing one uses one up. Removing a plant returns it to your stock.
- **Fed** lasts 20 real minutes, then fades over 40 more. A hungry tank only loses a little vibe.
- **Tank capacity:** 12 creatures per tank, with extras going to that tank's storage (swap them in
  the FISH tray). Up to 40 decorations per tank.
- **Saving:** automatic to `localStorage` every 10 s, when leaving the aquarium, and on page
  close. Esc → Reset save wipes it.
- **Audio:** all made in code with the Web Audio API (no audio files). See *Sound and music* below.
- **Getting home:** the walk to the hill and the UFO (see above). The title screen's AQUARIUM
  button still opens the tank screen directly. Caught creatures go to their tank immediately.
- Plants can decorate any tank. Only creatures are restricted to their own biome.
- On land, Shift is careful walking (same stealth rule as sneaking underwater), not a sprint.
  Space jumps; the net is left-click only.
- Rare Trenchmaw: each time its slot (re)spawns there's a 45% chance it appears, re-rolled every 60 s.
