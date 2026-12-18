// duel-state.js — the duel state machine: turns, energy, playing cards to
// lanes, resolving the CLASH lane by lane, effects, and win/loss detection.

import { buildPlayerDeck, buildWardenDeck, drawCards } from "./deck-building.js";
import { evaluateCombos, guardFrom, lanePower, rallyFrom } from "./combo-rules.js";
import { chooseWardenIntent, pickTaunt } from "./warden-ai.js";

export const LANE_NAMES = ["EMBER GATE", "MOON BRIDGE", "THORN STAIR"];
export const LANE_KEYS = ["Q", "W", "E"];
export const MAX_CARDS_PER_LANE = 3;

export function createDuel({ warden, draftedCardIds = [], relics = [], rng = Math.random }) {
  const state = {
    warden, relics, rng,
    turn: 0,
    phase: "planning", // planning | clashing | won | lost
    player: { hp: 30, maxHp: 30, energy: 0, maxEnergy: 0, deck: buildPlayerDeck(draftedCardIds, rng), hand: [], discard: [], burn: 0 },
    enemy: { hp: warden.hp, maxHp: warden.hp, energy: 0, maxEnergy: 0, deck: buildWardenDeck(warden, rng), hand: [], discard: [], burn: 0, frozen: 0 },
    lanes: LANE_NAMES.map((name) => ({ name, playerCards: [], enemyCards: [] })),
    taunt: pickTaunt(warden, rng),
    stats: { lanesWon: 0, lanesLost: 0, combosHit: 0, biggestHit: 0, damageDealt: 0 },
    lastClash: null,
  };
  drawCards(state.player, 5, rng);
  drawCards(state.enemy, 5, rng);
  startTurn(state);
  return state;
}

/** Energy curve: 3, 4, 5, 6, 7… plus relic/Warden bonuses, minus freeze. */
export function energyForTurn(turn, bonus = 0) {
  return Math.min(3 + turn - 1, 7) + bonus;
}

export function startTurn(state) {
  state.turn++;
  state.phase = "planning";
  state.lastClash = null;
  const p = state.player, e = state.enemy;
  p.maxEnergy = energyForTurn(state.turn, state.relics.includes("golden-wick") ? 1 : 0);
  p.energy = p.maxEnergy;
  e.maxEnergy = Math.max(1, energyForTurn(state.turn, state.warden.energyBonus) - e.frozen);
  e.energy = e.maxEnergy;
  e.frozen = 0;
  if (state.relics.includes("tide-pearl") && state.turn > 1) p.hp = Math.min(p.maxHp, p.hp + 2);
  drawCards(p, Math.max(0, 5 - p.hand.length), state.rng);
  drawCards(e, Math.max(0, 5 - e.hand.length), state.rng);
  // The Warden commits face-up FIRST — the readable intent you counter.
  const intent = chooseWardenIntent(state);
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
      ? lanePower(lane.playerCards, lane.enemyCards, rallyIn, state.relics) + comboPerLane : 0;
    const enemy = lane.enemyCards.length
      ? lanePower(lane.enemyCards, lane.playerCards, enemyRallyIn) : 0;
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
  const report = { lanes: [], combo, playerDamage: 0, enemyDamage: 0, healed: 0, drew: 0 };

  state.lanes.forEach((lane, i) => {
    const { player: pp, enemy: ep } = totals[i];
    let result = "tie", damage = 0;
    if (pp > ep) {
      result = "won";
      damage = Math.max(0, pp - ep
        + lane.playerCards.filter((c) => c.effectKind === "strike").reduce((s, c) => s + c.effectAmount, 0)
        - guardFrom(lane.enemyCards));
      e.hp -= damage;
      report.enemyDamage += damage;
      state.stats.lanesWon++;
      const leech = lane.playerCards.filter((c) => c.effectKind === "leech").reduce((s, c) => s + c.effectAmount, 0);
      if (leech) { p.hp = Math.min(p.maxHp, p.hp + leech); report.healed += leech; }
    } else if (ep > pp) {
      result = "lost";
      damage = Math.max(0, ep - pp
        + lane.enemyCards.filter((c) => c.effectKind === "strike").reduce((s, c) => s + c.effectAmount, 0)
        - guardFrom(lane.playerCards, state.relics));
      p.hp -= damage;
      report.playerDamage += damage;
      state.stats.lanesLost++;
    }
    state.stats.biggestHit = Math.max(state.stats.biggestHit, damage);
    report.lanes.push({ result, damage, playerPower: pp, enemyPower: ep });
  });
  state.stats.damageDealt += report.enemyDamage;

  // End-of-clash effects from every card that was played.
  for (const c of played) {
    if (c.effectKind === "heal") { p.hp = Math.min(p.maxHp, p.hp + c.effectAmount); report.healed += c.effectAmount; }
    if (c.effectKind === "draw") report.drew += c.effectAmount;
    if (c.effectKind === "burn") e.burn += c.effectAmount;
    if (c.effectKind === "freeze") e.frozen += c.effectAmount;
  }
  for (const lane of state.lanes) {
    for (const c of lane.enemyCards) {
      if (c.effectKind === "burn") p.burn += c.effectAmount;
      if (c.effectKind === "heal") e.hp = Math.min(e.maxHp, e.hp + c.effectAmount);
    }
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

  state.lastClash = report;
  if (e.hp <= 0) { e.hp = 0; state.phase = "won"; }
  else if (p.hp <= 0) { p.hp = 0; state.phase = "lost"; }
  return report;
}
