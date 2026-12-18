// cards-and-suits.js — the four original suits (shape + colour, never text alone)
// and the full card pool every deck is built from.

export const SUITS = {
  ember: { name: "EMBER", shape: "triangle", color: "#ff7a2f", beats: "thorn", motto: "burns Thorn" },
  tide:  { name: "TIDE",  shape: "droplet",  color: "#2fb9ff", beats: "ember", motto: "drowns Ember" },
  thorn: { name: "THORN", shape: "diamond",  color: "#58d977", beats: "tide",  motto: "drinks Tide" },
  star:  { name: "STAR",  shape: "star",     color: "#c792ff", beats: null,    motto: "wild spark" },
};
export const SUIT_ORDER = ["ember", "tide", "thorn", "star"];

/** True when suit A counters suit B in the triangle Ember>Thorn>Tide>Ember. */
export function suitCounters(a, b) {
  return SUITS[a] && SUITS[a].beats === b;
}

/** The suit's big shape as inline SVG — flame triangle, droplet, thorn diamond, 4-point star. */
export function suitShapeSvg(suit, fill = "#ffffff") {
  const shapes = {
    ember: `<path d="M50 4 L88 88 Q50 74 12 88 Z" fill="${fill}"/><path d="M50 34 L68 82 Q50 72 32 82 Z" fill="rgba(0,0,0,.28)"/>`,
    tide: `<path d="M50 4 Q82 46 82 64 A32 32 0 1 1 18 64 Q18 46 50 4 Z" fill="${fill}"/><circle cx="38" cy="66" r="9" fill="rgba(0,0,0,.25)"/>`,
    thorn: `<path d="M50 2 L78 50 L50 98 L22 50 Z" fill="${fill}"/><path d="M50 20 L64 50 L50 80 L36 50 Z" fill="rgba(0,0,0,.28)"/><path d="M50 2 L56 26 L44 26 Z" fill="rgba(255,255,255,.65)"/>`,
    star: `<path d="M50 2 L61 39 L98 50 L61 61 L50 98 L39 61 L2 50 L39 39 Z" fill="${fill}"/><circle cx="50" cy="50" r="10" fill="rgba(0,0,0,.3)"/>`,
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${shapes[suit] || shapes.star}</svg>`;
}

/**
 * Card art: the suit shape as a lantern-creature — eyes, horns, fins, leaves or
 * a halo depending on the card's motif seed, so every card reads at thumbnail size.
 */
export function cardArtSvg(card) {
  const seed = card.motif;
  const horns = seed % 3 === 0 ? `<path d="M26 30 Q14 12 6 16 Q16 30 22 40 Z" fill="rgba(255,255,255,.85)"/><path d="M74 30 Q86 12 94 16 Q84 30 78 40 Z" fill="rgba(255,255,255,.85)"/>` : "";
  const halo = seed % 3 === 1 ? `<ellipse cx="50" cy="12" rx="24" ry="7" fill="none" stroke="#ffe28a" stroke-width="5"/>` : "";
  const wings = seed % 3 === 2 ? `<path d="M18 52 Q2 40 4 24 Q20 32 26 44 Z" fill="rgba(255,255,255,.55)"/><path d="M82 52 Q98 40 96 24 Q80 32 74 44 Z" fill="rgba(255,255,255,.55)"/>` : "";
  const eyeY = 52 + (seed % 2) * 4;
  const eyes = `<circle cx="39" cy="${eyeY}" r="6.5" fill="#160b2e"/><circle cx="61" cy="${eyeY}" r="6.5" fill="#160b2e"/>` +
    `<circle cx="41" cy="${eyeY - 2}" r="2.2" fill="#fff"/><circle cx="63" cy="${eyeY - 2}" r="2.2" fill="#fff"/>`;
  const mouth = seed % 2 === 0
    ? `<path d="M40 70 Q50 78 60 70" stroke="#160b2e" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<path d="M41 72 L46 66 L51 72 L56 66 L60 72" stroke="#160b2e" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  const sparkles = `<circle cx="14" cy="82" r="3" fill="rgba(255,255,255,.8)"/><circle cx="88" cy="78" r="2.4" fill="rgba(255,255,255,.8)"/><circle cx="82" cy="18" r="2" fill="rgba(255,255,255,.7)"/>`;
  const shape = suitShapeSvg(card.suit, "rgba(255,255,255,.92)").replace(/<\/?svg[^>]*>/g, "");
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${wings}${shape}${horns}${halo}${eyes}${mouth}${sparkles}</svg>`;
}

// Effect kinds: strike (bonus hero damage when its lane is won), guard (blocks
// incoming lane damage), heal, draw, burn (damage next turn), freeze (Warden
// loses energy next turn), leech (heal when its lane is won), rally (power for
// your other lanes), surge (raw power when countering).
const EFFECT_TEXT = {
  strike: (n) => `Strike ${n} — lane win: +${n} dmg`,
  surge: (n) => `Surge +${n} when countering`,
  burn: (n) => `Burn ${n} — scorches next turn`,
  draw: (n) => `Draw ${n} after the clash`,
  guard: (n) => `Guard ${n} — blocks lane dmg`,
  freeze: () => `Freeze — Warden −1 energy`,
  heal: (n) => `Heal ${n} at clash end`,
  leech: (n) => `Leech ${n} — heal on lane win`,
  rally: (n) => `Rally — other lanes +${n}`,
};

function card(id, name, suit, cost, power, effectKind, effectAmount, _longText, motif) {
  const effectText = EFFECT_TEXT[effectKind](effectAmount);
  return { id, name, suit, cost, power, effectKind, effectAmount, effectText, motif };
}

export const CARD_POOL = [
  // EMBER — aggression, burn, strike
  card("cinder-sprite", "Cinder Sprite", "ember", 1, 3, "strike", 1, "Strike 1 — winning lane deals +1", 0),
  card("spark-duelist", "Spark Duelist", "ember", 2, 4, "surge", 2, "Surge — +2 power when countering", 1),
  card("lantern-brute", "Lantern Brute", "ember", 3, 7, "strike", 2, "Strike 2 — winning lane deals +2", 2),
  card("ash-phoenix", "Ash Phoenix", "ember", 4, 8, "burn", 3, "Burn 3 — Warden scorches next turn", 3),
  card("magma-herald", "Magma Herald", "ember", 3, 6, "burn", 2, "Burn 2 — Warden scorches next turn", 4),
  card("pyre-titan", "Pyre Titan", "ember", 4, 10, "strike", 2, "Strike 2 — winning lane deals +2", 5),
  // TIDE — guard, freeze, draw
  card("mist-minnow", "Mist Minnow", "tide", 1, 2, "draw", 1, "Draw 1 card after the clash", 6),
  card("pearl-guardian", "Pearl Guardian", "tide", 2, 4, "guard", 3, "Guard 3 — blocks 3 lane damage", 7),
  card("moon-jelly", "Moon Jelly", "tide", 2, 3, "freeze", 1, "Freeze — Warden −1 energy next turn", 8),
  card("riptide-serpent", "Riptide Serpent", "tide", 3, 7, "freeze", 1, "Freeze — Warden −1 energy next turn", 9),
  card("wave-caller", "Wave Caller", "tide", 3, 5, "draw", 2, "Draw 2 cards after the clash", 10),
  card("abyss-leviathan", "Abyss Leviathan", "tide", 4, 10, "guard", 3, "Guard 3 — blocks 3 lane damage", 11),
  // THORN — heal, leech, rally
  card("briar-cub", "Briar Cub", "thorn", 1, 3, "heal", 2, "Heal 2 when the clash ends", 12),
  card("vine-archer", "Vine Archer", "thorn", 2, 5, "strike", 1, "Strike 1 — winning lane deals +1", 13),
  card("moss-golem", "Moss Golem", "thorn", 3, 6, "guard", 4, "Guard 4 — blocks 4 lane damage", 14),
  card("thorn-matriarch", "Thorn Matriarch", "thorn", 4, 8, "leech", 4, "Leech 4 — heal 4 if this lane wins", 15),
  card("rose-revenant", "Rose Revenant", "thorn", 3, 6, "leech", 3, "Leech 3 — heal 3 if this lane wins", 16),
  card("elder-treant", "Elder Treant", "thorn", 4, 9, "heal", 4, "Heal 4 when the clash ends", 17),
  // STAR — wild, rally, combo fuel
  card("comet-child", "Comet Child", "star", 1, 3, "rally", 1, "Rally — your other lanes +1 power", 18),
  card("meteor-bard", "Meteor Bard", "star", 2, 4, "rally", 2, "Rally — your other lanes +2 power", 19),
  card("star-cartographer", "Star Cartographer", "star", 2, 4, "draw", 1, "Draw 1 card after the clash", 20),
  card("nova-oracle", "Nova Oracle", "star", 3, 7, "heal", 3, "Heal 3 when the clash ends", 21),
  card("eclipse-knight", "Eclipse Knight", "star", 4, 9, "strike", 3, "Strike 3 — winning lane deals +3", 22),
  card("constellation-dragon", "Constellation Dragon", "star", 4, 11, "rally", 2, "Rally — your other lanes +2 power", 23),
];

export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));

/** A fresh physical copy of a pool card (unique instance id for hand tracking). */
let instanceCounter = 0;
export function instantiate(cardId) {
  return { ...CARD_BY_ID[cardId], uid: `${cardId}#${++instanceCounter}` };
}
