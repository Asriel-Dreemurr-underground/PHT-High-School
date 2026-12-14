// Trò chơi Lật thẻ Tinh hà — module độc lập cho game.html
// Dùng chung i18n engine, theme tokens và starfield của Cổng Vũ trụ PHT.
(function () {
  "use strict";

  const THEME_KEY = "pht_theme";
  const LEVEL_KEY = "pht_game_level";
  const BEST_KEY = "pht_game_best_v1";
  const THEMES = ["deep-space", "aurora", "solar-gold", "daylight-nebula"];
  const LEVELS = { easy: 4, medium: 6, hard: 8 };
  const PAIRS = [
    { id: "planet", glyph: "🪐" },
    { id: "moon", glyph: "🌙" },
    { id: "comet", glyph: "☄️" },
    { id: "rocket", glyph: "🚀" },
    { id: "telescope", glyph: "🔭" },
    { id: "galaxy", glyph: "🌌" },
    { id: "satellite", glyph: "🛰️" },
    { id: "meteor", glyph: "🌠" }
  ];

  const board = document.getElementById("game-board");
  if (!board) return;

  const movesEl = document.getElementById("game-moves");
  const timeEl = document.getElementById("game-time");
  const bestEl = document.getElementById("game-best");
  const statusEl = document.getElementById("game-status");
  const restartBtn = document.getElementById("game-restart");
  const levelButtons = Array.from(document.querySelectorAll("[data-level]"));
  const winEl = document.getElementById("game-win");
  const winDescEl = document.getElementById("game-win-desc");
  const winMovesEl = document.getElementById("game-win-moves");
  const winTimeEl = document.getElementById("game-win-time");
  const winRecordEl = document.getElementById("game-win-record");
  const playAgainBtn = document.getElementById("game-play-again");
  const closeWinBtn = document.getElementById("game-close-win");
  const confettiEl = document.getElementById("game-confetti");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let level = "easy";
  let deck = [];
  let flipped = [];
  let lock = false;
  let matchedPairs = 0;
  let moves = 0;
  let elapsedMs = 0;
  let timerId = null;
  let startedAt = 0;
  let finished = false;
  let status = { type: "start" };
  let lastResult = null;
  let pending = [];

  function t(key, vars) {
    return window.PHT_I18N_API ? window.PHT_I18N_API.t(key, vars) : key;
  }

  function pairName(id) {
    return t("game.pair." + id);
  }

  function formatTime(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  // -------------------- Best records --------------------
  function readBest() {
    try {
      const parsed = JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function bestFor(id) {
    const record = readBest()[id];
    if (!record || typeof record.moves !== "number" || typeof record.time !== "number") {
      return null;
    }
    return record;
  }

  function storeBest(id, record) {
    const all = readBest();
    all[id] = record;
    try {
      localStorage.setItem(BEST_KEY, JSON.stringify(all));
    } catch (err) {
      /* private mode — records just won't persist */
    }
  }

  // -------------------- Theme & shell --------------------
  function applyTheme(themeId) {
    const next = THEMES.includes(themeId) ? themeId : "deep-space";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (err) {
      /* ignore storage failures */
    }
    const selector = document.getElementById("theme-select");
    if (selector) selector.value = next;
    window.dispatchEvent(new CustomEvent("pht:themechange", { detail: { theme: next } }));
  }

  function bindShell() {
    const selector = document.getElementById("theme-select");
    selector?.addEventListener("change", (event) => applyTheme(event.target.value));

    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-lang-btn");
        if (window.PHT_I18N_API) window.PHT_I18N_API.setLanguage(next);
      });
    });

    const navBtn = document.getElementById("mobile-menu-btn");
    const mainNav = document.getElementById("main-nav");
    navBtn?.addEventListener("click", () => mainNav?.classList.toggle("open"));
    mainNav?.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => mainNav.classList.remove("open"));
    });
  }

  // -------------------- Render helpers --------------------
  function updateCardState(index) {
    const card = deck[index];
    if (!card || !card.el) return;
    card.el.classList.toggle("flipped", card.revealed && !card.matched);
    card.el.classList.toggle("matched", card.matched);
    card.el.setAttribute("aria-disabled", card.matched ? "true" : "false");

    let key = "game.cardBackAria";
    if (card.matched) key = "game.cardMatchedAria";
    else if (card.revealed) key = "game.cardFrontAria";
    card.el.setAttribute("aria-label", t(key, { index: index + 1, name: pairName(card.pairId) }));
  }

  function renderBoard() {
    board.innerHTML = "";
    deck.forEach((card, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "game-card";
      btn.dataset.index = String(index);

      const inner = document.createElement("span");
      inner.className = "game-card-inner";

      const back = document.createElement("span");
      back.className = "game-card-face game-card-back";
      back.setAttribute("aria-hidden", "true");
      const backStar = document.createElement("span");
      backStar.className = "game-card-back-star";
      backStar.textContent = "✦";
      back.appendChild(backStar);

      const front = document.createElement("span");
      front.className = "game-card-face game-card-front";
      front.setAttribute("aria-hidden", "true");

      if (card.type === "glyph") {
        const glyph = document.createElement("span");
        glyph.className = "game-card-glyph";
        glyph.textContent = card.glyph;
        front.appendChild(glyph);
      } else {
        const name = document.createElement("span");
        name.className = "game-card-name";
        name.textContent = pairName(card.pairId);
        front.appendChild(name);
        card.nameEl = name;
      }

      inner.append(back, front);
      btn.appendChild(inner);
      board.appendChild(btn);

      card.el = btn;
      updateCardState(index);
    });
  }

  function renderStats() {
    if (movesEl) movesEl.textContent = String(moves);
    if (timeEl) timeEl.textContent = formatTime(elapsedMs);
    if (bestEl) {
      const record = bestFor(level);
      bestEl.textContent = record
        ? t("game.bestValue", { moves: record.moves, time: formatTime(record.time) })
        : t("game.bestEmpty");
    }
  }

  function renderStatus() {
    if (!statusEl) return;
    let message = "";
    switch (status.type) {
      case "first":
        message = t("game.statusFirst", { name: pairName(status.pairId) });
        break;
      case "match":
        message = t("game.statusMatch", { name: pairName(status.pairId) });
        break;
      case "miss":
        message = t("game.statusMiss");
        break;
      case "win":
        message = lastResult
          ? t("game.statusWin", { moves: lastResult.moves, time: formatTime(lastResult.time) })
          : t("game.statusStart");
        break;
      default:
        message = t("game.statusStart");
    }
    statusEl.textContent = message;
  }

  function setStatus(type, pairId) {
    status = { type, pairId };
    renderStatus();
  }

  function renderWin() {
    if (!lastResult) return;
    if (winDescEl) {
      winDescEl.textContent = t("game.winDesc", {
        pairs: lastResult.pairs,
        moves: lastResult.moves,
        time: formatTime(lastResult.time)
      });
    }
    if (winMovesEl) winMovesEl.textContent = String(lastResult.moves);
    if (winTimeEl) winTimeEl.textContent = formatTime(lastResult.time);
    if (winRecordEl) winRecordEl.hidden = !lastResult.record;
  }

  function updateLevelButtons() {
    levelButtons.forEach((btn) => {
      const active = btn.getAttribute("data-level") === level;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  // -------------------- Timer --------------------
  function startTimer() {
    if (timerId) return;
    startedAt = Date.now() - elapsedMs;
    timerId = window.setInterval(() => {
      elapsedMs = Date.now() - startedAt;
      if (timeEl) timeEl.textContent = formatTime(elapsedMs);
    }, 200);
  }

  function stopTimer() {
    if (!timerId) return;
    window.clearInterval(timerId);
    timerId = null;
    elapsedMs = Date.now() - startedAt;
    if (timeEl) timeEl.textContent = formatTime(elapsedMs);
  }

  // -------------------- Confetti --------------------
  function makeConfetti() {
    if (!confettiEl) return;
    confettiEl.innerHTML = "";
    if (reduceMotion.matches) return;
    for (let i = 0; i < 18; i += 1) {
      const piece = document.createElement("span");
      piece.style.setProperty("--x", String(6 + Math.random() * 88));
      piece.style.setProperty("--d", String(Math.random() * 420));
      confettiEl.appendChild(piece);
    }
  }

  // -------------------- Flow --------------------
  function clearPending() {
    pending.forEach((id) => window.clearTimeout(id));
    pending = [];
  }

  function hideWin(restoreFocus) {
    if (!winEl || winEl.hidden) return;
    winEl.classList.remove("open");
    winEl.hidden = true;
    document.body.classList.remove("game-modal-open");
    if (restoreFocus) restartBtn?.focus();
  }

  function showWin() {
    if (!winEl) return;
    winEl.hidden = false;
    document.body.classList.add("game-modal-open");
    makeConfetti();
    window.requestAnimationFrame(() => winEl.classList.add("open"));
    playAgainBtn?.focus();
  }

  function finish() {
    finished = true;
    lock = true;
    stopTimer();
    const previous = bestFor(level);
    const better =
      !previous ||
      moves < previous.moves ||
      (moves === previous.moves && elapsedMs < previous.time);
    if (better) storeBest(level, { moves, time: elapsedMs });
    lastResult = {
      moves,
      time: elapsedMs,
      pairs: LEVELS[level],
      record: better
    };
    setStatus("win");
    renderStats();
    renderWin();
    showWin();
  }

  function startGame() {
    clearPending();
    stopTimer();
    timerId = null;
    elapsedMs = 0;
    moves = 0;
    matchedPairs = 0;
    flipped = [];
    lock = false;
    finished = false;
    lastResult = null;
    status = { type: "start" };
    hideWin(false);

    const pairCount = LEVELS[level] || LEVELS.easy;
    const picked = shuffle(PAIRS.slice()).slice(0, pairCount);
    deck = [];
    picked.forEach((pair) => {
      deck.push({ pairId: pair.id, glyph: pair.glyph, type: "glyph", matched: false, revealed: false });
      deck.push({ pairId: pair.id, glyph: pair.glyph, type: "name", matched: false, revealed: false });
    });
    shuffle(deck);

    updateLevelButtons();
    renderBoard();
    renderStats();
    renderStatus();
  }

  function flipCard(index) {
    if (finished || lock) return;
    const card = deck[index];
    if (!card || card.matched || card.revealed) return;

    if (!timerId) startTimer();

    card.revealed = true;
    updateCardState(index);

    if (flipped.length === 0) {
      flipped.push(index);
      setStatus("first", card.pairId);
      return;
    }

    flipped.push(index);
    moves += 1;
    renderStats();

    const first = deck[flipped[0]];
    const second = deck[flipped[1]];

    if (first && second && first.pairId === second.pairId) {
      first.matched = true;
      second.matched = true;
      matchedPairs += 1;
      flipped = [];
      lock = false;
      updateCardState(index);
      const firstIndex = deck.indexOf(first);
      if (firstIndex >= 0) updateCardState(firstIndex);
      setStatus("match", first.pairId);
      if (matchedPairs === LEVELS[level]) finish();
      return;
    }

    lock = true;
    setStatus("miss");
    const a = flipped[0];
    const b = flipped[1];
    pending.push(
      window.setTimeout(() => {
        deck[a].revealed = false;
        deck[b].revealed = false;
        updateCardState(a);
        updateCardState(b);
        flipped = [];
        lock = false;
      }, 850)
    );
  }

  // -------------------- Events --------------------
  board.addEventListener("click", (event) => {
    const btn = event.target.closest(".game-card");
    if (!btn || !board.contains(btn)) return;
    flipCard(Number(btn.dataset.index));
  });

  restartBtn?.addEventListener("click", startGame);

  playAgainBtn?.addEventListener("click", () => {
    hideWin(false);
    startGame();
    board.querySelector(".game-card")?.focus();
  });

  closeWinBtn?.addEventListener("click", () => hideWin(true));

  winEl?.addEventListener("click", (event) => {
    if (event.target === winEl) hideWin(true);
  });

  levelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-level");
      if (!LEVELS[next] || next === level) return;
      level = next;
      try {
        localStorage.setItem(LEVEL_KEY, level);
      } catch (err) {
        /* ignore */
      }
      startGame();
      board.querySelector(".game-card")?.focus();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (!winEl || winEl.hidden) return;
    if (event.key === "Escape") {
      hideWin(true);
      return;
    }
    if (event.key !== "Tab") return;
    const focusables = Array.from(winEl.querySelectorAll('a[href], button:not([disabled])')).filter(
      (el) => el.offsetParent !== null
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener("pht:langchange", () => {
    document.title = t("game.pageTitle");
    deck.forEach((card, index) => {
      if (card.nameEl) card.nameEl.textContent = pairName(card.pairId);
      updateCardState(index);
    });
    renderStats();
    renderStatus();
    if (lastResult) renderWin();
  });

  // -------------------- Init --------------------
  function init() {
    bindShell();
    window.PHT_I18N_API?.applyDomTranslations();
    document.title = t("game.pageTitle");

    const savedTheme = localStorage.getItem(THEME_KEY) || "deep-space";
    applyTheme(savedTheme);

    const savedLevel = localStorage.getItem(LEVEL_KEY);
    level = LEVELS[savedLevel] ? savedLevel : "easy";

    startGame();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
