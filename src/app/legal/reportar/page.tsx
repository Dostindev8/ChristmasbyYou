import { AppWindow } from "@/components/AppWindow";

export default function Page() {
  return (
    <AppWindow current="contact">
      <div className="section">
        <h1>Reportar</h1>
        <p>Si una carta te lastima, ábrela y usa Reportar. También puedes escribir a Logic Code Spot. Responder ALTO (o el botón de no recibir más) es permanente.</p>
      </div>
    </AppWindow>
  );
}
