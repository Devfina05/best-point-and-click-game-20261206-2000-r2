// The Lantern of Pulau Kabut — hotspots.
// Three places on the jetty answer a click: the great lantern, Pak Darma,
// and the tide chest. Each one carries a pulsing golden ring and a name
// chip, so it reads as usable at a glance, and the cursor turns into a
// hand over it with a one-line hint of what it is.

import { HOTSPOTS } from './config.js';

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h;
  }
  return null;
}

export function drawHotspots(ctx, state, time) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const h of HOTSPOTS) {
    const hovered = state.hover === h.id;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + h.ringX);
    // Pulsing ring around the spot.
    ctx.strokeStyle = hovered ? 'rgba(255, 215, 106, 0.95)' : `rgba(255, 215, 106, ${0.35 + 0.3 * pulse})`;
    ctx.lineWidth = hovered ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(h.ringX, h.ringY, (hovered ? 34 : 30) + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffd76a' : 'rgba(255, 215, 106, 0.85)';
    ctx.beginPath();
    ctx.arc(h.ringX, h.ringY, 4, 0, Math.PI * 2);
    ctx.fill();
    // Name chip above the spot.
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(h.name).width + 22;
    ctx.fillStyle = hovered ? 'rgba(26, 20, 38, 0.92)' : 'rgba(26, 20, 38, 0.72)';
    roundRect(ctx, h.labelX - w / 2, h.labelY - 13, w, 26, 13);
    ctx.fill();
    ctx.strokeStyle = hovered ? '#ffd76a' : 'rgba(255, 215, 106, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffd76a' : '#f5e6c8';
    ctx.fillText(h.name, h.labelX, h.labelY + 1);
  }
  ctx.restore();
}

export function cursorFor(state) {
  if (state.hover) return 'pointer';
  if (state.hoverItem !== null && state.hoverItem !== undefined) return 'pointer';
  return 'default';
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
