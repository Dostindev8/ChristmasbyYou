"use client";

import { useEffect, useState } from "react";
import { LcsBadge } from "./LcsBadge";

export function Intro({ onDone }: { onDone: () => void }) {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReduce(mq.matches);
      if (sessionStorage.getItem("aguinaldo-intro") === "done") onDone();
    }, 0);
    return () => window.clearTimeout(id);
  }, [onDone]);

  useEffect(() => {
    if (reduce) return;
    const t = window.setTimeout(() => {
      sessionStorage.setItem("aguinaldo-intro", "done");
      onDone();
    }, 9000);
    return () => window.clearTimeout(t);
  }, [onDone, reduce]);

  return (
    <div className="envelope-scene">
      <button className="skip" type="button" onClick={() => { sessionStorage.setItem("aguinaldo-intro", "done"); onDone(); }}>
        Entrar directo
      </button>
      <div style={{ textAlign: "center" }}>
        <LcsBadge />
        <div className="envelope" style={{ margin: "24px auto", position: "relative" }}>
          <div className="pocket" />
          <div className="ribbon-h" />
          <div className="letter-sheet">
            <p className="display" style={{ fontSize: 36, margin: 0 }}>Feliz Navidad</p>
            <p>Que la magia de estas fiestas llene tu vida de alegría, paz y esperanza.</p>
            <p>Aquí tu cariño se envuelve, se sella y llega justo cuando más se necesita.</p>
            <p>Arma tu Navidad. Nosotros hacemos que llegue.</p>
          </div>
          <button className="wax" type="button" aria-label="Abrir el sobre" onClick={() => { sessionStorage.setItem("aguinaldo-intro", "done"); onDone(); }}>
            <span aria-hidden>🌲</span>
          </button>
        </div>
        <p className="muted">Hecho por Logic Code Spot</p>
      </div>
    </div>
  );
}
