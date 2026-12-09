export const NAV_ITEMS = {
  genai: {
    label: "Gen AI",
    icon: "./assets/icons/genai.svg",
    view: "genai",
  },
  aiml: {
    label: "AI & ML",
    icon: "./assets/icons/aiml.svg",
    view: "aiml",
  },
  fullstack: {
    label: "Full-Stack",
    icon: "./assets/icons/fullstack.svg",
    view: "fullstack",
    transitionTrigger: "fullstack",
  },
  cloud: {
    label: "Cloud",
    icon: "./assets/icons/cloud.svg",
    view: "cloud",
  },
  opensource: {
    label: "Open Source",
    icon: "./assets/icons/opensource.svg",
    view: "opensource",
  },
  architecture: {
    label: "Systems",
    icon: "./assets/icons/architecture.svg",
    view: "architecture",
  },
  playground: {
    label: "3D & Motion",
    icon: "./assets/icons/playground.svg",
    view: "playground",
  },
  linkedin: {
    label: "LinkedIn",
    icon: "./assets/icons/linkedin.svg",
    href: "https://linkedin.com/in/ashritanshuman/",
  },
  github: {
    label: "GitHub",
    icon: "./assets/icons/github.svg",
    href: "https://github.com/ashritanshuman",
  },
  email: {
    label: "Email",
    icon: "./assets/icons/email.svg",
    href: "mailto:ashrit39@gmail.com",
  },
  resume: {
    label: "Resume",
    icon: "./assets/icons/resume.svg",
    view: "resume",
  },
};

export const MOBILE_NAV_ORDER = [
  "aiml",
  "cloud",
  "linkedin",
  "github",
  "fullstack",
  "opensource",
  "architecture",
  "email",
  "resume",
  "playground",
  "genai",
];

export const DOCK_NAV_ORDER = [
  "genai",
  "aiml",
  "fullstack",
  "cloud",
  "opensource",
  "architecture",
  "playground",
  "divider",
  "linkedin",
  "github",
  "email",
  "resume",
];

export const MARQUEE_CONFIGS = {
  fullstack: {
    ariaLabel: "Full-Stack technologies",
    variant: "awards",
    items: [
      "React 19",
      "Next.js RSC",
      "TypeScript",
      "FastAPI",
      "tRPC",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "Tailwind CSS",
    ],
  },
  cloud: {
    ariaLabel: "Cloud and realtime technologies",
    variant: "awards",
    items: [
      "Docker",
      "Kubernetes",
      "vLLM",
      "Redis Cache",
      "OpenTelemetry",
      "GPU Autoscaling",
      "Edge Routing",
      "WebSockets",
    ],
  },
  opensource: {
    ariaLabel: "Core technologies",
    variant: "media",
    items: [
      "CLI Scaffolds",
      "Agent SDKs",
      "TypeScript",
      "Python AST",
      "Typed Contracts",
      "MCP Tooling",
      "Eval Benchmarks",
      "npm & PyPI",
    ],
  },
  architecture: {
    ariaLabel: "System design technologies",
    variant: "awards",
    items: [
      "Event-Driven Bus",
      "Idempotent State",
      "HNSW Vector Index",
      "Read Replicas",
      "BullMQ Queues",
      "Rate Limiting",
      "gRPC Mesh",
      "Backpressure",
    ],
  },
  playground: {
    ariaLabel: "Motion capabilities",
    variant: "awards",
    items: [
      "GSAP 3",
      "MorphSVG",
      "Three.js",
      "GLSL Shaders",
      "Web Audio API",
      "Canvas 2D",
      "Spring Physics",
      "WebHaptics",
    ],
  },
  aiml: {
    ariaLabel: "AI and ML technologies",
    variant: "awards",
    items: [
      "PyTorch",
      "YOLOv8",
      "ONNX Runtime",
      "TensorRT FP16",
      "Temporal Fusion",
      "BGE Embeddings",
      "SPLADE",
      "Cross-Encoder",
    ],
  },
  genai: {
    ariaLabel: "Gen AI technologies",
    variant: "awards",
    items: [
      "LangGraph",
      "Tool Calling",
      "Agentic RAG",
      "pgvector HNSW",
      "SSE Streaming",
      "WebRTC Multimodal",
      "QLoRA / DPO",
      "Faithfulness Evals",
    ],
  },
  resume: {
    ariaLabel: "Resume technical skills",
    variant: "awards",
    items: [
      "Python",
      "Java",
      "JavaScript",
      "SQL",
      "React.js",
      "Tailwind CSS",
      "MongoDB",
      "Express.js",
      "Firebase",
      "Docker",
      "Linux",
      "NumPy & Pandas",
    ],
  },
};

const createNavLink = (item, { linkClass, iconWrapClass, imageClass, labelClass, includeTransitionTrigger }) => {
  const link = document.createElement("a");
  link.className = linkClass;
  link.href = item.href ?? "#";
  link.setAttribute("aria-label", item.label);

  if (item.href) {
    link.target = "_blank";
    link.rel = "noreferrer noopener";
  } else if (item.view) {
    link.dataset.viewToggle = item.view;
    if (includeTransitionTrigger && item.transitionTrigger) {
      link.dataset.transitionTrigger = item.transitionTrigger;
    }
  }

  const iconWrap = document.createElement("span");
  iconWrap.className = iconWrapClass;

  const img = document.createElement("img");
  img.className = imageClass;
  img.src = item.icon;
  img.alt = "";
  iconWrap.append(img);

  const label = document.createElement("span");
  label.className = labelClass;
  label.textContent = item.label;

  link.append(iconWrap, label);
  return link;
};

/** Populate the mobile grid and desktop dock tracks from one shared item registry. */
export const hydrateNavigation = (mobileAppGrid, dockTrack) => {
  if (mobileAppGrid instanceof HTMLElement && !mobileAppGrid.children.length) {
    const mobileNodes = MOBILE_NAV_ORDER.map((key) => {
      const item = NAV_ITEMS[key];
      return item
        ? createNavLink(item, {
            linkClass: "hero__mobile-app",
            iconWrapClass: "hero__mobile-app-icon",
            imageClass: "hero__mobile-app-image",
            labelClass: "hero__mobile-app-label",
            includeTransitionTrigger: false,
          })
        : null;
    }).filter(Boolean);
    mobileAppGrid.append(...mobileNodes);
  }

  if (dockTrack instanceof HTMLElement && !dockTrack.children.length) {
    const dockNodes = DOCK_NAV_ORDER.map((key) => {
      if (key === "divider") {
        const divider = document.createElement("li");
        divider.className = "dock__divider";
        divider.setAttribute("aria-hidden", "true");
        const line = document.createElement("span");
        line.className = "dock__divider-line";
        divider.append(line);
        return divider;
      }

      const item = NAV_ITEMS[key];
      if (!item) return null;

      const li = document.createElement("li");
      li.className = "dock__item toolbarItem nav-item";
      li.append(
        createNavLink(item, {
          linkClass: "dock__link toolbarLink nav-item__link",
          iconWrapClass: "dock__tile",
          imageClass: "dock__image",
          labelClass: "dock__label nav-item__tooltip",
          includeTransitionTrigger: true,
        })
      );
      return li;
    }).filter(Boolean);
    dockTrack.append(...dockNodes);
  }
};

/** Build duplicated marquee tracks from single item arrays for seamless infinite scrolling. */
export const hydrateMarquees = (root = document) => {
  root.querySelectorAll("[data-marquee]").forEach((section) => {
    if (!(section instanceof HTMLElement) || section.children.length) {
      return;
    }

    const config = MARQUEE_CONFIGS[section.dataset.marquee];
    if (!config) return;

    const isMedia = config.variant === "media";
    const prefix = isMedia ? "alrosa-project__media" : "bbdo-project__awards";

    section.className = `${prefix}-marquee`;
    section.setAttribute("aria-label", config.ariaLabel);

    const viewport = document.createElement("div");
    viewport.className = `${prefix}-marquee-viewport`;

    const track = document.createElement("div");
    track.className = `${prefix}-marquee-track`;

    [false, true].forEach((isClone) => {
      const group = document.createElement("div");
      group.className = `${prefix}-marquee-group`;
      if (isClone) {
        group.setAttribute("aria-hidden", "true");
      }

      config.items.forEach((label) => {
        const span = document.createElement("span");
        span.className = `${prefix}-item`;
        span.textContent = label;
        group.append(span);
      });

      track.append(group);
    });

    viewport.append(track);
    section.append(viewport);
  });
};
