"use client";

import Link from "next/link";
import { FAQ, TEMPLATES } from "@/lib/copy";
import { AppWindow } from "./AppWindow";
import { GiftArt } from "./GiftArt";
import { LetterStage } from "./LetterStage";
import { Village } from "./Village";
import { useState } from "react";
import type { GiftKind } from "@/lib/sealing";

export function Landing() {
  const [demo, setDemo] = useState<GiftKind>("sealed_letter");
  const [tpl, setTpl] = useState<string>(TEMPLATES[0]!.text);

  return (
    <LetterStage>
      <AppWindow>
        <section className="hero-app">
          <div>
            <svg className="hat" viewBox="0 0 64 48" aria-hidden>
              <path d="M8 34 L32 4 L56 34 Z" fill="#C8102E" />
              <ellipse cx="32" cy="36" rx="26" ry="8" fill="#F5F8FF" />
              <circle cx="32" cy="6" r="6" fill="#F5F8FF" />
            </svg>
            <h1 className="hero-title">Comparte la magia de la <em>Navidad</em></h1>
            <p className="lead">Crea tus cartas navideñas personalizadas y envíalas por WhatsApp el 24, 25, 31 de diciembre o el 6 de enero.</p>
            <div className="wa-note">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="12" fill="#25D366" /><path d="M7 12c2.4 2.2 4.8 3.4 7.4 4.2l1.6-2.2-2.2-.6c-2 .8-3.8 1.4-5.4 1.2L7 12z" fill="#fff" /></svg>
              <span>El mensaje viaja a la persona que indiques. En esta versión tú envías el WhatsApp con un texto ya armado (wa.me).</span>
            </div>
            <div className="cta-row">
              <Link className="btn btn-primary" href="/crear">Crear mi Navidad →</Link>
              <Link className="btn btn-ghost" href="/entrar">Ya tengo una Navidad →</Link>
            </div>
          </div>
          <Village gifts={6} />
        </section>
        <section className="how" id="como">
          <h2 className="how-head">Cómo funciona</h2>
          <div className="grid3">
            <article className="card-app">
              <div className="n">1</div>
              <h3>Arma tu carta</h3>
              <p>Personaliza tu mensaje con el corazón.</p>
            </article>
            <article className="card-app">
              <div className="n">2</div>
              <h3>Elige el día</h3>
              <p>Selecciona la fecha que prefieras.</p>
            </article>
            <article className="card-app">
              <div className="n">3</div>
              <h3>Envía por WhatsApp</h3>
              <p>Comparte tu carta en un solo clic.</p>
            </article>
          </div>
        </section>
        <section className="section">
          <h2>Pruébalo ahora</h2>
          <p className="muted">Armador en vivo, sin guardar. Elige un envoltorio y una plantilla.</p>
          <div className="hero-app">
            <div>
              <div className="cta-row">
                {(["box", "bag", "ornament", "stocking", "sealed_letter", "party"] as const).map((t) => (
                  <button key={t} className="btn btn-ghost" type="button" onClick={() => setDemo(t)}>{t}</button>
                ))}
              </div>
              <label>
                Plantilla
                <select value={tpl} onChange={(e) => setTpl(e.target.value)}>
                  {TEMPLATES.map((t) => (
                    <option key={t.id} value={t.text}>{t.cat}</option>
                  ))}
                </select>
              </label>
              <p>{tpl}</p>
              <Link className="btn btn-gold" href="/crear">Guardar esto en mi Navidad</Link>
            </div>
            <div className="card-app" style={{ display: "grid", placeItems: "center", minHeight: 180 }}>
              <GiftArt tipo={demo} />
            </div>
          </div>
        </section>
        <section className="section">
          <h2>Privacidad</h2>
          <div className="grid3">
            <article className="card-app"><h3>Sellado</h3><p>Nadie lee tus regalos antes de tiempo, ni nosotros.</p></article>
            <article className="card-app"><h3>Tú decides</h3><p>Hasta 2 cartas por número. El destinatario puede decir ALTO.</p></article>
            <article className="card-app"><h3>Moderación</h3><p>Texto filtrado. Fotos apagadas hasta pasar la compuerta de seguridad.</p></article>
          </div>
        </section>
        <section className="section faq">
          <h2>Preguntas frecuentes</h2>
          {FAQ.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </section>
        <footer className="site">
          <a href="/legal/reglas">Reglas</a>
          <a href="/legal/privacidad">Privacidad</a>
          <a href="/legal/terminos">Términos</a>
          <a href="/legal/reportar">Reportar</a>
          <p>Hecho por Logic Code Spot</p>
        </footer>
      </AppWindow>
    </LetterStage>
  );
}
