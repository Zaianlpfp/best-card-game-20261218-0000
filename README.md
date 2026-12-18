# best-card-game-20261218-0000

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Zaianlpfp/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Zaianlpfp/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**LANTERNFALL — Duel of Ember, Tide, Thorn & Star.** An original card-duelling game: five Wardens guard the last light, and each one plays their intent **face-up** into three lanes before you move. Read the table, counter every lane, stack combos — CHAIN, RUN, TRIANGLE, FULL LANTERN — then CLASH. Win to draft a new card and claim a relic; beat all five Wardens to relight the lantern.

Four original suits told apart by shape and colour, never text alone: ▲ Ember (orange flame-triangle, burns Thorn), ● Tide (blue droplet, drowns Ember), ◆ Thorn (green thorn-diamond, drinks Tide), ✦ Star (purple wild spark). 24 named cards with strike, guard, heal, draw, burn, freeze, leech, rally and surge effects; a Warden AI that spreads lanes, guards when hurt and strikes for the kill; synthesized WebAudio sound; campaign progress saved on-device. Static files only — no build step, no network, no libraries.

## How to play

- **Campaign** — duel the 5 Wardens in order (24 → 43 HP). **Quick Duel** — one random Warden. **How to Play** — the full rules.
- Each turn the Warden commits face-up intent cards to the 3 lanes. Spend lanternlight (energy, grows each turn) to play your hand into lanes: click a card, then a lane — or keys **1–5** then **Q/W/E**. Click a played card to take it back.
- A card countering an opposing suit gains **+2 power**; Star gains +1 anywhere. Combos preview live above your hand and stack.
- Press **Enter** or **CLASH!** — higher lane power wins the lane and deals the difference as damage. Reduce the Warden to 0 HP before your lantern goes dark. **M** mutes.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand-in (writes `out/game`, `out/screenshots`, `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout: `game/src/cards-and-suits.js` (suits + card pool), `deck-building.js`, `combo-rules.js`, `warden-ai.js`, `campaign-wardens.js`, `duel-state.js` (turn/clash state machine), `render-table.js`, `card-animations.js` (particles, damage pops), `sound-synth.js` (WebAudio), `main.js` (flow + input).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
