// card-animations.js — canvas lantern-fire particles, floating damage
// numbers, screen shake and the win flourish. DOM cards stay crisp; the
// canvas only carries sparks and glow.

const canvas = () => document.getElementById("fx-canvas");
let particles = [];
let rafId = null;

function spawn(x, y, count, colors, speed = 3.4, life = 70, size = 4) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const v = (0.3 + Math.random()) * speed;
    particles.push({
      x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 1.4,
      life: life * (0.5 + Math.random() * 0.8), maxLife: life,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: size * (0.5 + Math.random()),
    });
  }
  runLoop();
}

function runLoop() {
  if (rafId) return;
  const tick = () => {
    const c = canvas();
    if (!c) { rafId = null; return; }
    const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.life--;
      g.globalAlpha = Math.max(0, p.life / p.maxLife);
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    rafId = particles.length ? requestAnimationFrame(tick) : null;
    if (!particles.length) g.clearRect(0, 0, c.width, c.height);
  };
  rafId = requestAnimationFrame(tick);
}

/** Centre of an element in stage coordinates (1280×720 design space). */
export function stageCenter(el) {
  const stage = document.getElementById("stage");
  const s = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const scale = 1280 / s.width;
  return { x: (r.left + r.width / 2 - s.left) * scale, y: (r.top + r.height / 2 - s.top) * scale };
}

export function burstAt(el, colors = ["#ffd76a", "#ff9a3d", "#fff3c4"], count = 42) {
  if (!el) return;
  const { x, y } = stageCenter(el);
  spawn(x, y, count, colors);
}

export function suitBurst(el, suit) {
  const palettes = {
    ember: ["#ff7a2f", "#ffc93d", "#ff4d2f"],
    tide: ["#2fb9ff", "#9be7ff", "#1577c4"],
    thorn: ["#58d977", "#b9ffc9", "#2c9e4b"],
    star: ["#c792ff", "#ffe28a", "#8a4fe0"],
  };
  burstAt(el, palettes[suit] || palettes.star, 30);
}

/** Big floating number over an element: damage red, heal green, combo gold. */
export function popNumber(el, text, color = "#ff5a6a") {
  if (!el) return;
  const stage = document.getElementById("stage");
  const { x, y } = stageCenter(el);
  const pop = document.createElement("div");
  pop.className = "damage-pop";
  pop.textContent = text;
  pop.style.left = `${x - 40}px`;
  pop.style.top = `${y - 30}px`;
  pop.style.color = color;
  stage.appendChild(pop);
  setTimeout(() => pop.remove(), 1300);
}

export function shakeStage() {
  const stage = document.getElementById("stage");
  stage.classList.remove("shaking");
  void stage.offsetWidth;
  stage.classList.add("shaking");
  setTimeout(() => stage.classList.remove("shaking"), 500);
}

/** The win flourish: three lantern bursts across the stage + rising embers. */
export function winFlourish() {
  spawn(320, 300, 90, ["#ffd76a", "#ff9a3d", "#fff3c4"], 4.6, 110, 5);
  setTimeout(() => spawn(640, 220, 110, ["#c792ff", "#ffe28a", "#4fd2ff"], 5, 120, 5), 220);
  setTimeout(() => spawn(960, 300, 90, ["#58d977", "#ffd76a", "#ff7a2f"], 4.6, 110, 5), 440);
  for (let i = 0; i < 5; i++) {
    setTimeout(() => spawn(160 + i * 240, 700, 26, ["#ffc93d", "#ff9a3d"], 1.6, 130, 3.4), i * 160);
  }
}

/** Gentle ambient embers drifting up behind the title screen. */
export function titleEmbers() {
  spawn(120 + Math.random() * 1040, 716, 3, ["#ffc93d", "#ff9a3d", "#c792ff"], 0.7, 150, 2.8);
}
