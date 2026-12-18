// campaign-wardens.js — the twelve Champion bosses, their decks, portraits,
// taunts, intent patterns, the three-step difficulty ladder, the draft pool
// and the sixteen relics (12 from Champions, 4 from Lethal Puzzle milestones).
// All names and art are original.

export const CHAMPIONS = [
  {
    id: "nib", name: "PIP, THE KEY THIEF", title: "Steals keys, fears locked doors",
    hp: 24, energyBonus: 0, skill: 0.35, pattern: "spread", face: "🗝️", hue: "#e8b13d", accessory: "key",
    deckSuits: ["ember", "ember", "star"],
    taunts: ["That key? Mine now.", "Ooh, shiny. Hand it over!", "I only borrowed the crown jewels. Twice."],
    winLine: "Pip scampers off, pockets full of keys.",
    loseLine: "Pip locks you in the cellar and giggles away.",
  },
  {
    id: "brine", name: "DUCHESS VELVET", title: "She smiles. Then the knives come out",
    hp: 28, energyBonus: 0, skill: 0.55, pattern: "guard", face: "🎭", hue: "#7a86ff", accessory: "mask",
    deckSuits: ["tide", "tide", "ember"],
    taunts: ["Smile, darling. The court is watching.", "Counter THIS, usurper!", "My salon sells secrets. Yours, soon."],
    winLine: "Duchess Velvet curtseys and vanishes behind the curtain.",
    loseLine: "Duchess Velvet has you quietly removed from court.",
  },
  {
    id: "moth", name: "MADAME MOTH", title: "She collects masks and promises",
    hp: 30, energyBonus: 0, skill: 0.58, pattern: "bait", face: "🦋", hue: "#d9a8ff", accessory: "wings",
    deckSuits: ["star", "star", "thorn"],
    taunts: ["Darling, your mask matches my wings.", "I only steal faces nobody misses. Yours, soon.", "Flutter closer. The dark is soft."],
    winLine: "Madame Moth curtseys and flutters into the rafters.",
    loseLine: "Madame Moth pins your mask to her collection board.",
  },
  {
    id: "cinder", name: "GENERAL SCARLET", title: "He won every war. He wants the throne",
    hp: 33, energyBonus: 0, skill: 0.62, pattern: "aggro", face: "⚔️", hue: "#ff4d5e", accessory: "sword",
    deckSuits: ["ember", "ember", "thorn"],
    taunts: ["Back in my day, kings feared ME.", "Sit. Burn. Learn.", "Your claim smells… undercooked."],
    winLine: "General Scarlet salutes and sheathes his sword.",
    loseLine: "General Scarlet marches over your claim.",
  },
  {
    id: "bellkeeper", name: "THE CHANCELLOR", title: "He counts every vote. Twice",
    hp: 35, energyBonus: 0, skill: 0.66, pattern: "guard", face: "📜", hue: "#c9a86a", accessory: "scroll",
    deckSuits: ["tide", "tide", "star"],
    taunts: ["Hear it? The court counts your turns.", "Every fourth vote, the wheel turns backward.", "I guard the ledger. The ledger guards me."],
    winLine: "The Chancellor bows; somewhere below, a ledger closes.",
    loseLine: "The Chancellor strikes your name from the roll.",
  },
  {
    id: "briar", name: "MOTHER BRIAR", title: "She prunes courtiers like hedges",
    hp: 37, energyBonus: 1, skill: 0.7, pattern: "stack", face: "🌹", hue: "#58d977", accessory: "rose",
    deckSuits: ["thorn", "thorn", "tide"],
    taunts: ["Grow, little weed. Then be pruned.", "Every thorn here knows your name.", "My garden eats courtiers, dear."],
    winLine: "Mother Briar bows and blooms open the gate.",
    loseLine: "Mother Briar plants your claim in her hedge.",
  },
  {
    id: "drowned", name: "THE VEILED QUEEN", title: "Her face is hidden. Her grudge isn't",
    hp: 39, energyBonus: 1, skill: 0.78, pattern: "guard", face: "🎭", hue: "#7a86ff", accessory: "mask",
    deckSuits: ["tide", "tide", "star"],
    taunts: ["Kneel, or the veil kneels you.", "Every face I veiled still whispers below.", "The court of veils finds you… exposed."],
    winLine: "The Veiled Queen rises, nods, and lets you pass.",
    loseLine: "The Veiled Queen adds your mask to her silent court.",
  },
  {
    id: "comet", name: "THE GILDED CAPTAIN", title: "Fastest blade in the palace guard",
    hp: 41, energyBonus: 1, skill: 0.82, pattern: "aggro", face: "🛡️", hue: "#ffc93d", accessory: "sword",
    deckSuits: ["star", "ember", "ember"],
    taunts: ["Blink and your claim is in my custody!", "I outran the coup. Twice. Today.", "Speed, Usurper. Can you counter speed?"],
    winLine: "The Gilded Captain salutes and steps aside.",
    loseLine: "The Gilded Captain escorts you to the gate. Permanently.",
  },
  {
    id: "eclipse", name: "SISTER HOLLOW", title: "She collects abdicated crowns",
    hp: 43, energyBonus: 0, skill: 0.85, pattern: "bait", face: "🌑", hue: "#c792ff", accessory: "moon",
    deckSuits: ["star", "star", "thorn"],
    taunts: ["Your crown is a loan. I collect.", "Even sovereigns kneel to the hollow.", "Count your suits. I already have."],
    winLine: "Sister Hollow returns one abdicated crown.",
    loseLine: "Sister Hollow shelves your crown with the others.",
  },
  {
    id: "hollow", name: "THE HOLLOW KING", title: "An empty throne, a full grudge",
    hp: 46, energyBonus: 1, skill: 0.92, pattern: "stack", face: "🦌", hue: "#a8e63d", accessory: "antler",
    deckSuits: ["thorn", "ember", "star"],
    taunts: ["My kingdom is hollow. Yours will match.", "Bow to the hollow, Usurper.", "I wore the crown once. Once."],
    winLine: "The Hollow King crumbles into velvet and dust.",
    loseLine: "The Hollow King wears your claim as his new crown.",
  },
  {
    id: "ash-admiral", name: "LORD REGENT ASH", title: "He rules in the king's name. Only in name",
    hp: 49, energyBonus: 1, skill: 0.95, pattern: "aggro", face: "♟️", hue: "#ff8a5c", accessory: "goblet",
    deckSuits: ["ember", "ember", "tide"],
    taunts: ["All hands: take that throne by decree.", "I have buried better claims than yours, usurper.", "The coup is just another vote. I rig it."],
    winLine: "Lord Regent Ash signs his abdication and drifts away.",
    loseLine: "Lord Regent Ash rules on. In your name, ironically.",
  },
  {
    id: "warden", name: "THE HOLLOW SOVEREIGN", title: "Keeper of the empty throne",
    hp: 52, energyBonus: 1, skill: 1.0, pattern: "bait", face: "👑", hue: "#ffd76a", accessory: "crown",
    deckSuits: ["ember", "tide", "thorn", "star"],
    taunts: ["Every claimant falls. You are next.", "I have read your hand since birth.", "Play all four factions — if you dare."],
    winLine: "The Sovereign kneels. The hollow throne is yours.",
    loseLine: "The Sovereign adds your mask to the wall of fallen claimants.",
  },
];

/**
 * The difficulty ladder. ANOINTED is a gentler first climb, BLAZING is the
 * intended duel, INFERNO gives every Champion more health, an extra
 * Influence and near-perfect intent — and you less health to spare.
 */
export const DIFFICULTIES = [
  { id: "kindled", label: "⚜ COURTLY", hpMult: 0.85, energyBonus: 0, skillDelta: -0.15, playerHp: 34 },
  { id: "blazing", label: "⚔ RUTHLESS", hpMult: 1.0, energyBonus: 0, skillDelta: 0, playerHp: 30 },
  { id: "inferno", label: "☠ REGICIDE", hpMult: 1.2, energyBonus: 1, skillDelta: 0.1, playerHp: 28 },
];
export const difficultyById = (id) => DIFFICULTIES.find((d) => d.id === id) || DIFFICULTIES[1];

/** Each Champion's OATH — the promise shown on the duel table all fight long. */
export const OATHS = {
  nib: "OATH: steal the keys, fear locked doors", brine: "OATH: smile while the knives come out",
  moth: "OATH: every mask is hers", cinder: "OATH: take the throne by force",
  bellkeeper: "OATH: count every vote twice", briar: "OATH: prune every courtier",
  drowned: "OATH: never show her face", comet: "OATH: guard the gate, fast",
  eclipse: "OATH: collect every abdicated crown", hollow: "OATH: fill the empty throne",
  "ash-admiral": "OATH: rule in another's name", warden: "OATH: no claimant leaves the wall",
};

export const RELICS = [
  { id: "ember-heart", name: "BLADE HEART", text: "Your Blade cards gain +1 power.", icon: "▲" },
  { id: "tide-pearl", name: "VEIL PEARL", text: "Heal 2 at the start of every turn.", icon: "●" },
  { id: "kindle-crown", name: "USURPER'S CROWN", text: "Win 2+ lanes in a clash: +1 Influence next turn.", icon: "♛" },
  { id: "thorn-crown", name: "IVY CROWN", text: "Guard effects block +2 more.", icon: "◆" },
  { id: "tide-chalice", name: "VEILED CHALICE", text: "Draw up to 6 cards every turn.", icon: "🍶" },
  { id: "star-compass", name: "CROWN COMPASS", text: "Combos grant +2 extra power.", icon: "✦" },
  { id: "overkill-lens", name: "ROYAL LENS", text: "ROYAL SURGE triggers at margin 5, +4 dmg.", icon: "◎" },
  { id: "golden-wick", name: "GOLDEN SEAL", text: "+1 Influence every turn.", icon: "☀" },
  { id: "eclipse-charm", name: "COUP CHARM", text: "On COUP turns your counters gain +4 instead of +2.", icon: "🌑" },
  { id: "fusion-core", name: "GILDED CORE", text: "You may FUSE twice each turn.", icon: "✺" },
  { id: "radiant-prism", name: "GILDED PRISM", text: "Gilded (fused) cards gain +3 power.", icon: "◇" },
  { id: "star-sigil", name: "CROWN SIGIL", text: "Crown cards gain +2 power instead of +1.", icon: "✧" },
  { id: "ember-fang", name: "BLADE FANG", text: "Your Strike effects deal +1 damage.", icon: "▲" },
  { id: "thorn-heart", name: "IVY HEART", text: "Your Thorns reflect +2 damage.", icon: "❀" },
  { id: "tide-ward", name: "VEIL WARD", text: "You take 2 less damage from each lost lane.", icon: "●" },
  { id: "dawn-lantern", name: "HOLLOW CROWN", text: "+6 max HP; heal 2 when you win 2+ lanes.", icon: "👑" },
];

/** Relics 13–16 are earned at Lethal Puzzle milestones, not from Champions. */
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

/** Original hooded-Champion portrait as inline SVG, recoloured per Champion. */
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
    key: `<circle cx="76" cy="22" r="11" fill="none" stroke="#ffc93d" stroke-width="5"/><path d="M76 33 L76 62 M76 50 L88 50 M76 62 L90 62" stroke="#ffc93d" stroke-width="5" stroke-linecap="round"/>`,
    mask: `<path d="M58 18 Q78 8 94 20 Q92 44 76 54 Q60 44 58 18Z" fill="#e8dcff"/><ellipse cx="70" cy="30" rx="5" ry="3.5" fill="#160b2e"/><ellipse cx="84" cy="30" rx="5" ry="3.5" fill="#160b2e"/><path d="M68 44 Q76 48 84 44" stroke="#c21847" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    sword: `<path d="M84 4 L90 40 L80 48 L72 38 Z" fill="#e8dcff"/><rect x="66" y="46" width="26" height="7" rx="3" transform="rotate(38 79 49)" fill="#ffc93d"/><path d="M72 56 L62 68" stroke="#8a5a2a" stroke-width="6" stroke-linecap="round"/>`,
    scroll: `<rect x="64" y="14" width="26" height="40" rx="5" fill="#fff6e0"/><path d="M70 24 L84 24 M70 32 L84 32 M70 40 L80 40" stroke="#8a7a5a" stroke-width="3" stroke-linecap="round"/><circle cx="84" cy="50" r="6" fill="#c21847"/>`,
    goblet: `<path d="M64 14 L92 14 Q90 36 78 38 Q66 36 64 14Z" fill="#ffc93d"/><rect x="75" y="38" width="6" height="16" fill="#e08a00"/><rect x="64" y="54" width="28" height="6" rx="3" fill="#ffc93d"/><circle cx="78" cy="24" r="5" fill="#c21847"/>`,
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
