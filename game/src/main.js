// main.js — boot, screen flow, mouse + keyboard input, the clash sequence,
// campaign progress in localStorage, and deterministic ?shot= states used
// to take the entry's screenshots through the game's own renderer.

import { CARD_BY_ID, instantiate } from "./cards-and-suits.js";
import { seededRng, shuffle } from "./deck-building.js";
import { DRAFT_POOL, RELICS, WARDENS, difficultyById } from "./campaign-wardens.js";
import { PUZZLES } from "./puzzles.js";
import {
  createDuel, createPuzzleDuel, playCardToLane, resolveClash, returnCardToHand, startTurn, undoAllPlays,
} from "./duel-state.js";
import {
  cardElement, renderCampaignMap, renderDuel, renderLoss, renderPuzzleFail, renderPuzzleGrid,
  renderPuzzleWin, renderTitleFan, renderWin, showScreen, showToast,
} from "./render-table.js";
import { burstAt, popNumber, shakeStage, suitBurst, titleEmbers, winFlourish } from "./card-animations.js";
import { isMuted, sfx, startAmbient, toggleMute } from "./sound-synth.js";

const $ = (id) => document.getElementById(id);
const SAVE_KEY = "lanternfall-progress-v1";

const freshProgress = () => ({
  beaten: 0, drafted: [], relics: [],
  difficulty: "blazing", puzzlesSolved: [], dailyWon: "",
});
let progress = loadProgress();
let duel = null;
let mode = "campaign"; // campaign | quick | daily | puzzle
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
    if (raw) return { ...freshProgress(), ...JSON.parse(raw) };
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
  if (mode === "campaign" || mode === "quick") return `${difficultyById(progress.difficulty).label} · WARDEN ${wardenIndex + 1} / ${WARDENS.length}`;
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
      showToast(card.cost > duel.player.energy ? `Need ${card.cost} lanternlight — you have ${duel.player.energy}` : "That lane is full (3 cards)");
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
      showToast(card.cost > duel.player.energy ? `Need ${card.cost} lanternlight — you have ${duel.player.energy}` : "That lane is full (3 cards)");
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
    showToast(`${card.name} joins your deck!`);
  },
};

function startDuel(index, rng = Math.random) {
  wardenIndex = index;
  duel = createDuel({
    warden: WARDENS[index],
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

/** Daily Duel: same seeded Warden and shuffle for everyone, all day. */
function startDaily() {
  mode = "daily";
  const seed = Number(todayKey());
  const rng = seededRng(seed);
  startDuel(seed % WARDENS.length, rng);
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
    const report = resolveClash(duel);
    if (!report) return;
    // Keep the clashed cards on the table while verdicts show.
    duel.lanes.forEach((lane, i) => { lane.playerCards = laneSnapshot[i].playerCards; lane.enemyCards = laneSnapshot[i].enemyCards; });
    verdicts = report.lanes;
    render();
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
    if (!progress.puzzlesSolved.includes(puzzle.id)) {
      progress.puzzlesSolved.push(puzzle.id);
      saveProgress();
    }
    showScreen("win");
    renderPuzzleWin(puzzle, progress.puzzlesSolved.length, PUZZLES.length);
    winFlourish();
  } else {
    sfx.lose();
    showScreen("loss");
    renderPuzzleFail(puzzle, duel.enemy.hp);
  }
}

function onDuelWon() {
  sfx.win();
  if (mode === "daily") { progress.dailyWon = todayKey(); saveProgress(); }
  const isFinal = mode === "campaign" && wardenIndex === WARDENS.length - 1;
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

function onDuelLost() {
  sfx.lose();
  showScreen("loss");
  renderLoss(duel);
}

function refreshTitle() {
  renderCampaignMap(progress);
  document.querySelectorAll(".diff-btn").forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.diff === progress.difficulty));
  $("btn-puzzles").textContent = `☠ LETHAL PUZZLES ${progress.puzzlesSolved.length}/${PUZZLES.length}`;
  $("btn-daily").textContent = progress.dailyWon === todayKey() ? "📅 DAILY DUEL ✓" : "📅 DAILY DUEL";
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
  if (progress.beaten >= WARDENS.length) {
    progress = { ...freshProgress(), difficulty: progress.difficulty, puzzlesSolved: progress.puzzlesSolved, dailyWon: progress.dailyWon };
    saveProgress();
  }
  startDuel(progress.beaten);
});
$("btn-quick").addEventListener("click", () => {
  startAmbient(); sfx.pick();
  mode = "quick";
  startDuel(Math.floor(Math.random() * WARDENS.length));
});
$("btn-puzzles").addEventListener("click", () => {
  sfx.pick();
  renderPuzzleGrid(PUZZLES, progress.puzzlesSolved, handlers);
  showScreen("puzzles");
});
$("btn-puzzles-back").addEventListener("click", () => { sfx.pick(); toTitle(); });
$("btn-daily").addEventListener("click", () => { startAmbient(); sfx.pick(); startDaily(); });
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
$("btn-undo").addEventListener("click", () => { undoAllPlays(duel); selectedUid = null; sfx.returnCard(); render(); });
$("btn-mute").addEventListener("click", () => { toggleMute(); render(); });
$("btn-next-warden").addEventListener("click", () => {
  sfx.pick();
  if (mode === "puzzle") {
    const next = PUZZLES.findIndex((p) => !progress.puzzlesSolved.includes(p.id));
    if (next < 0) toTitle();
    else startPuzzle(next);
  }
  else if (mode === "quick" || mode === "daily") { mode = "quick"; startDuel(Math.floor(Math.random() * WARDENS.length)); }
  else if (progress.beaten >= WARDENS.length) toTitle();
  else startDuel(progress.beaten);
});
$("btn-win-title").addEventListener("click", toTitle);
$("btn-retry").addEventListener("click", () => {
  if (mode === "puzzle") startPuzzle(puzzleIndex);
  else if (mode === "daily") startDaily();
  else startDuel(wardenIndex);
});
$("btn-loss-title").addEventListener("click", toTitle);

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
  else if (key === "enter") clash();
  else if (key === "u") { undoAllPlays(duel); selectedUid = null; render(); }
  else if (key === "escape") { selectedUid = null; render(); }
});

// ---- deterministic screenshot states (?shot=cover|title|puzzle|win|loss) ----
function shotCover() {
  mode = "campaign";
  wardenIndex = WARDENS.length - 1;
  progress = { ...freshProgress(), beaten: 7, difficulty: "inferno", relics: RELICS.slice(0, 7).map((r) => r.id) };
  duel = createDuel({ warden: WARDENS[7], relics: progress.relics, rng: seededRng(20261218), difficulty: "inferno" });
  duel.turn = 6;
  duel.player.hp = 24; duel.enemy.hp = 21;
  duel.player.maxEnergy = 8; duel.player.energy = 5;
  duel.taunt = "Light all four suits — if you dare, Lanternbearer!";
  duel.player.hand = ["galaxy-dragon", "deep-siren", "hollow-stag", "zenith-queen", "flare-fox"].map(instantiate);
  duel.enemy.hand = ["briar-cub", "vine-archer", "moss-golem", "comet-child"].map(instantiate);
  duel.player.deck = duel.player.deck.slice(0, 11);
  duel.player.discard = ["cinder-sprite", "mist-minnow", "briar-cub", "comet-child", "pearl-guardian", "vine-archer"].map(instantiate);
  const place = (lane, side, ids) => { duel.lanes[lane][side] = ids.map(instantiate); };
  place(0, "enemyCards", ["root-titan"]);
  place(0, "playerCards", ["pyre-queen", "cinder-sprite"]);
  place(1, "enemyCards", ["abyss-leviathan"]);
  place(1, "playerCards", ["briar-knight"]);
  place(2, "enemyCards", ["eclipse-knight"]);
  place(2, "playerCards", ["wave-knight", "comet-child"]);
  selectedUid = null;
  highlightLanes = true;
  showScreen("duel");
  render();
}

function shotPuzzle() {
  mode = "puzzle";
  puzzleIndex = 9; // 10 · FULL LANTERN, mid-solution
  duel = createPuzzleDuel(PUZZLES[puzzleIndex]);
  const move = (cardId, lane) => {
    const idx = duel.player.hand.findIndex((c) => c.id === cardId);
    const [card] = duel.player.hand.splice(idx, 1);
    duel.player.energy -= card.cost;
    duel.lanes[lane].playerCards.push(card);
  };
  move("mist-minnow", 1);
  move("comet-child", 1);
  move("spark-duelist", 1);
  move("briar-cub", 2);
  selectedUid = null;
  highlightLanes = true;
  showScreen("duel");
  render();
}

function shotWin() {
  mode = "campaign";
  duel = createDuel({ warden: WARDENS[6], rng: seededRng(7) });
  duel.turn = 6;
  duel.stats = { lanesWon: 11, lanesLost: 4, combosHit: 5, biggestHit: 14, damageDealt: 40, overkills: 2 };
  showScreen("win");
  renderWin(duel, ["solar-phoenix", "galaxy-dragon", "world-tree"].map(instantiate), RELICS[6], false, handlers);
}

function shotLoss() {
  duel = createDuel({ warden: WARDENS[5], rng: seededRng(9) });
  duel.turn = 7;
  duel.stats = { lanesWon: 6, lanesLost: 12, combosHit: 3, biggestHit: 7, damageDealt: 24, overkills: 0 };
  showScreen("loss");
  renderLoss(duel);
}

function boot() {
  fitStage();
  renderTitleFan(["solar-phoenix", "ocean-titan", "galaxy-dragon", "world-tree", "constellation-dragon"].map(instantiate));
  const shot = new URLSearchParams(location.search).get("shot");
  if (shot === "cover") return shotCover();
  if (shot === "puzzle") return shotPuzzle();
  if (shot === "win") return shotWin();
  if (shot === "loss") return shotLoss();
  if (shot === "title") {
    progress = {
      ...freshProgress(), beaten: 3, difficulty: "inferno",
      puzzlesSolved: PUZZLES.slice(0, 5).map((p) => p.id),
    };
  }
  refreshTitle();
  showScreen("title");
  setInterval(() => { if (!$("screen-title").classList.contains("hidden")) titleEmbers(); }, 420);
}

boot();
