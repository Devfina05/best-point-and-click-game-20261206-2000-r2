// The Lantern of Pulau Kabut — the painting.
// Everything on screen is drawn in code on one canvas: a dusk sky, the sea,
// the jetty, the fisherman's hut, the great lantern, the tide chest, Lana
// herself, and Pak Darma. No images are loaded; the art is the code below,
// so the game plays with no network request at all.

import { VIEW, HOTSPOTS, GROUND_Y, FERRY_SECONDS } from './config.js';
import { STRIP, drawStrip } from './inventory.js';
import { drawHotspots } from './hotspots.js';
import { visibleText } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, '#241a3d');
  g.addColorStop(0.45, '#5b2d55');
  g.addColorStop(0.8, '#c65f3c');
  g.addColorStop(1, '#f2a65a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 300);
  // Low sun, half-sunk behind the far reef.
  const sun = ctx.createRadialGradient(660, 262, 8, 660, 262, 120);
  sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sun.addColorStop(0.4, 'rgba(255, 170, 90, 0.55)');
  sun.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(500, 110, 320, 200);
  ctx.fillStyle = '#ffdf9e';
  ctx.beginPath();
  ctx.arc(660, 264, 30, 0, Math.PI * 2);
  ctx.fill();
  // Stars waking up in the upper sky.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  const stars = [[90, 60], [210, 90], [330, 40], [520, 70], [700, 50], [1050, 70], [1180, 110], [60, 150], [620, 130]];
  for (const [x, y] of stars) {
    const tw = 0.4 + 0.4 * Math.sin(state.time * 1.7 + x);
    ctx.globalAlpha = tw;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Slow clouds.
  ctx.fillStyle = 'rgba(70, 40, 70, 0.4)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + state.time * 6) % 1500) - 120;
    const cy = 60 + i * 36;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 100, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 55, cy + 7, 72, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Far islands, dark against the sunset.
  ctx.fillStyle = '#3a2340';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(0, 262);
  ctx.quadraticCurveTo(120, 232, 260, 278);
  ctx.quadraticCurveTo(340, 300, 420, 300);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1080, 300);
  ctx.lineTo(1120, 252);
  ctx.quadraticCurveTo(1200, 238, 1280, 276);
  ctx.lineTo(1280, 300);
  ctx.closePath();
  ctx.fill();
}

function drawSea(ctx, state) {
  const g = ctx.createLinearGradient(0, 300, 0, 440);
  g.addColorStop(0, '#e08a4e');
  g.addColorStop(0.25, '#7a4a63');
  g.addColorStop(1, '#2c2340');
  ctx.fillStyle = g;
  ctx.fillRect(0, 300, VIEW.width, 140);
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255, 205, 120, 0.35)';
  for (let i = 0; i < 26; i += 1) {
    const y = 312 + ((i * 37) % 120);
    const w = 30 + ((i * 53) % 90);
    const x = 660 - w / 2 + Math.sin(state.time * 0.9 + i * 1.7) * 26;
    ctx.globalAlpha = 0.12 + 0.2 * Math.abs(Math.sin(state.time * 1.3 + i));
    ctx.fillRect(x, y, w, 3);
  }
  ctx.globalAlpha = 1;
  // Slow swell lines.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const y = 322 + i * 26;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 40) {
      const yy = y + Math.sin(x / 130 + state.time * 0.7 + i * 2) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawJetty(ctx) {
  // Planks run down the picture from the sea wall to the foreground.
  const g = ctx.createLinearGradient(0, 440, 0, 596);
  g.addColorStop(0, '#6b4a2f');
  g.addColorStop(1, '#4a3220');
  ctx.fillStyle = g;
  ctx.fillRect(0, 440, VIEW.width, 156);
  ctx.strokeStyle = 'rgba(30, 18, 8, 0.6)';
  ctx.lineWidth = 2;
  for (let y = 456; y < 596; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(30, 18, 8, 0.35)';
  for (let x = 60; x < VIEW.width; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, 440);
    ctx.lineTo(x - 24, 596);
    ctx.stroke();
  }
  // Sea wall and mooring posts at the far edge.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(0, 432, VIEW.width, 12);
  ctx.fillStyle = '#2c1e12';
  for (const x of [120, 640, 1180]) {
    ctx.fillRect(x - 8, 396, 16, 48);
    ctx.beginPath();
    ctx.arc(x, 396, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // Coiled rope by the wall.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  for (let r = 18; r > 4; r -= 5) {
    ctx.beginPath();
    ctx.arc(180, 500, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawHut(ctx, state) {
  // Pak Darma's hut, left of the jetty, warm window against the dusk.
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(64, 350, 210, 110);
  ctx.strokeStyle = '#3a2617';
  ctx.lineWidth = 3;
  ctx.strokeRect(64, 350, 210, 110);
  // Thatch roof.
  ctx.fillStyle = '#8a6a3f';
  ctx.beginPath();
  ctx.moveTo(44, 354);
  ctx.lineTo(169, 288);
  ctx.lineTo(294, 354);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4f2a';
  ctx.beginPath();
  ctx.moveTo(44, 354);
  ctx.lineTo(169, 288);
  ctx.lineTo(294, 354);
  ctx.closePath();
  ctx.stroke();
  // Window, lamplit.
  ctx.fillStyle = state.flags.lit ? '#ffe9a8' : '#ffca6a';
  ctx.fillRect(92, 378, 52, 40);
  ctx.strokeStyle = '#3a2617';
  ctx.lineWidth = 3;
  ctx.strokeRect(92, 378, 52, 40);
  ctx.beginPath();
  ctx.moveTo(118, 378);
  ctx.lineTo(118, 418);
  ctx.moveTo(92, 398);
  ctx.lineTo(144, 398);
  ctx.stroke();
  // Door, half open.
  ctx.fillStyle = '#2e1f14';
  ctx.fillRect(196, 386, 48, 74);
  ctx.strokeStyle = '#8a6a3f';
  ctx.strokeRect(196, 386, 48, 74);
  // Drying nets and buoys beside the hut.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(280, 386);
  ctx.lineTo(330, 432);
  ctx.lineTo(280, 448);
  ctx.stroke();
  ctx.fillStyle = '#d96a4e';
  ctx.beginPath();
  ctx.arc(338, 452, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4e7a8a';
  ctx.beginPath();
  ctx.arc(356, 458, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawDarma(ctx, state) {
  const x = 304;
  const y = 430;
  const bob = Math.sin(state.time * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  // Yellow raincoat, white beard, wide hat: he reads by silhouette.
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(-22, 30);
  ctx.quadraticCurveTo(-26, -18, 0, -22);
  ctx.quadraticCurveTo(26, -18, 22, 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.beginPath();
  ctx.arc(0, -28, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beard.
  ctx.fillStyle = '#f2f2ea';
  ctx.beginPath();
  ctx.moveTo(-11, -24);
  ctx.quadraticCurveTo(0, -6, 11, -24);
  ctx.quadraticCurveTo(8, -8, 0, -4);
  ctx.quadraticCurveTo(-8, -8, -11, -24);
  ctx.fill();
  // Hat.
  ctx.fillStyle = '#8a6a3f';
  ctx.beginPath();
  ctx.ellipse(0, -38, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -40, 12, Math.PI, 0);
  ctx.fill();
  // His pipe, when he is pleased.
  if (state.flags.lit || state.darmaMemory.talks > 0) {
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -20);
    ctx.lineTo(20, -16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLantern(ctx, state) {
  const x = 902;
  // Post.
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(x - 9, 280, 18, 200);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x - 16, 480, 32, 14);
  // Curved arm and hanging lamp.
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x, 286);
  ctx.quadraticCurveTo(x + 8, 246, x + 34, 242);
  ctx.stroke();
  const lit = state.flags.lit;
  if (lit) {
    const glow = ctx.createRadialGradient(x + 34, 280, 6, x + 34, 280, 190);
    glow.addColorStop(0, 'rgba(255, 214, 106, 0.75)');
    glow.addColorStop(0.5, 'rgba(255, 180, 80, 0.28)');
    glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 160, 90, 400, 400);
  }
  // Lamp glass.
  ctx.fillStyle = lit ? '#ffe9a8' : '#5a5a58';
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 18, 256);
  ctx.lineTo(x + 50, 256);
  ctx.lineTo(x + 44, 302);
  ctx.lineTo(x + 24, 302);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Cap and finial.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.moveTo(x + 14, 256);
  ctx.lineTo(x + 54, 256);
  ctx.lineTo(x + 34, 238);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    // Flame, flickering.
    const f = Math.sin(state.time * 9) * 3;
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.ellipse(x + 34, 282 + f * 0.4, 7, 12 + f, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.ellipse(x + 34, 284, 3.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.flags.oiled) {
    // Oiled wick: a dark, wet gleam in the glass.
    ctx.fillStyle = 'rgba(40, 30, 16, 0.8)';
    ctx.fillRect(x + 28, 286, 12, 10);
  }
  // A gull perched on the post, watching.
  ctx.fillStyle = '#f2f2ea';
  ctx.beginPath();
  ctx.ellipse(x - 26, 250, 10, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 34, 244, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33c';
  ctx.beginPath();
  ctx.moveTo(x - 38, 244);
  ctx.lineTo(x - 44, 246);
  ctx.lineTo(x - 38, 247);
  ctx.fill();
}

function drawChest(ctx, state) {
  const open = state.flags.chestOpen;
  ctx.save();
  ctx.translate(1116, 540);
  // Body.
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(-84, -34, 168, 54);
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 3;
  ctx.strokeRect(-84, -34, 168, 54);
  // Brass bands.
  ctx.fillStyle = '#c9a44a';
  ctx.fillRect(-62, -34, 10, 54);
  ctx.fillRect(52, -34, 10, 54);
  // Lid: closed, or thrown back.
  ctx.fillStyle = '#6b4a2f';
  if (open) {
    ctx.save();
    ctx.translate(-84, -34);
    ctx.rotate(-0.85);
    ctx.fillRect(0, -30, 150, 30);
    ctx.strokeStyle = '#2e1f14';
    ctx.strokeRect(0, -30, 150, 30);
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.moveTo(-84, -34);
    ctx.quadraticCurveTo(0, -62, 84, -34);
    ctx.lineTo(84, -30);
    ctx.lineTo(-84, -30);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2e1f14';
    ctx.stroke();
  }
  // Lock plate, or the open dark inside.
  if (open) {
    ctx.fillStyle = '#241608';
    ctx.fillRect(-70, -32, 140, 18);
    ctx.fillStyle = '#c9a44a';
    ctx.fillRect(-70, -32, 140, 2);
    ctx.fillStyle = '#8a6a3f';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('salt & low tide', 0, 46);
  } else {
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(-12, -38, 24, 20);
    ctx.strokeStyle = '#2e1f14';
    ctx.strokeRect(-12, -38, 24, 20);
    ctx.beginPath();
    ctx.arc(0, -28, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#2e1f14';
    ctx.fill();
  }
  ctx.restore();
}

function drawLana(ctx, state) {
  const lana = state.lana;
  const walkPhase = lana.walking ? state.time * 10 : 0;
  const bob = lana.walking ? Math.abs(Math.sin(walkPhase)) * 3 : Math.sin(state.time * 1.4) * 1;
  ctx.save();
  ctx.translate(lana.x, GROUND_Y + 2 - bob);
  ctx.scale(lana.facing, 1);
  // Teal coat, red scarf, dark bun: she reads by silhouette.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-19, -44, 0, -48);
  ctx.quadraticCurveTo(19, -44, 16, 0);
  ctx.closePath();
  ctx.fill();
  // Legs, stepping when she walks.
  ctx.strokeStyle = '#2c2340';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const stepA = lana.walking ? Math.sin(walkPhase) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(-5, -2);
  ctx.lineTo(-5 + stepA, 0);
  ctx.moveTo(5, -2);
  ctx.lineTo(5 - stepA, 0);
  ctx.stroke();
  // Head and bun.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -58, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1e18';
  ctx.beginPath();
  ctx.arc(-2, -62, 11, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-11, -68, 5, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = '#c93a3a';
  ctx.fillRect(-12, -50, 24, 7);
  const flutter = Math.sin(state.time * 3) * 4;
  ctx.beginPath();
  ctx.moveTo(-10, -46);
  ctx.lineTo(-26 - flutter, -40);
  ctx.lineTo(-10, -42);
  ctx.closePath();
  ctx.fill();
  // Satchel at her hip.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(10, -30, 12, 14);
  ctx.restore();
  // Soft shadow.
  ctx.fillStyle = 'rgba(20, 12, 8, 0.35)';
  ctx.beginPath();
  ctx.ellipse(lana.x, GROUND_Y + 4, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawGulls(ctx, state) {
  ctx.save();
  ctx.strokeStyle = '#2c2340';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const g of state.gulls) {
    const x = ((g.x + state.time * 14 * g.speed * 10) % 1400) - 60;
    const y = g.y + Math.sin(state.time * 0.8 + g.phase) * 12;
    const flap = Math.sin(state.time * 6 + g.phase) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - flap);
    ctx.quadraticCurveTo(x, y + 3, x, y);
    ctx.quadraticCurveTo(x, y + 3, x + 12, y - flap);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFerry(ctx, state) {
  // The night ferry: far off at first, it rounds the reef and comes in
  // once the lantern burns. Its progress follows the ferry clock.
  const progress = state.flags.lit
    ? Math.min(1, 1 - state.ferryLeft / 12)
    : Math.max(0, 1 - state.ferryLeft / FERRY_SECONDS) * 0.25;
  if (progress <= 0.02 && !state.flags.lit) {
    // Only its lights, far out on the water.
    ctx.fillStyle = 'rgba(255, 220, 130, 0.9)';
    ctx.beginPath();
    ctx.arc(1180, 340, 3, 0, Math.PI * 2);
    ctx.arc(1200, 344, 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const x = 1250 - progress * 620;
  const y = 350 + progress * 30;
  const s = 0.55 + progress * 0.45;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Hull.
  ctx.fillStyle = '#1e2a3a';
  ctx.beginPath();
  ctx.moveTo(-90, 0);
  ctx.lineTo(90, 0);
  ctx.lineTo(70, 26);
  ctx.lineTo(-70, 26);
  ctx.closePath();
  ctx.fill();
  // Lit windows.
  ctx.fillStyle = '#ffd76a';
  for (let i = -3; i <= 3; i += 1) ctx.fillRect(i * 22 - 7, -22, 14, 12);
  // Cabin and funnel.
  ctx.fillStyle = '#f2f2ea';
  ctx.fillRect(-70, -34, 140, 16);
  ctx.fillStyle = '#c93a3a';
  ctx.fillRect(40, -58, 18, 26);
  // Bow light.
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(92, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Wake.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 90 * s, y + 26 * s);
  ctx.lineTo(x + 170 * s, y + 40 * s);
  ctx.moveTo(x + 90 * s, y + 26 * s);
  ctx.lineTo(x + 150 * s, y + 12 * s);
  ctx.stroke();
}

function drawMist(ctx, state) {
  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    const y = 340 + i * 48;
    const x = ((state.time * 10 * (i + 1)) % 900) - 200;
    const g = ctx.createLinearGradient(x, 0, x + 700, 0);
    g.addColorStop(0, 'rgba(220, 210, 230, 0)');
    g.addColorStop(0.5, `rgba(220, 210, 230, ${0.10 - i * 0.02})`);
    g.addColorStop(1, 'rgba(220, 210, 230, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, 700, 46);
  }
  ctx.restore();
}

function drawParticles(ctx, state) {
  ctx.save();
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawTopBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 32, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, 46);
  ctx.fillStyle = '#f5e6c8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Lantern of Pulau Kabut', 18, 24);
  // Ferry clock.
  const left = Math.max(0, Math.ceil(state.ferryLeft));
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');
  const urgent = left <= 60 && !state.flags.lit;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = urgent ? '#ff9a6a' : '#ffd76a';
  ctx.fillText(state.screen === 'won' ? 'The ferry is here!' : `Night ferry in ${mm}:${ss}`, 640, 24);
  // Objective, right.
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#d8c9a8';
  const obj = state.objective || '';
  ctx.fillText(obj.length > 52 ? obj.slice(0, 52) + '\u2026' : obj, 1262, 24);
  ctx.restore();
}

function drawDialogueBox(ctx, dialogue) {
  const box = { x: 24, y: 600, w: 1232, h: 100 };
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 32, 0.88)';
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(dialogue.speaker, box.x + 20, box.y + 12);
  ctx.fillStyle = '#f5e6c8';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, visibleText(dialogue), box.x + 20, box.y + 36, box.w - 40, 24);
  if (!dialogue.typing) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('\u25bc click to continue', box.x + box.w - 16, box.y + box.h - 20);
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawTitle(ctx, state, dialogue) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 32, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, 600);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The Lantern of', 640, 210);
  ctx.fillText('Pulau Kabut', 640, 272);
  ctx.fillStyle = '#f5e6c8';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('A point-and-click tale of one dark lantern, one old fisherman,', 640, 330);
  ctx.fillText('and a ferry that will not wait for the light.', 640, 360);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px Georgia, serif';
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 2.5);
  ctx.globalAlpha = pulse;
  ctx.fillText('Click anywhere to begin', 640, 440);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#d8c9a8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse to look and click \u00b7 Tab cycles the hotspots \u00b7 1, 2, 3 take an object in hand \u00b7 R restarts', 640, 500);
  ctx.restore();
  drawDialogueBox(ctx, dialogue);
}

function drawEndCard(ctx, state, dialogue, won) {
  ctx.save();
  ctx.fillStyle = won ? 'rgba(20, 30, 14, 0.55)' : 'rgba(20, 12, 32, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, 600);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#ffe9a8' : '#d8c9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(won ? 'The Light Is Back' : 'The Ferry Passed By', 640, 250);
  ctx.fillStyle = '#f5e6c8';
  ctx.font = 'italic 19px Georgia, serif';
  if (won) {
    ctx.fillText('Lana lit the lantern, and the night ferry came home.', 640, 310);
    ctx.fillText('Pak Darma is already telling the gulls it was all his idea.', 640, 342);
  } else {
    ctx.fillText('The ferry\u2019s lights slid past into the fog, unseeing.', 640, 310);
    ctx.fillText('The lantern waits. The keeper tries again.', 640, 342);
  }
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Press R to play again', 640, 420);
  ctx.restore();
  drawDialogueBox(ctx, dialogue);
}

export function render(ctx, state, dialogue) {
  ctx.save();
  // Letterbox the 1280x800 world into the window.
  const canvas = ctx.canvas;
  const s = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  const ox = (canvas.width - VIEW.width * s) / 2;
  const oy = (canvas.height - VIEW.height * s) / 2;
  ctx.setTransform(s, 0, 0, s, ox, oy);
  ctx.fillStyle = '#1a1426';
  ctx.fillRect(-ox / s - 1, -oy / s - 1, VIEW.width + ox / s * 2 + 2, VIEW.height + oy / s * 2 + 2);

  drawSky(ctx, state);
  drawSea(ctx, state);
  drawFerry(ctx, state);
  drawGulls(ctx, state);
  drawJetty(ctx);
  drawHut(ctx, state);
  drawDarma(ctx, state);
  drawLantern(ctx, state);
  drawChest(ctx, state);
  drawMist(ctx, state);
  drawLana(ctx, state);
  drawParticles(ctx, state);

  if (state.screen === 'play') drawHotspots(ctx, state, state.time);
  drawTopBar(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state, dialogue);
  else if (state.screen === 'won') drawEndCard(ctx, state, dialogue, true);
  else if (state.screen === 'lost') drawEndCard(ctx, state, dialogue, false);
  else drawDialogueBox(ctx, dialogue);
  drawStrip(ctx, state);

  // Hover hint, following the cursor. The hint answers the state of the
  // spot: a lit lantern and an open chest say so.
  if (state.hover && state.screen === 'play') {
    const h = HOTSPOTS.find((x) => x.id === state.hover);
    const p = state.mousePos;
    if (h && p) {
      const hint = h.id === 'lantern'
        ? (state.flags.lit ? 'Burning bright — the ferry can see us.' : state.flags.oiled ? 'Oiled, waiting for a spark.' : h.hint)
        : h.id === 'chest' && state.flags.chestOpen ? 'Open — salt and low tide.' : h.hint;
      ctx.save();
      ctx.font = 'italic 14px Georgia, serif';
      const w = ctx.measureText(hint).width + 20;
      ctx.fillStyle = 'rgba(20, 14, 32, 0.9)';
      roundRect(ctx, Math.min(p.x + 14, VIEW.width - w - 8), p.y + 16, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#f5e6c8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(hint, Math.min(p.x + 24, VIEW.width - w + 2), p.y + 29);
      ctx.restore();
    }
  }
  ctx.restore();
}
