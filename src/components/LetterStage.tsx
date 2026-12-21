"use client";

import { useEffect, useState, type ReactNode } from "react";

export function LetterStage({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [coverGone, setCoverGone] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (motion || sessionStorage.getItem("aguinaldo-intro") === "done") {
        setOpen(true);
        setCoverGone(true);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  function openLetter() {
    sessionStorage.setItem("aguinaldo-intro", "done");
    setOpen(true);
    window.setTimeout(() => setCoverGone(true), 900);
  }

  function replay() {
    sessionStorage.removeItem("aguinaldo-intro");
    setCoverGone(false);
    setOpen(false);
  }

  return (
    <div className="letter-stage">
      {!open ? (
        <button className="skip" type="button" onClick={openLetter}>Entrar directo</button>
      ) : null}
      <div>
        <div className={`book ${open ? "is-open" : ""}`}>
          <div className="page">{children}</div>
          {!coverGone ? (
            <div className="cover" aria-hidden={open}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="cover-art" src="/media/letter-cover.jpg" alt="" />
            </div>
          ) : null}
        </div>
        {!open ? (
          <div className="open-wrap">
            <button className="btn btn-open" type="button" onClick={openLetter}>
              Abrir Carta
            </button>
          </div>
        ) : (
          <p className="muted replay-row">
            <button className="btn btn-ghost" type="button" onClick={replay}>Ver la carta otra vez</button>
          </p>
        )}
      </div>
    </div>
  );
}
