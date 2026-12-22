// overlays.js — the close-ups: the keeper's star chart, the log page, the
// safe dial, the door keypad, help, and the dawn escape panel. Each one
// dims the room but never hides it, and overlayButtons() hands input.js the
// exact rects that are drawn, so clicks always land where they look.

import { CONSTELLATIONS, VIEW } from './config.js';
import { drawConstellation, fillRounded, strokeRounded } from './art-room.js';
import { elapsedSeconds, formatClock } from './state.js';

const PANELS = {
  chart: { x: 250, y: 74, w: 780, h: 500 },
  log: { x: 320, y: 92, w: 640, h: 472 },
  dial: { x: 380, y: 70, w: 520, h: 516 },
  keypad: { x: 410, y: 62, w: 460, h: 532 },
  help: { x: 330, y: 92, w: 620, h: 472 },
  win: { x: 310, y: 118, w: 660, h: 436 },
};

export function overlayButtons(g) {
  if (!g.overlay) return [];
  const p = PANELS[g.overlay];
  const buttons = [{ id: 'close', label: '✕', x: p.x + p.w - 52, y: p.y + 14, w: 38, h: 38 }];
  if (g.overlay === 'dial') {
    const labels = [['dial:-10', '−10'], ['dial:-1', '−1'], ['dial:+1', '+1'], ['dial:+10', '+10']];
    labels.forEach(([id, label], i) => {
      buttons.push({ id, label, x: p.x + 56 + i * 106, y: p.y + 392, w: 92, h: 52 });
    });
    buttons.push({ id: 'dial:try', label: 'TRY THIS NUMBER', x: p.x + 130, y: p.y + 456, w: 260, h: 46 });
  }
  if (g.overlay === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'ENT'];
    keys.forEach((key, i) => {
      buttons.push({
        id: `key:${key}`, label: key,
        x: p.x + 62 + (i % 3) * 118, y: p.y + 196 + Math.floor(i / 3) * 76,
        w: 102, h: 62,
      });
    });
  }
  if (g.overlay === 'win') {
    buttons.push({ id: 'again', label: 'PLAY AGAIN', x: p.x + 190, y: p.y + 348, w: 280, h: 54 });
  }
  if (g.overlay === 'help' || g.overlay === 'log' || g.overlay === 'chart') {
    buttons.push({ id: 'close', label: 'BACK TO THE ROOM', x: p.x + p.w / 2 - 130, y: p.y + p.h - 58, w: 260, h: 44 });
  }
  return buttons;
}

function panel(ctx, p, title, subtitle) {
  ctx.fillStyle = 'rgba(4,6,16,0.58)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.roomBottom);
  fillRounded(ctx, p.x + 8, p.y + 10, p.w, p.h, 18, 'rgba(0,0,0,0.45)');
  const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  grad.addColorStop(0, '#1e2a4a');
  grad.addColorStop(1, '#121b33');
  fillRounded(ctx, p.x, p.y, p.w, p.h, 18, grad);
  strokeRounded(ctx, p.x, p.y, p.w, p.h, 18, '#c9a227', 2.5);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(title, p.x + p.w / 2, p.y + 48);
  if (subtitle) {
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillStyle = '#cfe0ff';
    ctx.fillText(subtitle, p.x + p.w / 2, p.y + 76);
  }
  ctx.restore();
}

function drawButtons(ctx, g) {
  for (const button of overlayButtons(g)) {
    const hot = g.hover === `overlay:${button.id}`;
    const primary = button.id === 'dial:try' || button.id === 'again' || button.id === 'key:ENT';
    fillRounded(ctx, button.x, button.y, button.w, button.h, 11,
      primary ? (hot ? '#e8c96a' : '#b98f2e') : hot ? '#3d4a70' : '#27324e');
    strokeRounded(ctx, button.x, button.y, button.w, button.h, 11,
      hot ? '#ffe9b0' : 'rgba(201,162,39,0.6)', hot ? 2.6 : 1.6);
    ctx.save();
    ctx.font = button.w > 150 ? '700 17px Georgia, serif' : '700 21px Georgia, serif';
    ctx.fillStyle = primary ? '#2c1e05' : '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
    ctx.restore();
  }
}

function drawChartOverlay(ctx, g, t) {
  const p = PANELS.chart;
  panel(ctx, p, "THE KEEPER'S STAR CHART",
    'Four constellations of her own invention. Count the stars in each — the sky decides the order.');
  CONSTELLATIONS.forEach((shape, i) => {
    const px = p.x + 46 + (i % 2) * 356;
    const py = p.y + 98 + Math.floor(i / 2) * 176;
    fillRounded(ctx, px, py, 332, 158, 12, 'rgba(6,11,28,0.72)');
    strokeRounded(ctx, px, py, 332, 158, 12, 'rgba(201,162,39,0.4)', 1.5);
    drawConstellation(ctx, shape, px + 86, py + 14, 160, 104, { starR: 5, label: false, t });
    ctx.save();
    ctx.font = '700 19px Georgia, serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.fillText(shape.name.toUpperCase(), px + 166, py + 142);
    ctx.restore();
  });
  ctx.save();
  ctx.font = 'italic 15.5px Georgia, serif';
  ctx.fillStyle = '#cfe0ff';
  ctx.textAlign = 'center';
  ctx.fillText(g.shutter > 0.9
    ? 'Tonight the sky shows, west to east:  BELL · KITE · ANCHOR · FOX'
    : 'Which of them are up tonight? Only the open sky can say.',
  p.x + p.w / 2, p.y + p.h - 74);
  ctx.restore();
}

function drawLogOverlay(ctx, g) {
  const p = PANELS.log;
  ctx.fillStyle = 'rgba(4,6,16,0.58)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.roomBottom);
  fillRounded(ctx, p.x + 8, p.y + 10, p.w, p.h, 10, 'rgba(0,0,0,0.45)');
  const grad = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
  grad.addColorStop(0, '#f3e6c4');
  grad.addColorStop(1, '#e2cf9e');
  fillRounded(ctx, p.x, p.y, p.w, p.h, 10, grad);
  strokeRounded(ctx, p.x, p.y, p.w, p.h, 10, '#8a6f35', 2.5);
  ctx.save();
  ctx.strokeStyle = 'rgba(176,58,58,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x + 64, p.y + 18);
  ctx.lineTo(p.x + 64, p.y + p.h - 84);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4a3410';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText("Keeper's log — last page", p.x + 88, p.y + 56);
  ctx.font = 'italic 20px Georgia, serif';
  const lines = [
    '11:47 — she slipped below the rim and the',
    'clock stopped with her. I set the safe by',
    'that hour, then that minute, so I would',
    'never have to write the numbers down.',
    '',
    'The shutter sticks. The crank is in the safe.',
    'Haul it open and count what the sky shows,',
    'west to east — the door believes only the sky.',
    '',
    'If you are reading this, the padlock has',
    'already forgiven you. Mind the fern.',
  ];
  lines.forEach((text, i) => ctx.fillText(text, p.x + 88, p.y + 104 + i * 30));
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('— E. Vane, keeper', p.x + p.w - 238, p.y + p.h - 96);
  ctx.fillStyle = '#b03a3a';
  ctx.beginPath();
  ctx.arc(p.x + p.w - 66, p.y + 52, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3e6c4';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EV', p.x + p.w - 66, p.y + 58);
  ctx.restore();
}

function drawDialOverlay(ctx, g) {
  const p = PANELS.dial;
  panel(ctx, p, 'THE IRON SAFE',
    g.found.log ? 'Two numbers: the hour she was lost, then the minute.' : 'Two numbers. Somewhere, the room remembers them.');
  const cx = p.x + p.w / 2;
  const cy = p.y + 252;
  // Stage lamps: first number, then second.
  for (let i = 0; i < 2; i++) {
    const lx = cx - 56 + i * 112;
    const done = g.dialStep > i;
    const current = g.dialStep === i;
    ctx.beginPath();
    ctx.arc(lx, p.y + 104, 13, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#7fc98c' : current ? '#ffd98a' : '#46536e';
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.font = '700 13px Georgia, serif';
    ctx.fillStyle = '#cfe0ff';
    ctx.textAlign = 'center';
    ctx.fillText(i === 0 ? 'HOUR' : 'MINUTE', lx, p.y + 136);
    ctx.restore();
  }
  // The dial itself, needle at the current value.
  ctx.beginPath();
  ctx.arc(cx, cy, 110, 0, Math.PI * 2);
  ctx.fillStyle = '#141d36';
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i < 100; i += 2) {
    const a = (i / 100) * Math.PI * 2;
    const major = i % 10 === 0;
    ctx.strokeStyle = major ? '#ffe9b0' : 'rgba(207,224,255,0.5)';
    ctx.lineWidth = major ? 3.4 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * (major ? 92 : 100), cy - Math.cos(a) * (major ? 92 : 100));
    ctx.lineTo(cx + Math.sin(a) * 110, cy - Math.cos(a) * 110);
    ctx.stroke();
    if (major) {
      ctx.save();
      ctx.font = '700 16px Georgia, serif';
      ctx.fillStyle = '#cfe0ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i), cx + Math.sin(a) * 76, cy - Math.cos(a) * 76);
      ctx.restore();
    }
  }
  const needleA = (g.dialValue / 100) * Math.PI * 2;
  ctx.strokeStyle = '#ff9d7a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(needleA) * 96, cy - Math.cos(needleA) * 96);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c96a';
  ctx.fill();
  ctx.strokeStyle = '#8a651f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.save();
  ctx.font = '700 26px "Courier New", monospace';
  ctx.fillStyle = '#2c1e05';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(g.dialValue).padStart(2, '0'), cx, cy + 1);
  ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillStyle = 'rgba(207,224,255,0.85)';
  ctx.fillText('turn with the buttons, arrow keys, or the mouse wheel', cx, p.y + 374);
  ctx.restore();
}

function drawKeypadOverlay(ctx, g) {
  const p = PANELS.keypad;
  const shakeAge = performance.now() - g.keypadShake;
  const shake = shakeAge < 420 ? Math.sin(shakeAge / 28) * 7 * (1 - shakeAge / 420) : 0;
  ctx.save();
  ctx.translate(shake, 0);
  panel(ctx, p, 'DOOR KEYPAD',
    g.shutter > 0.9
      ? 'Four digits: the sky gave the order, the chart gives the counts.'
      : 'Four digits. The answer is above this room, not in it — yet.');
  // Display window with the entry so far.
  fillRounded(ctx, p.x + 62, p.y + 100, p.w - 124, 66, 12, '#0b2b26');
  strokeRounded(ctx, p.x + 62, p.y + 100, p.w - 124, 66, 12, '#2e8a74', 2.5);
  ctx.save();
  ctx.font = '700 40px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const shown = (g.keypadEntry + '····').slice(0, 4).split('').join(' ');
  ctx.fillStyle = '#7fe8c8';
  ctx.fillText(shown, p.x + p.w / 2, p.y + 135);
  ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillStyle = 'rgba(207,224,255,0.85)';
  ctx.fillText(g.shutter > 0.9
    ? 'west to east:  BELL · KITE · ANCHOR · FOX  —  count their stars'
    : 'type digits, or click the keys. Esc steps back.',
  p.x + p.w / 2, p.y + p.h - 20);
  ctx.restore();
  ctx.restore();
}

function drawHelpOverlay(ctx, g) {
  const p = PANELS.help;
  panel(ctx, p, 'HOW TO ESCAPE', 'Three locks, one room, and everything you need is in plain sight.');
  const rows = [
    ['Click', 'examine or use anything in the room'],
    ['Satchel', 'click a found item to select it, then click its lock'],
    ['Arrow keys / Tab', 'move the focus ring between objects'],
    ['Enter / Space', 'activate the focused object'],
    ['Digits', 'type on the keypad; arrows and wheel turn the dial'],
    ['H', 'ask for a hint — one also arrives if the room stalls'],
    ['M', 'mute the room tone and effects'],
    ['Esc', 'step back from any close-up'],
  ];
  ctx.save();
  rows.forEach(([key, meaning], i) => {
    const y = p.y + 128 + i * 38;
    fillRounded(ctx, p.x + 52, y - 24, 190, 32, 8, 'rgba(10,14,28,0.7)');
    strokeRounded(ctx, p.x + 52, y - 24, 190, 32, 8, 'rgba(201,162,39,0.5)', 1.4);
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.fillText(key, p.x + 147, y - 3);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#e8eefc';
    ctx.textAlign = 'left';
    ctx.fillText(meaning, p.x + 262, y - 3);
  });
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#cfe0ff';
  ctx.textAlign = 'center';
  ctx.fillText('The chain: a hidden key, a written hour, an open sky, a counted code.', p.x + p.w / 2, p.y + p.h - 78);
  ctx.restore();
}

function drawWinOverlay(ctx, g, t) {
  const p = PANELS.win;
  ctx.fillStyle = 'rgba(4,6,16,0.34)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.roomBottom);
  fillRounded(ctx, p.x + 8, p.y + 10, p.w, p.h, 18, 'rgba(0,0,0,0.4)');
  const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  grad.addColorStop(0, '#ffe9c4');
  grad.addColorStop(0.55, '#f7c489');
  grad.addColorStop(1, '#d98a7a');
  fillRounded(ctx, p.x, p.y, p.w, p.h, 18, grad);
  strokeRounded(ctx, p.x, p.y, p.w, p.h, 18, '#8a651f', 2.5);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillStyle = '#4a2410';
  ctx.fillText('YOU ESCAPED AT DAWN', p.x + p.w / 2, p.y + 72);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = '#6b3a1a';
  ctx.fillText('Padlock, safe dial and keypad — all three believed you in the end.', p.x + p.w / 2, p.y + 106);
  // Star rating: brisk and hint-free earns the full sky.
  const seconds = elapsedSeconds(g);
  const stars = seconds <= 240 && g.hintsUsed === 0 ? 3 : seconds <= 420 && g.hintsUsed <= 2 ? 2 : 1;
  for (let i = 0; i < 3; i++) {
    const cx = p.x + p.w / 2 + (i - 1) * 74;
    const cy = p.y + 168 + Math.sin(t * 2.4 + i * 1.2) * 3;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const r = k % 2 === 0 ? 30 : 13;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < stars ? '#e8a81e' : 'rgba(107,58,26,0.3)';
    ctx.fill();
    ctx.strokeStyle = '#8a651f';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  const stats = [
    ['TIME', formatClock(seconds)],
    ['MOVES', String(g.moves)],
    ['HINTS', String(g.hintsUsed)],
    ['LOCKS', '3 / 3'],
  ];
  stats.forEach(([label, value], i) => {
    const x = p.x + 74 + i * 140;
    fillRounded(ctx, x, p.y + 224, 122, 82, 12, 'rgba(255,248,230,0.72)');
    strokeRounded(ctx, x, p.y + 224, 122, 82, 12, 'rgba(138,101,31,0.6)', 1.6);
    ctx.font = '700 13px Georgia, serif';
    ctx.fillStyle = '#8a5a1a';
    ctx.fillText(label, x + 61, p.y + 252);
    ctx.font = '700 30px Georgia, serif';
    ctx.fillStyle = '#4a2410';
    ctx.fillText(value, x + 61, p.y + 290);
  });
  ctx.font = 'italic 15.5px Georgia, serif';
  ctx.fillStyle = '#6b3a1a';
  ctx.fillText(stars === 3 ? 'Keeper-grade work. The fern approves.' : 'The dawn bell never stood a chance.', p.x + p.w / 2, p.y + 336);
  ctx.restore();
}

export function drawOverlay(ctx, g, t) {
  if (!g.overlay) return;
  switch (g.overlay) {
    case 'chart': drawChartOverlay(ctx, g, t); break;
    case 'log': drawLogOverlay(ctx, g); break;
    case 'dial': drawDialOverlay(ctx, g); break;
    case 'keypad': drawKeypadOverlay(ctx, g); break;
    case 'help': drawHelpOverlay(ctx, g); break;
    case 'win': drawWinOverlay(ctx, g, t); break;
    default: break;
  }
  drawButtons(ctx, g);
}
