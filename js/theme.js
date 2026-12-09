import { triggerHaptic } from "./haptics.js";
import { getSfx, playSfx } from "./audio.js";

export const initCursorDot = ({ cursorDot, isTouch }) => {
  if (isTouch || !(cursorDot instanceof HTMLElement)) {
    return;
  }

  let cursorFrame = 0;
  let cursorX = 0;
  let cursorY = 0;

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

export const initTheme = ({ siteSwitcher, themeToggle }) => {
  if (!siteSwitcher || !(themeToggle instanceof HTMLButtonElement)) {
    return;
  }

  const validThemes = new Set(["light", "dark"]);

  const applyTheme = (theme) => {
    if (!validThemes.has(theme)) return;
    document.body.dataset.theme = theme;
    siteSwitcher.dataset.theme = theme;
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  };

  const initialTheme = validThemes.has(document.body.dataset.theme) ? document.body.dataset.theme : "light";
  applyTheme(initialTheme);
  getSfx("./assets/audio/switch-on.mp3");
  getSfx("./assets/audio/switch-off.mp3");
  document.querySelectorAll(".hero__avatar").forEach((img) => {
    if (img instanceof HTMLImageElement && typeof img.decode === "function") {
      img.decode().catch(() => {});
    }
  });

  themeToggle.addEventListener("click", () => {
    triggerHaptic("light");
    const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    void playSfx(nextTheme === "dark" ? "./assets/audio/switch-on.mp3" : "./assets/audio/switch-off.mp3");
  });
};
