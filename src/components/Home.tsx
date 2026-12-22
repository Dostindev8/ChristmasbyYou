import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MessageCircle, Play, SquarePen, Wand2 } from "lucide-react";
import { getDictionary } from "@/i18n/server";
import { AppWindow } from "./AppWindow";
import { ReplayIntro } from "./IntroGate";
import { SantaHat } from "./studio/Studio";

const STEP_ICONS = [
  { Icon: Wand2, tone: "violet" },
  { Icon: CalendarDays, tone: "navy" },
  { Icon: MessageCircle, tone: "green" },
] as const;

export async function Home() {
  const { t } = await getDictionary();
  return (
    <AppWindow>
      <div className="home">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-copy">
            <h1 id="home-title">
              <SantaHat />
              {t.hero.lineA}{" "}
              <br className="home-br" />
              {t.hero.lineB} <em>{t.hero.em}</em>
            </h1>
            <p className="home-lead">{t.home.lead}</p>
            <p className="home-notice">
              <MessageCircle size={18} aria-hidden />
              <span>{t.home.notice}</span>
            </p>
            <div className="home-cta">
              <Link className="btn btn-save home-primary" href="/crear">
                <SquarePen size={18} aria-hidden />
                {t.home.ctaCreate} <span aria-hidden>→</span>
              </Link>
              <Link className="btn home-secondary" href="/ejemplos">
                <Play size={16} aria-hidden />
                {t.home.ctaExamples}
              </Link>
            </div>
          </div>
          <div className="home-art">
            <Image src="/scene/home-scene.jpg" alt={t.home.artAlt} fill priority sizes="(max-width: 899px) 100vw, 640px" quality={80} />
            <Image className="home-logo" src="/brand/lcs-badge.png" alt="Logic Code Spot Software Solutions" width={342} height={292} sizes="(max-width: 767px) 25vw, 130px" quality={75} />
            <p className="home-card-text" aria-hidden style={{ fontSize: t.home.cardSize }}>
              {t.home.cardA}
              <br />
              {t.home.cardB}
            </p>
            <span className="home-art-shine" aria-hidden />
          </div>
        </section>

        <section className="home-how" aria-labelledby="how-title">
          <h2 id="how-title">
            <span>{t.home.howTitle}</span>
            <i aria-hidden />
          </h2>
          <ol className="home-steps">
            {t.home.steps.map((step, i) => {
              const { Icon, tone } = STEP_ICONS[i]!;
              return (
                <li key={step.title} className="home-step">
                  <span className={`home-step-ico is-${tone}`}>
                    <Icon size={26} aria-hidden strokeWidth={1.8} />
                  </span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="home-replay">
            <ReplayIntro />
          </div>
        </section>
      </div>
    </AppWindow>
  );
}
