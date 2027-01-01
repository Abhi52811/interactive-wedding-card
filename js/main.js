/**
 * Interactive Indian Wedding Invitation — Royal Emerald 60fps Controller
 * Reads all data from window.WEDDING_CONFIG (js/config.js).
 */
(function () {
  "use strict";

  const cfg = window.WEDDING_CONFIG || {};
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (id) => document.getElementById(id);

  function setText(id, value) {
    const el = $(id);
    if (el && value !== undefined && value !== null) {
      el.textContent = String(value);
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------
   * 1. Populate Static Copy from WEDDING_CONFIG
   * ------------------------------------------------------------------ */
  function populateConfigFields() {
    const couple = cfg.couple || {};
    const parents = cfg.parents || {};
    const wedding = cfg.wedding || {};
    const venue = cfg.venue || {};
    const reception = cfg.reception || {};
    const closing = cfg.closing || {};

    const brideName = couple.bride || "Swati";
    const groomName = couple.groom || "Parag";
    document.title = `${couple.title || "Shubh Vivaah"} — ${brideName} & ${groomName}`;

    setText("bookCoverCouple", `${brideName} & ${groomName}`);
    setText("heroCoupleGroom", brideName);
    setText("heroCoupleBride", groomName);
    setText("heroGroomParents", parents.brideParents || "");
    setText("heroBrideParents", parents.groomParents || "");
    setText("heroInviteLine", parents.inviteLine || "");
    setText("heroInvocation", couple.invocation || "");

    const dateParts = String(wedding.displayDate || "SUNDAY, 25 JANUARY 2027").split(",");
    const dayStr = wedding.displayDay || (dateParts.length > 1 ? dateParts[0].trim() : "SUNDAY");
    const dateStr = dateParts.length > 1 ? dateParts.slice(1).join(",").trim() : dateParts[0].trim();
    setText("stdDay", dayStr);
    setText("stdDate", dateStr);
    setText("stdTime", wedding.displayTime ? `Wedding at ${wedding.displayTime}` : "Wedding at Evening");
    setText("stdVenue", `${venue.name || ""}, ${venue.city || ""}`.replace(/^,\s*|,\s*$/g, ""));

    setText("receptionTitle", reception.title || "Wedding Celebration");
    setText("receptionSubtitle", reception.subtitle || "");
    setText("receptionDate", reception.date || "");
    setText("receptionTime", reception.time || "");
    setText("receptionVenue", reception.venue || "");

    setText("locationVenueName", venue.name || "");
    setText("locationAddress", venue.fullAddress || "");
    ["getDirectionsBtn", "mapCardLink"].forEach((id) => {
      const link = $(id);
      if (link && venue.mapsUrl) {
        link.setAttribute("href", venue.mapsUrl);
      }
    });

    setText("closingFamilyNames", closing.hostNames || "");
    setText("closingText", closing.closingText || "");
  }

  /* ------------------------------------------------------------------
   * 2. Ambient Audio Controller (MP3 or Web Audio API Chime/Drone)
   * ------------------------------------------------------------------ */
  function createAudioController() {
    const audioCfg = cfg.audio || {};
    const toggleBtn = $("musicToggleBtn");
    let isPlaying = false;
    let htmlAudio = null;
    let ctx = null;
    let masterGain = null;
    let chimeTimer = null;

    const pentatonicHz = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

    function updateButtonState() {
      if (!toggleBtn) return;
      toggleBtn.classList.toggle("is-playing", isPlaying);
      toggleBtn.setAttribute("aria-pressed", String(isPlaying));
      toggleBtn.setAttribute("aria-label", isPlaying ? "Pause ambient music" : "Play ambient music");
    }

    function showButton() {
      if (toggleBtn) toggleBtn.classList.add("is-visible");
    }

    function scheduleChime() {
      if (!isPlaying || !ctx || !masterGain) return;
      const now = ctx.currentTime;
      const freq = pentatonicHz[Math.floor(Math.random() * pentatonicHz.length)];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 3.4);

      chimeTimer = window.setTimeout(scheduleChime, 2800 + Math.random() * 2000);
    }

    function initWebAudio() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.connect(ctx.destination);

      [130.81, 196.0, 261.63].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const droneGain = ctx.createGain();
        osc.type = idx === 1 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        droneGain.gain.setValueAtTime(idx === 0 ? 0.05 : 0.025, ctx.currentTime);
        osc.connect(droneGain);
        droneGain.connect(masterGain);
        osc.start();
      });
      return true;
    }

    function play() {
      if (isPlaying) return;
      if (audioCfg.src) {
        if (!htmlAudio) {
          htmlAudio = new Audio(audioCfg.src);
          htmlAudio.loop = true;
          htmlAudio.volume = typeof audioCfg.volume === "number" ? audioCfg.volume : 0.35;
          htmlAudio.addEventListener("error", () => {
            htmlAudio = null;
            if (audioCfg.fallbackChime !== false) {
              isPlaying = false;
              playWebAudio();
            }
          });
        }
        const p = htmlAudio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            isPlaying = true;
            updateButtonState();
          }).catch(() => {
            if (audioCfg.fallbackChime !== false) playWebAudio();
          });
          return;
        }
      }
      playWebAudio();
    }

    function playWebAudio() {
      if (audioCfg.fallbackChime === false) return;
      if (!ctx && !initWebAudio()) return;
      if (ctx.state === "suspended") ctx.resume();
      const targetVol = typeof audioCfg.volume === "number" ? Math.min(0.6, audioCfg.volume) : 0.32;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(targetVol, ctx.currentTime, 0.4);
      isPlaying = true;
      updateButtonState();
      window.clearTimeout(chimeTimer);
      scheduleChime();
    }

    function pause() {
      if (!isPlaying) return;
      isPlaying = false;
      window.clearTimeout(chimeTimer);
      if (htmlAudio) htmlAudio.pause();
      if (ctx && masterGain) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
        window.setTimeout(() => {
          if (!isPlaying && ctx && ctx.state === "running") ctx.suspend();
        }, 350);
      }
      updateButtonState();
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        if (isPlaying) pause();
        else play();
      });
    }

    updateButtonState();
    return { play, pause, showButton };
  }

  /* ------------------------------------------------------------------
   * 3. Hero Letter-by-Letter Reveal (opacity + transform only, 60fps)
   * ------------------------------------------------------------------ */
  function revealHeroNames() {
    ["heroCoupleGroom", "heroCoupleBride"].forEach((id, wordIdx) => {
      const el = $(id);
      if (!el) return;
      const text = el.textContent.trim();
      el.innerHTML = "";
      Array.from(text).forEach((ch, idx) => {
        const span = document.createElement("span");
        span.className = "char";
        span.style.transitionDelay = `${(idx + wordIdx * 4) * 35}ms`;
        span.textContent = ch === " " ? "\u00A0" : ch;
        el.appendChild(span);
      });
      requestAnimationFrame(() => {
        el.classList.add("is-revealed");
        el.querySelectorAll(".char").forEach((c) => c.classList.add("is-revealed"));
      });
    });
  }

  /* ------------------------------------------------------------------
   * 4. Preloader & Jharokha Shutter Doors Opener
   * ------------------------------------------------------------------ */
  function initJharokhaOpener(audioCtrl) {
    const preloader = $("preloader");
    const overlay = $("jharokhaOverlay");
    const doors = $("jharokhaDoors");
    const main = $("invitationMain");
    let opened = false;

    const dismissPreloader = () => {
      if (preloader) preloader.classList.add("is-hidden");
    };

    if (document.readyState === "complete") {
      window.setTimeout(dismissPreloader, 150);
    } else {
      window.addEventListener("load", () => window.setTimeout(dismissPreloader, 150), { once: true });
    }

    function openJharokha() {
      if (opened) return;
      opened = true;
      if (overlay) overlay.classList.add("is-open");
      if (main) main.classList.add("is-visible");

      audioCtrl.showButton();
      audioCtrl.play();

      window.setTimeout(() => {
        if (overlay) overlay.classList.add("is-hidden");
        revealHeroNames();
      }, 850);
    }

    const tapTarget = doors || overlay;
    if (tapTarget) {
      tapTarget.addEventListener("click", openJharokha);
      tapTarget.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openJharokha();
        }
      });
    } else {
      if (main) main.classList.add("is-visible");
      audioCtrl.showButton();
      revealHeroNames();
    }
  }

  /* ------------------------------------------------------------------
   * 5. Lightweight Section Reveal (IntersectionObserver, no scroll listener)
   * ------------------------------------------------------------------ */
  function initSectionObserver() {
    const sections = document.querySelectorAll(".section");
    if (!sections.length) return;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      sections.forEach((s) => s.classList.add("is-in-view"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    sections.forEach((s) => io.observe(s));
  }

  /* ------------------------------------------------------------------
   * 6. Capped 24-Piece CSS-Only Burst (Gold Sparkles & Petals)
   * ------------------------------------------------------------------ */
  function spawnBurst(anchor) {
    if (!anchor || prefersReducedMotion) return;
    anchor.innerHTML = "";
    const petalColors = ["#f4a6b8", "#e87a90", "#d4506a"];
    const goldColors = ["#d4af37", "#f3dfaa", "#c9a65b"];
    const total = 24;

    for (let i = 0; i < total; i++) {
      const piece = document.createElement("span");
      const isPetal = i % 2 === 0;
      piece.className = `confetti-piece ${isPetal ? "confetti-piece--petal" : "confetti-piece--foil"}`;

      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.3;
      const dist = 55 + Math.random() * 115;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist + 35 + Math.random() * 55;
      const rot = Math.round((Math.random() - 0.5) * 480);

      piece.style.setProperty("--tx", `${tx.toFixed(1)}px`);
      piece.style.setProperty("--ty", `${ty.toFixed(1)}px`);
      piece.style.setProperty("--rot", `${rot}deg`);
      piece.style.animationDuration = `${(1.2 + Math.random() * 0.7).toFixed(2)}s`;

      if (isPetal) {
        const w = 9 + Math.random() * 5;
        piece.style.width = `${w.toFixed(1)}px`;
        piece.style.height = `${(w * 1.3).toFixed(1)}px`;
        piece.style.borderRadius = "75% 15% 75% 15%";
        piece.style.background = petalColors[i % petalColors.length];
      } else {
        piece.style.width = "6px";
        piece.style.height = "12px";
        piece.style.borderRadius = "2px";
        piece.style.background = goldColors[i % goldColors.length];
      }
      anchor.appendChild(piece);
    }

    window.setTimeout(() => {
      anchor.innerHTML = "";
    }, 2000);
  }

  /* ------------------------------------------------------------------
   * 7. Save the Date — Interactive "Light the Diya"
   * ------------------------------------------------------------------ */
  function initLightDiya() {
    const card = $("diyaCard");
    const trigger = $("diyaTrigger");
    const flame = $("diyaFlame");
    const hint = $("diyaHint");
    const confettiHost = $("diyaConfetti");
    if (!card || !trigger) return;

    let isLit = false;

    function lightDiya() {
      if (isLit) return;
      isLit = true;
      card.classList.add("is-lit");
      if (flame) flame.classList.add("is-lit");
      trigger.setAttribute("aria-pressed", "true");
      if (hint) hint.textContent = "The diya is lit...";
      spawnBurst(confettiHost);
    }

    trigger.addEventListener("click", lightDiya);
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        lightDiya();
      }
    });
  }

  /* ------------------------------------------------------------------
   * 8. Live 1-Line Countdown + .ics Calendar Download
   * ------------------------------------------------------------------ */
  function initCountdownAndCalendar() {
    const wedding = cfg.wedding || {};
    const targetMs = Date.parse(wedding.isoDate || "2027-01-25T19:00:00+05:30");

    function pad(n) {
      return String(Math.max(0, Math.floor(n))).padStart(2, "0");
    }

    function tick() {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const min = Math.floor((diff % 3600000) / 60000);
      const sec = Math.floor((diff % 60000) / 1000);

      setText("cdDays", pad(days));
      setText("cdHours", pad(hrs));
      setText("cdMinutes", pad(min));
      setText("cdSeconds", pad(sec));
    }

    if (!Number.isNaN(targetMs)) {
      tick();
      window.setInterval(tick, 1000);
    }

    const calBtn = $("addToCalendarBtn");
    if (calBtn) {
      calBtn.addEventListener("click", () => {
        const couple = cfg.couple || {};
        const venue = cfg.venue || {};
        const start = new Date(Number.isNaN(targetMs) ? "2027-01-25T19:00:00+05:30" : targetMs);
        const end = new Date(start.getTime() + (wedding.durationHours || 5) * 3600000);
        const toIcsDate = (d) =>
          d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

        const title = `${couple.bride || "Swati"} & ${couple.groom || "Parag"} — Wedding`;
        const location = venue.fullAddress || venue.name || "Jaipur";
        const desc = `${couple.title || "Shubh Vivaah"} · ${venue.mapsUrl || ""}`;

        const ics = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//ShubhVivaah//WeddingInvitation//EN",
          "BEGIN:VEVENT",
          `UID:${Date.now()}@wedding-invitation`,
          `DTSTAMP:${toIcsDate(new Date())}`,
          `DTSTART:${toIcsDate(start)}`,
          `DTEND:${toIcsDate(end)}`,
          `SUMMARY:${title}`,
          `LOCATION:${location}`,
          `DESCRIPTION:${desc}`,
          "END:VEVENT",
          "END:VCALENDAR"
        ].join("\r\n");

        const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${(couple.bride || "swati").toLowerCase()}-${(couple.groom || "parag").toLowerCase()}-wedding.ics`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }
  }

  /* ------------------------------------------------------------------
   * 9. Interactive Scratch-to-Reveal Foil Card (180ms Throttled)
   * ------------------------------------------------------------------ */
  function initScratchCard() {
    const card = $("scratchCard");
    const canvas = $("scratchCanvas");
    const hint = $("scratchHint");
    const sparklesHost = $("scratchSparkles");
    if (!card || !canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let isRevealed = false;
    let isDrawing = false;
    let lastPt = null;
    let moveCount = 0;
    let lastCheckMs = 0;

    function drawFoilSurface() {
      if (isRevealed) return;
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 190;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#cfc8ba");
      grad.addColorStop(0.3, "#efeae0");
      grad.addColorStop(0.55, "#c9a65b");
      grad.addColorStop(0.8, "#eae3d5");
      grad.addColorStop(1, "#b8964e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 1;
      for (let x = -h; x < w + h; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h * 0.6, h);
        ctx.stroke();
      }

      ctx.strokeStyle = "rgba(20, 77, 56, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(10, 10, w - 20, h - 20);

      ctx.fillStyle = "rgba(15, 58, 42, 0.62)";
      ctx.font = "600 11px Montserrat, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✦  SCRATCH TO REVEAL  ✦", w / 2, h / 2);
    }

    function getLocalPoint(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function scratchLine(from, to) {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 38;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(to.x, to.y, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function checkScratchProgress(force) {
      if (isRevealed) return;
      const now = performance.now();
      if (!force && now - lastCheckMs < 180) return;
      lastCheckMs = now;

      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      let sampled = 0;
      for (let i = 3; i < data.length; i += 64) {
        sampled++;
        if (data[i] < 64) cleared++;
      }
      if (sampled > 0 && cleared / sampled >= 0.45) {
        isRevealed = true;
        canvas.classList.add("is-revealed");
        card.classList.add("is-revealed");
        if (hint) hint.classList.add("is-hidden");
        spawnBurst(sparklesHost);
      }
    }

    canvas.style.touchAction = "none";

    canvas.addEventListener("pointerdown", (e) => {
      if (isRevealed) return;
      isDrawing = true;
      lastPt = getLocalPoint(e);
      scratchLine(lastPt, lastPt);
      if (hint) hint.classList.add("is-hidden");
      if (canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!isDrawing || isRevealed || !lastPt) return;
      const pt = getLocalPoint(e);
      scratchLine(lastPt, pt);
      lastPt = pt;
      moveCount++;
      if (moveCount % 10 === 0) checkScratchProgress(false);
    });

    const endStroke = () => {
      if (!isDrawing) return;
      isDrawing = false;
      lastPt = null;
      checkScratchProgress(true);
    };

    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);

    drawFoilSurface();
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => {
        if (!isRevealed) drawFoilSurface();
      });
      ro.observe(card);
    }
  }

  /* ------------------------------------------------------------------
   * 10. Royal Emerald SVG Illustrations + 3D Looping Carousels
   * ------------------------------------------------------------------ */
  function getFestivitySvg(type) {
    const svgs = {
      haldi: `<svg viewBox="0 0 120 90" aria-hidden="true"><circle cx="60" cy="45" r="30" fill="#f7e2a8" stroke="#c9a65b" stroke-width="1.5"/><path d="M36 52 Q60 72 84 52 Z" fill="#e4a828"/><circle cx="60" cy="34" r="10" fill="#f4b942"/><circle cx="48" cy="40" r="5" fill="#d97706" opacity="0.7"/><circle cx="72" cy="40" r="5" fill="#d97706" opacity="0.7"/></svg>`,
      sangeet: `<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="24" y="16" width="72" height="58" rx="12" fill="#0f3a2a"/><circle cx="42" cy="32" r="2" fill="#f3dfaa"/><circle cx="78" cy="28" r="2.5" fill="#f3dfaa"/><circle cx="60" cy="24" r="1.8" fill="#fff"/><path d="M48 56 V36 L70 32 V52" fill="none" stroke="#c9a65b" stroke-width="2.2" stroke-linecap="round"/><circle cx="44" cy="57" r="5" fill="#c9a65b"/><circle cx="66" cy="53" r="5" fill="#c9a65b"/></svg>`,
      baraat: `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M25 66 Q60 22 95 66" fill="none" stroke="#c9a65b" stroke-width="2.5"/><path d="M38 56 L52 44 L60 50 L72 38 L84 56 Z" fill="#d7e2d9" stroke="#144d38" stroke-width="1.6"/><circle cx="60" cy="28" r="7" fill="#144d38"/><path d="M56 28 L64 28 M60 24 L60 32" stroke="#f4f7f3" stroke-width="1.5"/></svg>`,
      pheras: `<svg viewBox="0 0 120 90" aria-hidden="true"><ellipse cx="60" cy="66" rx="26" ry="7" fill="#c9a65b" opacity="0.35"/><path d="M60 22 C70 36 74 48 60 64 C46 48 50 36 60 22 Z" fill="#d97706"/><path d="M60 34 C66 43 67 52 60 62 C53 52 54 43 60 34 Z" fill="#fbbf24"/><path d="M42 66 L78 66" stroke="#144d38" stroke-width="3" stroke-linecap="round"/></svg>`
    };
    return svgs[type] || svgs.pheras;
  }

  function getStorySvg(sceneType) {
    const scenes = {
      "haldi-bloom": `<svg viewBox="0 0 220 180" aria-hidden="true"><rect width="220" height="180" fill="#f4f7f3"/><circle cx="110" cy="78" r="46" fill="#e9f0ea" stroke="#c9a65b" stroke-width="1.4"/><circle cx="110" cy="78" r="34" fill="#e9b949" opacity="0.22"/><path d="M74 96 Q110 132 146 96" fill="none" stroke="#c9a65b" stroke-width="2"/><circle cx="88" cy="74" r="10" fill="#e4a828" opacity="0.88"/><circle cx="110" cy="62" r="12" fill="#144d38" opacity="0.82"/><circle cx="132" cy="74" r="10" fill="#e4a828" opacity="0.88"/><path d="M96 112 Q110 100 124 112" fill="none" stroke="#144d38" stroke-width="2" stroke-linecap="round"/></svg>`,
      "sangeet-night": `<svg viewBox="0 0 220 180" aria-hidden="true"><rect width="220" height="180" fill="#eef3ee"/><path d="M40 155 V75 Q110 22 180 75 V155 Z" fill="#144d38" opacity="0.94"/><circle cx="76" cy="68" r="2.2" fill="#f3dfaa"/><circle cx="144" cy="64" r="2.5" fill="#f3dfaa"/><circle cx="110" cy="48" r="2" fill="#fbfcf9"/><path d="M92 114 V82 L126 74 V106" fill="none" stroke="#c9a65b" stroke-width="2.6" stroke-linecap="round"/><circle cx="86" cy="116" r="7" fill="#c9a65b"/><circle cx="120" cy="108" r="7" fill="#c9a65b"/></svg>`,
      "jaipur-palace": `<svg viewBox="0 0 220 180" aria-hidden="true"><rect width="220" height="180" fill="#f4f7f3"/><circle cx="164" cy="46" r="18" fill="#c9a65b" opacity="0.38"/><path d="M32 142 V88 L56 68 L80 88 V142 M80 142 V74 L110 48 L140 74 V142 M140 142 V88 L164 68 L188 88 V142 Z" fill="#d7e2d9" stroke="#144d38" stroke-width="1.3"/><path d="M98 142 V108 A12 12 0 0 1 122 108 V142 Z" fill="#144d38"/><path d="M24 142 H196" stroke="#c9a65b" stroke-width="2" stroke-linecap="round"/></svg>`,
      "sacred-vows": `<svg viewBox="0 0 220 180" aria-hidden="true"><rect width="220" height="180" fill="#eef3ee"/><circle cx="110" cy="86" r="48" fill="none" stroke="#c9a65b" stroke-width="1.5" stroke-dasharray="4 4"/><path d="M62 142 V76 Q110 34 158 76 V142" fill="none" stroke="#144d38" stroke-width="2"/><path d="M110 64 C122 82 126 98 110 116 C94 98 98 82 110 64 Z" fill="#d97706" opacity="0.88"/><path d="M110 78 C117 90 118 102 110 114 C102 102 103 90 110 78 Z" fill="#fbbf24"/><path d="M84 122 H136" stroke="#144d38" stroke-width="3" stroke-linecap="round"/></svg>`
    };
    return scenes[sceneType] || scenes["haldi-bloom"];
  }

  function createCarousel({ trackId, dotsId, prevId, nextId, cardClass, items, renderCard }) {
    const track = $(trackId);
    const dotsWrap = $(dotsId);
    if (!track || !items || !items.length) return;

    let active = 0;
    const len = items.length;
    track.innerHTML = "";
    if (dotsWrap) dotsWrap.innerHTML = "";

    const cards = items.map((item, idx) => {
      const card = document.createElement("article");
      card.className = cardClass;
      card.setAttribute("tabindex", "0");
      card.innerHTML = renderCard(item, idx);
      card.addEventListener("click", () => {
        if (idx !== active) goTo(idx);
      });
      track.appendChild(card);
      return card;
    });

    const dots = dotsWrap
      ? items.map((_, idx) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "carousel-dot";
          dot.setAttribute("aria-label", `Slide ${idx + 1}`);
          dot.addEventListener("click", () => goTo(idx));
          dotsWrap.appendChild(dot);
          return dot;
        })
      : [];

    function update() {
      cards.forEach((card, idx) => {
        card.classList.remove("is-active", "is-prev", "is-next", "is-hidden");
        const prevIdx = (active - 1 + len) % len;
        const nextIdx = (active + 1) % len;
        if (idx === active) {
          card.classList.add("is-active");
          card.setAttribute("aria-hidden", "false");
        } else if (len > 1 && idx === prevIdx) {
          card.classList.add("is-prev");
          card.setAttribute("aria-hidden", "true");
        } else if (len > 1 && idx === nextIdx) {
          card.classList.add("is-next");
          card.setAttribute("aria-hidden", "true");
        } else {
          card.classList.add("is-hidden");
          card.setAttribute("aria-hidden", "true");
        }
      });
      dots.forEach((d, idx) => d.classList.toggle("is-active", idx === active));
    }

    function goTo(idx) {
      active = ((idx % len) + len) % len;
      update();
    }

    const prevBtn = $(prevId);
    const nextBtn = $(nextId);
    if (prevBtn) prevBtn.addEventListener("click", () => goTo(active - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(active + 1));

    let swipeStartX = 0;
    let swiping = false;
    track.addEventListener("pointerdown", (e) => {
      swiping = true;
      swipeStartX = e.clientX;
    });
    window.addEventListener("pointerup", (e) => {
      if (!swiping) return;
      swiping = false;
      const dx = e.clientX - swipeStartX;
      if (Math.abs(dx) > 40) {
        goTo(dx < 0 ? active + 1 : active - 1);
      }
    });

    update();
  }

  function initCarousels() {
    createCarousel({
      trackId: "festivitiesTrack",
      dotsId: "festivitiesDots",
      prevId: "festivitiesPrev",
      nextId: "festivitiesNext",
      cardClass: "festivity-card",
      items: cfg.festivities || [],
      renderCard: (ev) => `
        <div class="festivity-card__scene">
          ${getFestivitySvg(ev.svgType)}
          <span class="festivity-card__icon" aria-hidden="true">${escapeHtml(ev.icon || "✨")}</span>
        </div>
        <div class="festivity-card__body">
          <h3 class="festivity-card__title">${escapeHtml(ev.name)}</h3>
          <p class="festivity-card__meta">${escapeHtml(ev.day)} · ${escapeHtml(ev.time)}</p>
          <p class="festivity-card__venue">${escapeHtml(ev.venue)}</p>
          ${
            ev.dressCode
              ? `<div class="festivity-card__dress">
                  <span class="dress-swatch" style="background:${escapeHtml(ev.swatchHex || "#c9a65b")}"></span>
                  <span>${escapeHtml(ev.dressCode)}</span>
                </div>`
              : ""
          }
        </div>
      `
    });

    createCarousel({
      trackId: "storyTrack",
      dotsId: "storyDots",
      prevId: "storyPrev",
      nextId: "storyNext",
      cardClass: "story-card",
      items: cfg.story || [],
      renderCard: (st) => `
        <div class="story-card__media">${getStorySvg(st.sceneType)}</div>
        <div class="story-card__caption-pill">
          <span class="story-card__year">${escapeHtml(st.year || "")} · ${escapeHtml(st.location || "")}</span>
          <p class="story-card__caption">${escapeHtml(st.title || "")} — ${escapeHtml(st.caption || "")}</p>
        </div>
      `
    });
  }

  /* ------------------------------------------------------------------
   * 11. Copy Address + Toast
   * ------------------------------------------------------------------ */
  function initLocation() {
    const copyBtn = $("copyAddressBtn");
    const toast = $("toast");
    let toastTimer = null;

    function showToast(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add("is-visible");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const text = (cfg.venue && cfg.venue.fullAddress) || "";
        if (!text) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            ta.remove();
          }
          showToast("Address copied to clipboard");
        } catch (_) {
          showToast("Unable to copy address");
        }
      });
    }
  }

  /* ------------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    populateConfigFields();
    const audioCtrl = createAudioController();
    initJharokhaOpener(audioCtrl);
    initSectionObserver();
    initLightDiya();
    initCountdownAndCalendar();
    initScratchCard();
    initCarousels();
    initLocation();
  });
})();
