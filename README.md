# turkey-run-game-01-entry-v2

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ferdizi/turkey-run-game-01-entry-v2/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ferdizi/turkey-run-game-01-entry-v2/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Dash II — Toby's Last Thanksgiving. Toby the Turkey runs for his life
from the farmer, from the golden farmyard through the dusk barnyard and the
burning kitchen into the deep forest. Jump, double-jump, slide, dash and kick
up a Dust Cloak to lose the farmer's trail — and hide in the haystacks when
he gets too close.

## What is new in v2

- Four stages with their own worlds, palettes and hazards — fences and beams
  in the farmyard, spinning knives in the barnyard, ovens and falling knives
  in the kitchen, rolling pumpkins in the forest.
- A farmer who visibly hunts: SEARCH ("?"), CHASE ("!") and a CORNER lunge,
  with a threat meter in the HUD.
- Corn Combo multiplier (up to ×5), golden corn, and Golden Feathers that
  grant a triple jump.
- Bigger, more readable art: a large turkey, a large farmer always in frame,
  parallax scenery, dust and feather particles, screen shake, and a kitchen
  play shot that shows the game at its busiest.

## Fair by design

- Slide under beams and spinning knives; jump fences, ovens, pumpkins and
  landed knives. A falling knife always lands just past Toby's nose, so a
  player who keeps running is safe — then it sits as a blade to jump.
- Reactions are timed, not spaced: the same jump window works at farmyard
  speed and at forest speed, so the game never punishes the player for the
  stage getting faster.
- The farmer is a visible health bar: stumbles let him close in, running
  clean pulls away again, and a cloak or a haystack hide pushes him back.
- The run is winnable: a headless autopilot playtest escapes the full
  1,500 m run (farmyard → barnyard → kitchen → forest) with a life to spare.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080/game/index.html in desktop Chrome. Space /
click to jump (twice for a double jump), ↓ to slide, Shift to dash, C for the
Dust Cloak, P to pause, M to mute.

---

<sub>Entered on [make.fun](https://make.fun/?ref=qgr0hfw9&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
