# Ember Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/pranatakripto95/ember-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/pranatakripto95/ember-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original gardening game for the make.fun best-gardening-game bounty. Play it in the [best-gardening-game-20261201-2200 bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

**Mira the gardener** tends a hillside plot through **four seasons (28 days)**.
Plant six original crops — Ember Tomato, Sun Corn, Star Carrot, Moon Melon,
Frost Berry and Glow Pumpkin — each with its own season, grow time and price.
Water them with the **watering can in hand**, clear weeds, chase pests with
bug spray, and harvest at the perfect moment. Rain waters for free, heatwaves
dry the soil fast, and the **season calendar** shows every day of the year.
Sell the harvest at the market, buy more seeds, finish quests, and earn your
star rating when the year ends.

- 24 beds with crops at **4 visible growth stages** (sprout → leafy → budding → ripe)
- **Seed + harvest inventories**, coins, quests, weather forecast, pond refills
- Keyboard + mouse: **1–4** tools, **Q–Y** seeds, **Space** use tool, **E** harvest,
  **S** sell all, **B** buy seeds, **N** next day, **H** help, **M** mute
- All art is drawn in code on canvas; all sound and music is synthesized live
  with WebAudio. No network requests, no downloaded assets.

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No build step.

## Screenshots

The four screenshots in `screenshots/` are real renders of this game's own
code in a headless browser, staged with `?shot=cover|harvest|winter|over` —
the tableaus are built from the game's world state and drawn by its renderer.

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
