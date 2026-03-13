// ============================================================
//  game.js  –  Core game engine + multiplayer via BroadcastChannel
// ============================================================

// ---------- State ----------
let state = {
  screen: "lobby",          // lobby | host-wait | join | playing | result
  roomId: null,
  playerName: "",
  isHost: false,
  players: {},              // { peerId: { name, guesses, done } }
  myId: null,
  targetCharacter: null,    // only host knows until game ends
  guesses: [],              // my guesses [ { char, feedback } ]
  gameOver: false,
  winner: null,
  channel: null,            // BroadcastChannel
};

// ---------- BroadcastChannel helpers ----------
// We use BroadcastChannel as a "local" real-time channel.
// For same-origin tabs on the same device this works great.
// For cross-device you'd need a signalling server; see README note.

function openChannel(roomId) {
  if (state.channel) state.channel.close();
  const ch = new BroadcastChannel(`animedle_${roomId}`);
  ch.onmessage = (e) => handleMessage(e.data);
  state.channel = ch;
}

function broadcast(msg) {
  if (state.channel) state.channel.postMessage({ ...msg, from: state.myId });
}

// ---------- Message handler ----------
function handleMessage(msg) {
  if (msg.from === state.myId) return; // ignore own echo

  switch (msg.type) {
    case "PLAYER_JOIN":
      addPlayer(msg.from, msg.name);
      // Host re-broadcasts roster
      if (state.isHost) broadcastRoster();
      renderLobbyPlayers();
      break;

    case "ROSTER":
      // Non-hosts update their player list
      if (!state.isHost) {
        state.players = msg.players;
        renderLobbyPlayers();
      }
      break;

    case "GAME_START":
      // Non-hosts receive encoded target
      state.targetCharacter = ANIME_CHARACTERS.find(c => c.id === msg.characterId);
      startGameScreen();
      break;

    case "GUESS_BROADCAST":
      // Another player made a guess – update their progress bar
      updateOpponentProgress(msg.from, msg.guessCount, msg.done, msg.won);
      if (msg.done) {
        addResultLine(msg.name, msg.won, msg.guessCount);
      }
      break;

    case "GAME_OVER_REVEAL":
      // Host sends full reveal when everyone is done or someone won
      showReveal(msg.character, msg.winnerId, msg.winnerName, msg.winGuessCount);
      break;
  }
}

// ---------- Room / lobby ----------
function generateRoomId() {
  return Math.random().toString(36).substring(2, 7).toUpperCase();
}

function addPlayer(id, name) {
  if (!state.players[id]) {
    state.players[id] = { name, guesses: 0, done: false, won: false };
  }
}

function broadcastRoster() {
  broadcast({ type: "ROSTER", players: state.players });
}

// ---------- Host game start ----------
function hostStartGame() {
  if (Object.keys(state.players).length < 1) {
    showToast("ต้องมีผู้เล่นอย่างน้อย 2 คน (รวมคุณ)!", "warn");
    return;
  }
  // Pick random target
  const char = ANIME_CHARACTERS[Math.floor(Math.random() * ANIME_CHARACTERS.length)];
  state.targetCharacter = char;

  broadcast({ type: "GAME_START", characterId: char.id });
  startGameScreen();
}

// ---------- Guess logic ----------
function makeGuess(charName) {
  if (state.gameOver) return;

  const guessed = ANIME_CHARACTERS.find(
    c => c.name.toLowerCase() === charName.toLowerCase()
  );
  if (!guessed) { showToast("ไม่พบตัวละครนี้!", "warn"); return; }

  const alreadyGuessed = state.guesses.some(g => g.char.id === guessed.id);
  if (alreadyGuessed) { showToast("คุณเดาตัวละครนี้ไปแล้ว!", "warn"); return; }

  const feedback = buildFeedback(guessed, state.targetCharacter);
  state.guesses.push({ char: guessed, feedback });

  const won = guessed.id === state.targetCharacter.id;
  const done = won || state.guesses.length >= MAX_GUESSES;
  state.gameOver = done;

  // Update my own entry
  state.players[state.myId] = {
    name: state.playerName,
    guesses: state.guesses.length,
    done,
    won
  };

  // Tell others
  broadcast({
    type: "GUESS_BROADCAST",
    name: state.playerName,
    guessCount: state.guesses.length,
    done,
    won
  });

  renderGuessGrid();
  updateMyProgress();

  if (done) {
    endMyGame(won);
    // Host checks if everyone is done
    if (state.isHost) checkAllDone();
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
      const diff = parseInt(gVal) - parseInt(tVal);
      fb[col.key] = diff < 0 ? "later" : "earlier";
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
  if (all.length === 0) return;
  const allDone = all.every(p => p.done);
  if (allDone || all.some(p => p.won)) {
    const winner = all.find(p => p.won);
    const winnerId = winner ? Object.keys(state.players).find(k => state.players[k] === winner) : null;
    broadcast({
      type: "GAME_OVER_REVEAL",
      character: state.targetCharacter,
      winnerId,
      winnerName: winner ? winner.name : null,
      winGuessCount: winner ? winner.guesses : null
    });
    showReveal(state.targetCharacter, winnerId, winner?.name, winner?.guesses);
  }
}

// ---------- Render functions ----------
function renderGuessGrid() {
  const grid = document.getElementById("guess-grid");
  if (!grid) return;
  grid.innerHTML = "";

  // Header row
  const header = document.createElement("div");
  header.className = "grid-row header-row";
  header.innerHTML = `<div class="cell name-cell">ตัวละคร</div>` +
    COLUMNS.map(c => `<div class="cell">${c.icon}<br><span>${c.label}</span></div>`).join("");
  grid.appendChild(header);

  // Guess rows
  state.guesses.forEach(({ char, feedback }) => {
    const row = document.createElement("div");
    row.className = "grid-row";

    const nameCell = document.createElement("div");
    nameCell.className = "cell name-cell";
    nameCell.innerHTML = `<img src="${char.img}" onerror="this.src='https://i.imgur.com/mCW1mO4.png'" alt="${char.name}"><span>${char.name}</span>`;
    row.appendChild(nameCell);

    COLUMNS.forEach(col => {
      const cell = document.createElement("div");
      cell.className = `cell result-cell ${feedback[col.key]}`;

      let displayVal = String(char[col.key]);
      if (col.key === "firstAir") {
        if (feedback[col.key] === "later") displayVal += " ▲";
        else if (feedback[col.key] === "earlier") displayVal += " ▼";
      }
      cell.textContent = displayVal;
      row.appendChild(cell);
    });

    grid.appendChild(row);
  });

  // Empty placeholder rows
  const remaining = MAX_GUESSES - state.guesses.length;
  for (let i = 0; i < remaining; i++) {
    const row = document.createElement("div");
    row.className = "grid-row empty-row";
    row.innerHTML = `<div class="cell name-cell">?</div>` +
      COLUMNS.map(() => `<div class="cell">?</div>`).join("");
    grid.appendChild(row);
  }
}

function renderLobbyPlayers() {
  const list = document.getElementById("player-list");
  if (!list) return;
  const all = { [state.myId]: { name: state.playerName }, ...state.players };
  list.innerHTML = Object.entries(all)
    .map(([id, p]) => `
      <div class="player-chip ${id === state.myId ? "me" : ""}">
        <span class="player-dot"></span>
        ${p.name} ${id === state.myId ? "(คุณ)" : ""}
        ${state.isHost && id === state.myId ? "👑" : ""}
      </div>`)
    .join("");
}

function updateOpponentProgress(id, guessCount, done, won) {
  if (!state.players[id]) return;
  state.players[id].guesses = guessCount;
  state.players[id].done = done;
  state.players[id].won = won;
  renderOpponentBars();
}

function updateMyProgress() {
  renderOpponentBars();
}

function renderOpponentBars() {
  const container = document.getElementById("opponent-bars");
  if (!container) return;
  const all = { [state.myId]: { name: state.playerName, ...state.players[state.myId] || { guesses: state.guesses.length, done: state.gameOver } }, ...state.players };
  container.innerHTML = Object.entries(all).map(([id, p]) => {
    const pct = Math.round((p.guesses / MAX_GUESSES) * 100);
    const statusClass = p.won ? "won" : p.done ? "lost" : "playing";
    return `
      <div class="opp-bar">
        <span class="opp-name">${p.name}${id === state.myId ? " (คุณ)" : ""}</span>
        <div class="bar-track">
          <div class="bar-fill ${statusClass}" style="width:${pct}%"></div>
        </div>
        <span class="guess-count">${p.guesses}/${MAX_GUESSES}</span>
        ${p.won ? "🏆" : p.done ? "❌" : "🎮"}
      </div>`;
  }).join("");
}

function addResultLine(name, won, guessCount) {
  const log = document.getElementById("result-log");
  if (!log) return;
  const div = document.createElement("div");
  div.className = `result-line ${won ? "won" : "lost"}`;
  div.textContent = won
    ? `🏆 ${name} เดาถูก! (${guessCount} ครั้ง)`
    : `❌ ${name} หมดสิทธิ์แล้ว`;
  log.appendChild(div);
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
  // populate reveal modal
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

// ---------- Screen transitions ----------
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
  const input = document.getElementById("guess-input");
  const dropdown = document.getElementById("autocomplete-dropdown");
  if (!input || !dropdown) return;

  input.addEventListener("input", () => {
    const val = input.value.trim().toLowerCase();
    dropdown.innerHTML = "";
    if (!val || val.length < 1) { dropdown.classList.remove("open"); return; }

    const matches = ANIME_CHARACTERS.filter(c =>
      c.name.toLowerCase().includes(val) ||
      c.anime.toLowerCase().includes(val)
    ).slice(0, 8);

    if (matches.length === 0) { dropdown.classList.remove("open"); return; }

    matches.forEach(c => {
      const item = document.createElement("div");
      item.className = "ac-item";
      item.innerHTML = `<img src="${c.img}" onerror="this.src='https://i.imgur.com/mCW1mO4.png'"><span class="ac-name">${c.name}</span><span class="ac-anime">${c.anime}</span>`;
      item.addEventListener("click", () => {
        input.value = c.name;
        dropdown.classList.remove("open");
        dropdown.innerHTML = "";
      });
      dropdown.appendChild(item);
    });
    dropdown.classList.add("open");
  });

  document.addEventListener("click", (e) => {
    if (!input.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.remove("open");
    }
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitGuess();
    }
  });
}

function submitGuess() {
  const input = document.getElementById("guess-input");
  const val = input.value.trim();
  if (!val) return;
  makeGuess(val);
  input.value = "";
  document.getElementById("autocomplete-dropdown").classList.remove("open");
}

// ---------- Toast ----------
function showToast(msg, type = "info") {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.className = `toast ${type} show`;
  setTimeout(() => t.classList.remove("show"), 2800);
}

// ---------- Boot ----------
window.addEventListener("DOMContentLoaded", () => {
  state.myId = "p_" + Math.random().toString(36).substring(2, 9);
  showScreen("lobby");

  // Host button
  document.getElementById("btn-host").addEventListener("click", () => {
    const name = document.getElementById("lobby-name").value.trim();
    if (!name) { showToast("กรุณาใส่ชื่อก่อน!", "warn"); return; }
    state.playerName = name;
    state.isHost = true;
    state.roomId = generateRoomId();
    state.players = {};
    openChannel(state.roomId);
    document.getElementById("room-code-display").textContent = state.roomId;
    document.getElementById("room-code-display-join").textContent = "";
    showScreen("host-wait");
    renderLobbyPlayers();
    // Periodically re-broadcast roster so late joiners get it
    setInterval(() => { if (state.isHost && state.screen === "host-wait") broadcastRoster(); }, 3000);
  });

  // Join button (show join form)
  document.getElementById("btn-show-join").addEventListener("click", () => {
    showScreen("join");
  });

  // Confirm join
  document.getElementById("btn-join").addEventListener("click", () => {
    const name = document.getElementById("join-name").value.trim();
    const code = document.getElementById("join-code").value.trim().toUpperCase();
    if (!name || !code) { showToast("กรุณากรอกชื่อและรหัสห้อง!", "warn"); return; }
    state.playerName = name;
    state.isHost = false;
    state.roomId = code;
    state.players = {};
    openChannel(state.roomId);
    // Tell host we joined
    broadcast({ type: "PLAYER_JOIN", name });
    showScreen("host-wait");
    document.getElementById("room-code-display").textContent = "";
    document.getElementById("room-code-display-join").textContent = code;
    document.getElementById("start-game-btn").style.display = "none";
    renderLobbyPlayers();
  });

  // Back to lobby
  document.querySelectorAll(".btn-back").forEach(b => {
    b.addEventListener("click", () => showScreen("lobby"));
  });

  // Start game (host only)
  document.getElementById("start-game-btn").addEventListener("click", hostStartGame);

  // Guess submit
  document.getElementById("btn-guess").addEventListener("click", submitGuess);

  // Reveal modal close / play again
  document.getElementById("btn-close-reveal").addEventListener("click", () => {
    document.getElementById("reveal-modal").classList.remove("active");
  });
  document.getElementById("btn-play-again").addEventListener("click", () => {
    document.getElementById("reveal-modal").classList.remove("active");
    // Reset state keeping room
    state.guesses = [];
    state.gameOver = false;
    state.winner = null;
    state.players = {};
    if (state.isHost) showScreen("host-wait");
    else showScreen("host-wait");
    renderLobbyPlayers();
  });

  // Copy room code
  document.getElementById("btn-copy-code").addEventListener("click", () => {
    navigator.clipboard.writeText(state.roomId || "").then(() => showToast("คัดลอกรหัสห้องแล้ว! 📋"));
  });
});
