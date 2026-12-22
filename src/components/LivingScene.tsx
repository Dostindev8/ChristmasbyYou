import Image from "next/image";

/**
 * Fondo persistente (vive en el layout y no se remonta al cambiar de ruta).
 * Fase 1: placa base fotográfica estática + velo de lectura.
 * Fase 3 añade brisa, nieve en Canvas, luz y parallax sobre este mismo contenedor.
 */
export function LivingScene() {
  return (
    <div className="living-scene" aria-hidden>
      <Image className="living-base" src="/scene/bg-desktop.jpg" alt="" fill priority sizes="100vw" quality={80} />
      <div className="living-shade" />
    </div>
  );
}
