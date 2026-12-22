"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Check, Copy, Send, X } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { LOCALE_META, type Locale } from "@/i18n/config";
import { format } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { normalizeE164 } from "@/lib/e164";
import { SEND_DATES, type SendDateCode } from "@/lib/limits";
import { LETTER_TZ, nextRevealAt } from "@/lib/reveal";
import type { WrapId } from "@/lib/studio";

/** «25 de diciembre de 2026» / «December 25, 2026» / «25. Dezember 2026»… en la zona horaria oficial de entrega. */
function dateLabel(code: SendDateCode, now: Date, locale: Locale): string {
  const d = nextRevealAt(code, now);
  return new Intl.DateTimeFormat(LOCALE_META[locale].intl, { timeZone: LETTER_TZ, day: "numeric", month: "long", year: "numeric" }).format(d);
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
  const { locale, t } = useI18n();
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
      setError(t.save.errName);
      return;
    }
    if (!normalizeE164(phone).ok) {
      setError(t.save.errPhone);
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
          locale,
        }),
      });
      const data = (await res.json()) as Partial<Done> & { error?: string };
      if (!res.ok || !data.url || !data.waUrl) {
        setError(data.error ?? t.save.errGeneric);
        return;
      }
      setDone({ url: data.url, label: data.label ?? "", waUrl: data.waUrl, limitLeft: data.limitLeft ?? 0 });
      onSealed?.();
    } catch {
      setError(t.save.errNetwork);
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
      setError(t.save.errCopy);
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
        <button type="button" className="save-close" onClick={onClose} aria-label={t.save.closeAria}>
          <X size={20} aria-hidden />
        </button>

        {done ? (
          <div className="save-done">
            <span className="save-done-ico">
              <Check size={28} aria-hidden />
            </span>
            <h2 id={`${uid}-title`}>{t.save.doneTitle}</h2>
            <p>{rich(t.save.doneBody, { label: <strong>{done.label}</strong> })}</p>
            <label className="save-linklabel" htmlFor={`${uid}-link`}>
              {t.save.linkLabel}
            </label>
            <input id={`${uid}-link`} className="save-link" readOnly value={done.url} onFocus={(e) => e.currentTarget.select()} />
            <div className="save-actions">
              <a className="btn btn-save" href={done.waUrl} target="_blank" rel="noopener noreferrer">
                <Send size={18} aria-hidden />
                {t.save.sendWhatsApp}
              </a>
              <button type="button" className="btn btn-ghost save-copy" onClick={copy}>
                <Copy size={16} aria-hidden />
                {copied ? t.save.copied : t.save.copy}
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
                {t.save.another}
              </button>
            </div>
            <p className="save-fine">{format(t.save.fine, { left: done.limitLeft })}</p>
            {error ? (
              <p className="save-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        ) : (
          <form onSubmit={submit} noValidate={false}>
            <h2 id={`${uid}-title`}>{t.save.title}</h2>
            <p className="save-lead">{t.save.lead}</p>

            <label className="save-field" htmlFor={`${uid}-name`}>
              {t.save.nameLabel}
              <input
                id={`${uid}-name`}
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                maxLength={40}
                autoComplete="given-name"
                disabled={anonymous}
                required={!anonymous}
                placeholder={anonymous ? t.save.anonymousPlaceholder : t.save.namePlaceholder}
              />
            </label>
            <label className="save-check">
              <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
              {t.save.anonymousCheck}
            </label>
            {anonymous ? <p className="save-note">{t.save.anonymousNote}</p> : null}

            <label className="save-field" htmlFor={`${uid}-phone`}>
              {t.save.phoneLabel}
              <input
                id={`${uid}-phone`}
                type="tel"
                inputMode="tel"
                autoComplete="off"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.save.phonePlaceholder}
                required
                minLength={7}
                maxLength={24}
              />
              <small>{t.save.phoneHint}</small>
            </label>

            <label className="save-field" htmlFor={`${uid}-date`}>
              {t.save.dateLabel}
              <select id={`${uid}-date`} value={sendDate} onChange={(e) => setSendDate(e.target.value as SendDateCode)}>
                {SEND_DATES.map((code) => (
                  <option key={code} value={code}>
                    {dateLabel(code, now, locale)}
                  </option>
                ))}
              </select>
              <small>{t.save.dateHint}</small>
            </label>

            <label className="save-check">
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} required />
              <span>
                {rich(t.save.terms, {
                  terms: (
                    <a href="/terminos" target="_blank" rel="noopener noreferrer">
                      {t.save.termsLink}
                    </a>
                  ),
                  privacy: (
                    <a href="/privacidad" target="_blank" rel="noopener noreferrer">
                      {t.save.privacyLink}
                    </a>
                  ),
                })}
              </span>
            </label>

            {error ? (
              <p className="save-error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="save-actions">
              <button type="submit" className="btn btn-save" disabled={busy || !terms}>
                {busy ? t.save.busy : t.save.submit}
              </button>
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                {t.save.cancel}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
