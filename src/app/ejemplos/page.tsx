import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";

export const metadata: Metadata = {
  title: "Ejemplos — ChristmasByou",
  description: "Ideas de mensajes y envoltorios para tu carta navideña.",
};

const EXAMPLES = [
  { wrap: "/wraps/letter.jpg", label: "Carta sellada", to: "Para mamá", text: "Gracias por cada Navidad en tu mesa. Este año la mía también es tuya, aunque sea desde lejos." },
  { wrap: "/wraps/box.jpg", label: "Caja", to: "Para mi mejor amigo", text: "No te compré nada que se pueda envolver. Te regalo esta carta y la promesa de una reunión pronto." },
  { wrap: "/wraps/party.jpg", label: "Fiesta", to: "Para el equipo", text: "Gracias por este año de trabajo compartido. Que descansen y que el próximo nos encuentre juntos." },
] as const;

export default function EjemplosPage() {
  return (
    <AppWindow>
      <div className="page-sec">
        <h1>Ejemplos</h1>
        <p className="page-lead">Ideas para inspirarte. Son mensajes de muestra escritos por nosotros: no son testimonios de usuarios.</p>
        <ul className="ex-grid">
          {EXAMPLES.map((e) => (
            <li key={e.label} className="ex-card">
              <span className="ex-photo">
                <Image src={e.wrap} alt="" fill sizes="(max-width: 767px) 30vw, 120px" quality={70} />
              </span>
              <div>
                <p className="ex-meta">
                  {e.label} · {e.to}
                </p>
                <blockquote>{e.text}</blockquote>
              </div>
            </li>
          ))}
        </ul>
        <Link className="btn btn-gold" href="/crear">
          Crear mi carta
        </Link>
      </div>
    </AppWindow>
  );
}
