"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Lock, Save, ShieldCheck, Sparkles, Users, type LucideIcon } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { rich } from "@/i18n/rich";
import {
  DEFAULT_TEMPLATE,
  DEFAULT_WRAP,
  MESSAGE_MAX,
  STUDIO_TEMPLATES,
  WRAPS,
  clampMessage,
  messageLength,
  type StudioTemplateId,
  type WrapId,
} from "@/lib/studio";
import { LetterPreview } from "./LetterPreview";
import { SaveModal } from "./SaveModal";
import { WrapPicker } from "./WrapPicker";

const ASSURANCE_ICONS: ReadonlyArray<LucideIcon> = [Lock, Users, ShieldCheck];

export function SantaHat() {
  return (
    <svg className="title-hat" viewBox="0 0 64 56" width="56" height="49" aria-hidden>
      <defs>
        <linearGradient id="hat-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e23a3f" />
          <stop offset="1" stopColor="#8f0e16" />
        </linearGradient>
        <radialGradient id="hat-fur" cx=".5" cy=".4" r=".7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9dfec" />
        </radialGradient>
      </defs>
      <path d="M10 40C12 22 24 8 44 6c-2 8 2 14 10 18 2 4 3 9 2 16z" fill="url(#hat-red)" />
      <path d="M44 6c6 2 12 8 10 18" fill="none" stroke="#7a0b12" strokeOpacity=".35" strokeWidth="2" />
      <ellipse cx="33" cy="42" rx="27" ry="9" fill="url(#hat-fur)" />
      <circle cx="46" cy="7" r="6.5" fill="url(#hat-fur)" />
    </svg>
  );
}

const DRAFT_KEY = "cbu-draft-v1";
type Draft = { wrap: WrapId; template: StudioTemplateId; message: string };

function loadDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<Draft>;
    const wrapOk = WRAPS.some((w) => w.id === d.wrap);
    const tplOk = STUDIO_TEMPLATES.some((t) => t.id === d.template);
    if (!wrapOk || !tplOk || typeof d.message !== "string") return null;
    return { wrap: d.wrap as WrapId, template: d.template as StudioTemplateId, message: clampMessage(d.message) };
  } catch {
    return null;
  }
}

function saveDraft(d: Draft) {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
  } catch {
    /* sin almacenamiento: el borrador solo vive en esta pestaña */
  }
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignorar */
  }
}

export function Studio({ initialTemplate }: { initialTemplate?: StudioTemplateId }) {
  const { locale, t } = useI18n();
  const templateText = (id: StudioTemplateId) => t.studio.templates[id].text;
  const explicitTemplate = initialTemplate !== undefined;
  const uid = useId();
  const [wrap, setWrap] = useState<WrapId>(DEFAULT_WRAP);
  const [template, setTemplate] = useState<StudioTemplateId>(initialTemplate ?? DEFAULT_TEMPLATE);
  const [message, setMessage] = useState<string>(() => templateText(initialTemplate ?? DEFAULT_TEMPLATE));
  // Cambio de idioma: si el mensaje sigue siendo el texto original de la plantilla, se traduce con la interfaz.
  // Si el usuario lo editó, nunca se toca. (Ajuste de estado derivado durante el render.)
  const [seen, setSeen] = useState({ locale, t });
  if (seen.locale !== locale) {
    setSeen({ locale, t });
    if (message === seen.t.studio.templates[template].text) setMessage(templateText(template));
  }
  const [mounted, setMounted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<StudioTemplateId | null>(null);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    // Necesario para el portal de la barra móvil (document.body solo existe en el cliente).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    // Borrador: solo envoltorio, plantilla y texto. Nunca se guarda el teléfono del destinatario.
    const draft = loadDraft();
    if (draft && explicitTemplate === false) {
      setWrap(draft.wrap);
      setTemplate(draft.template);
      setMessage(draft.message);
    }
    setRestored(true);
  }, [explicitTemplate]);

  useEffect(() => {
    if (!restored) return;
    const id = window.setTimeout(() => saveDraft({ wrap, template, message }), 400);
    return () => window.clearTimeout(id);
  }, [restored, wrap, template, message]);

  const count = messageLength(message);
  const empty = message.trim().length === 0;
  // ¿El texto fue editado respecto a la plantilla activa? Si sí, cambiar de plantilla pide confirmación.
  const edited = message.trim() !== "" && message !== templateText(template);

  function chooseTemplate(id: StudioTemplateId) {
    if (id === template) return;
    if (edited) {
      setPendingTemplate(id);
      return;
    }
    setTemplate(id);
    setMessage(templateText(id));
  }

  function confirmTemplate() {
    if (!pendingTemplate) return;
    setTemplate(pendingTemplate);
    setMessage(templateText(pendingTemplate));
    setPendingTemplate(null);
  }

  function save() {
    if (empty) return;
    setSaving(true);
  }

  const saveButton = (cls: string) => (
    <button type="button" className={`btn btn-save ${cls}`} onClick={save} disabled={empty}>
      <Save size={18} aria-hidden />
      {t.studio.save}
    </button>
  );

  return (
    <div className="studio">
      <div className="studio-grid">
        <div className="studio-left">
          <h1 className="studio-title">
            <SantaHat />
            {t.studio.titleA} <em>{t.studio.titleEm}</em>
            <Sparkles className="title-spark" size={22} aria-hidden />
          </h1>
          <p className="studio-lead">{t.studio.lead}</p>

          <div className="step">
            <h2 className="step-label" id={`${uid}-wrap`}>
              <span className="step-n">1</span>{t.studio.step1}
            </h2>
            <WrapPicker value={wrap} onChange={setWrap} labelledBy={`${uid}-wrap`} />
          </div>

          <div className="step">
            <label className="step-label" htmlFor={`${uid}-tpl`}>
              <span className="step-n">2</span>{t.studio.step2}
            </label>
            <div className="select-wrap">
              <Users className="select-ico" size={18} aria-hidden />
              <select
                id={`${uid}-tpl`}
                value={template}
                onChange={(e) => chooseTemplate(e.target.value as StudioTemplateId)}
              >
                {STUDIO_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {t.studio.templates[tpl.id].label}
                  </option>
                ))}
              </select>
              <ChevronDown className="select-chev" size={18} aria-hidden />
            </div>
            {pendingTemplate ? (
              <div className="tpl-confirm" role="alertdialog" aria-live="assertive" aria-label={t.studio.confirmAria}>
                <p>{rich(t.studio.confirmText, { name: <strong>{t.studio.templates[pendingTemplate].label}</strong> })}</p>
                <div className="tpl-confirm-actions">
                  <button type="button" className="btn btn-save" onClick={confirmTemplate}>
                    {t.studio.confirmReplace}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setPendingTemplate(null)}>
                    {t.studio.confirmKeep}
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="step">
            <label className="step-label" htmlFor={`${uid}-msg`}>
              <span className="step-n">3</span>{t.studio.step3}
            </label>
            <div className="msg-field">
              <textarea
                id={`${uid}-msg`}
                value={message}
                onChange={(e) => setMessage(clampMessage(e.target.value))}
                maxLength={2000}
                rows={3}
                aria-describedby={`${uid}-count`}
              />
              <span className={`msg-count${count >= MESSAGE_MAX - 50 ? " is-near" : ""}`} id={`${uid}-count`}>
                {count}/{MESSAGE_MAX}
              </span>
            </div>
          </div>

          {saveButton("save-inline")}
        </div>

        <LetterPreview wrapId={wrap} message={message} />
      </div>

      <section className="assurance" aria-labelledby={`${uid}-calm`}>
        <h2 className="assurance-title" id={`${uid}-calm`}>
          <span aria-hidden className="rule" />
          <em>{t.studio.assuranceTitle}</em>
          <span aria-hidden className="rule" />
        </h2>
        <ul className="assurance-grid">
          {t.studio.assurances.map(({ title, text }, i) => {
            const Icon = ASSURANCE_ICONS[i]!;
            return (
              <li key={title} className="assurance-card">
                <span className="assurance-ico">
                  <Icon size={26} aria-hidden strokeWidth={1.8} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Barra fija en móvil. Va por portal porque `.window` tiene recorte/transformaciones que alterarían el `fixed`. */}
      <SaveModal open={saving} onClose={() => setSaving(false)} onSealed={clearDraft} wrap={wrap} message={message} />

      {mounted ? createPortal(<div className="save-bar">{saveButton("save-fixed")}</div>, document.body) : null}
    </div>
  );
}


