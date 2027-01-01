/**
 * Interactive Indian Wedding Invitation — Main Controller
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
    const rsvp = cfg.rsvp || {};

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

    const heroBackdrop = $("heroBackdrop");
    if (heroBackdrop && couple.heroImage) {
      let heroImg = heroBackdrop.querySelector("img.hero__photo");
      if (!heroImg) {
        heroBackdrop.innerHTML = `<img class="hero__photo" src="${escapeHtml(
          couple.heroImage
        )}" alt="${escapeHtml(brideName)} &amp; ${escapeHtml(groomName)}" loading="eager" />`;
      } else {
        heroImg.src = couple.heroImage;
        heroImg.alt = `${brideName} & ${groomName}`;
      }
    }

    const dateParts = String(wedding.displayDate || "FRIDAY, 12 FEBRUARY 2027").split(",");
    const dayStr = wedding.displayDay || (dateParts.length > 1 ? dateParts[0].trim() : "FRIDAY");
    const dateStr = dateParts.length > 1 ? dateParts.slice(1).join(",").trim() : dateParts[0].trim();
    setText("stdDay", dayStr);
    setText("stdDate", dateStr);
    setText("stdTime", wedding.displayTime || "");
    setText("stdVenue", `${venue.name || ""}, ${venue.city || ""}`.replace(/^,\s*|,\s*$/g, ""));

    setText("receptionTitle", reception.title || "Wedding Celebration");
    setText("receptionSubtitle", reception.subtitle || "");
    setText("receptionDate", reception.date || "");
    setText("receptionTime", reception.time || "");
    setText("receptionVenue", reception.venue || "");
    setText("receptionDressCode", `DRESS CODE: ${reception.dressCode || "ROYAL TRADITIONAL"}`);

    setText("locationVenueName", venue.name || "");
    setText("locationAddress", venue.fullAddress || "");
    ["getDirectionsBtn", "mapCardLink"].forEach((id) => {
      const link = $(id);
      if (link && venue.mapsUrl) {
        link.setAttribute("href", venue.mapsUrl);
      }
    });

    setText("closingFamilyNames", rsvp.hostNames || "");
    setText("closingText", rsvp.closingText || "");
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
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 3.6);

      chimeTimer = window.setTimeout(scheduleChime, 2600 + Math.random() * 2200);
    }

    function initWebAudio() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // Gentle tanpura-inspired warm drone (Sa - Pa - Sa)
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
      if (ctx.state === "suspended") {
        ctx.resume();
      }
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
      if (htmlAudio) {
        htmlAudio.pause();
      }
      if (ctx && masterGain) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
        window.setTimeout(() => {
          if (!isPlaying && ctx && ctx.state === "running") {
            ctx.suspend();
          }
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
   * 3. Hero Letter-by-Letter Blur-In Name Reveal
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
        span.style.transitionDelay = `${(idx + wordIdx * 5) * 45}ms`;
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
   * 4. Preloader & 3D Book Cover Open
   * ------------------------------------------------------------------ */
  function initBookCover(audioCtrl) {
    const preloader = $("preloader");
    const overlay = $("bookCoverOverlay");
    const book = $("weddingBook");
    const main = $("invitationMain");
    let opened = false;

    const dismissPreloader = () => {
      if (preloader) preloader.classList.add("is-hidden");
    };

    if (document.readyState === "complete") {
      window.setTimeout(dismissPreloader, 250);
    } else {
      window.addEventListener("load", () => window.setTimeout(dismissPreloader, 250), { once: true });
    }

    function openBook() {
      if (opened) return;
      opened = true;
      if (book) book.classList.add("is-opening");
      if (overlay) overlay.classList.add("is-open");
      if (main) main.classList.add("is-visible");

      audioCtrl.showButton();
      audioCtrl.play();

      window.setTimeout(() => {
        if (overlay) overlay.classList.add("is-hidden");
        revealHeroNames();
      }, 950);
    }

    const tapTarget = book || overlay;
    if (tapTarget) {
      tapTarget.addEventListener("click", openBook);
      tapTarget.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openBook();
        }
      });
    } else {
      if (main) main.classList.add("is-visible");
      audioCtrl.showButton();
      revealHeroNames();
    }
  }

  /* ------------------------------------------------------------------
   * 5. Scroll-Linked Parallax & Continuous Falling Rose Petals
   * ------------------------------------------------------------------ */
  function initParallaxAndPetals() {
    if (prefersReducedMotion) return;

    const parallaxEls = Array.from(document.querySelectorAll(".parallax-rose, .parallax-marigold"));
    let ticking = false;

    function updateParallax() {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      document.documentElement.style.setProperty("--scroll-y", `${y}px`);
      parallaxEls.forEach((el) => {
        const speed = parseFloat(
          el.getAttribute("data-parallax-speed") ||
            (el.classList.contains("parallax-marigold") ? "0.08" : "-0.06")
        );
        const offset = Math.max(-50, Math.min(50, y * speed));
        el.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
      });
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
    updateParallax();

    const container = $("petalsContainer");
    if (!container) return;

    const petalColors = ["#d98a96", "#c66d7b", "#e8b4bc", "#b55264", "#f0c8ce"];
    function spawnPetal() {
      if (document.hidden || container.childElementCount > 18) return;
      const petal = document.createElement("span");
      petal.className = "petal";
      const size = 9 + Math.random() * 10;
      const left = Math.random() * 100;
      const duration = 7.5 + Math.random() * 5.5;
      const sway = (Math.random() - 0.5) * 90;
      const color = petalColors[Math.floor(Math.random() * petalColors.length)];

      petal.style.left = `${left.toFixed(2)}%`;
      petal.style.width = `${size.toFixed(1)}px`;
      petal.style.height = `${(size * 1.25).toFixed(1)}px`;
      petal.style.background = color;
      petal.style.animationDuration = `${duration.toFixed(2)}s`;
      petal.style.setProperty("--petal-drift", `${sway.toFixed(1)}px`);

      container.appendChild(petal);
      window.setTimeout(() => petal.remove(), duration * 1000 + 200);
    }

    for (let i = 0; i < 6; i++) {
      window.setTimeout(spawnPetal, i * 450);
    }
    window.setInterval(spawnPetal, 1100);
  }

  /* ------------------------------------------------------------------
   * 6. Interactive Save-the-Date Scroll Unroll + Petal/Confetti Burst
   * ------------------------------------------------------------------ */
  function spawnBurst(anchor) {
    if (!anchor || prefersReducedMotion) return;
    anchor.innerHTML = "";
    const colors = ["#c3a05c", "#d98a96", "#6e1f2f", "#e4a828", "#f6ece5"];
    for (let i = 0; i < 24; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const dist = 55 + Math.random() * 95;
      piece.style.setProperty("--tx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
      piece.style.setProperty("--ty", `${(Math.sin(angle) * dist - 20).toFixed(1)}px`);
      piece.style.setProperty("--rot", `${Math.round(Math.random() * 320)}deg`);
      piece.style.background = colors[i % colors.length];
      anchor.appendChild(piece);
    }
    window.setTimeout(() => {
      anchor.innerHTML = "";
    }, 1200);
  }

  function initScrollUnroll() {
    const wrap = $("scrollWrap");
    const handle = $("scrollTassel") || $("scrollDragHint") || wrap;
    const hint = $("scrollDragHint");
    const confettiHost = $("scrollConfetti") || wrap;
    if (!wrap || !handle) return;

    let isUnrolled = false;
    let dragging = false;
    let startY = 0;
    let currentProgress = 0;
    const dragRange = 120;

    function setProgress(p) {
      currentProgress = Math.max(0, Math.min(1, p));
      wrap.style.setProperty("--scroll-progress", currentProgress.toFixed(3));
    }

    function completeUnroll() {
      if (isUnrolled) return;
      isUnrolled = true;
      setProgress(1);
      wrap.classList.add("is-unrolled");
      if (hint) hint.classList.add("is-hidden");
      spawnBurst(confettiHost);
    }

    const dragTrigger = wrap;
    dragTrigger.addEventListener("pointerdown", (e) => {
      if (isUnrolled || e.target.closest("a, button:not(#scrollTassel)")) return;
      dragging = true;
      startY = e.clientY;
      wrap.classList.add("is-dragging");
    });

    handle.addEventListener("click", () => {
      if (!isUnrolled) completeUnroll();
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging || isUnrolled) return;
      const deltaY = e.clientY - startY;
      setProgress(deltaY / dragRange);
      if (currentProgress >= 0.6) {
        dragging = false;
        wrap.classList.remove("is-dragging");
        completeUnroll();
      }
    });

    window.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      wrap.classList.remove("is-dragging");
      const deltaY = Math.abs(e.clientY - startY);
      if (deltaY < 10 || currentProgress >= 0.32) {
        completeUnroll();
      } else {
        setProgress(0);
      }
    });

    handle.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        completeUnroll();
      }
    });
  }

  /* ------------------------------------------------------------------
   * 7. Live 1-Line Countdown + .ics Calendar Download
   * ------------------------------------------------------------------ */
  function initCountdownAndCalendar() {
    const wedding = cfg.wedding || {};
    const targetMs = Date.parse(wedding.isoDate || "2027-02-12T19:00:00+05:30");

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
        const start = new Date(Number.isNaN(targetMs) ? "2027-02-12T19:00:00+05:30" : targetMs);
        const end = new Date(start.getTime() + (wedding.durationHours || 5) * 3600000);
        const toIcsDate = (d) =>
          d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

        const title = `${couple.groom || "Aarav"} & ${couple.bride || "Ananya"} — Wedding`;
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
        a.download = `${(couple.groom || "Aarav").toLowerCase()}-${(couple.bride || "Ananya").toLowerCase()}-wedding.ics`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }
  }

  /* ------------------------------------------------------------------
   * 8. Illustrated SVG Helpers + 3D Looping Carousels
   * ------------------------------------------------------------------ */
  function getFestivitySvg(type) {
    const svgs = {
      haldi: `<svg viewBox="0 0 120 90" aria-hidden="true"><circle cx="60" cy="45" r="30" fill="#f7e2a8" stroke="#c3a05c" stroke-width="1.5"/><path d="M36 52 Q60 72 84 52 Z" fill="#e4a828"/><circle cx="60" cy="34" r="10" fill="#f4b942"/><circle cx="48" cy="40" r="5" fill="#d97706" opacity="0.7"/><circle cx="72" cy="40" r="5" fill="#d97706" opacity="0.7"/></svg>`,
      mehendi: `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M60 16 C44 32 42 56 60 74 C78 56 76 32 60 16 Z" fill="#d9ebe0" stroke="#2e6b4e" stroke-width="1.8"/><path d="M60 24 V68 M60 38 L49 30 M60 48 L71 40 M60 56 L50 50" stroke="#2e6b4e" stroke-width="1.6" stroke-linecap="round"/><circle cx="60" cy="22" r="3.5" fill="#c3a05c"/></svg>`,
      sangeet: `<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="24" y="16" width="72" height="58" rx="12" fill="#2b2548"/><circle cx="42" cy="32" r="2" fill="#f3d68b"/><circle cx="78" cy="28" r="2.5" fill="#f3d68b"/><circle cx="60" cy="24" r="1.8" fill="#fff"/><path d="M48 56 V36 L70 32 V52" fill="none" stroke="#c3a05c" stroke-width="2.2" stroke-linecap="round"/><circle cx="44" cy="57" r="5" fill="#c3a05c"/><circle cx="66" cy="53" r="5" fill="#c3a05c"/></svg>`,
      baraat: `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M25 66 Q60 22 95 66" fill="none" stroke="#c3a05c" stroke-width="2.5"/><path d="M38 56 L52 44 L60 50 L72 38 L84 56 Z" fill="#e8d8c8" stroke="#6e1f2f" stroke-width="1.6"/><circle cx="60" cy="28" r="7" fill="#6e1f2f"/><path d="M56 28 L64 28 M60 24 L60 32" stroke="#f6ece5" stroke-width="1.5"/></svg>`,
      pheras: `<svg viewBox="0 0 120 90" aria-hidden="true"><ellipse cx="60" cy="66" rx="26" ry="7" fill="#c3a05c" opacity="0.35"/><path d="M60 22 C70 36 74 48 60 64 C46 48 50 36 60 22 Z" fill="#d97706"/><path d="M60 34 C66 43 67 52 60 62 C53 52 54 43 60 34 Z" fill="#fbbf24"/><path d="M42 66 L78 66" stroke="#7b1e2e" stroke-width="3" stroke-linecap="round"/></svg>`
    };
    return svgs[type] || svgs.pheras;
  }

  function getStorySvg(sceneType) {
    const scenes = {
      "first-meet": `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#efe2d7"/><path d="M45 64 Q80 28 115 64 Z" fill="#6e1f2f"/><path d="M80 64 V95 Q80 102 74 102" fill="none" stroke="#4a2b20" stroke-width="2.4" stroke-linecap="round"/><line x1="36" y1="22" x2="31" y2="34" stroke="#c3a05c" stroke-width="1.5"/><line x1="124" y1="24" x2="119" y2="36" stroke="#c3a05c" stroke-width="1.5"/></svg>`,
      "coffee-rain": `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#ece0d5"/><rect x="52" y="54" width="56" height="36" rx="8" fill="#6e1f2f"/><path d="M108 62 H118 A8 8 0 0 1 118 78 H108" fill="none" stroke="#6e1f2f" stroke-width="3"/><path d="M68 44 Q64 34 70 28 M84 44 Q80 34 86 28" fill="none" stroke="#c3a05c" stroke-width="2" stroke-linecap="round"/><ellipse cx="80" cy="94" rx="38" ry="6" fill="#c3a05c" opacity="0.4"/></svg>`,
      "jaipur-trip": `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#f3dcc8"/><circle cx="118" cy="34" r="14" fill="#e4a828" opacity="0.8"/><path d="M24 94 V56 L42 42 L60 56 V94 M60 94 V48 L80 32 L100 48 V94 M100 94 V58 L118 44 L136 58 V94 Z" fill="#b86b66"/><path d="M72 94 V72 A8 8 0 0 1 88 72 V94 Z" fill="#6e1f2f"/></svg>`,
      proposal: `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#2c1620"/><circle cx="80" cy="56" r="24" fill="none" stroke="#c3a05c" stroke-width="3"/><polygon points="80,22 90,32 80,40 70,32" fill="#f6ece5" stroke="#c3a05c" stroke-width="1.5"/><circle cx="40" cy="88" r="3" fill="#f3d68b"/><circle cx="120" cy="88" r="3" fill="#f3d68b"/><path d="M20 98 Q80 88 140 98" stroke="#c3a05c" stroke-width="1.4" fill="none"/></svg>`
    };
    return scenes[sceneType] || scenes["first-meet"];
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
          <div class="festivity-card__dress">
            <span class="dress-swatch" style="background:${escapeHtml(ev.swatchHex || "#c3a05c")}"></span>
            <span>${escapeHtml(ev.dressCode || "")}</span>
          </div>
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
        <div class="story-card__media">
          ${
            st.image
              ? `<img class="story-card__img" src="${escapeHtml(st.image)}" alt="${escapeHtml(
                  st.title || st.caption || "Wedding moment"
                )}" loading="lazy" />`
              : getStorySvg(st.sceneType)
          }
        </div>
        <div class="story-card__caption-pill">
          <span class="story-card__year">${escapeHtml(st.year || "")} · ${escapeHtml(st.location || "")}</span>
          <p class="story-card__caption">${escapeHtml(st.title || "")} — ${escapeHtml(st.caption || "")}</p>
        </div>
      `
    });
  }

  /* ------------------------------------------------------------------
   * 9. Copy Address + Toast + Interactive RSVP / WhatsApp
   * ------------------------------------------------------------------ */
  function initLocationAndRsvp() {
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

    const form = $("rsvpForm");
    const waBtn = $("rsvpWhatsappBtn");
    const successEl = $("rsvpSuccess");

    function buildWhatsappUrl() {
      const rsvp = cfg.rsvp || {};
      const name = ($("rsvpName")?.value || "").trim() || "Guest";
      const guests = ($("rsvpGuests")?.value || "1").trim();
      const attending = ($("rsvpAttending")?.value || "Joyfully Accepts").trim();
      const note = ($("rsvpMessage")?.value || "").trim();

      const lines = [
        rsvp.messagePrefix || "Namaste! Confirming our RSVP:",
        `Name: ${name}`,
        `Response: ${attending}`,
        `Guests: ${guests}`,
        note ? `Note: ${note}` : ""
      ]
        .filter(Boolean)
        .join("\n");

      const num = String(rsvp.whatsappNumber || "").replace(/\D/g, "");
      return `https://wa.me/${num}?text=${encodeURIComponent(lines)}`;
    }

    if (waBtn) {
      waBtn.addEventListener("click", (e) => {
        e.preventDefault();
        window.open(buildWhatsappUrl(), "_blank", "noopener,noreferrer");
      });
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = ($("rsvpName")?.value || "").trim();
        if (!name) {
          $("rsvpName")?.focus();
          showToast("Please enter your name");
          return;
        }
        if (successEl) {
          successEl.textContent = `Thank you, ${name}! Your RSVP is ready — opening WhatsApp.`;
          successEl.classList.add("is-visible");
        }
        window.open(buildWhatsappUrl(), "_blank", "noopener,noreferrer");
      });
    }
  }

  /* ------------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    populateConfigFields();
    const audioCtrl = createAudioController();
    initBookCover(audioCtrl);
    initParallaxAndPetals();
    initScrollUnroll();
    initCountdownAndCalendar();
    initCarousels();
    initLocationAndRsvp();
  });
})();
