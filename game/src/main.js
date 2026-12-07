// The Lantern of Pulau Kabut — the game loop and the story.
// Owns the canvas, the frame timing and every rule: walking to a hotspot,
// using what Lana holds, what Pak Darma remembers, and the ferry clock.
// The scene, the dialogue and the satchel do the work it calls for.

import { VIEW, HOTSPOTS, WORK_SPOTS, GROUND_Y, WALK_SPEED, LINES, ITEMS } from './config.js';
import { createState, hasItem, addItem, objectiveFor, resetState } from './state.js';
import { createDialogue, say, sayLater, stepDialogue, clickDialogue } from './dialogue.js';
import { createInput, endFrame } from './input.js';
import { hotspotAt, cursorFor } from './hotspots.js';
import { slotAt, inStrip } from './inventory.js';
import { render } from './scene.js';
import { createAudio, unlockAudio, playClick, playStep, playPick, playUnlock, playPour, playSpark, playHorn, playGull, playSad, toggleMute } from './audio.js';

const DT = 1 / 60;

function spawnSparks(state, x, y, n) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 20,
      vx: (Math.random() - 0.5) * 40,
      vy: -30 - Math.random() * 50,
      r: 1.5 + Math.random() * 2.5,
      life: 0.7 + Math.random() * 0.5,
      maxLife: 1.2,
      color: Math.random() < 0.6 ? '#ffd76a' : '#ff9a3c',
    });
  }
  if (state.particles.length > 200) state.particles.splice(0, state.particles.length - 200);
}

function stepParticles(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

function walkLana(state, dt, audio) {
  const lana = state.lana;
  if (lana.targetX === null) {
    lana.walking = false;
    return;
  }
  const dx = lana.targetX - lana.x;
  if (Math.abs(dx) < 4) {
    lana.x = lana.targetX;
    lana.targetX = null;
    lana.walking = false;
    return;
  }
  lana.facing = dx > 0 ? 1 : -1;
  lana.walking = true;
  lana.x += Math.sign(dx) * WALK_SPEED * dt;
  if (Math.random() < dt * 6) playStep(audio);
}

// What happens when Lana reaches a hotspot she was sent to.
function arriveAt(state, dialogue, audio, hotspotId) {
  const flags = state.flags;
  if (hotspotId === 'darma') {
    state.darmaMemory.talks += 1;
    if (flags.lit) say(dialogue, 'Pak Darma', LINES.darmaAfterLit);
    else if (flags.oiled) say(dialogue, 'Pak Darma', LINES.darmaAfterOil);
    else if (flags.chestOpen) say(dialogue, 'Pak Darma', LINES.darmaAfterChest);
    else if (state.darmaMemory.talks > 1) say(dialogue, 'Pak Darma', LINES.darmaRepeat);
    else say(dialogue, 'Pak Darma', LINES.darmaFirst);
    flags.talked = true;
    if (Math.random() < 0.5) playGull(audio);
    return;
  }
  if (hotspotId === 'chest') {
    if (flags.chestOpen) {
      say(dialogue, 'Lana', LINES.chestEmpty);
      return;
    }
    if (state.selected === 'key' || state.pendingUse === 'key') {
      flags.chestOpen = true;
      addItem(state, 'flint');
      state.selected = null;
      state.pendingUse = null;
      say(dialogue, 'Lana', LINES.chestOpen);
      sayLater(dialogue, 'Pak Darma', LINES.darmaAfterChest);
      playUnlock(audio);
      spawnSparks(state, 1116, 590, 10);
      return;
    }
    say(dialogue, 'Lana', LINES.chestLocked);
    return;
  }
  if (hotspotId === 'lantern') {
    if (flags.lit) {
      say(dialogue, 'Lana', LINES.lanternLitAlready);
      return;
    }
    if (state.selected === 'oil' || state.pendingUse === 'oil') {
      if (flags.oiled) {
        say(dialogue, 'Lana', LINES.oilLanternAgain);
      } else {
        flags.oiled = true;
        state.selected = null;
        state.pendingUse = null;
        say(dialogue, 'Lana', LINES.oilLantern);
        playPour(audio);
      }
      return;
    }
    if (state.selected === 'flint' || state.pendingUse === 'flint') {
      if (!flags.oiled) {
        say(dialogue, 'Lana', LINES.flintDry);
        return;
      }
      flags.lit = true;
      state.selected = null;
      state.pendingUse = null;
      state.flash = 1;
      say(dialogue, 'Lana', LINES.flintLit);
      sayLater(dialogue, 'Pak Darma', LINES.darmaAfterLit);
      playSpark(audio);
      spawnSparks(state, 936, 330, 40);
      return;
    }
    if (state.selected === 'key') {
      say(dialogue, 'Lana', LINES.keyOnLantern);
      return;
    }
    say(dialogue, 'Lana', LINES.lanternDark);
    return;
  }
}

// Using an object on a hotspot Lana is already standing at, or on Darma
// from the satchel: the small refusals that make the puzzle story-shaped.
function useOnSpot(state, dialogue, audio, itemId, hotspotId) {
  if (hotspotId === 'darma') {
    if (itemId === 'key') say(dialogue, 'Lana', LINES.keyOnDarma);
    else if (itemId === 'oil') say(dialogue, 'Lana', LINES.oilOnDarma);
    else if (itemId === 'flint') say(dialogue, 'Lana', LINES.flintOnDarma);
    state.selected = null;
    return;
  }
  if (hotspotId === 'chest' && itemId !== 'key') {
    if (itemId === 'oil') say(dialogue, 'Lana', LINES.oilOnChest);
    else if (itemId === 'flint') say(dialogue, 'Lana', LINES.flintOnChest);
    state.selected = null;
    return;
  }
  if (hotspotId === 'chest' && itemId === 'key' && state.flags.chestOpen) {
    say(dialogue, 'Lana', LINES.keyOnChestDone);
    state.selected = null;
    return;
  }
  // The real uses walk Lana over and resolve on arrival.
  state.pendingUse = itemId;
  state.lana.targetX = WORK_SPOTS[hotspotId];
  state.arriveAt = hotspotId;
}

function sendLanaTo(state, dialogue, audio, hotspotId) {
  state.lana.targetX = WORK_SPOTS[hotspotId];
  state.arriveAt = hotspotId;
  if (Math.abs(state.lana.x - WORK_SPOTS[hotspotId]) < 30) {
    // Already there: answer at once.
    arriveAt(state, dialogue, audio, hotspotId);
  }
}

export function startGame() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const status = document.getElementById('status');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');

  let state = createState();
  const dialogue = createDialogue();
  const input = createInput(canvas);
  const audio = createAudio();
  say(dialogue, 'Lana', LINES.intro);
  state.objective = objectiveFor(state);

  // Screenshot states stage real play through the game's own rules.
  // (shots.js imports this module's helpers through the game object.)
  const game = { state, dialogue, input, audio, step, launch, arriveAt: (id) => arriveAt(state, dialogue, audio, id) };
  if (shot) {
    import('./shots.js').then((m) => {
      m.applyShot(shot, game);
      state.objective = objectiveFor(state);
    });
  }

  function launch() {
    if (state.screen !== 'title') return;
    state.screen = 'play';
    unlockAudio(audio);
    playClick(audio);
    say(dialogue, 'Lana', LINES.intro);
  }

  function restart() {
    state = resetState(state);
    game.state = state;
    state.objective = objectiveFor(state);
    say(dialogue, 'Lana', LINES.intro);
  }

  function win() {
    state.screen = 'won';
    state.flags.won = true;
    say(dialogue, 'Lana', LINES.win);
    playHorn(audio);
    spawnSparks(state, 936, 330, 30);
  }

  function lose() {
    state.screen = 'lost';
    say(dialogue, 'Lana', LINES.lose);
    playSad(audio);
  }

  function handleClick() {
    const c = input.click;
    if (!c) return;
    unlockAudio(audio);
    const { x, y } = c;

    if (state.screen === 'title') {
      launch();
      return;
    }
    if (state.screen === 'won' || state.screen === 'lost') {
      if (clickDialogue(dialogue)) return;
      return;
    }
    // The dialogue box eats clicks while it types or queues.
    if (y >= 600 && y < 700) {
      clickDialogue(dialogue);
      return;
    }
    // The satchel strip: pick an object up or put it back.
    if (inStrip(x, y)) {
      const slot = slotAt(state, x, y);
      if (slot >= 0) {
        const id = state.inventory[slot];
        state.selected = state.selected === id ? null : id;
        playPick(audio);
        status.textContent = state.selected ? `${ITEMS[state.selected].name} in hand.` : 'Satchel.';
      }
      return;
    }
    // A hotspot: walk over and use what is in hand, or just look.
    const h = hotspotAt(x, y);
    if (h) {
      playClick(audio);
      if (state.selected) useOnSpot(state, dialogue, audio, state.selected, h.id);
      else sendLanaTo(state, dialogue, audio, h.id);
      return;
    }
    // Open ground: walk there.
    state.lana.targetX = Math.max(60, Math.min(1220, x));
    state.arriveAt = null;
    state.pendingUse = null;
  }

  function handleKeys() {
    for (const code of input.pressed) {
      if (code === 'KeyR') {
        restart();
        continue;
      }
      if (code === 'KeyM') {
        toggleMute(audio);
        continue;
      }
      if (state.screen === 'title' && (code === 'Enter' || code === 'Space')) {
        launch();
        continue;
      }
      if (state.screen !== 'play') continue;
      if (code === 'Tab') {
        // Cycle the three hotspots.
        const order = HOTSPOTS.map((h) => h.id);
        const i = order.indexOf(state.hover);
        state.hover = order[(i + 1) % order.length];
        continue;
      }
      if (code === 'Enter' || code === 'Space') {
        if (state.hover) {
          if (state.selected) useOnSpot(state, dialogue, audio, state.selected, state.hover);
          else sendLanaTo(state, dialogue, audio, state.hover);
        } else if (!clickDialogue(dialogue)) {
          // Nothing hovered: finish the line.
        }
        continue;
      }
      if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
        const idx = Number(code.slice(-1)) - 1;
        if (idx < state.inventory.length) {
          const id = state.inventory[idx];
          state.selected = state.selected === id ? null : id;
          playPick(audio);
        }
        continue;
      }
      if (code === 'Escape') {
        state.selected = null;
        state.hover = null;
        continue;
      }
      if (code === 'KeyI') {
        state.selected = state.selected ? null : state.inventory[0];
        continue;
      }
    }
  }

  function step(dt) {
    state.time += dt;
    if (state.screen === 'play') {
      state.ferryLeft -= dt;
      if (!state.flags.lit && !state.ferryWarnedNear && state.ferryLeft <= 90) {
        state.ferryWarnedNear = true;
        sayLater(dialogue, 'Lana', LINES.ferryNear);
      }
      if (!state.flags.lit && !state.ferryWarnedClose && state.ferryLeft <= 45) {
        state.ferryWarnedClose = true;
        sayLater(dialogue, 'Lana', LINES.ferryClose);
      }
      if (state.ferryLeft <= 0) {
        if (state.flags.lit) win();
        else lose();
      }
      // The lit lantern hurries the ferry in: twelve seconds to the dock.
      if (state.flags.lit && state.ferryLeft > 12) state.ferryLeft = 12;
      if (state.flags.lit && state.ferryLeft <= 0.5 && state.screen === 'play') win();
    }
    walkLana(state, dt, audio);
    if (state.lana.targetX === null && state.arriveAt) {
      const at = state.arriveAt;
      state.arriveAt = null;
      arriveAt(state, dialogue, audio, at);
    }
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 1.5);
    stepParticles(state, dt);
    stepDialogue(dialogue, dt);
    state.objective = objectiveFor(state);
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  let last = performance.now();
  let lastMouse = null;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    handleKeys();
    handleClick();
    step(dt);
    // Hover follows the pointer, but a Tab-cycled hotspot holds until the
    // pointer moves again.
    const p = { x: input.mouse.x, y: input.mouse.y };
    state.mousePos = p;
    const moved = !lastMouse || lastMouse.x !== p.x || lastMouse.y !== p.y;
    lastMouse = p;
    if (moved) {
      const h = state.screen === 'play' && input.mouse.inside ? hotspotAt(p.x, p.y) : null;
      state.hover = h ? h.id : null;
    }
    state.hoverItem = inStrip(p.x, p.y) ? slotAt(state, p.x, p.y) : -1;
    if (state.hoverItem === -1) state.hoverItem = null;
    canvas.style.cursor = cursorFor(state);
    render(ctx, state, dialogue);
    endFrame(input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

startGame();
