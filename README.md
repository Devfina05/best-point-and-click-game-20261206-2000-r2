# The Lantern of Pulau Kabut — a point-and-click adventure

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Devfina05/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Devfina05/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Dusk settles over Pulau Kabut, a misty island ferry jetty. The night ferry comes in four minutes — and the great lantern is dark. Play **Lana**, the young lantern-keeper's apprentice: talk to old fisherman **Pak Darma**, who remembers everything you have done; open the tide chest with your brass key; oil the wick; strike the flint — and bring the light back before the ferry passes by unseen.

Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC, top 50 share.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests: `game/` is plain static files, every sound is synthesized in code, and every picture is painted by the game itself.

## How it plays

- **A painted scene with a character** — the jetty at dusk: sea glitter, a thatched hut with a lamplit window, the great lantern on its post, and Lana in her teal coat and red scarf, walking the planks where you click.
- **Three hotspots that look usable** — the Great Lantern, Pak Darma, and the Tide Chest, each with a pulsing golden ring, a name chip, and a hint under the cursor.
- **A dialogue line, always** — a typewriter dialogue box at the foot of the scene carries the story: Darma's advice, Lana's thoughts, and the ferry's warnings.
- **An inventory strip with two objects** — the Brass Key and the Oil Flask in Lana's satchel (a third, the Flint Striker, waits in the tide chest). Click an object to take it in hand, then click a hotspot to use it there.
- **A puzzle solved from the story, not by combining everything** — oil before spark, key before chest, and every wrong use earns a story answer, not a shrug. Pak Darma's lines change with what you have already done.
- **A ferry clock with teeth** — four minutes on the clock, warnings at 90 and 45 seconds, and a lit lantern that hurries the ferry home. Light it late and the ferry slides past into the fog.

**Controls:** mouse to look and click · Tab cycles hotspots · Enter uses · 1, 2, 3 take an object in hand · I toggles the satchel · R restarts · M mutes.

## Layout

- `game/index.html` — the page; `game/src/main.js` — the loop and the story rules
- `game/src/config.js` — tuning, places and every line of dialogue; `game/src/state.js` — what the story remembers
- `game/src/scene.js` — everything painted; `game/src/hotspots.js` — the three usable spots
- `game/src/dialogue.js` — the typewriter dialogue box; `game/src/inventory.js` — the satchel strip
- `game/src/audio.js` — synthesized sounds (sea, clicks, spark, ferry horn); `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — screenshot states (`?shot=...`), each real play staged through the game's own rules
- `main.ts` — hands the game in (Node 22, standard library only)

## Screenshots

`shots.json` lists the four screenshots in `screenshots/`, each a real render of the game's own code: the jetty at dusk with the lantern dark, the tide chest opened with the flint found, the lantern lit as the ferry rounds the reef, and the ferry home with the light back.
