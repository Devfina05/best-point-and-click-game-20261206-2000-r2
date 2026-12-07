// The Lantern of Pulau Kabut — game state.
// One plain object holds everything the story can change: what Lana
// carries, what she has done, what Pak Darma remembers, and how much time
// the ferry gives her. Nothing here draws or listens; it only remembers.

import { FERRY_SECONDS, GROUND_Y, ITEMS } from './config.js';

export function createState() {
  return {
    screen: 'title', // title | play | won | lost
    time: 0,
    ferryLeft: FERRY_SECONDS,
    ferryWarnedNear: false,
    ferryWarnedClose: false,
    lana: { x: 640, y: GROUND_Y, targetX: null, facing: 1, walking: false, bob: 0 },
    inventory: [ITEMS.key.id, ITEMS.oil.id],
    selected: null, // id of the satchel item in hand, or null
    flags: {
      talked: false,
      chestOpen: false,
      oiled: false,
      lit: false,
      won: false,
    },
    // Pak Darma remembers: how many times Lana has spoken to him, and what
    // she had already done each time. His lines read that memory.
    darmaMemory: { talks: 0, sawChestOpen: false, sawOil: false },
    hover: null, // hotspot id under the cursor, or null
    hoverItem: null, // inventory slot under the cursor, or null
    mousePos: null,
    pendingUse: null, // item id Lana is carrying to a hotspot
    arriveAt: null, // hotspot id to resolve when Lana arrives
    flash: 0, // lantern-light flash, 0..1
    particles: [],
    gulls: [
      { x: 180, y: 150, phase: 0.0, speed: 0.21 },
      { x: 420, y: 110, phase: 2.1, speed: 0.16 },
      { x: 980, y: 130, phase: 4.0, speed: 0.19 },
    ],
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function objectiveFor(state) {
  if (state.screen === 'won') return 'The night ferry is coming home.';
  if (state.flags.lit) return 'The lantern burns. Welcome the ferry home.';
  if (state.flags.oiled) return 'Strike the flint \u2014 light the lantern!';
  if (state.flags.chestOpen) return 'Oil the lantern wick, then strike the flint.';
  if (state.flags.talked) return 'Open the tide chest with the brass key.';
  return 'Relight the great lantern before the ferry arrives.';
}

export function resetState(state) {
  const fresh = createState();
  fresh.screen = 'play';
  return fresh;
}
