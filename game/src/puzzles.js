// puzzles.js — twelve handcrafted LETHAL PUZZLES: the Warden's intent is
// already face-up, your hand and lanternlight are fixed, and you have exactly
// ONE clash to deal lethal damage. Every puzzle is verified solvable (and
// only just) against the real clash maths in duel-state.js.

export const PUZZLES = [
  {
    id: "first-counter", name: "1 · FIRST COUNTER", foe: "NIB, THE CANDLE THIEF",
    face: "🕯️", hue: "#ff9a3d", accessory: "candle", energy: 3, foeHp: 6,
    hand: ["lantern-brute", "briar-cub", "mist-minnow"],
    intent: [["vine-archer"], ["pearl-guardian"], ["lantern-brute"]],
    hint: "▲ Ember burns ◆ Thorn — a countering card gains +2 power.",
  },
  {
    id: "triangle-lesson", name: "2 · TRIANGLE LESSON", foe: "CAPTAIN BRINE",
    face: "🌊", hue: "#2fb9ff", accessory: "wave", energy: 4, foeHp: 26,
    hand: ["mist-minnow", "briar-cub", "cinder-sprite", "comet-child"],
    intent: [["lantern-brute"], ["pearl-guardian"], ["vine-archer"]],
    hint: "Play ▲+●+◆ together for the TRIANGLE combo, +6 power.",
  },
  {
    id: "ember-chain", name: "3 · EMBER CHAIN", foe: "GRANDPA CINDER",
    face: "🔥", hue: "#ff6a2f", accessory: "flame", energy: 5, foeHp: 21,
    hand: ["cinder-sprite", "spark-duelist", "flare-fox", "briar-cub"],
    intent: [["abyss-leviathan"], ["moss-golem"], ["pearl-guardian"]],
    hint: "Three of one suit is a CHAIN, +5. Guard eats small hits — go big.",
  },
  {
    id: "lantern-surge", name: "4 · LANTERN SURGE", foe: "MOTHER BRIAR",
    face: "🌹", hue: "#58d977", accessory: "rose", energy: 5, foeHp: 20,
    hand: ["pyre-titan", "cinder-sprite", "mist-minnow"],
    intent: [["briar-cub"], ["pearl-guardian"], ["moss-golem"]],
    hint: "Win a lane by 8+ and LANTERN SURGE adds +3 damage. Overkill!",
  },
  {
    id: "burn-finish", name: "5 · BURN FINISH", foe: "THE DROWNED QUEEN",
    face: "👑", hue: "#3fd2c9", accessory: "crown", energy: 7, foeHp: 21,
    hand: ["ash-phoenix", "magma-herald", "cinder-sprite"],
    intent: [["pearl-guardian"], ["moss-golem"], ["vine-archer"]],
    hint: "Burn still scorches at clash end — even through Guard.",
  },
  {
    id: "rally-cry", name: "6 · RALLY CRY", foe: "SISTER ECLIPSE",
    face: "🌑", hue: "#c792ff", accessory: "moon", energy: 5, foeHp: 28,
    hand: ["meteor-bard", "mist-minnow", "briar-cub", "cinder-sprite"],
    intent: [["lantern-brute"], ["vine-archer"], ["pearl-guardian"]],
    hint: "Rally powers your OTHER lanes. Where does the bard stand?",
  },
  {
    id: "thorn-trap", name: "7 · THORN TRAP", foe: "THE HOLLOW KING",
    face: "🦌", hue: "#a8e63d", accessory: "antler", energy: 5, foeHp: 11,
    hand: ["briar-knight", "thorn-wolf", "mist-minnow"],
    intent: [["pyre-titan"], ["lantern-brute"], ["pearl-guardian"]],
    hint: "Thorns reflect damage when their lane is LOST. Lose on purpose.",
  },
  {
    id: "guard-wall", name: "8 · THE GUARD WALL", foe: "CAPTAIN BRINE",
    face: "🌊", hue: "#2fb9ff", accessory: "wave", energy: 7, foeHp: 20,
    hand: ["eclipse-knight", "spark-duelist", "cinder-sprite"],
    intent: [["moss-golem"], ["pearl-guardian"], ["bark-bear"]],
    hint: "Every lane guards. Strike damage lands after Guard — stack it.",
  },
  {
    id: "the-run", name: "9 · THE RUN", foe: "GRANDPA CINDER",
    face: "🔥", hue: "#ff6a2f", accessory: "flame", energy: 6, foeHp: 30,
    hand: ["cinder-sprite", "spark-duelist", "lantern-brute", "mist-minnow"],
    intent: [["abyss-leviathan"], ["thorn-matriarch"], ["lantern-brute"]],
    hint: "Costs 1-2-3 make a RUN, +5. Surge loves a countered lane.",
  },
  {
    id: "full-lantern", name: "10 · FULL LANTERN", foe: "SISTER ECLIPSE",
    face: "🌑", hue: "#c792ff", accessory: "moon", energy: 5, foeHp: 24,
    hand: ["cinder-sprite", "mist-minnow", "briar-cub", "comet-child", "spark-duelist"],
    intent: [["moss-golem"], ["lantern-brute"], ["pearl-guardian"]],
    hint: "All four suits: FULL LANTERN +9 (and TRIANGLE +6 stacks).",
  },
  {
    id: "legendary", name: "11 · LEGENDARY", foe: "THE HOLLOW KING",
    face: "🦌", hue: "#a8e63d", accessory: "antler", energy: 7, foeHp: 24,
    hand: ["solar-phoenix", "cinder-sprite", "ember-imp"],
    intent: [["constellation-dragon"], ["pyre-titan"], ["moss-golem"]],
    hint: "A 5-cost legendary plus burn. The dragon rallies its other lane.",
  },
  {
    id: "last-light", name: "12 · THE LAST LIGHT", foe: "THE LANTERN WARDEN",
    face: "🏮", hue: "#ffd76a", accessory: "lantern", energy: 8, foeHp: 29,
    hand: ["galaxy-dragon", "comet-child", "cinder-sprite", "mist-minnow", "briar-cub"],
    intent: [["abyss-leviathan"], ["thorn-matriarch"], ["eclipse-knight"]],
    hint: "Everything you know: counters, combos, rally, surge. One clash.",
  },
];
