"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Fondo vivo persistente (vive en el layout y no se remonta al cambiar de ruta).
 *  · Placa base fotográfica (escritorio / móvil con <picture>).
 *  · Brisa: balanceo mínimo de la placa + ráfaga suave cada 8–14 s que también empuja la nieve.
 *  · Nieve en Canvas 2D, 3 profundidades, sprites pre-renderizados, DPR ≤ 2.
 *  · Luz: parpadeo irregular de focos cálidos (árbol, farol, ventanas) y bokeh tenue.
 *  · Parallax ≤ 8 px con puntero (se desactiva en táctil).
 * Pausa con la pestaña oculta, baja partículas si caen los FPS y queda estática con prefers-reduced-motion.
 */

type Flake = { x: number; y: number; z: 0 | 1 | 2; r: number; vy: number; ph: number; sw: number; spr: number };
type Glow = { x: number; y: number; r: number; hue: number; base: number; ph: number; sp: number };

// Posiciones relativas (0–1) de luces cálidas sobre la placa; desktop y móvil.
const GLOWS_DESKTOP: ReadonlyArray<Omit<Glow, "ph" | "sp">> = [
  { x: 0.1, y: 0.44, r: 0.1, hue: 40, base: 0.34 },
  { x: 0.17, y: 0.62, r: 0.08, hue: 36, base: 0.28 },
  { x: 0.05, y: 0.3, r: 0.07, hue: 42, base: 0.26 },
  { x: 0.82, y: 0.44, r: 0.075, hue: 38, base: 0.36 },
  { x: 0.9, y: 0.48, r: 0.06, hue: 40, base: 0.3 },
  { x: 0.7, y: 0.36, r: 0.05, hue: 38, base: 0.22 },
];
const GLOWS_MOBILE: ReadonlyArray<Omit<Glow, "ph" | "sp">> = [
  { x: 0.16, y: 0.3, r: 0.22, hue: 40, base: 0.3 },
  { x: 0.12, y: 0.46, r: 0.2, hue: 36, base: 0.26 },
  { x: 0.82, y: 0.56, r: 0.17, hue: 38, base: 0.36 },
  { x: 0.55, y: 0.57, r: 0.12, hue: 40, base: 0.22 },
];

function sprite(size: number, alpha: number, blur: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, `rgba(255,255,255,${alpha})`);
  grad.addColorStop(Math.max(0.05, 1 - blur), `rgba(240,246,255,${alpha * 0.85})`);
  grad.addColorStop(1, "rgba(240,246,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

const common = { alt: "", sizes: "100vw", quality: 70 } as const;
const bgDesktop = getImageProps({ ...common, src: "/scene/bg-desktop.jpg", width: 1280, height: 720 }).props;
const bgMobile = getImageProps({ ...common, src: "/scene/bg-mobile.jpg", width: 720, height: 1280 }).props;

export function LivingScene() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const baseRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // La animación arranca cuando el navegador está libre (tras hidratar y pintar): protege el LCP y el TBT.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setReady(true), { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setReady(true), 600);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = rootRef.current;
    const base = baseRef.current;
    const canvas = canvasRef.current;
    if (!root || !base || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

    // Sprites: lejana (pequeña y nítida), media, cercana (grande y desenfocada).
    const sprites = [sprite(16, 0.7, 0.35), sprite(32, 0.85, 0.5), sprite(96, 0.8, 0.85)] as const;
    const dprMax = 2;
    let dpr = Math.min(window.devicePixelRatio || 1, dprMax);
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let glows: Glow[] = [];
    let scale = 1; // factor de densidad (baja si caen los FPS)

    const targetCount = () => (w < 768 ? 120 : 330);
    const makeFlake = (initial: boolean): Flake => {
      const z = (Math.random() < 0.5 ? 0 : Math.random() < 0.7 ? 1 : 2) as 0 | 1 | 2;
      const r = z === 0 ? 1.1 + Math.random() * 1.2 : z === 1 ? 2.2 + Math.random() * 2 : 6 + Math.random() * 7;
      const vy = z === 0 ? 18 + Math.random() * 12 : z === 1 ? 34 + Math.random() * 22 : 70 + Math.random() * 40;
      return { x: Math.random() * w, y: initial ? Math.random() * h : -r * 2, z, r, vy, ph: Math.random() * 6.28, sw: 8 + Math.random() * 22, spr: z };
    };
    const rebuild = () => {
      const n = Math.round(targetCount() * scale);
      flakes = Array.from({ length: n }, () => makeFlake(true));
      const src = w < 768 ? GLOWS_MOBILE : GLOWS_DESKTOP;
      glows = src.map((g) => ({ ...g, ph: Math.random() * 100, sp: 0.8 + Math.random() * 2.2 }));
    };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, dprMax);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuild();
    };
    resize();

    // Ráfaga: valor suave 0..1 que sube y baja; la misma mueve nieve y placa.
    let nextGust = performance.now() + 4000 + Math.random() * 4000;
    let gustStart = -1;
    let gustDur = 3600;
    let gustDir = 1;
    let gust = 0;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;

    const onMove = (e: PointerEvent) => {
      if (touch) return;
      tx = (e.clientX / w - 0.5) * 2;
      ty = (e.clientY / h - 0.5) * 2;
    };
    if (!touch && !reduced) window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", resize);

    let raf = 0;
    let last = performance.now();
    let fpsAcc = 0;
    let fpsN = 0;
    let lowFpsFor = 0;

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, w, h);
      const ts = t / 1000;

      // Luz: parpadeo irregular (suma de senos + destello ocasional).
      ctx.globalCompositeOperation = "lighter";
      for (const g of glows) {
        const f = 0.62 + 0.22 * Math.sin(ts * g.sp + g.ph) + 0.16 * Math.sin(ts * g.sp * 2.7 + g.ph * 1.7) + (Math.sin(ts * 0.9 + g.ph * 3) > 0.96 ? 0.18 : 0);
        const R = g.r * Math.max(w, h);
        const gr = ctx.createRadialGradient(g.x * w, g.y * h, 0, g.x * w, g.y * h, R);
        gr.addColorStop(0, `hsla(${g.hue}, 100%, 66%, ${g.base * f})`);
        gr.addColorStop(0.5, `hsla(${g.hue}, 100%, 55%, ${g.base * f * 0.28})`);
        gr.addColorStop(1, `hsla(${g.hue}, 100%, 50%, 0)`);
        ctx.fillStyle = gr;
        ctx.fillRect(g.x * w - R, g.y * h - R, R * 2, R * 2);
      }

      // Nieve.
      ctx.globalCompositeOperation = "source-over";
      const wind = gust * 70 * gustDir;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]!;
        const depth = f.z === 0 ? 0.5 : f.z === 1 ? 1 : 1.9;
        f.y += f.vy * dt;
        f.x += (Math.sin(ts * 0.7 + f.ph) * f.sw * 0.6 + wind * depth * 0.55) * dt;
        if (f.y - f.r > h) { flakes[i] = makeFlake(false); continue; }
        if (f.x > w + 20) f.x = -20;
        else if (f.x < -20) f.x = w + 20;
        const s = f.r * 2;
        ctx.globalAlpha = f.z === 2 ? 0.55 : f.z === 1 ? 0.8 : 0.65;
        ctx.drawImage(sprites[f.spr]!, f.x - f.r, f.y - f.r, s, s);
      }
      ctx.globalAlpha = 1;
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;

      // Control de ráfagas.
      if (gustStart < 0 && t >= nextGust) {
        gustStart = t;
        gustDur = 3000 + Math.random() * 1800;
        gustDir = Math.random() < 0.7 ? 1 : -1;
      }
      if (gustStart >= 0) {
        const k = (t - gustStart) / gustDur;
        if (k >= 1) {
          gustStart = -1;
          gust = 0;
          nextGust = t + 8000 + Math.random() * 6000;
        } else gust = Math.sin(k * Math.PI) ** 2;
      }

      // Parallax suave y balanceo de la placa (0.3°–1.2° según ráfaga).
      px += (tx - px) * Math.min(1, dt * 3);
      py += (ty - py) * Math.min(1, dt * 3);
      const sway = Math.sin(t / 1000 / 6.5 * Math.PI * 2) * 0.3 + Math.sin(t / 1000 / 4.3 * Math.PI * 2 + 1.3) * 0.12 + gust * gustDir * 0.7;
      base.style.transform = `translate3d(${(px * -8 + gust * gustDir * 5).toFixed(2)}px, ${(py * -6).toFixed(2)}px, 0) rotate(${sway.toFixed(3)}deg) scale(1.045)`;

      draw(t, dt);

      // Si los FPS bajan de ~40 durante 2 s, se reduce la densidad (mínimo 35 %).
      fpsAcc += dt;
      fpsN += 1;
      if (fpsAcc >= 1) {
        const fps = fpsN / fpsAcc;
        fpsAcc = 0;
        fpsN = 0;
        lowFpsFor = fps < 40 ? lowFpsFor + 1 : 0;
        if (lowFpsFor >= 2 && scale > 0.35) {
          scale = Math.max(0.35, scale - 0.2);
          lowFpsFor = 0;
          flakes.length = Math.round(targetCount() * scale);
        }
      }
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduced) start();
    };

    if (reduced) {
      // Escena estática: un solo fotograma con luces y nieve quieta.
      draw(0, 0);
      base.style.transform = "scale(1.045)";
    } else {
      document.addEventListener("visibilitychange", onVis);
      start();
    }

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
    };
  }, [ready]);

  return (
    <div className="living-scene" ref={rootRef} aria-hidden>
      <div className="living-base-wrap" ref={baseRef}>
        <picture>
          <source media="(max-width: 767px)" srcSet={bgMobile.srcSet} sizes="100vw" />
          {/* getImageProps entrega AVIF/WebP responsivo vía el optimizador y conserva la dirección de arte móvil/escritorio. */}
          <img {...bgDesktop} className="living-base" alt="" loading="eager" fetchPriority="high" decoding="async" />
        </picture>
      </div>
      <canvas className="living-snow" ref={canvasRef} />
      <div className="living-shade" />
    </div>
  );
}
