"use client";

import { useEffect, useRef } from "react";

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; hue: number };

/** Chispas doradas de un solo disparo (60–90). Se omite con prefers-reduced-motion. */
export function SparkBurst({ active, className, originX = 0.5, originY = 0.55 }: { active: boolean; className?: string; originX?: number; originY?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.scale(dpr, dpr);

    const count = 60 + Math.floor(Math.random() * 31);
    const parts: P[] = Array.from({ length: count }, () => {
      const a = Math.random() * Math.PI * 2;
      const s = 90 + Math.random() * 260;
      return {
        x: w * originX,
        y: h * originY,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 90,
        life: 0,
        max: 1.1 + Math.random() * 1.1,
        r: 1.2 + Math.random() * 2.4,
        hue: 38 + Math.random() * 12,
      };
    });

    let raf = 0;
    let last = performance.now();
    const step = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      let alive = 0;
      for (const p of parts) {
        p.life += dt;
        if (p.life >= p.max) continue;
        alive += 1;
        p.vy += 220 * dt;
        p.vx *= 0.992;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const k = 1 - p.life / p.max;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `hsla(${p.hue}, 100%, 78%, ${0.95 * k})`);
        g.addColorStop(1, `hsla(${p.hue}, 100%, 55%, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (alive > 0) raf = requestAnimationFrame(step);
      else ctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, originX, originY]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
