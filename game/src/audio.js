// audio.js — every sound is synthesised with WebAudio: brass clicks, dial
// ticks, keypad beeps, the shutter's rumble and the dawn chord. No files,
// no network. The context is created lazily on the first user gesture.

let ctx = null;
let master = null;
let muted = false;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startRoomTone();
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

// A barely-there night hum: two detuned sines through a slow swell, so the
// room feels inhabited without ever becoming music.
function startRoomTone() {
  const gain = ctx.createGain();
  gain.gain.value = 0.012;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.006;
  lfo.connect(lfoGain).connect(gain.gain);
  for (const freq of [98, 147.3]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.connect(gain);
    osc.start();
  }
  gain.connect(master);
  lfo.start();
}

function tone({ freq, end, type = 'sine', at = 0, dur = 0.18, gain = 0.2 }) {
  if (!ensureContext() || muted) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(end, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ at = 0, dur = 0.3, gain = 0.15, from = 400, to = 120 }) {
  if (!ensureContext() || muted) return;
  const t0 = ctx.currentTime + at;
  const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const env = ctx.createGain();
  env.gain.setValueAtTime(gain, t0);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  source.connect(filter).connect(env).connect(master);
  source.start(t0);
}

export const sfx = {
  hover() { tone({ freq: 1320, dur: 0.04, gain: 0.02 }); },
  click() { tone({ freq: 740, end: 520, type: 'triangle', dur: 0.07, gain: 0.12 }); },
  paper() { noise({ dur: 0.22, gain: 0.06, from: 2600, to: 900 }); },
  pickup() {
    tone({ freq: 880, dur: 0.12, gain: 0.14 });
    tone({ freq: 1318, at: 0.08, dur: 0.16, gain: 0.14 });
  },
  select() { tone({ freq: 1046, dur: 0.08, gain: 0.1 }); },
  denied() {
    tone({ freq: 196, type: 'square', dur: 0.16, gain: 0.07 });
    tone({ freq: 185, at: 0.14, type: 'square', dur: 0.2, gain: 0.07 });
  },
  padlock() {
    noise({ dur: 0.08, gain: 0.16, from: 3200, to: 800 });
    tone({ freq: 1568, at: 0.03, dur: 0.22, gain: 0.12 });
    tone({ freq: 2093, at: 0.1, dur: 0.3, gain: 0.1 });
  },
  drawer() { noise({ dur: 0.45, gain: 0.1, from: 700, to: 220 }); },
  dialTick() { tone({ freq: 2100, dur: 0.03, gain: 0.05 }); },
  dialClunk() {
    noise({ dur: 0.14, gain: 0.2, from: 900, to: 200 });
    tone({ freq: 392, dur: 0.24, gain: 0.14 });
  },
  safeOpen() {
    noise({ dur: 0.7, gain: 0.12, from: 500, to: 140 });
    tone({ freq: 523, at: 0.35, dur: 0.3, gain: 0.12 });
    tone({ freq: 784, at: 0.5, dur: 0.4, gain: 0.12 });
  },
  crankFit() {
    noise({ dur: 0.1, gain: 0.18, from: 1800, to: 500 });
    tone({ freq: 659, at: 0.05, dur: 0.18, gain: 0.12 });
  },
  shutter() {
    noise({ dur: 1.6, gain: 0.13, from: 600, to: 180 });
    for (let i = 0; i < 7; i++) {
      tone({ freq: 1180 + i * 90, at: 0.15 + i * 0.2, dur: 0.09, gain: 0.05 });
    }
  },
  keypadBeep(digit) {
    tone({ freq: 620 + Number(digit || 0) * 55, type: 'triangle', dur: 0.1, gain: 0.14 });
  },
  keypadClear() { tone({ freq: 440, end: 330, type: 'triangle', dur: 0.12, gain: 0.12 }); },
  doorUnlock() {
    noise({ dur: 0.16, gain: 0.2, from: 2400, to: 600 });
    tone({ freq: 1046, at: 0.08, dur: 0.3, gain: 0.14 });
    tone({ freq: 1568, at: 0.22, dur: 0.45, gain: 0.14 });
  },
  dawnChord() {
    for (const [i, freq] of [523.25, 659.25, 783.99, 1046.5].entries()) {
      tone({ freq, at: i * 0.16, dur: 1.6, gain: 0.13 });
    }
    noise({ at: 0.1, dur: 1.8, gain: 0.035, from: 3200, to: 5200 });
  },
};
