// The Lantern of Pulau Kabut — the satchel strip.
// The inventory lives in a wooden strip along the bottom of the screen:
// one slot per object, drawn as a small painted icon with a name. Click a
// slot to take the object in hand (it lifts, glowing); click it again to
// put it back. Clicking a hotspot while holding an object tries to use it.

import { ITEMS } from './config.js';
import { VIEW } from './config.js';

export const STRIP = { x: 0, y: 716, w: 1280, h: 84 };
const SLOT = 64;
const GAP = 12;

export function slotRect(index) {
  const x = 24 + index * (SLOT + GAP);
  return { x, y: STRIP.y + 10, w: SLOT, h: SLOT };
}

export function slotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export function inStrip(x, y) {
  return y >= STRIP.y && y < STRIP.y + STRIP.h;
}

// Draw one object, painted in code: brass key, oil flask, flint striker.
export function drawItemIcon(ctx, id, x, y, size, selected) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#f4cd6d';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(18, 20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(26, 28);
    ctx.lineTo(48, 50);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(42, 44);
    ctx.lineTo(50, 40);
    ctx.moveTo(46, 48);
    ctx.lineTo(54, 44);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7fc4a8';
    ctx.strokeStyle = '#3d7a5e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(32, 12);
    ctx.lineTo(32, 20);
    ctx.bezierCurveTo(18, 26, 14, 40, 20, 50);
    ctx.bezierCurveTo(24, 56, 40, 56, 44, 50);
    ctx.bezierCurveTo(50, 40, 46, 26, 32, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(27, 6, 10, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(26, 34, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'flint') {
    ctx.fillStyle = '#8d9299';
    ctx.strokeStyle = '#4c5158';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, 44);
    ctx.lineTo(30, 18);
    ctx.lineTo(46, 24);
    ctx.lineTo(38, 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#c9ccd2';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(20, 52);
    ctx.quadraticCurveTo(34, 30, 50, 20);
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(50, 20, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (selected) {
    ctx.save();
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawStrip(ctx, state) {
  const { x, y, w, h } = STRIP;
  ctx.save();
  // Wooden strip with a brass edge.
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#4a3220');
  grad.addColorStop(0.12, '#6b4a2f');
  grad.addColorStop(1, '#3a2617');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = '#f5e6c8';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const hint = state.selected
    ? `${ITEMS[state.selected].name} in hand \u2014 click a hotspot to use it, or click it again to put it back.`
    : 'Click an object to take it in hand. Tab cycles hotspots, Enter uses.';
  ctx.fillStyle = '#d8c9a8';
  ctx.fillText(hint, 280, y + h - 12);

  state.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const lifted = state.selected === id;
    const hovered = state.hoverItem === i;
    ctx.fillStyle = lifted ? '#5a3d22' : hovered ? '#54401f' : '#2c1e12';
    ctx.strokeStyle = lifted ? '#ffd76a' : '#8a6a3f';
    ctx.lineWidth = lifted ? 3 : 2;
    roundRect(ctx, r.x, r.y - (lifted ? 6 : 0), r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, id, r.x + 10, r.y + 4, 44, false);
    ctx.fillStyle = '#f5e6c8';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + r.h - 4);
  });
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export { VIEW };
