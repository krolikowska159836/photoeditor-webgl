// ===============================
// FLOATING 3D BUBBLE GALLERY
// ===============================

function getDB() {
  return JSON.parse(localStorage.getItem("APP_DB")) || {
    currentUser: null,
    users: {}
  };
}

document.addEventListener("DOMContentLoaded", () => {

  const field = document.getElementById("bubbleField");
  const modal = document.getElementById("imageModal");
  const modalImg = document.getElementById("modalImage");
  const closeBtn = document.querySelector(".close-modal");

  if (!field) return;

  const db = getDB();
  const user = db.currentUser;

  if (!user || !db.users[user] || !db.users[user].gallery) {
    field.innerHTML = `<div class="no-edits">Brak zapisanych edycji</div>`;
    return;
  }

  const images = db.users[user].gallery.map(item => item.image);

  if (images.length === 0) {
    field.innerHTML = `<div class="no-edits">Brak zapisanych edycji</div>`;
    return;
  }

  // ===== PARAMETRY =====
  const MAX_BUBBLES = 22;

  const MIN_SIZE = 60;
  const MAX_SIZE = 240;

  const MIN_TIME = 20;
  const MAX_TIME = 38;

  function spawnBubble() {

    const bubble = document.createElement("div");
    bubble.className = "bubble-3d";

    // LOSOWO WYBIERAMY OBRAZ
    const randomImage = images[Math.floor(Math.random() * images.length)];

    const img = document.createElement("img");
    img.src = randomImage;

    bubble.appendChild(img);

    // LOSOWA POZYCJA X
    bubble.style.left = Math.random() * 100 + "%";

    // ===== GŁĘBIA =====
    const depth = Math.random();

    const size = MIN_SIZE + depth * (MAX_SIZE - MIN_SIZE);
    bubble.style.width = size + "px";
    bubble.style.height = size + "px";

    const duration = MAX_TIME - depth * (MAX_TIME - MIN_TIME);
    bubble.style.animationDuration = duration + "s";

    bubble.style.opacity = 0.4 + depth * 0.6;

    const drift = (Math.random() - 0.5) * 350;
    bubble.style.setProperty("--drift", drift + "px");

    field.appendChild(bubble);

    if (modal && modalImg) {
  bubble.addEventListener("click", () => {
    modalImg.src = randomImage;
    modal.classList.add("show");
  });
}

    setTimeout(() => bubble.remove(), duration * 1000);
  }

  // STARTOWE ZAPEŁNIENIE
  for (let i = 0; i < MAX_BUBBLES; i++) {
    setTimeout(spawnBubble, i * 180);
  }

  // STAŁE DOŁADOWYWANIE
  setInterval(() => {
    if (document.querySelectorAll(".bubble-3d").length < MAX_BUBBLES) {
      spawnBubble();
    }
  }, 1400);

  // MODAL
  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => modal.classList.remove("show"));

    modal.addEventListener("click", e => {
      if (e.target === modal) modal.classList.remove("show");
    });
  }

});