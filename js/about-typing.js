import { getAboutTypingAudio, stopAboutTypingAudio, unlockAudio } from "./audio.js";

export const initAboutTyping = ({ aboutTypingHost, aboutTypingTemplate, viewToggles, prefersReducedMotion }) => {
  let aboutTypingTimers = [];
  let aboutResizeTimer = 0;

  const isAboutTypingActive = () =>
    Boolean(aboutTypingHost?.classList.contains("is-typing") && !aboutTypingHost.classList.contains("is-revealed"));

  const clearAboutTyping = () => {
    aboutTypingTimers.forEach((timerId) => window.clearTimeout(timerId));
    aboutTypingTimers = [];
    stopAboutTypingAudio();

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
    stopAboutTypingAudio();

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

  const handleAboutResize = () => {
    if (document.body.dataset.view !== "about") {
      return;
    }

    window.clearTimeout(aboutResizeTimer);
    aboutResizeTimer = window.setTimeout(() => {
      renderAboutTyping();
    }, 120);
  };

  return { syncAboutTyping, handleAboutResize };
};
