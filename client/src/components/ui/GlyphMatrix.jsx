import { useEffect, useRef } from "react";

const DEFAULT_GLYPHS = "01·•+*/<>[]{}=ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export default function GlyphMatrix({
  glyphs = DEFAULT_GLYPHS,
  cellSize = 14,
  mutationRate = 0.035,
  interval = 110,
  fadeBottom = 0.65,
  color = "rgba(184,255,60,0.7)",
  className = "",
  style,
}) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cols = 0;
    let rows = 0;
    let grid = [];
    let timer = 0;
    let raf = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const chars = Array.from(glyphs && glyphs.length ? glyphs : DEFAULT_GLYPHS);
    const pick = () => chars[Math.floor(Math.random() * chars.length)] || "0";

    const buildGrid = () => {
      grid = Array.from({ length: cols * rows }, () => pick());
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const scale = wrap.offsetWidth / (rect.width || wrap.offsetWidth) || 1;
      const vScale = wrap.offsetHeight / (rect.height || wrap.offsetHeight) || 1;
      width = Math.max(1, Math.floor(rect.width * scale));
      height = Math.max(1, Math.floor(rect.height * vScale));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(1, Math.ceil(width / cellSize));
      rows = Math.max(1, Math.ceil(height / cellSize));
      buildGrid();
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${cellSize - 2}px "IBM Plex Mono", monospace`;
      ctx.textBaseline = "top";
      for (let r = 0; r < rows; r++) {
        const y = r * cellSize;
        const fade =
          fadeBottom > 0 ? Math.max(0, 1 - Math.pow(r / Math.max(1, rows - 1), 1.1) * fadeBottom) : 1;
        ctx.globalAlpha = 0.18 + fade * 0.82;
        ctx.fillStyle = color;
        for (let c = 0; c < cols; c++) {
          const ch = grid[r * cols + c];
          ctx.fillText(ch, c * cellSize, y);
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = () => {
      const total = grid.length;
      const mutations = Math.max(1, Math.floor(total * mutationRate));
      for (let i = 0; i < mutations; i++) {
        const idx = Math.floor(Math.random() * total);
        grid[idx] = pick();
      }
      draw();
    };

    resize();

    if (!reduce) {
      timer = window.setInterval(tick, Math.max(30, interval));
    }

    const ro = new ResizeObserver(() => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(resize);
    });
    ro.observe(wrap);

    return () => {
      window.clearInterval(timer);
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [glyphs, cellSize, mutationRate, interval, fadeBottom, color]);

  return (
    <div ref={wrapRef} className={className} style={{ position: "absolute", inset: 0, ...style }}>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
