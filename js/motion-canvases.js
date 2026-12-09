export const initMotionCanvases = ({ prefersReducedMotion = false } = {}) => {
  const motionCanvases = new Map();
  let motionRafId = 0;

  const drawRoundedRect = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };

  const renderMotionScene = (ctx, w, h, scene, t) => {
    ctx.save();
    if (scene === "fullstack-deploy") {
      ctx.fillStyle = "#0e1117";
      ctx.fillRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.25, h * 0.2, 20, w * 0.3, h * 0.3, w * 0.7);
      grad.addColorStop(0, "rgba(79, 141, 255, 0.18)");
      grad.addColorStop(1, "rgba(14, 17, 23, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle grid
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const nodes = [
        { x: w * 0.18, y: h * 0.5, label: "Next.js RSC", color: "#ffffff" },
        { x: w * 0.42, y: h * 0.32, label: "Edge Auth", color: "#4f8dff" },
        { x: w * 0.42, y: h * 0.68, label: "FastAPI + SSE", color: "#36d399" },
        { x: w * 0.68, y: h * 0.5, label: "pgvector + Redis", color: "#f59e0b" },
        { x: w * 0.86, y: h * 0.5, label: "99.98% SLA", color: "#a78bfa" },
      ];
      const edges = [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
        [3, 4],
      ];

      edges.forEach(([a, b], idx) => {
        const na = nodes[a];
        const nb = nodes[b];
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.stroke();

        const p = ((t * 0.55 + idx * 0.22) % 1);
        const px = na.x + (nb.x - na.x) * p;
        const py = na.y + (nb.y - na.y) * p;
        ctx.fillStyle = nb.color;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });

      nodes.forEach((n, idx) => {
        const pulse = Math.sin(t * 2.5 + idx) * 2.5;
        ctx.fillStyle = "#171c26";
        ctx.strokeStyle = n.color;
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, n.x - 74, n.y - 26 + pulse * 0.3, 148, 52, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#f5f5f2";
        ctx.font = "600 13px 'DM Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(n.label, n.x, n.y + pulse * 0.3);
      });
    } else if (scene === "cloud-telemetry") {
      ctx.fillStyle = "#0b0d12";
      ctx.fillRect(0, 0, w, h);
      const cols = 28;
      const barW = (w - 140) / cols;
      for (let i = 0; i < cols; i += 1) {
        const phase = t * 2.1 + i * 0.35;
        const amp = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(phase) * Math.cos(phase * 0.5));
        const bh = amp * (h * 0.55);
        const x = 70 + i * barW + 4;
        const y = h * 0.78 - bh;
        const grad = ctx.createLinearGradient(0, y, 0, h * 0.78);
        grad.addColorStop(0, "#ff9436");
        grad.addColorStop(1, "rgba(255, 148, 54, 0.14)");
        ctx.fillStyle = grad;
        drawRoundedRect(ctx, x, y, Math.max(8, barW - 8), bh, 5);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.font = "700 18px 'DM Sans', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("MULTI-REGION CLUSTER TELEMETRY · p95 38ms", 70, 56);
    } else if (scene === "rag-pipeline") {
      ctx.fillStyle = "#10131a";
      ctx.fillRect(0, 0, w, h);
      const count = 42;
      for (let i = 0; i < count; i += 1) {
        const lane = i % 5;
        const speed = 90 + (i % 4) * 28;
        const x = ((i * 64 + t * speed) % (w + 120)) - 60;
        const y = h * 0.2 + lane * (h * 0.15) + Math.sin(t * 2 + i) * 8;
        ctx.fillStyle = lane % 2 === 0 ? "rgba(122, 179, 255, 0.85)" : "rgba(111, 227, 176, 0.8)";
        drawRoundedRect(ctx, x, y, 42, 14, 7);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = "700 18px 'DM Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("STREAMING VECTOR CHUNKS → CROSS-ENCODER RERANK → SSE TOKENS", w / 2, h - 44);
    } else if (scene === "neural-mesh") {
      ctx.fillStyle = "#0e1420";
      ctx.fillRect(0, 0, w, h);
      const layers = [4, 6, 6, 3];
      const pts = [];
      layers.forEach((n, li) => {
        const lx = w * (0.18 + li * 0.21);
        const col = [];
        for (let i = 0; i < n; i += 1) {
          const ly = h * (0.22 + ((i + 0.5) / n) * 0.56) + Math.sin(t * 1.4 + li + i) * 6;
          col.push({ x: lx, y: ly });
        }
        pts.push(col);
      });
      for (let l = 0; l < pts.length - 1; l += 1) {
        pts[l].forEach((a, ai) => {
          pts[l + 1].forEach((b, bi) => {
            const wgt = 0.5 + 0.5 * Math.sin(t * 2 + ai + bi + l);
            ctx.strokeStyle = `rgba(122, 179, 255, ${0.12 + wgt * 0.35})`;
            ctx.lineWidth = 1.2 + wgt;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          });
        });
      }
      pts.flat().forEach((p, idx) => {
        ctx.fillStyle = idx % 3 === 0 ? "#7ab3ff" : "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (scene === "distributed-bus") {
      ctx.fillStyle = "#121010";
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      for (let ring = 1; ring <= 4; ring += 1) {
        ctx.strokeStyle = `rgba(212, 87, 74, ${0.16 + ring * 0.08})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, ring * 58, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i += 1) {
        const ang = t * 0.7 + (i * Math.PI) / 4;
        const r = 175 + Math.sin(t * 1.8 + i) * 26;
        const nx = cx + Math.cos(ang) * r;
        const ny = cy + Math.sin(ang) * r * 0.72;
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        ctx.fillStyle = i % 2 === 0 ? "#e87064" : "#f5f5f2";
        ctx.beginPath();
        ctx.arc(nx, ny, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#d4574a";
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 13px 'DM Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("BUS", cx, cy);
    } else if (scene === "cube-shader") {
      ctx.fillStyle = "#0b0b10";
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const size = Math.min(w, h) * 0.24;
      const rx = t * 0.7;
      const ry = t * 1.05;
      const verts = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
      ].map(([x, y, z]) => {
        const x1 = x * Math.cos(ry) - z * Math.sin(ry);
        const z1 = x * Math.sin(ry) + z * Math.cos(ry);
        const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
        const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
        const scale = 3.2 / (3.2 + z2);
        return [cx + x1 * size * scale, cy + y2 * size * scale];
      });
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ];
      const grad = ctx.createLinearGradient(cx - size, cy - size, cx + size, cy + size);
      grad.addColorStop(0, "#9b8cff");
      grad.addColorStop(0.5, "#f7bdf8");
      grad.addColorStop(1, "#6dd5fa");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(verts[a][0], verts[a][1]);
        ctx.lineTo(verts[b][0], verts[b][1]);
        ctx.stroke();
      });
      verts.forEach(([vx, vy]) => {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(vx, vy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (scene === "vision-stream") {
      ctx.fillStyle = "#0e1217";
      ctx.fillRect(0, 0, w, h);
      const boxes = [
        { x: 0.16, y: 0.24, bw: 0.24, bh: 0.42, label: "object_a 0.99", color: "#36d399" },
        { x: 0.52, y: 0.3, bw: 0.28, bh: 0.38, label: "object_b 0.96", color: "#4f8dff" },
      ];
      const scanY = ((t * 140) % h);
      ctx.strokeStyle = "rgba(79, 141, 255, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(w, scanY);
      ctx.stroke();

      boxes.forEach((b, idx) => {
        const dx = Math.sin(t * 1.4 + idx) * 18;
        const dy = Math.cos(t * 1.1 + idx) * 10;
        const bx = b.x * w + dx;
        const by = b.y * h + dy;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(bx, by, b.bw * w, b.bh * h);
        ctx.fillStyle = b.color;
        ctx.fillRect(bx, by - 22, 128, 22);
        ctx.fillStyle = "#0b0e12";
        ctx.font = "700 12px 'DM Sans', sans-serif";
        ctx.fillText(b.label, bx + 8, by - 7);
      });
    } else if (scene === "multi-agent") {
      ctx.fillStyle = "#11131a";
      ctx.fillRect(0, 0, w, h);
      const stages = ["Planner", "Retriever", "Coder", "Verifier"];
      stages.forEach((label, i) => {
        const x = w * (0.16 + i * 0.225);
        const y = h * 0.5;
        const active = Math.floor(t * 1.4) % stages.length === i;
        if (i < stages.length - 1) {
          ctx.strokeStyle = active ? "#f59e0b" : "rgba(255,255,255,0.2)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(x + 62, y);
          ctx.lineTo(x + w * 0.225 - 62, y);
          ctx.stroke();
        }
        ctx.fillStyle = active ? "#242a3a" : "#181c26";
        ctx.strokeStyle = active ? "#f7d23b" : "rgba(255,255,255,0.22)";
        ctx.lineWidth = active ? 2.5 : 1.5;
        drawRoundedRect(ctx, x - 62, y - 34, 124, 68, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = active ? "#f7d23b" : "#e5e7eb";
        ctx.font = "700 14px 'DM Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, x, y);
      });
    } else {
      // portfolio-morph particle ribbon
      ctx.fillStyle = "#121116";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 64; i += 1) {
        const px = (i / 63) * w;
        const py = h * 0.5 + Math.sin(t * 1.8 + i * 0.16) * 76 + Math.cos(t * 0.9 + i * 0.08) * 24;
        const hue = (i * 4 + t * 40) % 360;
        ctx.fillStyle = `hsla(${hue}, 80%, 70%, 0.78)`;
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  const syncMotionCanvasSize = (canvas, entry) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!entry.sized || !entry.w || !entry.h) {
      const rect = canvas.getBoundingClientRect();
      entry.w = rect.width || 960;
      entry.h = rect.height || 540;
      entry.sized = rect.width > 0 && rect.height > 0;
    }
    const width = Math.max(320, Math.floor(entry.w * dpr));
    const height = Math.max(180, Math.floor(entry.h * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    return { width, height, dpr };
  };

  const tickMotionCanvases = (now) => {
    let anyActive = false;
    const t = prefersReducedMotion ? 0.6 : now * 0.001;

    motionCanvases.forEach((entry, canvas) => {
      if (!entry.active) {
        return;
      }
      anyActive = true;
      const { width, height, dpr } = syncMotionCanvasSize(canvas, entry);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      renderMotionScene(ctx, width / dpr, height / dpr, entry.scene, t);
      ctx.restore();
    });

    if (anyActive && !prefersReducedMotion) {
      motionRafId = window.requestAnimationFrame(tickMotionCanvases);
    } else {
      motionRafId = 0;
    }
  };

  const updateActiveMotionCanvases = (activePanel) => {
    motionCanvases.forEach((entry, canvas) => {
      const inActivePanel = activePanel instanceof HTMLElement && activePanel.contains(canvas);
      const slide = canvas.closest("[data-project-gallery-slide], .case-gallery__slide");
      const slideActive = !(slide instanceof HTMLElement) || slide.hasAttribute("data-gallery-active");
      entry.active = Boolean(inActivePanel && slideActive);
      if (entry.active) {
        entry.sized = false;
      }
    });

    if (prefersReducedMotion) {
      tickMotionCanvases(600);
      return;
    }

    if (!motionRafId) {
      motionRafId = window.requestAnimationFrame(tickMotionCanvases);
    }
  };

  const motionResizeObserver =
    typeof window.ResizeObserver === "function"
      ? new window.ResizeObserver((entries) => {
          entries.forEach((observed) => {
            const entry = motionCanvases.get(observed.target);
            if (!entry) return;
            entry.sized = false;
          });
        })
      : null;

  document.querySelectorAll("canvas[data-motion-scene]").forEach((canvas) => {
    if (canvas instanceof HTMLCanvasElement) {
      motionCanvases.set(canvas, {
        scene: canvas.dataset.motionScene || "portfolio-morph",
        active: false,
        sized: false,
        w: 0,
        h: 0,
      });
      motionResizeObserver?.observe(canvas);
    }
  });


  return { updateActiveMotionCanvases };
};
