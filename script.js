let haptic = window.WebHaptics ? new window.WebHaptics() : { trigger: () => {} };

import("web-haptics")
  .then((mod) => {
    if (mod?.WebHaptics) {
      haptic = new mod.WebHaptics();
    }
  })
  .catch(() => {});

const onReady = (fn) => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();
  }
};

onReady(() => {
  const siteSwitcher = document.querySelector(".site-switcher");
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const siteAudioToggle = document.querySelector("[data-site-audio-toggle]");
  const siteAudioProgress = document.querySelector("[data-site-audio-progress]");
  const siteAudioProgressFill = document.querySelector("[data-site-audio-progress-fill]");
  const siteAudioProgressTrack = siteAudioProgress?.querySelector(".site-switcher__progress-track") ?? null;
  const aboutToggle = document.querySelector(".site-switcher__about");
  const aboutToggleLabel = aboutToggle?.querySelector(".site-switcher__label") ?? null;
  const hero = document.querySelector(".hero");
  const heroTitle = document.querySelector(".hero__title");
  const stackBurstTrigger = document.querySelector("[data-stack-burst-trigger]");
  const skillBurstLayer = document.querySelector("[data-skill-burst]");
  const dock = document.querySelector(".dock");
  const mobileAppGrid = document.querySelector(".hero__mobile-apps");
  const switcherButtons = [...document.querySelectorAll(".site-switcher__button")];
  const staggerTexts = [...document.querySelectorAll(".words-stagger")];
  const navItems = [...document.querySelectorAll(".nav-item")];
  const viewToggles = [...document.querySelectorAll("[data-view-toggle]")];
  const projectScreen = document.querySelector("#project-screen");
  const projectTitle = document.querySelector("#project-title");
  const projectEyebrow = document.querySelector(".project-screen__eyebrow");
  const projectLede = document.querySelector(".project-screen__lede");
  const genericProjectPanel = document.querySelector('[data-project-panel="generic"]');
  const fullstackProjectPanel = document.querySelector('[data-project-panel="fullstack"]');
  const cloudProjectPanel = document.querySelector('[data-project-panel="cloud"]');
  const opensourceProjectPanel = document.querySelector('[data-project-panel="opensource"]');
  const architectureProjectPanel = document.querySelector('[data-project-panel="architecture"]');
  const playgroundProjectPanel = document.querySelector('[data-project-panel="playground"]');
  const aimlProjectPanel = document.querySelector('[data-project-panel="aiml"]');
  const genaiProjectPanel = document.querySelector('[data-project-panel="genai"]');
  const resumeProjectPanel = document.querySelector('[data-project-panel="resume"]');
  const aboutProjectPanel = document.querySelector('[data-project-panel="about"]');

  const projectPanelsByView = new Map([
    ["fullstack", fullstackProjectPanel],
    ["cloud", cloudProjectPanel],
    ["opensource", opensourceProjectPanel],
    ["architecture", architectureProjectPanel],
    ["playground", playgroundProjectPanel],
    ["aiml", aimlProjectPanel],
    ["genai", genaiProjectPanel],
    ["resume", resumeProjectPanel],
    ["about", aboutProjectPanel],
  ]);

  let resumeBound = false;
  let resumeTexLoaded = false;
  const syncResumeView = () => {
    if (resumeBound || !(resumeProjectPanel instanceof HTMLElement)) {
      return;
    }

    const printBtn = resumeProjectPanel.querySelector("[data-resume-print]");
    const texToggle = resumeProjectPanel.querySelector("[data-resume-tex-toggle]");
    const sheet = resumeProjectPanel.querySelector("[data-resume-sheet]");
    const texBox = resumeProjectPanel.querySelector("[data-resume-tex]");

    resumeBound = true;

    if (printBtn instanceof HTMLButtonElement) {
      printBtn.addEventListener("click", () => {
        haptic.trigger("light");
        if (sheet instanceof HTMLElement) sheet.hidden = false;
        if (texBox instanceof HTMLElement) texBox.hidden = true;
        if (texToggle instanceof HTMLButtonElement) {
          texToggle.textContent = "View LaTeX";
          texToggle.setAttribute("aria-pressed", "false");
        }
        window.print();
      });
    }

    if (texToggle instanceof HTMLButtonElement && sheet instanceof HTMLElement && texBox instanceof HTMLElement) {
      texToggle.addEventListener("click", async () => {
        haptic.trigger("selection");
        const showingTex = !texBox.hidden;
        if (showingTex) {
          texBox.hidden = true;
          sheet.hidden = false;
          texToggle.textContent = "View LaTeX";
          texToggle.setAttribute("aria-pressed", "false");
          return;
        }

        if (!resumeTexLoaded) {
          try {
            const res = await fetch("./assets/resume.tex");
            if (res.ok) {
              texBox.textContent = await res.text();
              resumeTexLoaded = true;
            }
          } catch {}
        }

        sheet.hidden = true;
        texBox.hidden = false;
        texToggle.textContent = "View Resume";
        texToggle.setAttribute("aria-pressed", "true");
      });
    }
  };

  const aboutTypingHost = document.querySelector("[data-about-typing]");
  const aboutTypingTemplate = document.querySelector("#about-typing-template");
  const pageTransition = document.querySelector(".page-transition");
  const pageTransitionPath = document.querySelector(".page-transition__path");
  const cursorDot = document.querySelector("[data-cursor-dot]");
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const siteAudioUrl = "./assets/audio/soundtrack.mp3";

  let audioContext = null;
  let siteAudio = null;
  let siteAudioEventsBound = false;
  let aboutTypingAudio = null;
  let lastSwitcherSoundAt = 0;
  let lastDockSoundAt = 0;
  let lastDockClickIdx = 1;
  const dockClickBuffers = [null, null];
  let cursorFrame = 0;
  let cursorX = 0;
  let cursorY = 0;
  let aboutTypingTimers = [];
  let aboutResizeTimer = 0;
  const galleryResizeCallbacks = new Set();

  /* ── Live 60fps Canvas Motion Scenes ─────────────────────────────────── */
  const motionCanvases = new Map();
  let motionRafId = 0;

  const drawRoundedRect = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };

  const renderMotionScene = (ctx, w, h, scene, t) => {
    ctx.save();
    if (scene === "fullstack-deploy") {
      ctx.fillStyle = "#0e1117";
      ctx.fillRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.25, h * 0.2, 20, w * 0.3, h * 0.3, w * 0.7);
      grad.addColorStop(0, "rgba(79, 141, 255, 0.18)");
      grad.addColorStop(1, "rgba(14, 17, 23, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle grid
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const nodes = [
        { x: w * 0.18, y: h * 0.5, label: "Next.js RSC", color: "#ffffff" },
        { x: w * 0.42, y: h * 0.32, label: "Edge Auth", color: "#4f8dff" },
        { x: w * 0.42, y: h * 0.68, label: "FastAPI + SSE", color: "#36d399" },
        { x: w * 0.68, y: h * 0.5, label: "pgvector + Redis", color: "#f59e0b" },
        { x: w * 0.86, y: h * 0.5, label: "99.98% SLA", color: "#a78bfa" },
      ];
      const edges = [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
        [3, 4],
      ];

      edges.forEach(([a, b], idx) => {
        const na = nodes[a];
        const nb = nodes[b];
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.stroke();

        const p = ((t * 0.55 + idx * 0.22) % 1);
        const px = na.x + (nb.x - na.x) * p;
        const py = na.y + (nb.y - na.y) * p;
        ctx.fillStyle = nb.color;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });

      nodes.forEach((n, idx) => {
        const pulse = Math.sin(t * 2.5 + idx) * 2.5;
        ctx.fillStyle = "#171c26";
        ctx.strokeStyle = n.color;
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, n.x - 74, n.y - 26 + pulse * 0.3, 148, 52, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#f5f5f2";
        ctx.font = "600 13px 'DM Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(n.label, n.x, n.y + pulse * 0.3);
      });
    } else if (scene === "cloud-telemetry") {
      ctx.fillStyle = "#0b0d12";
      ctx.fillRect(0, 0, w, h);
      const cols = 28;
      const barW = (w - 140) / cols;
      for (let i = 0; i < cols; i += 1) {
        const phase = t * 2.1 + i * 0.35;
        const amp = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(phase) * Math.cos(phase * 0.5));
        const bh = amp * (h * 0.55);
        const x = 70 + i * barW + 4;
        const y = h * 0.78 - bh;
        const grad = ctx.createLinearGradient(0, y, 0, h * 0.78);
        grad.addColorStop(0, "#ff9436");
        grad.addColorStop(1, "rgba(255, 148, 54, 0.14)");
        ctx.fillStyle = grad;
        drawRoundedRect(ctx, x, y, Math.max(8, barW - 8), bh, 5);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.font = "700 18px 'DM Sans', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("MULTI-REGION CLUSTER TELEMETRY · p95 38ms", 70, 56);
    } else if (scene === "rag-pipeline") {
      ctx.fillStyle = "#10131a";
      ctx.fillRect(0, 0, w, h);
      const count = 42;
      for (let i = 0; i < count; i += 1) {
        const lane = i % 5;
        const speed = 90 + (i % 4) * 28;
        const x = ((i * 64 + t * speed) % (w + 120)) - 60;
        const y = h * 0.2 + lane * (h * 0.15) + Math.sin(t * 2 + i) * 8;
        ctx.fillStyle = lane % 2 === 0 ? "rgba(122, 179, 255, 0.85)" : "rgba(111, 227, 176, 0.8)";
        drawRoundedRect(ctx, x, y, 42, 14, 7);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = "700 18px 'DM Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("STREAMING VECTOR CHUNKS → CROSS-ENCODER RERANK → SSE TOKENS", w / 2, h - 44);
    } else if (scene === "neural-mesh") {
      ctx.fillStyle = "#0e1420";
      ctx.fillRect(0, 0, w, h);
      const layers = [4, 6, 6, 3];
      const pts = [];
      layers.forEach((n, li) => {
        const lx = w * (0.18 + li * 0.21);
        const col = [];
        for (let i = 0; i < n; i += 1) {
          const ly = h * (0.22 + ((i + 0.5) / n) * 0.56) + Math.sin(t * 1.4 + li + i) * 6;
          col.push({ x: lx, y: ly });
        }
        pts.push(col);
      });
      for (let l = 0; l < pts.length - 1; l += 1) {
        pts[l].forEach((a, ai) => {
          pts[l + 1].forEach((b, bi) => {
            const wgt = 0.5 + 0.5 * Math.sin(t * 2 + ai + bi + l);
            ctx.strokeStyle = `rgba(122, 179, 255, ${0.12 + wgt * 0.35})`;
            ctx.lineWidth = 1.2 + wgt;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          });
        });
      }
      pts.flat().forEach((p, idx) => {
        ctx.fillStyle = idx % 3 === 0 ? "#7ab3ff" : "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (scene === "distributed-bus") {
      ctx.fillStyle = "#121010";
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      for (let ring = 1; ring <= 4; ring += 1) {
        ctx.strokeStyle = `rgba(212, 87, 74, ${0.16 + ring * 0.08})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, ring * 58, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i += 1) {
        const ang = t * 0.7 + (i * Math.PI) / 4;
        const r = 175 + Math.sin(t * 1.8 + i) * 26;
        const nx = cx + Math.cos(ang) * r;
        const ny = cy + Math.sin(ang) * r * 0.72;
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        ctx.fillStyle = i % 2 === 0 ? "#e87064" : "#f5f5f2";
        ctx.beginPath();
        ctx.arc(nx, ny, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#d4574a";
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 13px 'DM Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("BUS", cx, cy);
    } else if (scene === "cube-shader") {
      ctx.fillStyle = "#0b0b10";
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const size = Math.min(w, h) * 0.24;
      const rx = t * 0.7;
      const ry = t * 1.05;
      const verts = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
      ].map(([x, y, z]) => {
        const x1 = x * Math.cos(ry) - z * Math.sin(ry);
        const z1 = x * Math.sin(ry) + z * Math.cos(ry);
        const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
        const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
        const scale = 3.2 / (3.2 + z2);
        return [cx + x1 * size * scale, cy + y2 * size * scale];
      });
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ];
      const grad = ctx.createLinearGradient(cx - size, cy - size, cx + size, cy + size);
      grad.addColorStop(0, "#9b8cff");
      grad.addColorStop(0.5, "#f7bdf8");
      grad.addColorStop(1, "#6dd5fa");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(verts[a][0], verts[a][1]);
        ctx.lineTo(verts[b][0], verts[b][1]);
        ctx.stroke();
      });
      verts.forEach(([vx, vy]) => {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(vx, vy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (scene === "vision-stream") {
      ctx.fillStyle = "#0e1217";
      ctx.fillRect(0, 0, w, h);
      const boxes = [
        { x: 0.16, y: 0.24, bw: 0.24, bh: 0.42, label: "object_a 0.99", color: "#36d399" },
        { x: 0.52, y: 0.3, bw: 0.28, bh: 0.38, label: "object_b 0.96", color: "#4f8dff" },
      ];
      const scanY = ((t * 140) % h);
      ctx.strokeStyle = "rgba(79, 141, 255, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(w, scanY);
      ctx.stroke();

      boxes.forEach((b, idx) => {
        const dx = Math.sin(t * 1.4 + idx) * 18;
        const dy = Math.cos(t * 1.1 + idx) * 10;
        const bx = b.x * w + dx;
        const by = b.y * h + dy;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(bx, by, b.bw * w, b.bh * h);
        ctx.fillStyle = b.color;
        ctx.fillRect(bx, by - 22, 128, 22);
        ctx.fillStyle = "#0b0e12";
        ctx.font = "700 12px 'DM Sans', sans-serif";
        ctx.fillText(b.label, bx + 8, by - 7);
      });
    } else if (scene === "multi-agent") {
      ctx.fillStyle = "#11131a";
      ctx.fillRect(0, 0, w, h);
      const stages = ["Planner", "Retriever", "Coder", "Verifier"];
      stages.forEach((label, i) => {
        const x = w * (0.16 + i * 0.225);
        const y = h * 0.5;
        const active = Math.floor(t * 1.4) % stages.length === i;
        if (i < stages.length - 1) {
          ctx.strokeStyle = active ? "#f59e0b" : "rgba(255,255,255,0.2)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(x + 62, y);
          ctx.lineTo(x + w * 0.225 - 62, y);
          ctx.stroke();
        }
        ctx.fillStyle = active ? "#242a3a" : "#181c26";
        ctx.strokeStyle = active ? "#f7d23b" : "rgba(255,255,255,0.22)";
        ctx.lineWidth = active ? 2.5 : 1.5;
        drawRoundedRect(ctx, x - 62, y - 34, 124, 68, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = active ? "#f7d23b" : "#e5e7eb";
        ctx.font = "700 14px 'DM Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, x, y);
      });
    } else {
      // portfolio-morph particle ribbon
      ctx.fillStyle = "#121116";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 64; i += 1) {
        const px = (i / 63) * w;
        const py = h * 0.5 + Math.sin(t * 1.8 + i * 0.16) * 76 + Math.cos(t * 0.9 + i * 0.08) * 24;
        const hue = (i * 4 + t * 40) % 360;
        ctx.fillStyle = `hsla(${hue}, 80%, 70%, 0.78)`;
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  const syncMotionCanvasSize = (canvas) => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(320, Math.floor((rect.width || 960) * dpr));
    const height = Math.max(180, Math.floor((rect.height || 540) * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    return { width, height, dpr };
  };

  const tickMotionCanvases = (now) => {
    let anyActive = false;
    const t = prefersReducedMotion ? 0.6 : now * 0.001;

    motionCanvases.forEach((entry, canvas) => {
      if (!entry.active) {
        return;
      }
      anyActive = true;
      const { width, height, dpr } = syncMotionCanvasSize(canvas);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      renderMotionScene(ctx, width / dpr, height / dpr, entry.scene, t);
      ctx.restore();
    });

    if (anyActive && !prefersReducedMotion) {
      motionRafId = window.requestAnimationFrame(tickMotionCanvases);
    } else {
      motionRafId = 0;
    }
  };

  const updateActiveMotionCanvases = (activePanel) => {
    motionCanvases.forEach((entry, canvas) => {
      const inActivePanel = activePanel instanceof HTMLElement && activePanel.contains(canvas);
      const slide = canvas.closest("[data-project-gallery-slide], .case-gallery__slide");
      const slideActive = !(slide instanceof HTMLElement) || slide.hasAttribute("data-gallery-active");
      entry.active = Boolean(inActivePanel && slideActive);
    });

    if (prefersReducedMotion) {
      tickMotionCanvases(600);
      return;
    }

    if (!motionRafId) {
      motionRafId = window.requestAnimationFrame(tickMotionCanvases);
    }
  };

  document.querySelectorAll("canvas[data-motion-scene]").forEach((canvas) => {
    if (canvas instanceof HTMLCanvasElement) {
      motionCanvases.set(canvas, {
        scene: canvas.dataset.motionScene || "portfolio-morph",
        active: false,
      });
    }
  });

  const configureAboutTypingAudio = (audio) => {
    audio.loop = true;
    audio.preload = "none";
    audio.volume = 0.9;
    audio.playbackRate = 2;

    if ("preservesPitch" in audio) {
      audio.preservesPitch = false;
    }
    if ("webkitPreservesPitch" in audio) {
      audio.webkitPreservesPitch = false;
    }
  };

  const getSiteAudio = () => {
    if (!(siteAudioToggle instanceof HTMLButtonElement)) {
      return null;
    }

    if (!siteAudio) {
      siteAudio = new Audio(siteAudioUrl);
      siteAudio.preload = "metadata";
      siteAudio.volume = 0.9;
    }

    return siteAudio;
  };

  const getAboutTypingAudio = () => {
    if (!aboutTypingAudio) {
      aboutTypingAudio = new Audio("./assets/audio/soft_tipping.mp3");
      configureAboutTypingAudio(aboutTypingAudio);
    }

    return aboutTypingAudio;
  };

  const assignDeferredSource = (element) => {
    if (!(element instanceof HTMLElement)) {
      return false;
    }

    const nextSrc = element.dataset.src?.trim();
    if (!nextSrc || element.getAttribute("src") === nextSrc) {
      return false;
    }

    element.setAttribute("src", nextSrc);
    return true;
  };

  const hydrateDeferredVideo = (video) => {
    if (!(video instanceof HTMLVideoElement)) {
      return;
    }

    let didUpdateSource = false;
    const poster = video.dataset.poster?.trim();

    if (poster && video.getAttribute("poster") !== poster) {
      video.setAttribute("poster", poster);
    }

    video.querySelectorAll("source[data-src]").forEach((source) => {
      didUpdateSource = assignDeferredSource(source) || didUpdateSource;
    });

    if (didUpdateSource) {
      video.load();
    }
  };

  const hydrateDeferredMedia = (element) => {
    if (element instanceof HTMLVideoElement) {
      hydrateDeferredVideo(element);
      return;
    }

    if (
      element instanceof HTMLImageElement ||
      element instanceof HTMLIFrameElement ||
      element instanceof HTMLSourceElement
    ) {
      assignDeferredSource(element);
    }
  };

  const hydrateGallerySlideMedia = (slide) => {
    if (!(slide instanceof HTMLElement)) {
      return;
    }

    slide.querySelectorAll("[data-lazy-media]").forEach((element) => {
      hydrateDeferredMedia(element);
    });
  };

  const hasLoadedVideoSource = (video) =>
    Boolean(video.currentSrc) ||
    Boolean(video.getAttribute("src")) ||
    [...video.querySelectorAll("source")].some((source) => source.getAttribute("src"));

  const stopVideoPlayback = (video) => {
    if (!(video instanceof HTMLVideoElement)) {
      return;
    }

    if (typeof video.__autoplayRetryTimer === "number") {
      window.clearTimeout(video.__autoplayRetryTimer);
      video.__autoplayRetryTimer = 0;
    }

    video.pause();
    video.currentTime = 0;
  };

  const queueVideoAutoplayRetry = (video, delay = 180) => {
    if (!(video instanceof HTMLVideoElement)) {
      return;
    }

    if (typeof video.__autoplayRetryTimer === "number" && video.__autoplayRetryTimer) {
      window.clearTimeout(video.__autoplayRetryTimer);
    }

    video.__autoplayRetryTimer = window.setTimeout(() => {
      video.__autoplayRetryTimer = 0;
      playVideoIfReady(video, { allowRetry: false });
    }, delay);
  };

  const playVideoIfReady = (video, { allowRetry = true } = {}) => {
    if (!(video instanceof HTMLVideoElement) || !hasLoadedVideoSource(video)) {
      return;
    }

    if (video.readyState === 0) {
      video.load();
    }

    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;

    const retryPlayback = () => {
      if (!allowRetry) {
        return;
      }

      queueVideoAutoplayRetry(video, 220);
    };

    const handleCanPlay = () => {
      video.removeEventListener("loadeddata", handleCanPlay);
      video.removeEventListener("canplay", handleCanPlay);
      retryPlayback();
    };

    if (video.readyState < 2 && allowRetry) {
      video.addEventListener("loadeddata", handleCanPlay, { once: true });
      video.addEventListener("canplay", handleCanPlay, { once: true });
    }

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        retryPlayback();
      });
    }
  };

  const syncGallerySlideState = (slides, activeIndex) => {
    if (!Array.isArray(slides) || !slides.length || !slides[activeIndex]) {
      return;
    }

    slides.forEach((slide, slideIndex) => {
      if (!(slide instanceof HTMLElement)) {
        return;
      }

      const isActive = slideIndex === activeIndex;
      slide.toggleAttribute("data-gallery-active", isActive);

      if (!isActive) {
        slide.querySelectorAll("video").forEach((video) => {
          stopVideoPlayback(video);
        });
      }
    });

    const activeSlide = slides[activeIndex];
    hydrateGallerySlideMedia(activeSlide);
    activeSlide.querySelectorAll("video").forEach((video) => {
      playVideoIfReady(video);
    });

    const currentPanel = projectPanelsByView.get(document.body.dataset.view);
    updateActiveMotionCanvases(currentPanel);
  };

  const syncPanelGalleryMedia = (panel) => {
    if (!(panel instanceof HTMLElement)) {
      return;
    }

    const galleries = new Set([
      ...panel.querySelectorAll("[data-project-gallery]"),
      ...panel.querySelectorAll(".personal-project-card__gallery"),
    ]);

    galleries.forEach((gallery) => {
      if (typeof gallery.__syncActiveMedia === "function") {
        gallery.__syncActiveMedia();
      }
    });
  };

  const hydratePanelMedia = (panel) => {
    if (!(panel instanceof HTMLElement)) {
      return;
    }

    panel.querySelectorAll("[data-lazy-media]").forEach((element) => {
      const slide = element.closest("[data-project-gallery-slide], .personal-project-card__gallery-slide");
      if (slide) {
        return;
      }

      hydrateDeferredMedia(element);
    });

    syncPanelGalleryMedia(panel);
  };

  const schedulePanelAutoplay = (panel) => {
    if (!(panel instanceof HTMLElement)) {
      return;
    }

    const autoplayDelays = [0, 180, 480, 960];

    autoplayDelays.forEach((delay) => {
      window.setTimeout(() => {
        panel.querySelectorAll("video[autoplay]").forEach((video) => {
          const slide = video.closest("[data-project-gallery-slide], .personal-project-card__gallery-slide");
          if (slide instanceof HTMLElement && !slide.hasAttribute("data-gallery-active")) {
            return;
          }

          if (video.readyState === 0 && hasLoadedVideoSource(video)) {
            video.load();
          }

          playVideoIfReady(video);
        });
      }, delay);
    });
  };

  const registerGalleryResize = (callback) => {
    galleryResizeCallbacks.add(callback);
  };

  const initCursorDot = () => {
    if (isTouch || !(cursorDot instanceof HTMLElement)) {
      return;
    }

    document.documentElement.dataset.cursor = "dot";
    document.body.dataset.cursor = "dot";

    const renderCursor = () => {
      cursorFrame = 0;
      cursorDot.style.left = `${cursorX}px`;
      cursorDot.style.top = `${cursorY}px`;
    };

    window.addEventListener("pointermove", (event) => {
      cursorX = event.clientX;
      cursorY = event.clientY;
      cursorDot.classList.add("is-visible");

      if (!cursorFrame) {
        cursorFrame = window.requestAnimationFrame(renderCursor);
      }
    });

    window.addEventListener("pointerleave", () => {
      cursorDot.classList.remove("is-visible");
      document.documentElement.removeAttribute("data-cursor");
      document.body.removeAttribute("data-cursor");
    });

    window.addEventListener("pointerenter", () => {
      document.documentElement.dataset.cursor = "dot";
      document.body.dataset.cursor = "dot";
    });
  };

  const isAboutTypingActive = () =>
    Boolean(aboutTypingHost?.classList.contains("is-typing") && !aboutTypingHost.classList.contains("is-revealed"));

  const clearAboutTyping = () => {
    aboutTypingTimers.forEach((timerId) => window.clearTimeout(timerId));
    aboutTypingTimers = [];

    if (aboutTypingAudio) {
      aboutTypingAudio.pause();
      aboutTypingAudio.currentTime = 0;
    }

    if (!aboutTypingHost) {
      return;
    }

    aboutTypingHost.classList.remove("is-typing");
    aboutTypingHost.classList.remove("is-revealed");
    aboutTypingHost.textContent = "";
  };

  const revealAboutTyping = () => {
    if (!isAboutTypingActive()) {
      return;
    }

    aboutTypingTimers.forEach((timerId) => window.clearTimeout(timerId));
    aboutTypingTimers = [];

    if (aboutTypingAudio) {
      aboutTypingAudio.pause();
      aboutTypingAudio.currentTime = 0;
    }

    if (!aboutTypingHost) {
      return;
    }

    aboutTypingHost.classList.remove("is-typing");
    aboutTypingHost.classList.add("is-revealed");
  };

  const startAboutTypingSound = async (totalDurationMs) => {
    await unlockAudio();
    const typingAudio = getAboutTypingAudio();

    if (!typingAudio) {
      return;
    }

    typingAudio.pause();
    typingAudio.currentTime = 0;
    typingAudio.play().catch(() => {});

    const stopId = window.setTimeout(() => {
      typingAudio.pause();
      typingAudio.currentTime = 0;
    }, totalDurationMs + 120);

    aboutTypingTimers.push(stopId);
  };

  const createAboutMeasureProbe = (paragraphClassName) => {
    if (!aboutTypingHost) {
      return null;
    }

    const paragraph = document.createElement("p");
    paragraph.className = paragraphClassName;
    paragraph.style.position = "absolute";
    paragraph.style.visibility = "hidden";
    paragraph.style.pointerEvents = "none";
    paragraph.style.inset = "0 auto auto -9999px";
    paragraph.style.width = `${Math.floor(aboutTypingHost.getBoundingClientRect().width)}px`;
    paragraph.style.maxWidth = "none";
    paragraph.style.margin = "0";

    const line = document.createElement("span");
    const styles = window.getComputedStyle(paragraph);
    line.style.display = "inline-block";
    line.style.whiteSpace = "nowrap";
    line.style.font = styles.font;
    line.style.letterSpacing = styles.letterSpacing;
    line.style.textTransform = styles.textTransform;

    paragraph.append(line);
    document.body.append(paragraph);
    return { paragraph, line };
  };

  const splitAboutParagraphIntoLines = (text, paragraphClassName) => {
    if (!aboutTypingHost) {
      return [];
    }

    const normalized = text.replace(/\s+/g, " ").trim();
    if (!normalized) {
      return [];
    }

    const maxWidth = Math.floor(aboutTypingHost.getBoundingClientRect().width);
    if (!maxWidth) {
      return [normalized];
    }

    const probe = createAboutMeasureProbe(paragraphClassName);
    if (!probe) {
      return [normalized];
    }

    const words = normalized.split(" ");
    const lines = [];
    let currentLine = "";

    words.forEach((word) => {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      probe.line.textContent = candidate;

      if (currentLine && probe.line.getBoundingClientRect().width > maxWidth) {
        lines.push(currentLine);
        currentLine = word;
        return;
      }

      currentLine = candidate;
    });

    if (currentLine) {
      lines.push(currentLine);
    }

    probe.paragraph.remove();
    return lines;
  };

  const renderAboutTyping = () => {
    if (!aboutTypingHost || !(aboutTypingTemplate instanceof HTMLTemplateElement)) {
      return;
    }

    if (!aboutTypingHost.getBoundingClientRect().width) {
      aboutTypingTimers.push(window.setTimeout(renderAboutTyping, 60));
      return;
    }

    clearAboutTyping();
    const sourceParagraphs = [...aboutTypingTemplate.content.querySelectorAll(".about-screen__paragraph")];
    const paragraphGapMs = 280;
    let totalDurationMs = 0;

    sourceParagraphs.forEach((sourceParagraph) => {
      const paragraph = document.createElement("p");
      paragraph.className = sourceParagraph.className;
      const text = (sourceParagraph.textContent ?? "").trim();
      const lines = splitAboutParagraphIntoLines(text, sourceParagraph.className);
      aboutTypingHost.append(paragraph);

      const probe = createAboutMeasureProbe(sourceParagraph.className);
      const sourceLinks = [...sourceParagraph.querySelectorAll("a")];

      lines.forEach((lineText) => {
        const line = document.createElement("span");
        line.className = "about-screen__type-line";

        const lineLinks = sourceLinks
          .filter((a) => lineText.includes(a.textContent.trim()))
          .sort((a, b) => lineText.indexOf(a.textContent.trim()) - lineText.indexOf(b.textContent.trim()));

        if (lineLinks.length > 0) {
          let remaining = lineText;
          lineLinks.forEach((matchedLink) => {
            const linkText = matchedLink.textContent.trim();
            const idx = remaining.indexOf(linkText);
            if (idx === -1) return;
            if (idx > 0) line.append(document.createTextNode(remaining.slice(0, idx)));
            const a = document.createElement("a");
            a.href = matchedLink.href;
            if (matchedLink.target) a.target = matchedLink.target;
            if (matchedLink.rel) a.rel = matchedLink.rel;
            [...matchedLink.attributes]
              .filter((attr) => attr.name.startsWith("data-"))
              .forEach((attr) => a.setAttribute(attr.name, attr.value));
            a.textContent = linkText;
            line.append(a);
            remaining = remaining.slice(idx + linkText.length);
          });
          if (remaining) line.append(document.createTextNode(remaining));
        } else {
          line.textContent = lineText;
        }

        if (probe) {
          probe.line.textContent = lineText;
          line.style.setProperty("--target-width", `${Math.ceil(probe.line.getBoundingClientRect().width + 8)}px`);
        }

        const chars = Math.max(1, [...lineText].length);
        const duration = Math.max(0.62, chars * 0.028);
        line.style.setProperty("--chars", String(chars));
        line.style.setProperty("--duration", `${duration}s`);
        paragraph.append(line);
        totalDurationMs += duration * 1000 + 72;
      });

      probe?.paragraph.remove();
      totalDurationMs += paragraphGapMs;
    });

    if (prefersReducedMotion) {
      aboutTypingHost.classList.add("is-revealed");
      return;
    }

    aboutTypingHost.classList.add("is-typing");
    void startAboutTypingSound(totalDurationMs);

    let delay = 0.14;
    const lines = [...aboutTypingHost.querySelectorAll(".about-screen__type-line")];
    lines.forEach((line) => {
      const duration = Number.parseFloat(line.style.getPropertyValue("--duration")) || 0.8;
      const paragraph = line.parentElement;
      const isLastInParagraph = paragraph?.lastElementChild === line;

      line.style.setProperty("--delay", `${delay}s`);
      delay += duration + (isLastInParagraph ? 0.34 : 0.08);
    });

    const ensureVisibleId = window.setTimeout(() => {
      if (!aboutTypingHost.textContent?.trim()) {
        revealAboutTyping();
      }
    }, 420);

    const forceRevealId = window.setTimeout(() => {
      if (aboutTypingHost.classList.contains("is-typing")) {
        revealAboutTyping();
      }
    }, Math.ceil(delay * 1000) + 600);

    aboutTypingTimers.push(ensureVisibleId, forceRevealId);
  };

  const syncAboutTyping = (view) => {
    if (!aboutTypingHost) {
      return;
    }

    if (view === "about") {
      renderAboutTyping();
      aboutTypingTimers.push(
        window.setTimeout(() => {
          if (!aboutTypingHost.textContent?.trim()) {
            renderAboutTyping();
          }
        }, 180)
      );
      return;
    }

    clearAboutTyping();
  };

  window.addEventListener("resize", () => {
    galleryResizeCallbacks.forEach((callback) => {
      callback();
    });

    if (document.body.dataset.view !== "about") {
      return;
    }

    window.clearTimeout(aboutResizeTimer);
    aboutResizeTimer = window.setTimeout(() => {
      renderAboutTyping();
    }, 120);
  });

  document.addEventListener("pointerdown", () => {
    if (document.body.dataset.view !== "about") {
      return;
    }

    revealAboutTyping();
  });

  if (aboutTypingHost) {
    aboutTypingHost.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-view-toggle]");
      if (!a) return;
      e.preventDefault();
      e.stopPropagation();
      viewToggles.find((t) => t.dataset.viewToggle === a.dataset.viewToggle)?.click();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (document.body.dataset.view !== "about" || event.code !== "Space") {
      return;
    }

    if (!isAboutTypingActive()) {
      return;
    }

    event.preventDefault();
    revealAboutTyping();
  });

  const setSiteAudioExpanded = (expanded) => {
    if (!siteSwitcher) {
      return;
    }

    siteSwitcher.classList.toggle("is-audio-expanded", expanded);
  };

  const setSiteAudioPlaying = (playing) => {
    if (!siteSwitcher || !(siteAudioToggle instanceof HTMLButtonElement)) {
      return;
    }

    siteSwitcher.classList.toggle("is-audio-playing", playing);
    siteAudioToggle.setAttribute("aria-pressed", String(playing));
    siteAudioToggle.setAttribute("aria-label", playing ? "Pause soundtrack" : "Play soundtrack");
  };

  const updateSiteAudioProgress = () => {
    if (!siteAudioProgressFill) {
      return;
    }

    if (!siteAudio) {
      siteAudioProgressFill.style.transform = "scaleX(0)";
      return;
    }

    const progress =
      Number.isFinite(siteAudio.duration) && siteAudio.duration > 0
        ? Math.min(1, Math.max(0, siteAudio.currentTime / siteAudio.duration))
        : 0;

    siteAudioProgressFill.style.transform = `scaleX(${progress})`;
  };

  const seekSiteAudio = (clientX) => {
    if (!siteAudio || !siteAudioProgressTrack) {
      return;
    }

    if (!Number.isFinite(siteAudio.duration) || siteAudio.duration <= 0) {
      return;
    }

    const bounds = siteAudioProgressTrack.getBoundingClientRect();
    if (!bounds.width) {
      return;
    }

    const ratio = Math.min(1, Math.max(0, (clientX - bounds.left) / bounds.width));
    siteAudio.currentTime = ratio * siteAudio.duration;
    updateSiteAudioProgress();
  };

  const stopSiteAudio = ({ collapse = false, reset = false } = {}) => {
    if (siteAudio) {
      siteAudio.pause();

      if (reset) {
        siteAudio.currentTime = 0;
      }
    }

    setSiteAudioPlaying(false);
    updateSiteAudioProgress();

    if (collapse) {
      setSiteAudioExpanded(false);
    }
  };

  const bindSiteAudioEvents = () => {
    const audio = getSiteAudio();

    if (!audio || siteAudioEventsBound) {
      return;
    }

    audio.addEventListener("loadedmetadata", updateSiteAudioProgress);
    audio.addEventListener("durationchange", updateSiteAudioProgress);
    audio.addEventListener("timeupdate", updateSiteAudioProgress);
    audio.addEventListener("play", () => {
      setSiteAudioExpanded(true);
      setSiteAudioPlaying(true);
    });
    audio.addEventListener("pause", () => {
      setSiteAudioPlaying(false);
    });
    audio.addEventListener("ended", () => {
      audio.currentTime = 0;
      setSiteAudioPlaying(false);
      updateSiteAudioProgress();
    });

    siteAudioEventsBound = true;
  };

  const getAudioContext = () => {
    if (audioContext) {
      return audioContext;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return null;
    }

    audioContext = new AudioContextClass();
    return audioContext;
  };

  const unlockAudio = async () => {
    const context = getAudioContext();
    if (!context) {
      return null;
    }

    if (context.state === "suspended") {
      try {
        await context.resume();
      } catch {
        return context;
      }
    }

    return context;
  };

  const sfxCache = new Map();

  const getSfx = (path) => {
    if (!sfxCache.has(path)) {
      const audio = new Audio(path);
      audio.preload = "none";
      sfxCache.set(path, audio);
    }
    return sfxCache.get(path);
  };

  const playSfx = async (path, volume = 0.85) => {
    await unlockAudio();
    const audio = getSfx(path);
    if (!audio) return;
    audio.volume = volume;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  };

  const playHoverTone = async (type) => {
    const now = performance.now();
    const isSwitcher = type === "switcher";
    const lastPlayedAt = isSwitcher ? lastSwitcherSoundAt : lastDockSoundAt;
    const minGap = isSwitcher ? 110 : 85;

    if (now - lastPlayedAt < minGap) {
      return;
    }

    const context = await unlockAudio();
    if (!context || context.state !== "running") {
      return;
    }

    if (isSwitcher) {
      lastSwitcherSoundAt = now;
    } else {
      lastDockSoundAt = now;
    }

    if (isSwitcher) {
      const startAt = context.currentTime + 0.005;
      const gainNode = context.createGain();
      const oscillator = context.createOscillator();
      const overtone = context.createOscillator();
      const filter = context.createBiquadFilter();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(780, startAt);
      oscillator.frequency.exponentialRampToValueAtTime(980, startAt + 0.09);

      overtone.type = "sine";
      overtone.frequency.setValueAtTime(1160, startAt);
      overtone.frequency.exponentialRampToValueAtTime(1460, startAt + 0.08);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2400, startAt);
      filter.Q.value = 0.45;

      gainNode.gain.setValueAtTime(0.0001, startAt);
      gainNode.gain.exponentialRampToValueAtTime(0.028, startAt + 0.012);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.15);

      oscillator.connect(filter);
      overtone.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(context.destination);

      oscillator.start(startAt);
      overtone.start(startAt);
      oscillator.stop(startAt + 0.16);
      overtone.stop(startAt + 0.12);
    } else {
      lastDockClickIdx = 1 - lastDockClickIdx;
      const idx = lastDockClickIdx;
      const paths = ["./assets/audio/click-002.mp3", "./assets/audio/click-003.mp3"];
      if (!dockClickBuffers[idx]) {
        try {
          const resp = await fetch(paths[idx]);
          const arr = await resp.arrayBuffer();
          dockClickBuffers[idx] = await context.decodeAudioData(arr);
        } catch {
          return;
        }
      }
      const buffer = dockClickBuffers[idx];
      if (!buffer) return;
      const src = context.createBufferSource();
      src.buffer = buffer;
      const gain = context.createGain();
      gain.gain.value = 0.7;
      src.connect(gain);
      gain.connect(context.destination);
      src.start();
    }
  };

  ["pointerdown", "keydown", "touchstart"].forEach((eventName) => {
    window.addEventListener(eventName, unlockAudio, { passive: true });
  });

  const initProjectTransition = () => {
    const PROJECT_META = Object.freeze({
      fullstack: {
        eyebrow: "Selected work",
        title: "Full-Stack",
        lede: "Production web platforms built with React, Next.js, TypeScript, and fast backend APIs.",
      },
      cloud: {
        eyebrow: "Selected work",
        title: "Cloud & Realtime",
        lede: "GPU inference autoscaling, edge caching, and low-latency streaming services.",
      },
      opensource: {
        eyebrow: "Selected work",
        title: "Open Source",
        lede: "Modular developer SDKs, CLI templates, and typed AI tooling.",
      },
      architecture: {
        eyebrow: "Selected work",
        title: "System Design",
        lede: "Resilient event-driven architectures, hybrid vector indexes, and distributed task pipelines.",
      },
      playground: {
        eyebrow: "Selected work",
        title: "3D & Motion",
        lede: "Interactive WebGL experiments, GSAP choreography, and physics-driven UI.",
      },
      aiml: {
        eyebrow: "Selected work",
        title: "AI & ML Systems",
        lede: "Computer vision, transformer forecasting, and semantic search & reranking pipelines.",
      },
      genai: {
        eyebrow: "Selected work",
        title: "Gen AI & Agents",
        lede: "Agentic RAG copilots, multi-agent orchestrators, multimodal voice/vision apps, and LLM evals.",
      },
      resume: {
        eyebrow: "Curriculum Vitae",
        title: "Resume",
        lede: "Software engineering, full-stack web architecture, and applied AI/ML/GenAI experience.",
      },
    });

    const SHAPES = Object.freeze({
      collapsed: "M 0 100 V 100 Q 50 100 100 100 V 100 z",
      crest: "M 0 100 V 50 Q 50 0 100 50 V 100 z",
      covered: "M 0 100 V 0 Q 50 0 100 0 V 100 z",
    });

    const FILLS = Object.freeze({
      glass: "rgba(255, 255, 255, 0.88)",
      glassDark: "rgba(18, 17, 16, 0.88)",
      white: "#ffffff",
      tints: {
        fullstack: { light: "#BDBAB4", dark: "#5F5D5A" },
        cloud: { light: "#E8B86D", dark: "#745C37" },
        opensource: { light: "#B4C9DF", dark: "#5A6570" },
        architecture: { light: "#D4867D", dark: "#6A433F" },
        playground: { light: "#C9A86A", dark: "#655435" },
        aiml: { light: "#8FB89A", dark: "#485C4D" },
        genai: { light: "#D4AF8F", dark: "#6B5D4F" },
        resume: { light: "#C4C9D1", dark: "#4A505A" },
      },
    });

    const getGlassFill = () =>
      document.body.dataset.theme === "dark" ? FILLS.glassDark : FILLS.glass;

    const TRANSITION = Object.freeze({
      openExpand: 0.95,
      openCover: 0.95,
      coveredHold: 0.22,
      fadeOut: 1.65,
      closeCollapse: 0.9,
      closeReset: 0.95,
    });

    const validViews = new Set(["home", "about", ...Object.keys(PROJECT_META)]);
    let currentView = validViews.has(document.body.dataset.view) ? document.body.dataset.view : "home";
    let isAnimating = false;
    const blurState = { blur: 0, sat: 1 };

    const applyOverlayBlur = () => {
      const value = `blur(${blurState.blur.toFixed(2)}px) saturate(${blurState.sat.toFixed(3)})`;
      pageTransition.style.backdropFilter = value;
      pageTransition.style.webkitBackdropFilter = value;
    };

    const getProjectTransitionFill = (view) => {
      const tint = FILLS.tints[view];
      if (!tint) return getGlassFill();
      return document.body.dataset.theme === "dark" ? tint.dark : tint.light;
    };

    const setOverlayFill = (mode) => {
      if (!pageTransitionPath) return;
      const fill = mode === "white" ? FILLS.white : getGlassFill();
      window.gsap.set(pageTransitionPath, { fill, stroke: fill });
    };

    const setOverlayShape = (shape) => {
      if (pageTransitionPath) {
        window.gsap.set(pageTransitionPath, { attr: { d: shape } });
      }
    };

    const setOverlayVisibility = (isVisible) => {
      pageTransition.classList.toggle("is-active", isVisible);
      window.gsap.set(pageTransition, { autoAlpha: isVisible ? 1 : 0 });
    };

    const resetOverlay = () => {
      window.gsap.killTweensOf(blurState);
      blurState.blur = 0;
      blurState.sat = 1;
      applyOverlayBlur();
      setOverlayVisibility(false);
      setOverlayShape(SHAPES.collapsed);
      setOverlayFill("glass");
      if (pageTransitionPath) {
        window.gsap.set(pageTransitionPath, { autoAlpha: 1 });
      }
    };

    const syncProjectContent = (view) => {
      const project = PROJECT_META[view];
      if (!project) return;
      if (projectTitle) projectTitle.textContent = project.title;
      if (projectEyebrow) projectEyebrow.textContent = project.eyebrow;
      if (projectLede) projectLede.textContent = project.lede;
    };

    const syncProjectMedia = (view) => {
      projectPanelsByView.forEach((panel, panelView) => {
        if (!(panel instanceof HTMLElement) || panelView === view) {
          return;
        }
        panel.querySelectorAll("video").forEach((video) => {
          stopVideoPlayback(video);
        });
      });

      const activePanel = projectPanelsByView.get(view);
      updateActiveMotionCanvases(activePanel);

      if (!(activePanel instanceof HTMLElement)) {
        return;
      }

      activePanel.querySelectorAll("video").forEach((video) => {
        const slide = video.closest("[data-project-gallery-slide], .personal-project-card__gallery-slide");
        if (slide instanceof HTMLElement && !slide.hasAttribute("data-gallery-active")) {
          return;
        }
        playVideoIfReady(video);
      });
    };

    const syncProjectPanels = (view) => {
      const isHome = view === "home";
      const isAbout = view === "about";
      const isCaseStudy = Object.hasOwn(PROJECT_META, view);

      if (projectScreen) {
        if (isHome) {
          projectScreen.removeAttribute("data-layout");
        } else {
          projectScreen.dataset.layout = isCaseStudy ? "case-study" : isAbout ? "about" : "generic";
        }
      }

      if (genericProjectPanel) {
        genericProjectPanel.hidden = isHome || isCaseStudy || isAbout;
      }

      projectPanelsByView.forEach((panel, panelView) => {
        if (!(panel instanceof HTMLElement)) {
          return;
        }
        const isCurrent = panelView === view;
        panel.hidden = !isCurrent;
        panel.toggleAttribute("inert", !isCurrent);
      });
    };

    const syncActiveToggle = (view) => {
      viewToggles.forEach((toggle) => {
        if (!(toggle instanceof HTMLElement)) {
          return;
        }

        if (toggle.dataset.viewToggle === view && view !== "home") {
          toggle.setAttribute("aria-current", "page");
          return;
        }

        toggle.removeAttribute("aria-current");
      });

      if (aboutToggle instanceof HTMLButtonElement && aboutToggleLabel instanceof HTMLElement) {
        const isAboutView = view === "about";
        aboutToggleLabel.textContent = isAboutView ? "back" : "about";
        aboutToggle.setAttribute("aria-label", isAboutView ? "Back to home" : "Open about");
      }
    };

    const applyView = (view) => {
      if (!validViews.has(view)) {
        return;
      }

      if (projectScreen) {
        projectScreen.scrollTop = 0;
      }
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });

      currentView = view;
      document.body.dataset.view = view;
      document.body.dataset.project = view === "home" ? "" : view;

      if (view !== "home" && view !== "about") {
        stopSiteAudio({ collapse: true });
      }

      if (projectScreen) {
        projectScreen.setAttribute("aria-hidden", String(view === "home"));
        projectScreen.dataset.project = view === "home" ? "" : view;
      }

      syncProjectContent(view);
      syncProjectPanels(view);
      hydratePanelMedia(projectPanelsByView.get(view));
      syncProjectMedia(view);
      syncAboutTyping(view);
      if (view === "resume") {
        void syncResumeView();
      }
      syncActiveToggle(view);
      const activePanel = projectPanelsByView.get(view);
      schedulePanelAutoplay(activePanel);
    };

    const resolveNextView = (targetView) => {
      if (!targetView || !validViews.has(targetView)) {
        return null;
      }

      if (targetView === "home") {
        return currentView === "home" ? null : "home";
      }

      return targetView === currentView ? "home" : targetView;
    };

    const directViewChange = (nextView) => {
      if (!nextView || nextView === currentView) {
        return;
      }
      applyView(nextView);
    };

    applyView(currentView);

    if (
      !pageTransition ||
      !pageTransitionPath ||
      typeof window.gsap === "undefined" ||
      typeof window.MorphSVGPlugin === "undefined"
    ) {
      viewToggles.forEach((toggle) => {
        toggle.addEventListener("click", (event) => {
          event.preventDefault();
          directViewChange(resolveNextView(toggle.dataset.viewToggle));
        });
      });

      window.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && currentView !== "home") {
          applyView("home");
        }
      });

      return;
    }

    window.gsap.registerPlugin(window.MorphSVGPlugin);
    window.gsap.set(pageTransition, { autoAlpha: 0 });
    setOverlayShape(SHAPES.collapsed);
    setOverlayFill("glass");

    const animateOpen = (targetView) => {
      if (isAnimating || currentView === targetView || !PROJECT_META[targetView]) {
        return;
      }

      const transitionFill = getProjectTransitionFill(targetView);

      isAnimating = true;
      window.gsap.killTweensOf(pageTransition);
      window.gsap.killTweensOf(pageTransitionPath);
      window.gsap.killTweensOf(blurState);
      blurState.blur = 0;
      blurState.sat = 1;
      applyOverlayBlur();

      pageTransition.classList.add("is-active");
      window.gsap.set(pageTransition, { autoAlpha: 0 });
      window.gsap.set(pageTransitionPath, {
        attr: { d: SHAPES.collapsed },
        fill: transitionFill,
        stroke: transitionFill,
        autoAlpha: 1,
      });

      window.gsap
        .timeline({
          defaults: { overwrite: "auto" },
          onComplete: () => {
            resetOverlay();
            isAnimating = false;
          },
        })
        .to(
          pageTransition,
          {
            autoAlpha: 1,
            duration: 0.65,
            ease: "sine.inOut",
          },
          0
        )
        .to(
          blurState,
          {
            blur: 20,
            sat: 1.45,
            duration: TRANSITION.openExpand + TRANSITION.openCover,
            ease: "sine.inOut",
            onUpdate: applyOverlayBlur,
          },
          0
        )
        .to(
          pageTransitionPath,
          {
            duration: TRANSITION.openExpand,
            morphSVG: SHAPES.crest,
            ease: "sine.in",
          },
          0
        )
        .to(
          pageTransitionPath,
          {
            duration: TRANSITION.openCover,
            morphSVG: SHAPES.covered,
            ease: "sine.out",
          },
          TRANSITION.openExpand
        )
        .add(() => {
          applyView(targetView);
        })
        .add(() => {
          schedulePanelAutoplay(projectPanelsByView.get(targetView));
        })
        .to(
          blurState,
          {
            blur: 0,
            sat: 1,
            delay: TRANSITION.coveredHold,
            duration: TRANSITION.fadeOut * 0.9,
            ease: "power1.out",
            onUpdate: applyOverlayBlur,
          }
        )
        .to(
          pageTransition,
          {
            autoAlpha: 0,
            delay: TRANSITION.coveredHold,
            duration: TRANSITION.fadeOut,
            ease: "power1.out",
          },
          "<"
        );
    };

    const animateClose = () => {
      if (isAnimating || currentView === "home") {
        return;
      }

      const closingView = currentView;
      const transitionFill = getProjectTransitionFill(closingView);

      isAnimating = true;
      window.gsap.killTweensOf(pageTransition);
      window.gsap.killTweensOf(pageTransitionPath);
      window.gsap.killTweensOf(blurState);
      blurState.blur = 18;
      blurState.sat = 1.4;
      applyOverlayBlur();

      applyView("home");
      setOverlayVisibility(true);
      setOverlayShape(SHAPES.covered);
      window.gsap.set(pageTransitionPath, { fill: transitionFill, stroke: transitionFill });

      window.gsap
        .timeline({
          defaults: { overwrite: "auto" },
          onComplete: () => {
            resetOverlay();
            isAnimating = false;
          },
        })
        .to(
          blurState,
          {
            blur: 0,
            sat: 1,
            duration: TRANSITION.closeCollapse + TRANSITION.closeReset,
            ease: "sine.inOut",
            onUpdate: applyOverlayBlur,
          },
          0
        )
        .to(
          pageTransitionPath,
          {
            duration: TRANSITION.closeCollapse,
            morphSVG: SHAPES.crest,
            ease: "sine.in",
          },
          0
        )
        .to(
          pageTransitionPath,
          {
            duration: TRANSITION.closeReset,
            morphSVG: SHAPES.collapsed,
            ease: "sine.out",
          },
          TRANSITION.closeCollapse
        )
        .to(
          pageTransition,
          {
            autoAlpha: 0,
            duration: 0.65,
            ease: "sine.out",
          },
          `-=${0.55}`
        );
    };

    const transitionToView = (nextView) => {
      if (isAnimating) {
        if (nextView && nextView !== currentView) {
          window.gsap.killTweensOf(pageTransitionPath);
          window.gsap.killTweensOf(pageTransition);
          isAnimating = false;
          resetOverlay();
          directViewChange(nextView);
        }
        return;
      }

      if (!nextView || nextView === currentView) {
        return;
      }

      const nextIsProject = Object.hasOwn(PROJECT_META, nextView);
      const currentIsProject = Object.hasOwn(PROJECT_META, currentView);

      if (nextView === "home") {
        if (currentIsProject) {
          haptic.trigger("light");
          animateClose();
          return;
        }

        haptic.trigger("light");
        directViewChange("home");
        return;
      }

      if (nextIsProject) {
        haptic.trigger("medium");
        animateOpen(nextView);
        return;
      }

      haptic.trigger("medium");
      directViewChange(nextView);
    };

    viewToggles.forEach((toggle) => {
      toggle.addEventListener("click", (event) => {
        event.preventDefault();

        const nextView = resolveNextView(toggle.dataset.viewToggle);
        if (!nextView) {
          return;
        }

        if (prefersReducedMotion) {
          directViewChange(nextView);
          return;
        }

        transitionToView(nextView);
      });
    });

    window.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || currentView === "home") {
        return;
      }

      if (prefersReducedMotion || !Object.hasOwn(PROJECT_META, currentView)) {
        haptic.trigger("light");
        applyView("home");
        return;
      }

      haptic.trigger("light");
      animateClose();
    });
  };

  const initWordsStagger = () => {
    staggerTexts.forEach((element) => {
      const text = (element.textContent ?? "").trim();
      const delay = Number(element.dataset.delay || 0);
      const stagger = Number(element.dataset.stagger || 100);
      const duration = Number(element.dataset.duration || 500);
      const words = text.split(/\s+/).filter(Boolean);

      element.setAttribute("aria-label", text);
      element.textContent = "";

      words.forEach((word, index) => {
        const span = document.createElement("span");
        span.className = "words-stagger__word";
        span.textContent = word;
        span.style.transitionDuration = `${duration}ms`;
        element.appendChild(span);

        if (prefersReducedMotion) {
          span.classList.add("is-visible");
          return;
        }

        window.setTimeout(() => {
          span.classList.add("is-visible");
        }, delay + index * stagger);
      });
    });
  };

  const initHeroSkillBurst = () => {
    if (
      !hero ||
      !(stackBurstTrigger instanceof HTMLElement) ||
      !(skillBurstLayer instanceof HTMLElement) ||
      typeof window.gsap === "undefined"
    ) {
      return;
    }

    const SKILL_LABELS = [
      "Gen AI & LLMs",
      "RAG Systems",
      "PyTorch",
      "AI Agents",
      "React & Next.js",
      "TypeScript",
      "FastAPI",
      "Node.js",
      "Vector DBs",
      "MLOps",
      "GSAP & WebGL",
      "System Design",
    ];

    const PALETTE = [
      { bg: "rgba(255, 224, 230, 0.86)", ink: "#8b3354", shadow: "rgba(139, 51, 84, 0.14)" },
      { bg: "rgba(228, 231, 255, 0.86)", ink: "#4650b8", shadow: "rgba(70, 80, 184, 0.16)" },
      { bg: "rgba(220, 246, 255, 0.88)", ink: "#1d6e8e", shadow: "rgba(29, 110, 142, 0.15)" },
      { bg: "rgba(232, 245, 224, 0.88)", ink: "#4b7b3a", shadow: "rgba(75, 123, 58, 0.14)" },
      { bg: "rgba(255, 238, 213, 0.9)", ink: "#94642b", shadow: "rgba(148, 100, 43, 0.14)" },
      { bg: "rgba(237, 230, 248, 0.88)", ink: "#6a4a94", shadow: "rgba(106, 74, 148, 0.15)" },
    ];

    const BURST_CONFIG = {
      startScale: 0.56,
      mobileOrbit: {
        riseDuration: 0.44,
        floatDuration: 0.82,
        fadeDuration: 0.28,
        holdDelay: 1.68,
        delayStep: 0.028,
        driftX: 8,
        driftY: 10,
        entryScale: 0.72,
        exitScale: 0.94,
      },
    };

    const DESKTOP_ORBIT_CONFIG = {
      riseDuration: 0.72,
      floatDuration: 1.42,
      fadeDuration: 0.28,
      holdDelay: 1.88,
      delayStep: 0.052,
      driftX: 10,
      driftY: 12,
      entryScale: 0.78,
      exitScale: 0.96,
    };

    let activeBurstTimeline = null;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    const clearBurst = () => {
      if (activeBurstTimeline) {
        activeBurstTimeline.kill();
        activeBurstTimeline = null;
      }

      skillBurstLayer.textContent = "";
      stackBurstTrigger.classList.remove("is-bursting");
    };

    const createSkillPill = (label, index) => {
      const pill = document.createElement("span");
      const theme = PALETTE[index % PALETTE.length];
      pill.className = "hero__skill-pill";
      pill.textContent = label;
      pill.style.setProperty("--skill-pill-bg", theme.bg);
      pill.style.setProperty("--skill-pill-ink", theme.ink);
      pill.style.setProperty("--skill-pill-shadow", theme.shadow);
      return pill;
    };

    const getDesktopOrbitTargets = () => {
      const titleRect = heroTitle?.getBoundingClientRect();
      const containerRect = skillBurstLayer.getBoundingClientRect();

      if (!titleRect) {
        return [];
      }

      const left = titleRect.left - containerRect.left;
      const right = titleRect.right - containerRect.left;
      const top = titleRect.top - containerRect.top;
      const bottom = titleRect.bottom - containerRect.top;
      const centerX = left + titleRect.width / 2;

      return [
        { x: left - 216, y: top - 54, rotation: -14 },
        { x: left - 118, y: top + 4, rotation: -10 },
        { x: left - 182, y: bottom + 34, rotation: -12 },
        { x: centerX - 156, y: top - 112, rotation: -8 },
        { x: centerX - 48, y: top - 72, rotation: -3 },
        { x: centerX + 48, y: top - 72, rotation: 3 },
        { x: centerX + 156, y: top - 112, rotation: 8 },
        { x: right + 118, y: top + 4, rotation: 10 },
        { x: right + 216, y: top - 54, rotation: 14 },
        { x: right + 182, y: bottom + 34, rotation: 12 },
        { x: centerX - 122, y: bottom + 78, rotation: -6 },
        { x: centerX + 122, y: bottom + 78, rotation: 6 },
      ];
    };

    const getMobileOrbitTargets = (titleRect, containerRect) => {
      const left = titleRect.left - containerRect.left;
      const right = titleRect.right - containerRect.left;
      const top = titleRect.top - containerRect.top;
      const bottom = titleRect.bottom - containerRect.top;
      const centerX = left + titleRect.width / 2;
      const marginX = 52;
      const minX = marginX;
      const maxX = Math.max(marginX, containerRect.width - marginX);
      const minY = Math.max(110, top - 8);

      const targets = [
        { x: left - 34, y: top + 6, rotation: -12 },
        { x: right + 34, y: top + 6, rotation: 12 },
        { x: left - 54, y: top + titleRect.height * 0.42, rotation: -10 },
        { x: right + 54, y: top + titleRect.height * 0.42, rotation: 10 },
        { x: left - 28, y: bottom - 8, rotation: -8 },
        { x: right + 28, y: bottom - 8, rotation: 8 },
        { x: centerX - 114, y: top + 30, rotation: -9 },
        { x: centerX + 114, y: top + 30, rotation: 9 },
        { x: centerX - 78, y: bottom + 20, rotation: -6 },
        { x: centerX + 78, y: bottom + 20, rotation: 6 },
        { x: centerX - 34, y: bottom + 34, rotation: -3 },
        { x: centerX + 34, y: bottom + 34, rotation: 3 },
      ];

      return targets.map((target) => ({
        x: clamp(target.x, minX, maxX),
        y: Math.max(minY, target.y),
        rotation: target.rotation,
      }));
    };

    const launchBurst = () => {
      if (document.body.dataset.view !== "home") {
        return;
      }

      void playSfx("./assets/audio/maximize-006.mp3");
      clearBurst();
      window.gsap.killTweensOf(stackBurstTrigger);
      window.gsap.fromTo(
        stackBurstTrigger,
        { scale: 1, y: 0 },
        {
          keyframes: [
            { scale: 1.08, y: -2, duration: 0.14, ease: "power2.out" },
            { scale: 0.98, y: 1, duration: 0.12, ease: "power1.inOut" },
            { scale: 1, y: 0, duration: 0.18, ease: "power2.out" },
          ],
        }
      );

      const containerRect = skillBurstLayer.getBoundingClientRect();
      const triggerRect = stackBurstTrigger.getBoundingClientRect();
      const startX = triggerRect.left - containerRect.left + triggerRect.width / 2;
      const startY = triggerRect.top - containerRect.top + triggerRect.height / 2;
      const isMobileViewport = window.matchMedia("(max-width: 640px)").matches;

      const orbitTargets = isMobileViewport && heroTitle instanceof HTMLElement
        ? getMobileOrbitTargets(heroTitle.getBoundingClientRect(), containerRect)
        : getDesktopOrbitTargets();
      const orbitConfig = isMobileViewport ? BURST_CONFIG.mobileOrbit : DESKTOP_ORBIT_CONFIG;

      if (!orbitTargets.length) {
        return;
      }

      activeBurstTimeline = window.gsap.timeline({
        defaults: { overwrite: "auto" },
        onComplete: () => {
          clearBurst();
        },
      });

      SKILL_LABELS.forEach((label, index) => {
        const pill = createSkillPill(label, index);
        const target = orbitTargets[index % orbitTargets.length];
        const driftDirection = index % 2 === 0 ? -1 : 1;
        const driftX = driftDirection * (orbitConfig.driftX + (index % 3) * 2);
        const driftY = ((index % 4) - 1.5) * orbitConfig.driftY * 0.28;
        const delay = index * orbitConfig.delayStep;

        skillBurstLayer.appendChild(pill);

        window.gsap.set(pill, {
          x: startX,
          y: startY,
          xPercent: -50,
          yPercent: -50,
          scale: BURST_CONFIG.startScale,
          rotation: 0,
          opacity: 0,
        });

        activeBurstTimeline.to(
          pill,
          {
            x: target.x,
            y: target.y,
            rotation: target.rotation,
            opacity: 1,
            scale: prefersReducedMotion ? orbitConfig.exitScale : orbitConfig.entryScale,
            duration: prefersReducedMotion ? 0.01 : orbitConfig.riseDuration,
            ease: "power3.out",
          },
          delay
        );

        activeBurstTimeline.to(
          pill,
          {
            x: target.x + driftX,
            y: target.y + driftY,
            rotation: target.rotation + driftDirection * 2,
            scale: orbitConfig.exitScale,
            duration: prefersReducedMotion ? 0.01 : orbitConfig.floatDuration,
            ease: "sine.inOut",
            yoyo: true,
            repeat: 1,
          },
          delay + (prefersReducedMotion ? 0.01 : orbitConfig.riseDuration * 0.58)
        );

        activeBurstTimeline.to(
          pill,
          {
            opacity: 0,
            scale: 0.9,
            duration: prefersReducedMotion ? 0.01 : orbitConfig.fadeDuration,
            ease: "power1.out",
          },
          delay + (prefersReducedMotion ? 0.02 : orbitConfig.riseDuration + orbitConfig.holdDelay + orbitConfig.floatDuration)
        );
      });
    };

    stackBurstTrigger.addEventListener("click", (event) => {
      event.preventDefault();
      haptic.trigger("heavy");
      launchBurst();
    });

    stackBurstTrigger.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") {
        return;
      }

      event.preventDefault();
      haptic.trigger("heavy");
      launchBurst();
    });
  };

  const initPersonalCardGalleries = () => {
    const cardContents = [...document.querySelectorAll(".personal-project-card__content")];
    const galleryArrowIcon = `
      <svg class="case-gallery__nav-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M15.4881 4.43057C15.8026 4.70014 15.839 5.17361 15.5694 5.48811L9.98781 12L15.5694 18.5119C15.839 18.8264 15.8026 19.2999 15.4881 19.5695C15.1736 19.839 14.7001 19.8026 14.4306 19.4881L8.43056 12.4881C8.18981 12.2072 8.18981 11.7928 8.43056 11.5119L14.4306 4.51192C14.7001 4.19743 15.1736 4.161 15.4881 4.43057Z" fill="#FFFFFF"/>
      </svg>
    `;

    cardContents.forEach((content) => {
      if (!(content instanceof HTMLElement) || content.dataset.galleryReady === "true") {
        return;
      }

      const mediaNodes = [...content.children].filter(
        (node) => node instanceof HTMLElement && node.classList.contains("personal-project-card__media")
      );

      if (!mediaNodes.length) {
        return;
      }

      content.dataset.galleryReady = "true";

      const gallery = document.createElement("div");
      gallery.className = "case-gallery";

      const track = document.createElement("div");
      track.className = "case-gallery__track";
      gallery.append(track);

      mediaNodes.forEach((mediaNode, mediaIndex) => {
        const slide = document.createElement("div");
        slide.className = "case-gallery__slide";
        slide.dataset.gallerySlide = String(mediaIndex);
        slide.append(mediaNode);
        track.append(slide);
      });

      const slides = [...track.children];
      let activeIndex = 0;

      const syncTrackPosition = (behavior = "auto") => {
        const slideWidth = track.clientWidth;
        if (!slideWidth) return;
        track.scrollTo({
          left: activeIndex * slideWidth,
          behavior,
        });
      };

      const syncActiveMedia = () => {
        syncGallerySlideState(slides, activeIndex);
      };

      gallery.__syncActiveMedia = syncActiveMedia;

      const updateDots = (dots, prevButton, nextButton) => {
        dots.forEach((dot, dotIndex) => {
          dot.classList.toggle("is-active", dotIndex === activeIndex);
          dot.setAttribute("aria-pressed", String(dotIndex === activeIndex));
        });

        prevButton.disabled = activeIndex === 0;
        nextButton.disabled = activeIndex === slides.length - 1;
      };

      if (slides.length > 1) {
        const controls = document.createElement("div");
        controls.className = "case-gallery__controls";

        const prevButton = document.createElement("button");
        prevButton.type = "button";
        prevButton.className = "case-gallery__nav";
        prevButton.setAttribute("aria-label", "Previous media");
        prevButton.innerHTML = galleryArrowIcon;

        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.className = "case-gallery__nav is-next";
        nextButton.setAttribute("aria-label", "Next media");
        nextButton.innerHTML = galleryArrowIcon;

        const dotsWrap = document.createElement("div");
        dotsWrap.className = "case-gallery__dots";

        const dots = slides.map((_, slideIndex) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "case-gallery__dot";
          dot.setAttribute("aria-label", `Go to media ${slideIndex + 1}`);
          dot.addEventListener("click", () => {
            haptic.trigger("selection");
            activeIndex = slideIndex;
            syncTrackPosition(prefersReducedMotion ? "auto" : "smooth");
            updateDots(dots, prevButton, nextButton);
            syncActiveMedia();
          });
          dotsWrap.append(dot);
          return dot;
        });

        prevButton.addEventListener("click", () => {
          haptic.trigger("selection");
          activeIndex = Math.max(0, activeIndex - 1);
          syncTrackPosition(prefersReducedMotion ? "auto" : "smooth");
          updateDots(dots, prevButton, nextButton);
          syncActiveMedia();
        });

        nextButton.addEventListener("click", () => {
          haptic.trigger("selection");
          activeIndex = Math.min(slides.length - 1, activeIndex + 1);
          syncTrackPosition(prefersReducedMotion ? "auto" : "smooth");
          updateDots(dots, prevButton, nextButton);
          syncActiveMedia();
        });

        track.addEventListener("scroll", () => {
          const slideWidth = Math.max(track.clientWidth, 1);
          activeIndex = Math.round(track.scrollLeft / slideWidth);
          updateDots(dots, prevButton, nextButton);
          syncActiveMedia();
        });

        track.addEventListener("keydown", (event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            prevButton.click();
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            nextButton.click();
          }
        });

        registerGalleryResize(() => syncTrackPosition("auto"));

        controls.append(prevButton, dotsWrap, nextButton);
        gallery.append(controls);
        updateDots(dots, prevButton, nextButton);
      }

      content.append(gallery);
      syncTrackPosition("auto");

      if (!content.closest("[hidden]")) {
        syncActiveMedia();
      }
    });
  };

  const initProjectGalleries = () => {
    const galleryArrowIcon = `
      <svg class="case-gallery__nav-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M15.4881 4.43057C15.8026 4.70014 15.839 5.17361 15.5694 5.48811L9.98781 12L15.5694 18.5119C15.839 18.8264 15.8026 19.2999 15.4881 19.5695C15.1736 19.839 14.7001 19.8026 14.4306 19.4881L8.43056 12.4881C8.18981 12.2072 8.18981 11.7928 8.43056 11.5119L14.4306 4.51192C14.7001 4.19743 15.1736 4.161 15.4881 4.43057Z" fill="#FFFFFF"/>
      </svg>
    `;

    const galleries = [...document.querySelectorAll("[data-project-gallery]")];

    galleries.forEach((gallery) => {
      if (!(gallery instanceof HTMLElement) || gallery.dataset.galleryReady === "true") {
        return;
      }

      const track = gallery.querySelector("[data-project-gallery-track]");
      const prevButton = gallery.querySelector("[data-project-gallery-prev]");
      const nextButton = gallery.querySelector("[data-project-gallery-next]");
      const dotsWrap = gallery.querySelector("[data-project-gallery-dots]");

      if (
        !(track instanceof HTMLElement) ||
        !(prevButton instanceof HTMLButtonElement) ||
        !(nextButton instanceof HTMLButtonElement) ||
        !(dotsWrap instanceof HTMLElement)
      ) {
        return;
      }

      const slides = [...track.querySelectorAll("[data-project-gallery-slide]")];
      if (!slides.length) {
        return;
      }

      gallery.dataset.galleryReady = "true";
      prevButton.innerHTML = galleryArrowIcon;
      nextButton.innerHTML = galleryArrowIcon;

      let activeIndex = 0;

      const syncTrackPosition = (behavior = "auto") => {
        const slideWidth = track.clientWidth;
        if (!slideWidth) return;
        track.scrollTo({
          left: activeIndex * slideWidth,
          behavior,
        });
      };

      const syncActiveMedia = () => {
        syncGallerySlideState(slides, activeIndex);
      };

      gallery.__syncActiveMedia = syncActiveMedia;

      const updateControls = (dots) => {
        dots.forEach((dot, dotIndex) => {
          dot.classList.toggle("is-active", dotIndex === activeIndex);
          dot.setAttribute("aria-pressed", String(dotIndex === activeIndex));
        });

        prevButton.disabled = activeIndex === 0;
        nextButton.disabled = activeIndex === slides.length - 1;
      };

      if (slides.length === 1) {
        prevButton.hidden = true;
        nextButton.hidden = true;
        dotsWrap.hidden = true;
        if (!gallery.closest("[hidden]")) {
          syncActiveMedia();
        }
        return;
      }

      const dots = slides.map((_, slideIndex) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "case-gallery__dot";
        dot.setAttribute("aria-label", `Go to project ${slideIndex + 1}`);
        dot.addEventListener("click", () => {
          haptic.trigger("selection");
          activeIndex = slideIndex;
          syncTrackPosition(prefersReducedMotion ? "auto" : "smooth");
          updateControls(dots);
          syncActiveMedia();
        });
        dotsWrap.append(dot);
        return dot;
      });

      prevButton.addEventListener("click", () => {
        haptic.trigger("selection");
        activeIndex = Math.max(0, activeIndex - 1);
        syncTrackPosition(prefersReducedMotion ? "auto" : "smooth");
        updateControls(dots);
        syncActiveMedia();
      });

      nextButton.addEventListener("click", () => {
        haptic.trigger("selection");
        activeIndex = Math.min(slides.length - 1, activeIndex + 1);
        syncTrackPosition(prefersReducedMotion ? "auto" : "smooth");
        updateControls(dots);
        syncActiveMedia();
      });

      track.addEventListener("scroll", () => {
        const slideWidth = Math.max(track.clientWidth, 1);
        activeIndex = Math.round(track.scrollLeft / slideWidth);
        updateControls(dots);
        syncActiveMedia();
      });

      track.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          prevButton.click();
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          nextButton.click();
        }
      });

      registerGalleryResize(() => syncTrackPosition("auto"));
      updateControls(dots);
      syncTrackPosition("auto");

      if (!gallery.closest("[hidden]")) {
        syncActiveMedia();
      }
    });
  };

  initCursorDot();
  initWordsStagger();
  initProjectTransition();
  initHeroSkillBurst();
  initPersonalCardGalleries();
  initProjectGalleries();

  if (siteSwitcher && themeToggle instanceof HTMLButtonElement) {
    const validThemes = new Set(["light", "dark"]);

    const applyTheme = (theme) => {
      if (!validThemes.has(theme)) return;
      document.body.dataset.theme = theme;
      siteSwitcher.dataset.theme = theme;
      themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    };

    const initialTheme = validThemes.has(document.body.dataset.theme) ? document.body.dataset.theme : "light";
    applyTheme(initialTheme);
    setSiteAudioExpanded(false);
    setSiteAudioPlaying(false);
    updateSiteAudioProgress();
    getSfx("./assets/audio/switch-on.mp3");
    getSfx("./assets/audio/switch-off.mp3");

    themeToggle.addEventListener("click", () => {
      haptic.trigger("light");
      const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      void playSfx(nextTheme === "dark" ? "./assets/audio/switch-on.mp3" : "./assets/audio/switch-off.mp3");
    });

    if (siteAudioToggle instanceof HTMLButtonElement) {
      siteAudioToggle.addEventListener("click", async () => {
        setSiteAudioExpanded(true);
        await unlockAudio();
        const audio = getSiteAudio();

        if (!audio) return;
        bindSiteAudioEvents();

        if (!audio.paused) {
          stopSiteAudio({ collapse: true });
          haptic.trigger("light");
          return;
        }

        try {
          await audio.play();
          haptic.trigger("light");
        } catch {
          setSiteAudioPlaying(false);
          updateSiteAudioProgress();
        }
      });

      if (siteAudioProgressTrack instanceof HTMLElement) {
        siteAudioProgressTrack.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          seekSiteAudio(event.clientX);
        });
      }
    }

    if (!isTouch) {
      switcherButtons.forEach((button) => {
        button.addEventListener("mouseenter", () => playHoverTone("switcher"));
        button.addEventListener("focusin", () => playHoverTone("switcher"));
      });
    }
  }

  const AVATAR_PHRASES = [
    "Hi, I'm Ashrit!",
    "Shipping AI agents.",
    "Full-stack & ML.",
    "Let's build something.",
    "Type-safe & 60fps.",
    "Nice cursor.",
    "RAG > hallucinations.",
    "Training tensors.",
    "Always iterating.",
    "Tap the stack icon!",
    "Clean architecture.",
    "Ready to ship.",
  ];

  let avatarPhraseIndex = 0;

  const showAvatarBubble = () => {
    const bubble = document.querySelector(".avatar-bubble");
    const text = document.querySelector(".avatar-bubble__text");

    if (!bubble || !text || typeof window.gsap === "undefined") return;

    const phrase = AVATAR_PHRASES[avatarPhraseIndex];
    avatarPhraseIndex = (avatarPhraseIndex + 1) % AVATAR_PHRASES.length;

    text.textContent = phrase;
    void playSfx("./assets/audio/chat.mp3", 0.7);

    window.gsap.killTweensOf(bubble);
    window.gsap.killTweensOf(text);
    bubble.classList.add("is-active");

    window.gsap
      .timeline({ onComplete: () => bubble.classList.remove("is-active") })
      .fromTo(
        bubble,
        { opacity: 0, y: 50, scale: 0.8 },
        { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "elastic.out" },
        0
      )
      .fromTo(text, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.1)
      .to(bubble, { duration: 0.7 }, 0.6)
      .to(
        bubble,
        {
          opacity: 0,
          y: -40,
          scale: 0.7,
          duration: 0.4,
          ease: "power2.in",
        },
        1.3
      );
  };

  const initAvatarBubble = () => {
    const avatarStack = document.querySelector(".hero__avatar-stack");
    const bubble = document.querySelector(".avatar-bubble");

    if (!avatarStack || !bubble) return;

    if (typeof window.gsap !== "undefined") {
      window.gsap.set(bubble, { opacity: 0 });
    }

    if (!isTouch) {
      avatarStack.addEventListener("mouseenter", showAvatarBubble);
    }
    avatarStack.addEventListener("click", showAvatarBubble);
  };

  initAvatarBubble();

  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    link.addEventListener("click", () => {
      void playSfx("./assets/audio/click-003.mp3");
    });
  });

  if (navItems.length === 0 || isTouch) {
    return;
  }

  const clearState = () => {
    navItems.forEach((item) => {
      item.classList.remove("hover", "sibling-close", "sibling-far");
    });
  };

  const activateItem = (index) => {
    clearState();

    const item = navItems[index];
    if (!item) return;

    item.classList.add("hover");

    const prev = navItems[index - 1];
    const next = navItems[index + 1];
    const prevFar = navItems[index - 2];
    const nextFar = navItems[index + 2];

    if (prev) prev.classList.add("sibling-close");
    if (next) next.classList.add("sibling-close");
    if (prevFar) prevFar.classList.add("sibling-far");
    if (nextFar) nextFar.classList.add("sibling-far");
  };

  navItems.forEach((item, index) => {
    item.addEventListener("mouseenter", () => {
      activateItem(index);
      void playHoverTone("dock");
    });
    item.addEventListener("mouseleave", clearState);
    item.addEventListener("focusin", () => {
      activateItem(index);
      void playHoverTone("dock");
    });
    item.addEventListener("focusout", clearState);
  });
});
