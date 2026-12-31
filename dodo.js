const DORCAS_PHOTOS = [
  { src: "dodo1.jpg", caption: "Souvenir 01 • Ton sourire du 1er janvier" },
  { src: "dodo2.jpg", caption: "Souvenir 02 • La fierté de la famille" },
  { src: "dodo3.jpg", caption: "Souvenir 03 • Toujours élégante" },
{ src: "dodo4.jpg", caption: "Souvenir 04 • Toujours élégante" },
{ src: "dodo5.jpg", caption: "Souvenir 05 • Toujours élégante" },
{ src: "dodo6.jpg", caption: "Souvenir 06 • Toujours élégante" },

];

const celebrateBtn = document.getElementById("celebrateBtn");
const soundBtn = document.getElementById("soundBtn");
const audioBadge = document.getElementById("audioBadge");
const localVideo = document.getElementById("localVideo");
const videoFallback = document.getElementById("videoFallback");

const photoGrid = document.getElementById("photoGrid");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");

function syncSoundUi() {
  const isMuted = localVideo.muted;
  soundBtn.textContent = isMuted ? "Activer le son" : "Son activé (couper)";
  soundBtn.classList.toggle("active-sound", !isMuted);
  audioBadge.textContent = isMuted ? "Auto (muet)" : "Lecture avec son";
}

async function attemptAutoplay() {
  try {
    localVideo.muted = false;
    await localVideo.play();
    syncSoundUi();
  } catch {
    localVideo.muted = true;
    try {
      await localVideo.play();
    } catch {
      // En attente d'interaction utilisateur
    }
    syncSoundUi();
  }
}

soundBtn.addEventListener("click", async () => {
  localVideo.muted = !localVideo.muted;
  try {
    await localVideo.play();
  } catch {
    // Ignoré si le fichier n'est pas encore prêt
  }
  syncSoundUi();
});

document.addEventListener("pointerdown", () => {
  if (localVideo.muted && !localVideo.paused) {
    localVideo.muted = false;
    syncSoundUi();
  }
}, { once: true });

localVideo.addEventListener("error", () => {
  videoFallback.hidden = false;
});

localVideo.addEventListener("loadedmetadata", () => {
  videoFallback.hidden = true;
});

function renderPhotos() {
  if (!photoGrid) return;
  photoGrid.innerHTML = "";

  DORCAS_PHOTOS.forEach((item, i) => {
    const card = document.createElement("article");
    card.className = "photo-card";

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.caption;
    img.loading = "eager";

    const placeholder = document.createElement("div");
    placeholder.className = "photo-placeholder";
    placeholder.innerHTML = `
      <span>PHOTO 0${i + 1}</span>
      <strong>${item.src}</strong>
      <small>Dépose l'image dans ce dossier</small>
    `;

    img.addEventListener("error", () => {
      img.hidden = true;
      placeholder.hidden = false;
    });

    img.addEventListener("load", () => {
      placeholder.hidden = true;
    });

    const caption = document.createElement("div");
    caption.className = "photo-caption";
    caption.textContent = item.caption;

    card.append(img, placeholder, caption);

    card.addEventListener("click", () => {
      if (img.hidden) return;
      lightboxImg.src = item.src;
      lightboxImg.alt = item.caption;
      lightboxCaption.textContent = item.caption;
      lightbox.hidden = false;
    });

    photoGrid.appendChild(card);
  });
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImg.src = "";
}

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
});

// Confettis dorés & rubis
const canvas = document.getElementById("confettiCanvas");
const ctx = canvas.getContext("2d");
let particles = [];
let rafId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const colors = ["#eab95c", "#f6dc9c", "#c9345c", "#fffaf0", "#ff8da8"];

function burstConfetti(total = 140) {
  for (let i = 0; i < total; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: -16 - Math.random() * canvas.height * 0.25,
      w: 5 + Math.random() * 8,
      h: 3 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 4.2,
      vy: 2.2 + Math.random() * 4.6,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
  if (!rafId) drawConfetti();
}

function drawConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.y < canvas.height + 30);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.angle += p.spin;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }

  rafId = particles.length ? requestAnimationFrame(drawConfetti) : null;
}

celebrateBtn.addEventListener("click", () => burstConfetti(160));

function initPage() {
  renderPhotos();
  attemptAutoplay();
  setTimeout(() => burstConfetti(65), 350);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPage);
} else {
  initPage();
}
