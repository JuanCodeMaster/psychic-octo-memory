import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getDatabase, ref, onValue, set, push, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

/* ===== 1) TU CONFIG (de la captura) ===== */
const firebaseConfig = {
  apiKey: "AIzaSyDKKlioH6PNA0ytqZnz60emyP2Z_p2PVXc",
  authDomain: "genero-41446.firebaseapp.com",
  databaseURL: "https://genero-41446-default-rtdb.firebaseio.com",
  projectId: "genero-41446",
  storageBucket: "genero-41446.firebasestorage.app",
  messagingSenderId: "929119772010",
  appId: "1:929119772010:web:01129c0834f8adf2830313"
};

const app = initializeApp(firebaseConfig);
const db  = getDatabase(app);

/* ===== 2) RUTAS EN RTDB =====
   Cambia "friend" por un identificador si lo necesitas. */
const PATH = "friend/status";
const LOGS = "friend/statusLogs";

/* ===== 3) UI ===== */
const body    = document.body;
const label   = document.getElementById("currentLabel");
const moodBtn = document.getElementById("moodButton");
const quick   = document.querySelectorAll(".pill");

const modes  = ["male","female","neutral"];
const labels = { male:"Hombre", female:"Mujer", neutral:"Neutro" };
const themes = { male:"theme-male", female:"theme-female", neutral:"theme-neutral" };

/* Haptic (si está soportado) */
function vibrate(ms=20){ if (window.navigator?.vibrate) navigator.vibrate(ms); }

/* Aplicar modo visual */
function applyMode(mode){
  body.classList.remove(...Object.values(themes));
  body.classList.add(themes[mode] ?? themes.neutral);
  label.textContent = labels[mode] ?? "Neutro";
  moodBtn.setAttribute("data-mode", mode);
}

/* ===== 4) Escucha en tiempo real ===== */
onValue(ref(db, PATH), (snap) => {
  const mode = snap.val()?.mode || "neutral";
  applyMode(mode);
});

/* ===== 5) Guardar estado + log ===== */
async function setMode(mode){
  await set(ref(db, PATH), { mode, at: serverTimestamp() });
  await push(ref(db, LOGS), { mode, at: serverTimestamp() });
}

/* Toggle circular (♂️ → ♀️ → ⚧️) */
moodBtn.addEventListener("click", async () => {
  vibrate(13);
  const current = moodBtn.getAttribute("data-mode") || "neutral";
  const next = modes[(modes.indexOf(current) + 1) % modes.length];
  await setMode(next);
});

/* Accesos rápidos */
quick.forEach(btn => {
  btn.addEventListener("click", async () => {
    vibrate(12);
    const next = btn.getAttribute("data-set");
    await setMode(next);
  });
});
