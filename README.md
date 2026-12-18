# best-card-game-20261218-0000

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Zaianlpfp/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Zaianlpfp/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**LANTERNFALL: ECLIPSE OATH — the card duel where the boss breaks.** Twelve Wardens guard the last light, each sworn to an **OATH** shown on the table, each playing their intent **face-up** into three lanes before you move. Read the table, counter every lane, stack combos — then CLASH. But halfway through every duel, the Warden's lantern **💥 SHATTERS**: their portrait cracks, their intent turns aggro, and one lane turns **☠ CURSED** — there your counters **lose 2 power instead of gaining it** and Star goes dark. The counter-play you built the deck for suddenly bites back, and the whole table must be re-planned mid-duel. Meanwhile your own cards grow: lane winners return **★ KINDLED** (+2 power, gold frame) for the rest of the duel, so feeding a card early compounds.

**The mechanics no other table has, stacked:** 💥 **SHATTERED LANTERN** boss phase + ☠ **CURSED LANE** · ★ **KINDLED EVOLUTION** · 🌑 **ECLIPSE TURN** (every 4th turn the counter wheel reverses, warned a turn ahead, previews flip) · ✦ **RADIANT FUSION** (merge same-suit cards for 1⚡) · 🏮 **LANTERN SURGE** overkill. 96 cards, 12 Wardens, 16 relics, 24 solver-verified lethal puzzles, daily duel, endless ascent.

Four original suits told apart by shape and colour, never text alone: ▲ Ember (orange flame-triangle, burns Thorn), ● Tide (blue droplet, drowns Ember), ◆ Thorn (green thorn-diamond, drinks Tide), ✦ Star (purple wild spark). **96 named cards** (24 per suit, costs 1–5, eight 5-cost legendaries) with eleven effect kinds — strike, surge, burn, draw, guard, freeze, heal, leech, rally, kindle and thorns. Twelve Wardens with distinct intent patterns (spread / stack / guard / aggro / bait); a Warden AI that guards when hurt and strikes for the kill; synthesized WebAudio sound; campaign, puzzle, daily, endless, stats and achievement progress saved on-device. Static files only — no build step, no network, no libraries.

## Modes

- **Campaign** — duel the 12 Wardens in order (24 → 52 HP), drafting cards and claiming relics as you climb.
- **♾ Endless Ascent** — floor after floor of ever-stronger Wardens; HP carries over (+8 heal per floor), draft every floor, a relic every 3rd floor, best floor saved.
- **Quick Duel** — one random Warden, fresh deck.
- **☠ Lethal Puzzles** — 24 handcrafted one-clash puzzles: fixed hand, fixed lanternlight, face-up intent — find the exact lethal line. Ten require FUSION, four require the ECLIPSE wheel; relic milestones at 6/12/18/24 solved. Every puzzle is solver-verified: lethal exists, no single card is lethal.
- **📅 Daily Duel** — one seeded Warden and shuffle per day, same for everyone.
- **🂠 Collection** — all 96 cards by suit, 16 relics, lifetime stats and 8 achievements.
- **Difficulty ladder** — 🕯 KINDLED / 🔥 BLAZING / 🌋 INFERNO scales Warden health, energy and intent skill.

## How to play

- Each turn the Warden commits face-up intent cards to the 3 lanes. Spend lanternlight (energy, grows each turn) to play your hand into lanes: **drag a card onto a lane**, click card then lane, or keys **1–7** then **Q/W/E**. Click a played card to take it back.
- **FUSE:** select a hand card, then click a glowing same-suit card — for 1⚡ they merge into a RADIANT card. Once per turn (twice with the Fusion Core relic).
- A card countering an opposing suit gains **+2 power**; Star gains +1 anywhere. **Every 4th turn is an ECLIPSE TURN: the counter wheel reverses.** Combos preview live above your hand and stack.
- **💥 At half health the Warden SHATTERS:** one lane turns **☠ CURSED** — counters there lose 2 power, Surge dies, Star gains nothing — and the Warden's intent turns aggro. Win lanes to evolve your cards **★ KINDLED** (+2 power, gold frame) for the rest of the duel.
- Press **Enter** or **CLASH!** — higher lane power wins the lane and deals the difference as damage. Win by 8+ for a LANTERN SURGE (+3 damage, heal 1). Reduce the Warden to 0 HP before your lantern goes dark. **M** mutes. First-time players get a tutorial overlay.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand-in (writes `out/game`, `out/screenshots`, `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout: `game/src/cards-and-suits.js` (suits, Eclipse wheel, Fusion, 96-card pool), `deck-building.js`, `combo-rules.js` (combos + LANTERN SURGE), `warden-ai.js` (intent patterns), `campaign-wardens.js` (12 Wardens, difficulty ladder, 16 relics), `puzzles.js` (24 lethal puzzles), `duel-state.js` (turn/clash state machine), `render-table.js` (table, Eclipse banner, collection), `card-animations.js` (particles, damage pops), `sound-synth.js` (WebAudio), `main.js` (modes incl. Endless Ascent, drag-and-drop + keyboard input, tutorial, stats).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
