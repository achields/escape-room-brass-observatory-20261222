// state.js — the one mutable game state and the small verbs that change it:
// taking items, opening locks, advancing the objective, asking for a hint.
// puzzles.js decides *whether* something happens; this file records it.

import { HINTS, INTRO, ITEMS, OBJECTIVES } from './config.js';

export function createState(now = performance.now()) {
  return {
    startedAt: now,
    finishedAt: 0,
    moves: 0,
    hintsUsed: 0,
    muted: false,
    stage: 0,               // index into OBJECTIVES / HINTS
    inventory: [],          // item ids, in the order found
    selected: null,         // item id armed for use, or null
    locks: { padlock: false, safe: false, door: false },
    found: { key: false, log: false, crank: false },
    drawerOpen: false,
    safeOpen: false,
    crankFitted: false,
    shutter: 0,             // 0 shut … 1 fully open (animated)
    shutterTarget: 0,
    doorSwing: 0,           // 0 shut … 1 open (animated)
    overlay: null,          // 'chart' | 'log' | 'dial' | 'keypad' | 'win' | 'help'
    dialValue: 0,
    dialStep: 0,            // which half of the combination is being entered
    keypadEntry: '',
    keypadShake: 0,
    message: INTRO,
    messageAt: now,
    toast: '',              // short-lived banner, e.g. "Lock 1 of 3 open"
    toastAt: 0,
    lastProgressAt: now,
    stallHintShown: false,
    hover: null,            // hotspot id under the pointer
    focus: null,            // hotspot id chosen with the keyboard
    pointer: { x: -99, y: -99 },
    sparkles: [],           // transient celebration particles
    escaped: false,
  };
}

export function say(g, text) {
  g.message = text;
  g.messageAt = performance.now();
  const status = document.getElementById('status');
  if (status) status.textContent = text;
}

export function toast(g, text) {
  g.toast = text;
  g.toastAt = performance.now();
}

export function giveItem(g, id) {
  if (!g.inventory.includes(id)) g.inventory.push(id);
  g.selected = id;
  markProgress(g);
}

export function hasItem(g, id) {
  return g.inventory.includes(id);
}

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}

// Real progress resets the stall timer, so the hint only ever appears once
// the room has genuinely gone quiet.
export function markProgress(g) {
  g.lastProgressAt = performance.now();
  g.stallHintShown = false;
}

export function advanceStage(g, stage) {
  if (stage > g.stage) {
    g.stage = stage;
    markProgress(g);
  }
}

export function objective(g) {
  return OBJECTIVES[Math.min(g.stage, OBJECTIVES.length - 1)];
}

export function locksOpen(g) {
  return Object.values(g.locks).filter(Boolean).length;
}

// Hints deepen with each ask at the same stage; solving a lock resets depth
// implicitly because the stage moves on.
export function nextHint(g) {
  const ladder = HINTS[Math.min(g.stage, HINTS.length - 1)];
  const depth = Math.min(g.hintDepth || 0, ladder.length - 1);
  g.hintDepth = depth + 1;
  g.hintsUsed += 1;
  return ladder[depth];
}

export function resetHintDepth(g) {
  g.hintDepth = 0;
}

export function burst(g, x, y, colour = '#ffd98a', count = 26) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 150;
    g.sparkles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.9 + Math.random() * 0.7, age: 0, colour,
      size: 2 + Math.random() * 3,
    });
  }
}

export function stepParticles(g, dt) {
  for (const p of g.sparkles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
  }
  g.sparkles = g.sparkles.filter((p) => p.age < p.life);
}

export function elapsedSeconds(g) {
  const end = g.finishedAt || performance.now();
  return Math.max(0, Math.floor((end - g.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
