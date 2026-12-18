# Ember Duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/L200150013/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/L200150013/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A 1v1 card duel against the Keeper, built for the
[make.fun "Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000).

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step.

- You and the Keeper start at 20 life, three cards in hand.
- Each round you pick one card; the Keeper answers with one of its own.
- Cards carry a value and an elemental suit — Fire, Leaf, Stone, Water —
  told apart by colour and shape. The cycle **Fire › Leaf › Stone ›
  Water › Fire** decides the clash: the winning suit doubles its card.
- The difference in effective value burns the loser's life. First ember
  out loses.
- Rare specials: the **Wild Ember** copies the opposing suit and burns
  ×2; a **Shield** cancels the opposing multiplier. Spend them now or
  save them for the kill?
- The Keeper has readable habits: ahead on life it hoards its best
  cards, behind it lunges with them, and its revealed cards stay on the
  table so you can count what is left.

Click a card or press 1 · 2 · 3.

## Layout

- `game/` — the static game (`index.html`, `css/table.css`, and one-job
  modules under `js/`: deck, state, ai, render, anim, main).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real browser renders of the game.

MIT licensed; see `LICENSE`.
