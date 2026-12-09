import { triggerHaptic } from "./haptics.js";

const SITE_AUDIO_URL = "./assets/audio/soundtrack.mp3";
const ABOUT_TYPING_AUDIO_URL = "./assets/audio/soft_tipping.mp3";
const DOCK_CLICK_PATHS = ["./assets/audio/click-002.mp3", "./assets/audio/click-003.mp3"];

let audioContext = null;
let siteAudio = null;
let siteAudioEventsBound = false;
let aboutTypingAudio = null;
let lastSwitcherSoundAt = 0;
let lastDockSoundAt = 0;
let lastDockClickIdx = 1;
const dockClickBuffers = [null, null];
const sfxCache = new Map();

export const getAudioContext = () => {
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

export const unlockAudio = async () => {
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

export const bindAudioUnlock = () => {
  ["pointerdown", "keydown", "touchstart"].forEach((eventName) => {
    window.addEventListener(eventName, unlockAudio, { passive: true });
  });
};

export const getSfx = (path) => {
  if (!sfxCache.has(path)) {
    const audio = new Audio(path);
    audio.preload = "none";
    sfxCache.set(path, audio);
  }
  return sfxCache.get(path);
};

export const playSfx = async (path, volume = 0.85) => {
  await unlockAudio();
  const audio = getSfx(path);
  if (!audio) return;
  audio.volume = volume;
  audio.currentTime = 0;
  audio.play().catch(() => {});
};

export const playHoverTone = async (type) => {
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
    if (!dockClickBuffers[idx]) {
      try {
        const resp = await fetch(DOCK_CLICK_PATHS[idx]);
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

const configureAboutTypingAudio = (audio) => {
  if (!audio) {
    return;
  }

  audio.preload = "auto";
  audio.loop = true;
  audio.volume = 0.42;
};

export const getAboutTypingAudio = () => {
  if (!aboutTypingAudio) {
    aboutTypingAudio = new Audio(ABOUT_TYPING_AUDIO_URL);
    configureAboutTypingAudio(aboutTypingAudio);
  }

  return aboutTypingAudio;
};

export const stopAboutTypingAudio = () => {
  if (aboutTypingAudio) {
    aboutTypingAudio.pause();
    aboutTypingAudio.currentTime = 0;
  }
};

export const initSiteAudio = ({
  siteSwitcher,
  siteAudioToggle,
  siteAudioProgress,
  siteAudioProgressFill,
  switcherButtons,
  isTouch,
}) => {
  const siteAudioProgressTrack = siteAudioProgress?.querySelector(".site-switcher__progress-track") ?? null;

  const getSiteAudio = () => {
    if (!siteAudio) {
      siteAudio = new Audio(SITE_AUDIO_URL);
      siteAudio.preload = "metadata";
      siteAudio.loop = true;
      siteAudio.volume = 0.34;
    }

    return siteAudio;
  };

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

  setSiteAudioExpanded(false);
  setSiteAudioPlaying(false);
  updateSiteAudioProgress();

  if (siteAudioToggle instanceof HTMLButtonElement) {
    siteAudioToggle.addEventListener("click", async () => {
      setSiteAudioExpanded(true);
      await unlockAudio();
      const audio = getSiteAudio();

      if (!audio) return;
      bindSiteAudioEvents();

      if (!audio.paused) {
        stopSiteAudio({ collapse: true });
        triggerHaptic("light");
        return;
      }

      try {
        await audio.play();
        triggerHaptic("light");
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

  return { stopSiteAudio };
};
