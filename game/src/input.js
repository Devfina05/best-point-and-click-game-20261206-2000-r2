// The Lantern of Pulau Kabut — keyboard and mouse.
// The canvas is scaled to the window; this module converts every pointer
// position back into the game's 1280x800 world and hands the game clean
// events: where the pointer is, what was clicked, which key was pressed.

import { VIEW } from './config.js';

export function createInput(canvas) {
  const input = {
    mouse: { x: VIEW.width / 2, y: VIEW.height / 2, inside: false },
    click: null, // {x, y} set once per pointerdown, cleared each frame
    keys: new Set(),
    pressed: [], // key codes pressed since last frame
    scale: 1,
    offsetX: 0,
    offsetY: 0,
  };

  function toWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - input.offsetX) / input.scale,
      y: (clientY - rect.top - input.offsetY) / input.scale,
    };
  }

  function fit() {
    const rect = canvas.getBoundingClientRect();
    const s = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    input.scale = s;
    input.offsetX = (rect.width - VIEW.width * s) / 2;
    input.offsetY = (rect.height - VIEW.height * s) / 2;
  }

  canvas.addEventListener('pointermove', (e) => {
    fit();
    const p = toWorld(e.clientX, e.clientY);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', () => { input.mouse.inside = false; });
  canvas.addEventListener('pointerdown', (e) => {
    fit();
    const p = toWorld(e.clientX, e.clientY);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.click = { x: p.x, y: p.y };
    e.preventDefault();
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys.add(e.code);
    input.pressed.push(e.code);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => { input.keys.delete(e.code); });
  window.addEventListener('resize', fit);
  fit();
  return input;
}

export function endFrame(input) {
  input.click = null;
  input.pressed.length = 0;
}

// World position of the pointer, or null when it is outside the canvas.
export function pointerWorld(input) {
  if (!input.mouse.inside) return null;
  return { x: input.mouse.x, y: input.mouse.y };
}
