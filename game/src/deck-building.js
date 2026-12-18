// deck-building.js — starter decks, Warden decks, shuffling and drawing.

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
  "cinder-sprite", "cinder-sprite", "spark-duelist", "lantern-brute", "magma-herald",
  "mist-minnow", "pearl-guardian", "moon-jelly", "riptide-serpent", "wave-caller",
  "briar-cub", "vine-archer", "moss-golem", "rose-revenant", "elder-treant",
  "comet-child", "meteor-bard", "star-cartographer", "nova-oracle", "eclipse-knight",
];

export function buildPlayerDeck(extraCardIds = [], rng = Math.random) {
  return shuffle([...STARTER_DECK_IDS, ...extraCardIds].map(instantiate), rng);
}

/** A Warden deck weighted to its favoured suits, sized to outlast the duel. */
export function buildWardenDeck(warden, rng = Math.random) {
  const ids = [];
  for (const suit of warden.deckSuits) {
    for (const c of CARD_POOL.filter((x) => x.suit === suit)) ids.push(c.id);
  }
  // Two copies of the cheap cards so the Warden always has an early play.
  const cheap = CARD_POOL.filter((x) => warden.deckSuits.includes(x.suit) && x.cost <= 2).map((x) => x.id);
  return shuffle([...ids, ...cheap].map(instantiate), rng);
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
