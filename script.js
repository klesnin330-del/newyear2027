"use strict";

/* ============================================================
 * Новый 2027 год — интерактив
 * 1) Обратный отсчёт до 1 января следующего года
 * 2) Генерация гирлянды
 * 3) Снег на canvas
 * 4) Конфетти по кнопке
 * ============================================================ */

/* ---------- 1. Обратный отсчёт ---------- */
const newYear = getNewYearTarget();
document.getElementById("year-label").textContent = String(newYear.getFullYear());

const el = {
  days: document.getElementById("cd-days"),
  hours: document.getElementById("cd-hours"),
  minutes: document.getElementById("cd-minutes"),
  seconds: document.getElementById("cd-seconds"),
};

function getNewYearTarget() {
  const now = new Date();
  return new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function tick() {
  let diff = newYear - Date.now();
  if (diff <= 0) {
    // Наступил Новый год!
    el.days.textContent = "00";
    el.hours.textContent = "00";
    el.minutes.textContent = "00";
    el.seconds.textContent = "00";
    document.querySelector(".hero__subtitle").textContent =
      "🎆 С Новым годом! Мечтайте, дарите, празднуйте! 🎆";
    launchConfetti(120);
    return;
  }

  const sec = Math.floor(diff / 1000);
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;

  el.days.textContent = pad(d);
  el.hours.textContent = pad(h);
  el.minutes.textContent = pad(m);
  el.seconds.textContent = pad(s);

  setTimeout(tick, 1000 - (Date.now() % 1000));
}

tick();

/* ---------- 2. Гирлянда ---------- */
(function buildGarland() {
  const colors = ["red", "yellow", "green", "blue", "purple"];
  const container = document.getElementById("garland-lights");
  const count = Math.max(10, Math.min(24, Math.floor(window.innerWidth / 60)));

  for (let i = 0; i < count; i++) {
    const bulb = document.createElement("span");
    bulb.className = `bulb bulb--${colors[i % colors.length]}`;
    bulb.style.animationDelay = `${(i % 5) * 0.25}s`;
    container.appendChild(bulb);
  }
})();

/* ---------- 3. Снег (canvas) ---------- */
(function snowfall() {
  const canvas = document.getElementById("snow");
  const ctx = canvas.getContext("2d");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let flakes = [];
  let W = 0;
  let H = 0;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    const count = Math.floor((W * H) / 12000);
    flakes = Array.from({ length: count }, () => makeFlake(true));
  }

  function makeFlake(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      r: 1 + Math.random() * 3,
      speed: 0.4 + Math.random() * 1.2,
      drift: (Math.random() - 0.5) * 0.6,
      phase: Math.random() * Math.PI * 2,
    };
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,0.85)";

    for (const f of flakes) {
      f.phase += 0.01;
      f.y += f.speed;
      f.x += f.drift + Math.sin(f.phase) * 0.3;

      if (f.y > H + 10) Object.assign(f, makeFlake(false));
      if (f.x > W + 10) f.x = -10;
      if (f.x < -10) f.x = W + 10;

      ctx.globalAlpha = 0.4 + (f.r / 4) * 0.6;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  if (!prefersReduced) draw();
  else {
    // Статичные снежинки без анимации
    for (const f of flakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
})();

/* ---------- 4. Конфетти ---------- */
const CONFETTI_COLORS = ["#ffd166", "#ef476f", "#6ee7a0", "#6ec6ff", "#c792ea", "#ffffff"];

function launchConfetti(n = 80) {
  for (let i = 0; i < n; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    const size = 6 + Math.random() * 8;
    piece.style.width = `${size}px`;
    piece.style.height = `${size * (Math.random() > 0.5 ? 1 : 0.5)}px`;
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    piece.style.animationDuration = `${2 + Math.random() * 2.5}s`;
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.borderRadius = Math.random() > 0.6 ? "50%" : "2px";
    document.body.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove());
  }
}

document.getElementById("confetti-btn").addEventListener("click", () => launchConfetti(100));
