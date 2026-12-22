// hud.js — everything that frames the room: the title and current
// objective, the three-lock tracker, the satchel (inventory) bar with the
// found items, the narration line, and the hint / sound / help buttons.
// Layout rects are exported so input.js clicks exactly what is drawn.

import { ITEMS, LOCK_NAMES, LOCK_ORDER, VIEW } from './config.js';
import { drawPadlock, fillRounded, strokeRounded } from './art-room.js';
import { elapsedSeconds, formatClock, locksOpen, objective } from './state.js';

export const BAR_Y = VIEW.roomBottom;

export function inventorySlotRect(index) {
  return { x: 176 + index * 84, y: BAR_Y + 9, w: 72, h: 54 };
}

export function hudButtons() {
  return [
    { id: 'hint', label: 'HINT  H', x: 892, y: BAR_Y + 14, w: 104, h: 44 },
    { id: 'sound', label: 'SOUND  M', x: 1006, y: BAR_Y + 14, w: 104, h: 44 },
    { id: 'help', label: 'HELP  ?', x: 1120, y: BAR_Y + 14, w: 104, h: 44 },
  ];
}

function drawTitleAndObjective(ctx, g) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText('THE BRASS OBSERVATORY', 27, 43);
  const titleGrad = ctx.createLinearGradient(24, 14, 24, 46);
  titleGrad.addColorStop(0, '#ffe9b0');
  titleGrad.addColorStop(1, '#c9a227');
  ctx.fillStyle = titleGrad;
  ctx.fillText('THE BRASS OBSERVATORY', 24, 40);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#cfe0ff';
  ctx.fillText(`Objective: ${objective(g)}`, 26, 66);
  ctx.restore();
}

function drawLockTracker(ctx, g) {
  const x0 = 806;
  const y = 12;
  fillRounded(ctx, x0, y, 458, 44, 12, 'rgba(8,12,26,0.78)');
  strokeRounded(ctx, x0, y, 458, 44, 12, 'rgba(201,162,39,0.65)', 1.6);
  ctx.save();
  ctx.font = '700 14px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`LOCKS ${locksOpen(g)}/3`, x0 + 16, y + 23);
  LOCK_ORDER.forEach((id, i) => {
    const cx = x0 + 128 + i * 112;
    drawPadlock(ctx, cx, y + 24, g.locks[id], 0.62);
    ctx.font = '700 12px Georgia, serif';
    ctx.fillStyle = g.locks[id] ? '#9fe8ae' : '#ffb3a0';
    ctx.fillText(LOCK_NAMES[id].split(' ').slice(-1)[0].toUpperCase(), cx + 18, y + 23);
  });
  ctx.restore();
}

function drawToast(ctx, g) {
  const age = performance.now() - g.toastAt;
  if (!g.toast || age > 3400) return;
  const alpha = age < 240 ? age / 240 : age > 2800 ? 1 - (age - 2800) / 600 : 1;
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = '700 21px Georgia, serif';
  const w = ctx.measureText(g.toast).width + 52;
  const x = VIEW.width / 2 - w / 2;
  fillRounded(ctx, x, 84, w, 42, 21, 'rgba(20,46,32,0.92)');
  strokeRounded(ctx, x, 84, w, 42, 21, '#7fc98c', 2);
  ctx.fillStyle = '#d9f5de';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(g.toast, VIEW.width / 2, 106);
  ctx.restore();
}

export function drawItemIcon(ctx, id, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (id === 'brassKey') {
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-13, -6, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, 0); ctx.lineTo(19, 15);
    ctx.moveTo(11, 9); ctx.lineTo(17, 2);
    ctx.moveTo(17, 13); ctx.lineTo(23, 7);
    ctx.stroke();
  } else if (id === 'logPage') {
    fillRounded(ctx, -15, -19, 30, 38, 2, '#efe3c2');
    strokeRounded(ctx, -15, -19, 30, 38, 2, '#8a6f35', 1.6);
    ctx.strokeStyle = 'rgba(90,70,30,0.7)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-9, -11 + i * 6);
      ctx.lineTo(9 - (i % 2) * 5, -11 + i * 6);
      ctx.stroke();
    }
    ctx.fillStyle = '#b03a3a';
    ctx.beginPath(); ctx.arc(8, 13, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'crank') {
    ctx.strokeStyle = '#d8dee9';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-17, 14); ctx.lineTo(2, -4); ctx.lineTo(17, -4);
    ctx.stroke();
    ctx.fillStyle = '#7d5228';
    ctx.beginPath(); ctx.arc(19, -4, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2c1a08';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(19, -4, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath(); ctx.arc(-17, 14, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSatchel(ctx, g, t) {
  ctx.save();
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', 24, BAR_Y + 27);
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillStyle = 'rgba(207,224,255,0.8)';
  const shortNames = { brassKey: 'Brass key', logPage: 'Log page', crank: 'Crank' };
  ctx.fillText(g.selected ? `${shortNames[g.selected]} selected` : 'click an item to use it', 24, BAR_Y + 49);
  for (let i = 0; i < 3; i++) {
    const r = inventorySlotRect(i);
    const id = g.inventory[i];
    const selected = id && g.selected === id;
    fillRounded(ctx, r.x, r.y, r.w, r.h, 9, selected ? '#3d3410' : 'rgba(10,14,28,0.72)');
    strokeRounded(ctx, r.x, r.y, r.w, r.h, 9,
      selected ? '#ffd98a' : 'rgba(201,162,39,0.45)', selected ? 3 : 1.6);
    if (id) {
      const bob = selected ? Math.sin(t * 4) * 1.6 : 0;
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 21 + bob, 0.92);
      ctx.font = '700 10.5px Georgia, serif';
      ctx.fillStyle = selected ? '#ffe9b0' : '#cfe0ff';
      ctx.textAlign = 'center';
      const slotLabels = { brassKey: 'BRASS KEY', logPage: 'LOG PAGE', crank: 'CRANK' };
      ctx.fillText(slotLabels[id] || ITEMS[id].name.toUpperCase(), r.x + r.w / 2, r.y + 46);
    } else {
      ctx.font = 'italic 11px Georgia, serif';
      ctx.fillStyle = 'rgba(207,224,255,0.35)';
      ctx.textAlign = 'center';
      ctx.fillText('empty', r.x + r.w / 2, r.y + 28);
    }
  }
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else current = trial;
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function drawNarration(ctx, g) {
  ctx.save();
  ctx.font = '16.5px Georgia, serif';
  const lines = wrapText(ctx, g.message, 412);
  ctx.fillStyle = '#f3e9cf';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  lines.forEach((text, i) => ctx.fillText(text, 448, BAR_Y + 27 + i * 20));
  ctx.restore();
}

function drawButtonsAndTimer(ctx, g) {
  for (const button of hudButtons()) {
    const label = button.id === 'sound' && g.muted ? 'MUTED  M' : button.label;
    const hot = g.hover === `hud:${button.id}`;
    fillRounded(ctx, button.x, button.y, button.w, button.h, 10,
      hot ? '#3d3410' : 'rgba(10,14,28,0.72)');
    strokeRounded(ctx, button.x, button.y, button.w, button.h, 10,
      hot ? '#ffd98a' : 'rgba(201,162,39,0.55)', hot ? 2.6 : 1.6);
    ctx.save();
    ctx.font = '700 14px Georgia, serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, button.x + button.w / 2, button.y + button.h / 2 + 1);
    ctx.restore();
  }
  ctx.save();
  ctx.font = '700 14px "Courier New", monospace';
  ctx.fillStyle = 'rgba(207,224,255,0.85)';
  ctx.textAlign = 'right';
  ctx.fillText(`${formatClock(elapsedSeconds(g))} · ${g.moves} moves`, 1232, BAR_Y - 12);
  ctx.restore();
}

export function drawHud(ctx, g, t) {
  // The bar itself: dark timber with a brass rule.
  const grad = ctx.createLinearGradient(0, BAR_Y, 0, VIEW.height);
  grad.addColorStop(0, '#241a2e');
  grad.addColorStop(1, '#120d1c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, BAR_Y, VIEW.width, VIEW.height - BAR_Y);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, BAR_Y, VIEW.width, 3);
  drawTitleAndObjective(ctx, g);
  drawLockTracker(ctx, g);
  drawToast(ctx, g);
  drawSatchel(ctx, g, t);
  drawNarration(ctx, g);
  drawButtonsAndTimer(ctx, g);
}
