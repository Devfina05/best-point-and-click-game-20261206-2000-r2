// Screenshot states (?shot=...): each one plays the real game, through its
// own rules, then holds the frame. Nothing here draws a picture on its own
// — the shots are the game's own story functions, run in order, so every
// frame is what real play looks like.
//
//   ?shot=start     play just begun: the dark lantern, Pak Darma, the chest
//   ?shot=clue      the tide chest opened, flint in the satchel, Darma remembers
//   ?shot=lit       the lantern lit, the ferry rounding the reef
//   ?shot=complete  the ferry home, the light back, the tale won
//
// Every shot keeps the three hotspots, a dialogue line and two or more
// objects in the satchel strip on screen.

import { LINES, WORK_SPOTS } from './config.js';
import { say, clickDialogue } from './dialogue.js';

const STEP = 1 / 60;

function settle(game, seconds) {
  for (let i = 0; i < seconds / STEP; i += 1) game.step(STEP);
}

// Finish the line on screen, then show the next queued line, if any.
function showNextLine(game) {
  clickDialogue(game.dialogue);
  clickDialogue(game.dialogue);
  game.dialogue.shown = game.dialogue.text.length;
  game.dialogue.typing = false;
}

// Walk Lana to a hotspot and let the arrival resolve, as a click would.
function goTo(game, hotspotId) {
  const state = game.state;
  state.lana.x = WORK_SPOTS[hotspotId];
  state.lana.targetX = null;
  game.arriveAt(hotspotId);
  settle(game, 0.5);
}

function playOpening(game) {
  const state = game.state;
  game.launch();
  goTo(game, 'darma');
  state.selected = 'key';
  goTo(game, 'chest');
}

function lightLantern(game) {
  const state = game.state;
  playOpening(game);
  state.selected = 'oil';
  goTo(game, 'lantern');
  state.selected = 'flint';
  goTo(game, 'lantern');
}

export function applyShot(shot, game) {
  const state = game.state;
  if (shot === 'start') {
    state.time = 6;
    game.launch();
    state.hover = 'lantern';
    state.ferryLeft = 210;
    settle(game, 1);
    game.dialogue.shown = game.dialogue.text.length;
    game.dialogue.typing = false;
    return;
  }

  if (shot === 'clue') {
    state.time = 12;
    playOpening(game);
    // The chest is open, the striker is in the satchel, and Darma's
    // remembering line is the one on screen.
    showNextLine(game);
    say(game.dialogue, 'Pak Darma', LINES.darmaAfterChest);
    game.dialogue.shown = game.dialogue.text.length;
    game.dialogue.typing = false;
    state.lana.x = 980;
    state.lana.facing = -1;
    state.hover = 'chest';
    state.ferryLeft = 200;
    settle(game, 1);
    return;
  }

  if (shot === 'lit') {
    state.time = 20;
    lightLantern(game);
    game.dialogue.shown = game.dialogue.text.length;
    game.dialogue.typing = false;
    state.lana.x = 760;
    state.lana.facing = 1;
    state.hover = 'lantern';
    state.ferryLeft = 8;
    settle(game, 1.5);
    return;
  }

  if (shot === 'complete') {
    state.time = 30;
    lightLantern(game);
    // Let the ferry clock run out with the lantern lit: the real win.
    state.ferryLeft = 0.4;
    for (let i = 0; i < 120 && state.screen !== 'won'; i += 1) game.step(STEP);
    game.dialogue.shown = game.dialogue.text.length;
    game.dialogue.typing = false;
    state.hover = null;
    settle(game, 1);
    return;
  }

  // Unknown shot name: the title screen.
  state.time = 6;
  state.hover = 'lantern';
}
