import { AppWindow } from "@/components/AppWindow";

export default function Page() {
  return (
    <AppWindow current="about">
      <div className="section">
        <h1>Privacidad</h1>
        <p>Aguinaldo guarda lo mínimo para entregar tu carta. Los teléfonos se almacenan cifrados/hasheados. Los mensajes van cifrados y no se revelan antes de la fecha. No vendemos datos ni mostramos anuncios.</p>
        <p>Retención propuesta: 30 días después de la entrega, salvo que guardes tu Libro de recuerdos (Fase 2).</p>
        <p>Pendiente de revisión legal. Hecho por Logic Code Spot.</p>
      </div>
    </AppWindow>
  );
}
