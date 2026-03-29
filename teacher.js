const state = {
  unlocked: false,
  firebaseReady: false,
  db: null,
  scores: []
};

function initFirebase() {
  const cfg = window.APP_CONFIG?.firebase;
  if (!cfg || !cfg.apiKey || cfg.apiKey.startsWith("PUT_YOUR")) return;
  try {
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    state.db = firebase.firestore();
    state.firebaseReady = true;
  } catch (err) {
    console.error(err);
  }
}

function setStatus(message, isError = true) {
  const el = document.getElementById("teacherStatus");
  el.textContent = message;
  el.classList.remove("hidden");
  el.style.color = isError ? "var(--danger)" : "var(--success)";
}

function hideStatus() {
  document.getElementById("teacherStatus").classList.add("hidden");
}

function renderTable(scores) {
  const body = document.getElementById("scoresBody");
  body.innerHTML = "";
  if (!scores.length) {
    body.innerHTML = `<tr><td colspan="5">אין עדיין תוצאות להצגה.</td></tr>`;
    document.getElementById("attemptCount").textContent = "0";
    document.getElementById("avgScore").textContent = "0";
    document.getElementById("maxScore").textContent = "0";
    return;
  }

  let total = 0;
  let max = 0;
  scores.forEach((item) => {
    total += Number(item.score || 0);
    max = Math.max(max, Number(item.score || 0));
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.studentName || "-"}</td>
      <td>${item.score || 0}</td>
      <td>${item.duration || "-"}</td>
      <td>${item.completed ? "הושלם" : "לא הושלם"}</td>
      <td>${item.createdAt ? new Date(item.createdAt).toLocaleString("he-IL") : "-"}</td>
    `;
    body.appendChild(tr);
  });

  document.getElementById("attemptCount").textContent = String(scores.length);
  document.getElementById("avgScore").textContent = String(Math.round(total / scores.length));
  document.getElementById("maxScore").textContent = String(max);
}

async function loadScores() {
  hideStatus();
  try {
    if (state.firebaseReady && state.db) {
      const snapshot = await state.db.collection("scores").orderBy("createdAt", "desc").get();
      state.scores = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } else {
      state.scores = JSON.parse(localStorage.getItem("arabicGrammarScores") || "[]");
      setStatus("Firebase עדיין לא הוגדר, מוצגות תוצאות מקומיות בלבד מדפדפן זה.", false);
    }
    renderTable(state.scores);
  } catch (err) {
    console.error(err);
    setStatus("לא הצלחתי לטעון ציונים. בדוק/י את הגדרות Firebase.");
  }
}

function exportCsv() {
  if (!state.scores.length) return;
  const rows = [
    ["studentName", "score", "duration", "completed", "createdAt"],
    ...state.scores.map((s) => [s.studentName, s.score, s.duration, s.completed, s.createdAt])
  ];
  const csv = rows.map((row) => row.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "scores.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function bindEvents() {
  document.getElementById("unlockBtn").addEventListener("click", async () => {
    const pwd = document.getElementById("teacherPassword").value;
    if (pwd !== window.APP_CONFIG?.teacherPassword) {
      setStatus("סיסמת המורה שגויה.");
      return;
    }
    document.getElementById("scoresSection").classList.remove("hidden");
    hideStatus();
    await loadScores();
  });

  document.getElementById("refreshBtn").addEventListener("click", async () => {
    if (!document.getElementById("scoresSection").classList.contains("hidden")) {
      await loadScores();
    }
  });

  document.getElementById("exportBtn").addEventListener("click", exportCsv);
}

initFirebase();
bindEvents();
