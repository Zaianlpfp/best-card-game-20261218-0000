// main.js — boot, screen flow, mouse + keyboard input, the clash sequence,
// campaign progress in localStorage, and deterministic ?shot= states used
// to take the entry's screenshots through the game's own renderer.

import { fuseCards, instantiate } from "./cards-and-suits.js";
import { seededRng, shuffle } from "./deck-building.js";
import { DRAFT_POOL, PUZZLE_RELIC_MILESTONES, RELICS, CHAMPIONS, difficultyById } from "./campaign-wardens.js";
import { PUZZLES } from "./puzzles.js";
import {
  createDuel, createPuzzleDuel, fuseHandCards, fusionLimit, payBloodPrice, playCardToLane, resolveClash,
  returnCardToHand, startTurn, undoAllPlays,
} from "./duel-state.js";
import {
  renderCampaignMap, renderCollection, renderDuel, renderLoss, renderPuzzleFail, renderPuzzleGrid,
  renderPuzzleWin, renderTitleFan, renderWin, showScreen, showToast,
} from "./render-table.js";
import { burstAt, popNumber, shakeStage, suitBurst, titleEmbers, winFlourish } from "./card-animations.js";
import { isMuted, sfx, startAmbient, toggleMute } from "./sound-synth.js";

const $ = (id) => document.getElementById(id);
const SAVE_KEY = "hollow-crown-progress-v1";

const freshStats = () => ({
  won: 0, lost: 0, fusions: 0, surges: 0, eclipses: 0, bloodPrices: 0,
  endlessBest: 0, endlessRuns: 0, campaignClears: 0,
});
const freshProgress = () => ({
  beaten: 0, drafted: [], relics: [],
  difficulty: "blazing", puzzlesSolved: [], dailyWon: "",
  stats: freshStats(), seenTutorial: false,
});
let progress = loadProgress();
let duel = null;
let mode = "campaign"; // campaign | quick | daily | puzzle | endless
let endless = null; // { floor, drafted, relics, playerHp }
let collectionFilter = "all";
let wardenIndex = 0;
let puzzleIndex = 0;
let selectedUid = null;
let verdicts = null;
let justDealt = false;
let draftPicked = false;
let highlightLanes = false;
let pendingRelic = null;

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...freshProgress(), ...parsed, stats: { ...freshStats(), ...(parsed.stats || {}) } };
    }
  } catch { /* storage unavailable: play session-only */ }
  return freshProgress();
}
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
};
function saveProgress() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* session-only */ }
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  $("stage").style.transform = `scale(${scale})`;
}
window.addEventListener("resize", fitStage);

function modeBannerText() {
  if (mode === "puzzle") {
    const p = PUZZLES[puzzleIndex];
    return `☠ ${p.name} — deal ${p.foeHp} damage in ONE clash!`;
  }
  if (mode === "daily") return `📅 DAILY DUEL — ${difficultyById(progress.difficulty).label}`;
  if (mode === "endless") return `♾ ENDLESS INTRIGUE — FLOOR ${endless.floor} · BEST ${progress.stats.endlessBest}`;
  if (mode === "campaign" || mode === "quick") return `${difficultyById(progress.difficulty).label} · CHAMPION ${wardenIndex + 1} / ${CHAMPIONS.length}`;
  return null;
}

function render() {
  if (duel) renderDuel(duel, {
    selectedUid, verdicts, justDealt, highlightLanes, muted: isMuted(), modeBanner: modeBannerText(),
  }, handlers);
  justDealt = false;
}

const handlers = {
  onHandCard(uid) {
    if (!duel || duel.phase !== "planning") return;
    startAmbient();
    // FUSION: a card is selected and this is a same-suit partner → merge.
    if (selectedUid && selectedUid !== uid) {
      const a = duel.player.hand.find((c) => c.uid === selectedUid);
      const b = duel.player.hand.find((c) => c.uid === uid);
      if (a && b && a.suit === b.suit && !a.radiant && !b.radiant) {
        if (duel.fusionsThisTurn >= fusionLimit(duel)) {
          showToast(`Fusion spent this turn (${fusionLimit(duel)}/turn) — clash to refresh`);
          sfx.laneLose(); return;
        }
        if (duel.player.energy < 1) { showToast("Fusion costs 1 Influence"); sfx.laneLose(); return; }
        const fused = fuseHandCards(duel, selectedUid, uid);
        if (fused) {
          progress.stats.fusions++; saveProgress();
          sfx.combo();
          showToast(`✦ GILDED FUSION: ${fused.name} — PWR ${fused.power}, cost ${fused.cost}!`);
          selectedUid = fused.uid;
          render();
          return;
        }
      }
    }
    selectedUid = selectedUid === uid ? null : uid;
    if (selectedUid) sfx.pick();
    render();
  },
  onLaneClick(laneIndex) {
    if (!duel || duel.phase !== "planning" || !selectedUid) return;
    const card = duel.player.hand.find((c) => c.uid === selectedUid);
    if (!card) { selectedUid = null; render(); return; }
    if (playCardToLane(duel, selectedUid, laneIndex)) {
      sfx.snap();
      selectedUid = null;
      render();
      const laneEl = document.querySelectorAll(".lane")[laneIndex];
      suitBurst(laneEl, card.suit);
    } else {
      showToast(card.cost > duel.player.energy ? `Need ${card.cost} Influence — you have ${duel.player.energy} (🩸 BLOOD PRICE: −2♥ +1⚡)` : "That lane is full (3 cards)");
      sfx.laneLose();
    }
  },
  onReturnCard(uid) {
    if (returnCardToHand(duel, uid)) { sfx.returnCard(); render(); }
  },
  onDropCard(uid, laneIndex) {
    if (!duel || duel.phase !== "planning") return;
    const card = duel.player.hand.find((c) => c.uid === uid);
    if (!card) return;
    startAmbient();
    if (playCardToLane(duel, uid, laneIndex)) {
      sfx.snap();
      selectedUid = null;
      render();
      suitBurst(document.querySelectorAll(".lane")[laneIndex], card.suit);
    } else {
      showToast(card.cost > duel.player.energy ? `Need ${card.cost} Influence — you have ${duel.player.energy} (🩸 BLOOD PRICE: −2♥ +1⚡)` : "That lane is full (3 cards)");
      sfx.laneLose();
      render();
    }
  },
  onPuzzlePick(index) {
    sfx.pick();
    startPuzzle(index);
  },
  onDraftPick(card, el) {
    if (draftPicked) return;
    draftPicked = true;
    sfx.draft();
    burstAt(el, ["#ffd76a", "#7dff9a", "#fff3c4"], 60);
    document.querySelectorAll("#draft-row .card").forEach((c) => c.classList.add(c === el ? "picked" : "dimmed"));
    if (mode === "campaign") { progress.drafted.push(card.id); saveProgress(); }
    if (mode === "endless" && endless) endless.drafted.push(card.id);
    showToast(`${card.name} joins your deck!`);
  },
};

function startDuel(index, rng = Math.random) {
  wardenIndex = index;
  duel = createDuel({
    warden: CHAMPIONS[index],
    draftedCardIds: mode === "campaign" ? progress.drafted : [],
    relics: mode === "campaign" ? progress.relics : [],
    difficulty: progress.difficulty,
    rng,
  });
  selectedUid = null;
  verdicts = null;
  justDealt = true;
  showScreen("duel");
  render();
  sfx.deal();
}

/**
 * ENDLESS INTRIGUE: floor after floor of ever-stronger Champions. Player HP
 * carries over (+8 heal per cleared floor), draft every floor, a random
 * unclaimed relic every 3rd floor. Best floor is saved forever.
 */
function startEndless() {
  mode = "endless";
  endless = { floor: 1, drafted: [], relics: [...progress.relics], playerHp: null };
  progress.stats.endlessRuns++; saveProgress();
  startEndlessFloor();
}

function startEndlessFloor() {
  const floor = endless.floor;
  const idx = floor <= CHAMPIONS.length
    ? floor - 1
    : Math.floor(Math.random() * CHAMPIONS.length);
  wardenIndex = idx;
  duel = createDuel({
    warden: CHAMPIONS[idx],
    draftedCardIds: endless.drafted,
    relics: endless.relics,
    difficulty: progress.difficulty,
    hpMult: 1 + 0.13 * (floor - 1),
    skillBonus: Math.min(0.25, 0.02 * (floor - 1)),
    energyBonus: floor >= 7 ? 1 : 0,
    playerStartHp: endless.playerHp,
  });
  selectedUid = null;
  verdicts = null;
  justDealt = true;
  showScreen("duel");
  render();
  sfx.deal();
}

/** Daily Duel: same seeded Champion and shuffle for everyone, all day. */
function startDaily() {
  mode = "daily";
  const seed = Number(todayKey());
  const rng = seededRng(seed);
  startDuel(seed % CHAMPIONS.length, rng);
}

function startPuzzle(index) {
  mode = "puzzle";
  puzzleIndex = index;
  duel = createPuzzleDuel(PUZZLES[index]);
  selectedUid = null;
  verdicts = null;
  justDealt = true;
  showScreen("duel");
  render();
  sfx.deal();
}

function clash() {
  if (!duel || duel.phase !== "planning") return;
  startAmbient();
  selectedUid = null;
  const flash = $("clash-flash");
  flash.textContent = "CLASH!";
  flash.classList.remove("hidden");
  sfx.clash();
  shakeStage();
  const laneSnapshot = duel.lanes.map((l) => ({ playerCards: [...l.playerCards], enemyCards: [...l.enemyCards] }));
  setTimeout(() => {
    flash.classList.add("hidden");
    const wasCoup = duel.eclipse;
    const report = resolveClash(duel);
    if (!report) return;
    if (mode !== "puzzle") {
      progress.stats.surges += report.overkills;
      if (wasCoup) progress.stats.eclipses++;
      saveProgress();
    }
    // Keep the clashed cards on the table while verdicts show.
    duel.lanes.forEach((lane, i) => { lane.playerCards = laneSnapshot[i].playerCards; lane.enemyCards = laneSnapshot[i].enemyCards; });
    verdicts = report.lanes;
    render();
    if (report.shattered) { showToast(`💥 SHATTERED CROWN! The ${duel.lanes[report.cursedLane].name} is CURSED — your counters bite back there!`); shakeStage(); }
    else if (report.kindled) showToast(`♛ ${report.kindled} card${report.kindled > 1 ? "s" : ""} ANOINTED — +2 power for the rest of the duel!`);
    if (report.combo.combos.length) { sfx.combo(); popNumber($("combo-banner"), `COMBO +${report.combo.bonusPower}`, "#ffd76a"); }
    document.querySelectorAll(".lane").forEach((laneEl, i) => {
      const r = report.lanes[i];
      if (r.result === "won") {
        burstAt(laneEl, r.overkill ? ["#ffd76a", "#ff9a3d", "#fff3c4"] : ["#7dff9a", "#ffd76a"], r.overkill ? 64 : 36);
        popNumber(laneEl, r.overkill ? `SURGE −${r.damage}♥` : `−${r.damage}♥`, r.overkill ? "#ffd76a" : "#7dff9a");
      }
      if (r.result === "lost") { burstAt(laneEl, ["#ff5a6a", "#ff9a3d"], 30); popNumber(laneEl, `−${r.damage}♥`, "#ff5a6a"); }
    });
    if (report.enemyDamage > 0) sfx.laneWin();
    if (report.playerDamage > 0) { sfx.hurt(); shakeStage(); }
    setTimeout(() => {
      verdicts = null;
      duel.lanes.forEach((lane) => { lane.playerCards = []; lane.enemyCards = []; });
      if (mode === "puzzle") onPuzzleClashDone();
      else if (duel.phase === "won") onDuelWon();
      else if (duel.phase === "lost") onDuelLost();
      else { startTurn(duel); justDealt = true; render(); sfx.deal(); }
    }, 1650);
  }, 560);
}

function onPuzzleClashDone() {
  const puzzle = PUZZLES[puzzleIndex];
  if (duel.enemy.hp <= 0) {
    sfx.win();
    let milestoneRelic = null;
    if (!progress.puzzlesSolved.includes(puzzle.id)) {
      progress.puzzlesSolved.push(puzzle.id);
      for (const m of PUZZLE_RELIC_MILESTONES) {
        if (progress.puzzlesSolved.length >= m.solved && !progress.relics.includes(m.relicId)) {
          progress.relics.push(m.relicId);
          milestoneRelic = RELICS.find((r) => r.id === m.relicId);
        }
      }
      saveProgress();
    }
    showScreen("win");
    renderPuzzleWin(puzzle, progress.puzzlesSolved.length, PUZZLES.length);
    if (milestoneRelic) {
      $("relic-banner").textContent =
        `${milestoneRelic.icon} MILESTONE RELIC: ${milestoneRelic.name} — ${milestoneRelic.text}`;
    }
    winFlourish();
  } else {
    sfx.lose();
    showScreen("loss");
    renderPuzzleFail(puzzle, duel.enemy.hp);
  }
}

function onDuelWon() {
  sfx.win();
  progress.stats.won++; saveProgress();
  if (mode === "endless") return onEndlessFloorWon();
  if (mode === "daily") { progress.dailyWon = todayKey(); saveProgress(); }
  const isFinal = mode === "campaign" && wardenIndex === CHAMPIONS.length - 1;
  if (isFinal) { progress.stats.campaignClears++; saveProgress(); }
  pendingRelic = null;
  if (mode === "campaign") {
    progress.beaten = Math.max(progress.beaten, wardenIndex + 1);
    const relic = RELICS[wardenIndex];
    if (relic && !progress.relics.includes(relic.id)) { progress.relics.push(relic.id); pendingRelic = relic; }
    saveProgress();
  }
  draftPicked = false;
  const draftCards = shuffle(DRAFT_POOL, Math.random).slice(0, 3).map(instantiate);
  showScreen("win");
  renderWin(duel, draftCards, pendingRelic, isFinal, handlers);
  winFlourish();
}

function onEndlessFloorWon() {
  const cleared = endless.floor;
  progress.stats.endlessBest = Math.max(progress.stats.endlessBest, cleared);
  saveProgress();
  endless.playerHp = Math.min(duel.player.maxHp, duel.player.hp + 8);
  pendingRelic = null;
  if (cleared % 3 === 0) {
    const unclaimed = RELICS.filter((r) => !endless.relics.includes(r.id));
    if (unclaimed.length) {
      pendingRelic = unclaimed[Math.floor(Math.random() * unclaimed.length)];
      endless.relics.push(pendingRelic.id);
      if (!progress.relics.includes(pendingRelic.id)) {
        progress.relics.push(pendingRelic.id); saveProgress();
      }
    }
  }
  draftPicked = false;
  const draftCards = shuffle(DRAFT_POOL, Math.random).slice(0, 3).map(instantiate);
  showScreen("win");
  renderWin(duel, draftCards, pendingRelic, false, handlers, {
    heading: `♾ FLOOR ${cleared} CLEARED!`,
    sub: `${duel.warden.winLine} HP carries over: ${endless.playerHp}/${duel.player.maxHp} (+8 heal). Best floor: ${progress.stats.endlessBest}.`,
    banner: pendingRelic
      ? `${pendingRelic.icon} RELIC CLAIMED: ${pendingRelic.name} — ${pendingRelic.text}`
      : `♾ ASCENT CONTINUES — Champions grow stronger every floor`,
    nextLabel: `ASCEND — FLOOR ${cleared + 1} →`,
  });
  winFlourish();
}

function onDuelLost() {
  sfx.lose();
  progress.stats.lost++; saveProgress();
  showScreen("loss");
  if (mode === "endless") {
    renderLoss(duel, {
      heading: "THE ASCENT ENDS",
      sub: `You fell on floor ${endless.floor} to ${duel.warden.name}. Best: floor ${progress.stats.endlessBest} cleared.`,
      retryLabel: "↻ NEW ASCENT",
    });
  } else {
    renderLoss(duel);
  }
}

function refreshTitle() {
  renderCampaignMap(progress);
  document.querySelectorAll(".diff-btn").forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.diff === progress.difficulty));
  $("btn-puzzles").textContent = `☠ LETHAL PUZZLES ${progress.puzzlesSolved.length}/${PUZZLES.length}`;
  $("btn-daily").textContent = progress.dailyWon === todayKey() ? "📅 DAILY DUEL ✓" : "📅 DAILY DUEL";
  $("btn-endless").textContent = progress.stats.endlessBest > 0
    ? `♾ ENDLESS INTRIGUE · BEST ${progress.stats.endlessBest}` : "♾ ENDLESS INTRIGUE";
}

function toTitle() {
  duel = null;
  refreshTitle();
  showScreen("title");
}

// ---- wiring ----
$("btn-campaign").addEventListener("click", () => {
  startAmbient(); sfx.pick();
  mode = "campaign";
  if (progress.beaten >= CHAMPIONS.length) {
    progress = { ...freshProgress(), difficulty: progress.difficulty, puzzlesSolved: progress.puzzlesSolved,
      dailyWon: progress.dailyWon, stats: progress.stats, seenTutorial: true,
      relics: progress.relics.filter((id) => PUZZLE_RELIC_MILESTONES.some((m) => m.relicId === id)) };
    saveProgress();
  }
  startDuel(progress.beaten);
});
$("btn-quick").addEventListener("click", () => {
  startAmbient(); sfx.pick();
  mode = "quick";
  startDuel(Math.floor(Math.random() * CHAMPIONS.length));
});
$("btn-puzzles").addEventListener("click", () => {
  sfx.pick();
  renderPuzzleGrid(PUZZLES, progress.puzzlesSolved, handlers);
  showScreen("puzzles");
});
$("btn-puzzles-back").addEventListener("click", () => { sfx.pick(); toTitle(); });
$("btn-daily").addEventListener("click", () => { startAmbient(); sfx.pick(); startDaily(); });
$("btn-endless").addEventListener("click", () => { startAmbient(); sfx.pick(); startEndless(); });
$("btn-collection").addEventListener("click", () => {
  sfx.pick(); renderCollection(progress, collectionFilter); showScreen("collection");
});
$("btn-collection-back").addEventListener("click", () => { sfx.pick(); toTitle(); });
document.querySelectorAll(".collection-filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    sfx.pick(); collectionFilter = btn.dataset.suit;
    renderCollection(progress, collectionFilter);
  });
});
$("btn-tutorial-start").addEventListener("click", () => {
  sfx.pick();
  progress.seenTutorial = true; saveProgress();
  $("tutorial-overlay").classList.add("hidden");
});
document.querySelectorAll(".diff-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    sfx.pick();
    progress.difficulty = btn.dataset.diff;
    saveProgress();
    refreshTitle();
  });
});
$("btn-how").addEventListener("click", () => { sfx.pick(); showScreen("how"); });
$("btn-how-back").addEventListener("click", () => { sfx.pick(); toTitle(); });
$("btn-clash").addEventListener("click", clash);
$("btn-blood").addEventListener("click", payBlood);
$("btn-undo").addEventListener("click", () => { undoAllPlays(duel); selectedUid = null; sfx.returnCard(); render(); });
$("btn-mute").addEventListener("click", () => { toggleMute(); render(); });
$("btn-next-warden").addEventListener("click", () => {
  sfx.pick();
  if (mode === "puzzle") {
    const next = PUZZLES.findIndex((p) => !progress.puzzlesSolved.includes(p.id));
    if (next < 0) toTitle();
    else startPuzzle(next);
  }
  else if (mode === "endless") { endless.floor++; startEndlessFloor(); }
  else if (mode === "quick" || mode === "daily") { mode = "quick"; startDuel(Math.floor(Math.random() * CHAMPIONS.length)); }
  else if (progress.beaten >= CHAMPIONS.length) toTitle();
  else startDuel(progress.beaten);
});
$("btn-win-title").addEventListener("click", toTitle);
$("btn-retry").addEventListener("click", () => {
  if (mode === "puzzle") startPuzzle(puzzleIndex);
  else if (mode === "daily") startDaily();
  else if (mode === "endless") startEndless();
  else startDuel(wardenIndex);
});
$("btn-loss-title").addEventListener("click", toTitle);

/** 🩸 BLOOD PRICE button/key: pay 2 HP for +1 Influence (3x per turn). */
function payBlood() {
  if (!duel || duel.phase !== "planning") return;
  startAmbient();
  if (payBloodPrice(duel)) {
    progress.stats.bloodPrices = (progress.stats.bloodPrices || 0) + 1;
    saveProgress();
    sfx.hurt();
    showToast(`🩸 BLOOD PRICE paid — −2♥, +1⚡ (${duel.bloodPriceUsed}/3 this turn)`);
    render();
  } else {
    showToast(duel.difficulty === "puzzle" ? "No Blood Price in puzzles — Influence is fixed"
      : duel.player.hp <= 2 ? "Too little blood left to pay"
      : "Blood Price spent this turn (3/3) — clash to refresh");
    sfx.laneLose();
  }
}

window.addEventListener("keydown", (ev) => {
  const key = ev.key.toLowerCase();
  if (key === "m") { toggleMute(); render(); return; }
  if (!duel || $("screen-duel").classList.contains("hidden")) return;
  if (key >= "1" && key <= "7") {
    const card = duel.player.hand[Number(key) - 1];
    if (card) handlers.onHandCard(card.uid);
  } else if (key === "q") handlers.onLaneClick(0);
  else if (key === "w") handlers.onLaneClick(1);
  else if (key === "e") handlers.onLaneClick(2);
  else if (key === "b") payBlood();
  else if (key === "enter") clash();
  else if (key === "u") { undoAllPlays(duel); selectedUid = null; render(); }
  else if (key === "escape") { selectedUid = null; render(); }
});

// ---- deterministic screenshot states (?shot=cover|title|puzzle|puzzles|collection|win|loss) ----
function shotCover() {
  // COUP TURN vs the final Champion, a GILDED fused card on the table.
  mode = "campaign";
  wardenIndex = CHAMPIONS.length - 1;
  progress = { ...freshProgress(), beaten: 11, difficulty: "inferno", seenTutorial: true,
    relics: RELICS.slice(0, 11).map((r) => r.id) };
  duel = createDuel({ warden: CHAMPIONS[11], relics: progress.relics, rng: seededRng(20261218), difficulty: "inferno" });
  duel.turn = 8;
  duel.eclipse = true;
  duel.shattered = true;
  duel.cursedLane = 1;
  duel.warden = { ...duel.warden, pattern: "aggro" };
  duel.fusionsThisTurn = 1;
  duel.bloodPriceUsed = 2;
  duel.stats.bloodPrices = 2;
  duel.player.hp = 24; duel.enemy.hp = 21;
  duel.player.maxEnergy = 8; duel.player.energy = 6;
  duel.taunt = "You cracked my crown — now the throne steps bite back!";
  duel.player.hand = ["eclipse-dragon", "deep-siren", "hollow-stag", "zenith-queen", "flare-fox"].map(instantiate);
  duel.player.hand[0].kindled = true; duel.player.hand[0].power += 2;
  duel.enemy.hand = ["briar-cub", "vine-archer", "moss-golem", "comet-child"].map(instantiate);
  duel.player.deck = duel.player.deck.slice(0, 11);
  duel.player.discard = ["cinder-sprite", "mist-minnow", "briar-cub", "comet-child", "pearl-guardian", "vine-archer"].map(instantiate);
  const radiant = fuseCards(instantiate("pyre-queen"), instantiate("cinder-knight"));
  const place = (lane, side, cards) => { duel.lanes[lane][side] = cards; };
  place(0, "enemyCards", ["moonfall-leviathan"].map(instantiate));
  place(0, "playerCards", [radiant]);
  place(1, "enemyCards", ["abyss-leviathan"].map(instantiate));
  place(1, "playerCards", ["briar-knight"].map(instantiate));
  place(2, "enemyCards", ["eclipse-knight"].map(instantiate));
  place(2, "playerCards", ["wave-knight", "comet-child"].map(instantiate));
  selectedUid = null;
  highlightLanes = true;
  showScreen("duel");
  render();
}

function shotPuzzle() {
  mode = "puzzle";
  puzzleIndex = 19; // 20 · COUP FUSION, mid-solution
  duel = createPuzzleDuel(PUZZLES[puzzleIndex]);
  const move = (cardId, lane) => {
    const idx = duel.player.hand.findIndex((c) => c.id === cardId);
    const [card] = duel.player.hand.splice(idx, 1);
    duel.player.energy -= card.cost;
    duel.lanes[lane].playerCards.push(card);
  };
  const fused = fuseHandCards(duel, duel.player.hand[0].uid, duel.player.hand[1].uid);
  duel.player.hand = duel.player.hand.filter((c) => c.uid !== fused.uid);
  duel.player.energy -= fused.cost;
  duel.lanes[1].playerCards.push(fused);
  move("briar-cub", 1);
  move("mist-minnow", 1);
  selectedUid = null;
  highlightLanes = true;
  showScreen("duel");
  render();
}

function shotPuzzles() {
  progress = { ...freshProgress(), seenTutorial: true,
    puzzlesSolved: PUZZLES.slice(0, 9).map((p) => p.id) };
  renderPuzzleGrid(PUZZLES, progress.puzzlesSolved, handlers);
  showScreen("puzzles");
}

function shotCollection() {
  progress = { ...freshProgress(), beaten: 7, seenTutorial: true,
    puzzlesSolved: PUZZLES.slice(0, 14).map((p) => p.id),
    relics: RELICS.slice(0, 9).map((r) => r.id),
    stats: { won: 23, lost: 6, fusions: 17, surges: 12, eclipses: 8, endlessBest: 7, endlessRuns: 4, campaignClears: 0 } };
  renderCollection(progress, "all");
  showScreen("collection");
}

function shotWin() {
  mode = "campaign";
  duel = createDuel({ warden: CHAMPIONS[10], rng: seededRng(7) });
  duel.turn = 6;
  duel.stats = { lanesWon: 11, lanesLost: 4, combosHit: 5, biggestHit: 14, damageDealt: 40, overkills: 2 };
  showScreen("win");
  renderWin(duel, ["ember-colossus", "eclipse-dragon", "verdant-colossus"].map(instantiate), RELICS[10], false, handlers);
}

function shotLoss() {
  duel = createDuel({ warden: CHAMPIONS[8], rng: seededRng(9) });
  duel.turn = 7;
  duel.stats = { lanesWon: 6, lanesLost: 12, combosHit: 3, biggestHit: 7, damageDealt: 24, overkills: 0 };
  showScreen("loss");
  renderLoss(duel);
}

function boot() {
  fitStage();
  renderTitleFan(["eclipse-dragon", "ember-colossus", "galaxy-dragon", "verdant-colossus", "moonfall-leviathan"].map(instantiate));
  const shot = new URLSearchParams(location.search).get("shot");
  if (shot === "cover") return shotCover();
  if (shot === "puzzle") return shotPuzzle();
  if (shot === "puzzles") return shotPuzzles();
  if (shot === "collection") return shotCollection();
  if (shot === "win") return shotWin();
  if (shot === "loss") return shotLoss();
  if (shot === "title") {
    progress = {
      ...freshProgress(), beaten: 5, difficulty: "inferno", seenTutorial: true,
      puzzlesSolved: PUZZLES.slice(0, 9).map((p) => p.id),
      stats: { ...freshStats(), endlessBest: 7, won: 14 },
    };
  }
  refreshTitle();
  showScreen("title");
  if (!shot && !progress.seenTutorial) $("tutorial-overlay").classList.remove("hidden");
  setInterval(() => { if (!$("screen-title").classList.contains("hidden")) titleEmbers(); }, 420);
}

boot();
