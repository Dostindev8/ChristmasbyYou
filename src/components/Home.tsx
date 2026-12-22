import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MessageCircle, Play, SquarePen, Wand2 } from "lucide-react";
import { AppWindow } from "./AppWindow";
import { ReplayIntro } from "./IntroGate";
import { SantaHat } from "./studio/Studio";

const STEPS = [
  { Icon: Wand2, title: "1. Arma tu carta", text: "Personaliza tu mensaje con el corazón.", tone: "violet" },
  { Icon: CalendarDays, title: "2. Elige la fecha", text: "Selecciona el día que prefieras (24, 25, 31 de diciembre o 6 de enero).", tone: "navy" },
  { Icon: MessageCircle, title: "3. Envía por WhatsApp", text: "Comparte tu carta en un solo clic.", tone: "green" },
] as const;

export function Home() {
  return (
    <AppWindow>
      <div className="home">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-copy">
            <h1 id="home-title">
              <SantaHat />
              Comparte la magia
              <br className="home-br" />
              de la <em>Navidad</em>
            </h1>
            <p className="home-lead">Crea tus cartas navideñas personalizadas y envíalas por WhatsApp en pocos pasos.</p>
            <p className="home-notice">
              <MessageCircle size={18} aria-hidden />
              <span>El mensaje viaja a la persona que indiques. Se envía por WhatsApp con un texto ya armado.</span>
            </p>
            <div className="home-cta">
              <Link className="btn btn-save home-primary" href="/crear">
                <SquarePen size={18} aria-hidden />
                Crear mi Navidad <span aria-hidden>→</span>
              </Link>
              <Link className="btn home-secondary" href="/ejemplos">
                <Play size={16} aria-hidden />
                Ver ejemplos
              </Link>
            </div>
          </div>
          <div className="home-art">
            <Image src="/scene/home-scene.jpg" alt="Carta crema con lazo rojo junto a un farol encendido, un muñeco de nieve, un regalo y una cabaña iluminada" fill priority sizes="(max-width: 899px) 100vw, 640px" quality={80} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="home-logo" src="/brand/lcs-badge.png" alt="Logic Code Spot Software Solutions" width={342} height={292} />
            <p className="home-card-text" aria-hidden>Feliz<br />Navidad</p>
            <span className="home-art-shine" aria-hidden />
          </div>
        </section>

        <section className="home-how" aria-labelledby="how-title">
          <h2 id="how-title">
            <span>¿Cómo funciona?</span>
            <i aria-hidden />
          </h2>
          <ol className="home-steps">
            {STEPS.map(({ Icon, title, text, tone }) => (
              <li key={title} className="home-step">
                <span className={`home-step-ico is-${tone}`}>
                  <Icon size={26} aria-hidden strokeWidth={1.8} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="home-replay"><ReplayIntro /></div>
        </section>
      </div>
    </AppWindow>
  );
}

