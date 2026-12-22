// puzzles.js — the chain itself. Each hotspot interaction is one small
// function; together they enforce the order the room teaches:
//   fern pot → brass key → padlocked drawer → keeper's log
//   → stopped clock → safe dial → crank handle
//   → shutter winch → open sky → star chart counts → door keypad.
// Nothing here draws; it mutates state, plays sounds and speaks.

import { DOOR_CODE, SAFE_COMBINATION } from './config.js';
import { sfx } from './audio.js';
import {
  advanceStage, burst, giveItem, hasItem, locksOpen, markProgress,
  resetHintDepth, say, toast,
} from './state.js';

function lockOpened(g, which, x, y, words) {
  g.locks[which] = true;
  resetHintDepth(g);
  burst(g, x, y);
  toast(g, `Lock ${locksOpen(g)} of 3 open`);
  say(g, words);
  markProgress(g);
}

export function examineClock(g) {
  sfx.click();
  say(g, g.found.log
    ? 'The clock stopped at 11:47. Hour, then minute — exactly what the log promised.'
    : 'A handsome clock, stopped at 11:47. The second hand trembles but never falls.');
}

export function examineChart(g) {
  sfx.paper();
  g.overlay = 'chart';
  say(g, "The keeper's own constellations, drawn in silver ink. Count the stars in each.");
}

export function examinePlant(g) {
  if (!g.found.key) {
    g.found.key = true;
    giveItem(g, 'brassKey');
    sfx.pickup();
    burst(g, 96, 500, '#b7e4a8', 16);
    say(g, 'Buried in the fern soil: a small brass key, still warm. It is selected in your satchel — now find its padlock.');
    return;
  }
  sfx.click();
  say(g, 'Only soil and roots now. The fern keeps no second secret.');
}

export function examineDesk(g) {
  sfx.click();
  say(g, g.drawerOpen
    ? 'Ink, star tables, a cold cup of tea. The drawer hangs open, emptied of its one page.'
    : 'Star tables and a cold cup of tea. One drawer, padlocked, and the lock is new.');
}

export function useDrawer(g) {
  if (g.drawerOpen) {
    sfx.paper();
    g.overlay = 'log';
    say(g, 'The log page again. The keeper wrote like the room was listening.');
    return;
  }
  if (g.selected === 'brassKey' && hasItem(g, 'brassKey')) {
    g.drawerOpen = true;
    g.found.log = true;
    giveItem(g, 'logPage');
    sfx.padlock();
    setTimeout(() => sfx.drawer(), 180);
    lockOpened(g, 'padlock', 254, 486,
      'The padlock springs. Inside the drawer: one page of the keeper\u2019s log, and it is already selected — click it in your satchel to read.');
    advanceStage(g, 1);
    return;
  }
  sfx.denied();
  say(g, hasItem(g, 'brassKey')
    ? 'The padlock wants the brass key. Select it in your satchel first, then click the drawer.'
    : 'Padlocked. The keyhole is small and brass-coloured. The key must be hidden somewhere green and quiet.');
}

export function examineTelescope(g) {
  sfx.click();
  say(g, g.shutter > 0.9
    ? 'Through the eyepiece the four constellations burn like pinned fireflies: Bell, Kite, Anchor, Fox, west to east.'
    : 'A beautiful brass telescope, aimed at a shuttered window. It sees nothing but slats.');
}

export function examineWindow(g) {
  sfx.click();
  say(g, g.shutter > 0.9
    ? 'The sky is open. Four of the keeper\u2019s constellations are up tonight, west to east. The chart can count them.'
    : 'Iron shutter slats, hauled by a winch. The winch socket is empty — it wants a crank handle.');
}

export function useWinch(g) {
  if (g.shutterTarget === 1) {
    sfx.click();
    say(g, 'The shutter is fully open. The whole sky is doing its slow arithmetic overhead.');
    return;
  }
  if (!g.crankFitted) {
    if (g.selected === 'crank' && hasItem(g, 'crank')) {
      g.crankFitted = true;
      g.inventory = g.inventory.filter((id) => id !== 'crank');
      g.selected = null;
      sfx.crankFit();
      markProgress(g);
      say(g, 'The crank handle seats into the winch with a satisfying clunk. Click the winch again and haul.');
      return;
    }
    sfx.denied();
    say(g, hasItem(g, 'crank')
      ? 'Select the crank handle in your satchel, then click the winch to fit it.'
      : 'A bare winch socket. Whatever turns this shutter is locked away somewhere heavy.');
    return;
  }
  g.shutterTarget = 1;
  sfx.shutter();
  advanceStage(g, 3);
  resetHintDepth(g);
  burst(g, 630, 240, '#cfe6ff', 34);
  say(g, 'Slat by slat the shutter climbs. Cold air, then stars: four constellations the keeper drew, burning west to east.');
}

export function examineRug(g) {
  sfx.click();
  say(g, 'A rug worn thin by pacing. Under it: floorboards, dust, and no trapdoor. The keeper was honest about floors.');
}

export function openSafeDial(g) {
  if (g.safeOpen) {
    sfx.click();
    say(g, 'The safe stands open and empty. The crank was its whole treasure.');
    return;
  }
  sfx.click();
  g.overlay = 'dial';
  g.dialStep = 0;
  say(g, g.found.log
    ? 'A two-number dial. The log said: the hour, then the minute. The clock on the wall remembers both.'
    : 'A two-number dial, smooth and smug. Somewhere in this room the combination is written down.');
}

export function turnDial(g, delta) {
  g.dialValue = ((g.dialValue + delta) % 100 + 100) % 100;
  sfx.dialTick();
}

export function tryDial(g) {
  const wanted = SAFE_COMBINATION[g.dialStep];
  if (g.dialValue !== wanted) {
    sfx.denied();
    g.dialStep = 0;
    say(g, 'The dial spins free and resets. Wrong — the safe forgets the whole attempt. Hour first, then minute.');
    return;
  }
  sfx.dialClunk();
  if (g.dialStep === 0) {
    g.dialStep = 1;
    say(g, 'A deep clunk inside the door. First number accepted. Now the minute.');
    return;
  }
  g.safeOpen = true;
  g.found.crank = true;
  g.overlay = null;
  giveItem(g, 'crank');
  sfx.safeOpen();
  lockOpened(g, 'safe', 938, 470,
    'The safe sighs open. Inside, on green felt: a heavy crank handle. It is selected — the shutter winch is waiting.');
  advanceStage(g, 2);
}

export function openKeypad(g) {
  if (g.locks.door) {
    sfx.click();
    say(g, 'The keypad glows green. The door is yours.');
    return;
  }
  sfx.click();
  g.overlay = 'keypad';
  g.keypadEntry = '';
  say(g, g.shutter > 0.9
    ? 'Four digits. The sky showed the order; the chart holds the counts.'
    : 'Four digits, and no hint carved anywhere. The answer is not in this room yet — it is above it.');
}

export function pressKeypad(g, key) {
  if (key === 'CLR') {
    g.keypadEntry = '';
    sfx.keypadClear();
    return;
  }
  if (key === 'ENT') {
    submitKeypad(g);
    return;
  }
  if (g.keypadEntry.length >= 4) return;
  g.keypadEntry += key;
  sfx.keypadBeep(key);
  if (g.keypadEntry.length === 4) submitKeypad(g);
}

function submitKeypad(g) {
  if (g.keypadEntry === DOOR_CODE) {
    g.overlay = null;
    sfx.doorUnlock();
    setTimeout(() => sfx.dawnChord(), 350);
    lockOpened(g, 'door', 1146, 380,
      'Four soft beeps, then daylight. The door swings wide on a rose-gold dawn. You counted the sky correctly.');
    advanceStage(g, 4);
    g.escaped = true;
    g.finishedAt = performance.now();
    burst(g, 1146, 330, '#ffd98a', 60);
    setTimeout(() => { if (g.escaped) g.overlay = 'win'; }, 1400);
    return;
  }
  sfx.denied();
  g.keypadShake = performance.now();
  g.keypadEntry = '';
  say(g, g.shutter > 0.9
    ? 'Rejected. Count again: each constellation on the chart, in the order the sky showed them, west to east.'
    : 'Rejected, and the keypad sulks. Guessing four digits is a long night — find what the room is hiding first.');
}

export function examineDoor(g) {
  if (g.locks.door) {
    sfx.click();
    say(g, 'Open. Dawn, wet grass, and the whole sky letting go of its secrets.');
    return;
  }
  openKeypad(g);
}

// Single dispatch used by mouse, keyboard focus and the test hook alike, so
// every input path plays exactly the same game.
export function interact(g, hotspotId) {
  if (g.overlay && g.overlay !== 'win') return;
  g.moves += 1;
  switch (hotspotId) {
    case 'clock': examineClock(g); break;
    case 'chart': examineChart(g); break;
    case 'plant': examinePlant(g); break;
    case 'desk': examineDesk(g); break;
    case 'drawer': useDrawer(g); break;
    case 'telescope': examineTelescope(g); break;
    case 'window': examineWindow(g); break;
    case 'winch': useWinch(g); break;
    case 'safe': openSafeDial(g); break;
    case 'keypad': openKeypad(g); break;
    case 'door': examineDoor(g); break;
    case 'rug': examineRug(g); break;
    default: break;
  }
}

export function useInventoryItem(g, id) {
  g.moves += 1;
  if (id === 'logPage') {
    sfx.paper();
    g.overlay = 'log';
    g.selected = id;
    return;
  }
  g.selected = g.selected === id ? null : id;
  sfx.select();
  if (g.selected === 'brassKey') say(g, 'Brass key selected. Now click the padlocked drawer.');
  if (g.selected === 'crank') say(g, 'Crank handle selected. Now click the shutter winch beside the window.');
}
