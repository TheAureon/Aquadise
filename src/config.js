// All feel/tuning constants live here. Tweak freely.
var AQ = (typeof AQ !== 'undefined') ? AQ : {};

AQ.TUNING = {
  view: { w: 320, h: 180,            // internal low-res resolution (scaled up with nearest-neighbor)
    textScale: 2 },                  // the interface layer (everything drawn after the world: HUD, menus, text) has this many
                                     // canvas pixels per game pixel, so text can be finer than the art (src/render.js uiLayer);
                                     // the world itself is drawn at 1x, exactly as before. 1 = the old single-resolution canvas

  swim: {
    maxSpeed: 78,        // px/s at full input
    accel: 300,          // px/s^2 while holding a direction
    drag: 2.4,           // water drag (higher = stops sooner); exponential per second
    idleDrag: 3.2,       // drag applied when no direction is held
    sneakMult: 0.38,     // max speed multiplier while holding Shift (sneaking)
    boostPerLevel: 0.18, // +18% max speed / accel per speed upgrade level
    gravity: 260,        // px/s^2 when above water (surfacing / air pockets)
    airDrag: 0.6,
    hitbox: { w: 10, h: 8 }
  },

  // On dry land (Tide Pools) the diver walks; it only swims once the water is deep enough to submerge it.
  walk: {
    accel: 300,          // px/s^2
    max: 44,             // walking speed
    friction: 10,        // how quickly you stop on land
    sneakMult: 0.45,     // Shift on land = careful walking
    jump: 112,           // jump velocity (W / Up on land)
    airControl: 0.6,
    swimDepth: 7         // water this deep (px) at your chest switches you to swimming
  },

  camera: {
    stiffness: 5.5,      // follow speed (higher = snappier)
    lookahead: 0.45,     // seconds of velocity to lead by
    maxLookahead: 42
  },

  net: {
    swingTime: 0.34,
    activeFrom: 0.05, activeTo: 0.24,
    reach:  [0, 14, 16, 19],    // index = net level (1..3)
    radius: [0, 9, 13, 18],
    pryTime: 1.2,               // seconds of holding to pry a clinging creature
    maxLevel: 3
  },

  speedMaxLevel: 3,

  // Chest upgrades beyond NET and SPD. Both start at level 0 (also for older saves).
  upgrades: {
    lanternMax: 3,
    lanternRadius: [0, 16, 32, 50],   // extra light radius (px) around you in dark places, per lantern level
    depthMax: 3,
    // Below this world y the water gets heavy, per depth level 0..3 (null = no limit). The sea surface
    // is y 96. The trench floor is a rounded U (rim ~1200, lowest ~1290): each level lets you sink a
    // little further into it, and level 3 reaches the very bottom (the Pressure Tortoise).
    depthLimitY: [1240, 1256, 1272, null],
    heavySlow: 0.55,          // swim speed multiplier while in heavy water
    heavyPush: 140,           // gentle upward nudge (px/s^2), growing a little the deeper past the limit you are
    heavyHaze: 0.35           // how much the screen softens (0..1)
  },

  // The HYDROPHONE (src/hydrophone.js): the fifth chest upgrade (EAR in the HUD), levels 0..3 (older saves: 0).
  // It lets you hear hidden creatures that call (tracker behavior). Every call you can hear also shows a
  // ripple (or an arrow at the screen's edge when it's off screen), so nothing ever needs the sound on.
  hydrophone: {
    max: 3,
    range: [100, 200, 340, 520],  // world px you can hear a call from, per hydrophone level 0..3
    jitter: 16,               // the most a ripple's centre is off from the true spot (px)...
    minJitterK: 0.25,         // ...shrinking with closeness down to this fraction of it (right next to it)...
    jitterLevel: [1, 1, 0.75, 0.5],   // ...and times this, per level (a better hydrophone = a truer ripple)
    ripple: {
      life: 1.1,              // seconds a call's ripple lasts...
      radius: 14,             // ...and how wide it grows (px)
      bigLife: 1.6,           // the big ripples while listening
      bigRadius: 30,
      color: '#9ff3ff',
      faintAlpha: 0.45,       // an echo's ripple is this see-through
      max: 60                 // ripples on screen at once (the oldest goes first)
    },
    edgeFlashSeconds: 1.2,    // a call heard off screen: the edge arrow shows this long
    edgePulse: { life: 0.9, alpha: 0.28, width: 10, color: '120,200,255' },   // a deep call's gentle pulse at the screen's edges
    // hidden callers (the tracker behavior, src/behaviors.js)
    shimmerR: 60,             // closer than this (px) one shimmers faintly, at any hydrophone level...
    shimmerAlpha: 0.3,        // ...showing this much of itself...
    shimmerRate: 2.5,         // ...with this many light specks a second rising off it
    shimmerColor: '#d8f6ff',
    nearMiss: 2,              // a swing within this many times the net's catch distance (but not on it) is a near miss
    listen: {                 // LISTEN (hold keys.listen; touch: the ear button), hydrophone level 1+
      fade: 0.35,             // seconds to fade in / out
      duck: 0.65,             // music and ambience drop by this much (0..1) while listening
      slow: 0.6,              // you move at this fraction of your speed while listening
      pulseEvery: 1.4,        // every source in range shows a big ripple this often
      dim: 0.3,               // how much the world dims (0..1)
      arrowMin: 3, arrowMax: 7   // edge arrow size (px): far .. close
    },
    debugEvery: 2.5           // (testing sources only) seconds between their calls
  },

  // Badges (src/achievements.js, data/achievements.js). They never change gameplay.
  badges: {
    checkSeconds: 3,          // badges worked out from the save (species, stars...) are checked this often
    envSeconds: 0.5,          // "being there" badges (night, sunrise, a meteor shower, the deepest point) this often
    deepestY: 1276,           // world y of "the deepest point" (the trench's very bottom; DEEP 3 reaches it)
    vibingSeconds: 300,       // Just Vibing: this long on one tank screen
    happyTankMin: 5,          // Happy Little Tank: at least this many creatures, all happy at once
    happyCheckSeconds: 2,     // ...checked this often while a tank is open
    toastSeconds: 4,          // a badge's toast stays this long...
    toastGap: 0.6,            // ...with this gap before the next one
    summaryAt: 3,             // this many waiting at once become one "3 new badges!" toast
    trophyEmptySlots: true,   // the trophy wall shows a faint empty slot for every badge still to earn (false: earned ones only)
    toastY: 118,              // where the badge toast sits (game px from the top: under the tip box, above the HUD toasts)
    songToastMaxWait: 20      // a NOW PLAYING toast that couldn't show within this many seconds of its song beginning is dropped
  },

  bait: { lifetime: 22, sinkSpeed: 7, lureRadius: 95 },

  stealth: {
    carelessNoise: 0.55  // player speed / base max speed above which creatures consider you careless
  },

  knockback: { light: 150, strong: 300, stun: 0.45 },

  chests: { active: 6, respawnMin: 40, respawnMax: 80, lifetime: 300, minPlayerDist: 220 },

  // Glass panes: the building material for every tank (src/panes.js). Every chest drops this many
  // (a random whole number in the range), on top of its upgrade; with every upgrade maxed, just panes.
  panes: { chestMin: 2, chestMax: 4 },

  creatures: {
    simRadius: 520,      // creatures farther than this from the player are frozen
    respawnTime: 45      // seconds before a caught creature's slot refills
  },

  plants: { regrowTime: 50 },

  // Tanks, by SIZE level 0..3 (each tank's level is saved; 0 = the original tank). EXPAND on the tank
  // screen's TANK tab costs expandCost[level] glass panes to go up one level (so 10, then 20, then 35).
  // width: how wide the tank really is, in pixels (the screen shows 312 at a time and scrolls sideways).
  tank: {
    capacity: [12, 18, 24, 30],         // creatures living in the tank (the rest wait in its storage)
    decorCapacity: [40, 60, 80, 100],   // decorations + plants placed in it
    expandCost: [10, 20, 35],           // panes for size 1, 2 and 3 (its length is the number of levels)
    width: [312, 468, 624, 780],        // px wide
    storageCapacity: null               // null = no limit (graduates wait in storage)
  },

  // Aquarium "vibe" (tank happiness). Each part scores 0..1; the weighted average becomes 0-5 stars.
  // Raise a weight to make that part matter more. Nothing here can ever hurt a creature.
  aquarium: {
    weights: { decor: 1.2, theme: 0.8, plants: 0.8, fed: 0.8, calm: 0.8, space: 0.5, likes: 1.0 },
    decorVarietyTarget: 6,    // different kinds of decor for a full "variety" score
    decorAmountTarget: 10,    // total decor pieces for a full "amount" score
    themeTarget: 4,           // decor pieces matching the tank's biome for a full "theme" score
    plantTarget: 3,           // plants for a full "plants" score
    comfortable: 8,           // creatures before a size-0 tank starts to feel crowded (bigger tanks: in proportion to their room)
    crowdedFloor: 0.5,        // "space" score when the tank is completely full (never lower)
    stressPenalty: 0.6,       // how much a fully nervous tank lowers "calm" (gentle on purpose)
    nervousAbove: 10,         // more creatures than this in a size-0 tank -> the smallest few feel a bit nervous (bigger: in proportion)
    fedFreshMinutes: 20,      // real minutes a feeding counts as "fed"...
    fedFadeMinutes: 40,       // ...then fades to hungry over this many minutes (they never starve)
    recomputeEvery: 0.5,      // seconds between vibe updates while watching a tank
    // creature likes + mood
    likeRadius: 22,           // px: how close a creature must be to a liked thing to enjoy it
    visitChance: 0.3,         // chance a creature picks "go visit something I like" as its next activity
    enjoySeconds: [4, 8],     // how long a visit lasts
    happyFxEvery: 1.6,        // seconds between little hearts/sparkles while enjoying
    moodIconEvery: 4,         // seconds between mood icons popping over each creature
    moodIconShow: 1.4,        // seconds each mood icon stays visible
    mood: { base: 0.45, fed: 0.2, likePresent: 0.15, nearLike: 0.25, crowded: 0.1, stressedCap: 0.25 },
    // everyday life: relative weights of what a creature does next (bigger = more often)
    activity: { swim: 30, feed: 18, play: 14, rest: 16, shelter: 8, sleep: 7, drift: 7 },
    schoolChance: 0.65,       // chance a fish swims with others of its kind instead of alone
    grazeChance: 0.7,         // chance "feed" means grazing a plant (when the tank has plants)
    perchChance: 0.7,         // chance "rest" means resting on a rock/log (when there is one)
    sleepSeconds: [7, 14],
    bubbleEvery: 7,           // average seconds between a creature's little breath bubbles
    pace: [0.8, 1.25],        // each creature gets its own speed multiplier in this range
    feedShakeSeconds: 1.4,    // how long the food shaker sprinkles
    feedPellets: 8,
    chompSeconds: 0.45,
    undoSteps: 30,            // how many decor changes UNDO remembers per tank visit
    // a bigger (wider) tank scrolls sideways: arrow keys / A D (keys.scrollLeft / scrollRight), dragging
    // the water, the mouse wheel, the strip under the tank, or carrying a piece to the edge of the view
    scroll: { keySpeed: 180, edgeSpeed: 110, edgeZone: 14 },   // px per second; edgeZone: px from the view's edge
    buildSeconds: 1.6,        // the EXPAND animation: how long the new glass takes to sweep out
    releaseSeconds: 1.8,      // a released creature swims up and away, fading out, over this long
    unlockStars: [2, 3.5, 5]  // tank stars needed for each biome's unlock tiers 1, 2 and 3 (new themed decor)
  },

  // ---- day and night (one clock for the whole game: the sea and the hill's sky follow it; it keeps running in the station)
  clock: {
    dayMinutes: 6,            // real minutes for one full day + night
    startHour: 10,            // a new game starts here: mid-morning, so the first view is bright (saves keep their own time)
    dawnHour: 5, dawnHours: 1.5,   // dawn starts at 5:00 and takes 1.5 game hours to become full day
    duskHour: 18.5, duskHours: 1.5, // dusk starts at 18:30 and takes 1.5 game hours to become night
    nightBelow: 0.35,         // night-only creatures come out when daylight drops below this
    nightDarkness: 0.5,       // how dark the sunlit sea gets at night (deep / cave areas are already darker)
    skipHours: 3              // the debug time-skip key jumps this many hours
  },

  // ---- getting to the aquarium building (Tide Pools -> the hill -> the UFO -> the building in space)
  debug: {
    tabOpensAquarium: false,  // TESTING ONLY: true lets Tab open the tank screen from anywhere (the old shortcut)
    timeSkip: false,          // TESTING ONLY: true lets you press N in the sea to skip ahead clock.skipHours
    timeSkipKey: 'KeyN',
    starKeys: false,          // TESTING ONLY: true adds two keys (any time, even by day):
    fallStarKey: 'KeyG',      //   G = a star falls right now
    showerKey: 'KeyJ',        //   J = a meteor shower starts right now (2-4 stars over the next ~20 seconds)
    tutorialReset: false,     // TESTING ONLY: true adds a key that restarts the guided dive and marks every tip unseen
    tutorialResetKey: 'KeyR', //   R = restart the guided dive + reset all tips
    pseudoLanguage: false,    // TESTING ONLY: true adds the PSEUDO language to SETTINGS > OPTIONS > LANGUAGE (every text
                              //   longer and in [!! brackets !!], to spot untranslated text and layout problems)
    fastNursery: false,       // TESTING ONLY: true makes breeding take seconds instead of minutes (the numbers below),
    fastNurserySeconds: { court: 5, egg: 6, grow: 25, cooldown: 4, check: 1 },   // so the whole nursery can be tried quickly
    hundredPanes: false,      // TESTING ONLY: true gives you 100 glass panes (topped back up to 100 whenever a game loads or starts)
    nudges: false,            // TESTING ONLY: true adds a key (below) that shows a friendly nudge right now, cycling
    nudgeKey: 'KeyY',         //   through net spam -> no catch for a while -> key mashing (it skips the rate limits)
    hydrophone: false,        // TESTING ONLY: true sets the hydrophone to max level (EAR 3, topped up whenever a game loads
                              //   or starts), adds 4 calling testing sources near the start (needing EAR 0..3), and draws
                              //   every hidden sound source's true position (magenta crosses + labels + your hearing range)
    badges: false,            // TESTING ONLY: true adds four keys (any screen):
    badgeNextKey: 'Digit7',   //   7 = award the next badge (or its next tier)
    badgeAllKey: 'Digit8',    //   8 = award every badge (all tiers)
    badgeResetKey: 'Digit9',  //   9 = reset every badge (the counters stay)
    badgeOverlayKey: 'Digit0',//   0 = show / hide an overlay with every badge counter and check
    quests: false,            // TESTING ONLY: true adds four keys for the station requests (any screen):
    questCompleteKey: 'Digit3', //   3 = complete the current request
    questSkipKey: 'Digit4',   //   4 = skip it (to the back of the line)
    questResetKey: 'Digit5',  //   5 = reset every request (on, nothing done, the first one arrives in a second)
    questOverlayKey: 'Digit6',//   6 = show / hide an overlay with the current request's condition and counters
    gfx: false,               // TESTING ONLY: true adds four keys for the graphics (any screen):
    gfxQualityKey: 'Minus',   //   - = the next quality level (HIGH, MEDIUM, LOW, CLASSIC; counts as your choice)
    gfxEffectKey: 'Equal',    //   = = pick the next effect (grade, fog, bloom, vignette, grain)
    gfxToggleKey: 'Backslash',//   \ = switch the picked effect off / on
    gfxOverlayKey: 'Backquote',//  ` = show / hide the frame-time overlay
    forceTouch: false,        // TESTING ONLY: true shows the touch controls and makes the mouse act as a finger
                              //   (drag in the stick zone = joystick, click the on-screen buttons), to try them on a PC
    musicPreview: false,      // TESTING ONLY: true adds PREVIEW and EXPORT ALL to the Sound Test's ATARAXIA and DELTA tabs:
                              //   the picked song / place rendered offline with the game's own instruments and mixer and
                              //   downloaded as a WAV (EXPORT ALL: every one of that tab, one file each)
    musicPreviewSeconds: 90,  //   how long an ATARAXIA preview is (a song is always whole)
    exportAllSeconds: 45,     //   ...and each place's, day and night, in ATARAXIA's EXPORT ALL
    musicKeys: false,         // TESTING ONLY: true adds a key (any screen) that starts the next DELTA song right now
    nextSongKey: 'Digit2',    //   2 = the next song (picked as usual for the place and time of day)
    weather: null,            // TESTING ONLY: 'calm' | 'breezy' | 'choppy' | 'rain' | 'fog' | 'storm' everywhere (null = as usual)
    weatherKeys: false,       // TESTING ONLY: true adds a key that steps the weather where you are to the next kind
    weatherKey: 'Digit3',     //   3 = the next weather here (calm > breezy > choppy > rain > fog > storm > as usual)
    season: null,             // TESTING ONLY: 'spring' | 'summer' | 'autumn' | 'winter' (null = as usual)
    seasonKeys: false,        // TESTING ONLY: true adds a key that steps to the next season
    seasonKey: 'Digit4',      //   4 = the next season (for this session; not saved)
    migrationKeys: false,     // TESTING ONLY: true adds a key that starts a migration crossing now
    migrationKey: 'Digit5'    //   5 = a whale, mantas or turtles start crossing the open ocean
  },
  // Text that doesn't fit (long translations): it is squeezed sideways down to this much of its width,
  // then cut short with ".." (src/font.js). screenMargin: px kept free at the screen's edges.
  text: { squeezeMin: 0.55, screenMargin: 2 },
  // The look shared by buttons, panels and switches (src/uikit.js). Colours are hex; change one here and
  // every screen that uses the shared look follows.
  ui: {
    button: { fill: '#16334a', hover: '#21506b', on: '#2a7590', onHover: '#3790ab', warn: '#8a3f2e', warnHover: '#a8503a',
      off: '#132a3b', text: '#e8fbff', textOff: '#5f7a8c', shine: 'rgba(190,235,250,0.32)', shade: 'rgba(0,8,16,0.45)', ring: '#bff4ff' },
    panel: { fill: '#081a2c', edge: '#5fc6d9', shine: 'rgba(160,220,240,0.18)', shadow: 'rgba(0,4,10,0.5)', title: '#ffe9a8' },
    toggle: { on: '#6ef0ef', off: '#2a4558', knob: '#f2fdff', knobOff: '#9fb8c8' },
    pressShift: 1,            // px a pressed button sinks
    appearSeconds: 0.18,      // a menu or dialog fades in over this long when it opens...
    appearRise: 5             // ...rising this many px into place (REDUCE FLASHING: a fade only)
  },
  // Touch controls (src/touch.js). Sizes are in screen pixels (CSS px), so they stay finger-sized on any
  // screen; fractions are of the window. The settings (TOUCH CONTROLS auto/on/off, SWAP SIDES) live in
  // the SETTINGS panel and are saved with the game.
  touch: {
    buttonVmin: 0.16,         // button size as a fraction of the window's shorter side...
    minButtonPx: 48,          // ...never smaller than this (a comfortable fingertip)
    maxButtonPx: 84,          // ...or bigger than this
    gapPx: 10,                // space between buttons
    marginPx: 12,             // space from the screen edge (on top of the safe area: notches, home bar)
    menuScale: 0.75,          // the MENU button is a bit smaller than the others
    menuGameRect: [296, 42, 22, 20],   // where MENU goes (game px: x, y, w, h) when the side bar is too narrow for it
                              // (always on the right, under the clock, glass panes and crates, so it never covers them)
    stickRadiusVmin: 0.15,    // joystick ring radius, as a fraction of the shorter side
    minStickRadiusPx: 44,
    maxStickRadiusPx: 80,
    deadZone: 0.18,           // fraction of the radius that does nothing (no drift from a resting thumb)
    upThreshold: 0.7,         // push the stick this far up (fraction) to also "press up" (jump on land, like W)
    stickZoneW: 0.45,         // the joystick works anywhere in this much of the screen width (its side)...
    stickZoneTop: 0.3,        // ...below this fraction of the height
    idleFadeAfter: 3,         // seconds without touching the controls before they fade...
    fadeSeconds: 0.6,         // ...over this long...
    idleAlpha: 0.28,          // ...down to this opacity
    activeAlpha: 0.75,        // opacity while you're using them
    pressedAlpha: 0.95,       // a button being held
    interactLinger: 0.25,     // seconds the INTERACT button stays after its prompt goes (no flicker at the edge)
    tapSeconds: 0.22,         // a touch in the joystick zone this quick...
    tapSlopPx: 12,            // ...that moved less than this is a tap on the game instead (swings the net there)
    snapPx: 14,               // a tap this close (screen px) to a small on-screen button counts as on it (menus, the tank screen...)
    dragScrollPx: 6,          // the log's lists: a finger that moves this far (screen px) scrolls the list instead
    swipePx: 40,              // the Guide: a sideways swipe this long (screen px) turns the page
    sizes: { small: 0.8, medium: 1, large: 1.25 },   // CONTROL SIZE setting: multiplies the buttons and the joystick
    vibrate: { catch: 25, unlock: [20, 60, 30], quest: [15, 40, 15, 40, 30] }    // VIBRATION setting: buzz patterns in ms (navigator.vibrate) for a catch / an unlock / a station request done
  },
  // STATION REQUESTS (src/quests.js, data/quests.js): small friendly goals by radio. No rewards, no timers.
  quests: {
    enabled: true,            // false = the whole feature is off for everyone (no question, no tracker, no setting)
    askDelay: 4,              // seconds of calm play before the one-time "Want them?" question
    firstDelay: 3,            // seconds before the first request (after YES, turning them on, or loading a game)
    arriveDelay: 20,          // seconds between finishing a request and the next one arriving
    skipDelay: 4,             // seconds after SKIP THIS ONE before the next one arrives
    recheckSeconds: 5,        // nothing ready yet (everything left needs something first): look again this often
    checkSeconds: 0.5,        // how often the current request is checked (a counter changing checks at once)
    introSeconds: 7,          // how long a new request's radio message shows before it shrinks to the tracker
    blinkSeconds: 3,          // the radio icon blinks this long when a request arrives
    trackerY: 58,             // where the tracker sits (game px from the top, left edge; it moves below a tip box)
    trackerW: 130,            // the tracker's width (game px)
    messageW: 150,            // the radio message / thank-you width
    fillMin: 5,               // "fill 3 tanks": a tank counts with at least this many creatures
    // THE CELEBRATION (a request done): short, never blocks input, never over the HUD or the controls
    celebrateSeconds: 2.0,    // how long a request's celebration lasts...
    chapterSeconds: 2.8,      // ...a finished chapter's...
    calmSeconds: 1.4,         // ...and either one with REDUCE FLASHING (gentler and a little shorter)
    gapSeconds: 0.6,          // a celebration waits this long after a badge toast or a tip has gone (they never overlap)
    bannerY: 106,             // the "REQUEST COMPLETE!" banner (game px from the top: where badge toasts sit)
    bannerW: 200,             // its width
    confetti: 22,             // confetti pieces in a burst (more with a streak; a chapter doubles it)...
    sparkles: 10,             // ...and sparkles
    maxParticles: 80,         // never more than this many at once
    edgeGlow: 0.16,           // the soft glow round the screen edges (0 = none; never with REDUCE FLASHING)
    streakMinutes: 5,         // requests done within this many minutes of each other build a streak (x2...)
    streakMax: 5,             // ...up to this; a streak that runs out just resets, quietly
    calmVolume: 0.6,          // REDUCE FLASHING: the request sounds play this loud (and a little softer)
    tickSpark: 0.5,           // seconds a progress spark takes to fly to the tracker
    joySeconds: 1.6           // the station's console dances this long when a request is done (blinks when one arrives)
  },
  // GRAPHICS (SETTINGS > OPTIONS: HIGH / MEDIUM / LOW / CLASSIC; src/gfx/, docs/GRAPHICS_PLAN.md). The game
  // still draws 320 x 180 pixel art; above CLASSIC a WebGL pass adds the effects below to the world (never
  // to the interface) and scales it up sharply. CLASSIC = the old look, no WebGL.
  graphics: {
    enabled: true,            // false = CLASSIC for everyone (no WebGL at all)
    logFailures: true,        // a quiet note in the console when the shader layer can't run (and CLASSIC takes over)
    background: [0.024, 0.078, 0.165],   // behind anything transparent (the page's own dark blue)
    levels: {                 // what each level does
      // bloom: at 1/bloomDiv size, blurred bloomPasses times; light: the dark + real lights in the shader (else
      // the old stepped 2D lights); water: god rays, caustics, plankton, the surface glint; sky: clouds, the
      // sun's glow, the beam's glow. (Which details each level draws is in src/gfx/shaders.js: HIGH has more
      // rays, two caustic layers, three plankton layers, refraction and finer clouds.) fxScale: the effects
      // are worked out at the world's size x this (then scaled up sharply), so their cost doesn't grow with
      // the window; none = one pass straight to the screen. scenes: tank glass, the station's space and
      // rooms, star streaks, the beam-up glow and soft cross-fades.
      high:   { bloom: true, bloomDiv: 2, bloomPasses: 2, grain: true, maxDpr: 2, fxScale: 3, light: true, water: true, sky: true, scenes: true },
      medium: { bloom: true, bloomDiv: 4, bloomPasses: 1, grain: true, maxDpr: 1.5, fxScale: 2, light: true, water: true, sky: true, scenes: true },
      low:    { bloom: false, grain: false, maxDpr: 1, light: false, water: false, sky: false, scenes: false }   // colour grading, vignette and cheap fog only
    },
    // colour grading by place and time of day: [gain red, green, blue, saturation, contrast, brightness,
    // shadow tint strength, shadow tint red, green, blue]. 1 = unchanged (0 for the last four). The clock
    // blends dawn (morning twilight), noon, dusk (evening twilight) and night smoothly.
    gradeStrength: 1,         // 0 = no grading at all, 1 = as below
    grade: {
      sea:  { dawn:  [1.06, 0.99, 0.95, 1.06, 1.03, 0.00, 0.10, 0.10, 0.02, 0.12],
              noon:  [1.02, 1.02, 1.00, 1.08, 1.05, 0.01, 0.06, 0.00, 0.03, 0.08],
              dusk:  [1.12, 0.96, 0.86, 1.10, 1.04, 0.00, 0.12, 0.14, 0.02, 0.10],
              night: [0.86, 0.93, 1.12, 0.90, 1.06, -0.01, 0.12, 0.00, 0.03, 0.16] },
      hill: { dawn:  [1.08, 0.99, 0.93, 1.08, 1.04, 0.01, 0.10, 0.12, 0.02, 0.10],
              noon:  [1.03, 1.02, 0.99, 1.08, 1.05, 0.01, 0.05, 0.02, 0.02, 0.06],
              dusk:  [1.10, 0.97, 0.88, 1.08, 1.04, 0.00, 0.12, 0.14, 0.02, 0.10],
              night: [0.84, 0.92, 1.14, 0.88, 1.06, -0.01, 0.14, 0.02, 0.02, 0.18] },
      station: { fixed: [0.99, 1.00, 1.05, 1.08, 1.06, 0.00, 0.10, 0.04, 0.00, 0.14] },   // cool space, warm lamps keep their colour
      tank:    { fixed: [1.00, 1.01, 1.02, 1.07, 1.05, 0.00, 0.05, 0.00, 0.02, 0.08] },
      nursery: { fixed: [1.04, 0.99, 0.95, 1.00, 1.00, -0.01, 0.10, 0.10, 0.04, 0.10] },    // the Nursery: warm and soft
      predator: { fixed: [0.95, 0.98, 1.05, 0.94, 1.13, -0.03, 0.14, 0.00, 0.03, 0.12] },  // predator tanks: darker, more dramatic
      title:   { fixed: [1.14, 0.94, 0.90, 1.04, 1.04, 0.00, 0.14, 0.14, 0.02, 0.16] }     // the title: a slow sunset sea
    },
    fog: {                    // depth fog in the sea: the deeper the camera, the bluer, flatter and softer
      color: [0.02, 0.12, 0.17],   // deep blue-teal
      startDepth: 120,        // px below the surface where it begins...
      fullDepth: 1100,        // ...and how many px further it's at full strength
      max: 0.62,              // its strongest (0-1)
      desaturate: 0.35,       // how much colour it takes out at full strength
      contrastLoss: 0.30,     // how much flatter the image gets at full strength
      soften: 1.6             // how far (pixels) the softening reaches at full strength (MEDIUM / HIGH)
    },
    calmSpeed: 0.5,           // REDUCE FLASHING: water, light and clouds move at this fraction of their speed
    lights: {                 // real lights (MEDIUM / HIGH): the lamp, glowing creatures, chests, bottles, stars...
      lampColor: [1.0, 0.94, 0.8],   // the lamp's warm colour...
      lampTint: 0.22,         // ...and how much it tints what it lights
      glow: 0.08, glowDark: 0.45,   // a coloured light's own glow (bioluminescence, lanterns): always, plus this much more in full dark
      flicker: 0.06           // flickering lights (vents, torches) vary their size this much (never with REDUCE FLASHING)
    },
    water: {                  // the sea (MEDIUM / HIGH)
      rays: 0.13,             // god rays from the surface by day...
      raysNight: 0.05,        // ...and by moonlight
      sunRay: [1.0, 0.96, 0.84], moonRay: [0.55, 0.7, 1.0],   // their colours
      caustics: 0.45,         // the dancing light on rock and sand (by day; fades with depth)
      refraction: 1.0,        // HIGH: how many pixels water rows sway just under the surface
      plankton: 0.3,          // drifting specks
      glint: 0.45,            // the glint path on the water under the sun / moon
      reflection: 0.08        // the sky's soft reflection just under the surface line
    },
    sky: {                    // the sky (MEDIUM / HIGH)
      clouds: 0.5, cloudsNight: 0.16,   // soft clouds by day / by night
      sunGlow: { radius: 26, strength: 0.28, color: [1.0, 0.86, 0.6] },   // the sun's glow bleeding into the sky (the hill)
      moonGlow: { radius: 18, strength: 0.12, color: [0.7, 0.8, 1.0] },
      sunsetSun: [238, 118],  // where the painted sunset's sun is (texture px), for its glow at dawn / dusk
      beam: 0.2,              // the UFO beam's volumetric glow (at night)...
      beamDay: 0.3            // ...and this share of it by day
    },
    moods: {                  // per-scene changes on top of the grade (MEDIUM / HIGH; the vignette also on LOW)
      nursery:  { vignette: 0.16, bloom: 0.3 },   // (its pale water would glow white)
      predator: { vignette: 0.4, bloom: 0.85 },
      title:    { rays: 0.26, rayColor: [1.0, 0.72, 0.48], glow: { x: 240, y: -30, radius: 120, strength: 0.34, color: [1.0, 0.62, 0.38] } }   // warm sunset light from above
    },
    tanks: {                  // the tank screen and photos (MEDIUM / HIGH)
      rays: 0.12,             // soft rays from the lid (scaled by each tank's own "shafts", data/aquarium.js)...
      caustics: 0.4,          // ...and caustics on the sand (scaled by its "caustics")
      plankton: 0.22,         // drifting specks in the water
      tint: 0.1,              // how much the water leans to the tank's own colour (its "deep" colour)
      glassEdge: 0.07,        // the glass's brighter edges
      glassReflect: 0.035,    // faint fixed reflections on the glass
      sweep: 0.05,            // a soft highlight sweeping very slowly across the glass...
      sweepSeconds: 14,       // ...once every this many seconds (slower with REDUCE FLASHING)
      sweepCalm: 0.5          // REDUCE FLASHING: its strength x this
    },
    station: {                // the station (MEDIUM / HIGH)
      dark: 0.24,             // how dim the rooms are between lights (the warm lamps, tank windows and portholes light them)
      darkColor: [0.03, 0.035, 0.07],
      nebula: 0.14,           // the soft nebula glow in space...
      nebulaA: [0.42, 0.25, 0.75], nebulaB: [0.15, 0.45, 0.8],   // ...its two colours
      stars: 0.5,             // soft stars at two depths (parallax), the bright ones with a little lens glow
      sun: { x: -30, y: -40, radius: 90, strength: 0.18, color: [1.0, 0.86, 0.66] },   // a distant sun off the top-left: lights the planets' rims
      planetRim: 1.0          // how bright the planets' sun-side rim is
    },
    streaks: {                // shooting stars, falling stars and meteors (MEDIUM / HIGH): a soft glowing trail
      color: [1.0, 0.95, 0.85],
      strength: 0.5,
      width: 1.6,             // how wide the trail's glow is (px)
      landRadius: 70, landPower: 0.8   // a falling star's landing: a soft light that swells and fades on the water (no flash)
    },
    lift: 0.7,                // the UFO beam-up: how brightly the diver glows as the beam lifts them
    liftCalm: 0.7,            // ...REDUCE FLASHING: this much of it
    transitions: {
      crossfade: 0.4,         // seconds: changing screens (tank, station, title) fades softly from one to the next (MEDIUM / HIGH)
      smoothFade: true        // the fade to black is smooth instead of stepped while the shader layer is on
    },
    vignette: 0.22,           // darker corners (0 = none)
    grain: { amount: 0.018, fps: 24 },   // film grain: strength, and how often its pattern changes (off on LOW and with REDUCE FLASHING)
    bloom: { threshold: 0.955, knee: 0.04, strength: 0.42, dayScale: 0.4 },   // glow of bright things: how bright to start (0-1, the brightest colour channel), a soft start, how strong, and its share by day (sea, hill)
    detect: { weakCores: 2, weakMemoryGB: 2 },   // first run: this few CPU cores or GB of memory starts at LOW (phones / tablets start at MEDIUM)
    governor: {               // drops one level (never raises) if the frame rate stays low; never over the player's own choice
      enabled: true,
      minFps: 40,             // below this...
      seconds: 5,             // ...for this long (in a row, roughly) steps down one level
      settleSeconds: 8,       // then waits this long before judging again
      warmupSeconds: 4,       // after loading or any level change, this long before it starts judging
      minGain: 0.1,           // a step must make the game this much faster (10%), or it stops stepping for the session
      lowest: 'classic'       // the lowest level it may step down to ('low' keeps the shader layer on)
    }
  },
  // Game feel ("juice", src/juice.js): a soft camera shake, a tiny pause on a catch (hit-stop), rings
  // and confetti, popping text, a bump on the HUD counter and catch chains. Gentle on purpose (a cozy game).
  // REDUCE FLASHING turns the shake and the white flash ring off; LOW EFFECTS uses fewer particles.
  juice: {
    enabled: true,
    shake: true,              // the camera shake (false: never)
    shakeMax: 3,              // px at full strength
    shakeDecay: 1.8,          // strength lost per second (1 = gone in a second)
    hitStop: { catch: 0.05, catchNew: 0.09, rare: 0.13, chest: 0.07 },   // seconds the world holds still
    kick: { catch: 0.28, catchNew: 0.45, rare: 0.6, miss: 0.12, knock: 0.4, chest: 0.5 },   // shake strength (0-1)
    chainSeconds: 6,          // catches this close together make a CHAIN (x2, x3, ...)
    chainMaxPitch: 7,         // the catch jingle climbs a semitone per chain link, up to this many
    bumpSeconds: 0.5          // the HUD counter's little jump when a new species is logged
  },
  // Reasons to come back (src/retention.js). Nothing is ever lost: dive days are a running total, not a streak.
  retention: {
    enabled: true,
    crateEveryDays: 3,        // every this many days you play gives a crate
    sizeSpread: 0.35,         // how much catch sizes vary around a species' usual size
    giantChance: 0.04,        // chance a catch is a GIANT...
    giant: [1.4, 1.8],        // ...this many times the usual size
    almostLeft: 3,
    skipBiomes: ['starfall'],   // no biome progress for these            // a new species with this many or fewer left in its biome says so
    chainPanesEvery: 5,       // every this many catch chain links drops glass panes...
    chainPanes: 2             // ...this many (plus one more for each further step)
  },
  // LOW EFFECTS (SETTINGS > OPTIONS, for slow phones): lighter lighting (3 light rings instead of 8, no
  // coloured glow), no marine snow or light shafts, fewer particles, and the aquarium's whole-building view
  // redrawn every few frames. Off by default.
  lowEffects: {
    maxParticles: 250,        // particles alive at once (normally 600)
    particleShare: 0.5,       // sparkles and puffs: this share of the usual count
    wholeViewEvery: 3         // the whole-building view redraws the building every this many frames
  },
  // The weather (src/weather.js; kinds and how likely each is per region: data/weather.js). Each sea region's
  // weather changes over real time, a stretch at a time. Never bad for the player: it only looks (and later
  // sounds) different.
  weather: {
    enabled: true,
    stretchMinutes: 45,       // real minutes one stretch of weather lasts in a region...
    blendSeconds: 90,         // ...and how long the change to the next one takes
    edge: 260,                // px either side of a region's border over which its weather blends into the next
    rainDrops: 110,           // raindrops on screen at full rain (LOW EFFECTS: half)
    rainSpeed: 230,           // how fast they fall (px a second)
    waveHeight: 2.6,          // how much taller the waves get at full strength
    flashEvery: [9, 22],      // a storm's lightning: seconds between flashes (random in this range)
    flash: 0.32,              // how bright a flash is over the sky (0-1; underwater much less)
    glow: 0.32,               // REDUCE FLASHING: instead of a flash, a soft distant glow this bright
    fogAbove: 0.55,           // the fog veil over the sky at full fog...
    fogBelow: 0.3,            // ...and over the sea near the surface (fading with depth)
    shaderFog: 0.3,           // GRAPHICS LOW-HIGH: fog adds this much to the depth fog
    changeToast: true,        // a short line when the weather where you are changes
    // how it sounds (src/weathersound.js), all on the effects volume, muffled under water
    sound: {
      rainHiss: 0.05,         // rain above the water: the hiss...
      patter: 1, patterPerSecond: 34,   // ...and the patter of drops (loudness, drops a second at full rain)
      rainDrum: 0.16,         // rain heard from below the surface: a low drumming...
      plinks: 1, plinksPerSecond: 9,   // ...and soft plinks
      hearDepth: 380,         // px below the surface where the rain (and wind, waves) can no longer be heard
      wind: 0.07,             // the wind's rush (breezy and up)
      waves: 0.06,            // the wash of rough water
      thunder: 0.8,           // thunder after a flash (farther ones are later and softer)
      listenStatic: 0.03,     // a faint crackle in the hydrophone while you LISTEN in a storm
      stormCallQuieter: 0.4,  // a storm: the hydrophone's calls this much quieter...
      stormCallDuller: 0.5    // ...and duller (the range and the ripples stay exactly the same)
    }
  },
  // The seasons (src/seasons.js; how each looks: data/seasons.js). Spring, summer, autumn and winter cycle
  // over real days; a new game starts on the first day of spring.
  seasons: {
    enabled: true,
    daysPerSeason: 7,         // real days each season lasts
    blendHours: 12,           // a season eases into the next over its last this many real hours
    tintDepth: 360,           // px below the surface the season's water tint reaches (fading out)
    spawnBits: 40,            // spring: coral spawn specks drifting up on screen in the coral shelf (LOW EFFECTS: half)
    snowBits: 45,             // winter: snowflakes over the ice and on the hill
    leafBits: 26              // autumn: leaves drifting down on the hill
  },
  // Night lights (src/nightlights.js): glowing plankton in the dark, and glowing creatures' trails.
  nightLights: {
    enabled: true,
    color: '#9ff8ff',         // the plankton's glow
    minDark: 0.15,            // darkness (0-1) where they start to show...
    fullDark: 0.55,           // ...and where they're at full brightness (night in the open sea, caves, the deep)
    cloudDim: 0.4,            // clouds and rain dim them this much at most (clear nights are brightest)
    minSpeed: 12,             // you have to be moving at least this fast (px/s) to stir them up
    wakePerSecond: 36,        // sparks a second in your wake at full speed
    swingBurst: 14,           // sparks a swing of the net throws up
    trailEvery: 0.12,         // a glowing creature leaves a spark this often (seconds) while it moves
    life: [1.1, 2.0],         // how long a spark glows (seconds)
    max: 260,                 // most sparks at once (LOW EFFECTS: half)
    wakeLight: 22             // MEDIUM / HIGH: the radius of the soft light that follows your wake
  },
  // Rare migrations (src/migrations.js; what crosses and when: data/migrations.js). Never catchable.
  migrations: {
    enabled: true,
    everyMinutes: [9, 18],    // minutes of play in the sea between crossings (random in this range)...
    nearBy: 500,              // ...each waits until you're in the open ocean or this close to it (px)
    seasonFavour: 3,          // one is this many times as likely in its own season
    unseenFavour: 2,          // ...and this many times as likely if you've never seen it
    seeSeconds: 1.5,          // on screen this long counts as seen
    farAlpha: 0.78            // they're far off: drawn a little faded, behind the scenery
  },
  // Hidden grottoes (src/grottoes.js): small rooms behind cracked rock; hold the net on the crack to pry it open.
  grottoes: {
    perRegion: 2,             // how many in each part of the sea that reaches the surface (where the rock allows)
    room: [16, 10],           // the room's half width and half height (px)
    plug: 6,                  // how thick the cracked rock in front of it is (px)
    plugH: 6,                 // ...and its half height
    margin: 5,                // solid rock kept all round a room (so no room ever breaks into other water)
    apart: 300,               // grottoes at least this far apart (px)
    awayFrom: 40,             // ...and this far from chests and message bottles
    pryTime: 1.4,             // seconds of holding the net on the crack to open it
    kinds: ['scene', 'plant', 'bottle']   // what's inside, in turn
  },
  // Creature friendships (src/friends.js): calm visits make a species your friend. Never needed for anything.
  friends: {
    enabled: true,
    visitRange: 46,           // px: close enough to count as a visit...
    visitSeconds: 3,          // ...calmly (slow or sneaking, the net away) for this long
    calmSpeed: 30,            // px/s: slower than this counts as calm (sneaking always does)
    visitCooldown: 45,        // seconds before the same species can count another visit
    visitsNeeded: 6,          // visits to become friends
    followRange: 70,          // a friend this close (and you calm) swims along beside you...
    followSeconds: [5, 9],    // ...for this long...
    followRest: 25,           // ...then rests this long before it can again
    glowRange: 80,            // a friend glows softly while you're this close
    giftEvery: [60, 140],     // seconds near a friend between little gifts
    glassShare: 0.35,         // share of gifts that are a shiny bit of glass (a glass pane); the rest are shells
    giftStays: 90             // seconds a gift waits to be picked up
  },
  // Tank lighting moods (src/aquarium.js, the tank screen's LIGHT switch; the station's windows follow).
  tankLights: {
    moods: {
      day: {},
      golden: { tint: [255, 168, 88], tintA: 0.2, windowGlow: '#ffc080' },                      // a warm sunset wash
      moon: { dark: 0.5, darkCol: [6, 14, 40], tint: [140, 170, 255], tintA: 0.06, beam: true, windowGlow: '#a8c0ff' },   // cool blue dark, a pale beam
      glow: { dark: 0.78, darkCol: [4, 4, 14], glowAll: true, windowGlow: '#c0a0ff' }           // deep dark: glowing creatures and decor shine
    }
  },
  // Creature songs (src/creaturesongs.js): in a tank, the creatures hum their family's motif over ATARAXIA.
  // A motif: an instrument, its steps (chord tones counted up from where the species starts: 0, 1, 2...),
  // a beat (seconds), how long each note rings, how strong, and an octave shift.
  // Daily surprises (src/daily.js, data/daily.js): one each new real day. A bottle gives bottlePanes glass
  // panes, a shell shellPanes; shells lie on sand at most shellDepth px below the surface. The toast comes
  // announceDelay s after the day's surprise appears; pickupRange: how close you swim. dayOffset: TESTING
  // ONLY (pretend it's this many days later).
  daily: { enabled: true, bottlePanes: 3, shellPanes: 2, shellDepth: 120, announceDelay: 5, pickupRange: 12, dayOffset: 0 },
  // Idle mode (src/idle.js): after defaultMinutes untouched (SETTINGS > OPTIONS > IDLE MODE: off / 2 / 5 / 10)
  // the camera drifts through the sea (sceneSeconds per view, after a creature within seaRange px of you, else
  // drifting at driftSpeed px/s, easing at `ease`) and your tanks (tankSeconds), fading fadeSeconds between;
  // each view's name shows for nameSeconds, and the first view says how to come back for hintSeconds.
  idle: { defaultMinutes: 5, sceneSeconds: 22, tankSeconds: 18, seaRange: 500, driftSpeed: 9, ease: 0.6, fadeSeconds: 1.8, nameSeconds: 4, hintSeconds: 6 },
  // Loot crates (src/crates.js; what's inside and the odds: data/crates.js). Earned by playing only: a sea
  // crate washes up every seaEveryMinutes [min, max] of play at sea, one per badge tier earned, and an older
  // save's welcome gift (one per badge it already has, at most welcomeMax). Opened at the gift-shop counter.
  crates: { enabled: true, welcomeMax: 5, shakeSeconds: 0.9, seaEveryMinutes: [7, 14] },
  creatureSongs: {
    enabled: true,
    everySeconds: [14, 26],   // between motifs with one kind of creature (more kinds: more often, by the square root)
    level: 0.5,               // how loud the motifs are overall (they're on the ATARAXIA layer, under everything)
    families: {
      fish:        { inst: 'marimba', steps: [0, 1, 2],       beat: 0.18, len: 0.5, vel: 0.4,  octave: 1 },
      crustacean:  { inst: 'harp',    steps: [2, 0, 2, 1],    beat: 0.16, len: 0.7, vel: 0.38, octave: 0 },
      cephalopod:  { inst: 'glass',   steps: [0, 2, 1, 3],    beat: 0.45, len: 1.4, vel: 0.32, octave: 1 },
      gastropod:   { inst: 'glass',   steps: [1, 0],          beat: 0.6,  len: 1.6, vel: 0.28, octave: 1 },
      amphibian:   { inst: 'chip',    steps: [1, 2, 1],       beat: 0.14, len: 0.3, vel: 0.26, octave: 1 },
      reptile:     { inst: 'bell',    steps: [0, 0, 2],       beat: 0.5,  len: 1.6, vel: 0.3,  octave: 0 },
      mammal:      { inst: 'piano',   steps: [0, 2, 3, 2],    beat: 0.3,  len: 1.2, vel: 0.34, octave: 0 }
    }
  },
  // The family tree (src/family.js; the log: a species' entry page > FAMILY TREE)
  family: { keep: 40, rows: 4 },   // births remembered per species; generations shown at once (the newest)
  // The café & gift shop (src/cafe.js; where it is: AQ.data.station.cafe)
  cafe: { lines: 8 },         // how many different things the counter says (cafe.order.1 .. n, in turn)
  // The photo album (src/album.js): tank photos kept in the game (the log's PHOTOS tab), apart from the save.
  album: {
    max: 24,                  // most photos kept (delete some to make room)
    quality: 0.82             // each one is kept as a small JPEG of this quality (0-1)
  },
  // The slow-device watch (src/slowwatch.js): real frame times while playing. Slow for a while: the music plays
  // fewer notes at once (music.lowFxVoices) and a toast suggests LOW EFFECTS (once per save).
  slowWatch: {
    slowFrameMs: 45,          // a smoothed frame time over this (ms; about 22 frames a second) counts as slow...
    slowSeconds: 8,           // ...for this long: the lighter music, and the hint
    fastFrameMs: 30,          // under this (ms) counts as quick again...
    recoverSeconds: 20,       // ...for this long: the music goes back to normal
    hint: true                // show the LOW EFFECTS hint (once per save)
  },
  // The guided first dive (src/dive.js; the text is dive.* in data/lang/en.js).
  dive: {
    niceSeconds: 1.1,         // the little "NICE!" after a step before the next one shows
    moveDistance: 40,         // px you walk for the "move" step
    sneakSeconds: 0.6,        // how long you hold sneak near a creature for the "sneak" step
    sneakRange: 80,           // ...and how close (px)
    doneSeconds: 12,          // the final "that's the basics" message closes itself after this long
    quietAfter: 25,           // seconds without progress before the checklist dims (it never nags)
    gentleRange: 60           // px from the water's edge where the gentle minnow waits
  },
  interactKeys: ['KeyE'],     // "interact" (beam up/down, open a tank, use the directory)
  // Key bindings (KeyboardEvent.code values; 'Mouse0' = left click, 'Mouse2' = right click). The game
  // reads these, and every tip / help line / Guide page shows key names from here (src/keys.js), so
  // changing a binding changes the text too. (Interact, mute, photo and the building view keys live in
  // interactKeys, audio.muteKey, photo.key and station.zoomKey.)
  keys: {
    left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
    jump: ['Space'],          // (on land, up also jumps)
    sneak: ['ShiftLeft', 'ShiftRight'],
    net: ['Mouse0'],
    bait: ['KeyB', 'KeyK', 'Mouse2'],
    log: ['KeyL'], map: ['KeyM'], help: ['KeyH'], pause: ['Escape'],
    listen: ['KeyQ'],         // hold to LISTEN (hydrophone level 1+, in the sea)
    // in a tank
    feed: ['KeyF'], tanks: ['KeyT'], undo: ['KeyU'], flip: ['KeyX'], layer: ['KeyZ'],
    prevTank: ['KeyQ', 'ArrowLeft'], nextTank: ['KeyE', 'ArrowRight'],   // (in a bigger tank the arrows scroll it instead; Q / E still switch)
    scrollLeft: ['KeyA', 'ArrowLeft'], scrollRight: ['KeyD', 'ArrowRight'],   // scroll a bigger tank sideways
    // in photo mode
    photoSnap: ['Space'], photoFreeze: ['KeyZ'], photoIcons: ['KeyI'], photoFrame: ['KeyF'], photoCaption: ['KeyC'],
    // the GUIDE (field-guide book): from the help line, pause menu or title
    guide: ['KeyI']
  },

  transition: {               // the fade-to-black used for every scene change
    fadeOut: 0.45,            // seconds to fade to black
    hold: 0.2,                // seconds held on black
    fadeIn: 0.5               // seconds to fade back in
  },

  entrance: {
    triggerX: 12,             // walk left past this x (world px) at the far edge of Tide Pools to go to the hill
    returnX: 36               // where you reappear in Tide Pools when you walk back down
  },

  hill: {                     // the hill scene (its own little area, not on the world map)
    bottomFlat: 70,           // flat ground at the foot of the hill (px)
    slopeLength: 240,         // how long the climb is (px)
    rise: 92,                 // how high the hilltop is above the foot (px)
    topWidth: 150,            // width of the flat hilltop (px)
    ufoHeight: 70             // how high the UFO hovers above the hilltop (px)
  },

  beam: {
    width: 30,                // UFO beam width (px); stand inside it to get the prompt
    liftSpeed: 46,            // how fast the beam lifts you (px/s)
    landSpeed: 24,            // how gently it sets you down when you arrive (px/s)
    glow: 0.55                // beam brightness (0..1)
  },

  climb: { speed: 42 },

  // Breeding in the tanks (optional, never needed for anything). Calm and slow on purpose.
  // A ♂ + ♀ of the same species living in a tank court, then an egg (or a baby) appears.
  breeding: {
    enabled: true,
    minStars: 3,              // tank vibe needed before anyone courts
    fedLevel: 0.5,            // "fed recently" (1 = just fed; it fades over aquarium.fedFadeMinutes)
    startChance: 0.3,         // each check, chance a ready pair starts courting
    courtMinutes: 2,          // real minutes of courting before an egg / baby
    eggMinutes: 4,            // real minutes from egg to baby (egg-laying species)
    cooldownMinutes: 20,      // real minutes a tank rests after a new arrival
    growMinutes: 30,          // real minutes for a baby to grow up
    variantChance: 0.04,      // chance a newborn is a rare colour variant (bred babies only, never wild)
    variantFromParent: 0.25,  // ...and when one of its parents is a rare colour (src/family.js): rare colours run in families
    checkSeconds: 5,          // how often all tanks are checked (cheap; runs anywhere in the game)
    spring: { start: 1.8, cooldown: 0.5 }   // spring (src/seasons.js): courting starts this many times as often, and
                              // tanks rest this share as long between babies: more babies in spring
  },

  // The Universal Nursery (src/nursery.js): every bred egg and baby lives here until it grows up.
  nursery: {
    capacity: [40, 60, 80, 100]  // by the nursery's SIZE level (it expands like any tank): babies + grown babies waiting
                              // to graduate + eggs; when full, breeding pauses everywhere
  },

  sexes: {
    missingBias: 0.25         // once you have one sex of a species, the other spawns this much more often
                              // (0.25 -> 75% chance; 0 = always 50/50)
  },

  station: {                  // the aquarium building in space
    zoomedOutByDefault: false, // OPTIONAL view: true starts zoomed out to see the whole building (all tanks)
    zoomKey: 'KeyV',          // toggles the zoomed-out view in the building (your choice is saved)
    zoomSeconds: 0.6,         // how long the zoom in/out takes
    zoomMargin: 10,           // space (px) kept around the building when zoomed out
    windowPanSeconds: 40      // a bigger tank's window slowly pans across the whole tank, one way and back in this long
  },       // ladder climbing speed in the aquarium building (px/s)

  // ---- distant seagulls in the sky (sea surface, Tide Pools shore, the hill); day, dawn + dusk only
  gulls: {
    everySeconds: [35, 80],   // a new flock now and then, after this many seconds (random in the range)
    maxFlocks: 2,             // most flocks in the sky at once
    flockSize: [1, 4],        // birds per flock
    speed: [5, 9],            // how fast they drift across the sky (screen px/s): slow and far away
    parallax: 0.12,           // how much they shift with the camera (small = far away)
    flapSeconds: 0.7,         // time per wing frame (slow flaps)
    cryVolume: 0.6,           // their faint cry, on top of the ambience volume
    cryMinGap: 25             // at most one cry every this many seconds
  },

  // Shooting stars (scenery only): thin bright streaks across the night sky (sea surface, Tide Pools
  // shore, hill), a faint glow passing through the water when you're under the surface, and now and
  // then a streak outside the portholes of the aquarium building (space: day or night).
  shootingStars: {
    everySeconds: [9, 22],    // at night, a new streak after this many seconds (random in the range)
    stationEverySeconds: [14, 30], // in the building, a streak past a porthole after this many seconds
    nightBelow: 0.3,          // daylight below this counts as "night" for streaks (they fade in with the dark)
    speed: [170, 260],        // screen px/s
    life: [0.45, 0.8],        // seconds a streak lasts
    trail: [12, 24],          // trail length in px (fades from the bright head to nothing)
    angle: [14, 38],          // degrees below horizontal (left or right)
    colors: ['#fff6dc', '#dcefff', '#ffe6f2', '#e8fff4'],   // soft tints, picked per streak
    waterGlow: 0.10,          // underwater: how bright the passing glow is (0 = off)
    waterGlowDepth: 500,      // ...fading to nothing this many px below the surface
    soundVolume: 0.55,        // the soft whoosh, on top of the ambience volume (respects mute)
    soundMinGap: 4            // at most one whoosh every this many seconds
  },

  // REDUCE FLASHING (the setting is in Pause / title > SOUND): how much gentler things get when it's on
  calm: {
    photoFlashSeconds: 1.2,   // the camera flash becomes this long, soft fade...
    photoFlashAlpha: 0.25,    // ...that never gets brighter than this (normal: a quick 0.9 white flash)
    streakAlpha: 0.5,         // shooting stars and falling stars: this much as bright...
    streakSpeed: 0.6,         // ...and this much as fast
    landGlowSeconds: 2.4,     // a falling star's landing: a soft glow that swells and fades over this long
    landGlowAlpha: 0.22       //   (instead of the sparkle burst)
  },

  // Friendly nudges for a player who seems stuck (src/nudges.js; the lines are nudge.* in data/lang/en.js).
  // Only active play in the sea counts (never menus, the guided dive, transitions or the tank screens).
  nudges: {
    enabled: true,            // the whole feature (HINTS off in the settings turns them off too)
    showSeconds: 5,           // how long one stays (it also goes when you do something else...)
    dismissGrace: 2.5,        // ...but not in its first seconds, so there's time to read it
    minGap: 90,               // at most one every this many seconds...
    maxPerWindow: 3,          // ...and at most this many...
    windowSeconds: 600,       // ...in this many seconds (10 minutes)
    afterCatch: 60,           // none this soon (seconds) after a catch
    spam: { swings: 12, seconds: 20, fastClicks: 4, fastSeconds: 3 },   // 12 swings in 20 s with no catch, or 4+ clicks a second for 3 s
    drought: { seconds: 240, newGameSeconds: 180, idleGrace: 20,      // no catch for 4 min of play (3 min in a new game); away from the keys
                                                                       // for more than idleGrace seconds doesn't count
      // the bigger your collection, the longer the wait (rarer creatures take longer): [species found, seconds]
      bySpecies: [[20, 300], [40, 360], [50, 420], [60, 480], [70, 600]],   // 20+: 5 min, 40+: 6, 50+: 7, 60+: 8, 70+: 10
      maxSpecies: null },     // no nudge from this many species on (null = no limit); never once you've caught them all
    mash: { presses: 6, seconds: 8 },   // the same key that does nothing here, 6 times in 8 seconds
    droughtRedoButton: true   // the "no catch for a while" nudge also shows a small REDO TUTORIAL button
  },

  // REDO TUTORIAL (src/redo.js): closer than this (px) to the Tide Pools' starting spot, the guided dive
  // just starts where you are; anywhere else, you go there first and come back after
  redo: { nearStart: 400 },

  // The collection-log button: the discovered counter in the HUD's top-right corner (src/logbutton.js)
  logButton: {
    pulseEvery: 6,            // until it has been clicked once: a gentle glow every this many seconds...
    pulseSeconds: 1.2,        // ...lasting this long
    touchPx: 44               // with touch, its hit area is at least this many screen pixels (a thumb)
  },

  // One-time tips (src/tips.js; the text is tip.* in data/lang/en.js). Never blocking: any key or click closes one.
  tips: {
    baseSeconds: 4,           // how long a tip stays at least...
    perChar: 0.045,           // ...plus this much per character of text...
    maxSeconds: 10,           // ...but never longer than this
    gapSeconds: 6,            // quiet time between two tips
    dismissGrace: 1.0,        // a tip ignores key presses for this long after it appears (so a key you're already pressing doesn't close it)
    maxWidth: 236             // px: the widest a tip box gets
  },

  // Falling stars + meteor showers (src/starfall.js). Each night (counted at dusk, saved) gets a plan
  // seeded from the world seed + night number, so reloading never re-rolls it. Stars only fall at night,
  // only in the sea, on spots reachable at upgrade level 0 (the message-bottle scan), never on you.
  // Night length: with the default clock (6-minute days) night lasts about 2.25 real minutes.
  starfall: {
    foundRadius: 70,          // get this close (px) to a landed star and it counts as found (for the station requests)
    starChance: 0.4,          // chance an ordinary night has a falling star
    guaranteeEvery: 3,        // ...but never more than this many nights in a row without one
    showerChance: 0.18,       // chance a night is a meteor shower (about one night in 5-6)
    showerStars: [2, 4],      // stars that land during a meteor shower (each at a different spot)
    rayChance: 0.35,          // during a shower, chance each landing also brings a Comet Ray
    fallWindow: [0.08, 0.7],  // when in the night stars fall (0 = nightfall, 1 = dawn)
    groundShare: 0.4,         // chance a star lands on the shore / sandy seabed (Aerolite Crab) instead of open water (minnows)
    minnows: [2, 4],          // Starfall Minnows in a water landing's group
    lingerMinutes: 3,         // real minutes the creatures wait at a landing before fading
    fadeSeconds: 20,          // ...the last this many seconds they slowly fade out (can't be netted once faint)
    maxFloorDepth: 180,       // px below the surface a star can still reach the sandy seabed (and never into caves)
    minPlayerDist: 90,        // px: never lands closer than this to you
    minApart: 260,            // px: landings on the same night stay this far apart
    fallSeconds: 1.4,         // how long the falling streak takes to come down
    showerSkyBoost: 7,        // during a shower, shooting-star scenery is this many times more frequent
    column: { height: 260, width: 9, color: '#d8e4ff', alpha: 0.2 },   // the soft light column over a landing
    chimeVolume: 0.8,         // the soft landing chime (sound effects volume)
    nearChime: 360            // px: closer than this the chime is full volume, further away it's quieter
  },

  // ---- photo mode on the tank screen (PHOTO button or the key below)
  photo: {
    key: 'KeyP',              // enter / leave photo mode
    scale: 3,                 // saved PNG is this many times the game's pixels (crisp, no blurring)
    defaultFrame: 2,          // 0 = no frame, 1 = pixel border, 2 = polaroid with a caption
    flashSeconds: 0.25,       // the white camera flash
    previewSeconds: 2.5       // how long the little "Saved!" preview stays
  },

  // ---- message bottles (one per species, holding its field notes; see src/bottles.js; the notes are lore.* in data/lang/en.js)
  bottles: {
    pickupRadius: 12,         // how close (px) you get to pick one up
    glintPerSecond: 1.2,      // how often a bottle sparkles while it's on screen
    glowRadius: 14,           // soft light around a bottle in dark places
    minSpacing: 60,           // bottles are kept at least this far apart (px)
    scanStep: 3,              // placement search step (px); smaller = more candidate spots
    airBand: 30,              // dry-land bottles only this close above the waterline (the shore), never the sky
    floatShare: 0.4           // share of bottles floating at the surface (the rest lie on the seabed / shore)
  },

  // ---- sound and music (all made in code; see src/audio.js, src/sfx.js, src/ambience.js, src/music.js)
  audio: {
    master: 0.8,              // overall loudness of everything (0..1)
    musicVolume: 0.6,         // default MUSIC slider for a new save (0..1; players change it in SOUND)
    sfxVolume: 0.8,           // default EFFECTS slider for a new save (0..1)
    ambienceLevel: 0.5,       // place sounds (waves, drips, wind...) relative to the effects slider
    maxVoices: 14,            // most effects allowed to ring at once (extra ones are skipped)
    underwaterCutoff: 900,    // how muffled effects + ambience are underwater (Hz; lower = more muffled)
    crossfadeSeconds: 3,      // how long ambience takes to blend into the next place (music: AQ.TUNING.ataraxia)
    // sounds from a spot in the world (AQ.Audio.playAt: hydrophone calls)
    spatial: { range: 300, panWidth: 200, panMax: 0.85, minVol: 0.15, nearCutoff: 8000, farCutoff: 450 },
    menuDuck: 0.5,            // music level while the log, map or pause menu is open
    creatureVoiceEvery: 9,    // average seconds between little creature sounds (higher = rarer)
    creatureVoiceRange: 120,  // only creatures this close (px) make sounds
    stepEvery: 20,            // px walked between footsteps (about two steps a second at walking speed)
    muteKey: 'KeyO',          // quick mute / unmute, anywhere
    // recordings in place of generated sounds (assets/audio/manifest.js, docs/ADDING_SOUNDS.md): each is
    // measured and matched to the loudness of the sound it replaces (unless the line sets `vol` by hand)
    recordings: {
      gainRange: [0.02, 4],   // the most a recording is turned down / up to match
      fallbackDb: -30,        // the level matched to if the generated sound can't be measured (dB)
      measureSeconds: 2.5     // how much of a generated sound is measured
    }
  },

  // ---- the music mixer and instruments (src/musicmix.js, src/instruments.js); see docs/MUSIC_PLAN.md
  music: {
    level: 0.75,              // everything musical, before the MUSIC slider (the limiter keeps it from clipping)
    maxVoices: 32,            // most music notes ringing at once (the quietest old one fades to make room)
    lowFxVoices: 18,          // ...with LOW EFFECTS on, or on a slow device (src/slowwatch.js); changes live
    scheduleAhead: 0.6,       // seconds of notes queued ahead on the audio clock (steady timing through slow frames)
    tickMs: 100,              // how often the scheduler also runs by itself (ms), besides every frame
    // the room: a generated reverb with a soft, warm tail
    reverb: { seconds: 5, lowFxSeconds: 2.5, predelay: 0.025, damping: 0.7, highCut: 6500, lowCut: 220, level: 0.7 },   // lowCut: no boom in the tail
    // a soft tape echo, bouncing left / right, each repeat darker
    echo: { seconds: 0.46, feedback: 0.3, tone: 2000, level: 0.35, wow: 0.0018, wowRate: 0.35, spread: 0.65 },
    warmth: 8500,             // gentle low-pass over all the music (Hz; lower = warmer, duller)
    lowShelf: { freq: 150, gain: -4 },   // a gentle cut of the deepest lows (dB), so the music never gets muddy
    glue: { threshold: -22, ratio: 2, attack: 0.03, release: 0.45 },   // a soft compressor holding the mix together
    limiter: { threshold: -4, ratio: 20, attack: 0.002, release: 0.2 },  // the last stage: music can never clip
    // each instrument: its level, how much reverb and echo it gets, and how far its slow pan drift reaches
    // (0 = centre; it wanders at its own slow speed)
    inst: {
      piano:   { level: 0.9,  verb: 0.45, echo: 0.25, pan: 0.25 },
      bell:    { level: 0.55, verb: 0.7,  echo: 0.45, pan: 0.6 },
      glass:   { level: 0.45, verb: 0.8,  echo: 0.4,  pan: 0.7 },
      harp:    { level: 0.75, verb: 0.5,  echo: 0.35, pan: 0.45 },
      marimba: { level: 0.7,  verb: 0.35, echo: 0.2,  pan: 0.35 },
      pad:     { level: 0.55, verb: 0.65, echo: 0.1,  pan: 0.15 },
      sub:     { level: 0.3,  verb: 0.05, echo: 0,    pan: 0 },
      bass:    { level: 0.4,  verb: 0.12, echo: 0.05, pan: 0.05 },
      file:    { level: 1,    verb: 0.06, echo: 0,    pan: 0 },   // a song from an audio file (assets/music): already mixed
      chip:    { level: 0.35, verb: 0.55, echo: 0.5,  pan: 0.5 },
      perc:    { level: 0.45, verb: 0.3,  echo: 0.1,  pan: 0.3 }
    },
    // small human touches on every note
    humanize: { timing: 0.012, velocity: 0.12, padDriftCents: 7, padDriftSeconds: 9 }
  },
  // ---- ATARAXIA: the calm music that is always there (src/ataraxia.js; each place: data/music.js)
  ataraxia: {
    level: 0.5,               // its loudness (Delta songs are louder; this stays talk-over quiet)
    crossfadeSeconds: 6,      // a place change: the pad glides to the new place over this long (no restart)
    chordSeconds: [16, 34],   // how long the pad stays on one chord before gliding to the next
    noteEvery: [7, 22],       // seconds between the single, occasional notes (bell, piano, pluck)
    noteSkip: 0.25,           // chance an occasional note is left out (more silence)
    night: { slower: 1.5, bright: 0.55, level: 0.9, chip: 0.3 },   // at night: chords and notes this much rarer, the pad
                              // this much darker, this much quieter, and this share of notes a soft chiptune sparkle
    depth: { dark: 0.7, quiet: 0.35, slower: 1.4 },   // at the very bottom of the sea: pad this much darker, this much
                              // quieter, notes this much rarer (in between: in proportion)
    showerShimmer: 0.25,      // a meteor-shower night: share of notes that are a high glass shimmer instead
    // the season (src/seasons.js) colours it: brightness, how much rarer chords and notes are, loudness
    seasons: {
      spring: { bright: 1.1, slow: 0.9, level: 1 },
      summer: { bright: 1.15, slow: 1, level: 1.04 },
      autumn: { bright: 0.88, slow: 1.1, level: 1 },
      winter: { bright: 0.82, slow: 1.2, level: 0.96, glass: 0.3 }   // winter: this share of notes a frosty glass
    },
    // the weather (src/weather.js) leans it: rain darker and softer, fog hazier, a storm lower and slower
    weather: {
      rainDark: 0.3, rainQuiet: 0.15,   // full rain: the pad this much darker, everything this much quieter
      fogDark: 0.15, fogSlower: 0.25, fogSoft: 0.25,   // full fog: a little darker, rarer notes, each softer and longer
      stormDark: 0.35, stormSlower: 0.6, stormLower: 12   // a storm: darker, much slower, and the notes an octave lower
    },
    padBright: [320, 4800]    // the pad's filter range (Hz) from darkest to brightest
  },
  // ---- DELTA: the composed songs (src/delta.js; the songs: data/songs.js)
  delta: {
    seasonFavour: 2,          // a song tagged with the current season (seasons: [...] in data/songs.js) is picked this many times as often
    level: 1,                 // the songs' loudness (Ataraxia is quieter)
    bedLevel: 0.3,            // while a song plays, Ataraxia dips to this share of its level (a thin bed underneath)
    dipSeconds: 4,            // ...taking this long to step back when a song begins...
    returnSeconds: 8,         // ...and this long to come back when it ends
    // how often songs come (SETTINGS > SOUND > DELTA): minutes between songs, randomized by `jitter`
    minutes: { rarely: 25, sometimes: 10, often: 4 },
    alwaysGapSeconds: 20,     // ALWAYS: songs one after another, with this breathing gap between
    jitter: 0.25,             // intervals vary this much either way (0.25 = 75% .. 125%)
    defaultFrequency: 'sometimes',
    recent: 4,                // songs heard among the last this many are picked less often (never the same twice in a row)
    lullabyDelay: 4,          // the nursery's lullaby begins this many seconds after you open the nursery (babies or eggs there)
    lullabyFade: 4,           // ...and fades over this many seconds when you leave
    titleDelay: 2.5,          // the title screen's DELTA begins this many seconds after the title appears
    offFade: 3,               // turning songs OFF fades a playing song out over this many seconds
    tailSeconds: 6,           // after a song's last note, this long for it to ring out before it counts as ended
    waitDiveSteps: 3,         // during the guided dive's first this many steps no song begins (it waits)
    fileLoudness: -24,        // a song from an audio file (assets/music) is turned up or down so its average level is
                              // about this (dB, before the music mixer), so it sits with the built-in songs
    fileGainRange: [0.15, 2.5],   // ...but never quieter or louder than this (times its own level)
    pauseFade: 0.25           // the jukebox's PAUSE / STOP fade (seconds)
  },

  save: { key: 'aquadise.save.v1', autosaveEvery: 10 },
  // the game as a Claude artifact (src/host.js; nothing changes anywhere else)
  host: { enabled: true,
    cloud: true,                           // keep a copy of the save in the viewer's Claude account
    pushEvery: 20,                         // the copy follows the browser's save at most this often (seconds), and when the page is hidden
    readTimeoutMs: 10000,                  // no answer from the account this soon: this visit uses the browser only
    sameWithinMs: 5000,                    // a copy this close to the browser's save counts as the same game (no question)
    maxChars: 240000,                      // a save bigger than this isn't copied (a real one is a few KB; one copy holds 256 KB)
    restoredKey: 'aquadise.cloudRestored' },   // (a note across the reload after a cleared browser took the copy)
  saveFile: { maxImportBytes: 5000000,    // RESTORE A BACKUP refuses files bigger than this (a normal save is a few KB)
    gestureWaitMs: 400,                    // a download / file picker waits this long for the click to finish (browsers need it)
    remindPlaySeconds: 3600,               // the backup reminder needs real progress: this much play...
    remindSpecies: 10,                     // ...or this many species
    remindDays: 7,                         // ...and no backup yet, or the last one older than this many days
    remindLaterDays: 7,                    // LATER: asks again after this many days
    tipAfterPlaySeconds: 3600,             // the one-time tip about backups, after this much play
    oneFileName: 'Aquadise-backup.aquadise' },   // BACK UP TO ONE FILE: the name suggested the first time (the player can change it)
};
