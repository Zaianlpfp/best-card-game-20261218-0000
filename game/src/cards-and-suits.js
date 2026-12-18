// cards-and-suits.js — the four original suits (shape + colour, never text alone)
// and the full 96-card pool every deck is built from (24 named cards per suit,
// two 5-cost legendaries each). Also home of the COUP wheel and FUSION.

export const SUITS = {
  ember: { name: "BLADE", shape: "dagger",   color: "#ff4d5e", beats: "thorn", motto: "cuts Ivy" },
  tide:  { name: "VEIL",  shape: "mask",     color: "#7a86ff", beats: "ember", motto: "smothers Blade" },
  thorn: { name: "IVY",   shape: "leaf",     color: "#2fbf71", beats: "tide",  motto: "chokes Veil" },
  star:  { name: "CROWN", shape: "crown",    color: "#ffc93d", beats: null,    motto: "wild crown" },
};
export const SUIT_ORDER = ["ember", "tide", "thorn", "star"];

/**
 * True when suit A counters suit B. Normal wheel: Blade>Ivy>Veil>Blade.
 * On an COUP TURN (every 4th turn) the wheel REVERSES: Blade>Veil,
 * Veil>Ivy, Ivy>Blade — yesterday's counter is today's victim.
 */
export function suitCounters(a, b, eclipse = false) {
  if (!SUITS[a] || !SUITS[b] || a === b) return false;
  return eclipse ? SUITS[b].beats === a : SUITS[a].beats === b;
}

/** Every 4th turn is an Coup turn; the turn before it warns the player. */
export const isCoupTurn = (turn) => turn > 0 && turn % 4 === 0;
export const isCoupWarningTurn = (turn) => turn > 0 && turn % 4 === 3;

/** The faction's big shape as inline SVG — dagger, mask, ivy diamond, crown. */
export function suitShapeSvg(suit, fill = "#ffffff") {
  const shapes = {
    ember: `<path d="M50 2 L62 58 L50 70 L38 58 Z" fill="${fill}"/><rect x="26" y="68" width="48" height="9" rx="4" fill="${fill}"/><rect x="45" y="77" width="10" height="16" rx="4" fill="rgba(0,0,0,.35)"/>`,
    tide: `<path d="M12 30 Q50 8 88 30 Q86 72 50 94 Q14 72 12 30Z" fill="${fill}"/><ellipse cx="35" cy="44" rx="9" ry="6" fill="rgba(0,0,0,.45)"/><ellipse cx="65" cy="44" rx="9" ry="6" fill="rgba(0,0,0,.45)"/><path d="M36 68 Q50 76 64 68" stroke="rgba(0,0,0,.45)" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    thorn: `<path d="M50 2 L78 50 L50 98 L22 50 Z" fill="${fill}"/><path d="M50 20 L64 50 L50 80 L36 50 Z" fill="rgba(0,0,0,.28)"/><path d="M50 2 L56 26 L44 26 Z" fill="rgba(255,255,255,.65)"/>`,
    star: `<path d="M8 78 L14 30 L36 52 L50 16 L64 52 L86 30 L92 78 Z" fill="${fill}"/><rect x="8" y="78" width="84" height="11" rx="4" fill="${fill}"/><circle cx="50" cy="62" r="7" fill="rgba(0,0,0,.35)"/>`,
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${shapes[suit] || shapes.star}</svg>`;
}

/**
 * Card art: the faction shape as a court creature — eyes, horns, fins, leaves or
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
  const radiantRing = card.radiant
    ? `<circle cx="50" cy="50" r="46" fill="none" stroke="#ffe28a" stroke-width="5" stroke-dasharray="10 7"/><circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,226,138,.55)" stroke-width="3"/>`
    : "";
  // Silhouette by name keyword, so the 96 read as creatures, not recolors.
  const n = card.name.toLowerCase();
  const kind =
    /dragon|phoenix|djinn/.test(n) ? `<path d="M22 44 Q2 22 8 6 Q24 16 30 34 Z M78 44 Q98 22 92 6 Q76 16 70 34 Z" fill="rgba(255,215,106,.9)"/>` :
    /queen|oracle|witch|siren|matriarch/.test(n) ? `<path d="M32 22 L38 8 L50 18 L62 8 L68 22 Z" fill="#ffc93d" stroke="#b8860b" stroke-width="2"/>` :
    /knight|guardian|warden|golem|colossus|titan|brute/.test(n) ? `<path d="M50 78 L72 70 L72 92 Q50 100 28 92 L28 70 Z" fill="rgba(20,16,33,.55)" stroke="#ffe28a" stroke-width="3"/>` :
    /fox|hound|stag|serpent|leviathan|kraken/.test(n) ? `<path d="M30 26 L24 6 L42 18 Z M70 26 L76 6 L58 18 Z" fill="rgba(255,255,255,.9)"/>` :
    /treant|tree|briar|rose|bloom|moss|vine/.test(n) ? `<circle cx="28" cy="20" r="10" fill="rgba(88,217,119,.85)"/><circle cx="72" cy="20" r="10" fill="rgba(88,217,119,.85)"/><circle cx="50" cy="12" r="9" fill="rgba(255,77,109,.9)"/>` :
    /eclipse|moon|nova|star|comet|galaxy|zenith|supernova/.test(n) ? `<path d="M50 0 L55 14 L70 8 L58 20 L72 26 L56 28 L60 42 L50 30 L40 42 L44 28 L28 26 L42 20 L30 8 L45 14 Z" fill="#ffe28a"/>` : "";
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${wings}${shape}${kind}${horns}${halo}${eyes}${mouth}${sparkles}${radiantRing}</svg>`;
}

// Eleven effect kinds: strike (bonus hero damage when its lane is won), guard
// (blocks incoming lane damage), heal, draw, burn (damage next turn), freeze
// (Champion loses energy next turn), leech (heal when its lane is won), rally
// (power for your other lanes), surge (raw power when countering), kindle
// (extra Influence next turn), thorns (reflect damage when its lane is lost).
// Every card carries a full effect line for hand/draft size and a short line
// for lane size, so no card text is ever clipped on the table.
const EFFECT_TEXT = {
  strike: (n) => `Strike ${n} — lane win +${n} dmg`,
  surge: (n) => `Surge +${n} when countering`,
  burn: (n) => `Poison ${n} — ticks next turn`,
  draw: (n) => `Draw ${n} after the clash`,
  guard: (n) => `Guard ${n} — blocks lane dmg`,
  freeze: (n) => `Banish — Champion −${n} Influence`,
  heal: (n) => `Heal ${n} at clash end`,
  leech: (n) => `Siphon ${n} — heal on lane win`,
  rally: (n) => `Rally — other lanes +${n}`,
  kindle: (n) => `Intrigue +${n} Influence next turn`,
  thorns: (n) => `Retaliate ${n} — reflect lane loss`,
};
const EFFECT_SHORT = {
  strike: (n) => `Strike ${n}`,
  surge: (n) => `Surge +${n}`,
  burn: (n) => `Poison ${n}`,
  draw: (n) => `Draw ${n}`,
  guard: (n) => `Guard ${n}`,
  freeze: (n) => `Banish −${n}⚡`,
  heal: (n) => `Heal ${n}`,
  leech: (n) => `Siphon ${n}`,
  rally: (n) => `Rally +${n}`,
  kindle: (n) => `Intrigue +${n}⚡`,
  thorns: (n) => `Retaliate ${n}`,
};

function card(id, name, suit, cost, power, effectKind, effectAmount, motif) {
  return {
    id, name, suit, cost, power, effectKind, effectAmount, motif,
    effectText: EFFECT_TEXT[effectKind](effectAmount),
    effectShort: EFFECT_SHORT[effectKind](effectAmount),
  };
}

export const CARD_POOL = [
  // BLADE — aggression, burn, strike, kindle (18)
  card("cinder-sprite", "Dagger Page", "ember", 1, 3, "strike", 1, 0),
  card("spark-duelist", "Scarlet Duelist", "ember", 2, 4, "surge", 2, 1),
  card("lantern-brute", "Headsman Brute", "ember", 3, 7, "strike", 2, 2),
  card("ash-phoenix", "Crimson Phoenix", "ember", 4, 8, "burn", 3, 3),
  card("magma-herald", "Herald of War", "ember", 3, 6, "burn", 2, 4),
  card("pyre-titan", "Siege Titan", "ember", 4, 10, "strike", 2, 5),
  card("ember-imp", "Knife Imp", "ember", 1, 2, "kindle", 1, 24),
  card("magma-mole", "Tunnel Sapper", "ember", 1, 3, "strike", 1, 25),
  card("coal-hound", "War Hound", "ember", 2, 4, "strike", 2, 26),
  card("flare-fox", "Scarlet Fox", "ember", 2, 5, "surge", 2, 27),
  card("torch-bearer", "Banner Bearer", "ember", 2, 3, "kindle", 1, 28),
  card("ash-wraith", "Pale Assassin", "ember", 2, 4, "burn", 1, 29),
  card("cinder-knight", "Crimson Knight", "ember", 3, 6, "strike", 2, 30),
  card("furnace-golem", "Iron Golem", "ember", 3, 7, "burn", 2, 31),
  card("slag-serpent", "Steel Serpent", "ember", 3, 5, "surge", 3, 32),
  card("wildfire-djinn", "War Djinn", "ember", 4, 8, "burn", 3, 33),
  card("pyre-queen", "Scarlet Queen", "ember", 4, 9, "strike", 3, 34),
  card("solar-phoenix", "Phoenix Sovereign", "ember", 5, 12, "burn", 4, 35),
  // VEIL — guard, freeze, draw (18)
  card("mist-minnow", "Veiled Page", "tide", 1, 2, "draw", 1, 6),
  card("pearl-guardian", "Masked Guardian", "tide", 2, 4, "guard", 3, 7),
  card("moon-jelly", "Silk Medusa", "tide", 2, 3, "freeze", 1, 8),
  card("riptide-serpent", "Whisper Serpent", "tide", 3, 7, "freeze", 1, 9),
  card("wave-caller", "Court Whisperer", "tide", 3, 5, "draw", 2, 10),
  card("abyss-leviathan", "Veiled Leviathan", "tide", 4, 10, "guard", 3, 11),
  card("bubble-sprite", "Silk Sprite", "tide", 1, 2, "draw", 1, 36),
  card("mist-fox", "Veil Fox", "tide", 1, 3, "guard", 1, 37),
  card("coral-knight", "Masked Knight", "tide", 2, 4, "guard", 2, 38),
  card("frost-otter", "Silver Otter", "tide", 2, 4, "freeze", 1, 39),
  card("tide-dancer", "Veil Dancer", "tide", 2, 5, "draw", 1, 40),
  card("glacier-bear", "Marble Bear", "tide", 3, 7, "guard", 3, 41),
  card("storm-petrel", "Court Raven", "tide", 3, 6, "freeze", 1, 42),
  card("pearl-oracle", "Veiled Oracle", "tide", 3, 5, "draw", 2, 43),
  card("wave-knight", "Silver Knight", "tide", 3, 7, "surge", 2, 44),
  card("kraken-cub", "Veiled Kraken", "tide", 4, 9, "strike", 2, 45),
  card("deep-siren", "Velvet Siren", "tide", 4, 8, "freeze", 2, 46),
  card("ocean-titan", "Titan of Veils", "tide", 5, 12, "guard", 4, 47),
  // IVY — heal, leech, rally, thorns (18)
  card("briar-cub", "Briar Cub", "thorn", 1, 3, "heal", 2, 12),
  card("vine-archer", "Ivy Archer", "thorn", 2, 5, "strike", 1, 13),
  card("moss-golem", "Garden Golem", "thorn", 3, 6, "guard", 4, 14),
  card("thorn-matriarch", "Ivy Matriarch", "thorn", 4, 8, "leech", 4, 15),
  card("rose-revenant", "Rose Revenant", "thorn", 3, 6, "leech", 3, 16),
  card("elder-treant", "Elder Treant", "thorn", 4, 9, "heal", 4, 17),
  card("sprout-imp", "Sprout Imp", "thorn", 1, 2, "heal", 2, 48),
  card("seed-sprite", "Seed Sprite", "thorn", 1, 3, "rally", 1, 49),
  card("thorn-wolf", "Briar Wolf", "thorn", 2, 5, "thorns", 2, 50),
  card("pollen-pixie", "Pollen Pixie", "thorn", 2, 3, "rally", 2, 51),
  card("fern-archer", "Fern Archer", "thorn", 2, 4, "strike", 2, 52),
  card("bark-bear", "Bark Bear", "thorn", 3, 7, "guard", 3, 53),
  card("ivy-serpent", "Ivy Serpent", "thorn", 3, 6, "leech", 3, 54),
  card("briar-knight", "Briar Knight", "thorn", 3, 6, "thorns", 3, 55),
  card("bloom-witch", "Bloom Witch", "thorn", 4, 8, "heal", 4, 56),
  card("root-titan", "Root Titan", "thorn", 4, 10, "guard", 3, 57),
  card("hollow-stag", "Hollow Stag", "thorn", 4, 9, "leech", 4, 58),
  card("world-tree", "World Tree", "thorn", 5, 11, "heal", 5, 59),
  // CROWN — wild, rally, combo fuel (18)
  card("comet-child", "Crown Page", "star", 1, 3, "rally", 1, 18),
  card("meteor-bard", "Court Bard", "star", 2, 4, "rally", 2, 19),
  card("star-cartographer", "Court Cartographer", "star", 2, 4, "draw", 1, 20),
  card("nova-oracle", "Crown Oracle", "star", 3, 7, "heal", 3, 21),
  card("eclipse-knight", "Hollow Knight", "star", 4, 9, "strike", 3, 22),
  card("constellation-dragon", "Crown Dragon", "star", 4, 11, "rally", 2, 23),
  card("star-moth", "Velvet Moth", "star", 1, 2, "draw", 1, 60),
  card("twinkle-cat", "Palace Cat", "star", 1, 3, "surge", 1, 61),
  card("comet-fox", "Gilded Fox", "star", 2, 5, "surge", 2, 62),
  card("void-bard", "Exiled Bard", "star", 2, 4, "rally", 2, 63),
  card("quasar-imp", "Crown Imp", "star", 2, 3, "kindle", 1, 64),
  card("astral-knight", "Royal Knight", "star", 3, 7, "strike", 2, 65),
  card("orbit-owl", "Court Owl", "star", 3, 5, "draw", 2, 66),
  card("eclipse-wolf", "Hollow Wolf", "star", 3, 6, "leech", 3, 67),
  card("nebula-whale", "Royal Whale", "star", 4, 9, "heal", 3, 68),
  card("supernova", "The Coronation", "star", 4, 10, "burn", 3, 69),
  card("zenith-queen", "Hollow Queen", "star", 4, 9, "rally", 2, 70),
  card("galaxy-dragon", "Dragon Sovereign", "star", 5, 13, "rally", 2, 71),
  // ---- v3 expansion: +6 per suit (24/suit, 96 total), incl. a 2nd legendary each ----
  card("ember-wisp", "Blade Wisp", "ember", 1, 2, "surge", 2, 72),
  card("cinder-viper", "Dagger Viper", "ember", 2, 5, "burn", 1, 73),
  card("pyre-dancer", "Blade Dancer", "ember", 3, 5, "rally", 2, 74),
  card("furnace-knight", "Forge Knight", "ember", 3, 7, "strike", 1, 75),
  card("ash-dragon", "Crimson Dragon", "ember", 4, 9, "burn", 2, 76),
  card("ember-colossus", "Scarlet Colossus", "ember", 5, 11, "strike", 3, 77),
  card("rain-sprite", "Whisper Sprite", "tide", 1, 3, "freeze", 1, 78),
  card("tide-archer", "Veiled Archer", "tide", 2, 5, "strike", 1, 79),
  card("mist-dancer", "Mask Dancer", "tide", 2, 4, "rally", 1, 80),
  card("ice-warden", "Marble Sentinel", "tide", 3, 5, "freeze", 2, 81),
  card("coral-queen", "Veiled Queen", "tide", 4, 9, "heal", 3, 82),
  card("moonfall-leviathan", "Midnight Leviathan", "tide", 5, 11, "freeze", 2, 83),
  card("acorn-imp", "Acorn Imp", "thorn", 1, 3, "thorns", 1, 84),
  card("bramble-fox", "Bramble Fox", "thorn", 2, 4, "leech", 2, 85),
  card("fern-knight", "Fern Knight", "thorn", 3, 7, "strike", 2, 86),
  card("venom-rose", "Venom Rose", "thorn", 3, 6, "burn", 2, 87),
  card("elder-briar", "Elder Briar", "thorn", 4, 8, "thorns", 3, 88),
  card("verdant-colossus", "Verdant Colossus", "thorn", 5, 13, "guard", 3, 89),
  card("dust-sprite", "Dust Sprite", "star", 1, 2, "kindle", 1, 90),
  card("comet-knight", "Gilded Knight", "star", 2, 5, "strike", 1, 91),
  card("starlight-bard", "Gilded Bard", "star", 2, 3, "draw", 1, 92),
  card("eclipse-dancer", "Hollow Dancer", "star", 3, 6, "rally", 2, 93),
  card("nova-knight", "Crown Knight", "star", 4, 9, "surge", 3, 94),
  card("eclipse-dragon", "Hollow Dragon", "star", 5, 12, "strike", 3, 95),
];

export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));

/** A fresh physical copy of a pool card (unique instance id for hand tracking). */
let instanceCounter = 0;
export function instantiate(cardId) {
  return { ...CARD_BY_ID[cardId], uid: `${cardId}#${++instanceCounter}` };
}

/** All effects a card carries (a Gilded fusion carries both parents'). */
export function effectsOf(card) {
  return [{ kind: card.effectKind, amount: card.effectAmount }, ...(card.extraEffects || [])];
}

/**
 * FUSION: merge two same-suit hand cards into one GILDED card — combined
 * power +2, combined effects, cost = ceil(3/4 of the pair). One lane slot,
 * one big body: built to trigger ROYAL SURGE. Returns null if illegal.
 */
export function fuseCards(a, b) {
  if (!a || !b || a.uid === b.uid || a.suit !== b.suit || a.radiant || b.radiant) return null;
  const lead = a.power >= b.power ? a : b;
  const other = lead === a ? b : a;
  const merged = effectsOf(a).concat(effectsOf(b));
  // Collapse same-kind effects into one bigger number for readable card text.
  const byKind = new Map();
  for (const e of merged) byKind.set(e.kind, (byKind.get(e.kind) || 0) + e.amount);
  const kinds = [...byKind.entries()].map(([kind, amount]) => ({ kind, amount }));
  const primary = kinds[0];
  return {
    id: `radiant-${lead.id}`, uid: `radiant#${++instanceCounter}`,
    name: `✦ ${lead.name}`, suit: lead.suit,
    cost: Math.ceil((a.cost + b.cost) * 0.75),
    power: a.power + b.power + 2,
    effectKind: primary.kind, effectAmount: primary.amount,
    extraEffects: kinds.slice(1),
    motif: lead.motif, radiant: true, fusedFrom: [a.id, b.id],
    effectText: kinds.map((e) => EFFECT_TEXT[e.kind](e.amount)).join(" · "),
    effectShort: kinds.map((e) => EFFECT_SHORT[e.kind](e.amount)).join(" + "),
  };
}
