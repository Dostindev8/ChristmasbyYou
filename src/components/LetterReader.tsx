"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Gift, Lock, ShieldAlert } from "lucide-react";
import type { LetterView } from "@/lib/letters";
import { useContentProtection } from "@/lib/protect";
import { WRAPS, type WrapId } from "@/lib/studio";
import { useAudio } from "./AudioProvider";
import { SparkBurst } from "./SparkBurst";

type Shown = Exclude<LetterView, { state: "invalid" }>;

function scene(wrap: WrapId): string {
  return (WRAPS.find((w) => w.id === wrap) ?? WRAPS[0]!).scene;
}

function Frame({ wrap, opening, children }: { wrap: WrapId; opening?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`reader-frame${opening ? " is-opening" : ""}`}>
      <Image className="reader-scene" src={scene(wrap)} alt="" fill priority sizes="(max-width: 767px) 100vw, 720px" quality={80} />
      <Image className="reader-logo" src="/brand/lcs-badge.png" alt="Logic Code Spot Software Solutions" width={342} height={292} sizes="(max-width: 767px) 16vw, 110px" quality={75} />
      {children}
    </div>
  );
}

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

function Sealed({ view }: { view: Extract<Shown, { state: "sealed" }> }) {
  const router = useRouter();
  // Desfase reloj servidor ↔ cliente: la cuenta atrás sigue el reloj del servidor.
  const [offset] = useState(() => new Date(view.serverNow).getTime() - Date.now());
  const target = new Date(view.revealAt).getTime();
  const [left, setLeft] = useState(() => target - new Date(view.serverNow).getTime());

  useEffect(() => {
    let refreshing = 0;
    const id = window.setInterval(() => {
      const remaining = target - (Date.now() + offset);
      setLeft(remaining);
      if (remaining <= 0 && Date.now() - refreshing > 2500) {
        refreshing = Date.now();
        router.refresh();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [target, offset, router]);

  const t = parts(left);
  const unit = (n: number, label: string) => (
    <div className="countdown-unit">
      <b>{String(n).padStart(2, "0")}</b>
      <span>{label}</span>
    </div>
  );
  return (
    <div className="reader-card">
      <Frame wrap={view.wrap}>
        <span className="reader-badge">
          <Lock size={14} aria-hidden /> Carta sellada
        </span>
      </Frame>
      <h1>
        Una carta de Navidad te <em>espera</em>
      </h1>
      <p className="reader-lead">
        Está sellada y se abrirá el <strong>{view.label}</strong>. Hasta entonces el servidor no la entrega a nadie.
      </p>
      <div className="countdown" role="timer" aria-label="Tiempo restante para abrir la carta">
        {unit(t.d, "días")}
        {unit(t.h, "horas")}
        {unit(t.m, "min")}
        {unit(t.s, "seg")}
      </div>
      <p className="reader-note">
        Si no quieres recibir cartas de ChristmasByou, podrás decir ALTO cuando se abra.
      </p>
    </div>
  );
}

/** La carta abierta: sin selección/arrastre/copia, marca de agua discreta y difuminada si la pestaña se oculta. */
function ProtectedLetter({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement | null>(null);
  useContentProtection(ref);
  return (
    <article className="reader-letter protected" ref={ref} aria-label="Tu carta">
      <span className="watermark" aria-hidden />
      {children}
    </article>
  );
}

function Revealed({ view, token }: { view: Extract<Shown, { state: "revealed" }>; token: string }) {
  const audio = useAudio();
  const [phase, setPhase] = useState<"cover" | "opening" | "open">("cover");
  const [confirm, setConfirm] = useState<null | "stop" | "report">(null);
  const [result, setResult] = useState<null | "stopped" | "reported">(null);
  const [busy, setBusy] = useState(false);

  function open() {
    if (phase !== "cover") return;
    // La música arranca en el mismo gesto del clic; si el navegador la bloquea, la carta se abre igual.
    try {
      audio.start();
    } catch {
      /* ignorar */
    }
    setPhase("opening");
    window.setTimeout(() => setPhase("open"), 2200);
  }

  async function act(kind: "stop" | "report") {
    setBusy(true);
    try {
      const url = `/api/cartas/${encodeURIComponent(token)}/${kind === "stop" ? "alto" : "reportar"}`;
      await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({}) });
      setResult(kind === "stop" ? "stopped" : "reported");
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  if (result) {
    return (
      <div className="reader-card">
        <h1>{result === "stopped" ? "Listo, no recibirás más cartas" : "Gracias por avisarnos"}</h1>
        <p className="reader-lead">
          {result === "stopped"
            ? "Registramos tu ALTO. Esta carta y las próximas a este número ya no se mostrarán."
            : "Retuvimos esta carta para revisarla. Ya no se mostrará."}
        </p>
        <Link className="btn btn-ghost" href="/">
          Ir al inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="reader-card">
      {phase !== "open" ? (
        <>
          <Frame wrap={view.wrap} opening={phase === "opening"}>
            <SparkBurst active={phase === "opening"} className="reader-sparks" />
            <span className="reader-badge">
              <Gift size={14} aria-hidden /> {phase === "opening" ? "Abriendo…" : "Tu carta ya puede abrirse"}
            </span>
          </Frame>
          <h1>
            Tienes una carta de <em>Navidad</em>
          </h1>
          <p className="reader-lead">Alguien pensó en ti. Ábrela cuando estés listo.</p>
          <button type="button" className="btn btn-save btn-open-letter" onClick={open} disabled={phase === "opening"}>
            <Gift size={18} aria-hidden /> Abrir Carta
          </button>
        </>
      ) : (
        <>
          <ProtectedLetter>
            <p className="msg">{view.message}</p>
            <p className="sig">{view.anonymous || !view.signature ? "Con cariño, alguien que te quiere" : `— ${view.signature}`}</p>
          </ProtectedLetter>
          <div className="reader-actions">
            {confirm ? (
              <>
                <span role="alert" style={{ alignSelf: "center" }}>
                  {confirm === "stop" ? "¿No quieres recibir más cartas?" : "¿Reportar esta carta? Quedará retenida."}
                </span>
                <button type="button" className="btn btn-save" disabled={busy} onClick={() => act(confirm)}>
                  {busy ? "Enviando…" : "Confirmar"}
                </button>
                <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => setConfirm(null)}>
                  Cancelar
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirm("stop")}>
                  ALTO, no quiero recibir más
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirm("report")}>
                  <ShieldAlert size={16} aria-hidden /> Reportar
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function LetterReader({ view, token }: { view: Shown; token: string }) {
  if (view.state === "sealed") return <Sealed view={view} />;
  if (view.state === "revealed") return <Revealed view={view} token={token} />;
  return (
    <div className="reader-card">
      <h1>
        {view.state === "held"
          ? "Esta carta está en revisión"
          : view.state === "expired"
            ? "Esta carta ya no está disponible"
            : "Esta persona dejó de recibir cartas"}
      </h1>
      <p className="reader-lead">
        {view.state === "held"
          ? "La retuvimos para cuidar a quien la recibe. Aparecerá si pasa la revisión."
          : view.state === "expired"
            ? "Por privacidad, las cartas se eliminan 30 días después de su entrega."
            : "Pidió no recibir más cartas de ChristmasByou, y lo respetamos."}
      </p>
      <Link className="btn btn-ghost" href="/">
        Ir al inicio
      </Link>
    </div>
  );
}
