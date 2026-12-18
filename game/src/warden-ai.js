// warden-ai.js — the Champion's brain. It commits face-up intent cards with
// real logic shaped by its intent PATTERN: spread (threaten every lane),
// stack (crush one lane), guard (turtle behind Guard/Heal), aggro (raw
// power + Strike) or bait (cheap lures whose counter is expensive).

import { suitCounters } from "./cards-and-suits.js";

export function pickTaunt(warden, rng = Math.random) {
  return warden.taunts[Math.floor(rng() * warden.taunts.length)];
}

/** Score one candidate placement; higher is better for the Champion. */
function scorePlacement(state, card, laneIndex, alreadyInLane) {
  const e = state.enemy, p = state.player;
  let score = card.power * 2 - card.cost;               // raw efficiency
  if (state.warden.deckSuits.includes(card.suit)) score += 2; // favoured suit
  const pattern = state.warden.pattern || "spread";
  if (pattern === "spread") { if (alreadyInLane === 0) score += 5; if (alreadyInLane >= 2) score -= 6; }
  if (pattern === "stack") { score += alreadyInLane * 6; if (alreadyInLane === 0 && state.lanes.some((l) => l.enemyCards.length)) score -= 3; }
  if (pattern === "guard") { if (card.effectKind === "guard") score += 6; if (card.effectKind === "heal") score += 4; if (alreadyInLane === 0) score += 3; }
  if (pattern === "aggro") { score += card.power; if (card.effectKind === "strike" || card.effectKind === "burn") score += 4; }
  if (pattern === "bait") { if (card.cost <= 2 && alreadyInLane === 0) score += 6; if (card.cost >= 4) score -= 2; }
  if (card.effectKind === "guard" && e.hp < e.maxHp * 0.45) score += 5;  // turtle when hurt
  if (card.effectKind === "strike" && p.hp <= 14) score += 5;            // go for the kill
  if (card.effectKind === "heal" && e.hp < e.maxHp * 0.6) score += 4;
  if (card.effectKind === "burn") score += 2;
  if (card.suit === "star") score += 1;                  // wild is hard to counter
  // High-skill Champions bait: a lone cheap card whose counter is expensive.
  if (state.warden.skill >= 0.8 && card.cost <= 2 && alreadyInLane === 0) score += 2;
  // On Coup turns the wheel reverses — clever Champions lean on wild Crown.
  if (state.eclipse && card.suit === "star") score += 3;
  return score;
}

/**
 * Choose the Champion's face-up intent for this turn: greedily spend its energy
 * on the best-scoring placements. Low-skill Champions add noise (readable,
 * beatable); the final Champion plays near-optimally. Returns [{card, lane}].
 */
export function chooseChampionIntent(state) {
  const rng = state.rng || Math.random;
  let energy = state.enemy.energy;
  const hand = [...state.enemy.hand];
  const laneCounts = state.lanes.map((l) => l.enemyCards.length);
  const moves = [];
  const noise = (1 - state.warden.skill) * 7;

  while (true) {
    let best = null;
    for (const card of hand) {
      if (card.cost > energy) continue;
      for (let lane = 0; lane < 3; lane++) {
        if (laneCounts[lane] >= 3) continue;
        const score = scorePlacement(state, card, lane, laneCounts[lane]) + rng() * noise;
        if (!best || score > best.score) best = { card, lane, score };
      }
    }
    if (!best) break;
    moves.push({ card: best.card, lane: best.lane });
    energy -= best.card.cost;
    laneCounts[best.lane]++;
    hand.splice(hand.indexOf(best.card), 1);
    if (moves.length >= 4) break;
  }
  return moves;
}

/** Which of the player's hand cards counter the intent in a lane (for glow hints). */
export function counteringCards(state, laneIndex) {
  const intent = state.lanes[laneIndex].enemyCards;
  return state.player.hand.filter((c) => intent.some((o) => suitCounters(c.suit, o.suit, state.eclipse)));
}
