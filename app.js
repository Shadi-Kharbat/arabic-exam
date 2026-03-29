const screens = {
  start: document.getElementById("screen-start"),
  room1: document.getElementById("screen-room1"),
  room2: document.getElementById("screen-room2"),
  room3: document.getElementById("screen-room3"),
  cert: document.getElementById("screen-certificate")
};

const state = {
  studentName: "",
  startTime: null,
  attempts: { room1: 0, room2: 0, room3: 0 },
  firebaseReady: false,
  db: null
};

function initFirebase() {
  const cfg = window.APP_CONFIG?.firebase;
  if (!cfg || !cfg.apiKey || cfg.apiKey.startsWith("PUT_YOUR")) return;
  try {
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    state.db = firebase.firestore();
    state.firebaseReady = true;
  } catch (err) {
    console.error("Firebase init error", err);
  }
}

function showScreen(name) {
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[name].classList.add("active");
}

function showError(id, message) {
  const el = document.getElementById(id);
  el.textContent = message;
  el.classList.remove("hidden");
}

function hideError(id) {
  document.getElementById(id).classList.add("hidden");
}

function setStudentPills() {
  ["studentDisplay1", "studentDisplay2", "studentDisplay3"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = state.studentName;
  });
}

function normalizeCode(value) {
  return String(value || "").trim().replace(/\s+/g, "").toUpperCase();
}

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const sec = String(totalSec % 60).padStart(2, "0");
  return `${min}:${sec}`;
}

function computeScore() {
  const penalty = (state.attempts.room1 - 1) * 5 + (state.attempts.room2 - 1) * 5 + (state.attempts.room3 - 1) * 5;
  return Math.max(70, 100 - Math.max(0, penalty));
}

async function saveResult(result) {
  try {
    if (state.firebaseReady && state.db) {
      await state.db.collection("scores").add(result);
    } else {
      const existing = JSON.parse(localStorage.getItem("arabicGrammarScores") || "[]");
      existing.unshift(result);
      localStorage.setItem("arabicGrammarScores", JSON.stringify(existing));
    }
  } catch (err) {
    console.error("Save result failed", err);
  }
}

function buildWhatsAppText(score, duration) {
  return `סיימתי את אתגר אלופי הדקדוק בערבית! ציון: ${score}, זמן: ${duration}, שם: ${state.studentName}`;
}

function bindEvents() {
  document.getElementById("startBtn").addEventListener("click", () => {
    const name = document.getElementById("studentName").value.trim();
    if (name.length < 2) {
      showError("startError", "יש להזין שם מלא כדי להתחיל.");
      return;
    }
    hideError("startError");
    state.studentName = name;
    state.startTime = Date.now();
    setStudentPills();
    showScreen("room1");
  });

  document.getElementById("room1Btn").addEventListener("click", () => {
    state.attempts.room1 += 1;
    const q1 = document.querySelector('input[name="q1"]:checked')?.value;
    const q2 = document.querySelector('input[name="q2"]:checked')?.value;
    const code = normalizeCode(document.getElementById("room1Code").value);
    const expected = "אג";
    if (q1 === "א" && q2 === "ג" && code === expected) {
      hideError("room1Error");
      showScreen("room2");
    } else {
      showError("room1Error", "הקוד שגוי. בחדר זה התשובות הנכונות צריכות לייצר קוד בן 2 אותיות.");
    }
  });

  document.getElementById("room2Btn").addEventListener("click", () => {
    state.attempts.room2 += 1;
    const a = document.getElementById("r2a").value.trim();
    const b = document.getElementById("r2b").value.trim();
    const c = document.getElementById("r2c").value.trim();
    const code = normalizeCode(document.getElementById("room2Code").value);
    const expected = "213";
    if (a === "2" && b === "1" && c === "3" && code === expected) {
      hideError("room2Error");
      showScreen("room3");
    } else {
      showError("room2Error", "הקוד שגוי. בדוק/י: מין, מילת יחס אחת, וגוף רבים.");
    }
  });

  document.getElementById("room3Btn").addEventListener("click", async () => {
    state.attempts.room3 += 1;
    const code = normalizeCode(document.getElementById("room3Code").value);
    const expected = "2210";
    if (code !== expected) {
      showError("room3Error", "הקוד לא נכון. רמז: שני שמות עצם, שניהם ברבים, שם תואר אחד, ואין מילת יחס.");
      return;
    }

    hideError("room3Error");
    const duration = formatDuration(Date.now() - state.startTime);
    const score = computeScore();
    document.getElementById("certStudentName").textContent = state.studentName;
    document.getElementById("certDate").textContent = new Date().toLocaleDateString("he-IL");
    document.getElementById("finalScore").textContent = String(score);
    document.getElementById("finalTime").textContent = duration;

    await saveResult({
      studentName: state.studentName,
      score,
      duration,
      completed: true,
      createdAt: new Date().toISOString(),
      examTitle: "אתגר אלופי הדקדוק בערבית"
    });

    showScreen("cert");
  });

  document.getElementById("downloadBtn").addEventListener("click", () => window.print());
  document.getElementById("shareBtn").addEventListener("click", () => {
    const text = buildWhatsAppText(document.getElementById("finalScore").textContent, document.getElementById("finalTime").textContent);
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  });
  document.getElementById("restartBtn").addEventListener("click", () => window.location.reload());
}

initFirebase();
bindEvents();
