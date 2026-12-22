"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { ChevronRight, Mail, RotateCcw } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { useAudio } from "./AudioProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";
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
  const { t } = useI18n();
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
      {t.intro.replay}
    </button>
  );
}

export function IntroGate({ children }: { children: ReactNode }) {
  const phase = useSyncExternalStore(subscribe, read, serverSnapshot);
  const { t } = useI18n();
  const audio = useAudio();
  const timer = useRef<number | undefined>(undefined);
  const skipRef = useRef<HTMLButtonElement | null>(null);

  // El fondo vivo reacciona a la fase (desenfoque → nítido, nieve) y se bloquea el scroll bajo la portada.
  useEffect(() => {
    const el = document.documentElement;
    if (phase === "intro") el.dataset.intro = "0"; // en espera: fondo oscuro y desenfocado hasta que todo cargue
    else if (phase === "opening") el.dataset.intro = "2";
    else delete el.dataset.intro;
    return () => {
      delete el.dataset.intro;
    };
  }, [phase]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // La secuencia solo arranca cuando el fondo, la carta y la tipografía están listos: así la carta nunca aparece
  // antes que el fondo (ni con conexiones lentas). Tope de 3.5 s para no dejar al visitante esperando.
  useEffect(() => {
    if (phase !== "intro") return;
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      cancelled = true;
      document.querySelector(".intro")?.setAttribute("data-ready", "1");
      document.documentElement.dataset.intro = "1";
    };
    const loaded = (img: HTMLImageElement | null) =>
      !img || (img.complete && img.naturalWidth > 0)
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          });
    const cover = document.querySelector<HTMLImageElement>(".intro .cover-img");
    const scene = document.querySelector<HTMLImageElement>(".living-base");
    const fonts = document.fonts?.ready ?? Promise.resolve();
    void Promise.all([loaded(cover), loaded(scene), fonts]).then(() => requestAnimationFrame(start));
    const cap = window.setTimeout(start, 3500);
    return () => {
      cancelled = true;
      window.clearTimeout(cap);
    };
  }, [phase]);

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
        <div className="intro" data-phase={phase} role="dialog" aria-modal="true" aria-label={t.intro.aria}>
          <LanguageSwitcher variant="floating" />
          <button type="button" className="intro-skip" ref={skipRef} onClick={skip}>
            {t.intro.skip}
          </button>
          <span className="intro-lantern" aria-hidden />

          <div className="intro-cover">
            <Image className="cover-img" src="/scene/cover-card-v2.jpg" alt="" fill priority sizes="(max-width: 767px) 100vw, 740px" quality={80} />

            <div className="cover-inside" aria-hidden />

            <div className="cover-lid">
              <Image className="cover-img" src="/scene/cover-card-v2.jpg" alt="" fill sizes="(max-width: 767px) 100vw, 740px" quality={80} />
              <div className="cover-face">
                <Image src="/brand/lcs-badge.png" alt="" width={342} height={292} sizes="(max-width: 767px) 30vw, 160px" quality={75} />
                <p className="cover-title">
                  Christmas<em>Byou</em>
                </p>
                <p className="cover-tag">
                  {t.hero.lineA}
                  <br />
                  {t.hero.lineB} <strong>{t.hero.em}</strong>
                </p>
              </div>
              <span className="cover-sweep" aria-hidden />
            </div>

            <span className="cover-bow" aria-hidden />
            <span className="cover-flash" aria-hidden />
            <SparkBurst active={phase === "opening"} className="cover-sparks" originX={0.53} originY={0.475} />

            <button type="button" className="intro-open" onClick={open} disabled={phase === "opening"}>
              <Mail size={22} aria-hidden />
              <span>{t.intro.open}</span>
              <ChevronRight size={20} aria-hidden />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
