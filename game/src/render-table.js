// render-table.js — draws everything the player sees: cards with big readable
// cost/power/suit shapes, the three lanes with live power totals, HP and
// energy bars, the combo preview banner, title fan and campaign map.

import { CARD_POOL, SUITS, SUIT_ORDER, cardArtSvg, instantiate, isCoupWarningTurn, suitShapeSvg, suitCounters } from "./cards-and-suits.js";
import { OATHS, RELICS, CHAMPIONS, wardenPortraitSvg } from "./campaign-wardens.js";
import { BLOOD_PRICE_MAX, LANE_KEYS, LANE_NAMES, allPlayedCards, laneTotals } from "./duel-state.js";
import { evaluateCombos, overkillRule } from "./combo-rules.js";

const $ = (id) => document.getElementById(id);
export const els = {
  screens: { title: $("screen-title"), how: $("screen-how"), duel: $("screen-duel"), win: $("screen-win"), loss: $("screen-loss"), puzzles: $("screen-puzzles"), collection: $("screen-collection") },
};

export function showScreen(name) {
  for (const [key, el] of Object.entries(els.screens)) el.classList.toggle("hidden", key !== name);
}

/**
 * One card face: cost orb, name, suit-shaped creature art, effect, power.
 * Compact (lane) cards show the short effect line so text is never clipped;
 * hand/draft cards show the full explanation. Long names shrink to fit.
 */
export function cardElement(card, { keyTag = null, classes = "", compact = false } = {}) {
  const el = document.createElement("div");
  el.className = `card suit-${card.suit} ${card.name.length > 13 ? "long-name" : ""} ${card.radiant ? "radiant" : ""} ${card.kindled ? "kindled" : ""} ${classes}`;
  el.dataset.uid = card.uid;
  el.title = `${card.name} — ${card.effectText}`;
  el.innerHTML = `
    ${keyTag ? `<span class="key-tag">${keyTag}</span>` : ""}
    <div class="card-top"><span class="cost-orb">${card.cost}</span><span class="card-name">${card.name}</span></div>
    <div class="card-art">${cardArtSvg(card)}
      <span class="suit-tag">${suitShapeSvg(card.suit)}${SUITS[card.suit].name}</span>
    </div>
    ${card.radiant ? `<span class="radiant-tag">✦ GILDED</span>` : ""}
    ${card.kindled ? `<span class="kindled-tag">♛ ANOINTED +2</span>` : ""}
    <div class="card-effect">${card.effectShort}</div>
    <div class="power-badge"><small>PWR</small>${card.power}</div>`;
  return el;
}

export function cardBackElement() {
  const el = document.createElement("div");
  el.className = "card-back";
  el.textContent = "👑";
  return el;
}

/** The title screen's fan of five giant suit cards behind the logo. */
export function renderTitleFan(fanCards) {
  const fan = $("title-fan");
  fan.innerHTML = "";
  const poses = [
    { left: 36, top: 210, rot: -17 }, { left: 196, top: 96, rot: -8 },
    { left: 545, top: 30, rot: 0 },
    { left: 894, top: 96, rot: 8 }, { left: 1054, top: 210, rot: 17 },
  ];
  fanCards.forEach((card, i) => {
    const el = cardElement(card);
    const p = poses[i % poses.length];
    el.style.left = `${p.left}px`;
    el.style.top = `${p.top}px`;
    el.style.transform = `rotate(${p.rot}deg)`;
    fan.appendChild(el);
  });
}

export function renderCampaignMap(progress) {
  const map = $("title-map");
  map.innerHTML = "";
  CHAMPIONS.forEach((w, i) => {
    const node = document.createElement("div");
    const state = i < progress.beaten ? "beaten" : i === progress.beaten ? "current" : "locked";
    node.className = `map-node ${state}`;
    node.innerHTML = `<span class="map-face">${i < progress.beaten ? "✓" : w.face}</span>${w.name.split(",")[0].replace(/^THE /, "")}<br>${w.hp} HP`;
    map.appendChild(node);
  });
}

function hpBar(fillEl, textEl, hp, maxHp) {
  fillEl.style.width = `${Math.max(0, (hp / maxHp) * 100)}%`;
  textEl.textContent = `♥ ${hp} / ${maxHp}`;
}

function statusText(side, isPlayer) {
  const bits = [];
  if (side.burn > 0) bits.push(`☠ poison ${side.burn}`);
  if (side.frozen > 0) bits.push(`🎭 banished −${side.frozen} Influence`);
  return bits.join(" · ");
}

/** COUP TURN banner: the reversed wheel, announced loud and clear. */
export function renderCoupBanner(state) {
  const el = $("eclipse-banner");
  if (state.shattered) {
    el.innerHTML = `💥 SHATTERED CROWN — ${LANE_NAMES[state.cursedLane]} CURSED: counters −2 there${state.eclipse ? " · ♟ COUP: wheel reversed" : ""}!`;
    el.className = "shatter-on";
  } else if (state.eclipse) {
    el.innerHTML = `♟ COUP TURN — THE WHEEL REVERSES! ▲ Blade cuts ● Veil · ● Veil smothers ◆ Ivy · ◆ Ivy chokes ▲ Blade`;
    el.className = "eclipse-on";
  } else if (isCoupWarningTurn(state.turn) && state.difficulty !== "puzzle") {
    el.innerHTML = `♟ The court whispers… COUP next turn — counters will reverse!`;
    el.className = "eclipse-warn";
  } else {
    el.innerHTML = "";
    el.className = "hidden";
  }
}

/** Full duel re-render from state. Handlers are wired by main.js via callbacks. */
export function renderDuel(state, ui, handlers) {
  const p = state.player, e = state.enemy;
  const banner = $("mode-banner");
  if (ui.modeBanner) { banner.textContent = ui.modeBanner; banner.classList.remove("hidden"); }
  else banner.classList.add("hidden");
  $("warden-portrait").innerHTML = wardenPortraitSvg(state.warden, state.shattered);
  $("warden-name").textContent = state.warden.name + (state.shattered ? " 💥" : "");
  hpBar($("warden-hp-fill"), $("warden-hp-text"), e.hp, e.maxHp);
  $("warden-status").textContent = statusText(e, false)
    || `${OATHS[state.warden.id] || state.warden.title}${state.warden.pattern ? ` · intent: ${state.warden.pattern.toUpperCase()}` : ""}`;
  renderCoupBanner(state);
  $("taunt-bubble").textContent = `“${state.taunt}”`;
  const enemyHand = $("enemy-hand");
  enemyHand.innerHTML = "";
  e.hand.forEach(() => enemyHand.appendChild(cardBackElement()));
  $("turn-number").textContent = state.turn;
  $("btn-mute").textContent = ui.muted ? "✕" : "♪";

  // Lanes with live power totals and counter glow on the player's cards.
  const totals = laneTotals(state);
  const lanesEl = $("lanes");
  lanesEl.innerHTML = "";
  state.lanes.forEach((lane, i) => {
    const laneEl = document.createElement("div");
    laneEl.className = "lane" + (ui.selectedUid || ui.highlightLanes ? " targetable" : "") + (state.cursedLane === i ? " cursed" : "");
    laneEl.dataset.lane = i;
    const verdict = ui.verdicts && ui.verdicts[i];
    if (verdict) laneEl.classList.add(verdict.result === "won" ? "won" : verdict.result === "lost" ? "lost" : "");
    laneEl.innerHTML = `
      <div class="lane-head"><span class="lane-name">${state.cursedLane === i ? "☠ CURSED · " : ""}${lane.name}</span><span class="lane-key">${LANE_KEYS[i]}</span></div>
      <div class="lane-side enemy-side">
        <div class="lane-power ${totals[i].enemy > totals[i].player ? "leading" : totals[i].enemy < totals[i].player ? "trailing" : ""}">
          <div class="pow-num">${totals[i].enemy}</div><div class="pow-label">CHAMPION</div></div>
        <div class="lane-cards enemy-cards"></div>
      </div>
      <div class="lane-side player-side">
        <div class="lane-cards player-cards"></div>
        <div class="lane-power ${totals[i].player > totals[i].enemy ? "leading" : totals[i].player < totals[i].enemy ? "trailing" : ""}">
          <div class="pow-num">${totals[i].player}</div><div class="pow-label">YOURS</div></div>
      </div>
      ${verdict ? `<div class="lane-verdict">${verdict.result === "won" ? `${verdict.overkill ? "SURGE! " : "WIN "}−${verdict.damage}♥` : verdict.result === "lost" ? `LOSE −${verdict.damage}♥` : "TIE"}</div>` : ""}`;
    const enemyCardsEl = laneEl.querySelector(".enemy-cards");
    if (!lane.enemyCards.length) enemyCardsEl.innerHTML = `<div class="lane-empty">— no intent —</div>`;
    lane.enemyCards.forEach((c) => enemyCardsEl.appendChild(cardElement(c, { compact: true })));
    const playerCardsEl = laneEl.querySelector(".player-cards");
    if (!lane.playerCards.length) playerCardsEl.innerHTML = `<div class="lane-empty">drag a card here</div>`;
    lane.playerCards.forEach((c) => {
      const counters = state.cursedLane !== i && lane.enemyCards.some((o) => suitCounters(c.suit, o.suit, state.eclipse));
      const el = cardElement(c, { classes: counters ? "counter-glow" : "", compact: true });
      el.title = "Click to take back";
      el.addEventListener("click", (ev) => { ev.stopPropagation(); handlers.onReturnCard(c.uid); });
      playerCardsEl.appendChild(el);
    });
    laneEl.addEventListener("click", () => handlers.onLaneClick(i));
    // Drag-and-drop target: highlight while a hand card hovers the lane.
    laneEl.addEventListener("dragover", (ev) => { ev.preventDefault(); laneEl.classList.add("drag-over"); });
    laneEl.addEventListener("dragleave", () => laneEl.classList.remove("drag-over"));
    laneEl.addEventListener("drop", (ev) => {
      ev.preventDefault();
      laneEl.classList.remove("drag-over");
      const uid = ev.dataTransfer.getData("text/plain");
      if (uid) handlers.onDropCard(uid, i);
    });
    lanesEl.appendChild(laneEl);
  });

  renderComboBanner(state);
  hpBar($("player-hp-fill"), $("player-hp-text"), p.hp, p.maxHp);
  $("player-status").textContent = statusText(p, true)
    || ((state.bloodPriceUsed || 0) > 0
      ? `🩸 Blood Price ×${state.bloodPriceUsed} this turn · Relics ${state.relics.length} ✦`
      : state.relics.length ? `Relics: ${state.relics.length} ✦` : "Counter the intent, then CLASH!");
  const pips = $("energy-pips");
  pips.innerHTML = "";
  for (let i = 0; i < p.maxEnergy; i++) {
    const pip = document.createElement("span");
    pip.className = "pip" + (i < p.energy ? " lit" : "");
    pips.appendChild(pip);
  }
  $("energy-text").textContent = `${p.energy} / ${p.maxEnergy}`;

  const handEl = $("hand");
  handEl.innerHTML = "";
  const selectedCard = p.hand.find((c) => c.uid === ui.selectedUid);
  p.hand.forEach((card, i) => {
    const fuseTarget = selectedCard && card.uid !== selectedCard.uid
      && card.suit === selectedCard.suit && !card.radiant && !selectedCard.radiant;
    const classes = [
      card.cost > p.energy && !fuseTarget ? "unaffordable" : "",
      ui.selectedUid === card.uid ? "selected" : "",
      fuseTarget ? "fuse-target" : "",
      ui.justDealt ? "dealt" : "",
    ].join(" ");
    const el = cardElement(card, { keyTag: i + 1, classes });
    if (fuseTarget) el.title = `Click to FUSE with ${selectedCard.name} (1⚡) into a GILDED card`;
    if (ui.justDealt) el.style.animationDelay = `${i * 0.09}s`;
    el.addEventListener("click", () => handlers.onHandCard(card.uid));
    // Drag-and-drop: drag the card onto a lane (click/keys still work).
    el.draggable = true;
    el.addEventListener("dragstart", (ev) => {
      ev.dataTransfer.setData("text/plain", card.uid);
      ev.dataTransfer.effectAllowed = "move";
      el.classList.add("dragging");
      document.querySelectorAll(".lane").forEach((l) => l.classList.add("targetable"));
    });
    el.addEventListener("dragend", () => {
      el.classList.remove("dragging");
      document.querySelectorAll(".lane").forEach((l) => l.classList.remove("drag-over"));
    });
    handEl.appendChild(el);
  });
  $("pile-counts").innerHTML = `🂠 DECK ${p.deck.length}<br>♻ DISCARD ${p.discard.length}`;
  $("btn-clash").disabled = state.phase !== "planning";
  const bloodBtn = $("btn-blood");
  if (bloodBtn) {
    const left = BLOOD_PRICE_MAX - (state.bloodPriceUsed || 0);
    bloodBtn.textContent = state.difficulty === "puzzle"
      ? "🩸 BLOOD PRICE — LOCKED"
      : `🩸 BLOOD PRICE −2♥→+1⚡ ×${left}`;
    bloodBtn.disabled = state.phase !== "planning" || state.difficulty === "puzzle"
      || left <= 0 || p.hp <= 2;
    bloodBtn.classList.toggle("paid", (state.bloodPriceUsed || 0) > 0);
  }
}

function renderComboBanner(state) {
  const banner = $("combo-banner");
  const played = allPlayedCards(state);
  const { combos, bonusPower } = evaluateCombos(played, state.relics);
  // ROYAL SURGE preview: a lane currently winning by the surge margin.
  const surge = overkillRule(state.relics);
  const surgeReady = laneTotals(state).some((t) => t.player - t.enemy >= surge.margin);
  const surgeChip = surgeReady ? `<span class="combo-chip surge">👑 ROYAL SURGE +${surge.bonus}♥</span>` : "";
  if (combos.length) {
    banner.innerHTML = combos.map((c) =>
      `<span class="combo-chip ${c.lantern ? "lantern" : ""}">✦ ${c.label} +${c.bonus}</span>`).join("")
      + surgeChip
      + (combos.length < 3 ? `<span class="combo-hint">combo +${bonusPower} over your lanes</span>` : "");
  } else if (played.length) {
    const suits = [...new Set(played.map((c) => SUITS[c.suit].name))].join(" + ");
    banner.innerHTML = surgeChip
      + `<span class="combo-hint">Played: ${suits} — add factions for CHAIN · RUN · TRIANGLE · FULL COURT combos</span>`;
  } else {
    banner.innerHTML = `<span class="combo-hint">COMBOS: CHAIN +5 · RUN +5 · TRIANGLE +6 · FULL COURT +9 · GILDED +2 · FUSE same-faction ✦ · 🩸 BLOOD PRICE −2♥ +1⚡ (B) · win by ${surge.margin}+ = SURGE</span>`;
  }
}

/** The 12-puzzle select grid, with solved marks from saved progress. */
export function renderPuzzleGrid(puzzles, solvedIds, handlers) {
  const grid = $("puzzle-grid");
  grid.innerHTML = "";
  puzzles.forEach((puzzle, i) => {
    const solved = solvedIds.includes(puzzle.id);
    const btn = document.createElement("button");
    btn.className = "puzzle-node" + (solved ? " solved" : "");
    btn.innerHTML = `<span class="puzzle-face">${solved ? "✓" : puzzle.face}</span>
      <span class="puzzle-name">${puzzle.name}</span>
      <span class="puzzle-meta">♥ ${puzzle.foeHp} · ⚡ ${puzzle.energy} · ${puzzle.hand.length} cards</span>`;
    btn.addEventListener("click", () => handlers.onPuzzlePick(i));
    grid.appendChild(btn);
  });
  $("puzzle-sub").textContent =
    `The intent is face-up, your hand is fixed — deal lethal damage in ONE clash. Solved ${solvedIds.length} / ${puzzles.length}.`;
}

/** Puzzle victory reuses the win screen (no draft — glory only). */
export function renderPuzzleWin(puzzle, solvedCount, total) {
  $("win-heading").textContent = "☠ LETHAL!";
  $("win-sub").textContent = `${puzzle.name} solved — ${puzzle.foe} falls in a single clash. (${solvedCount} / ${total} puzzles)`;
  $("relic-banner").textContent = solvedCount >= total
    ? `👑 ALL ${total} LETHAL PUZZLES SOLVED — MASTER OF THE HOLLOW COURT!`
    : `☠ PUZZLE ${solvedCount} OF ${total} COMPLETE`;
  $("draft-heading").style.display = "none";
  $("draft-row").innerHTML = "";
  $("btn-next-warden").textContent = solvedCount >= total ? "TITLE" : "NEXT PUZZLE →";
}

/** Puzzle failure reuses the loss screen with the surviving HP. */
export function renderPuzzleFail(puzzle, foeHpLeft) {
  $("loss-heading").textContent = "NOT LETHAL";
  $("loss-sub").textContent = `${puzzle.foe} survives with ${foeHpLeft} ♥ — the court laughs, but the puzzle resets.`;
  $("loss-tip").innerHTML = `CHAMPION'S LESSON — ${puzzle.hint}`;
  $("loss-stats").innerHTML = [
    [puzzle.foeHp, "LETHAL DAMAGE NEEDED"],
    [foeHpLeft, "HP LEFT STANDING"],
  ].map(([n, label]) => `<div class="loss-stat"><span class="stat-num">${n}</span><span class="stat-label">${label}</span></div>`).join("");
  $("btn-retry").textContent = "↻ RETRY THE PUZZLE";
}

export function renderWin(state, draftCards, relic, isFinalChampion, handlers, opts = {}) {
  $("win-heading").textContent = opts.heading || "VICTORY!";
  $("win-sub").textContent = opts.sub
    || `${state.warden.winLine} (Turn ${state.turn} · ${state.stats.lanesWon} lanes won · biggest hit ${state.stats.biggestHit})`;
  $("relic-banner").textContent = opts.banner
    || (relic ? `${relic.icon} RELIC CLAIMED: ${relic.name} — ${relic.text}` : "👑 THE HOLLOW THRONE IS YOURS — CAMPAIGN COMPLETE!");
  $("draft-heading").style.display = isFinalChampion ? "none" : "";
  const row = $("draft-row");
  row.innerHTML = "";
  if (!isFinalChampion) {
    draftCards.forEach((card) => {
      const el = cardElement(card);
      el.addEventListener("click", () => handlers.onDraftPick(card, el));
      row.appendChild(el);
    });
  }
  $("btn-next-warden").textContent = opts.nextLabel || (isFinalChampion ? "TITLE" : "NEXT CHAMPION →");
}

export function renderLoss(state, opts = {}) {
  $("loss-heading").textContent = opts.heading || "THE THRONE STAYS EMPTY";
  $("btn-retry").textContent = opts.retryLabel || "↻ RETRY THE DUEL";
  $("loss-sub").textContent = opts.sub || state.warden.loseLine;
  $("loss-tip").innerHTML = `CHAMPION'S LESSON — counter the triangle: <b class="c-ember">▲ Blade cuts ◆ Ivy</b> · <b class="c-thorn">◆ Ivy chokes ● Veil</b> · <b class="c-tide">● Veil smothers ▲ Blade</b> · <b class="c-star">✦ Crown is wild</b>. Stack CHAIN + RUN + FULL COURT — or pay the 🩸 BLOOD PRICE — to flip a losing turn.`;
  $("loss-stats").innerHTML = [
    [state.turn, "TURNS SURVIVED"],
    [state.stats.lanesWon, "LANES WON"],
    [state.stats.damageDealt, "DAMAGE DEALT"],
    [state.stats.combosHit, "COMBOS HIT"],
  ].map(([n, label]) => `<div class="loss-stat"><span class="stat-num">${n}</span><span class="stat-label">${label}</span></div>`).join("");
}

let toastTimer = null;
export function showToast(text) {
  const toast = $("toast");
  toast.textContent = text;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2100);
}

/** Achievement definitions, derived from saved progress + lifetime stats. */
export function achievementsFor(progress) {
  const st = progress.stats || {};
  return [
    { icon: "🩸", name: "BLOOD PACT", desc: "Pay the Blood Price 10 times", done: (st.bloodPrices || 0) >= 10 },
    { icon: "⚔", name: "CHAMPIONBREAKER", desc: "Beat 6 Champions", done: progress.beaten >= 6 },
    { icon: "👑", name: "COURT MASTER", desc: "Solve all 24 puzzles", done: progress.puzzlesSolved.length >= 24 },
    { icon: "✦", name: "GILDED SMITH", desc: "Fuse 10 Gilded cards", done: (st.fusions || 0) >= 10 },
    { icon: "♟", name: "COUP WALKER", desc: "Clash through 5 Coup turns", done: (st.eclipses || 0) >= 5 },
    { icon: "👑", name: "SURGE SOVEREIGN", desc: "Trigger 10 ROYAL SURGEs", done: (st.surges || 0) >= 10 },
    { icon: "♾", name: "MASTER OF INTRIGUE", desc: "Clear Endless floor 5", done: (st.endlessBest || 0) >= 5 },
    { icon: "♛", name: "HOLLOW SOVEREIGN", desc: "Complete the campaign", done: (st.campaignClears || 0) >= 1 },
  ];
}

/** Collection screen: all 96 cards by suit, 16 relics, stats, achievements. */
export function renderCollection(progress, suitFilter = "all") {
  const st = progress.stats || {};
  $("collection-stats").innerHTML = [
    [st.won || 0, "DUELS WON"], [st.lost || 0, "DUELS LOST"],
    [`${progress.puzzlesSolved.length}/24`, "PUZZLES"],
    [st.fusions || 0, "FUSIONS"], [st.surges || 0, "SURGES"],
    [st.eclipses || 0, "COUPS"], [st.endlessBest || 0, "ENDLESS BEST"],
    [`${progress.relics.length}/16`, "RELICS"],
  ].map(([n, label]) => `<div class="loss-stat"><span class="stat-num">${n}</span><span class="stat-label">${label}</span></div>`).join("");
  $("collection-achievements").innerHTML = achievementsFor(progress).map((a) =>
    `<span class="ach-chip ${a.done ? "done" : ""}" title="${a.desc}">${a.done ? "✓" : "🔒"} ${a.icon} ${a.name}</span>`).join("");
  $("collection-relics").innerHTML = RELICS.map((r) => {
    const owned = progress.relics.includes(r.id);
    return `<span class="relic-chip ${owned ? "owned" : ""}" title="${r.name} — ${r.text}${owned ? "" : " (not yet claimed)"}">${r.icon} ${r.name}</span>`;
  }).join("");
  const grid = $("collection-grid");
  grid.innerHTML = "";
  for (const suit of SUIT_ORDER) {
    if (suitFilter !== "all" && suitFilter !== suit) continue;
    const head = document.createElement("div");
    head.className = "collection-suit-head";
    head.innerHTML = `${suitShapeSvg(suit, SUITS[suit].color)} ${SUITS[suit].name} — ${SUITS[suit].motto} · 24 cards`;
    grid.appendChild(head);
    const row = document.createElement("div");
    row.className = "collection-row";
    CARD_POOL.filter((c) => c.suit === suit).forEach((c) => {
      row.appendChild(cardElement(instantiate(c.id), { compact: true }));
    });
    grid.appendChild(row);
  }
  document.querySelectorAll(".collection-filter").forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.suit === suitFilter));
}
