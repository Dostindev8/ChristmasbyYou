"use client";

import Image from "next/image";
import { useRef, type KeyboardEvent } from "react";
import { useI18n } from "@/i18n/client";
import { WRAPS, type WrapId } from "@/lib/studio";

/** Radiogroup navegable con flechas (patrón WAI-ARIA: tabindex itinerante, la selección sigue al foco). */
export function WrapPicker({ value, onChange, labelledBy }: { value: WrapId; onChange: (id: WrapId) => void; labelledBy: string }) {
  const { t } = useI18n();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function move(to: number) {
    const i = (to + WRAPS.length) % WRAPS.length;
    const w = WRAPS[i]!;
    onChange(w.id);
    refs.current[i]?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        move(index + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        move(index - 1);
        break;
      case "Home":
        e.preventDefault();
        move(0);
        break;
      case "End":
        e.preventDefault();
        move(WRAPS.length - 1);
        break;
    }
  }

  return (
    <div className="wraps" role="radiogroup" aria-labelledby={labelledBy}>
      {WRAPS.map((w, i) => {
        const checked = w.id === value;
        return (
          <button
            key={w.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className={`wrap-tile${checked ? " is-selected" : ""}`}
            onClick={() => onChange(w.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            <span className="wrap-photo">
              <Image src={w.thumb} alt="" fill sizes="(max-width: 767px) 30vw, 140px" quality={70} />
            </span>
            <span className="wrap-label">{t.wraps[w.id]}</span>
          </button>
        );
      })}
    </div>
  );
}
