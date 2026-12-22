import type { CSSProperties } from "react";

/**
 * Guirnalda de luces cálidas sobre el borde superior de la ventana.
 * Decorativa (aria-hidden), sin JS: cada foco parpadea con CSS y su propio desfase.
 */
const SWAGS = 4;
const PER = 9;
const COLORS = ["#ffd27a", "#ff6b5e", "#ffe9b0", "#7fd6ff", "#ffb24a", "#ff8a7a"];

const bulbs = Array.from({ length: SWAGS * PER }, (_, i) => {
  const swag = Math.floor(i / PER);
  const k = (i % PER) / (PER - 1); // 0..1 dentro de la curva
  const x = ((swag + k) / SWAGS) * 100;
  const sag = Math.sin(k * Math.PI) * 15; // px de caída
  return {
    x,
    y: sag,
    color: COLORS[(i * 7 + swag) % COLORS.length]!,
    delay: ((i * 37) % 23) / 10,
    dur: 1.8 + ((i * 13) % 17) / 10,
  };
});

export function Garland() {
  return (
    <div className="garland" aria-hidden>
      <svg viewBox="0 0 400 24" preserveAspectRatio="none" className="garland-wire">
        {Array.from({ length: SWAGS }, (_, s) => (
          <path key={s} d={`M${s * 100} 2 Q${s * 100 + 50} 28 ${s * 100 + 100} 2`} fill="none" stroke="rgba(8,16,36,0.85)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {bulbs.map((b, i) => (
        <i
          key={i}
          className="bulb"
          style={{ left: `${b.x}%`, top: `${b.y + 3}px`, "--c": b.color, "--d": `${b.delay}s`, "--t": `${b.dur}s` } as CSSProperties}
        />
      ))}
    </div>
  );
}
