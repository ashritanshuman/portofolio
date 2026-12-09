import { triggerHaptic } from "./haptics.js";
import { playHoverTone, playSfx } from "./audio.js";

const AVATAR_PHRASES = [
  "Hi, I'm Ashrit!",
  "Shipping AI agents.",
  "Full-stack & ML.",
  "Let's build something.",
  "Ready to ship.",
  "Keep building!",
  "Code meets intelligence.",
];

export const initWordsStagger = ({ staggerTexts, prefersReducedMotion }) => {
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

export const initHeroSkillBurst = ({ hero, heroTitle, stackBurstTrigger, skillBurstLayer, prefersReducedMotion }) => {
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

    const orbitTargets =
      isMobileViewport && heroTitle instanceof HTMLElement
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
    triggerHaptic("heavy");
    launchBurst();
  });

  stackBurstTrigger.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    triggerHaptic("heavy");
    launchBurst();
  });
};

export const initAvatarBubble = ({ isTouch }) => {
  const avatarStack = document.querySelector(".hero__avatar-stack");
  const bubble = document.querySelector(".avatar-bubble");
  if (!avatarStack || !bubble) return;

  let avatarPhraseIdx = 0;
  let avatarBubbleTl = null;

  const showAvatarBubble = () => {
    const text = bubble.querySelector(".avatar-bubble__text");
    if (!text) return;

    const phrase = AVATAR_PHRASES[avatarPhraseIdx];
    avatarPhraseIdx = (avatarPhraseIdx + 1) % AVATAR_PHRASES.length;
    text.textContent = phrase;

    if (avatarBubbleTl) avatarBubbleTl.kill();
    bubble.classList.add("is-active");
    void playSfx("./assets/audio/chat.mp3", 0.7);

    if (typeof window.gsap === "undefined") {
      bubble.style.opacity = "1";
      window.setTimeout(() => {
        bubble.style.opacity = "0";
        bubble.classList.remove("is-active");
      }, 1500);
      return;
    }

    avatarBubbleTl = window.gsap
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

  if (typeof window.gsap !== "undefined") {
    window.gsap.set(bubble, { opacity: 0 });
  }

  if (!isTouch) {
    avatarStack.addEventListener("mouseenter", showAvatarBubble);
  }
  avatarStack.addEventListener("click", showAvatarBubble);
};

export const initDockInteraction = ({ navItems, isTouch }) => {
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
};
