# sevengacha451/point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sevengacha451/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sevengacha451/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**THE LAST LIGHT OF GULLWICK — Relight the lamp before the Merryweather reaches the rocks.** You are Wren, the lamp-lighter of Gullwick, a foggy harbour town. The lighthouse has gone dark on the night the tide-ship is due. Talk to Old Bram, find the whale oil, fill the great lamp and strike the match — before the ship finds the rocks instead of the harbour.

Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome. No build step, no network: `game/` is plain static files, all art drawn on canvas, all sound synthesized with WebAudio.

## How to play

- **Mouse** — move over the scene: anything that glints answers back. Click a hotspot to look, talk, open, read or pet.
- **Click an inventory item, then click where it belongs** — the oil goes in the lamp; the match lights it.
- **Old Bram remembers what you did** — his lines change as the lamp's story advances.
- **M** — mute. **Esc** — close a dialogue.
- **Win** by lighting the great lamp so the Merryweather turns for home.

## Structure

- `game/index.html` — the page; everything else is ES modules under `game/src/`.
- `game/src/config.js` — constants, palette, scene layout, hotspot table.
- `game/src/random.js` — seeded RNG (mulberry32) for a reproducible sky.
- `game/src/state.js` — the single game-state object: flags, inventory, dialogue, stages.
- `game/src/world.js` — the story: dialogue trees, hotspot actions, the puzzle chain.
- `game/src/render.js` — all canvas drawing: dusk scene, characters, dialogue, inventory, screens.
- `game/src/input.js` — pointer input: hover, cursor, click dispatch.
- `game/src/audio.js` — synthesized WebAudio sound effects.
- `game/src/shots.js` — staged screenshot scenes (`?shot=start|play|light|win&seed=N`).
- `game/src/main.js` — entry point and frame loop.
- `main.ts` — the make.fun hand-in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.

## Screenshots

Staged with `?shot=` scenes from the game's own code, rendered in a real browser: `1-play.jpg` (cover: mid-game — Bram speaking, both inventory objects, lantern under the cursor), `2-start.jpg` (title over the dusk scene), `3-light.jpg` (the lamp lit, beam sweeping), `4-win.jpg` (the Merryweather turns for home).

---

<sub>Entered on [make.fun](https://make.fun/?ref=6n1w52gy&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
