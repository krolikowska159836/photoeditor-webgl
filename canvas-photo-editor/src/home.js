// ======================================
// HOME — Parallax background shapes
// ======================================

const shapes = document.querySelectorAll(".bg-shape");

document.addEventListener("mousemove", (e) => {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;

  shapes.forEach((shape, i) => {
    const speed = 0.03 * (i + 1);
    const x = (e.clientX - cx) * speed;
    const y = (e.clientY - cy) * speed;
    shape.style.transform = `translate(${x}px, ${y}px)`;
  });
});


// ======================================
// USER SYSTEM — CLEAN VERSION
// ======================================

const loginInput = document.getElementById("loginInput");
const passwordInput = document.getElementById("passwordInput");
const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");
// ENTER = LOGIN
if (passwordInput && loginBtn) {
  passwordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") loginBtn.click();
  });
}
function getDB() {
  return JSON.parse(localStorage.getItem("APP_DB")) || {
    currentUser: null,
    users: {}
  };
}

function saveDB(db) {
  localStorage.setItem("APP_DB", JSON.stringify(db));
}

function goToEditor() {
  window.location.href = "editor.html";
}


// =======================
// REGISTER
// =======================

if (registerBtn) {
  registerBtn.addEventListener("click", () => {

    const login = loginInput.value.trim();
    const pass = passwordInput.value.trim();

    if (!login || !pass) {
      alert("Uzupełnij dane");
      return;
    }

    const db = getDB();

    if (db.users[login]) {
      alert("Użytkownik już istnieje");
      return;
    }

    db.users[login] = {
      password: pass,
      presets: [],
      gallery: []
    };

    db.currentUser = login;
    saveDB(db);

    goToEditor();
  });
}


// =======================
// LOGIN
// =======================

if (loginBtn) {
  loginBtn.addEventListener("click", () => {

    const login = loginInput.value.trim();
    const pass = passwordInput.value.trim();

    const db = getDB();

    if (!db.users[login] || db.users[login].password !== pass) {
      alert("Błędne dane");
      return;
    }

    db.currentUser = login;
    saveDB(db);

    goToEditor();
  });
}