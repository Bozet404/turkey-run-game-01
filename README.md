# Gobble Run — Escape the Farm

A turkey escape game for make.fun `turkey-run-game-01`. You are the turkey.
Thanksgiving is coming, the farmer is behind you, and the forest gate is
1200 m away. Jump the fences, slide under the carving knives, dodge the
brick oven — and don't become dinner.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no assets: all art is drawn on
a canvas and all sounds are synthesized with WebAudio.

- **SPACE / W / ↑** — jump (press again mid-air for a double jump)
- **S / ↓** — slide under low-hanging knives
- **← / →** — ease off or push the pace
- **P** — pause, **M** — sound on/off, **Enter** — start / restart
- Mouse: every menu button is clickable.

Three hearts. Every stumble costs one and the farmer gains on you. Corn
is +10, a golden feather is +50. Reach 1200 m and you escape.

## Layout

- `game/index.html` — page shell and canvas
- `game/src/config.js` — tuning constants and stage definitions
- `game/src/rng.js` — deterministic random source (fixed seeds for screenshots)
- `game/src/audio.js` — synthesized sounds (WebAudio, no files)
- `game/src/input.js` — keyboard and mouse
- `game/src/turkey.js` — the turkey: physics and drawing
- `game/src/farmer.js` — the chasing farmer
- `game/src/world.js` — stages, obstacle patterns, pickups, collisions
- `game/src/render.js` — backgrounds, hazards, HUD and screens
- `game/src/main.js` — game loop, state machine, screenshot staging
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` with the kit library
- `vendor/makefun-game.ts` — the kit's game library, copied unchanged
- `screenshots/` — real renders of this game's own code

## License

MIT — see `LICENSE`.
