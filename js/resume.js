import { triggerHaptic } from "./haptics.js";

export const createResumeSync = (resumeProjectPanel) => {
  let resumeBound = false;
  let resumeTexLoaded = false;

  return () => {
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
        triggerHaptic("light");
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
        triggerHaptic("selection");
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
};
