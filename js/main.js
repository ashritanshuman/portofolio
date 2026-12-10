import { hydrateNavigation, hydrateMarquees } from "./data/navigation.js";
import { bindAudioUnlock, initSiteAudio } from "./audio.js";
import { initCursorDot, initTheme } from "./theme.js";
import { createResumeSync } from "./resume.js";
import { initMotionCanvases } from "./motion-canvases.js";
import { initGalleries } from "./galleries.js";
import { initAboutTyping } from "./about-typing.js";
import {
  initAvatarBubble,
  initDockInteraction,
  initHeroSkillBurst,
  initWordsStagger,
} from "./hero-effects.js";
import { createProjectTransition } from "./transitions.js";

const onReady = (fn) => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();
  }
};

onReady(() => {
  const mobileAppGrid = document.querySelector(".hero__mobile-apps");
  const dockTrack = document.querySelector(".dock__track");

  hydrateNavigation(mobileAppGrid, dockTrack);
  hydrateMarquees(document);

  const siteSwitcher = document.querySelector(".site-switcher");
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const siteAudioToggle = document.querySelector("[data-site-audio-toggle]");
  const siteAudioProgress = document.querySelector("[data-site-audio-progress]");
  const siteAudioProgressFill = document.querySelector("[data-site-audio-progress-fill]");
  const aboutToggle = document.querySelector(".site-switcher__about");
  const aboutToggleLabel = aboutToggle?.querySelector(".site-switcher__label") ?? null;
  const hero = document.querySelector(".hero");
  const heroTitle = document.querySelector(".hero__title");
  const stackBurstTrigger = document.querySelector("[data-stack-burst-trigger]");
  const skillBurstLayer = document.querySelector("[data-skill-burst]");
  const switcherButtons = [...document.querySelectorAll(".site-switcher__button")];
  const staggerTexts = [...document.querySelectorAll(".words-stagger")];
  const navItems = [...document.querySelectorAll(".nav-item")];
  const viewToggles = [...document.querySelectorAll("[data-view-toggle]")];
  const projectScreen = document.querySelector("#project-screen");
  const pageTransition = document.querySelector(".page-transition");
  const pageTransitionPath = document.querySelector(".page-transition__path");
  const cursorDot = document.querySelector("[data-cursor-dot]");
  const aboutTypingHost = document.querySelector("[data-about-typing]");
  const aboutTypingTemplate = document.querySelector("#about-typing-template");

  const projectPanelsByView = new Map([
    ["fullstack", document.querySelector('[data-project-panel="fullstack"]')],
    ["cloud", document.querySelector('[data-project-panel="cloud"]')],
    ["opensource", document.querySelector('[data-project-panel="opensource"]')],
    ["architecture", document.querySelector('[data-project-panel="architecture"]')],
    ["playground", document.querySelector('[data-project-panel="playground"]')],
    ["aiml", document.querySelector('[data-project-panel="aiml"]')],
    ["genai", document.querySelector('[data-project-panel="genai"]')],
    ["resume", document.querySelector('[data-project-panel="resume"]')],
    ["about", document.querySelector('[data-project-panel="about"]')],
  ]);

  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  bindAudioUnlock();

  const { stopSiteAudio } = initSiteAudio({
    siteSwitcher,
    siteAudioToggle,
    siteAudioProgress,
    siteAudioProgressFill,
    switcherButtons,
    isTouch,
  });

  initTheme({ siteSwitcher, themeToggle });
  initCursorDot({ cursorDot, isTouch });

  const syncResumeView = createResumeSync(projectPanelsByView.get("resume"));
  const { updateActiveMotionCanvases } = initMotionCanvases({ prefersReducedMotion });
  const { hydratePanelMedia, warmPanelMedia, handleGalleryResize } = initGalleries({
    projectPanelsByView,
    updateActiveMotionCanvases,
    prefersReducedMotion,
  });
  const { syncAboutTyping, handleAboutResize } = initAboutTyping({
    aboutTypingHost,
    aboutTypingTemplate,
    viewToggles,
    prefersReducedMotion,
  });

  initWordsStagger({ staggerTexts, prefersReducedMotion });

  createProjectTransition({
    aboutToggle,
    aboutToggleLabel,
    viewToggles,
    projectScreen,
    projectPanelsByView,
    pageTransition,
    pageTransitionPath,
    prefersReducedMotion,
    syncResumeView,
    updateActiveMotionCanvases,
    hydratePanelMedia,
    warmPanelMedia,
    syncAboutTyping,
    stopSiteAudio,
  });

  initHeroSkillBurst({
    hero,
    heroTitle,
    stackBurstTrigger,
    skillBurstLayer,
    prefersReducedMotion,
  });

  initAvatarBubble({ isTouch });
  initDockInteraction({ navItems, isTouch });

  window.addEventListener("resize", () => {
    handleGalleryResize();
    handleAboutResize();
  });
});
