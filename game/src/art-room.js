// art-room.js — the whole room in one frame, drawn fresh every frame on
// canvas: indigo walls, the arched shuttered window, telescope, desk with
// its padlocked drawer, fern, stopped clock, star chart, iron safe, winch
// and the keypad door. No images anywhere; every object is paths and
// gradients, and every puzzle object answers visually when its state flips.

import { CLOCK, CONSTELLATIONS, PLACES, VIEW } from './config.js';

export function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRounded(ctx, x, y, w, h, r, colour) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = colour;
  ctx.fill();
}

export function strokeRounded(ctx, x, y, w, h, r, colour, width = 2) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

function linear(ctx, x0, y0, x1, y1, stops) {
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) grad.addColorStop(at, colour);
  return grad;
}

function circle(ctx, x, y, r, colour) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
}

function line(ctx, x0, y0, x1, y1, colour, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function brassPlaque(ctx, x, y, text, align = 'center') {
  ctx.save();
  ctx.font = '700 13px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  const left = align === 'center' ? x - w / 2 : x;
  fillRounded(ctx, left, y, w, 24, 5, linear(ctx, left, y, left, y + 24,
    [[0, '#e8c96a'], [0.5, '#b98f2e'], [1, '#8a651f']]));
  strokeRounded(ctx, left, y, w, 24, 5, '#5e430f', 1.5);
  ctx.fillStyle = '#2c1e05';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + w / 2, y + 13);
  ctx.restore();
}

// Deterministic starfield so the sky is identical every frame and in every
// screenshot; only the twinkle phase moves.
const FIELD_STARS = Array.from({ length: 150 }, (_, i) => {
  const seed = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  const seed2 = Math.sin(i * 269.5 + 183.3) * 28001.8384;
  return {
    x: seed - Math.floor(seed),
    y: seed2 - Math.floor(seed2),
    r: 0.7 + ((i * 37) % 10) / 7,
    phase: i * 0.83,
  };
});

export function drawConstellation(ctx, shape, x, y, w, h, options = {}) {
  const { colour = '#ffe9b0', lineColour = 'rgba(255,233,176,0.55)', starR = 4, label = true, labelText = null, t = 0 } = options;
  ctx.save();
  ctx.strokeStyle = lineColour;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 4]);
  for (const [a, b] of shape.lines) {
    ctx.beginPath();
    ctx.moveTo(x + shape.stars[a][0] * w, y + shape.stars[a][1] * h);
    ctx.lineTo(x + shape.stars[b][0] * w, y + shape.stars[b][1] * h);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  shape.stars.forEach(([sx, sy], i) => {
    const px = x + sx * w;
    const py = y + sy * h;
    const pulse = 1 + 0.22 * Math.sin(t * 2.4 + i * 1.7 + x);
    const glow = ctx.createRadialGradient(px, py, 0, px, py, starR * 4 * pulse);
    glow.addColorStop(0, 'rgba(255,240,190,0.85)');
    glow.addColorStop(1, 'rgba(255,240,190,0)');
    circle(ctx, px, py, starR * 4 * pulse, glow);
    circle(ctx, px, py, starR * pulse, colour);
    line(ctx, px - starR * 2.1, py, px + starR * 2.1, py, 'rgba(255,240,190,0.7)', 1.2);
    line(ctx, px, py - starR * 2.1, px, py + starR * 2.1, 'rgba(255,240,190,0.7)', 1.2);
  });
  if (label) {
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(6,10,24,0.55)';
    const text = (labelText || shape.name).toUpperCase();
    const labelW = ctx.measureText(text).width + 16;
    fillRounded(ctx, x + w / 2 - labelW / 2, y + h + 4, labelW, 21, 10, 'rgba(6,10,24,0.55)');
    ctx.fillStyle = '#ffe9b0';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h + 15);
  }
  ctx.restore();
}

function drawWallsAndFloor(ctx, t) {
  // Back wall with a slow breathing of lamplight.
  ctx.fillStyle = linear(ctx, 0, 0, 0, VIEW.roomBottom,
    [[0, '#232f52'], [0.55, '#1c2745'], [1, '#141d36']]);
  ctx.fillRect(0, 0, VIEW.width, VIEW.roomBottom);
  // Wallpaper diamonds, faint enough to read as texture at thumbnail size.
  ctx.save();
  ctx.strokeStyle = 'rgba(201,162,39,0.07)';
  ctx.lineWidth = 1;
  for (let x = -80; x < VIEW.width + 80; x += 56) {
    line(ctx, x, 0, x + 240, 520, 'rgba(201,162,39,0.05)', 1);
    line(ctx, x + 240, 0, x, 520, 'rgba(201,162,39,0.05)', 1);
  }
  ctx.restore();
  // Side walls in perspective.
  ctx.fillStyle = '#18223e';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(120, 70); ctx.lineTo(120, 520); ctx.lineTo(0, 648); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 0); ctx.lineTo(1160, 70); ctx.lineTo(1160, 520); ctx.lineTo(1280, 648); ctx.closePath(); ctx.fill();
  // Ceiling beams.
  for (const x of [210, 470, 730, 990]) {
    ctx.fillStyle = '#2c1e12';
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + 34, 0); ctx.lineTo(x + 22, 66); ctx.lineTo(x + 8, 66);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#241809';
  ctx.fillRect(110, 58, 1060, 14);
  // Wainscot rail.
  ctx.fillStyle = '#173a3a';
  ctx.fillRect(118, 486, 1044, 40);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(118, 486, 1044, 3);
  for (let x = 150; x < 1140; x += 92) strokeRounded(ctx, x, 494, 66, 24, 3, 'rgba(255,255,255,0.08)', 1.5);
  // Floorboards converging to the back wall.
  ctx.fillStyle = linear(ctx, 0, 520, 0, 648, [[0, '#54381f'], [1, '#33200f']]);
  ctx.beginPath(); ctx.moveTo(0, 648); ctx.lineTo(120, 520); ctx.lineTo(1160, 520); ctx.lineTo(1280, 648); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let i = 0; i <= 12; i++) {
    const bx = 120 + i * (1040 / 12);
    const fx = -60 + i * (1400 / 12);
    line(ctx, bx, 522, fx, 648, 'rgba(0,0,0,0.32)', 2);
  }
  for (const y of [548, 580, 616]) line(ctx, 60, y, 1220, y, 'rgba(0,0,0,0.22)', 2);
  // Dust motes drifting in the lamplight.
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 + t * 9) % 1240) + 20;
    const y = 110 + ((i * 97 + Math.sin(t * 0.4 + i) * 16) % 420);
    circle(ctx, x, y, 1.4, 'rgba(255,225,160,0.28)');
  }
}

function drawRug(ctx) {
  const { x, y, w, h } = PLACES.rug;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 30, y); ctx.lineTo(x + w - 30, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = '#5e2233';
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 26, y + 8, w - 52, h - 14);
  ctx.strokeStyle = 'rgba(232,201,106,0.5)';
  for (let i = 0; i < 7; i++) {
    const cx = x + 60 + i * 48;
    ctx.beginPath();
    ctx.moveTo(cx, y + 16); ctx.lineTo(cx + 16, y + 34); ctx.lineTo(cx, y + 52); ctx.lineTo(cx - 16, y + 34);
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}

function windowPath(ctx) {
  const { x, y, w, h } = PLACES.window;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 120);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 120);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function drawWindowAndSky(ctx, g, t) {
  const { x, y, w, h } = PLACES.window;
  // Stone surround.
  ctx.save();
  ctx.translate(0, 0);
  windowPath(ctx);
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#3a3350';
  ctx.stroke();
  windowPath(ctx);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#c9a227';
  ctx.stroke();
  ctx.restore();

  ctx.save();
  windowPath(ctx);
  ctx.clip();
  // Night sky, warming a touch once the door opens.
  const dawn = g.doorSwing;
  ctx.fillStyle = linear(ctx, x, y, x, y + h, dawn > 0.4
    ? [[0, '#2b3a6e'], [0.6, '#5b4a7a'], [1, '#c97b5a']]
    : [[0, '#060b24'], [0.55, '#0d1a42'], [1, '#1b2f5e']]);
  ctx.fillRect(x, y, w, h);
  for (const star of FIELD_STARS) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 + star.phase));
    circle(ctx, x + star.x * w, y + star.y * h * 0.92, star.r, `rgba(230,240,255,${0.75 * tw})`);
  }
  // Crescent moon, top right of the arch.
  const mx = x + w - 62;
  const my = y + 66;
  const moonGlow = ctx.createRadialGradient(mx, my, 4, mx, my, 58);
  moonGlow.addColorStop(0, 'rgba(255,244,200,0.5)');
  moonGlow.addColorStop(1, 'rgba(255,244,200,0)');
  circle(ctx, mx, my, 58, moonGlow);
  circle(ctx, mx, my, 24, '#f6ead0');
  circle(ctx, mx + 11, my - 5, 21, dawn > 0.4 ? '#3a4470' : '#0a1434');
  // Distant hills along the sill.
  ctx.fillStyle = '#0a1226';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + 90, y + h - 58, x + 180, y + h - 30);
  ctx.quadraticCurveTo(x + 270, y + h - 66, x + w, y + h - 26);
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  // The four constellations, west to east, revealed with the shutter.
  if (g.shutter > 0.55) {
    const alpha = Math.min(1, (g.shutter - 0.55) / 0.4);
    ctx.globalAlpha = alpha;
    for (const shape of CONSTELLATIONS) {
      drawConstellation(ctx, shape, x + shape.skyX * w - 34, y + 118, 68, 92,
        { starR: 3.4, t, labelText: shape.name.replace('The ', '') });
    }
    ctx.globalAlpha = 1;
  }
  // Iron shutter slats retracting upward as the winch hauls.
  const covered = (1 - g.shutter) * (h - 26);
  if (covered > 4) {
    for (let sy = y + 8; sy < y + 8 + covered; sy += 34) {
      ctx.fillStyle = linear(ctx, x, sy, x, sy + 32,
        [[0, '#4b5878'], [0.45, '#2e3852'], [1, '#1d2742']]);
      ctx.fillRect(x + 4, sy, w - 8, 31);
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      ctx.fillRect(x + 4, sy, w - 8, 3);
      for (const rx of [x + 26, x + w / 2, x + w - 26]) circle(ctx, rx, sy + 16, 3.4, '#121a30');
    }
    ctx.fillStyle = '#57648a';
    ctx.fillRect(x + 2, y + 4 + covered, w - 4, 10);
  }
  if (g.shutter > 0.05) {
    // Rolled slats gathering at the crown.
    fillRounded(ctx, x + 30, y + 6, w - 60, 10 + g.shutter * 16, 8, '#39466a');
    strokeRounded(ctx, x + 30, y + 6, w - 60, 10 + g.shutter * 16, 8, '#57648a', 2);
  }
  // Mullions over everything, so the window reads as one glazed arch.
  ctx.strokeStyle = 'rgba(20,26,48,0.85)';
  ctx.lineWidth = 7;
  line(ctx, x + w / 2, y + 6, x + w / 2, y + h, 'rgba(20,26,48,0.8)', 7);
  line(ctx, x + 4, y + 196, x + w - 4, y + 196, 'rgba(20,26,48,0.8)', 7);
  ctx.restore();
  // Sill and plaque.
  fillRounded(ctx, x - 16, y + h - 4, w + 32, 18, 5, '#3a3350');
  brassPlaque(ctx, x + 58, y + h + 18, g.shutter > 0.9 ? 'WEST TO EAST' : 'SHUTTER');
}

function drawClock(ctx, t) {
  const { x, y, w } = PLACES.clock;
  const cx = x + w / 2;
  const cy = y + 52;
  circle(ctx, cx, cy + 4, 56, 'rgba(0,0,0,0.35)');
  circle(ctx, cx, cy, 56, linear(ctx, cx - 56, cy - 56, cx + 56, cy + 56,
    [[0, '#8a651f'], [0.5, '#e8c96a'], [1, '#8a651f']]));
  circle(ctx, cx, cy, 47, '#f3e9cf');
  circle(ctx, cx, cy, 47, 'rgba(0,0,0,0)');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? 34 : 39;
    line(ctx, cx + Math.sin(a) * inner, cy - Math.cos(a) * inner,
      cx + Math.sin(a) * 44, cy - Math.cos(a) * 44, '#4a3410', i % 3 === 0 ? 3.4 : 1.8);
  }
  ctx.font = '700 17px Georgia, serif';
  ctx.fillStyle = '#4a3410';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', cx, cy - 27);
  ctx.fillText('6', cx, cy + 28);
  ctx.fillText('3', cx + 29, cy);
  ctx.fillText('9', cx - 29, cy);
  // Hands frozen at 11:47; the second hand only trembles.
  const hourA = ((CLOCK.hour % 12) + CLOCK.minute / 60) / 12 * Math.PI * 2;
  const minuteA = CLOCK.minute / 60 * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(hourA) * 25, cy - Math.cos(hourA) * 25, '#241809', 6);
  line(ctx, cx, cy, cx + Math.sin(minuteA) * 38, cy - Math.cos(minuteA) * 38, '#241809', 4);
  const tremble = Math.sin(t * 22) * 0.012;
  line(ctx, cx, cy, cx + Math.sin(2.4 + tremble) * 41, cy - Math.cos(2.4 + tremble) * 41, '#b03a3a', 1.6);
  circle(ctx, cx, cy, 5.5, '#8a651f');
  brassPlaque(ctx, cx, y + 112, 'STOPPED · 11:47');
}

function drawChart(ctx, g, t) {
  const { x, y, w, h } = PLACES.chart;
  fillRounded(ctx, x + 5, y + 7, w, h, 6, 'rgba(0,0,0,0.35)');
  fillRounded(ctx, x, y, w, h, 6, linear(ctx, x, y, x, y + h,
    [[0, '#20335f'], [1, '#16244a']]));
  strokeRounded(ctx, x, y, w, h, 6, '#c9a227', 3);
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText("KEEPER'S STARS", x + w / 2, y + 24);
  line(ctx, x + 18, y + 34, x + w - 18, y + 34, 'rgba(201,162,39,0.6)', 1.5);
  CONSTELLATIONS.forEach((shape, i) => {
    const px = x + 12 + (i % 2) * (w / 2);
    const py = y + 40 + Math.floor(i / 2) * 78;
    drawConstellation(ctx, shape, px + 8, py, 58, 50, { starR: 2.6, label: false, t });
    ctx.font = '700 11px Georgia, serif';
    ctx.fillStyle = '#cfe0ff';
    ctx.fillText(shape.name.replace('The ', '').toUpperCase(), px + 37, py + 62);
  });
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillStyle = 'rgba(207,224,255,0.85)';
  ctx.fillText('click to count the stars', x + w / 2, y + h - 12);
}

export function drawPadlock(ctx, x, y, open, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = open ? '#9fd8a8' : '#d8dee9';
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (open) ctx.arc(-4, -8, 13, Math.PI * 0.95, Math.PI * 2.15);
  else ctx.arc(0, -8, 13, Math.PI, 0);
  ctx.stroke();
  fillRounded(ctx, -19, -10, 38, 34, 6, linear(ctx, -19, -10, -19, 24,
    open ? [[0, '#7fc98c'], [1, '#3f7d4c']] : [[0, '#e8c96a'], [1, '#9a741f']]));
  strokeRounded(ctx, -19, -10, 38, 34, 6, '#4a3410', 2);
  circle(ctx, 0, 4, 5.5, '#2c1e05');
  ctx.fillStyle = '#2c1e05';
  ctx.fillRect(-2.4, 4, 4.8, 10);
  ctx.restore();
}

function drawDesk(ctx, g, t) {
  const { x, y, w } = PLACES.desk;
  // Lamp glow first, so it washes the wall.
  const flicker = 0.92 + 0.08 * Math.sin(t * 9.3) * Math.sin(t * 3.1);
  const glow = ctx.createRadialGradient(x + 44, y - 34, 6, x + 44, y - 34, 190 * flicker);
  glow.addColorStop(0, 'rgba(255,196,96,0.42)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  circle(ctx, x + 44, y - 34, 190 * flicker, glow);
  // Legs and body.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(x + 12, y + 128, 16, 66);
  ctx.fillRect(x + w - 28, y + 128, 16, 66);
  fillRounded(ctx, x, y + 34, w, 104, 6, linear(ctx, x, y + 34, x, y + 138,
    [[0, '#6b4423'], [1, '#4a2c14']]));
  strokeRounded(ctx, x, y + 34, w, 104, 6, '#2c1a08', 2.5);
  // Desktop slab with papers, ink and books.
  fillRounded(ctx, x - 10, y + 22, w + 20, 18, 5, '#7d5228');
  strokeRounded(ctx, x - 10, y + 22, w + 20, 18, 5, '#2c1a08', 2);
  ctx.save();
  ctx.translate(x + 128, y + 8);
  ctx.rotate(-0.06);
  fillRounded(ctx, -44, -12, 88, 34, 2, '#efe3c2');
  ctx.strokeStyle = 'rgba(90,70,30,0.55)';
  for (let i = 0; i < 4; i++) line(ctx, -36, -4 + i * 7, 30 - i * 9, -4 + i * 7, 'rgba(90,70,30,0.5)', 1.6);
  ctx.restore();
  const bookColours = ['#7a2e3a', '#24505e', '#8a651f'];
  bookColours.forEach((colour, i) => {
    fillRounded(ctx, x + w - 66 + i * 4, y - 6 - i * 13, 54, 13, 2, colour);
    ctx.fillStyle = 'rgba(255,233,176,0.8)';
    ctx.fillRect(x + w - 60 + i * 4, y - 2 - i * 13, 40, 2);
  });
  circle(ctx, x + 92, y + 12, 8, '#1c2745');
  strokeRounded(ctx, x + 84, y + 4, 16, 16, 3, '#c9a227', 1.6);
  // Oil lamp.
  ctx.fillStyle = '#8a651f';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 22); ctx.lineTo(x + 58, y + 22); ctx.lineTo(x + 50, y + 2); ctx.lineTo(x + 38, y + 2);
  ctx.closePath(); ctx.fill();
  const flame = ctx.createRadialGradient(x + 44, y - 16, 1, x + 44, y - 16, 26);
  flame.addColorStop(0, 'rgba(255,240,190,0.95)');
  flame.addColorStop(0.4, 'rgba(255,170,60,0.75)');
  flame.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.beginPath();
  ctx.ellipse(x + 44, y - 16, 11 * flicker, 20 * flicker, 0, 0, Math.PI * 2);
  ctx.fillStyle = flame;
  ctx.fill();
  strokeRounded(ctx, x + 33, y - 40, 22, 44, 9, 'rgba(255,225,170,0.55)', 2);
  // The padlocked drawer; slides toward the viewer once open.
  const d = PLACES.drawer;
  const slide = g.drawerOpen ? 34 : 0;
  const frontH = g.drawerOpen ? 52 : d.h;
  if (g.drawerOpen) {
    // The pulled-out tray: dark cavity with the log page resting in it.
    fillRounded(ctx, d.x - 6, d.y - 4, d.w + 12, 42, 5, '#2c1a08');
    fillRounded(ctx, d.x + 10, d.y + 2, d.w - 52, 30, 2, '#efe3c2');
    ctx.font = 'italic 13.5px Georgia, serif';
    ctx.fillStyle = '#5a4620';
    ctx.textAlign = 'left';
    ctx.fillText('…the hour, then the minute…', d.x + 20, d.y + 22);
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(d.x - 6, d.y + 32, 10, 22);
    ctx.fillRect(d.x + d.w - 4, d.y + 32, 10, 22);
  }
  fillRounded(ctx, d.x, d.y + slide, d.w, frontH, 6, linear(ctx, d.x, d.y, d.x, d.y + d.h,
    [[0, '#7d5228'], [1, '#57371a']]));
  strokeRounded(ctx, d.x, d.y + slide, d.w, frontH, 6, '#2c1a08', 2.5);
  strokeRounded(ctx, d.x + 14, d.y + slide + 10, d.w - 28, frontH - 20, 4, 'rgba(232,201,106,0.4)', 2);
  // Drawer pull and the padlock itself, lock number one.
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(d.x + 52, d.y + slide + frontH / 2 - 4, 13, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  drawPadlock(ctx, d.x + d.w - 44, d.y + slide + frontH / 2, g.locks.padlock, 1.15);
  brassPlaque(ctx, d.x + d.w / 2, d.y + d.h + 26, g.locks.padlock ? 'DRAWER OPEN' : 'LOCK 1 · PADLOCK');
}

function drawPlant(ctx, g, t) {
  const { x, y, w, h } = PLACES.plant;
  const cx = x + w / 2;
  // Fern fronds, swaying almost imperceptibly.
  for (let i = 0; i < 11; i++) {
    const spread = (i - 5) / 5;
    const sway = Math.sin(t * 0.9 + i * 1.3) * 3;
    const tipX = cx + spread * 58 + sway;
    const tipY = y + 26 + Math.abs(spread) * 52;
    ctx.strokeStyle = i % 2 ? '#2e7d4f' : '#3da365';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx, y + 96);
    ctx.quadraticCurveTo(cx + spread * 30, y + 40, tipX, tipY);
    ctx.stroke();
    for (let j = 1; j <= 5; j++) {
      const f = j / 6;
      const px = cx + (tipX - cx) * f;
      const py = y + 96 + (tipY - (y + 96)) * f - Math.sin(f * Math.PI) * 14;
      line(ctx, px, py, px + (spread >= 0 ? 13 : -13), py - 6, 'rgba(61,163,101,0.75)', 2);
    }
  }
  // Brass pot and soil.
  ctx.fillStyle = linear(ctx, x, y + 92, x, y + h, [[0, '#c9a227'], [1, '#7d5a14']]);
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 96); ctx.lineTo(x + w - 12, y + 96);
  ctx.lineTo(x + w - 24, y + h - 8); ctx.lineTo(x + 24, y + h - 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a3410';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, y + 96, w / 2 - 10, 11, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2c1e10';
  ctx.fill();
  if (!g.found.key) {
    // The key glints in the soil — hidden in plain sight, if you look.
    const glint = 0.55 + 0.45 * Math.sin(t * 3.2);
    ctx.save();
    ctx.translate(cx + 20, y + 94);
    ctx.rotate(0.5);
    ctx.strokeStyle = `rgba(255,220,120,${glint})`;
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.stroke();
    line(ctx, 5, 3, 19, 12, `rgba(255,220,120,${glint})`, 3.4);
    line(ctx, 15, 9, 19, 4, `rgba(255,220,120,${glint})`, 3);
    ctx.restore();
    const spark = ctx.createRadialGradient(cx + 20, y + 92, 0, cx + 20, y + 92, 20);
    spark.addColorStop(0, `rgba(255,230,150,${0.5 * glint})`);
    spark.addColorStop(1, 'rgba(255,230,150,0)');
    circle(ctx, cx + 20, y + 92, 20, spark);
  }
}

function drawTelescope(ctx, g, t) {
  const baseX = 648;
  const baseY = 596;
  // Tripod.
  line(ctx, baseX, 486, baseX - 86, baseY, '#4a3410', 9);
  line(ctx, baseX, 486, baseX + 92, baseY, '#4a3410', 9);
  line(ctx, baseX, 486, baseX + 6, baseY, '#5e430f', 9);
  line(ctx, baseX - 52, 548, baseX + 56, 548, '#8a651f', 4);
  circle(ctx, baseX, 486, 17, '#8a651f');
  circle(ctx, baseX, 486, 10, '#e8c96a');
  // Tube angled up through the window.
  ctx.save();
  ctx.translate(baseX, 478);
  ctx.rotate(-0.62);
  const tube = linear(ctx, -150, -26, -150, 26, [[0, '#e8c96a'], [0.45, '#b98f2e'], [1, '#7d5a14']]);
  fillRounded(ctx, -168, -25, 300, 50, 22, tube);
  strokeRounded(ctx, -168, -25, 300, 50, 22, '#4a3410', 2.5);
  for (const rx of [-120, -40, 44, 104]) {
    ctx.fillStyle = '#5e430f';
    ctx.fillRect(rx, -27, 11, 54);
  }
  fillRounded(ctx, 126, -31, 26, 62, 8, '#3a2c10');
  ctx.beginPath();
  ctx.ellipse(150, 0, 9, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = g.shutter > 0.9 ? '#bfe0ff' : '#22345e';
  ctx.fill();
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 3;
  ctx.stroke();
  fillRounded(ctx, -196, -10, 34, 20, 7, '#3a2c10');
  circle(ctx, -198, 0, 8, '#8a651f');
  // Finder scope.
  fillRounded(ctx, -60, -44, 130, 15, 7, '#9a741f');
  strokeRounded(ctx, -60, -44, 130, 15, 7, '#4a3410', 2);
  ctx.restore();
  if (g.shutter > 0.9) {
    const glint = 0.4 + 0.3 * Math.sin(t * 2.6);
    circle(ctx, 782, 392, 15, `rgba(191,224,255,${glint * 0.35})`);
  }
}

function drawWinch(ctx, g, t) {
  const { x, y, w } = PLACES.winch;
  const cx = x + w / 2;
  const cy = y + 42;
  // Chain running up to the shutter.
  ctx.strokeStyle = 'rgba(216,222,233,0.65)';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  line(ctx, cx, cy - 24, 800, 150, 'rgba(216,222,233,0.55)', 3);
  ctx.setLineDash([]);
  fillRounded(ctx, x + 4, y, w - 8, 92, 9, linear(ctx, x, y, x, y + 92,
    [[0, '#4b5878'], [1, '#27324e']]));
  strokeRounded(ctx, x + 4, y, w - 8, 92, 9, '#121a30', 2.5);
  circle(ctx, cx, cy, 25, '#1d2742');
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 25, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + g.shutter * 5;
    line(ctx, cx + Math.cos(a) * 17, cy + Math.sin(a) * 17,
      cx + Math.cos(a) * 24, cy + Math.sin(a) * 24, '#c9a227', 3.4);
  }
  if (g.crankFitted) {
    const a = -0.7 + g.shutter * Math.PI * 4;
    const hx = cx + Math.cos(a) * 40;
    const hy = cy + Math.sin(a) * 40;
    line(ctx, cx, cy, hx, hy, '#e8c96a', 8);
    circle(ctx, hx, hy, 10, '#7d5228');
    circle(ctx, hx, hy, 10, 'rgba(0,0,0,0)');
    ctx.strokeStyle = '#2c1a08';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hx, hy, 10, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.font = '700 11px Georgia, serif';
    ctx.fillStyle = '#cfe0ff';
    ctx.textAlign = 'center';
    ctx.fillText('NO', cx, cy - 3);
    ctx.fillText('CRANK', cx, cy + 11);
  }
  brassPlaque(ctx, cx, y + 96, 'WINCH');
}

function drawSafe(ctx, g) {
  const { x, y, w, h } = PLACES.safe;
  fillRounded(ctx, x + 6, y + 8, w, h, 12, 'rgba(0,0,0,0.4)');
  fillRounded(ctx, x, y, w, h, 12, linear(ctx, x, y, x + w, y + h,
    [[0, '#46536e'], [0.5, '#323e58'], [1, '#232d44']]));
  strokeRounded(ctx, x, y, w, h, 12, '#121a30', 3);
  for (const [rx, ry] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) {
    circle(ctx, x + rx, y + ry, 5, '#121a30');
    circle(ctx, x + rx - 1, y + ry - 1, 2, '#8fa0c0');
  }
  if (g.safeOpen) {
    // Door swung toward the viewer: dark cavity, green felt, crank gone.
    fillRounded(ctx, x + 16, y + 16, w - 52, h - 32, 9, '#0b101f');
    fillRounded(ctx, x + 24, y + h - 58, w - 68, 34, 5, '#1e4d38');
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillStyle = 'rgba(207,224,255,0.7)';
    ctx.textAlign = 'center';
    ctx.fillText('empty, but for felt', x + (w - 36) / 2, y + 52);
    ctx.save();
    ctx.translate(x + w - 34, y + 10);
    ctx.transform(0.42, 0.06, 0, 1, 0, 0);
    fillRounded(ctx, 0, 0, w - 20, h - 20, 10, linear(ctx, 0, 0, w, 0,
      [[0, '#55648a'], [1, '#2e3852']]));
    strokeRounded(ctx, 0, 0, w - 20, h - 20, 10, '#121a30', 3);
    circle(ctx, 52, (h - 20) / 2, 30, '#1d2742');
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(52, (h - 20) / 2, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  } else {
    strokeRounded(ctx, x + 14, y + 14, w - 28, h - 28, 9, 'rgba(207,224,255,0.22)', 2.5);
    const cx = x + w / 2;
    const cy = y + h / 2 - 8;
    circle(ctx, cx, cy, 47, '#1d2742');
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, 47, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      line(ctx, cx + Math.sin(a) * 38, cy - Math.cos(a) * 38,
        cx + Math.sin(a) * 45, cy - Math.cos(a) * 45, '#cfe0ff', i % 5 === 0 ? 3 : 1.6);
    }
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('0', cx, cy - 29);
    ctx.fillText('25', cx + 30, cy);
    ctx.fillText('50', cx, cy + 30);
    ctx.fillText('75', cx - 30, cy);
    circle(ctx, cx, cy, 13, '#e8c96a');
    circle(ctx, cx, cy, 6, '#8a651f');
    // Spoke handle under the dial.
    for (let i = 0; i < 3; i++) {
      const a = i * (Math.PI * 2 / 3) + 0.5;
      line(ctx, cx, y + h - 34, cx + Math.cos(a) * 24, y + h - 34 + Math.sin(a) * 15, '#c9a227', 5);
      circle(ctx, cx + Math.cos(a) * 24, y + h - 34 + Math.sin(a) * 15, 5.5, '#e8c96a');
    }
  }
  brassPlaque(ctx, x + w / 2, y + h + 8, g.locks.safe ? 'SAFE OPEN' : 'LOCK 2 · SAFE DIAL');
}

function drawDoor(ctx, g, t) {
  const { x, y, w, h } = PLACES.door;
  // Frame.
  fillRounded(ctx, x - 12, y - 12, w + 24, h + 16, 10, '#2c1e12');
  strokeRounded(ctx, x - 12, y - 12, w + 24, h + 16, 10, '#c9a227', 2.5);
  const swing = g.doorSwing;
  if (swing > 0.02) {
    // Dawn beyond: sky, sun, hills, birds — and light spilling in.
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = linear(ctx, x, y, x, y + h,
      [[0, '#ffe3ae'], [0.45, '#ffb37a'], [0.75, '#e88ca0'], [1, '#7a5a8a']]);
    ctx.fillRect(x, y, w, h);
    const sunY = y + h * 0.62 - swing * 60;
    const sunGlow = ctx.createRadialGradient(x + w / 2, sunY, 4, x + w / 2, sunY, 130);
    sunGlow.addColorStop(0, 'rgba(255,248,220,0.95)');
    sunGlow.addColorStop(1, 'rgba(255,200,120,0)');
    circle(ctx, x + w / 2, sunY, 130, sunGlow);
    circle(ctx, x + w / 2, sunY, 34, '#fff6da');
    ctx.fillStyle = '#5e4470';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + 50, y + h - 120, x + 110, y + h - 74);
    ctx.quadraticCurveTo(x + 150, y + h - 110, x + w, y + h - 60);
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,80,0.8)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const bx = x + 34 + i * 38 + Math.sin(t * 1.4 + i) * 4;
      const by = y + 96 + i * 26;
      ctx.beginPath();
      ctx.arc(bx - 8, by, 8, Math.PI * 1.15, Math.PI * 1.85);
      ctx.arc(bx + 8, by, 8, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.restore();
    // Light spill across the floorboards.
    ctx.save();
    ctx.globalAlpha = 0.34 * swing;
    ctx.fillStyle = linear(ctx, x, y + h, x - 330, 648,
      [[0, '#ffd98a'], [1, 'rgba(255,217,138,0)']]);
    ctx.beginPath();
    ctx.moveTo(x + 6, y + h);
    ctx.lineTo(x + w - 6, y + h);
    ctx.lineTo(x - 120, 648);
    ctx.lineTo(x - 340, 648);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // The door leaf itself, foreshortening as it swings toward the room.
  ctx.save();
  ctx.translate(x, y);
  ctx.transform(1 - swing * 0.78, swing * 0.05, 0, 1, 0, 0);
  fillRounded(ctx, 0, 0, w, h, 8, linear(ctx, 0, 0, w, 0,
    [[0, '#1e5a54'], [0.5, '#17453f'], [1, '#0f332e']]));
  strokeRounded(ctx, 0, 0, w, h, 8, '#08211d', 3);
  for (const py of [26, 196, 430]) {
    strokeRounded(ctx, 20, py, w - 40, py === 196 ? 200 : 140, 7, 'rgba(232,201,106,0.35)', 2.5);
    strokeRounded(ctx, 30, py + 10, w - 60, (py === 196 ? 200 : 140) - 20, 5, 'rgba(0,0,0,0.3)', 2);
  }
  // Porthole: night glass until the door opens.
  circle(ctx, w / 2, 96, 40, '#0a1434');
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(w / 2, 96, 40, 0, Math.PI * 2); ctx.stroke();
  if (swing < 0.5) {
    for (let i = 0; i < 9; i++) {
      circle(ctx, w / 2 - 26 + (i * 37) % 54, 72 + (i * 23) % 48, 1.8, 'rgba(230,240,255,0.9)');
    }
    circle(ctx, w / 2 + 17, 82, 9, '#f6ead0');
    circle(ctx, w / 2 + 21, 79, 8, '#0a1434');
  } else {
    circle(ctx, w / 2, 96, 34, 'rgba(255,227,174,0.9)');
  }
  // Handle and keyhole escutcheon.
  circle(ctx, 30, 300, 13, '#e8c96a');
  ctx.strokeStyle = '#8a651f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(30, 300, 13, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 30, 300, 58, 300, '#e8c96a', 8);
  ctx.restore();

  if (swing < 0.6) {
    // Keypad panel, lock number three, mounted beside the handle.
    const k = PLACES.keypad;
    fillRounded(ctx, k.x - 4, k.y - 6, k.w + 8, k.h + 14, 10, 'rgba(0,0,0,0.35)');
    fillRounded(ctx, k.x, k.y, k.w, k.h, 9, linear(ctx, k.x, k.y, k.x, k.y + k.h,
      [[0, '#2e3852'], [1, '#1a2338']]));
    strokeRounded(ctx, k.x, k.y, k.w, k.h, 9, g.locks.door ? '#7fc98c' : '#c9a227', 2.5);
    fillRounded(ctx, k.x + 9, k.y + 9, k.w - 18, 24, 4, g.locks.door ? '#173d24' : '#0b2b26');
    ctx.font = '700 15px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = g.locks.door ? '#9fe8ae' : '#7fe8c8';
    ctx.fillText(g.locks.door ? 'OPEN' : '• • • •', k.x + k.w / 2, k.y + 22);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const bx = k.x + 10 + col * 20;
        const by = k.y + 42 + row * 16;
        fillRounded(ctx, bx, by, 16, 12, 3, '#46536e');
        ctx.fillStyle = '#cfe0ff';
        ctx.font = '700 9px Georgia, serif';
        const digit = row < 3 ? String(row * 3 + col + 1) : ['CLR', '0', 'ENT'][col];
        ctx.fillText(digit === 'CLR' || digit === 'ENT' ? '·' : digit, bx + 8, by + 7);
      }
    }
  }
  if (swing < 0.6) brassPlaque(ctx, x + w / 2, y + 10, 'LOCK 3 · DOOR KEYPAD');
}

function drawHoverAndFocus(ctx, g) {
  const drawMark = (id, colour, dashed) => {
    if (!id || !PLACES[id]) return;
    const r = PLACES[id];
    ctx.save();
    if (dashed) ctx.setLineDash([9, 6]);
    strokeRounded(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 12, colour, 3);
    ctx.setLineDash([]);
    ctx.font = '700 15px Georgia, serif';
    const label = r.label;
    const w = ctx.measureText(label).width + 26;
    const lx = Math.min(Math.max(r.x + r.w / 2 - w / 2, 8), VIEW.width - w - 8);
    const ly = Math.max(r.y - 42, 8);
    fillRounded(ctx, lx, ly, w, 29, 14, 'rgba(10,14,28,0.88)');
    strokeRounded(ctx, lx, ly, w, 29, 14, colour, 1.6);
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + w / 2, ly + 15);
    ctx.restore();
  };
  if (!g.overlay) {
    drawMark(g.focus, 'rgba(127,232,200,0.95)', true);
    drawMark(g.hover, 'rgba(255,217,138,0.95)', false);
  }
}

function drawSparkles(ctx, g) {
  for (const p of g.sparkles) {
    const alpha = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = alpha;
    circle(ctx, p.x, p.y, p.size, p.colour);
    line(ctx, p.x - p.size * 2.2, p.y, p.x + p.size * 2.2, p.y, p.colour, 1.4);
    line(ctx, p.x, p.y - p.size * 2.2, p.x, p.y + p.size * 2.2, p.colour, 1.4);
    ctx.restore();
  }
}

export function drawRoom(ctx, g, t) {
  drawWallsAndFloor(ctx, t);
  drawRug(ctx);
  drawWindowAndSky(ctx, g, t);
  drawClock(ctx, t);
  drawChart(ctx, g, t);
  drawWinch(ctx, g, t);
  drawSafe(ctx, g);
  drawDoor(ctx, g, t);
  drawDesk(ctx, g, t);
  drawPlant(ctx, g, t);
  drawTelescope(ctx, g, t);
  // A soft vignette to seat the room in the night.
  const vignette = ctx.createRadialGradient(640, 330, 380, 640, 360, 860);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(2,4,12,0.5)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, VIEW.width, VIEW.roomBottom);
  drawSparkles(ctx, g);
  drawHoverAndFocus(ctx, g);
}
