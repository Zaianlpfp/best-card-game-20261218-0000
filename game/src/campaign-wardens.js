// campaign-wardens.js — the twelve Warden bosses, their decks, portraits,
// taunts, intent patterns, the three-step difficulty ladder, the draft pool
// and the sixteen relics (12 from Wardens, 4 from Lethal Puzzle milestones).
// All names and art are original.

export const WARDENS = [
  {
    id: "nib", name: "NIB, THE CANDLE THIEF", title: "Steals light, fears the dark",
    hp: 24, energyBonus: 0, skill: 0.35, pattern: "spread", face: "🕯️", hue: "#ff9a3d", accessory: "candle",
    deckSuits: ["ember", "ember", "star"],
    taunts: ["That lantern? Mine now.", "Ooh, shiny. Hand it over!", "I only borrowed the moon. Twice."],
    winLine: "Nib scampers off, pockets full of sparks.",
    loseLine: "Nib blows out your lantern and giggles away.",
  },
  {
    id: "brine", name: "CAPTAIN BRINE", title: "Admiral of the drowned market",
    hp: 28, energyBonus: 0, skill: 0.55, pattern: "guard", face: "🌊", hue: "#2fb9ff", accessory: "wave",
    deckSuits: ["tide", "tide", "ember"],
    taunts: ["The tide takes every lantern, sailor.", "Counter THIS, landlubber!", "My market sells drowned stars."],
    winLine: "Brine salutes and sinks beneath the stalls.",
    loseLine: "Brine hangs your lantern from her mast.",
  },
  {
    id: "moth", name: "MADAME MOTH", title: "She collects porch lights and promises",
    hp: 30, energyBonus: 0, skill: 0.58, pattern: "bait", face: "🦋", hue: "#d9a8ff", accessory: "wings",
    deckSuits: ["star", "star", "thorn"],
    taunts: ["Darling, your lantern matches my wings.", "I only steal lights nobody misses. Yours, soon.", "Flutter closer. The dark is soft."],
    winLine: "Madame Moth curtseys and flutters into the rafters.",
    loseLine: "Madame Moth pins your lantern to her collection board.",
  },
  {
    id: "cinder", name: "GRANDPA CINDER", title: "He lit the first lantern. He'll snuff yours",
    hp: 33, energyBonus: 0, skill: 0.62, pattern: "aggro", face: "🔥", hue: "#ff6a2f", accessory: "flame",
    deckSuits: ["ember", "ember", "thorn"],
    taunts: ["Back in my day, lanterns feared ME.", "Sit. Burn. Learn.", "Your light smells… undercooked."],
    winLine: "Grandpa Cinder chuckles and banks his fire.",
    loseLine: "Grandpa Cinder toasts marshmallows on your lantern.",
  },
  {
    id: "bellkeeper", name: "THE BELLKEEPER", title: "He rings the drowned bell at eclipse",
    hp: 35, energyBonus: 0, skill: 0.66, pattern: "guard", face: "🔔", hue: "#3fd2c9", accessory: "bell",
    deckSuits: ["tide", "tide", "star"],
    taunts: ["Hear it? The bell counts your turns.", "Every fourth toll, the wheel turns backward.", "I guard the deep. The deep guards me."],
    winLine: "The Bellkeeper bows; somewhere below, the bell falls silent.",
    loseLine: "The Bellkeeper tolls once for your lantern.",
  },
  {
    id: "briar", name: "MOTHER BRIAR", title: "She prunes heroes like hedges",
    hp: 37, energyBonus: 1, skill: 0.7, pattern: "stack", face: "🌹", hue: "#58d977", accessory: "rose",
    deckSuits: ["thorn", "thorn", "tide"],
    taunts: ["Grow, little weed. Then be pruned.", "Every thorn here knows your name.", "My garden eats lanterns, dear."],
    winLine: "Mother Briar bows and blooms open the gate.",
    loseLine: "Mother Briar plants your lantern in her hedge.",
  },
  {
    id: "drowned", name: "THE DROWNED QUEEN", title: "Her crown rusts. Her grudge doesn't",
    hp: 39, energyBonus: 1, skill: 0.78, pattern: "guard", face: "👑", hue: "#3fd2c9", accessory: "crown",
    deckSuits: ["tide", "tide", "star"],
    taunts: ["Kneel, or the deep kneels you.", "Every lantern I drowned still glows below.", "The court of tides finds you… dry."],
    winLine: "The Drowned Queen rises, nods, and lets you pass.",
    loseLine: "The Drowned Queen adds your lantern to her sunken court.",
  },
  {
    id: "comet", name: "CAPTAIN COMET", title: "Fastest lantern-thief in the falling sky",
    hp: 41, energyBonus: 1, skill: 0.82, pattern: "aggro", face: "☄️", hue: "#ffb03a", accessory: "comet",
    deckSuits: ["star", "ember", "ember"],
    taunts: ["Blink and your light is in my cargo hold!", "I outran the eclipse. Twice. Today.", "Speed, Lanternbearer. Can you counter speed?"],
    winLine: "Captain Comet salutes and streaks off into the dark.",
    loseLine: "Captain Comet tows your lantern behind his tail.",
  },
  {
    id: "eclipse", name: "SISTER ECLIPSE", title: "She collects unlit moons",
    hp: 43, energyBonus: 0, skill: 0.85, pattern: "bait", face: "🌑", hue: "#c792ff", accessory: "moon",
    deckSuits: ["star", "star", "thorn"],
    taunts: ["Your light is a loan. I collect.", "Even stars kneel to the dark.", "Count your suits. I already have."],
    winLine: "Sister Eclipse returns one stolen moon.",
    loseLine: "Sister Eclipse shelves your lantern with the moons.",
  },
  {
    id: "hollow", name: "THE HOLLOW KING", title: "An empty throne, a full grudge",
    hp: 46, energyBonus: 1, skill: 0.92, pattern: "stack", face: "🦌", hue: "#a8e63d", accessory: "antler",
    deckSuits: ["thorn", "ember", "star"],
    taunts: ["My kingdom is ash. Yours will match.", "Bow to the hollow, Lanternbearer.", "I wore a crown of light once. Once."],
    winLine: "The Hollow King crumbles into kindling and ash.",
    loseLine: "The Hollow King wears your lantern as his new crown.",
  },
  {
    id: "ash-admiral", name: "THE ASH ADMIRAL", title: "His fleet burned. He kept the flags",
    hp: 49, energyBonus: 1, skill: 0.95, pattern: "aggro", face: "⚓", hue: "#ff8a5c", accessory: "anchor",
    deckSuits: ["ember", "ember", "tide"],
    taunts: ["All hands: take that lantern by storm.", "I have burned better lights than yours, sailor.", "The eclipse is just another tide. I ride it."],
    winLine: "The Ash Admiral strikes his colours and drifts away.",
    loseLine: "The Ash Admiral flies your lantern from his flagship.",
  },
  {
    id: "warden", name: "THE LANTERN WARDEN", title: "Keeper of the last light",
    hp: 52, energyBonus: 1, skill: 1.0, pattern: "bait", face: "🏮", hue: "#ffd76a", accessory: "lantern",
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

/** Each Warden's OATH — the promise shown on the duel table all fight long. */
export const OATHS = {
  nib: "OATH: steal the light, fear the dark", brine: "OATH: the tide collects every lantern",
  moth: "OATH: every porch light is hers", cinder: "OATH: snuff what he once lit",
  bellkeeper: "OATH: toll the wheel backward", briar: "OATH: prune every hero",
  drowned: "OATH: drown the court in rust", comet: "OATH: outrun the eclipse",
  eclipse: "OATH: collect every unlit moon", hollow: "OATH: fill the empty throne",
  "ash-admiral": "OATH: burn the fleet, keep the flags", warden: "OATH: no lantern leaves the wall",
};

export const RELICS = [
  { id: "ember-heart", name: "EMBER HEART", text: "Your Ember cards gain +1 power.", icon: "▲" },
  { id: "tide-pearl", name: "TIDE PEARL", text: "Heal 2 at the start of every turn.", icon: "●" },
  { id: "kindle-crown", name: "KINDLE CROWN", text: "Win 2+ lanes in a clash: +1 light next turn.", icon: "♛" },
  { id: "thorn-crown", name: "THORN CROWN", text: "Guard effects block +2 more.", icon: "◆" },
  { id: "tide-chalice", name: "TIDE CHALICE", text: "Draw up to 6 cards every turn.", icon: "🍶" },
  { id: "star-compass", name: "STAR COMPASS", text: "Combos grant +2 extra power.", icon: "✦" },
  { id: "overkill-lens", name: "OVERKILL LENS", text: "LANTERN SURGE triggers at margin 5, +4 dmg.", icon: "◎" },
  { id: "golden-wick", name: "GOLDEN WICK", text: "+1 lanternlight every turn.", icon: "☀" },
  { id: "eclipse-charm", name: "ECLIPSE CHARM", text: "On ECLIPSE turns your counters gain +4 instead of +2.", icon: "🌑" },
  { id: "fusion-core", name: "FUSION CORE", text: "You may FUSE twice each turn.", icon: "✺" },
  { id: "radiant-prism", name: "RADIANT PRISM", text: "Radiant (fused) cards gain +3 power.", icon: "◇" },
  { id: "star-sigil", name: "STAR SIGIL", text: "Star cards gain +2 power instead of +1.", icon: "✧" },
  { id: "ember-fang", name: "EMBER FANG", text: "Your Strike effects deal +1 damage.", icon: "▲" },
  { id: "thorn-heart", name: "THORN HEART", text: "Your Thorns reflect +2 damage.", icon: "❀" },
  { id: "tide-ward", name: "TIDE WARD", text: "You take 2 less damage from each lost lane.", icon: "●" },
  { id: "dawn-lantern", name: "DAWN LANTERN", text: "+6 max HP; heal 2 when you win 2+ lanes.", icon: "🏮" },
];

/** Relics 13–16 are earned at Lethal Puzzle milestones, not from Wardens. */
export const PUZZLE_RELIC_MILESTONES = [
  { solved: 6, relicId: "ember-fang" },
  { solved: 12, relicId: "thorn-heart" },
  { solved: 18, relicId: "tide-ward" },
  { solved: 24, relicId: "dawn-lantern" },
];

/** Cards offered in the post-win draft (the strongest, most combo-friendly). */
export const DRAFT_POOL = [
  "pyre-titan", "ash-phoenix", "abyss-leviathan", "riptide-serpent",
  "thorn-matriarch", "elder-treant", "eclipse-knight", "constellation-dragon",
  "nova-oracle", "lantern-brute", "wave-caller", "rose-revenant",
  "solar-phoenix", "ocean-titan", "world-tree", "galaxy-dragon",
  "pyre-queen", "deep-siren", "hollow-stag", "zenith-queen",
  "wildfire-djinn", "kraken-cub", "bloom-witch", "supernova",
  "ember-colossus", "moonfall-leviathan", "verdant-colossus", "eclipse-dragon",
  "ash-dragon", "coral-queen", "elder-briar", "nova-knight",
  "furnace-knight", "ice-warden", "venom-rose", "eclipse-dancer",
];

/** Original hooded-Warden portrait as inline SVG, recoloured per Warden. */
export function wardenPortraitSvg(warden, shattered = false) {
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
    wings: `<path d="M30 34 Q4 14 6 34 Q8 52 30 50 Z" fill="#d9a8ff" opacity=".85"/><path d="M70 34 Q96 14 94 34 Q92 52 70 50 Z" fill="#d9a8ff" opacity=".85"/><circle cx="18" cy="34" r="5" fill="#6d35b8"/><circle cx="82" cy="34" r="5" fill="#6d35b8"/><path d="M44 14 Q38 4 32 4 M56 14 Q62 4 68 4" stroke="#e8dcff" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    bell: `<path d="M50 6 Q66 18 66 36 L72 46 L28 46 L34 36 Q34 18 50 6Z" fill="#ffc93d" stroke="#b8860b" stroke-width="2.5"/><circle cx="50" cy="52" r="6" fill="#e08a00"/><path d="M14 84 Q32 72 50 84 Q68 96 86 84 L86 100 L14 100Z" fill="#1577c4" opacity=".8"/>`,
    comet: `<circle cx="74" cy="26" r="13" fill="#fff3c4"/><path d="M64 18 L22 4 L58 30 L18 26 L60 38 Z" fill="#ffb03a" opacity=".9"/>`,
    anchor: `<circle cx="78" cy="16" r="7" fill="none" stroke="#e8dcff" stroke-width="4"/><path d="M78 23 L78 58 M62 38 L94 38 M60 48 Q62 66 78 66 Q94 66 96 48 M60 48 L54 42 M60 48 L66 42 M96 48 L90 42 M96 48 L102 42" stroke="#e8dcff" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill="#1d1238"/>
    <circle cx="50" cy="46" r="40" fill="${c}" opacity=".28"/>
    <path d="M50 8 Q84 20 82 58 Q80 92 50 96 Q20 92 18 58 Q16 20 50 8Z" fill="${c}"/>
    <path d="M50 22 Q72 30 71 56 Q70 80 50 83 Q30 80 29 56 Q28 30 50 22Z" fill="#160b2e"/>
    <circle cx="40" cy="52" r="5" fill="#ffe28a"/><circle cx="60" cy="52" r="5" fill="#ffe28a"/>
    <path d="M40 68 Q50 62 60 68" stroke="#ffe28a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    ${extras[warden.accessory] || ""}
    ${shattered ? `<path d="M50 6 L44 30 L58 44 L46 62 L56 84 L50 98 M44 30 L28 38 M58 44 L76 50 M46 62 L30 72" stroke="#e8dcff" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="50" cy="46" r="44" fill="none" stroke="#c21847" stroke-width="4" stroke-dasharray="8 6"/>` : ""}
  </svg>`;
}
