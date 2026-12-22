"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Check, Copy, Send, X } from "lucide-react";
import { normalizeE164 } from "@/lib/e164";
import { SEND_DATES, type SendDateCode } from "@/lib/limits";
import { LETTER_TZ, nextRevealAt } from "@/lib/reveal";
import type { WrapId } from "@/lib/studio";

const DATE_NAMES: Record<SendDateCode, string> = {
  "dec-24": "24 de diciembre",
  "dec-25": "25 de diciembre",
  "dec-31": "31 de diciembre",
  "jan-6": "6 de enero",
};

function dateLabel(code: SendDateCode, now: Date): string {
  const d = nextRevealAt(code, now);
  return `${DATE_NAMES[code]} de ${new Intl.DateTimeFormat("es-DO", { timeZone: LETTER_TZ, year: "numeric" }).format(d)}`;
}

type Done = { url: string; label: string; waUrl: string; limitLeft: number };

export function SaveModal({
  open,
  onClose,
  onSealed,
  wrap,
  message,
}: {
  open: boolean;
  onClose: () => void;
  onSealed?: () => void;
  wrap: WrapId;
  message: string;
}) {
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [senderName, setSenderName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [phone, setPhone] = useState("");
  const [sendDate, setSendDate] = useState<SendDateCode>("dec-25");
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [copied, setCopied] = useState(false);
  const [now] = useState(() => new Date());

  // <dialog> nativo: foco atrapado, Escape y fondo inerte sin dependencias.
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    // Ref síncrona: dos envíos en el mismo instante no pueden pasar antes de que React repinte.
    if (inFlight.current) return;
    setError(null);
    if (!anonymous && senderName.trim().length === 0) {
      setError("Escribe tu nombre o marca el envío anónimo.");
      return;
    }
    if (!normalizeE164(phone).ok) {
      setError("Revisa el número de WhatsApp: incluye el código de país. Ejemplo: +1 809 555 0100.");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    try {
      const res = await fetch("/api/cartas", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          wrap,
          message,
          senderName: anonymous ? undefined : senderName,
          anonymous,
          phone,
          sendDate,
          acceptTerms: terms,
        }),
      });
      const data = (await res.json()) as Partial<Done> & { error?: string };
      if (!res.ok || !data.url || !data.waUrl) {
        setError(data.error ?? "No pudimos guardar tu carta. Tu borrador está a salvo: inténtalo de nuevo.");
        return;
      }
      setDone({ url: data.url, label: data.label ?? "", waUrl: data.waUrl, limitLeft: data.limitLeft ?? 0 });
      onSealed?.();
    } catch {
      setError("No pudimos conectar. Tu borrador está a salvo: revisa tu conexión e inténtalo de nuevo.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function copy() {
    if (!done) return;
    try {
      await navigator.clipboard.writeText(done.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("No pudimos copiar el enlace. Selecciónalo y cópialo manualmente.");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="save-dialog"
      aria-labelledby={`${uid}-title`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="save-card">
        <button type="button" className="save-close" onClick={onClose} aria-label="Cerrar">
          <X size={20} aria-hidden />
        </button>

        {done ? (
          <div className="save-done">
            <span className="save-done-ico">
              <Check size={28} aria-hidden />
            </span>
            <h2 id={`${uid}-title`}>Tu carta está sellada</h2>
            <p>
              Se abrirá el <strong>{done.label}</strong>. Hasta entonces nuestro servidor no la entrega a nadie, ni siquiera a quien reciba el enlace.
            </p>
            <label className="save-linklabel" htmlFor={`${uid}-link`}>
              Enlace de la carta
            </label>
            <input id={`${uid}-link`} className="save-link" readOnly value={done.url} onFocus={(e) => e.currentTarget.select()} />
            <div className="save-actions">
              <a className="btn btn-save" href={done.waUrl} target="_blank" rel="noopener noreferrer">
                <Send size={18} aria-hidden />
                Enviar por WhatsApp
              </a>
              <button type="button" className="btn btn-ghost save-copy" onClick={copy}>
                <Copy size={16} aria-hidden />
                {copied ? "¡Enlace copiado!" : "Copiar enlace"}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setDone(null);
                  setPhone("");
                  setTerms(false);
                  setError(null);
                }}
              >
                Sellar otra carta
              </button>
            </div>
            <p className="save-fine">
              Se abre tu WhatsApp con el texto ya escrito y tú decides si lo envías: el mensaje sale de tu teléfono, no es automático ni se programa. Quedan {done.limitLeft} de 2 cartas para este número.
            </p>
            {error ? (
              <p className="save-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        ) : (
          <form onSubmit={submit} noValidate={false}>
            <h2 id={`${uid}-title`}>Guardar en mi Navidad</h2>
            <p className="save-lead">Sellamos tu carta y te damos un enlace para enviarlo por WhatsApp.</p>

            <label className="save-field" htmlFor={`${uid}-name`}>
              Tu nombre
              <input
                id={`${uid}-name`}
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                maxLength={40}
                autoComplete="given-name"
                disabled={anonymous}
                required={!anonymous}
                placeholder={anonymous ? "Carta anónima" : "Ej. Dostin"}
              />
            </label>
            <label className="save-check">
              <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
              Firmar como anónimo
            </label>
            {anonymous ? (
              <p className="save-note">Tu nombre no aparecerá en la carta. El WhatsApp con el enlace sale de tu número, así que quien lo reciba puede saber que fuiste tú.</p>
            ) : null}

            <label className="save-field" htmlFor={`${uid}-phone`}>
              WhatsApp del destinatario
              <input
                id={`${uid}-phone`}
                type="tel"
                inputMode="tel"
                autoComplete="off"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 809 555 0100"
                required
                minLength={7}
                maxLength={24}
              />
              <small>Con código de país. Hasta 2 cartas por número.</small>
            </label>

            <label className="save-field" htmlFor={`${uid}-date`}>
              ¿Cuándo se abre?
              <select id={`${uid}-date`} value={sendDate} onChange={(e) => setSendDate(e.target.value as SendDateCode)}>
                {SEND_DATES.map((code) => (
                  <option key={code} value={code}>
                    {dateLabel(code, now)}
                  </option>
                ))}
              </select>
              <small>Hora de República Dominicana. Antes de esa fecha la carta permanece sellada.</small>
            </label>

            <label className="save-check">
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} required />
              <span>
                Acepto los{" "}
                <a href="/terminos" target="_blank" rel="noopener noreferrer">
                  términos
                </a>{" "}
                y la{" "}
                <a href="/privacidad" target="_blank" rel="noopener noreferrer">
                  política de privacidad
                </a>
                .
              </span>
            </label>

            {error ? (
              <p className="save-error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="save-actions">
              <button type="submit" className="btn btn-save" disabled={busy || !terms}>
                {busy ? "Sellando…" : "Sellar mi carta"}
              </button>
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}

