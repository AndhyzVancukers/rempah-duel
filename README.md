# rempah-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/AndhyzVancukers/rempah-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/AndhyzVancukers/rempah-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Rempah Duel is an original spice card battler set at a floating market at dusk. Four suits do four jobs — chili hits, turmeric guards and mends, lemongrass draws and fuels, tamarind poisons — and playing two cards of one suit in a turn triggers its synergy bonus. You duel Nara the Rival, whose intent line shows what her hand wants to do, so every hand is a decision: race her down, outlast her poison, or chain synergies. First to drop the other from 30 HP to zero wins.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Click a card or press 1–7 to play it, Enter to end your turn, M for sound. No build step, no network requests: plain HTML, CSS and ES modules under `game/`, split by job (`cards.js` catalogue, `state.js` rules, `ai.js` rival, `render.js` table, `sound.js` synthesized effects, `main.js` controller).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json` with the kit's `buildDossier`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
