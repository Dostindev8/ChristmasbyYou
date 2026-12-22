"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CircleCheck, Eye } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { useContentProtection } from "@/lib/protect";
import { WRAPS, cardBoxFor, messageLength, type WrapDef, type WrapId } from "@/lib/studio";

const FADE_MS = 350;
const MIN_FONT_PX = 9;

function SceneLayer({ wrap, active, onLoaded, priority }: { wrap: WrapDef; active: boolean; onLoaded: (id: WrapId) => void; priority: boolean }) {
  const ref = useRef<HTMLImageElement | null>(null);
  // La imagen puede cargar antes de hidratar: `onLoad` se perdería. Se revisa `complete` al montar.
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) onLoaded(wrap.id);
  }, [onLoaded, wrap.id]);
  return (
    <Image
      ref={ref}
      className={`scene-layer${active ? " is-on" : ""}`}
      src={wrap.scene}
      alt=""
      fill
      priority={priority}
      sizes="(max-width: 767px) 100vw, 663px"
      quality={80}
      onLoad={() => onLoaded(wrap.id)}
    />
  );
}

export function LetterPreview({ wrapId, message }: { wrapId: WrapId; message: string }) {
  const { t: tr } = useI18n();
  const wrap = WRAPS.find((w) => w.id === wrapId)!;
  const frameRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLParagraphElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  useContentProtection(frameRef);

  // Capas montadas durante la transición: la anterior queda debajo hasta que la nueva carga y se funde.
  const [layers, setLayers] = useState<WrapId[]>([wrapId]);
  const [loaded, setLoaded] = useState<ReadonlySet<WrapId>>(() => new Set());
  const [flashKey, setFlashKey] = useState(0);
  const [lastWrap, setLastWrap] = useState<WrapId>(wrapId);

  const markLoaded = useCallback((id: WrapId) => {
    setLoaded((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  // Cambio de envoltorio: se conserva la capa anterior y se lanza el destello corto.
  // (Ajuste de estado derivado durante el render; evita el patrón efecto → setState.)
  if (lastWrap !== wrapId) {
    setLastWrap(wrapId);
    setLayers([lastWrap, wrapId]);
    setFlashKey((k) => k + 1);
  }

  const current = layers[layers.length - 1]!;
  const currentLoaded = loaded.has(current);

  useEffect(() => {
    if (layers.length < 2 || !currentLoaded) return;
    const t = window.setTimeout(() => setLayers([current]), FADE_MS + 40);
    return () => window.clearTimeout(t);
  }, [layers, current, currentLoaded]);

  const length = messageLength(message);
  const box = cardBoxFor(length);

  // Ajuste de letra: la mayor tamaño que cabe en la tarjeta. 500 caracteres nunca se cortan.
  const fit = useCallback(() => {
    const frame = frameRef.current;
    const text = textRef.current;
    const body = bodyRef.current;
    if (!frame || !text || !body) return;
    // En pantallas estrechas la tarjeta ocupa más del cuadro; se permite letra relativamente mayor.
    const narrow = frame.clientWidth < 520 ? 1.45 : 1;
    const maxPx = (box.maxFontCqw / 100) * frame.clientWidth * narrow;
    let lo = MIN_FONT_PX;
    let hi = Math.max(maxPx, MIN_FONT_PX);
    for (let i = 0; i < 11; i++) {
      const mid = (lo + hi) / 2;
      text.style.fontSize = `${mid}px`;
      if (text.offsetHeight <= body.clientHeight) lo = mid;
      else hi = mid;
    }
    text.style.fontSize = `${lo}px`;
  }, [box.maxFontCqw]);

  useLayoutEffect(() => {
    fit();
  }, [fit, message, box.tier]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(frame);
    // La tarjeta cambia de tamaño con una transición: se reajusta mientras crece o se encoge.
    if (bodyRef.current) ro.observe(bodyRef.current);
    // La tipografía web cambia las medidas al cargar: se reajusta cuando está lista.
    let alive = true;
    void document.fonts?.ready.then(() => { if (alive) fit(); });
    return () => { alive = false; ro.disconnect(); };
  }, [fit]);

  const logo = wrap.logo;

  return (
    <section className="preview" aria-labelledby="preview-label">
      <h2 className="preview-label" id="preview-label">
        <Eye size={16} aria-hidden />
        {tr.studio.previewTitle}
      </h2>
      <div className="preview-frame protected" ref={frameRef} data-wrap={wrap.id}>
        <span className="watermark" aria-hidden />
        <div className="scene-stack">
          {layers.map((id) => {
            const w = WRAPS.find((x) => x.id === id)!;
            const isCurrent = id === current;
            // Con una sola capa no hay nada que fundir: visible desde el HTML del servidor (mejora el LCP).
            return <SceneLayer key={id} wrap={w} active={layers.length === 1 ? true : isCurrent ? currentLoaded : true} onLoaded={markLoaded} priority={id === "letter"} />;
          })}
        </div>
        <span key={flashKey} className={`scene-flash${flashKey > 0 ? " is-on" : ""}`} aria-hidden />

        {/* Logo oficial real (nunca generado por IA): sobre el sobre en la carta sellada, en la esquina en los demás. */}
        <Image
          className={`preview-logo${logo ? "" : " is-corner"}`}
          src="/brand/lcs-badge.png"
          alt="Logic Code Spot Software Solutions"
          width={342}
          height={292}
          sizes="(max-width: 767px) 20vw, 130px"
          quality={75}
          style={logo ? { left: `${logo.x}%`, top: `${logo.y}%`, width: `${logo.w}%` } : undefined}
        />

        <div
          className="msg-card"
          style={{ width: `${box.widthPct}%`, height: `${box.heightPct}%` }}
          data-tier={box.tier}
          role="group"
          aria-label={tr.studio.cardAria}
        >
          <div className="msg-body" ref={bodyRef}>
            <p className="msg-text" ref={textRef}>
              {message.trim().length > 0 ? message : tr.studio.previewEmpty}
            </p>
          </div>
          <svg className="msg-star" viewBox="0 0 24 24" width="14" height="14" aria-hidden>
            <path d="M12 2l2.6 6.4L21 9.3l-5 4.4 1.6 6.6L12 16.8 6.4 20.3 8 13.7 3 9.3l6.4-.9z" fill="currentColor" />
          </svg>
        </div>

        <p className="preview-status">
          <CircleCheck size={16} aria-hidden />
          <span>{tr.studio.previewStatus}</span>
        </p>
      </div>
    </section>
  );
}
