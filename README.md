# Ashrit Anshuman — Engineering Portfolio

Personal portfolio for **Ashrit Anshuman Pradhan** built with modular vanilla HTML, domain-split CSS, native ES modules, GSAP 3 + MorphSVG transitions, Web Audio sound effects, and Vite.

---

## Running Locally

### Prerequisites

- **Node.js** `v20+` (verified on `v22.22.0`) and **npm** (`10.9.4`)

### 1. Install dependencies

```bash
npm install
```

### 2. Start the local dev server

```bash
npm run dev
```

- Opens at **`http://localhost:5173/`**
- Because `"dev": "vite --host"` is configured in [package.json](package.json), Vite also binds to your local network (`--host`) and prints a **`Network: http://<your-local-ip>:5173/`** URL so you can preview directly on your phone on the same Wi-Fi.
- For localhost-only without LAN binding:

```bash
npx vite --port 5173
```

### 3. Production build & local preview

```bash
npm run build    # Compiles hashed JS/CSS bundles + static assets into dist/
npm run preview  # Serves dist/ locally at http://localhost:4173/ (and on LAN)
```

> **Tip (Phone testing over Wi-Fi on Linux):** If your phone on the same Wi-Fi cannot open the `Network:` URL printed by Vite, check whether `ufw` or your local firewall is blocking port `5173` (or `4173` for preview).

---

## Project Structure

```text
.
├── index.html                 # App shell, semantic views & resume sheet
├── package.json               # Vite scripts (dev, build, preview)
├── vite.config.js             # Build config + static assets copy plugin
├── js/
│   ├── main.js                # Entry point: hydrates DOM & initializes modules
│   ├── data/
│   │   └── navigation.js      # Single source of truth for dock/mobile nav & marquees
│   ├── transitions.js         # MorphSVG wave + frosted blur view transitions
│   ├── motion-canvases.js     # 60fps procedural HTML5 Canvas visualizations
│   ├── galleries.js           # Deferred image hydration & carousel controls
│   ├── hero-effects.js        # Word stagger, skill burst, avatar bubble & dock hover
│   ├── audio.js               # Ambient soundtrack scrubber, SFX cache & hover tones
│   ├── about-typing.js        # Line-measured typewriter animation for the About view
│   ├── theme.js               # Light/Dark mode toggle, avatar preload & cursor dot
│   ├── resume.js              # Print/PDF and inline LaTeX source toggle
│   └── haptics.js             # Mobile haptic wrapper (web-haptics)
├── styles/
│   ├── tokens.css             # @font-face declarations, :root & dark theme tokens
│   ├── base.css               # Global reset, shell background & top switcher/audio bar
│   ├── hero-dock.css          # Hero typography, avatar bubble, skill burst & dock
│   ├── transitions.css        # MorphSVG wave overlay, back buttons & active view shells
│   ├── sections.css           # Case-study cards, galleries, marquees, About & Resume
│   └── responsive.css         # Reduced-motion, print rules & mobile breakpoints
└── assets/
    ├── audio/                 # Soundtrack and UI click/switch SFX
    ├── cases/                 # Project diagrams & visual SVGs
    ├── fonts/                 # Self-hosted DM Sans weights
    ├── icons/                 # Dock icons & favicon.ico
    ├── images/                # Light & dark avatar portraits
    └── resume.tex             # LaTeX resume source loaded inline in the Resume view
```

---

## Common Edits

- **Add, rename, or reorder dock/mobile apps or marquee tech tags:** Edit [js/data/navigation.js](js/data/navigation.js).
- **Update theme colors or fonts:** Edit [styles/tokens.css](styles/tokens.css).
- **Edit case study copy or projects:** Edit the matching `[data-project-panel="..."]` section in [index.html](index.html).
- **Update resume source:** Replace [assets/resume.tex](assets/resume.tex) and update the rendered sheet inside `[data-project-panel="resume"]` in [index.html](index.html).
