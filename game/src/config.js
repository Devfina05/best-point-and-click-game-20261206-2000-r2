// The Lantern of Pulau Kabut — tuning, places and words.
// One file holds every number and line of dialogue so the rest of the game
// can stay about behaviour: what is where, what it says, and what it costs.

export const VIEW = { width: 1280, height: 800 };
export const FERRY_SECONDS = 240;
export const WALK_SPEED = 260;

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Warm from Lana\u2019s pocket. It opens the tide chest.' },
  oil: { id: 'oil', name: 'Oil Flask', blurb: 'Lamp oil, stoppered tight. The wick drinks it.' },
  flint: { id: 'flint', name: 'Flint Striker', blurb: 'Pak Darma\u2019s old striker. Steel kisses flint.' },
};

export const HOTSPOTS = [
  {
    id: 'lantern', name: 'The Great Lantern',
    x: 838, y: 190, w: 128, h: 300,
    ringX: 902, ringY: 280, labelX: 902, labelY: 172,
    hint: 'Dark, and the ferry is coming.',
  },
  {
    id: 'darma', name: 'Pak Darma',
    x: 238, y: 330, w: 132, h: 170,
    ringX: 304, ringY: 400, labelX: 304, labelY: 320,
    hint: 'The old fisherman knows this jetty.',
  },
  {
    id: 'chest', name: 'The Tide Chest',
    x: 1032, y: 490, w: 168, h: 90,
    ringX: 1116, ringY: 520, labelX: 1116, labelY: 476,
    hint: 'Salt-swollen, locked tight.',
  },
];

// Where Lana stands to work on each hotspot.
export const WORK_SPOTS = { lantern: 812, darma: 430, chest: 1000 };
export const GROUND_Y = 560;

export const LINES = {
  intro: 'Dusk settles over Pulau Kabut. The night ferry comes in four minutes \u2014 and the great lantern is dark.',
  darmaFirst: 'Pak Darma: \u201cLana! The wick is dry as old rope. Oil it first, then strike the flint. My striker sleeps in the tide chest \u2014 your brass key opens it.\u201d',
  darmaAfterChest: 'Pak Darma: \u201cThere\u2019s my old striker! Oil the wick, then spark it. The ferry won\u2019t wait, child.\u201d',
  darmaAfterOil: 'Pak Darma: \u201cThe wick drinks the oil. Now the spark \u2014 quick, before the mist thickens!\u201d',
  darmaAfterLit: 'Pak Darma: \u201cShe burns! Look at her shine, Lana. The ferry will see us from the far reef.\u201d',
  darmaRepeat: 'Pak Darma: \u201cOil, then spark. You know the way of it now, keeper.\u201d',
  chestLocked: 'Locked tight. The brass key in my pocket should fit \u2014 the tide chest has never refused it.',
  chestOpen: 'The lid groans open. Inside, wrapped in oilcloth: Pak Darma\u2019s flint striker.',
  chestEmpty: 'Empty now, but for salt and the smell of low tide.',
  oilLantern: 'I tip the flask. The wick darkens as it drinks the oil.',
  oilLanternAgain: 'The wick is already oiled and waiting for a spark.',
  flintDry: 'A spark dies on the dry wick. It needs oil first \u2014 Pak Darma said so.',
  flintLit: 'Steel kisses flint \u2014 a spark catches! The great lantern blooms gold over the jetty.',
  lanternLitAlready: 'The lantern burns bright. Its light reaches all the way to the far reef.',
  lanternDark: 'The great lantern stands dark. Its glass is cold, its wick dry. It needs oil, then a spark.',
  keyOnLantern: 'The lantern needs no key. It needs oil, then a spark.',
  keyOnDarma: 'Pak Darma chuckles. \u201cKeep your key, child. The chest is the only lock on this jetty.\u201d',
  oilOnDarma: 'Pak Darma waves the flask away. \u201cSave it for the wick, Lana!\u201d',
  oilOnChest: 'Oil would only make the old chest slipperier. The key is the way in.',
  flintOnDarma: '\u201cCareful with that,\u201d Pak Darma says, stepping back with a grin.',
  flintOnChest: 'The chest is already open. The striker has done its work here.',
  keyOnChestDone: 'The chest stands open. Nothing left inside but salt.',
  useNothing: 'I should pick something from my satchel first.',
  walkTo: 'Lana picks her way along the jetty planks.',
  win: 'The ferry\u2019s horn rolls across the water. \u201cLana of Pulau Kabut \u2014 the light is back!\u201d The night ferry turns toward home.',
  lose: 'The ferry\u2019s lights slide past into the fog, unseeing. The lantern stays dark\u2026 Press R to try again.',
  ferryNear: 'A horn, far off: the ferry is rounding the reef. Hurry, keeper!',
  ferryClose: 'The ferry\u2019s lights are close now. The lantern must burn!',
};

export const OBJECTIVES = {
  start: 'Relight the great lantern before the ferry arrives.',
  talked: 'Open the tide chest with the brass key.',
  flint: 'Oil the lantern wick, then strike the flint.',
  oiled: 'Strike the flint \u2014 light the lantern!',
  lit: 'The lantern burns. Welcome the ferry home.',
  won: 'The night ferry is coming home.',
};
