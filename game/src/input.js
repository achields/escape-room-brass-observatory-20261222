// input.js — mouse and keyboard, translated into game verbs. Hit-testing
// follows the drawing order (small, specific things first: keypad before
// door, drawer before desk), the keyboard focus ring walks the same list,
// and every path ends in the handlers main.js supplies.

import { PLACES, VIEW } from './config.js';
import { hudButtons, inventorySlotRect } from './hud.js';
import { overlayButtons } from './overlays.js';
import { sfx } from './audio.js';

// Most specific first, so overlapping rects resolve the way the art suggests.
export const HOTSPOT_ORDER = [
  'keypad', 'drawer', 'safe', 'winch', 'chart', 'clock',
  'plant', 'telescope', 'window', 'door', 'desk', 'rug',
];

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function hotspotAt(g, x, y) {
  for (const id of HOTSPOT_ORDER) {
    if (inside(x, y, PLACES[id])) return id;
  }
  return null;
}

export function hoverTargetAt(g, x, y) {
  if (g.overlay) {
    for (const button of overlayButtons(g)) {
      if (inside(x, y, button)) return `overlay:${button.id}`;
    }
    return null;
  }
  for (const button of hudButtons()) {
    if (inside(x, y, button)) return `hud:${button.id}`;
  }
  for (let i = 0; i < g.inventory.length; i++) {
    if (inside(x, y, inventorySlotRect(i))) return `item:${g.inventory[i]}`;
  }
  return hotspotAt(g, x, y);
}

function toGameCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * VIEW.width,
    y: (event.clientY - rect.top) / rect.height * VIEW.height,
  };
}

export function attachInput(canvas, g, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toGameCoords(canvas, event);
    g.pointer = { x, y };
    g.focus = null; // the mouse has taken over from the keyboard ring
    const next = hoverTargetAt(g, x, y);
    if (next !== g.hover) {
      g.hover = next;
      if (next && !next.includes(':')) sfx.hover();
    }
    canvas.style.cursor = next ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toGameCoords(canvas, event);
    g.pointer = { x, y };
    handlers.pointerDown(x, y, hoverTargetAt(g, x, y));
  });

  canvas.addEventListener('wheel', (event) => {
    if (g.overlay === 'dial') {
      event.preventDefault();
      handlers.dialTurn(event.deltaY > 0 ? 1 : -1);
    }
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'Tab') {
      event.preventDefault();
      handlers.cycleFocus(event.shiftKey ? -1 : 1);
      return;
    }
    if (g.overlay === 'keypad' && /^[0-9]$/.test(key)) {
      handlers.keypadPress(key);
      return;
    }
    if (g.overlay === 'dial') {
      if (key === 'ArrowLeft' || key === 'ArrowDown') { event.preventDefault(); handlers.dialTurn(event.shiftKey ? -10 : -1); return; }
      if (key === 'ArrowRight' || key === 'ArrowUp') { event.preventDefault(); handlers.dialTurn(event.shiftKey ? 10 : 1); return; }
      if (key === 'Enter') { handlers.dialTry(); return; }
    }
    switch (key) {
      case 'Escape': handlers.closeOverlay(); break;
      case 'Enter':
      case ' ':
        if (!g.overlay && g.focus) { event.preventDefault(); handlers.activate(g.focus); }
        break;
      case 'ArrowRight':
      case 'ArrowDown':
        if (!g.overlay) { event.preventDefault(); handlers.cycleFocus(1); }
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        if (!g.overlay) { event.preventDefault(); handlers.cycleFocus(-1); }
        break;
      case 'h': case 'H': handlers.hint(); break;
      case 'm': case 'M': handlers.toggleMute(); break;
      case 'i': case 'I': handlers.cycleInventory(); break;
      case '?': handlers.help(); break;
      case 'r': case 'R': if (g.overlay === 'win') handlers.restart(); break;
      default: break;
    }
  });
}
