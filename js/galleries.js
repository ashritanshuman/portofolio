import { triggerHaptic } from "./haptics.js";

const GALLERY_ARROW_ICON = `
  <svg class="case-gallery__nav-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M15.4881 4.43057C15.8026 4.70014 15.839 5.17361 15.5694 5.48811L9.98781 12L15.5694 18.5119C15.839 18.8264 15.8026 19.2999 15.4881 19.5695C15.1736 19.839 14.7001 19.8026 14.4306 19.4881L8.43056 12.4881C8.18981 12.2072 8.18981 11.7928 8.43056 11.5119L14.4306 4.51192C14.7001 4.19743 15.1736 4.161 15.4881 4.43057Z" fill="#FFFFFF"/>
  </svg>
`;

export const initGalleries = ({ projectPanelsByView, updateActiveMotionCanvases, prefersReducedMotion }) => {
  const galleryResizeCallbacks = new Set();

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

  const hydrateDeferredMedia = (element) => {
    if (element instanceof HTMLImageElement && assignDeferredSource(element)) {
      if (typeof element.decode === "function" && element.getAttribute("loading") !== "lazy") {
        element.decode().catch(() => {});
      }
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

  const syncGallerySlideState = (slides, activeIndex) => {
    if (!Array.isArray(slides) || !slides.length || !slides[activeIndex]) {
      return;
    }

    slides.forEach((slide, slideIndex) => {
      if (!(slide instanceof HTMLElement)) {
        return;
      }

      slide.toggleAttribute("data-gallery-active", slideIndex === activeIndex);
    });

    hydrateGallerySlideMedia(slides[activeIndex]);

    const currentPanel = projectPanelsByView.get(document.body.dataset.view);
    updateActiveMotionCanvases(currentPanel);
  };

  const syncPanelGalleryMedia = (panel) => {
    if (!(panel instanceof HTMLElement)) {
      return;
    }

    panel.querySelectorAll("[data-project-gallery], .case-gallery").forEach((gallery) => {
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
      if (element.closest("[data-project-gallery-slide], .case-gallery__slide")) {
        return;
      }

      hydrateDeferredMedia(element);
    });

    syncPanelGalleryMedia(panel);
  };

  const warmPanelMedia = (panel) => {
    if (!(panel instanceof HTMLElement) || panel.dataset.mediaWarmed === "true") {
      return;
    }

    panel.dataset.mediaWarmed = "true";

    panel.querySelectorAll('[data-gallery-slide="0"]').forEach((firstSlide) => {
      hydrateGallerySlideMedia(firstSlide);
    });

    panel.querySelectorAll("img[data-lazy-media]").forEach((element) => {
      if (element.closest("[data-project-gallery-slide], .case-gallery__slide")) {
        return;
      }

      hydrateDeferredMedia(element);
    });
  };

  const registerGalleryResize = (callback) => {
    galleryResizeCallbacks.add(callback);
  };

  const initPersonalCardGalleries = () => {
    const cardContents = [...document.querySelectorAll(".personal-project-card__content")];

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
        prevButton.innerHTML = GALLERY_ARROW_ICON;

        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.className = "case-gallery__nav is-next";
        nextButton.setAttribute("aria-label", "Next media");
        nextButton.innerHTML = GALLERY_ARROW_ICON;

        const dotsWrap = document.createElement("div");
        dotsWrap.className = "case-gallery__dots";

        const dots = slides.map((_, slideIndex) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "case-gallery__dot";
          dot.setAttribute("aria-label", `Go to media ${slideIndex + 1}`);
          dot.addEventListener("click", () => {
            triggerHaptic("selection");
            activeIndex = slideIndex;
            syncTrackPosition(prefersReducedMotion ? "auto" : "smooth");
            updateDots(dots, prevButton, nextButton);
            syncActiveMedia();
          });
          dotsWrap.append(dot);
          return dot;
        });

        prevButton.addEventListener("click", () => {
          triggerHaptic("selection");
          activeIndex = Math.max(0, activeIndex - 1);
          syncTrackPosition(prefersReducedMotion ? "auto" : "smooth");
          updateDots(dots, prevButton, nextButton);
          syncActiveMedia();
        });

        nextButton.addEventListener("click", () => {
          triggerHaptic("selection");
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
      prevButton.innerHTML = GALLERY_ARROW_ICON;
      nextButton.innerHTML = GALLERY_ARROW_ICON;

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
          triggerHaptic("selection");
          activeIndex = slideIndex;
          syncTrackPosition(prefersReducedMotion ? "auto" : "smooth");
          updateControls(dots);
          syncActiveMedia();
        });
        dotsWrap.append(dot);
        return dot;
      });

      prevButton.addEventListener("click", () => {
        triggerHaptic("selection");
        activeIndex = Math.max(0, activeIndex - 1);
        syncTrackPosition(prefersReducedMotion ? "auto" : "smooth");
        updateControls(dots);
        syncActiveMedia();
      });

      nextButton.addEventListener("click", () => {
        triggerHaptic("selection");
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

  initPersonalCardGalleries();
  initProjectGalleries();

  const handleGalleryResize = () => {
    galleryResizeCallbacks.forEach((callback) => {
      callback();
    });
  };

  return { hydratePanelMedia, warmPanelMedia, syncPanelGalleryMedia, handleGalleryResize };
};
