import { triggerHaptic } from "./haptics.js";

export const createProjectTransition = ({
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
}) => {
  const initProjectTransition = () => {
    const PROJECT_VIEWS = new Set([
      "fullstack",
      "cloud",
      "opensource",
      "architecture",
      "playground",
      "aiml",
      "genai",
      "resume",
    ]);

    const SHAPES = Object.freeze({
      collapsed: "M 0 100 V 100 Q 50 100 100 100 V 100 z",
      crest: "M 0 100 V 50 Q 50 0 100 50 V 100 z",
      covered: "M 0 100 V 0 Q 50 0 100 0 V 100 z",
    });

    const FILLS = Object.freeze({
      glass: "rgba(255, 255, 255, 0.88)",
      glassDark: "rgba(18, 17, 16, 0.88)",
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

    const isCompactViewport = window.matchMedia("(max-width: 1024px), (hover: none), (pointer: coarse)").matches;
    const TRANSITION = Object.freeze(
      isCompactViewport
        ? {
            openExpand: 0.32,
            openCover: 0.34,
            coveredHold: 0.08,
            fadeOut: 0.56,
            closeCollapse: 0.32,
            closeReset: 0.34,
          }
        : {
            openExpand: 0.44,
            openCover: 0.46,
            coveredHold: 0.16,
            fadeOut: 0.96,
            closeCollapse: 0.44,
            closeReset: 0.46,
          }
    );

    const validViews = new Set(["home", "about", ...PROJECT_VIEWS]);
    let currentView = validViews.has(document.body.dataset.view) ? document.body.dataset.view : "home";
    let isAnimating = false;

    const getProjectTransitionFill = (view) => {
      const tint = FILLS.tints[view];
      if (!tint) return getGlassFill();
      return document.body.dataset.theme === "dark" ? tint.dark : tint.light;
    };

    const setOverlayFill = () => {
      if (!pageTransitionPath) return;
      const fill = getGlassFill();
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
      setOverlayVisibility(false);
      setOverlayShape(SHAPES.collapsed);
      setOverlayFill();
      if (pageTransitionPath) {
        window.gsap.set(pageTransitionPath, { autoAlpha: 1 });
      }
    };

    const syncProjectMedia = (view) => {
      updateActiveMotionCanvases(projectPanelsByView.get(view));
    };

    const syncProjectPanels = (view) => {
      const isHome = view === "home";
      const isAbout = view === "about";
      const isCaseStudy = PROJECT_VIEWS.has(view);

      if (projectScreen) {
        if (isHome) {
          projectScreen.removeAttribute("data-layout");
        } else {
          projectScreen.dataset.layout = isCaseStudy ? "case-study" : isAbout ? "about" : "generic";
        }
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

    const applyView = (view, { deferCanvas = false } = {}) => {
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

      syncProjectPanels(view);
      hydratePanelMedia(projectPanelsByView.get(view));
      if (deferCanvas && PROJECT_VIEWS.has(view)) {
        // Spread panel reveal layout and Canvas 2D initial setup across separate frames under the solid wave cover
        window.requestAnimationFrame(() => syncProjectMedia(view));
      } else {
        syncProjectMedia(view);
      }
      syncAboutTyping(view);
      if (view === "resume") {
        void syncResumeView();
      }
      syncActiveToggle(view);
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
      if (isAnimating || currentView === targetView || !PROJECT_VIEWS.has(targetView)) {
        return;
      }

      const transitionFill = getProjectTransitionFill(targetView);
      warmPanelMedia?.(projectPanelsByView.get(targetView));

      isAnimating = true;
      window.gsap.killTweensOf(pageTransition);
      window.gsap.killTweensOf(pageTransitionPath);
      setOverlayVisibility(true);
      window.gsap.set(pageTransition, { autoAlpha: 1 });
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
        .to(pageTransitionPath, {
          duration: TRANSITION.openExpand,
          morphSVG: SHAPES.crest,
          ease: "sine.in",
        })
        .to(pageTransitionPath, {
          duration: TRANSITION.openCover,
          morphSVG: SHAPES.covered,
          ease: "sine.out",
        })
        .add(() => {
          applyView(targetView, { deferCanvas: true });
        })
        .to(pageTransition, {
          autoAlpha: 0,
          force3D: true,
          delay: TRANSITION.coveredHold,
          duration: TRANSITION.fadeOut,
          ease: "power2.out",
        });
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
      applyView("home");
      setOverlayVisibility(true);
      setOverlayShape(SHAPES.covered);
      window.gsap.set(pageTransitionPath, {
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
        .to(pageTransitionPath, {
          duration: TRANSITION.closeCollapse,
          morphSVG: SHAPES.crest,
          ease: "sine.in",
        })
        .to(pageTransitionPath, {
          duration: TRANSITION.closeReset,
          morphSVG: SHAPES.collapsed,
          ease: "sine.out",
        });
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

      const nextIsProject = PROJECT_VIEWS.has(nextView);
      const currentIsProject = PROJECT_VIEWS.has(currentView);

      if (nextView === "home") {
        if (currentIsProject) {
          triggerHaptic("light");
          animateClose();
          return;
        }

        triggerHaptic("light");
        directViewChange("home");
        return;
      }

      if (nextIsProject) {
        triggerHaptic("medium");
        animateOpen(nextView);
        return;
      }

      triggerHaptic("medium");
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

      if (prefersReducedMotion || !PROJECT_VIEWS.has(currentView)) {
        triggerHaptic("light");
        applyView("home");
        return;
      }

      triggerHaptic("light");
      animateClose();
    });
  };

  initProjectTransition();
};
