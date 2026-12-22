# The Brass Observatory

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/achields/escape-room-brass-observatory-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/achields/escape-room-brass-observatory-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A one-room escape game for the browser. The observatory door has slammed
and its keypad has armed itself; three locks stand between you and the
dawn — a padlocked drawer, an iron safe with a two-number dial, and the
door keypad itself. Everything you need is in the room, in plain sight:
a fern, a stopped clock, a star chart, a shuttered window and a winch
with no crank.

The clues chain. A hidden key opens the drawer; the keeper's log points
at the clock; the clock opens the safe; the safe holds the crank; the
crank opens the shutter; and the open sky, read against the keeper's
chart, gives the door its four digits. The final lock rewards counting
and understanding, not guessing.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open
the printed address). The game is static files with no network requests,
no build step and no external assets — all art is canvas-drawn and all
sound is synthesised with WebAudio.

- **Click** anything in the room to examine or use it.
- **Satchel** (bottom bar): click a found item to select it, then click
  the lock it belongs to. Click the log page any time to re-read it.
- **Arrow keys / Tab** move a focus ring between objects; **Enter** or
  **Space** activates the focused object.
- **Digits** type on the door keypad. On the safe dial, **arrow keys**
  and the **mouse wheel** turn it (hold Shift for tens), **Enter** tries
  the number.
- **H** asks for a hint (one also arrives on its own if the room stalls
  for 45 seconds), **I** cycles inventory selection, **M** mutes,
  **?** opens help, **Esc** steps back from any close-up.

## Layout

- `game/` — the playable game: `index.html` plus ES modules in `game/src/`,
  one clear job each (`config.js` facts, `state.js` state, `puzzles.js`
  the lock chain, `art-room.js` the room, `overlays.js` close-ups,
  `hud.js` satchel and tracker, `input.js` mouse/keyboard, `audio.js`
  synthesised sound, `main.js` boot and loop).
- `screenshots/` — four real renders of the game; the first is the cover.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` via
  `vendor/makefun-game.ts` (copied unchanged from the competition kit).
- `serve.ts` — a tiny local static server for play-testing.
- `shots.json` — the screenshot list and the state each one shows.

## Licence

MIT — see `LICENSE`.
