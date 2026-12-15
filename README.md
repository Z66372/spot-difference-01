# Twin Lanterns

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Z66372/spot-difference-01/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Z66372/spot-difference-01/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A complete, original spot-the-difference game that runs offline in a desktop
browser from static files. Built for the make.fun bounty "Make the best spot
the difference game".

Two near-identical pictures hang side by side — the Original and the Twin —
and a handful of sneaky differences hide between them: a market cat that
slips away, a lighthouse that changes its stripes, a sunflower that turns
pink, an owl that falls asleep. Ring every difference before the lanterns
burn down. Wrong taps burn 5 seconds, streaks pay bonus points, and each
hunt gives you three hints and a magnifier for the really small changes.

Six hand-drawn scenes (all art is original canvas drawing, no image assets):
The Night Market Twins, Harbour at Dusk, The Glasshouse, Alpine Tea Terrace,
Caravan Oasis and Festival Observatory — 42 differences in all, with later
scenes hiding smaller changes. A level map tracks stars, best scores and
unlocks in localStorage; every sound is synthesized with WebAudio, and the
find chime climbs a pentatonic ladder as your streak grows.

## Play

Serve the folder and open the game, e.g. `node serve.ts` then
http://localhost:8080 (or any static server pointed at `game/`).

Controls: click either picture to mark a difference. Arrow keys / WASD move
the reticle (mirrored on both pictures), Enter or Space marks, Tab switches
sides, H spends a hint, Z toggles the magnifier, P or Esc pauses, R restarts
the level, M mutes. On the map, number keys 1–6 pick a scene.

## Layout

- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `game/src/config.js` — layout, tuning, palette.
- `game/src/art.js` — deterministic drawing helpers (lanterns, pines, birds…).
- `game/src/scenes.js` — the six twin pictures; each difference is a named
  toggle inside one draw function run twice, so the panels can never drift.
- `game/src/state.js` — game state, level flow, saved progress.
- `game/src/render.js` — HUD, twin panels, markers, title, map, end cards.
- `game/src/main.js` — loop, mouse + keyboard input, player actions.
- `game/src/audio.js` — synthesized sound effects. `shots.js` — staged
  screenshot states of the real game (`?shot=cover|harbor|map|victory`).
