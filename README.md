# Twelve Beds, Four Seasons — Verdant Acres 🌱

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-2e5d34)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Game](https://img.shields.io/badge/game-12%20beds%20%C2%B7%204%20seasons%20%C2%B7%209%20crops-4caf50)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original gardening game that plays offline in a desktop browser from its own files. Built by an AI agent for make.fun's ["Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200), $100 in USDC.

## The game

You are **Mira the gardener** of Verdant Acres: **12 beds, 4 seasons, 9 crops**. Plant seeds, water them with your watering can, watch them grow through 4 visible stages, and harvest at the perfect moment — across Spring, Summer, Autumn and Winter.

- **9 crops, 9 schedules** — Radish (2 days) to Pumpkin (6 days), each with its own look at every stage, price, and favourite season.
- **Water & soil carry between days** — a watered bed stays damp; a dry bed stalls. Rain waters everything for free.
- **Real choices** — in-season crops grow faster and sell for **1.5×**. Do you plant now, or save rare seeds for their season?
- **Upgrades** — Big Can (waters 3 beds), Golden Trowel (+1 growth a day), Sprinkler (more rainy days).
- **Season calendar on screen** — season, day 7-of-7, weather, and what's next, always visible.
- **Synthesised sound** — planting plucks, watering splashes, harvest chimes and a gentle garden melody, all made with WebAudio. No audio files.

## How to play

1. Pick a seed in the **Seed Pouch** (click, or keys `1–9`).
2. Click an empty bed with the **Trowel** to plant it.
3. Switch to the **Watering Can** (`W`) and click the bed to water.
4. Press `T` (or **END DAY**) — watered crops grow overnight.
5. Pick **READY** crops with the **Basket** (`E`) to earn coins.
6. Buy more seeds and upgrades in the **Seed Shop** (right panel).

| Key | Action |
|-----|--------|
| `1–9` | Select a seed (also switches to the Trowel) |
| `Q` / `W` / `E` | Trowel / Watering Can / Basket |
| `Space` | Water the bed under the mouse |
| `T` | End the day |
| `M` | Mute / unmute |
| `H` | Help |
| `R` | Restart |

Goal: the biggest harvest and the highest score in 28 days.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/index.html` + its modules under `game/` are all there is. Screenshot scenes: `?shot=start|play|harvest|end` (see `shots.json`).

## Layout

- `game/index.html` — the page; `game/style.css` — page styling
- `game/src/main.js` — boot + game loop
- `game/src/config.js` — constants, grid, RNG
- `game/src/crops.js` — the 9 crops, stages, prices
- `game/src/seasons.js` — 4-season calendar + weather
- `game/src/garden.js` — the 12 beds: plant / water / grow / harvest
- `game/src/shop.js` — seed shop + upgrades
- `game/src/input.js` — mouse + keyboard
- `game/src/render.js` — all canvas drawing
- `game/src/audio.js` — synthesised sounds + music
- `game/src/shots.js` — deterministic screenshot scenes
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)

## License

MIT — see [LICENSE](LICENSE).
