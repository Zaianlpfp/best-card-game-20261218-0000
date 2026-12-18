// combo-rules.js — lane power maths and the four stackable combos:
// CHAIN (3 of a suit), RUN (consecutive costs), TRIANGLE (Ember+Tide+Thorn),
// FULL LANTERN (all four suits). Pure functions, previewed live before CLASH.

import { SUIT_ORDER, suitCounters } from "./cards-and-suits.js";

/**
 * Power of one side of a lane: raw power, +2 per card countering an opposing
 * suit, +1 per Star (wild spark), surge bonuses, rally from other lanes.
 */
export function lanePower(myCards, opposingCards, rallyBonus = 0, relics = []) {
  let total = rallyBonus;
  for (const c of myCards) {
    total += c.power;
    if (c.suit === "ember" && relics.includes("ember-heart")) total += 1;
    if (c.suit === "star") total += 1;
    const counters = opposingCards.some((o) => suitCounters(c.suit, o.suit));
    if (counters) {
      total += 2;
      if (c.effectKind === "surge") total += c.effectAmount;
    }
  }
  return total;
}

/** Rally power a side's cards grant to each of its OTHER lanes. */
export function rallyFrom(cards) {
  return cards.filter((c) => c.effectKind === "rally").reduce((s, c) => s + c.effectAmount, 0);
}

/**
 * Evaluate every combo in the cards played this turn. Returns the list of
 * active combos with their bonus power (added to the player's total and
 * spread as damage pressure) plus any heal.
 */
export function evaluateCombos(playedCards, relics = []) {
  const combos = [];
  if (playedCards.length === 0) return { combos, bonusPower: 0, heal: 0 };
  const suits = playedCards.map((c) => c.suit);
  const suitSet = new Set(suits);
  const costs = new Set(playedCards.map((c) => c.cost));

  const chainSuit = SUIT_ORDER.find((s) => suits.filter((x) => x === s).length >= 3);
  if (chainSuit) combos.push({ id: "chain", label: `CHAIN ×3 ${chainSuit.toUpperCase()}`, bonus: 5 });

  const hasRun = (costs.has(1) && costs.has(2) && costs.has(3)) || (costs.has(2) && costs.has(3) && costs.has(4));
  if (hasRun) combos.push({ id: "run", label: "RUN 1-2-3", bonus: 5 });

  if (suitSet.has("ember") && suitSet.has("tide") && suitSet.has("thorn")) {
    combos.push({ id: "triangle", label: "TRIANGLE ▲●◆", bonus: 6 });
  }
  let heal = 0;
  if (suitSet.size === 4) {
    combos.push({ id: "lantern", label: "FULL LANTERN ✦ +9 · HEAL 3", bonus: 9, lantern: true });
    heal = 3;
  }
  let bonusPower = combos.reduce((s, c) => s + c.bonus, 0);
  if (bonusPower > 0 && relics.includes("star-compass")) bonusPower += 2;
  return { combos, bonusPower, heal };
}

/**
 * LANTERN SURGE (overkill): winning a lane by a wide margin surges the
 * lantern — bonus damage and a small heal. The OVERKILL LENS relic lowers
 * the margin needed and raises the bonus.
 */
export function overkillRule(relics = []) {
  return relics.includes("overkill-lens")
    ? { margin: 5, bonus: 4, heal: 1 }
    : { margin: 8, bonus: 3, heal: 1 };
}

/** Guard total a side's lane cards provide against incoming lane damage. */
export function guardFrom(cards, relics = []) {
  const base = cards.filter((c) => c.effectKind === "guard").reduce((s, c) => s + c.effectAmount, 0);
  return base > 0 && relics.includes("thorn-crown") ? base + 2 : base;
}
