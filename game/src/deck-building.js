// deck-building.js — starter decks, Champion decks, shuffling and drawing.

import { CARD_POOL, instantiate } from "./cards-and-suits.js";

/** Deterministic RNG (mulberry32) so screenshot states and tests are stable. */
export function seededRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(cards, rng = Math.random) {
  const out = [...cards];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The player's 20-card starter deck: all four suits, a smooth 1–4 cost curve. */
export const STARTER_DECK_IDS = [
  "cinder-sprite", "ember-imp", "spark-duelist", "lantern-brute", "flare-fox",
  "mist-minnow", "pearl-guardian", "frost-otter", "riptide-serpent", "wave-caller",
  "briar-cub", "thorn-wolf", "moss-golem", "rose-revenant", "seed-sprite",
  "comet-child", "meteor-bard", "star-cartographer", "nova-oracle", "twinkle-cat",
];

export function buildPlayerDeck(extraCardIds = [], rng = Math.random) {
  return shuffle([...STARTER_DECK_IDS, ...extraCardIds].map(instantiate), rng);
}

/**
 * A Champion deck weighted to its favoured suits, sized to outlast the duel.
 * Each favoured suit contributes a shuffled slice of its 24-card pool (cheap
 * cards always included, so the Champion has an early play every turn).
 */
export function buildChampionDeck(warden, rng = Math.random) {
  const ids = [];
  for (const suit of warden.deckSuits) {
    const pool = CARD_POOL.filter((x) => x.suit === suit);
    const cheap = pool.filter((x) => x.cost <= 2).map((x) => x.id);
    const rest = shuffle(pool.filter((x) => x.cost > 2).map((x) => x.id), rng).slice(0, 6);
    ids.push(...cheap, ...cheap.slice(0, 3), ...rest);
  }
  return shuffle(ids.map(instantiate), rng);
}

/** Draw up to n cards into hand (cap 7), reshuffling discard when deck runs out. */
export function drawCards(pile, n, rng = Math.random) {
  let drawn = 0;
  while (drawn < n && pile.hand.length < 7) {
    if (pile.deck.length === 0) {
      if (pile.discard.length === 0) break;
      pile.deck = shuffle(pile.discard, rng);
      pile.discard = [];
    }
    pile.hand.push(pile.deck.pop());
    drawn++;
  }
  return drawn;
}
