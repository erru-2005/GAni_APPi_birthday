document.addEventListener("DOMContentLoaded", () => {
  const screens = Array.from(document.querySelectorAll("[data-screen]"));
  const beginBtn = document.getElementById("begin-btn");
  const toLetter = document.getElementById("to-letter");
  const toMemories = document.getElementById("to-memories");
  const toCelebration = document.getElementById("to-celebration");
  const replayBtn = document.getElementById("replay-btn");
  const musicToggle = document.getElementById("music-toggle");
  const letterTextEl = document.getElementById("letter-text");
  const signatureEl = document.getElementById("signature");
  const letterBox = document.getElementById("letter-box");
  const particleCanvas = document.getElementById("particle-canvas");
  const fireworksCanvas = document.getElementById("fireworks-canvas");
  const fadeOverlay = document.getElementById("fade-overlay");
  const memoryTrack = document.getElementById("memory-track");
  const sliderDots = document.getElementById("slider-dots");
  const silhouetteLayer = document.getElementById("silhouette-layer");
  const feedbackForm = document.getElementById("feedback-form");
  const feedbackMessage = document.getElementById("feedback-message");
  const feedbackStatus = document.getElementById("feedback-status");
  const feedbackSubmit = feedbackForm?.querySelector("button[type='submit']");

  let currentIndex = 0;
  let typed = false;
  let musicOn = true;
  let bgAudio = null;
  const MUSIC_KEY = "appi-music-pref-v1";
  const BASE_VOLUME = 0.78;
  const CELEBRATION_VOLUME = 0.95;
  let particleAnimationFrame;
  let fireworksFrame;
  let slideIndex = 0;
  let slides = [];
  let startX = null;
  let currentTranslate = 0;
  let prevTranslate = 0;

  const letterCopy = [
    "Appi,",
    "",
    "You are not just my sister—",
    "you are my safe place, my strength,",
    "and the calm I return to, always 💖",
    "",
    "Wherever life takes you,",
    "remember this: your Gani is always behind you—",
    "proud of you, believing in you,",
    "and cheering louder than anyone else.",
    "",
    "Thank you for your quiet courage,",
    "the laughs that lift heavy days,",
    "and the way you find light even in the smallest moments.",
    "",
    "No matter the distance, no matter the time,",
    "I am just one tap away—",
    "ready to support you, protect you,",
    "and walk beside you through every chapter.",
    "",
    "Always yours,",
  ].join("\n");

  const memoryData = [
    {
      title: "This smile ✨",
      caption: "My favorite memory—instant sunshine.",
      tint: "linear-gradient(135deg, rgba(110,231,249,0.32), rgba(192,132,252,0.28))",
      src: "/static/media/WhatsApp Image 2026-01-19 at 1.06.23 PM.jpeg",
    },
    {
      title: "Little chaos, big joy",
      caption: "The way you laugh when no one is watching.",
      tint: "linear-gradient(135deg, rgba(192,132,252,0.3), rgba(110,231,249,0.26))",
      src: "/static/media/WhatsApp Image 2026-01-19 at 1.06.26 PM (1).jpeg",
    },
    {
      title: "Soft evenings",
      caption: "The calm in your eyes when the world is loud.",
      tint: "linear-gradient(135deg, rgba(255,139,213,0.28), rgba(192,132,252,0.24))",
      src: "/static/media/WhatsApp Image 2026-01-19 at 5.29.46 PM.jpeg",
    },
    {
      title: "Inside jokes",
      caption: "Where one look says a thousand words.",
      tint: "linear-gradient(135deg, rgba(110,231,249,0.32), rgba(192,132,252,0.28))",
      src: "/static/media/WhatsApp Image 2026-01-19 at 5.29.48 PM (1).jpeg",
    },
    {
      title: "Pure happiness",
      caption: "The smile that makes everything feel lighter.",
      tint: "linear-gradient(135deg, rgba(192,132,252,0.3), rgba(110,231,249,0.26))",
      src: "/static/media/WhatsApp Image 2026-01-19 at 5.29.49 PM.jpeg",
    },
    {
      title: "Glowing moment",
      caption: "The world pausing around you—in the best way.",
      tint: "linear-gradient(135deg, rgba(255,139,213,0.28), rgba(192,132,252,0.24))",
      src: "/static/media/WhatsApp Image 2026-01-19 at 5.39.03 PM.jpeg",
    },
    {
      title: "Celebration lights",
      caption: "You in your element, surrounded by warmth.",
      tint: "linear-gradient(135deg, rgba(110,231,249,0.32), rgba(192,132,252,0.28))",
      src: "/static/media/DSC_0141.JPG",
    },
    {
      title: "Candid joy",
      caption: "The in-between moments I love the most.",
      tint: "linear-gradient(135deg, rgba(192,132,252,0.3), rgba(110,231,249,0.26))",
      src: "/static/media/DSC_0119.JPG",
    },
    {
      title: "Golden frame",
      caption: "One of those photographs that feels like a movie still.",
      tint: "linear-gradient(135deg, rgba(255,139,213,0.28), rgba(192,132,252,0.24))",
      src: "/static/media/DSC_0145.JPG",
    },
    {
      title: "Quiet confidence",
      caption: "You, standing strong without saying a word.",
      tint: "linear-gradient(135deg, rgba(110,231,249,0.32), rgba(192,132,252,0.28))",
      src: "/static/media/DSC_0151.JPG",
    },
    {
      title: "Wrapped in light",
      caption: "The way the world softens around you.",
      tint: "linear-gradient(135deg, rgba(192,132,252,0.3), rgba(110,231,249,0.26))",
      src: "/static/media/DSC_0165.JPG",
    },
    {
      title: "Street wanderer",
      caption: "You turning sidewalks into runways.",
      tint: "linear-gradient(135deg, rgba(255,139,213,0.28), rgba(192,132,252,0.24))",
      src: "/static/media/IMG_20251011_162949.jpg",
    },
    {
      title: "City glow",
      caption: "Neon lights, soft smiles, endless stories.",
      tint: "linear-gradient(135deg, rgba(110,231,249,0.32), rgba(192,132,252,0.28))",
      src: "/static/media/IMG_20251011_163017.jpg",
    },
    {
      title: "Future memories",
      caption: "A little snapshot of everything we’re yet to become.",
      tint: "linear-gradient(135deg, rgba(192,132,252,0.3), rgba(110,231,249,0.26))",
      src: "/static/media/IMG_20251011_163028.jpg",
    },
  ];

  /* Image preloading (memories) */
  const preloadedMemoryImages = [];

  function shouldConserveData() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!conn) return false;
    if (conn.saveData) return true;
    const type = conn.effectiveType || "";
    return ["slow-2g", "2g"].includes(type);
  }

  function preloadOne(src) {
    if (!src) return;
    const img = new Image();
    // Hint: keep this low priority so it doesn't fight critical resources.
    img.decoding = "async";
    try {
      img.fetchPriority = "low";
    } catch (e) {
      // ignore
    }
    img.src = src;
    preloadedMemoryImages.push(img);
  }

  function preloadMemories() {
    // Always try to preload at least the first 2 for instant initial swipe.
    const firstBatch = memoryData.slice(0, 2).map((m) => m.src).filter(Boolean);
    firstBatch.forEach(preloadOne);

    const rest = memoryData.slice(2).map((m) => m.src).filter(Boolean);
    if (!rest.length) return;

    // On data saver / very slow networks, defer the rest until the user progresses.
    if (shouldConserveData()) {
      setTimeout(() => rest.slice(0, 3).forEach(preloadOne), 1200);
      return;
    }

    const loadRest = () => {
      // Chunked to avoid jank on mobile.
      let i = 0;
      function step() {
        const chunk = rest.slice(i, i + 3);
        chunk.forEach(preloadOne);
        i += 3;
        if (i < rest.length) {
          setTimeout(step, 250);
        }
      }
      step();
    };

    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(loadRest, { timeout: 2000 });
    } else {
      setTimeout(loadRest, 650);
    }
  }

  function loadMusicState() {
    try {
      const stored = JSON.parse(localStorage.getItem(MUSIC_KEY));
      if (stored && stored.on) {
        musicOn = true;
      }
    } catch (e) {
      // ignore
    }
  }

  function saveMusicState() {
    try {
      localStorage.setItem(MUSIC_KEY, JSON.stringify({ on: musicOn }));
    } catch (e) {
      // ignore
    }
  }

  let hasFadedIn = false;

  function initBackgroundAudio() {
    if (bgAudio) return;
    const url = document.body.dataset.musicUrl;
    if (!url) return;
    bgAudio = new Audio(url);
    bgAudio.loop = true;
    bgAudio.preload = "auto";
    bgAudio.volume = 0;
  }

  async function applyMusicState() {
    initBackgroundAudio();
    if (!bgAudio) return;
    if (musicOn) {
      try {
        await bgAudio.play();
        if (!hasFadedIn) {
          fadeInMusic(BASE_VOLUME, 3000);
          hasFadedIn = true;
        }
      } catch (e) {
        // Autoplay may be blocked until a user gesture.
      }
    } else {
      bgAudio.pause();
    }
    if (musicToggle) {
      musicToggle.textContent = musicOn ? "Music: On" : "Music: Off";
    }
  }

  function fadeInMusic(targetVolume, durationMs) {
    if (!bgAudio) return;
    const start = performance.now();
    const initial = bgAudio.volume || 0;
    function step(now) {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      bgAudio.volume = initial + (targetVolume - initial) * t;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function showScreen(targetId) {
    screens.forEach((s) => s.classList.remove("active"));
    const screen = document.getElementById(targetId);
    if (screen) {
      screen.classList.add("active");
      currentIndex = screens.indexOf(screen);
    }

    if (targetId === "entry-screen") startParticles();
    else stopParticles();

    if (targetId === "celebration-screen") {
      startFireworks();
      if (bgAudio && musicOn) bgAudio.volume = CELEBRATION_VOLUME;
    } else {
      stopFireworks();
      if (bgAudio && musicOn) bgAudio.volume = BASE_VOLUME;
    }

    if (targetId === "letter-screen" && !typed) {
      typeLetter();
    }
  }

  beginBtn.addEventListener("click", (e) => {
    musicOn = true;
    saveMusicState();
    applyMusicState();
    spawnTapSparkle(e);
    impactReveal();
  });

  toLetter?.addEventListener("click", () => showScreen("letter-screen"));
  toMemories?.addEventListener("click", () => showScreen("memories-screen"));
  toCelebration?.addEventListener("click", () => showScreen("celebration-screen"));
  replayBtn.addEventListener("click", () => {
    resetLetter();
    resetMemories();
    resetFeedback();
    showScreen("entry-screen");
  });

  musicToggle?.addEventListener("click", () => {
    musicOn = !musicOn;
    saveMusicState();
    applyMusicState();
  });

  feedbackForm?.addEventListener("submit", submitFeedback);

  function impactReveal() {
    showScreen("reveal-screen");
    if (!fadeOverlay) return;
    fadeOverlay.style.opacity = "1";
    setTimeout(() => {
      fadeOverlay.style.opacity = "0";
    }, 500);
  }

  /* Particle background (entry) */
  const particleCtx = particleCanvas.getContext("2d");
  let particles = [];

  function resizeParticleCanvas() {
    particleCanvas.width = particleCanvas.clientWidth;
    particleCanvas.height = particleCanvas.clientHeight;
  }

  function initParticles() {
    resizeParticleCanvas();
    const count = window.innerWidth < 480 ? 26 : 36;
    particles = Array.from({ length: count }).map(() => ({
      x: Math.random() * particleCanvas.width,
      y: Math.random() * particleCanvas.height,
      r: Math.random() * 1.6 + 0.6,
      speedY: Math.random() * 0.5 + 0.2,
      speedX: Math.random() * 0.2 - 0.1,
      alpha: Math.random() * 0.4 + 0.4,
    }));
  }

  function drawParticles() {
    particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    particles.forEach((p) => {
      particleCtx.beginPath();
      particleCtx.fillStyle = `rgba(122,245,255,${p.alpha})`;
      particleCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      particleCtx.fill();

      p.y -= p.speedY;
      p.x += p.speedX;
      if (p.y < -10) p.y = particleCanvas.height + 10;
      if (p.x > particleCanvas.width) p.x = -5;
      if (p.x < -5) p.x = particleCanvas.width + 5;
    });
    particleAnimationFrame = requestAnimationFrame(drawParticles);
  }

  function startParticles() {
    initParticles();
    cancelAnimationFrame(particleAnimationFrame);
    particleAnimationFrame = requestAnimationFrame(drawParticles);
  }

  function stopParticles() {
    cancelAnimationFrame(particleAnimationFrame);
  }

  window.addEventListener("resize", () => {
    initParticles();
  });

  /* Letter typewriter */
  function typeLetter() {
    typed = true;
    letterTextEl.textContent = "";
    signatureEl.classList.remove("visible");
    let i = 0;

    function step() {
      letterTextEl.textContent = letterCopy.slice(0, i + 1);
      letterBox.scrollTo({ top: letterBox.scrollHeight, behavior: "smooth" });
      i++;
      if (i < letterCopy.length) {
        setTimeout(step, 36);
      } else {
        signatureEl.classList.add("visible");
      }
    }
    step();
  }

  function resetLetter() {
    typed = false;
    letterTextEl.textContent = "";
    signatureEl.classList.remove("visible");
  }

  /* Memories slider (swipe) */
  function buildSlider() {
    if (!memoryTrack || !sliderDots) return;
    memoryTrack.innerHTML = "";
    sliderDots.innerHTML = "";
    slides = memoryData.map((item, idx) => {
      const slide = document.createElement("div");
      slide.className = "memory-slide";
      slide.dataset.index = idx;
      const photo = document.createElement("div");
      photo.className = "memory-photo";
      photo.style.backgroundImage = item.tint;
      if (item.src) {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.title;
        photo.appendChild(img);
      }
      const caption = document.createElement("p");
      caption.className = "memory-caption";
      caption.textContent = `${item.title} — ${item.caption}`;
      slide.appendChild(photo);
      slide.appendChild(caption);
      memoryTrack.appendChild(slide);

      const dot = document.createElement("div");
      dot.className = "dot";
      if (idx === 0) dot.classList.add("active");
      dot.addEventListener("click", () => goToSlide(idx));
      sliderDots.appendChild(dot);
      return slide;
    });
    updateSliderPosition();
    slides.forEach((slide) => {
      slide.addEventListener("touchstart", touchStart);
      slide.addEventListener("touchmove", touchMove);
      slide.addEventListener("touchend", touchEnd);
      slide.addEventListener("mousedown", mouseStart);
      slide.addEventListener("mousemove", mouseMove);
      slide.addEventListener("mouseup", mouseEnd);
      slide.addEventListener("mouseleave", mouseEnd);
    });
  }

  function goToSlide(index) {
    slideIndex = Math.max(0, Math.min(index, slides.length - 1));
    updateSliderPosition(true);
  }

  function updateSliderPosition(withEase = false) {
    const width = memoryTrack.parentElement.clientWidth;
    currentTranslate = -slideIndex * width;
    prevTranslate = currentTranslate;
    memoryTrack.style.transition = withEase ? "transform 400ms ease" : "transform 0ms";
    memoryTrack.style.transform = `translateX(${currentTranslate}px)`;
    Array.from(sliderDots.children).forEach((dot, idx) => {
      dot.classList.toggle("active", idx === slideIndex);
    });
     slides.forEach((slide, idx) => {
       slide.classList.toggle("is-active", idx === slideIndex);
     });
  }

  function touchStart(e) {
    startX = getPositionX(e);
    memoryTrack.style.transition = "transform 0ms";
  }

  function touchMove(e) {
    if (startX === null) return;
    const currentPosition = getPositionX(e);
    const delta = currentPosition - startX;
    currentTranslate = prevTranslate + delta;
    memoryTrack.style.transform = `translateX(${currentTranslate}px)`;
    const progress = Math.max(-1, Math.min(1, (currentTranslate - prevTranslate) / (memoryTrack.parentElement.clientWidth || 1)));
    slides.forEach((slide, idx) => {
      if (idx === slideIndex) {
        slide.style.transform = `translateY(${-4 + progress * 6}px) scale(${1.02 - Math.abs(progress) * 0.04})`;
      }
    });
  }

  function touchEnd(e) {
    if (startX === null) return;
    const movedBy = currentTranslate - prevTranslate;
    if (movedBy < -60) slideIndex = Math.min(slideIndex + 1, slides.length - 1);
    if (movedBy > 60) slideIndex = Math.max(slideIndex - 1, 0);
    startX = null;
    updateSliderPosition(true);
  }

  function mouseStart(e) {
    e.preventDefault();
    startX = e.pageX;
    memoryTrack.style.transition = "transform 0ms";
  }

  function mouseMove(e) {
    if (startX === null) return;
    const delta = e.pageX - startX;
    currentTranslate = prevTranslate + delta;
    memoryTrack.style.transform = `translateX(${currentTranslate}px)`;
  }

  function mouseEnd() {
    touchEnd({});
  }

  function getPositionX(e) {
    return e.type.includes("mouse") ? e.pageX : e.touches[0].clientX;
  }

  function resetMemories() {
    slideIndex = 0;
    startX = null;
    updateSliderPosition();
  }

  /* Feedback submission */
  function setFeedbackStatus(text, isError = false) {
    if (!feedbackStatus) return;
    feedbackStatus.textContent = text;
    feedbackStatus.style.color = isError ? "#ff9bb3" : "#c8cce3";
  }

  function resetFeedback() {
    if (feedbackMessage) feedbackMessage.value = "";
    if (feedbackSubmit) feedbackSubmit.disabled = false;
    setFeedbackStatus("");
  }

  async function submitFeedback(e) {
    e.preventDefault();
    if (!feedbackForm || !feedbackMessage || !feedbackSubmit) return;
    const message = feedbackMessage.value.trim();
    if (!message) {
      setFeedbackStatus("Please add a short note.", true);
      return;
    }
    feedbackSubmit.disabled = true;
    setFeedbackStatus("Sending...");
    try {
      const res = await fetch("/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to send");
      }
      setFeedbackStatus("Sent. Thank you! 💜", false);
      feedbackMessage.value = "";
    } catch (err) {
      setFeedbackStatus("Could not send. Please try again.", true);
    } finally {
      feedbackSubmit.disabled = false;
    }
  }

  /* Fireworks / confetti */
  const fwCtx = fireworksCanvas.getContext("2d");
  let blooms = [];

  function resizeFireworks() {
    fireworksCanvas.width = fireworksCanvas.clientWidth;
    fireworksCanvas.height = fireworksCanvas.clientHeight;
  }

  function initFireworks() {
    resizeFireworks();
    const count = window.innerWidth < 480 ? 2 : 3;
    blooms = Array.from({ length: count }).map(() => newBloom());
  }

  function randomColor() {
    const colors = ["#6ee7f9", "#c084fc", "#ff8bd5"];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  function newBloom() {
    const baseX = Math.random() * fireworksCanvas.width * 0.8 + fireworksCanvas.width * 0.1;
    const baseY = Math.random() * fireworksCanvas.height * 0.4 + fireworksCanvas.height * 0.15;
    const rings = Array.from({ length: 18 }).map(() => ({
      angle: Math.random() * Math.PI * 2,
      radius: Math.random() * 20 + 10,
      alpha: 1,
      color: randomColor(),
      growth: Math.random() * 0.6 + 0.4,
    }));
    return { x: baseX, y: baseY, rings, life: 0 };
  }

  function drawFireworks() {
    fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    blooms.forEach((bloom, idx) => {
      bloom.life += 0.016;
      bloom.rings.forEach((ring) => {
        const r = ring.radius + bloom.life * 38 * ring.growth;
        const x = bloom.x + Math.cos(ring.angle) * r;
        const y = bloom.y + Math.sin(ring.angle) * r * 0.9;
        const alpha = Math.max(0, 1 - bloom.life * 0.55);
        fwCtx.beginPath();
        const grad = fwCtx.createRadialGradient(x, y, 0, x, y, 14);
        grad.addColorStop(0, `${ring.color}DD`);
        grad.addColorStop(1, `${ring.color}00`);
        fwCtx.fillStyle = grad;
        fwCtx.arc(x, y, 12, 0, Math.PI * 2);
        fwCtx.fill();
        ring.alpha = alpha;
      });
      if (bloom.life > 1.4) blooms[idx] = newBloom();
    });
    fireworksFrame = requestAnimationFrame(drawFireworks);
  }

  function startFireworks() {
    initFireworks();
    cancelAnimationFrame(fireworksFrame);
    fireworksFrame = requestAnimationFrame(drawFireworks);
  }

  function stopFireworks() {
    cancelAnimationFrame(fireworksFrame);
  }

  window.addEventListener("resize", () => {
    resizeFireworks();
    updateSliderPosition();
  });

  /* Silhouettes on memories */
  function buildSilhouettes() {
    if (!silhouetteLayer) return;
    silhouetteLayer.innerHTML = "";
    const count = 4;
    for (let i = 0; i < count; i++) {
      const div = document.createElement("div");
      div.className = "silhouette";
      div.style.top = `${10 + i * 18}%`;
      div.style.left = `${(i * 23) % 80 + 5}%`;
      silhouetteLayer.appendChild(div);
    }
  }

  /* Intro sequence */
  const introOverlay = document.getElementById("intro-overlay");
  const appShell = document.getElementById("app");

  function startIntro() {
    if (!introOverlay) return;
    document.body.classList.add("intro-active");
    if (appShell) appShell.style.pointerEvents = "none";
    // Try to start music softly on load
    musicOn = true;
    applyMusicState();
    // Fade out overlay after ~6.5s
    setTimeout(() => {
      introOverlay.classList.add("fade-out");
      document.body.classList.remove("intro-active");
      if (appShell) appShell.style.pointerEvents = "";
      setTimeout(() => {
        introOverlay.style.display = "none";
      }, 900);
    }, 6500);
    // Best-effort portrait lock
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock("portrait").catch(() => {});
    }
  }

  function spawnTapSparkle(e) {
    const x = e.clientX ?? (e.touches && e.touches[0]?.clientX);
    const y = e.clientY ?? (e.touches && e.touches[0]?.clientY);
    if (x == null || y == null) return;
    const el = document.createElement("div");
    el.className = "tap-sparkle";
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 700);
  }

  // Init
  loadMusicState();
  applyMusicState();
  preloadMemories();
  buildSlider();
  buildSilhouettes();
  startIntro();
  showScreen("entry-screen");
});

