// main.js — boot, screen flow, mouse + keyboard input, the clash sequence,
// campaign progress in localStorage, and deterministic ?shot= states used
// to take the entry's screenshots through the game's own renderer.

import { CARD_BY_ID, instantiate } from "./cards-and-suits.js";
import { seededRng, shuffle } from "./deck-building.js";
import { DRAFT_POOL, RELICS, WARDENS } from "./campaign-wardens.js";
import {
  createDuel, playCardToLane, resolveClash, returnCardToHand, startTurn, undoAllPlays,
} from "./duel-state.js";
import {
  cardElement, renderCampaignMap, renderDuel, renderLoss, renderTitleFan, renderWin, showScreen, showToast,
} from "./render-table.js";
import { burstAt, popNumber, shakeStage, suitBurst, titleEmbers, winFlourish } from "./card-animations.js";
import { isMuted, sfx, startAmbient, toggleMute } from "./sound-synth.js";

const $ = (id) => document.getElementById(id);
const SAVE_KEY = "lanternfall-progress-v1";

let progress = loadProgress();
let duel = null;
let mode = "campaign"; // campaign | quick
let wardenIndex = 0;
let selectedUid = null;
let verdicts = null;
let justDealt = false;
let draftPicked = false;
let highlightLanes = false;
let pendingRelic = null;

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { beaten: 0, drafted: [], relics: [], ...JSON.parse(raw) };
  } catch { /* storage unavailable: play session-only */ }
  return { beaten: 0, drafted: [], relics: [] };
}
function saveProgress() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* session-only */ }
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  $("stage").style.transform = `scale(${scale})`;
}
window.addEventListener("resize", fitStage);

function render() {
  if (duel) renderDuel(duel, { selectedUid, verdicts, justDealt, highlightLanes, muted: isMuted() }, handlers);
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

function startDuel(index) {
  wardenIndex = index;
  duel = createDuel({
    warden: WARDENS[index],
    draftedCardIds: mode === "campaign" ? progress.drafted : [],
    relics: mode === "campaign" ? progress.relics : [],
  });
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
      if (r.result === "won") { burstAt(laneEl, ["#7dff9a", "#ffd76a"], 36); popNumber(laneEl, `−${r.damage}♥`, "#7dff9a"); }
      if (r.result === "lost") { burstAt(laneEl, ["#ff5a6a", "#ff9a3d"], 30); popNumber(laneEl, `−${r.damage}♥`, "#ff5a6a"); }
    });
    if (report.enemyDamage > 0) sfx.laneWin();
    if (report.playerDamage > 0) { sfx.hurt(); shakeStage(); }
    setTimeout(() => {
      verdicts = null;
      duel.lanes.forEach((lane) => { lane.playerCards = []; lane.enemyCards = []; });
      if (duel.phase === "won") onDuelWon();
      else if (duel.phase === "lost") onDuelLost();
      else { startTurn(duel); justDealt = true; render(); sfx.deal(); }
    }, 1650);
  }, 560);
}

function onDuelWon() {
  sfx.win();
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

function toTitle() {
  duel = null;
  renderCampaignMap(progress);
  showScreen("title");
}

// ---- wiring ----
$("btn-campaign").addEventListener("click", () => {
  startAmbient(); sfx.pick();
  mode = "campaign";
  if (progress.beaten >= WARDENS.length) { progress = { beaten: 0, drafted: [], relics: [] }; saveProgress(); }
  startDuel(progress.beaten);
});
$("btn-quick").addEventListener("click", () => {
  startAmbient(); sfx.pick();
  mode = "quick";
  startDuel(Math.floor(Math.random() * WARDENS.length));
});
$("btn-how").addEventListener("click", () => { sfx.pick(); showScreen("how"); });
$("btn-how-back").addEventListener("click", () => { sfx.pick(); toTitle(); });
$("btn-clash").addEventListener("click", clash);
$("btn-undo").addEventListener("click", () => { undoAllPlays(duel); selectedUid = null; sfx.returnCard(); render(); });
$("btn-mute").addEventListener("click", () => { toggleMute(); render(); });
$("btn-next-warden").addEventListener("click", () => {
  sfx.pick();
  if (mode === "quick") startDuel(Math.floor(Math.random() * WARDENS.length));
  else if (progress.beaten >= WARDENS.length) toTitle();
  else startDuel(progress.beaten);
});
$("btn-win-title").addEventListener("click", toTitle);
$("btn-retry").addEventListener("click", () => startDuel(wardenIndex));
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

// ---- deterministic screenshot states (?shot=cover|title|win|loss) ----
function shotCover() {
  mode = "campaign";
  duel = createDuel({ warden: WARDENS[2], relics: ["star-compass"], rng: seededRng(20261218) });
  duel.turn = 5;
  duel.player.hp = 22; duel.enemy.hp = 19;
  duel.player.maxEnergy = 7; duel.player.energy = 3;
  duel.taunt = "Every thorn here knows your name, Lanternbearer!";
  duel.player.hand = ["lantern-brute", "wave-caller", "rose-revenant", "nova-oracle", "spark-duelist"].map(instantiate);
  duel.enemy.hand = ["briar-cub", "vine-archer", "moss-golem", "comet-child"].map(instantiate);
  duel.player.deck = duel.player.deck.slice(0, 9);
  duel.player.discard = ["cinder-sprite", "mist-minnow", "briar-cub", "comet-child", "pearl-guardian", "vine-archer"].map(instantiate);
  const place = (lane, side, ids) => { duel.lanes[lane][side] = ids.map(instantiate); };
  place(0, "enemyCards", ["moss-golem"]);
  place(0, "playerCards", ["cinder-sprite"]);
  place(1, "enemyCards", ["lantern-brute"]);
  place(1, "playerCards", ["mist-minnow", "meteor-bard"]);
  place(2, "enemyCards", ["abyss-leviathan"]);
  place(2, "playerCards", ["briar-cub"]);
  selectedUid = null;
  highlightLanes = true;
  showScreen("duel");
  render();
}

function shotWin() {
  duel = createDuel({ warden: WARDENS[2], rng: seededRng(7) });
  duel.turn = 6;
  duel.stats = { lanesWon: 11, lanesLost: 4, combosHit: 5, biggestHit: 9, damageDealt: 33 };
  showScreen("win");
  renderWin(duel, ["pyre-titan", "constellation-dragon", "abyss-leviathan"].map(instantiate), RELICS[3], false, handlers);
}

function shotLoss() {
  duel = createDuel({ warden: WARDENS[3], rng: seededRng(9) });
  duel.turn = 7;
  duel.stats = { lanesWon: 6, lanesLost: 12, combosHit: 3, biggestHit: 7, damageDealt: 24 };
  showScreen("loss");
  renderLoss(duel);
}

function boot() {
  fitStage();
  renderTitleFan(["pyre-titan", "abyss-leviathan", "constellation-dragon", "elder-treant", "ash-phoenix"].map(instantiate));
  const shot = new URLSearchParams(location.search).get("shot");
  if (shot === "cover") return shotCover();
  if (shot === "win") return shotWin();
  if (shot === "loss") return shotLoss();
  if (shot === "title") progress = { beaten: 2, drafted: [], relics: [] };
  renderCampaignMap(progress);
  showScreen("title");
  setInterval(() => { if (!$("screen-title").classList.contains("hidden")) titleEmbers(); }, 420);
}

boot();
