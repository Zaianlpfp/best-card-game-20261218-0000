// campaign-wardens.js — the five Warden bosses, their decks, portraits, taunts,
// the draft pool and the relics they drop. All names and art are original.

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
    hp: 29, energyBonus: 0, skill: 0.55, face: "🌊", hue: "#2fb9ff", accessory: "wave",
    deckSuits: ["tide", "tide", "ember"],
    taunts: ["The tide takes every lantern, sailor.", "Counter THIS, landlubber!", "My market sells drowned stars."],
    winLine: "Brine salutes and sinks beneath the stalls.",
    loseLine: "Brine hangs your lantern from her mast.",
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
    id: "eclipse", name: "SISTER ECLIPSE", title: "She collects unlit moons",
    hp: 34, energyBonus: 0, skill: 0.85, face: "🌑", hue: "#c792ff", accessory: "moon",
    deckSuits: ["star", "star", "thorn"],
    taunts: ["Your light is a loan. I collect.", "Even stars kneel to the dark.", "Count your suits. I already have."],
    winLine: "Sister Eclipse returns one stolen moon.",
    loseLine: "Sister Eclipse shelves your lantern with the moons.",
  },
  {
    id: "warden", name: "THE LANTERN WARDEN", title: "Keeper of the last light",
    hp: 43, energyBonus: 1, skill: 1.0, face: "🏮", hue: "#ffd76a", accessory: "lantern",
    deckSuits: ["ember", "tide", "thorn", "star"],
    taunts: ["Every lantern falls. Yours is next.", "I have read your hand since birth.", "Light all four suits — if you dare."],
    winLine: "The Warden kneels. The last light is yours.",
    loseLine: "The Warden adds your lantern to the wall of fallen lights.",
  },
];

export const RELICS = [
  { id: "ember-heart", name: "EMBER HEART", text: "Your Ember cards gain +1 power.", icon: "▲" },
  { id: "tide-pearl", name: "TIDE PEARL", text: "Heal 2 at the start of every turn.", icon: "●" },
  { id: "thorn-crown", name: "THORN CROWN", text: "Guard effects block +2 more.", icon: "◆" },
  { id: "star-compass", name: "STAR COMPASS", text: "Combos grant +2 extra power.", icon: "✦" },
  { id: "golden-wick", name: "GOLDEN WICK", text: "+1 lanternlight every turn.", icon: "☀" },
];

/** Cards offered in the post-win draft (the strongest, most combo-friendly). */
export const DRAFT_POOL = [
  "pyre-titan", "ash-phoenix", "abyss-leviathan", "riptide-serpent",
  "thorn-matriarch", "elder-treant", "eclipse-knight", "constellation-dragon",
  "nova-oracle", "lantern-brute", "wave-caller", "rose-revenant",
];

/** Original hooded-Warden portrait as inline SVG, recoloured per Warden. */
export function wardenPortraitSvg(warden) {
  const c = warden.hue;
  const extras = {
    candle: `<rect x="70" y="18" width="9" height="26" rx="3" fill="#fff6e0"/><path d="M74 4 Q82 14 74 20 Q67 14 74 4Z" fill="#ffc93d"/>`,
    wave: `<path d="M8 84 Q26 68 44 84 Q62 100 80 84 Q90 76 96 84 L96 100 L8 100Z" fill="#1577c4" opacity=".85"/>`,
    rose: `<circle cx="76" cy="26" r="11" fill="#ff4d6d"/><circle cx="76" cy="26" r="5" fill="#c21847"/><path d="M76 37 Q72 52 66 58" stroke="#2c9e4b" stroke-width="4" fill="none"/>`,
    moon: `<path d="M82 8 A20 20 0 1 0 82 44 A15 15 0 1 1 82 8Z" fill="#e8dcff"/>`,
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
