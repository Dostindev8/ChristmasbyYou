"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { ChevronRight, Mail, RotateCcw } from "lucide-react";
import { useAudio } from "./AudioProvider";
import { SparkBurst } from "./SparkBurst";

/**
 * Intro + apertura cinemática de la portada (solo en Inicio, una vez por sesión).
 *  · Intro ≤ 5 s con «Saltar» visible desde el primer instante (Esc también salta).
 *  · «Abrir Carta» (~2.5 s): música en el mismo gesto, chispas doradas, la tapa gira en 3D y la
 *    ventana nace desde la carta; el contenido entra en secuencia.
 * Las animaciones viven en CSS (`src/design/intro.css`) y se activan por `data-phase`.
 */

type Phase = "intro" | "opening" | "done";
const KEY = "cbu-intro-seen";
const OPEN_MS = 2700;

let current: Phase | null = null;
const subs = new Set<() => void>();
function read(): Phase {
  if (current === null) {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {
      /* sin almacenamiento: la intro se muestra */
    }
    current = seen ? "done" : "intro";
  }
  return current;
}
function write(p: Phase) {
  current = p;
  if (p === "done") {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* ignorar */
    }
  }
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};
const serverSnapshot = (): Phase => "intro";

/** Botón «Ver intro de nuevo» (se coloca en Inicio). */
export function ReplayIntro() {
  return (
    <button
      type="button"
      className="replay-intro"
      onClick={() => {
        try {
          sessionStorage.removeItem(KEY);
        } catch {
          /* ignorar */
        }
        window.scrollTo({ top: 0 });
        write("intro");
      }}
    >
      <RotateCcw size={16} aria-hidden />
      Ver intro de nuevo
    </button>
  );
}

export function IntroGate({ children }: { children: ReactNode }) {
  const phase = useSyncExternalStore(subscribe, read, serverSnapshot);
  const audio = useAudio();
  const timer = useRef<number | undefined>(undefined);
  const skipRef = useRef<HTMLButtonElement | null>(null);

  // El fondo vivo reacciona a la fase (desenfoque → nítido, nieve) y se bloquea el scroll bajo la portada.
  useEffect(() => {
    const el = document.documentElement;
    if (phase === "intro") el.dataset.intro = "1";
    else if (phase === "opening") el.dataset.intro = "2";
    else delete el.dataset.intro;
    return () => {
      delete el.dataset.intro;
    };
  }, [phase]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const skip = useCallback(() => {
    window.clearTimeout(timer.current);
    write("done");
  }, []);

  const open = useCallback(() => {
    if (read() !== "intro") return;
    audio.start(); // mismo gesto del clic: nunca suena antes
    write("opening");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => write("done"), reduced ? 500 : OPEN_MS);
  }, [audio]);

  useEffect(() => {
    if (phase !== "intro") return;
    skipRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, skip]);

  return (
    <div className="exp" data-phase={phase}>
      <noscript>
        <style>{`.intro{display:none!important}.exp[data-phase="intro"] .exp-content{visibility:visible!important}`}</style>
      </noscript>
      <div className="exp-content" inert={phase === "intro"}>
        {children}
      </div>

      {phase !== "done" ? (
        <div className="intro" data-phase={phase} role="dialog" aria-modal="true" aria-label="Portada de ChristmasByou">
          <button type="button" className="intro-skip" ref={skipRef} onClick={skip}>
            Saltar
          </button>
          <span className="intro-lantern" aria-hidden />

          <div className="intro-cover">
            <Image className="cover-img" src="/scene/cover-card.jpg" alt="" fill priority sizes="(max-width: 767px) 100vw, 740px" quality={80} />

            <div className="cover-brand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/lcs-badge.png" alt="Logic Code Spot Software Solutions" width={342} height={292} />
              <i aria-hidden />
              <span className="codespot">
                code<b>spot</b>
              </span>
            </div>

            <div className="cover-inside" aria-hidden />

            <div className="cover-lid">
              <Image className="cover-img" src="/scene/cover-card.jpg" alt="" fill sizes="(max-width: 767px) 100vw, 740px" quality={80} />
              <div className="cover-face">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/lcs-badge.png" alt="" width={342} height={292} />
                <p className="cover-title">
                  Christmas<em>Byou</em>
                </p>
                <p className="cover-tag">
                  Comparte la magia
                  <br />
                  de la <strong>Navidad</strong>
                </p>
              </div>
              <span className="cover-sweep" aria-hidden />
            </div>

            <span className="cover-bow" aria-hidden />
            <span className="cover-flash" aria-hidden />
            <SparkBurst active={phase === "opening"} className="cover-sparks" originX={0.5} originY={0.93} />

            <button type="button" className="intro-open" onClick={open} disabled={phase === "opening"}>
              <Mail size={22} aria-hidden />
              <span>Abrir Carta</span>
              <ChevronRight size={20} aria-hidden />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
