"use client";

import { useEffect, type RefObject } from "react";

/**
 * Disuasión ligera para la carta y su vista previa (NO es una garantía: nada impide una captura de pantalla).
 * Bloquea selección, arrastre, copia y menú contextual SOLO dentro del elemento protegido, y lo difumina cuando
 * la pestaña deja de estar visible. Nunca se aplica a campos de texto: escribir, pegar, hacer zoom y los
 * lectores de pantalla siguen funcionando.
 */
export function useContentProtection(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stop = (e: Event) => e.preventDefault();
    const events = ["contextmenu", "dragstart", "selectstart", "copy", "cut"] as const;
    events.forEach((ev) => el.addEventListener(ev, stop));
    const sync = () => el.classList.toggle("is-tab-hidden", document.hidden);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      events.forEach((ev) => el.removeEventListener(ev, stop));
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ref]);
}
