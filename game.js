// ============================================================
//  game.js  –  Core game engine + multiplayer via Firebase RTDB
//  เล่นข้ามเครื่อง / ข้าม internet ได้จริง
// ============================================================

// ======= ตั้งค่า Firebase ของคุณ =======
// 1. ไปที่ https://console.firebase.google.com
// 2. สร้าง Project ใหม่ (ฟรี)
// 3. เปิด Realtime Database → สร้าง Database (เลือก Test mode)
// 4. คัดลอก databaseURL และ apiKey มาวางแทนด้านล่าง
// 5. Database Rules ตั้งเป็น:
//    { "rules": { ".read": true, ".write": true } }
// =========================================
const FIREBASE_CONFIG = {
  apiKey:      "AIzaSyBZe3UUdh8Yf7h0f71wWeAC7H80_ZSLM0w",
  databaseURL: "https://gamme-55fc7-default-rtdb.firebaseio.com",
};
// =========================================

// ---------- State ----------
let state = {
  screen: "lobby",
  roomId: null,
  playerName: "",
  isHost: false,
  players: {},
  myId: null,
  targetCharacter: null,
  guesses: [],
  gameOver: false,
  listeners: [],
};

let db = null;

// ---------- Firebase init ----------
function initFirebase() {
  if (db) return true;
  if (typeof firebase === "undefined") {
    showToast("โหลด Firebase ไม่สำเร็จ – ตรวจสอบ internet!", "error");
    return false;
  }
  if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
  db = firebase.database();
  return true;
}

function roomRef(path) {
  const base = `rooms/${state.roomId}`;
  return db.ref(path ? `${base}/${path}` : base);
}

function onRef(ref, event, cb) {
  ref.on(event, cb);
  state.listeners.push({ ref, event });
}

function removeListeners() {
  state.listeners.forEach(({ ref, event }) => ref.off(event));
  state.listeners = [];
}

// ---------- Helpers ----------
function generateRoomId() {
  return Math.random().toString(36).substring(2, 7).toUpperCase();
}

// ---------- Host: สร้างห้องใหม่ ----------
async function createRoom(name) {
  if (!initFirebase()) return;

  state.playerName = name;
  state.isHost = true;
  state.roomId = generateRoomId();
  state.players = {};
  state.guesses = [];
  state.gameOver = false;

  await roomRef().set({
    status: "waiting",
    hostId: state.myId,
    characterId: null,
    reveal: null,
    players: {
      [state.myId]: { name, isHost: true, guesses: 0, done: false, won: false }
    },
  });

  // ลบห้องอัตโนมัติเมื่อ host ออก
  roomRef().onDisconnect().remove();

  document.getElementById("room-code-display").textContent = state.roomId;
  document.getElementById("room-code-display-join").textContent = "";
  document.getElementById("start-game-btn").style.display = "block";
  showScreen("host-wait");
  listenRoom();
}

// ---------- Join: เข้าร่วมห้อง ----------
async function joinRoom(name, code) {
  if (!initFirebase()) return;

  state.playerName = name;
  state.isHost = false;
  state.roomId = code.toUpperCase();
  state.guesses = [];
  state.gameOver = false;

  const snap = await roomRef().once("value");
  if (!snap.exists()) {
    showToast("ไม่พบห้องรหัสนี้! ตรวจสอบรหัสอีกครั้ง", "error");
    return;
  }
  if (snap.val().status === "playing") {
    showToast("เกมเริ่มไปแล้ว! รอรอบถัดไป", "warn");
    return;
  }

  await roomRef(`players/${state.myId}`).set({
    name, isHost: false, guesses: 0, done: false, won: false
  });
  roomRef(`players/${state.myId}`).onDisconnect().remove();

  document.getElementById("room-code-display").textContent = "";
  document.getElementById("room-code-display-join").textContent = state.roomId;
  document.getElementById("start-game-btn").style.display = "none";
  showScreen("host-wait");
  listenRoom();
}

// ---------- Listen: ฟัง Firebase realtime ----------
function listenRoom() {
  removeListeners();

  // ฟัง players list
  onRef(roomRef("players"), "value", snap => {
    if (!snap.exists()) return;
    state.players = snap.val() || {};
    if (state.screen === "host-wait") renderLobbyPlayers();
    if (state.screen === "playing") renderOpponentBars();
  });

  // ฟัง game status เปลี่ยน → เริ่มเกม
  onRef(roomRef("status"), "value", snap => {
    if (snap.val() === "playing" && state.screen === "host-wait") {
      roomRef("characterId").once("value").then(s => {
        state.targetCharacter = ANIME_CHARACTERS.find(c => c.id === s.val());
        startGameScreen();
      });
    }
  });

  // ฟัง reveal → แสดงผลเมื่อเกมจบ
  onRef(roomRef("reveal"), "value", snap => {
    if (!snap.exists() || !snap.val()) return;
    const rev = snap.val();
    if (!rev.characterId) return;
    const char = ANIME_CHARACTERS.find(c => c.id === rev.characterId);
    showReveal(char, rev.winnerId, rev.winnerName, rev.winGuessCount);
  });
}

// ---------- Host: เริ่มเกม ----------
async function hostStartGame() {
  const count = Object.keys(state.players).length;
  if (count < 2) {
    showToast("ต้องมีผู้เล่นอย่างน้อย 2 คน!", "warn");
    return;
  }

  const char = ANIME_CHARACTERS[Math.floor(Math.random() * ANIME_CHARACTERS.length)];
  state.targetCharacter = char;

  await roomRef().update({
    status: "playing",
    characterId: char.id,
    reveal: null,
  });
  // Host เข้าเกมเองทันที (listener จะ trigger ให้คนอื่น)
  startGameScreen();
}

// ---------- Guess logic ----------
async function makeGuess(charName) {
  if (state.gameOver) return;

  const guessed = ANIME_CHARACTERS.find(
    c => c.name.toLowerCase() === charName.toLowerCase()
  );
  if (!guessed) { showToast("ไม่พบตัวละครนี้!", "warn"); return; }

  if (state.guesses.some(g => g.char.id === guessed.id)) {
    showToast("คุณเดาตัวละครนี้ไปแล้ว!", "warn");
    return;
  }

  const feedback = buildFeedback(guessed, state.targetCharacter);
  state.guesses.push({ char: guessed, feedback });

  const won = guessed.id === state.targetCharacter.id;
  const done = won || state.guesses.length >= MAX_GUESSES;
  state.gameOver = done;

  // อัปเดต Firebase
  await roomRef(`players/${state.myId}`).update({
    guesses: state.guesses.length,
    done,
    won,
  });

  renderGuessGrid();

  if (done) {
    endMyGame(won);
    checkAllDone();
  }
}

function buildFeedback(guessed, target) {
  const fb = {};
  COLUMNS.forEach(col => {
    const gVal = String(guessed[col.key]);
    const tVal = String(target[col.key]);
    if (gVal === tVal) {
      fb[col.key] = "correct";
    } else if (col.key === "firstAir") {
      fb[col.key] = parseInt(gVal) < parseInt(tVal) ? "later" : "earlier";
    } else if (
      gVal.split(/[/,]+/).some(g =>
        tVal.split(/[/,]+/).some(t => t.trim().toLowerCase() === g.trim().toLowerCase())
      )
    ) {
      fb[col.key] = "partial";
    } else {
      fb[col.key] = "wrong";
    }
  });
  return fb;
}

function checkAllDone() {
  const all = Object.values(state.players);
  if (!all.length) return;
  if (!all.every(p => p.done) && !all.some(p => p.won)) return;

  const winner = all.find(p => p.won);
  const winnerId = winner
    ? Object.keys(state.players).find(k => state.players[k] === winner)
    : null;

  roomRef("reveal").set({
    characterId: state.targetCharacter.id,
    winnerId: winnerId || null,
    winnerName: winner ? winner.name : null,
    winGuessCount: winner ? winner.guesses : null,
  });
}

// ---------- Render ----------
function renderGuessGrid() {
  const grid = document.getElementById("guess-grid");
  if (!grid) return;
  grid.innerHTML = "";

  const header = document.createElement("div");
  header.className = "grid-row header-row";
  header.innerHTML = `<div class="cell name-cell">ตัวละคร</div>` +
    COLUMNS.map(c => `<div class="cell">${c.icon}<br><span>${c.label}</span></div>`).join("");
  grid.appendChild(header);

  state.guesses.forEach(({ char, feedback }) => {
    const row = document.createElement("div");
    row.className = "grid-row";
    row.innerHTML = `<div class="cell name-cell"><img src="${char.img}" onerror="this.src='https://i.imgur.com/mCW1mO4.png'" alt="${char.name}"><span>${char.name}</span></div>` +
      COLUMNS.map(col => {
        let v = String(char[col.key]);
        if (col.key === "firstAir") {
          if (feedback[col.key] === "later") v += " ▲";
          else if (feedback[col.key] === "earlier") v += " ▼";
        }
        return `<div class="cell result-cell ${feedback[col.key]}">${v}</div>`;
      }).join("");
    grid.appendChild(row);
  });

  for (let i = 0; i < MAX_GUESSES - state.guesses.length; i++) {
    const row = document.createElement("div");
    row.className = "grid-row empty-row";
    row.innerHTML = `<div class="cell name-cell">?</div>` + COLUMNS.map(() => `<div class="cell">?</div>`).join("");
    grid.appendChild(row);
  }
}

function renderLobbyPlayers() {
  const list = document.getElementById("player-list");
  if (!list) return;
  list.innerHTML = Object.entries(state.players)
    .map(([id, p]) => `
      <div class="player-chip ${id === state.myId ? "me" : ""}">
        <span class="player-dot"></span>
        ${p.name} ${id === state.myId ? "(คุณ)" : ""}${p.isHost ? " 👑" : ""}
      </div>`)
    .join("");
}

function renderOpponentBars() {
  const container = document.getElementById("opponent-bars");
  if (!container) return;

  const lastGuess = state.guesses[state.guesses.length - 1];
  const myWon = state.gameOver && lastGuess && lastGuess.char.id === state.targetCharacter?.id;

  container.innerHTML = Object.entries(state.players).map(([id, p]) => {
    const isMe = id === state.myId;
    const guessCount = isMe ? state.guesses.length : (p.guesses || 0);
    const done = isMe ? state.gameOver : !!p.done;
    const won = isMe ? myWon : !!p.won;
    const pct = Math.round((guessCount / MAX_GUESSES) * 100);
    const cls = won ? "won" : done ? "lost" : "playing";
    return `
      <div class="opp-bar">
        <span class="opp-name">${p.name}${isMe ? " (คุณ)" : ""}${p.isHost ? " 👑" : ""}</span>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
        <span class="guess-count">${guessCount}/${MAX_GUESSES}</span>
        ${won ? "🏆" : done ? "❌" : "🎮"}
      </div>`;
  }).join("");
}

function endMyGame(won) {
  const msg = document.getElementById("game-message");
  if (!msg) return;
  if (won) {
    msg.className = "game-message win";
    msg.textContent = `🎉 ถูกต้อง! คุณเดาถูกใน ${state.guesses.length} ครั้ง!`;
  } else {
    msg.className = "game-message lose";
    msg.textContent = `😢 หมดสิทธิ์แล้ว! รอดูผลจากเพื่อน...`;
  }
}

function showReveal(character, winnerId, winnerName, winGuessCount) {
  if (!character) return;
  document.getElementById("reveal-img").src = character.img;
  document.getElementById("reveal-name").textContent = character.name;
  document.getElementById("reveal-anime").textContent = character.anime;
  document.getElementById("reveal-studio").textContent = character.studio;
  document.getElementById("reveal-year").textContent = character.firstAir;

  const winnerDiv = document.getElementById("reveal-winner");
  if (winnerId && winnerName) {
    winnerDiv.innerHTML = `🏆 <strong>${winnerName}</strong> ชนะ! (${winGuessCount} ครั้ง)`;
    winnerDiv.className = "reveal-winner win";
  } else {
    winnerDiv.textContent = "ไม่มีใครเดาถูก 😢";
    winnerDiv.className = "reveal-winner lose";
  }
  document.getElementById("reveal-modal").classList.add("active");
}

// ---------- Screen ----------
function startGameScreen() {
  showScreen("playing");
  renderGuessGrid();
  renderOpponentBars();
  initAutocomplete();
}

function showScreen(name) {
  state.screen = name;
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  const el = document.getElementById(`screen-${name}`);
  if (el) el.classList.add("active");
}

// ---------- Autocomplete ----------
function initAutocomplete() {
  const old = document.getElementById("guess-input");
  const dropdown = document.getElementById("autocomplete-dropdown");
  if (!old || !dropdown) return;
  const inp = old.cloneNode(true);
  old.parentNode.replaceChild(inp, old);

  inp.addEventListener("input", () => {
    const val = inp.value.trim().toLowerCase();
    dropdown.innerHTML = "";
    if (!val) { dropdown.classList.remove("open"); return; }
    const matches = ANIME_CHARACTERS.filter(c =>
      c.name.toLowerCase().includes(val) || c.anime.toLowerCase().includes(val)
    ).slice(0, 8);
    if (!matches.length) { dropdown.classList.remove("open"); return; }
    matches.forEach(c => {
      const item = document.createElement("div");
      item.className = "ac-item";
      item.innerHTML = `<img src="${c.img}" onerror="this.src='https://i.imgur.com/mCW1mO4.png'"><span class="ac-name">${c.name}</span><span class="ac-anime">${c.anime}</span>`;
      item.addEventListener("click", () => {
        inp.value = c.name;
        dropdown.classList.remove("open");
      });
      dropdown.appendChild(item);
    });
    dropdown.classList.add("open");
  });

  document.addEventListener("click", e => {
    if (!inp.contains(e.target) && !dropdown.contains(e.target))
      dropdown.classList.remove("open");
  });

  inp.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); submitGuess(); }
  });
}

function submitGuess() {
  const inp = document.getElementById("guess-input");
  const val = inp.value.trim();
  if (!val) return;
  makeGuess(val);
  inp.value = "";
  document.getElementById("autocomplete-dropdown").classList.remove("open");
}

// ---------- Toast ----------
function showToast(msg, type = "info") {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.className = `toast ${type} show`;
  setTimeout(() => t.classList.remove("show"), 3000);
}

// ---------- Play again ----------
async function playAgain() {
  document.getElementById("reveal-modal").classList.remove("active");
  removeListeners();
  state.guesses = [];
  state.gameOver = false;

  if (state.isHost) {
    const updates = { status: "waiting", characterId: null, reveal: null };
    Object.keys(state.players).forEach(id => {
      updates[`players/${id}/guesses`] = 0;
      updates[`players/${id}/done`] = false;
      updates[`players/${id}/won`] = false;
    });
    await roomRef().update(updates);
    document.getElementById("start-game-btn").style.display = "block";
  }

  showScreen("host-wait");
  listenRoom();
}

// ---------- Boot ----------
window.addEventListener("DOMContentLoaded", () => {
  state.myId = "p_" + Math.random().toString(36).substring(2, 9);
  showScreen("lobby");

  document.getElementById("btn-host").addEventListener("click", () => {
    const name = document.getElementById("lobby-name").value.trim();
    if (!name) { showToast("กรุณาใส่ชื่อก่อน!", "warn"); return; }
    createRoom(name);
  });

  document.getElementById("btn-show-join").addEventListener("click", () => showScreen("join"));

  document.getElementById("btn-join").addEventListener("click", () => {
    const name = document.getElementById("join-name").value.trim();
    const code = document.getElementById("join-code").value.trim();
    if (!name || !code) { showToast("กรุณากรอกชื่อและรหัสห้อง!", "warn"); return; }
    joinRoom(name, code);
  });

  document.querySelectorAll(".btn-back").forEach(b => {
    b.addEventListener("click", () => { removeListeners(); showScreen("lobby"); });
  });

  document.getElementById("start-game-btn").addEventListener("click", hostStartGame);
  document.getElementById("btn-guess").addEventListener("click", submitGuess);

  document.getElementById("btn-close-reveal").addEventListener("click", () => {
    document.getElementById("reveal-modal").classList.remove("active");
  });
  document.getElementById("btn-play-again").addEventListener("click", playAgain);

  document.getElementById("btn-copy-code").addEventListener("click", () => {
    navigator.clipboard.writeText(state.roomId || "")
      .then(() => showToast("คัดลอกรหัสห้องแล้ว! 📋"));
  });
});