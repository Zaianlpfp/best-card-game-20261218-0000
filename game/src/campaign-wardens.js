// campaign-wardens.js — the eight Warden bosses, their decks, portraits,
// taunts, the three-step difficulty ladder, the draft pool and the eight
// relics they drop. All names and art are original.

export const WARDENS = [
  {
    id: "nib", name: "NIB, THE CANDLE THIEF", title: "Steals light, fears the dark",
    hp: 24, energyBonus: 0, skill: 0.35, face: "🕯️", hue: "#ff9a3d", accessory: "candle",
    deckSuits: ["ember", "ember", "star"],
    taunts: ["That lantern? Mine now.", "Ooh, shiny. Hand it over!", "I only borrowed the moon. Twice."],
    winLine: "Nib scampers off, pockets full of sparks.",
    loseLine: "Nib blows out your lantern and giggles away.",
  },
  {
    id: "brine", name: "CAPTAIN BRINE", title: "Admiral of the drowned market",
    hp: 28, energyBonus: 0, skill: 0.55, face: "🌊", hue: "#2fb9ff", accessory: "wave",
    deckSuits: ["tide", "tide", "ember"],
    taunts: ["The tide takes every lantern, sailor.", "Counter THIS, landlubber!", "My market sells drowned stars."],
    winLine: "Brine salutes and sinks beneath the stalls.",
    loseLine: "Brine hangs your lantern from her mast.",
  },
  {
    id: "cinder", name: "GRANDPA CINDER", title: "He lit the first lantern. He'll snuff yours",
    hp: 31, energyBonus: 0, skill: 0.62, face: "🔥", hue: "#ff6a2f", accessory: "flame",
    deckSuits: ["ember", "ember", "thorn"],
    taunts: ["Back in my day, lanterns feared ME.", "Sit. Burn. Learn.", "Your light smells… undercooked."],
    winLine: "Grandpa Cinder chuckles and banks his fire.",
    loseLine: "Grandpa Cinder toasts marshmallows on your lantern.",
  },
  {
    id: "briar", name: "MOTHER BRIAR", title: "She prunes heroes like hedges",
    hp: 33, energyBonus: 1, skill: 0.7, face: "🌹", hue: "#58d977", accessory: "rose",
    deckSuits: ["thorn", "thorn", "tide"],
    taunts: ["Grow, little weed. Then be pruned.", "Every thorn here knows your name.", "My garden eats lanterns, dear."],
    winLine: "Mother Briar bows and blooms open the gate.",
    loseLine: "Mother Briar plants your lantern in her hedge.",
  },
  {
    id: "drowned", name: "THE DROWNED QUEEN", title: "Her crown rusts. Her grudge doesn't",
    hp: 35, energyBonus: 1, skill: 0.78, face: "👑", hue: "#3fd2c9", accessory: "crown",
    deckSuits: ["tide", "tide", "star"],
    taunts: ["Kneel, or the deep kneels you.", "Every lantern I drowned still glows below.", "The court of tides finds you… dry."],
    winLine: "The Drowned Queen rises, nods, and lets you pass.",
    loseLine: "The Drowned Queen adds your lantern to her sunken court.",
  },
  {
    id: "eclipse", name: "SISTER ECLIPSE", title: "She collects unlit moons",
    hp: 37, energyBonus: 0, skill: 0.85, face: "🌑", hue: "#c792ff", accessory: "moon",
    deckSuits: ["star", "star", "thorn"],
    taunts: ["Your light is a loan. I collect.", "Even stars kneel to the dark.", "Count your suits. I already have."],
    winLine: "Sister Eclipse returns one stolen moon.",
    loseLine: "Sister Eclipse shelves your lantern with the moons.",
  },
  {
    id: "hollow", name: "THE HOLLOW KING", title: "An empty throne, a full grudge",
    hp: 40, energyBonus: 1, skill: 0.92, face: "🦌", hue: "#a8e63d", accessory: "antler",
    deckSuits: ["thorn", "ember", "star"],
    taunts: ["My kingdom is ash. Yours will match.", "Bow to the hollow, Lanternbearer.", "I wore a crown of light once. Once."],
    winLine: "The Hollow King crumbles into kindling and ash.",
    loseLine: "The Hollow King wears your lantern as his new crown.",
  },
  {
    id: "warden", name: "THE LANTERN WARDEN", title: "Keeper of the last light",
    hp: 44, energyBonus: 1, skill: 1.0, face: "🏮", hue: "#ffd76a", accessory: "lantern",
    deckSuits: ["ember", "tide", "thorn", "star"],
    taunts: ["Every lantern falls. Yours is next.", "I have read your hand since birth.", "Light all four suits — if you dare."],
    winLine: "The Warden kneels. The last light is yours.",
    loseLine: "The Warden adds your lantern to the wall of fallen lights.",
  },
];

/**
 * The difficulty ladder. KINDLED is a gentler first climb, BLAZING is the
 * intended duel, INFERNO gives every Warden more health, an extra
 * lanternlight and near-perfect intent — and you less health to spare.
 */
export const DIFFICULTIES = [
  { id: "kindled", label: "🕯 KINDLED", hpMult: 0.85, energyBonus: 0, skillDelta: -0.15, playerHp: 34 },
  { id: "blazing", label: "🔥 BLAZING", hpMult: 1.0, energyBonus: 0, skillDelta: 0, playerHp: 30 },
  { id: "inferno", label: "🌋 INFERNO", hpMult: 1.2, energyBonus: 1, skillDelta: 0.1, playerHp: 28 },
];
export const difficultyById = (id) => DIFFICULTIES.find((d) => d.id === id) || DIFFICULTIES[1];

export const RELICS = [
  { id: "ember-heart", name: "EMBER HEART", text: "Your Ember cards gain +1 power.", icon: "▲" },
  { id: "tide-pearl", name: "TIDE PEARL", text: "Heal 2 at the start of every turn.", icon: "●" },
  { id: "kindle-crown", name: "KINDLE CROWN", text: "Win 2+ lanes in a clash: +1 light next turn.", icon: "♛" },
  { id: "thorn-crown", name: "THORN CROWN", text: "Guard effects block +2 more.", icon: "◆" },
  { id: "tide-chalice", name: "TIDE CHALICE", text: "Draw up to 6 cards every turn.", icon: "🍶" },
  { id: "star-compass", name: "STAR COMPASS", text: "Combos grant +2 extra power.", icon: "✦" },
  { id: "overkill-lens", name: "OVERKILL LENS", text: "LANTERN SURGE triggers at margin 5, +4 dmg.", icon: "◎" },
  { id: "golden-wick", name: "GOLDEN WICK", text: "+1 lanternlight every turn.", icon: "☀" },
];

/** Cards offered in the post-win draft (the strongest, most combo-friendly). */
export const DRAFT_POOL = [
  "pyre-titan", "ash-phoenix", "abyss-leviathan", "riptide-serpent",
  "thorn-matriarch", "elder-treant", "eclipse-knight", "constellation-dragon",
  "nova-oracle", "lantern-brute", "wave-caller", "rose-revenant",
  "solar-phoenix", "ocean-titan", "world-tree", "galaxy-dragon",
  "pyre-queen", "deep-siren", "hollow-stag", "zenith-queen",
  "wildfire-djinn", "kraken-cub", "bloom-witch", "supernova",
];

/** Original hooded-Warden portrait as inline SVG, recoloured per Warden. */
export function wardenPortraitSvg(warden) {
  const c = warden.hue;
  const extras = {
    candle: `<rect x="70" y="18" width="9" height="26" rx="3" fill="#fff6e0"/><path d="M74 4 Q82 14 74 20 Q67 14 74 4Z" fill="#ffc93d"/>`,
    wave: `<path d="M8 84 Q26 68 44 84 Q62 100 80 84 Q90 76 96 84 L96 100 L8 100Z" fill="#1577c4" opacity=".85"/>`,
    flame: `<path d="M74 2 Q90 22 82 38 Q76 50 66 44 Q56 38 62 22 Q66 12 74 2Z" fill="#ff7a2f"/><path d="M74 18 Q82 30 76 40 Q70 46 66 38 Q64 28 74 18Z" fill="#ffc93d"/>`,
    rose: `<circle cx="76" cy="26" r="11" fill="#ff4d6d"/><circle cx="76" cy="26" r="5" fill="#c21847"/><path d="M76 37 Q72 52 66 58" stroke="#2c9e4b" stroke-width="4" fill="none"/>`,
    crown: `<path d="M24 26 L30 8 L42 20 L50 4 L58 20 L70 8 L76 26 Z" fill="#ffc93d" stroke="#b8860b" stroke-width="2.5"/><circle cx="50" cy="18" r="4" fill="#3fd2c9"/>`,
    moon: `<path d="M82 8 A20 20 0 1 0 82 44 A15 15 0 1 1 82 8Z" fill="#e8dcff"/>`,
    antler: `<path d="M30 22 Q16 12 14 0 M22 16 Q12 14 6 6 M70 22 Q84 12 86 0 M78 16 Q88 14 94 6" stroke="#e8dcff" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
    lantern: `<rect x="68" y="16" width="24" height="32" rx="7" fill="#ffc93d" stroke="#7a3c10" stroke-width="3"/><circle cx="80" cy="32" r="7" fill="#fff3c4"/>`,
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill="#1d1238"/>
    <circle cx="50" cy="46" r="40" fill="${c}" opacity=".28"/>
    <path d="M50 8 Q84 20 82 58 Q80 92 50 96 Q20 92 18 58 Q16 20 50 8Z" fill="${c}"/>
    <path d="M50 22 Q72 30 71 56 Q70 80 50 83 Q30 80 29 56 Q28 30 50 22Z" fill="#160b2e"/>
    <circle cx="40" cy="52" r="5" fill="#ffe28a"/><circle cx="60" cy="52" r="5" fill="#ffe28a"/>
    <path d="M40 68 Q50 62 60 68" stroke="#ffe28a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    ${extras[warden.accessory] || ""}
  </svg>`;
}
