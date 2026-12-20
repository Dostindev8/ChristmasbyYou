"use client";

import Link from "next/link";
import { useState } from "react";
import { FAQ, TEMPLATES } from "@/lib/copy";
import { AppWindow } from "./AppWindow";
import { GiftArt } from "./GiftArt";
import { Intro } from "./Intro";
import { Village } from "./Village";
import type { GiftKind } from "@/lib/sealing";

export function Landing() {
  const [ready, setReady] = useState(false);
  const [demo, setDemo] = useState<GiftKind>("sealed_letter");
  const [tpl, setTpl] = useState<string>(TEMPLATES[0]!.text);

  if (!ready) return <Intro onDone={() => setReady(true)} />;

  return (
    <AppWindow current="home">
      <section className="hero">
        <div>
          <h1>Get ready for Jolly Christmas</h1>
          <p className="lead">Llena de cariño la Navidad de quien quieres. Arma cartas y regalos virtuales, programa el día y envíalos por WhatsApp: 24, 25, 31 de diciembre o el 6 de enero. Gratis.</p>
          <p className="banner">El mensaje viaja a la persona que indiques. En esta versión tú envías el WhatsApp con un texto ya armado (wa.me). Aguinaldo no manda nada a terceros por su cuenta.</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="btn btn-primary" href="/crear">Crear mi Navidad</Link>
            <Link className="btn btn-ghost" href="/entrar">Ya tengo una Navidad</Link>
          </div>
        </div>
        <Village gifts={4} />
      </section>
      <section className="section" id="como">
        <h2>Cómo funciona</h2>
        <div className="grid3">
          <article className="card"><h3>1. Arma</h3><p>Elige el regalo, el papel y escribe con el corazón (o usa una plantilla).</p></article>
          <article className="card"><h3>2. Elige el día</h3><p>24, 25, 31 de diciembre o Reyes. Todo lo pendiente sale ese día a medianoche.</p></article>
          <article className="card"><h3>3. Llega por WhatsApp</h3><p>Tú envías el enlace sellado al número indicado. Ellos abren la carta sin instalar nada.</p></article>
        </div>
      </section>
      <section className="section">
        <h2>Pruébalo ahora</h2>
        <p className="muted">Armador en vivo, sin guardar.</p>
        <div className="hero">
          <div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(["box", "bag", "ornament", "stocking", "sealed_letter", "party"] as const).map((t) => (
                <button key={t} className="btn btn-ghost" type="button" onClick={() => setDemo(t)}>{t}</button>
              ))}
            </div>
            <label>
              Plantilla
              <select value={tpl} onChange={(e) => setTpl(e.target.value)}>
                {TEMPLATES.map((t) => (
                  <option key={t.id} value={t.text}>{t.cat}: {t.text.slice(0, 48)}…</option>
                ))}
              </select>
            </label>
            <p>{tpl}</p>
            <Link className="btn btn-gold" href="/crear">Guardar esto en mi Navidad</Link>
          </div>
          <div className="card" style={{ display: "grid", placeItems: "center" }}>
            <GiftArt tipo={demo} />
          </div>
        </div>
      </section>
      <section className="section">
        <h2>Privacidad</h2>
        <div className="grid3">
          <article className="card"><h3>Sellado</h3><p>Nadie lee tus regalos antes de tiempo, ni nosotros.</p></article>
          <article className="card"><h3>Tú decides</h3><p>Hasta 2 cartas por número. El destinatario puede decir ALTO.</p></article>
          <article className="card"><h3>Moderación</h3><p>Texto filtrado. Fotos apagadas hasta pasar la compuerta de seguridad.</p></article>
        </div>
      </section>
      <section className="section">
        <h2>Gratis para todos</h2>
        <p className="lead">Hecho por Logic Code Spot. Sin anuncios. Si te gusta, puedes apoyar con una donación.</p>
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
        <button className="btn btn-ghost" type="button" onClick={() => { sessionStorage.removeItem("aguinaldo-intro"); setReady(false); }}>Ver el sobre otra vez</button>
        <p>Hecho por Logic Code Spot</p>
      </footer>
    </AppWindow>
  );
}
