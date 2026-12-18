# best-card-game-20261218-0000

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Zaianlpfp/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Zaianlpfp/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**LANTERNFALL v2 — 72 cards · 8 Wardens · 12 lethal puzzles · difficulty ladder · drag-and-drop.** An original card-duelling game: eight Wardens guard the last light, and each one plays their intent **face-up** into three lanes before you move. Read the table, counter every lane, stack combos — CHAIN, RUN, TRIANGLE, FULL LANTERN — then CLASH. Win a lane by 8+ and the **LANTERN SURGE** overkills for bonus damage. Beat a Warden to draft a new card and claim one of 8 relics; beat all eight to relight the lantern.

Four original suits told apart by shape and colour, never text alone: ▲ Ember (orange flame-triangle, burns Thorn), ● Tide (blue droplet, drowns Ember), ◆ Thorn (green thorn-diamond, drinks Tide), ✦ Star (purple wild spark). **72 named cards** (18 per suit, costs 1–5, four 5-cost legendaries) with eleven effect kinds — strike, surge, burn, draw, guard, freeze, heal, leech, rally, kindle and thorns. A Warden AI that spreads lanes, guards when hurt and strikes for the kill; synthesized WebAudio sound; campaign, puzzle and daily progress saved on-device. Static files only — no build step, no network, no libraries.

## Modes

- **Campaign** — duel the 8 Wardens in order (24 → 44 HP), drafting cards and claiming relics as you climb.
- **Quick Duel** — one random Warden, fresh deck.
- **☠ Lethal Puzzles** — 12 handcrafted one-clash puzzles: fixed hand, fixed lanternlight, face-up intent — find the exact lethal line.
- **📅 Daily Duel** — one seeded Warden and shuffle per day, same for everyone.
- **Difficulty ladder** — 🕯 KINDLED / 🔥 BLAZING / 🌋 INFERNO scales Warden health, energy and intent skill.

## How to play

- Each turn the Warden commits face-up intent cards to the 3 lanes. Spend lanternlight (energy, grows each turn) to play your hand into lanes: **drag a card onto a lane**, click card then lane, or keys **1–7** then **Q/W/E**. Click a played card to take it back.
- A card countering an opposing suit gains **+2 power**; Star gains +1 anywhere. Combos preview live above your hand and stack.
- Press **Enter** or **CLASH!** — higher lane power wins the lane and deals the difference as damage. Win by 8+ for a LANTERN SURGE (+3 damage, heal 1). Reduce the Warden to 0 HP before your lantern goes dark. **M** mutes.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand-in (writes `out/game`, `out/screenshots`, `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout: `game/src/cards-and-suits.js` (suits + 72-card pool), `deck-building.js`, `combo-rules.js` (combos + LANTERN SURGE), `warden-ai.js`, `campaign-wardens.js` (8 Wardens, difficulty ladder, relics), `puzzles.js` (12 lethal puzzles), `duel-state.js` (turn/clash state machine), `render-table.js`, `card-animations.js` (particles, damage pops), `sound-synth.js` (WebAudio), `main.js` (modes, drag-and-drop + keyboard input).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
