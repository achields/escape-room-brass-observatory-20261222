// config.js — every fixed fact about the room: layout, puzzle answers, the
// keeper's constellations and the words the game speaks. No behaviour lives
// here; puzzles.js reads these tables and art-room.js draws from them.

export const VIEW = { width: 1280, height: 720, roomBottom: 648 };

// The three locks, in the order the room teaches them.
export const LOCK_ORDER = ['padlock', 'safe', 'door'];
export const LOCK_NAMES = {
  padlock: 'Drawer padlock',
  safe: 'Safe dial',
  door: 'Door keypad',
};

// The wall clock stopped at 11:47 and never moved again. The keeper set the
// safe by that hour, then that minute — the clue hangs in plain sight.
export const CLOCK = { hour: 11, minute: 47 };
export const SAFE_COMBINATION = [11, 47];

// Four constellations the keeper invented. The chart on the wall shows each
// shape; the player counts its stars. When the shutter opens, the sky shows
// which of them are up tonight, west to east: Bell, Kite, Anchor, Fox.
// Counting 4 - 5 - 3 - 6 on the chart gives the door code. The code is
// derived here from the star lists so art and answer can never drift apart.
export const CONSTELLATIONS = [
  {
    id: 'bell', name: 'The Bell', skyX: 0.16,
    stars: [[0.50, 0.08], [0.30, 0.38], [0.70, 0.38], [0.50, 0.72]],
    lines: [[0, 1], [0, 2], [1, 3], [2, 3]],
  },
  {
    id: 'kite', name: 'The Kite', skyX: 0.40,
    stars: [[0.50, 0.05], [0.18, 0.42], [0.82, 0.42], [0.50, 0.62], [0.50, 0.95]],
    lines: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]],
  },
  {
    id: 'anchor', name: 'The Anchor', skyX: 0.63,
    stars: [[0.50, 0.06], [0.16, 0.78], [0.84, 0.78]],
    lines: [[0, 1], [0, 2], [1, 2]],
  },
  {
    id: 'fox', name: 'The Fox', skyX: 0.86,
    stars: [[0.14, 0.30], [0.38, 0.10], [0.62, 0.34], [0.86, 0.16], [0.55, 0.66], [0.24, 0.88]],
    lines: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5]],
  },
];

export const DOOR_CODE = CONSTELLATIONS.map((c) => String(c.stars.length)).join('');

// Where things stand in the single frame. Rects double as click hotspots.
export const PLACES = {
  clock:   { x: 196, y: 84,  w: 118, h: 118, label: 'Stopped clock' },
  chart:   { x: 848, y: 96,  w: 172, h: 212, label: "Keeper's star chart" },
  window:  { x: 452, y: 78,  w: 356, h: 362, label: 'Shuttered window' },
  winch:   { x: 792, y: 300, w: 56,  h: 96,  label: 'Shutter winch' },
  plant:   { x: 44,  y: 452, w: 104, h: 168, label: 'Fern in a brass pot' },
  desk:    { x: 128, y: 392, w: 252, h: 196, label: 'Writing desk' },
  drawer:  { x: 150, y: 448, w: 208, h: 74,  label: 'Padlocked drawer' },
  telescope: { x: 520, y: 368, w: 280, h: 252, label: 'Brass telescope' },
  safe:    { x: 856, y: 386, w: 164, h: 168, label: 'Iron safe' },
  door:    { x: 1052, y: 96, w: 188, h: 520, label: 'Observatory door' },
  keypad:  { x: 1108, y: 300, w: 76,  h: 108, label: 'Door keypad' },
  rug:     { x: 420, y: 566, w: 400, h: 66,  label: 'Worn rug' },
};

// Inventory item catalogue. Icons are drawn by hud.js from the id.
export const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Small, warm from the fern pot. It fits a padlock.' },
  logPage:  { name: "Keeper's log page", blurb: 'Read it again any time — click it in your satchel.' },
  crank:    { name: 'Crank handle', blurb: 'Heavy iron. Something in this room wants turning.' },
};

// One objective line per stage of the chain, shown under the title so the
// player always knows what the room is asking for next.
export const OBJECTIVES = [
  'Find a way into the padlocked drawer.',
  'The log knows the safe. The clock remembers.',
  'Fit the crank and open the shutter.',
  'Count the sky, west to east. Then face the door.',
  'Out. Before the dawn bell.',
];

// Hints escalate only when the room has stalled (or H is pressed).
export const HINTS = [
  [
    'The keeper hid small things in green places.',
    'Look inside the fern pot, left of the desk.',
    'Take the brass key from the fern, select it, then click the drawer padlock.',
  ],
  [
    'The log page mentions an hour and a minute.',
    'The wall clock stopped at 11:47. It is still telling the truth.',
    'Safe dial: turn to 11, press TRY, then turn to 47 and press TRY again.',
  ],
  [
    'The crank fits the winch beside the window.',
    'Select the crank handle, then click the shutter winch.',
    'With the crank fitted, click the winch again to haul the shutter open.',
  ],
  [
    'Four shapes are up tonight. The chart knows their stars.',
    'Click the star chart and count each constellation, in sky order.',
    'West to east the sky shows Bell, Kite, Anchor, Fox. Count their stars on the chart.',
  ],
  ['You are already out.'],
];

export const INTRO =
  'The door slammed and the keypad armed itself. ' +
  'Three locks stand between you and the dawn: a padlock, a safe dial, and the door itself.';
