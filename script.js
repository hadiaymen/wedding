const data = window.INVITATION;

document.documentElement.style.setProperty("--invite-bg", `url("${data.backgroundImage}")`);

document.querySelectorAll("[data-field]").forEach((node) => {
  const key = node.dataset.field;
  node.textContent = data[key] || "";
});

const mapButton = document.getElementById("mapButton");
mapButton.href = data.mapLink;

const photoFrame = document.getElementById("couplePhotoFrame");
const couplePhoto = document.getElementById("couplePhoto");
if (data.couplePhoto) {
  couplePhoto.src = data.couplePhoto;
  photoFrame.hidden = false;
}

const audio = document.getElementById("bgMusic");
audio.src = data.musicFile;

const cover = document.querySelector(".cover");
const openButton = document.getElementById("openInvite");
const musicButton = document.getElementById("musicToggle");

async function playMusic() {
  try {
    await audio.play();
    musicButton.classList.add("is-playing");
    musicButton.textContent = "Music on";
  } catch {
    musicButton.textContent = "Tap music";
  }
}

openButton.addEventListener("click", () => {
  document.body.classList.add("invitation-open");
  cover.classList.add("is-open");
  playMusic();
  setTimeout(() => {
    cover.hidden = true;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, 1200);
});

musicButton.addEventListener("click", () => {
  if (audio.paused) {
    playMusic();
  } else {
    audio.pause();
    musicButton.classList.remove("is-playing");
    musicButton.textContent = "Music";
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  },
  { threshold: 0.22 }
);

document.querySelectorAll(".reveal").forEach((section) => observer.observe(section));

const target = new Date(data.countdownDate).getTime();
const units = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds")
};

function pad(value) {
  return String(value).padStart(2, "0");
}

function tickCountdown() {
  const distance = Math.max(0, target - Date.now());
  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance % 86400000) / 3600000);
  const minutes = Math.floor((distance % 3600000) / 60000);
  const seconds = Math.floor((distance % 60000) / 1000);

  units.days.textContent = pad(days);
  units.hours.textContent = pad(hours);
  units.minutes.textContent = pad(minutes);
  units.seconds.textContent = pad(seconds);
}

tickCountdown();
setInterval(tickCountdown, 1000);

const scratchCard = document.getElementById("scratchCard");
const canvas = document.getElementById("scratchCanvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
const petalStage = document.getElementById("petalStage");
let scratching = false;
let revealed = false;
const scratchedCells = new Set();

function setupScratch() {
  const ratio = window.devicePixelRatio || 1;
  const rect = scratchCard.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * ratio);
  canvas.height = Math.floor(rect.height * ratio);
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalCompositeOperation = "source-over";

  const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
  gradient.addColorStop(0, "#f7e7c6");
  gradient.addColorStop(0.5, "#c79b3f");
  gradient.addColorStop(1, "#f4d990");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, rect.width, rect.height);

  ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
  for (let i = 0; i < 18; i += 1) {
    ctx.beginPath();
    ctx.arc(Math.random() * rect.width, Math.random() * rect.height, 2 + Math.random() * 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function getPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const point = event.touches ? event.touches[0] : event;
  return {
    x: point.clientX - rect.left,
    y: point.clientY - rect.top
  };
}

function scratch(event) {
  if (!scratching || revealed) return;
  event.preventDefault();
  const point = getPoint(event);
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(point.x, point.y, 30, 0, Math.PI * 2);
  ctx.fill();
  markScratch(point);
  checkReveal();
}

function markScratch(point) {
  const rect = canvas.getBoundingClientRect();
  const cols = 8;
  const rows = 5;
  const col = Math.max(0, Math.min(cols - 1, Math.floor((point.x / rect.width) * cols)));
  const row = Math.max(0, Math.min(rows - 1, Math.floor((point.y / rect.height) * rows)));
  scratchedCells.add(`${col}:${row}`);
}

function checkReveal() {
  if (scratchedCells.size >= 12) {
    revealDate();
    return;
  }
  const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let clear = 0;
  for (let i = 3; i < sample.length; i += 40) {
    if (sample[i] < 80) clear += 1;
  }
  if (clear / (sample.length / 40) > 0.18) revealDate();
}

function revealDate() {
  if (revealed) return;
  revealed = true;
  scratchCard.classList.add("is-revealed");
  popPetals();
}

function popPetals() {
  const rect = scratchCard.getBoundingClientRect();
  const stageRect = petalStage.getBoundingClientRect();
  for (let i = 0; i < 34; i += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${rect.left - stageRect.left + rect.width / 2 - 6}px`;
    petal.style.top = `${rect.top - stageRect.top + rect.height / 2 - 9}px`;
    petal.style.setProperty("--x", `${(Math.random() - 0.5) * 310}px`);
    petal.style.setProperty("--y", `${-60 - Math.random() * 260}px`);
    petal.style.setProperty("--r", `${Math.random() * 420 - 210}deg`);
    petal.style.animationDelay = `${Math.random() * 0.22}s`;
    petalStage.appendChild(petal);
    setTimeout(() => petal.remove(), 1800);
  }
}

canvas.addEventListener("pointerdown", (event) => {
  scratching = true;
  scratch(event);
});
canvas.addEventListener("pointermove", scratch);
window.addEventListener("pointerup", () => {
  scratching = false;
});
canvas.addEventListener("mousedown", (event) => {
  scratching = true;
  scratch(event);
});
canvas.addEventListener("mousemove", scratch);
window.addEventListener("mouseup", () => {
  scratching = false;
});
canvas.addEventListener("touchstart", (event) => {
  scratching = true;
  scratch(event);
});
canvas.addEventListener("touchmove", scratch, { passive: false });
window.addEventListener("touchend", () => {
  scratching = false;
});

window.addEventListener("resize", () => {
  if (!revealed) setupScratch();
});

scratchCard.addEventListener("click", () => {
  if (!revealed) revealDate();
});

setupScratch();
