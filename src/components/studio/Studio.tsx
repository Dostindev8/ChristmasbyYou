"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Lock, Save, ShieldCheck, Sparkles, Users, type LucideIcon } from "lucide-react";
import {
  DEFAULT_TEMPLATE,
  DEFAULT_WRAP,
  MESSAGE_MAX,
  STUDIO_TEMPLATES,
  clampMessage,
  messageLength,
  templateText,
  type StudioTemplateId,
  type WrapId,
} from "@/lib/studio";
import { LetterPreview } from "./LetterPreview";
import { SaveModal } from "./SaveModal";
import { WrapPicker } from "./WrapPicker";

const ASSURANCES: ReadonlyArray<{ Icon: LucideIcon; title: string; text: string }> = [
  { Icon: Lock, title: "Privacidad", text: "Tu carta no se muestra antes de la fecha que elijas." },
  { Icon: Users, title: "Tú decides", text: "Hasta 2 cartas por número. El destinatario puede decir ALTO." },
  { Icon: ShieldCheck, title: "Moderación", text: "Texto filtrado. Fotos apagadas hasta pasar la compuerta de seguridad." },
];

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

export function Studio({ initialTemplate = DEFAULT_TEMPLATE }: { initialTemplate?: StudioTemplateId }) {
  const uid = useId();
  const [wrap, setWrap] = useState<WrapId>(DEFAULT_WRAP);
  const [template, setTemplate] = useState<StudioTemplateId>(initialTemplate);
  const [message, setMessage] = useState<string>(() => templateText(initialTemplate));
  const [mounted, setMounted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Necesario para el portal de la barra móvil (document.body solo existe en el cliente).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const count = messageLength(message);
  const empty = message.trim().length === 0;

  function save() {
    if (empty) return;
    setSaving(true);
  }

  const saveButton = (cls: string) => (
    <button type="button" className={`btn btn-save ${cls}`} onClick={save} disabled={empty}>
      <Save size={18} aria-hidden />
      Guardar en mi Navidad
    </button>
  );

  return (
    <div className="studio">
      <div className="studio-grid">
        <div className="studio-left">
          <h1 className="studio-title">
            <SantaHat />
            Pruébalo <em>ahora</em>
            <Sparkles className="title-spark" size={22} aria-hidden />
          </h1>
          <p className="studio-lead">
            Diseña tu carta navideña en tiempo real. Elige un envoltorio, personaliza tu mensaje y prepara una felicitación especial.
          </p>

          <div className="step">
            <h2 className="step-label" id={`${uid}-wrap`}>
              <span className="step-n">1</span>Elige tu envoltorio
            </h2>
            <WrapPicker value={wrap} onChange={setWrap} labelledBy={`${uid}-wrap`} />
          </div>

          <div className="step">
            <label className="step-label" htmlFor={`${uid}-tpl`}>
              <span className="step-n">2</span>Selecciona una plantilla
            </label>
            <div className="select-wrap">
              <Users className="select-ico" size={18} aria-hidden />
              <select
                id={`${uid}-tpl`}
                value={template}
                onChange={(e) => {
                  const id = e.target.value as StudioTemplateId;
                  setTemplate(id);
                  setMessage(templateText(id));
                }}
              >
                {STUDIO_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="select-chev" size={18} aria-hidden />
            </div>
          </div>

          <div className="step">
            <label className="step-label" htmlFor={`${uid}-msg`}>
              <span className="step-n">3</span>Personaliza tu mensaje
            </label>
            <div className="msg-field">
              <textarea
                id={`${uid}-msg`}
                value={message}
                onChange={(e) => setMessage(clampMessage(e.target.value))}
                maxLength={MESSAGE_MAX * 2}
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
          <em>Tu Navidad, con tranquilidad</em>
          <span aria-hidden className="rule" />
        </h2>
        <ul className="assurance-grid">
          {ASSURANCES.map(({ Icon, title, text }) => (
            <li key={title} className="assurance-card">
              <span className="assurance-ico">
                <Icon size={26} aria-hidden strokeWidth={1.8} />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Barra fija en móvil. Va por portal porque `.window` tiene recorte/transformaciones que alterarían el `fixed`. */}
      <SaveModal open={saving} onClose={() => setSaving(false)} wrap={wrap} message={message} />

      {mounted ? createPortal(<div className="save-bar">{saveButton("save-fixed")}</div>, document.body) : null}
    </div>
  );
}


