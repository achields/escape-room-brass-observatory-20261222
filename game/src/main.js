// main.js — boot, the frame loop and the wiring between input, puzzles,
// art and sound. The room animates continuously (twinkling stars, lamp
// flicker, the shutter hauling open, the door swinging into dawn), a hint
// arrives only after the room has stalled, and a small debug hook lets
// automated play-tests drive the exact same verbs a player uses.

import { VIEW } from './config.js';
import { createState, nextHint, say, stepParticles, toast } from './state.js';
import {
  interact, pressKeypad, tryDial, turnDial, useInventoryItem,
} from './puzzles.js';
import { drawRoom } from './art-room.js';
import { drawHud } from './hud.js';
import { drawOverlay } from './overlays.js';
import { HOTSPOT_ORDER, attachInput } from './input.js';
import { setMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const g = createState();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  const cssW = Math.floor(VIEW.width * scale);
  const cssH = Math.floor(VIEW.height * scale);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function restart() {
  const muted = g.muted;
  Object.assign(g, createState());
  g.muted = muted;
  sfx.click();
  say(g, 'The door slams again. Three locks, one room, and the fern already knows something.');
}

function askHint() {
  if (g.escaped) return;
  const hint = nextHint(g);
  toast(g, 'A hint, since the room went quiet');
  say(g, `Hint: ${hint}`);
  sfx.paper();
}

const handlers = {
  pointerDown(x, y, target) {
    if (!target) {
      if (g.overlay && g.overlay !== 'win') {
        // Clicking the dimmed room steps back from a close-up.
        g.overlay = null;
        sfx.click();
      }
      return;
    }
    if (target.startsWith('overlay:')) {
      const id = target.slice('overlay:'.length);
      if (id === 'close') { g.overlay = null; sfx.click(); }
      else if (id === 'again') restart();
      else if (id === 'dial:try') tryDial(g);
      else if (id.startsWith('dial:')) turnDial(g, Number(id.slice(5)));
      else if (id.startsWith('key:')) pressKeypad(g, id.slice(4));
      return;
    }
    if (target.startsWith('hud:')) {
      const id = target.slice(4);
      if (id === 'hint') askHint();
      else if (id === 'sound') handlers.toggleMute();
      else if (id === 'help') handlers.help();
      return;
    }
    if (target.startsWith('item:')) {
      useInventoryItem(g, target.slice(5));
      return;
    }
    g.focus = target;
    interact(g, target);
  },
  activate(id) {
    interact(g, id);
  },
  cycleFocus(direction) {
    if (g.overlay) return;
    const index = HOTSPOT_ORDER.indexOf(g.focus);
    const next = (index + direction + HOTSPOT_ORDER.length) % HOTSPOT_ORDER.length;
    g.focus = HOTSPOT_ORDER[next];
    sfx.hover();
  },
  cycleInventory() {
    if (!g.inventory.length) return;
    const index = g.inventory.indexOf(g.selected);
    const next = g.inventory[(index + 1) % g.inventory.length];
    useInventoryItem(g, next);
  },
  closeOverlay() {
    if (g.overlay && g.overlay !== 'win') {
      g.overlay = null;
      sfx.click();
    }
  },
  dialTurn(delta) { turnDial(g, delta); },
  dialTry() { tryDial(g); },
  keypadPress(key) { pressKeypad(g, key); },
  hint() { askHint(); },
  help() {
    if (!g.overlay) {
      g.overlay = 'help';
      sfx.paper();
    }
  },
  toggleMute() {
    g.muted = !g.muted;
    setMuted(g.muted);
    say(g, g.muted ? 'Silence, except for the stars.' : 'The room hums again: brass, wood and night air.');
    if (!g.muted) sfx.click();
  },
  restart,
};

attachInput(canvas, g, handlers);

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;

  // Eased mechanisms: shutter hauls, door swings.
  g.shutter += (g.shutterTarget - g.shutter) * Math.min(1, dt * 1.5);
  if (Math.abs(g.shutterTarget - g.shutter) < 0.002) g.shutter = g.shutterTarget;
  const doorTarget = g.locks.door ? 1 : 0;
  g.doorSwing += (doorTarget - g.doorSwing) * Math.min(1, dt * 1.7);
  if (Math.abs(doorTarget - g.doorSwing) < 0.002) g.doorSwing = doorTarget;

  stepParticles(g, dt);

  // The hint only once the room has stalled: 45 quiet seconds.
  if (!g.escaped && !g.overlay && !g.stallHintShown && now - g.lastProgressAt > 45000) {
    g.stallHintShown = true;
    askHint();
  }

  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
  drawRoom(ctx, g, t);
  drawHud(ctx, g, t);
  drawOverlay(ctx, g, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: the same verbs the pointer and keyboard call, nothing extra.
window.__brassObservatory = {
  state: g,
  interact: (id) => interact(g, id),
  useItem: (id) => useInventoryItem(g, id),
  turnDial: (delta) => turnDial(g, delta),
  tryDial: () => tryDial(g),
  pressKeypad: (key) => pressKeypad(g, key),
  restart,
};
