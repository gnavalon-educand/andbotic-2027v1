(() => {
  "use strict";

  /* ==================== 1. NAVEGACIÓ PER PESTANYES ==================== */
  const tabButtons = document.querySelectorAll(".nav-tab[data-tab-target]");
  const tabPanels = document.querySelectorAll(".tab-panel");
  const navTriggers = document.querySelectorAll("[data-tab-target]");

  function activateTab(tabId, shouldScroll = true) {
    const targetPanel = document.getElementById(`panel-${tabId}`);
    if (!targetPanel) return;

    tabButtons.forEach((btn) => {
      const isMatch = btn.dataset.tabTarget === tabId;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.id === `panel-${tabId}`;
      panel.classList.toggle("is-active", isMatch);
      panel.hidden = !isMatch;
    });

    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  navTriggers.forEach((el) => {
    el.addEventListener("click", () => {
      activateTab(el.dataset.tabTarget);
    });
  });

  /* ==================== 2. COMPTADOR ENRERE (24 ABRIL 2027) ==================== */
  // 24 d'abril de 2027 a les 09:00 (hora d'Andorra, CEST +02:00)
  const EVENT_DATE = new Date("2027-04-24T09:00:00+02:00").getTime();
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");
  const cdStatus = document.getElementById("cd-status");

  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = EVENT_DATE - now;

    if (diff <= 0) {
      cdDays.textContent = "00";
      cdHours.textContent = "00";
      cdMinutes.textContent = "00";
      cdSeconds.textContent = "00";
      cdStatus.textContent = "L'Andbòtic Challenge 2027 ja ha començat!";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    cdDays.textContent = String(days);
    cdHours.textContent = pad2(hours);
    cdMinutes.textContent = pad2(minutes);
    cdSeconds.textContent = pad2(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ==================== 3. ACORDIONS DE NORMATIVA ==================== */
  const accordionItems = document.querySelectorAll(".accordion-item");
  accordionItems.forEach((item) => {
    const trigger = item.querySelector(".accordion-trigger");
    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      item.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });
  });

  const expandAllBtn = document.getElementById("expand-all-btn");
  const collapseAllBtn = document.getElementById("collapse-all-btn");

  if (expandAllBtn) {
    expandAllBtn.addEventListener("click", () => {
      accordionItems.forEach((item) => {
        item.classList.add("is-open");
        item.querySelector(".accordion-trigger").setAttribute("aria-expanded", "true");
      });
    });
  }

  if (collapseAllBtn) {
    collapseAllBtn.addEventListener("click", () => {
      accordionItems.forEach((item) => {
        item.classList.remove("is-open");
        item.querySelector(".accordion-trigger").setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ==================== 4. LIGHTBOX D'IMATGES ==================== */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  document.querySelectorAll(".zoomable-img").forEach((img) => {
    img.addEventListener("click", () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = img.dataset.caption || img.alt;
      lightbox.hidden = false;
    });
  });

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

  /* ==================== 5. CALCULADORA DE PUNTUACIÓ ==================== */
  const MAX_SCORE = 130;
  const state = {
    A: 0, // 0, 1, 2 trams (15 pts cadascun)
    B: false, // 5 pts
    C: false, // 20 pts
    C_penalty: false, // -5 pts
    D: false, // 10 pts
    E: 0, // 0..6 cubs vermells
    F: 0, // 0..5 cubs grocs (multiplicador x1..x5)
    G: false, // 30 pts
    H: false, // 5 pts
    stops: 0, // aturades per reprendre (-5 pts cadascuna)
  };

  const els = {
    inputB: document.getElementById("input-B"),
    inputC: document.getElementById("input-C"),
    inputCPenalty: document.getElementById("input-C-penalty"),
    inputD: document.getElementById("input-D"),
    inputG: document.getElementById("input-G"),
    inputH: document.getElementById("input-H"),
    valE: document.getElementById("val-E"),
    valF: document.getElementById("val-F"),
    valStops: document.getElementById("val-stops"),
    multFLabel: document.getElementById("mult-F-label"),
    formulaEF: document.getElementById("formula-EF"),
    scoreA: document.getElementById("score-A"),
    scoreB: document.getElementById("score-B"),
    scoreC: document.getElementById("score-C"),
    scoreD: document.getElementById("score-D"),
    scoreEF: document.getElementById("score-EF"),
    scoreG: document.getElementById("score-G"),
    scoreH: document.getElementById("score-H"),
    scoreStops: document.getElementById("score-stops"),
    totalScore: document.getElementById("total-score"),
    sumPositive: document.getElementById("sum-positive"),
    sumPenalties: document.getElementById("sum-penalties"),
    progress: document.getElementById("score-progress"),
    copyFeedback: document.getElementById("copy-feedback"),
  };

  function computeScores() {
    const ptsA = state.A * 15;
    const ptsB = state.B ? 5 : 0;
    const ptsCBase = state.C ? 20 : 0;
    const penC = state.C_penalty ? -5 : 0;
    const ptsD = state.D ? 10 : 0;
    const multF = Math.max(1, state.F);
    const ptsEF = state.E * multF;
    const ptsG = state.G ? 30 : 0;
    const ptsH = state.H ? 5 : 0;
    const penStops = state.stops * -5;

    const positive = ptsA + ptsB + ptsCBase + ptsD + ptsEF + ptsG + ptsH;
    const penalties = penC + penStops;
    const total = positive + penalties;

    return { ptsA, ptsB, ptsC: ptsCBase + penC, ptsD, multF, ptsEF, ptsG, ptsH, penStops, positive, penalties, total };
  }

  function renderCalculator() {
    const s = computeScores();

    els.valE.textContent = String(state.E);
    els.valF.textContent = String(state.F);
    els.valStops.textContent = String(state.stops);

    els.multFLabel.textContent =
      state.F === 0 ? "Sense cubs grocs (×1)" : `Multiplicador actiu: ×${s.multF}`;
    els.formulaEF.textContent = `${state.E} × ${s.multF}`;

    els.scoreA.textContent = `${s.ptsA} pts`;
    els.scoreB.textContent = `${s.ptsB} pts`;
    els.scoreC.textContent = `${s.ptsC} pts`;
    els.scoreC.classList.toggle("score-negative", s.ptsC < 0);
    els.scoreD.textContent = `${s.ptsD} pts`;
    els.scoreEF.textContent = `${s.ptsEF} pts`;
    els.scoreG.textContent = `${s.ptsG} pts`;
    els.scoreH.textContent = `${s.ptsH} pts`;
    els.scoreStops.textContent = `${s.penStops} pts`;

    els.totalScore.textContent = String(s.total);
    els.sumPositive.textContent = `${s.positive} pts`;
    els.sumPenalties.textContent = `${s.penalties} pts`;

    const pct = Math.max(0, Math.min(100, (s.total / MAX_SCORE) * 100));
    els.progress.style.width = `${pct}%`;
  }

  // Controls Missió A
  document.querySelectorAll('.seg-btn[data-mission="A"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      state.A = Number(btn.dataset.value);
      document.querySelectorAll('.seg-btn[data-mission="A"]').forEach((b) => {
        b.classList.toggle("is-selected", b === btn);
      });
      renderCalculator();
    });
  });

  // Switches
  els.inputB.addEventListener("change", () => { state.B = els.inputB.checked; renderCalculator(); });
  els.inputC.addEventListener("change", () => { state.C = els.inputC.checked; renderCalculator(); });
  els.inputCPenalty.addEventListener("change", () => { state.C_penalty = els.inputCPenalty.checked; renderCalculator(); });
  els.inputD.addEventListener("change", () => { state.D = els.inputD.checked; renderCalculator(); });
  els.inputG.addEventListener("change", () => { state.G = els.inputG.checked; renderCalculator(); });
  els.inputH.addEventListener("change", () => { state.H = els.inputH.checked; renderCalculator(); });

  // Steppers (E, F, stops)
  const limits = {
    E: { min: 0, max: 6 },
    F: { min: 0, max: 5 },
    stops: { min: 0, max: 20 },
  };

  document.querySelectorAll(".step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.step;
      const delta = Number(btn.dataset.delta);
      const { min, max } = limits[key];
      state[key] = Math.max(min, Math.min(max, state[key] + delta));
      renderCalculator();
    });
  });

  // Reset
  document.getElementById("reset-calc-btn").addEventListener("click", () => {
    state.A = 0;
    state.B = false;
    state.C = false;
    state.C_penalty = false;
    state.D = false;
    state.E = 0;
    state.F = 0;
    state.G = false;
    state.H = false;
    state.stops = 0;

    document.querySelectorAll('.seg-btn[data-mission="A"]').forEach((b) => {
      b.classList.toggle("is-selected", b.dataset.value === "0");
    });
    els.inputB.checked = false;
    els.inputC.checked = false;
    els.inputCPenalty.checked = false;
    els.inputD.checked = false;
    els.inputG.checked = false;
    els.inputH.checked = false;
    els.copyFeedback.textContent = "";
    renderCalculator();
  });

  // Copiar resum
  document.getElementById("copy-summary-btn").addEventListener("click", async () => {
    const s = computeScores();
    const lines = [
      "Andbòtic Challenge 2027 · Resum de Puntuació",
      "-------------------------------------------",
      `Missió A (Illa alegria - línia): ${state.A} trams -> ${s.ptsA} pts`,
      `Missió B (Ball de celebració): ${s.ptsB} pts`,
      `Missió C (Laberint del sentir): ${s.ptsC} pts${state.C_penalty ? " (inclou -5 pilota caiguda)" : ""}`,
      `Missió D (Torre de la fúria enderrocada): ${s.ptsD} pts`,
      `Missions E × F (${state.E} cubs vermells × ${s.multF} benestar): ${s.ptsEF} pts`,
      `Missió G (El pas del perill): ${s.ptsG} pts`,
      `Missió H (Retorn a port segur): ${s.ptsH} pts`,
      `Penalitzacions aturades (${state.stops}): ${s.penStops} pts`,
      "-------------------------------------------",
      `TOTAL: ${s.total} / ${MAX_SCORE} pts`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      els.copyFeedback.textContent = "Resum copiat al porta-retalls!";
    } catch {
      const ta = document.createElement("textarea");
      ta.value = lines;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      els.copyFeedback.textContent = "Resum copiat al porta-retalls!";
    }
    setTimeout(() => {
      els.copyFeedback.textContent = "";
    }, 3000);
  });

  renderCalculator();

  /* ==================== 6. CRONÒMETRE DE 2 MINUTS ==================== */
  const ROUND_SECONDS = 120;
  let remaining = ROUND_SECONDS;
  let timerId = null;

  const timerDisplay = document.getElementById("timer-display");
  const timerStart = document.getElementById("timer-start");
  const timerPause = document.getElementById("timer-pause");
  const timerReset = document.getElementById("timer-reset");

  function renderTimer() {
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;
    timerDisplay.textContent = `${pad2(mins)}:${pad2(secs)}`;
    timerDisplay.classList.toggle("is-warning", remaining <= 30 && remaining > 0);
    timerDisplay.classList.toggle("is-ended", remaining === 0);
  }

  timerStart.addEventListener("click", () => {
    if (timerId !== null || remaining === 0) return;
    timerId = setInterval(() => {
      remaining -= 1;
      renderTimer();
      if (remaining <= 0) {
        clearInterval(timerId);
        timerId = null;
      }
    }, 1000);
  });

  timerPause.addEventListener("click", () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  });

  timerReset.addEventListener("click", () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    remaining = ROUND_SECONDS;
    renderTimer();
  });

  renderTimer();
})();
