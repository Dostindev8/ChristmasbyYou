"use client";

import { useState } from "react";
import { AppWindow } from "@/components/AppWindow";

export default function Crear() {
  const [name, setName] = useState("");
  const [sendDate, setSendDate] = useState("dec-25");
  const [tz, setTz] = useState("America/Santo_Domingo");
  const [result, setResult] = useState<{ ownerKey: string; slug: string; sendDateLabel: string } | null>(null);
  const [err, setErr] = useState("");

  if (result) {
    return (
      <AppWindow>
        <div className="section">
          <h1>Guarda tu llave</h1>
          <p>Es la única forma de volver a tu Navidad. No la volvemos a mostrar.</p>
          <p className="card" style={{ fontSize: 28, letterSpacing: 2 }}>{result.ownerKey}</p>
          <p>Slug: {result.slug} · {result.sendDateLabel}</p>
          <a className="btn btn-primary" href={`/mi/${result.slug}`}>Entrar a mi aldea</a>
        </div>
      </AppWindow>
    );
  }

  return (
    <AppWindow>
      <div className="section">
        <h1>Crear mi Navidad</h1>
        <form className="form" onSubmit={async (e) => {
          e.preventDefault();
          setErr("");
          const res = await fetch("/api/trees", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ displayName: name, sendDate, tz }) });
          const j = (await res.json()) as { error?: string; ownerKey?: string; slug?: string; sendDateLabel?: string };
          if (!res.ok || !j.ownerKey || !j.slug) { setErr(j.error ?? "Error"); return; }
          await fetch("/api/owner/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: j.slug, ownerKey: j.ownerKey }) });
          setResult({ ownerKey: j.ownerKey, slug: j.slug, sendDateLabel: j.sendDateLabel ?? "" });
        }}>
          <label>Nombre de tu Navidad<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} /></label>
          <label>Día de entrega
            <select value={sendDate} onChange={(e) => setSendDate(e.target.value)}>
              <option value="dec-24">24 de diciembre</option>
              <option value="dec-25">25 de diciembre</option>
              <option value="dec-31">31 de diciembre</option>
              <option value="jan-6">6 de enero (Reyes)</option>
            </select>
          </label>
          <label>Zona horaria<input value={tz} onChange={(e) => setTz(e.target.value)} /></label>
          {err ? <p className="error">{err}</p> : null}
          <button className="btn btn-primary" type="submit">Crear</button>
        </form>
      </div>
    </AppWindow>
  );
}
