import { PhotoEngine } from "./engine.js";


const originalCanvas = document.getElementById("originalCanvas");
const editedCanvas = document.getElementById("editedCanvas");
const fileInput = document.getElementById("fileInput");
const bwBtn = document.getElementById("bwPresetBtn"); // może zostać jeśli kiedyś wróci
const resetBtn = document.getElementById("resetBtn");
const downloadBtn = document.getElementById("downloadBtn");

const saveUserPresetBtn = document.getElementById("saveUserPresetBtn");
const presetNameInput = document.getElementById("presetNameInput");
const userPresetList = document.getElementById("userPresetList");

const engine = new PhotoEngine(editedCanvas);

let currentSettings = {};
let uploadedImage = null;

/* ================= IMAGE UPLOAD ================= */

if (fileInput) {
  fileInput.addEventListener("change", (e) => {

    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (event) {

      const img = new Image();

      img.onload = function () {

        uploadedImage = img;

        const ctx = originalCanvas.getContext("2d");
        originalCanvas.width = img.width;
        originalCanvas.height = img.height;
        ctx.drawImage(img, 0, 0);

     engine.loadImage(img);
currentSettings = {};

// 🔥 render w następnym ticku
requestAnimationFrame(() => {
  engine.render(currentSettings);
});
      };

      img.src = event.target.result;
    };

    reader.readAsDataURL(file);
  });
}

/* ================= SLIDERS ================= */

function bindSlider(id, settingName) {
  const slider = document.getElementById(id);
  if (!slider) return;

  slider.addEventListener("input", () => {
    currentSettings[settingName] = parseFloat(slider.value);
    if (uploadedImage) engine.render(currentSettings);
  });
}

[
  "exposure","contrast","highlights","shadows",
  "whites","blacks","temperature","tint",
  "vibrance","saturation","curveStrength",
  "vignetteAmount","vignetteFeather",
  "grainAmount","grainSize"
].forEach(id => bindSlider(id, id));

/* ================= HSL HANDLING ================= */

const hslColors = [
  "Red","Orange","Yellow","Green",
  "Aqua","Blue","Purple","Magenta"
];

hslColors.forEach(color => {

  const hue = document.getElementById("hsl" + color + "Hue");
  const sat = document.getElementById("hsl" + color + "Sat");
  const lum = document.getElementById("hsl" + color + "Lum");

  function updateHSL() {

    const h = hue ? parseFloat(hue.value) : 0;
    const s = sat ? parseFloat(sat.value) : 0;
    const l = lum ? parseFloat(lum.value) : 0;

    currentSettings["hsl" + color] = [h, s, l];

    if (uploadedImage) {
      engine.render(currentSettings);
    }
  }

  if (hue) hue.addEventListener("input", updateHSL);
  if (sat) sat.addEventListener("input", updateHSL);
  if (lum) lum.addEventListener("input", updateHSL);
});

/* ================= RESET ================= */

if (resetBtn) {
  resetBtn.addEventListener("click", () => {

    currentSettings = {};
    document.querySelectorAll("input[type=range]").forEach(slider => {
      slider.value = slider.defaultValue;
    });

    if (uploadedImage) engine.render(currentSettings);
  });
}

/* ================= DOWNLOAD ================= */

if (downloadBtn) {
  downloadBtn.addEventListener("click", () => {

    if (!uploadedImage) return;

    engine.render(currentSettings);

    // 🔹 tworzymy mniejszą wersję do galerii
    const previewCanvas = document.createElement("canvas");
    const ctx = previewCanvas.getContext("2d");

    const MAX_WIDTH = 600; // jeszcze mniejsze
    const scale = Math.min(1, MAX_WIDTH / editedCanvas.width);

    previewCanvas.width = editedCanvas.width * scale;
    previewCanvas.height = editedCanvas.height * scale;

    ctx.drawImage(
      editedCanvas,
      0,
      0,
      previewCanvas.width,
      previewCanvas.height
    );

    // 🔹 mocna kompresja JPEG
    const compressed = previewCanvas.toDataURL("image/jpeg", 0.6);

    const db = getDB();

    if (!db.currentUser) {
      alert("Musisz być zalogowana");
      return;
    }

    const user = db.currentUser;

    if (!db.users[user]) db.users[user] = {};
    if (!db.users[user].gallery) db.users[user].gallery = [];

    try {
      db.users[user].gallery.push({
        id: Date.now(),
        image: compressed
      });

      saveDB(db);
    } catch (e) {
      alert("Pamięć przeglądarki pełna. Usuń część zapisanych zdjęć.");
      return;
    }

    // 🔹 pobranie pełnej jakości osobno
    const link = document.createElement("a");
    link.download = "photoeditor-pro.png";
    link.href = editedCanvas.toDataURL("image/png");
    link.click();
  });
}
/* ================= USER DATABASE ================= */

function getDB() {
  return JSON.parse(localStorage.getItem("APP_DB")) || {
    currentUser: null,
    users: {}
  };
}

function saveDB(db) {
  localStorage.setItem("APP_DB", JSON.stringify(db));
}

/* ================= SAVE USER PRESET ================= */

if (saveUserPresetBtn) {
  saveUserPresetBtn.addEventListener("click", () => {

    const name = presetNameInput.value.trim();
    if (!name) return alert("Podaj nazwę presetu");

    const db = getDB();
    const user = db.currentUser;

    if (!user) return alert("Nie jesteś zalogowana");

    if (!db.users[user].presets) {
      db.users[user].presets = [];
    }

    db.users[user].presets.push({
      name,
      settings: { ...currentSettings }
    });

    saveDB(db);
    renderUserPresets();
    presetNameInput.value = "";
  });
}

/* ================= RENDER USER PRESETS ================= */

function renderUserPresets() {

  const db = getDB();
  const user = db.currentUser;

  if (!user || !userPresetList) return;

  userPresetList.innerHTML = "";
  userPresetList.className = "user-preset-grid";

  const presets = db.users[user].presets || [];

  presets.forEach((preset, index) => {

    const card = document.createElement("div");
    card.className = "user-preset-card";
    card.textContent = preset.name;

    // klik = zastosuj preset
    card.addEventListener("click", (e) => {
      if (e.target.classList.contains("user-preset-delete")) return;
      currentSettings = { ...preset.settings };
      if (uploadedImage) engine.render(currentSettings);
    });

    // ikona usuwania
    const deleteIcon = document.createElement("span");
    deleteIcon.className = "user-preset-delete";
    deleteIcon.textContent = "🗑";

    deleteIcon.addEventListener("click", (e) => {
      e.stopPropagation();
      db.users[user].presets.splice(index, 1);
      saveDB(db);
      renderUserPresets();
    });

    card.appendChild(deleteIcon);
    userPresetList.appendChild(card);
  });
}
document.addEventListener("DOMContentLoaded", () => {
  renderUserPresets();
});