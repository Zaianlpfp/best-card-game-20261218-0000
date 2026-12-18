// duel-state.js — the duel state machine: turns, energy, playing cards to
// lanes, resolving the CLASH lane by lane, effects, and win/loss detection.

import { buildPlayerDeck, buildChampionDeck, drawCards } from "./deck-building.js";
import { effectTotal, evaluateCombos, guardFrom, lanePower, overkillRule, rallyFrom } from "./combo-rules.js";
import { chooseChampionIntent, pickTaunt } from "./warden-ai.js";
import { fuseCards, instantiate, isCoupTurn } from "./cards-and-suits.js";
import { difficultyById } from "./campaign-wardens.js";

export const LANE_NAMES = ["VELVET GALLERY", "THRONE STEPS", "IVY STAIR"];
export const LANE_KEYS = ["Q", "W", "E"];
export const MAX_CARDS_PER_LANE = 3;

export function createDuel({ warden, draftedCardIds = [], relics = [], rng = Math.random, difficulty = "blazing",
  hpMult = 1, skillBonus = 0, energyBonus = 0, playerStartHp = null }) {
  const diff = difficultyById(difficulty);
  const scaled = {
    ...warden,
    hp: Math.round(warden.hp * diff.hpMult * hpMult),
    energyBonus: warden.energyBonus + diff.energyBonus + energyBonus,
    skill: Math.min(1, Math.max(0.05, warden.skill + diff.skillDelta + skillBonus)),
  };
  const playerMaxHp = diff.playerHp + (relics.includes("dawn-lantern") ? 6 : 0);
  const state = {
    warden: scaled, relics, rng, difficulty: diff.id,
    turn: 0, eclipse: false, fusionsThisTurn: 0, bloodPriceUsed: 0, shattered: false, cursedLane: null,
    phase: "planning", // planning | clashing | won | lost
    player: { hp: playerStartHp ?? playerMaxHp, maxHp: playerMaxHp, energy: 0, maxEnergy: 0, deck: buildPlayerDeck(draftedCardIds, rng), hand: [], discard: [], burn: 0, kindleBonus: 0, frozen: 0 },
    enemy: { hp: scaled.hp, maxHp: scaled.hp, energy: 0, maxEnergy: 0, deck: buildChampionDeck(scaled, rng), hand: [], discard: [], burn: 0, frozen: 0 },
    lanes: LANE_NAMES.map((name) => ({ name, playerCards: [], enemyCards: [] })),
    taunt: pickTaunt(scaled, rng),
    stats: { lanesWon: 0, lanesLost: 0, combosHit: 0, biggestHit: 0, damageDealt: 0, overkills: 0 },
    lastClash: null,
  };
  drawCards(state.player, 5, rng);
  drawCards(state.enemy, 5, rng);
  startTurn(state);
  return state;
}

/**
 * A LETHAL PUZZLE duel: fixed hand, fixed Influence, the foe's intent
 * already committed face-up, exactly one clash to deal lethal damage.
 */
export function createPuzzleDuel(puzzle, rng = Math.random) {
  const foe = {
    id: puzzle.id, name: puzzle.foe, title: puzzle.name, hp: puzzle.foeHp,
    energyBonus: 0, skill: 1, face: puzzle.face, hue: puzzle.hue,
    accessory: puzzle.accessory, deckSuits: [], taunts: [puzzle.hint],
    winLine: "", loseLine: "",
  };
  return {
    warden: foe, relics: [], rng, difficulty: "puzzle", puzzle,
    turn: puzzle.eclipse ? 4 : 1, eclipse: !!puzzle.eclipse, fusionsThisTurn: 0, bloodPriceUsed: 0, shattered: false, cursedLane: null,
    phase: "planning",
    player: { hp: 30, maxHp: 30, energy: puzzle.energy, maxEnergy: puzzle.energy, deck: [], hand: puzzle.hand.map(instantiate), discard: [], burn: 0, kindleBonus: 0, frozen: 0 },
    enemy: { hp: puzzle.foeHp, maxHp: puzzle.foeHp, energy: 0, maxEnergy: 0, deck: [], hand: [], discard: [], burn: 0, frozen: 0 },
    lanes: LANE_NAMES.map((name, i) => ({ name, playerCards: [], enemyCards: puzzle.intent[i].map(instantiate) })),
    taunt: puzzle.hint,
    stats: { lanesWon: 0, lanesLost: 0, combosHit: 0, biggestHit: 0, damageDealt: 0, overkills: 0 },
    lastClash: null,
  };
}

/** Energy curve: 3, 4, 5, 6, 7… plus relic/Champion bonuses, minus freeze. */
export function energyForTurn(turn, bonus = 0) {
  return Math.min(3 + turn - 1, 7) + bonus;
}

export function startTurn(state) {
  state.turn++;
  state.phase = "planning";
  state.lastClash = null;
  state.eclipse = isCoupTurn(state.turn);
  state.fusionsThisTurn = 0;
  state.bloodPriceUsed = 0;
  const p = state.player, e = state.enemy;
  p.maxEnergy = Math.max(1, energyForTurn(state.turn, state.relics.includes("golden-wick") ? 1 : 0)
    + (p.kindleBonus || 0) - (p.frozen || 0));
  p.kindleBonus = 0;
  p.frozen = 0;
  p.energy = p.maxEnergy;
  e.maxEnergy = Math.max(1, energyForTurn(state.turn, state.warden.energyBonus) - e.frozen);
  e.energy = e.maxEnergy;
  e.frozen = 0;
  if (state.relics.includes("tide-pearl") && state.turn > 1) p.hp = Math.min(p.maxHp, p.hp + 2);
  const handTarget = state.relics.includes("tide-chalice") ? 6 : 5;
  drawCards(p, Math.max(0, handTarget - p.hand.length), state.rng);
  drawCards(e, Math.max(0, 5 - e.hand.length), state.rng);
  // The Champion commits face-up FIRST — the readable intent you counter.
  const intent = chooseChampionIntent(state);
  for (const move of intent) {
    e.hand = e.hand.filter((c) => c.uid !== move.card.uid);
    state.lanes[move.lane].enemyCards.push(move.card);
    e.energy -= move.card.cost;
  }
  state.taunt = pickTaunt(state.warden, state.rng);
  return state;
}

export function canPlay(state, card, laneIndex) {
  return state.phase === "planning"
    && state.player.energy >= card.cost
    && state.lanes[laneIndex].playerCards.length < MAX_CARDS_PER_LANE;
}

export function playCardToLane(state, cardUid, laneIndex) {
  const idx = state.player.hand.findIndex((c) => c.uid === cardUid);
  if (idx < 0) return false;
  const card = state.player.hand[idx];
  if (!canPlay(state, card, laneIndex)) return false;
  state.player.hand.splice(idx, 1);
  state.player.energy -= card.cost;
  state.lanes[laneIndex].playerCards.push(card);
  return true;
}

/** Take a played card back into hand (full refund) before the clash. */
export function returnCardToHand(state, cardUid) {
  if (state.phase !== "planning") return false;
  for (const lane of state.lanes) {
    const idx = lane.playerCards.findIndex((c) => c.uid === cardUid);
    if (idx >= 0) {
      const [card] = lane.playerCards.splice(idx, 1);
      state.player.hand.push(card);
      state.player.energy += card.cost;
      return true;
    }
  }
  return false;
}

export function undoAllPlays(state) {
  if (state.phase !== "planning") return;
  for (const lane of state.lanes) {
    for (const card of lane.playerCards) {
      state.player.hand.push(card);
      state.player.energy += card.cost;
    }
    lane.playerCards = [];
  }
}

/** Fusions allowed per turn (GILDED CORE relic raises it to two). */
export function fusionLimit(state) {
  return state.relics.includes("fusion-core") ? 2 : 1;
}

/**
 * FUSION: merge two same-suit hand cards into one GILDED card in hand.
 * Fusing itself costs 1 Influence; the Gilded card costs its own to play.
 */
export function fuseHandCards(state, uidA, uidB) {
  if (state.phase !== "planning" || state.fusionsThisTurn >= fusionLimit(state)) return null;
  if (state.player.energy < 1) return null;
  const a = state.player.hand.find((c) => c.uid === uidA);
  const b = state.player.hand.find((c) => c.uid === uidB);
  const fused = fuseCards(a, b);
  if (!fused) return null;
  state.player.hand = state.player.hand.filter((c) => c.uid !== uidA && c.uid !== uidB);
  state.player.hand.push(fused);
  state.player.energy -= 1;
  state.fusionsThisTurn++;
  state.stats.fusions = (state.stats.fusions || 0) + 1;
  return fused;
}

/** BLOOD PRICE cap: at most three payments per turn (6 HP for 3 Influence). */
export const BLOOD_PRICE_MAX = 3;
export const BLOOD_PRICE_HP = 2;

/**
 * 🩸 BLOOD PRICE — the Hollow Court's signature bargain: pay 2 HP to gain
 * +1 Influence, up to 3x per turn. A real decision under face-up intent:
 * buy the exact card that flips a lane, and bleed for it. Never in puzzles
 * (their Influence is fixed by design) and never below 1 HP.
 */
export function payBloodPrice(state) {
  if (state.phase !== "planning" || state.difficulty === "puzzle") return false;
  if ((state.bloodPriceUsed || 0) >= BLOOD_PRICE_MAX) return false;
  if (state.player.hp <= BLOOD_PRICE_HP) return false;
  state.player.hp -= BLOOD_PRICE_HP;
  state.player.energy += 1;
  state.bloodPriceUsed = (state.bloodPriceUsed || 0) + 1;
  state.stats.bloodPrices = (state.stats.bloodPrices || 0) + 1;
  return true;
}

export function allPlayedCards(state) {
  return state.lanes.flatMap((l) => l.playerCards);
}

/** Live lane totals exactly as the clash will score them (combo spread evenly). */
export function laneTotals(state) {
  const played = allPlayedCards(state);
  const { bonusPower } = evaluateCombos(played, state.relics);
  const activeLanes = state.lanes.filter((l) => l.playerCards.length > 0).length || 1;
  const comboPerLane = Math.floor(bonusPower / activeLanes);
  return state.lanes.map((lane, i) => {
    const rallyIn = state.lanes.reduce((s, l, j) => (j === i ? s : s + rallyFrom(l.playerCards)), 0);
    const enemyRallyIn = state.lanes.reduce((s, l, j) => (j === i ? s : s + rallyFrom(l.enemyCards)), 0);
    const player = lane.playerCards.length
      ? lanePower(lane.playerCards, lane.enemyCards, rallyIn, state.relics, state.eclipse, state.cursedLane === i) + comboPerLane : 0;
    const enemy = lane.enemyCards.length
      ? lanePower(lane.enemyCards, lane.playerCards, enemyRallyIn, [], state.eclipse) : 0;
    return { player, enemy };
  });
}

/**
 * Resolve the CLASH: each lane compares power, the winner deals the
 * difference (+ strike, − guard), effects fire, burn ticks, then the next
 * turn begins — or the duel ends. Returns a report for animation.
 */
export function resolveClash(state) {
  if (state.phase !== "planning") return null;
  state.phase = "clashing";
  const p = state.player, e = state.enemy;
  const played = allPlayedCards(state);
  const combo = evaluateCombos(played, state.relics);
  if (combo.combos.length) state.stats.combosHit += combo.combos.length;
  const totals = laneTotals(state);
  const report = { lanes: [], combo, playerDamage: 0, enemyDamage: 0, healed: 0, drew: 0, overkills: 0 };
  const surge = overkillRule(state.relics);
  let lanesWonThisClash = 0;

  state.lanes.forEach((lane, i) => {
    const { player: pp, enemy: ep } = totals[i];
    let result = "tie", damage = 0, overkill = false;
    if (pp > ep) {
      result = "won";
      lanesWonThisClash++;
      // ANOINTED EVOLUTION: lane-winning cards return ★ ANOINTED (+2 power).
      for (const c of lane.playerCards) if (!c.kindled) { c.kindled = true; c.power += 2; report.kindled = (report.kindled || 0) + 1; }
      const strike = effectTotal(lane.playerCards, "strike");
      damage = Math.max(0, pp - ep
        + strike + (strike > 0 && state.relics.includes("ember-fang") ? 1 : 0)
        - guardFrom(lane.enemyCards));
      // ROYAL SURGE: a wide lane win overkills for bonus damage + heal.
      if (pp - ep >= surge.margin) {
        overkill = true;
        damage += surge.bonus;
        p.hp = Math.min(p.maxHp, p.hp + surge.heal);
        report.healed += surge.heal;
        report.overkills++;
        state.stats.overkills = (state.stats.overkills || 0) + 1;
      }
      e.hp -= damage;
      report.enemyDamage += damage;
      state.stats.lanesWon++;
      const leech = effectTotal(lane.playerCards, "leech");
      if (leech) { p.hp = Math.min(p.maxHp, p.hp + leech); report.healed += leech; }
      // Enemy thorns reflect back at you when you take their lane.
      const reflected = effectTotal(lane.enemyCards, "thorns");
      if (reflected) { p.hp -= reflected; report.playerDamage += reflected; }
    } else if (ep > pp) {
      result = "lost";
      damage = Math.max(0, ep - pp
        + effectTotal(lane.enemyCards, "strike")
        - guardFrom(lane.playerCards, state.relics)
        - (state.relics.includes("tide-ward") ? 2 : 0));
      p.hp -= damage;
      report.playerDamage += damage;
      state.stats.lanesLost++;
      const enemyLeech = effectTotal(lane.enemyCards, "leech");
      if (enemyLeech) e.hp = Math.min(e.maxHp, e.hp + enemyLeech);
      // Your thorns reflect damage at the Champion when their lane falls.
      const thorns = effectTotal(lane.playerCards, "thorns");
      const reflected = thorns + (thorns > 0 && state.relics.includes("thorn-heart") ? 2 : 0);
      if (reflected) { e.hp -= reflected; report.enemyDamage += reflected; }
    }
    state.stats.biggestHit = Math.max(state.stats.biggestHit, damage);
    report.lanes.push({ result, damage, playerPower: pp, enemyPower: ep, overkill });
  });
  if (state.relics.includes("kindle-crown") && lanesWonThisClash >= 2) p.kindleBonus = (p.kindleBonus || 0) + 1;
  if (state.relics.includes("dawn-lantern") && lanesWonThisClash >= 2) {
    p.hp = Math.min(p.maxHp, p.hp + 2); report.healed += 2;
  }
  if (state.eclipse) state.stats.eclipses = (state.stats.eclipses || 0) + 1;
  state.stats.damageDealt += report.enemyDamage;

  // End-of-clash effects from every card that was played (Gilded = both).
  const heal = effectTotal(played, "heal");
  if (heal) { p.hp = Math.min(p.maxHp, p.hp + heal); report.healed += heal; }
  report.drew += effectTotal(played, "draw");
  e.burn += effectTotal(played, "burn");
  e.frozen += effectTotal(played, "freeze");
  p.kindleBonus = (p.kindleBonus || 0) + effectTotal(played, "kindle");
  for (const lane of state.lanes) {
    p.burn += effectTotal(lane.enemyCards, "burn");
    p.frozen = (p.frozen || 0) + effectTotal(lane.enemyCards, "freeze");
    const enemyHeal = effectTotal(lane.enemyCards, "heal");
    if (enemyHeal) e.hp = Math.min(e.maxHp, e.hp + enemyHeal);
  }
  if (combo.heal) { p.hp = Math.min(p.maxHp, p.hp + combo.heal); report.healed += combo.heal; }

  // Burn ticks at clash end, then everything played goes to discard.
  if (e.burn > 0) { e.hp -= e.burn; report.enemyDamage += e.burn; e.burn = 0; }
  if (p.burn > 0) { p.hp -= p.burn; report.playerDamage += p.burn; p.burn = 0; }
  for (const lane of state.lanes) {
    p.discard.push(...lane.playerCards);
    e.discard.push(...lane.enemyCards);
    lane.playerCards = [];
    lane.enemyCards = [];
  }
  if (report.drew) drawCards(p, report.drew, state.rng);

  state.stats.kindled = (state.stats.kindled || 0) + (report.kindled || 0);

  // SHATTERED CROWN — boss phase: at half health the Champion's crown
  // cracks, one lane turns CURSED (your counters bite back there) and the
  // intent turns aggro. Once per duel, never in puzzles.
  report.shattered = false;
  if (!state.shattered && state.difficulty !== "puzzle" && e.hp > 0 && e.hp * 2 <= e.maxHp) {
    state.shattered = true;
    state.cursedLane = state.turn % 3;
    state.warden = { ...state.warden, pattern: "aggro", skill: Math.min(1, state.warden.skill + 0.1) };
    report.shattered = true;
    report.cursedLane = state.cursedLane;
    state.stats.shatters = (state.stats.shatters || 0) + 1;
  }

  state.lastClash = report;
  if (e.hp <= 0) { e.hp = 0; state.phase = "won"; }
  else if (p.hp <= 0) { p.hp = 0; state.phase = "lost"; }
  return report;
}
