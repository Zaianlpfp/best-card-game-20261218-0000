// render-table.js — draws everything the player sees: cards with big readable
// cost/power/suit shapes, the three lanes with live power totals, HP and
// energy bars, the combo preview banner, title fan and campaign map.

import { SUITS, cardArtSvg, suitShapeSvg, suitCounters } from "./cards-and-suits.js";
import { WARDENS, wardenPortraitSvg } from "./campaign-wardens.js";
import { LANE_KEYS, allPlayedCards, laneTotals } from "./duel-state.js";
import { evaluateCombos } from "./combo-rules.js";

const $ = (id) => document.getElementById(id);
export const els = {
  screens: { title: $("screen-title"), how: $("screen-how"), duel: $("screen-duel"), win: $("screen-win"), loss: $("screen-loss") },
};

export function showScreen(name) {
  for (const [key, el] of Object.entries(els.screens)) el.classList.toggle("hidden", key !== name);
}

/** One card face: cost orb, name, suit-shaped creature art, effect, power. */
export function cardElement(card, { keyTag = null, classes = "" } = {}) {
  const el = document.createElement("div");
  el.className = `card suit-${card.suit} ${classes}`;
  el.dataset.uid = card.uid;
  el.innerHTML = `
    ${keyTag ? `<span class="key-tag">${keyTag}</span>` : ""}
    <div class="card-top"><span class="cost-orb">${card.cost}</span><span class="card-name">${card.name}</span></div>
    <div class="card-art">${cardArtSvg(card)}
      <span class="suit-tag">${suitShapeSvg(card.suit)}${SUITS[card.suit].name}</span>
    </div>
    <div class="card-effect">${card.effectText}</div>
    <div class="power-badge"><small>PWR</small>${card.power}</div>`;
  return el;
}

export function cardBackElement() {
  const el = document.createElement("div");
  el.className = "card-back";
  el.textContent = "🏮";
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
  WARDENS.forEach((w, i) => {
    const node = document.createElement("div");
    const state = i < progress.beaten ? "beaten" : i === progress.beaten ? "current" : "locked";
    node.className = `map-node ${state}`;
    node.innerHTML = `<span class="map-face">${i < progress.beaten ? "✓" : w.face}</span>${w.name.split(",")[0]}<br>${w.hp} HP`;
    map.appendChild(node);
  });
}

function hpBar(fillEl, textEl, hp, maxHp) {
  fillEl.style.width = `${Math.max(0, (hp / maxHp) * 100)}%`;
  textEl.textContent = `♥ ${hp} / ${maxHp}`;
}

function statusText(side, isPlayer) {
  const bits = [];
  if (side.burn > 0) bits.push(`🔥 burn ${side.burn}`);
  if (!isPlayer && side.frozen > 0) bits.push(`❄ frozen −${side.frozen} energy`);
  return bits.join(" · ");
}

/** Full duel re-render from state. Handlers are wired by main.js via callbacks. */
export function renderDuel(state, ui, handlers) {
  const p = state.player, e = state.enemy;
  $("warden-portrait").innerHTML = wardenPortraitSvg(state.warden);
  $("warden-name").textContent = state.warden.name;
  hpBar($("warden-hp-fill"), $("warden-hp-text"), e.hp, e.maxHp);
  $("warden-status").textContent = statusText(e, false) || state.warden.title;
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
    laneEl.className = "lane" + (ui.selectedUid || ui.highlightLanes ? " targetable" : "");
    laneEl.dataset.lane = i;
    const verdict = ui.verdicts && ui.verdicts[i];
    if (verdict) laneEl.classList.add(verdict.result === "won" ? "won" : verdict.result === "lost" ? "lost" : "");
    laneEl.innerHTML = `
      <div class="lane-head"><span class="lane-name">${lane.name}</span><span class="lane-key">${LANE_KEYS[i]}</span></div>
      <div class="lane-side enemy-side">
        <div class="lane-power ${totals[i].enemy > totals[i].player ? "leading" : totals[i].enemy < totals[i].player ? "trailing" : ""}">
          <div class="pow-num">${totals[i].enemy}</div><div class="pow-label">WARDEN</div></div>
        <div class="lane-cards enemy-cards"></div>
      </div>
      <div class="lane-side player-side">
        <div class="lane-cards player-cards"></div>
        <div class="lane-power ${totals[i].player > totals[i].enemy ? "leading" : totals[i].player < totals[i].enemy ? "trailing" : ""}">
          <div class="pow-num">${totals[i].player}</div><div class="pow-label">YOURS</div></div>
      </div>
      ${verdict ? `<div class="lane-verdict">${verdict.result === "won" ? `WIN −${verdict.damage}♥` : verdict.result === "lost" ? `LOSE −${verdict.damage}♥` : "TIE"}</div>` : ""}`;
    const enemyCardsEl = laneEl.querySelector(".enemy-cards");
    if (!lane.enemyCards.length) enemyCardsEl.innerHTML = `<div class="lane-empty">— no intent —</div>`;
    lane.enemyCards.forEach((c) => enemyCardsEl.appendChild(cardElement(c)));
    const playerCardsEl = laneEl.querySelector(".player-cards");
    if (!lane.playerCards.length) playerCardsEl.innerHTML = `<div class="lane-empty">play a card here</div>`;
    lane.playerCards.forEach((c) => {
      const counters = lane.enemyCards.some((o) => suitCounters(c.suit, o.suit));
      const el = cardElement(c, { classes: counters ? "counter-glow" : "" });
      el.title = "Click to take back";
      el.addEventListener("click", (ev) => { ev.stopPropagation(); handlers.onReturnCard(c.uid); });
      playerCardsEl.appendChild(el);
    });
    laneEl.addEventListener("click", () => handlers.onLaneClick(i));
    lanesEl.appendChild(laneEl);
  });

  renderComboBanner(state);
  hpBar($("player-hp-fill"), $("player-hp-text"), p.hp, p.maxHp);
  $("player-status").textContent = statusText(p, true)
    || (state.relics.length ? `Relics: ${state.relics.length} ✦` : "Counter the intent, then CLASH!");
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
  p.hand.forEach((card, i) => {
    const classes = [
      card.cost > p.energy ? "unaffordable" : "",
      ui.selectedUid === card.uid ? "selected" : "",
      ui.justDealt ? "dealt" : "",
    ].join(" ");
    const el = cardElement(card, { keyTag: i + 1, classes });
    if (ui.justDealt) el.style.animationDelay = `${i * 0.09}s`;
    el.addEventListener("click", () => handlers.onHandCard(card.uid));
    handEl.appendChild(el);
  });
  $("pile-counts").innerHTML = `🂠 DECK ${p.deck.length}<br>♻ DISCARD ${p.discard.length}`;
  $("btn-clash").disabled = state.phase !== "planning";
}

function renderComboBanner(state) {
  const banner = $("combo-banner");
  const played = allPlayedCards(state);
  const { combos, bonusPower } = evaluateCombos(played, state.relics);
  if (combos.length) {
    banner.innerHTML = combos.map((c) =>
      `<span class="combo-chip ${c.lantern ? "lantern" : ""}">✦ ${c.label} +${c.bonus}</span>`).join("")
      + `<span class="combo-hint">combo power +${bonusPower} spread over your lanes</span>`;
  } else if (played.length) {
    const suits = [...new Set(played.map((c) => SUITS[c.suit].name))].join(" + ");
    banner.innerHTML = `<span class="combo-hint">Played: ${suits} — add suits for CHAIN · RUN · TRIANGLE · FULL LANTERN combos</span>`;
  } else {
    banner.innerHTML = `<span class="combo-hint">COMBOS: CHAIN 3×suit +5 · RUN 1-2-3 +5 · TRIANGLE ▲●◆ +6 · FULL LANTERN all suits +9 ♥+3</span>`;
  }
}

export function renderWin(state, draftCards, relic, isFinalWarden, handlers) {
  $("win-sub").textContent = `${state.warden.winLine} (Turn ${state.turn} · ${state.stats.lanesWon} lanes won · biggest hit ${state.stats.biggestHit})`;
  $("relic-banner").textContent = relic ? `${relic.icon} RELIC CLAIMED: ${relic.name} — ${relic.text}` : "🏮 THE LAST LANTERN IS LIT — CAMPAIGN COMPLETE!";
  $("draft-heading").style.display = isFinalWarden ? "none" : "";
  const row = $("draft-row");
  row.innerHTML = "";
  if (!isFinalWarden) {
    draftCards.forEach((card) => {
      const el = cardElement(card);
      el.addEventListener("click", () => handlers.onDraftPick(card, el));
      row.appendChild(el);
    });
  }
  $("btn-next-warden").textContent = isFinalWarden ? "PLAY AGAIN ↻" : "NEXT WARDEN →";
}

export function renderLoss(state) {
  $("loss-sub").textContent = state.warden.loseLine;
  $("loss-tip").innerHTML = `WARDEN'S LESSON — counter the triangle: <b class="c-ember">▲ Ember burns ◆ Thorn</b> · <b class="c-thorn">◆ Thorn drinks ● Tide</b> · <b class="c-tide">● Tide drowns ▲ Ember</b> · <b class="c-star">✦ Star is wild</b>. Stack CHAIN + RUN + FULL LANTERN to flip a losing turn.`;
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
