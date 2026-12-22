"use client";

import { useEffect, useState } from "react";
import { THANKS_PRESETS } from "@/lib/copy";
import { AppWindow } from "@/components/AppWindow";
import { GiftArt } from "@/components/GiftArt";
import type { GiftKind } from "@/lib/sealing";

type Opened = {
  sealed?: boolean;
  message?: string;
  signature?: string;
  senderLabel?: string;
  dateLabel?: string;
  tipo?: GiftKind;
  id?: string;
};

export default function Abrir({ params }: { params: Promise<{ token: string }> }) {
  const [token, setToken] = useState("");
  const [data, setData] = useState<Opened | null>(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  useEffect(() => {
    void params.then(async ({ token: t }) => {
      setToken(t);
      const res = await fetch(`/api/gifts/${t}/open`);
      const j = (await res.json()) as Opened & { error?: string };
      if (!res.ok) setErr(j.error ?? "No encontramos esa carta.");
      else setData(j);
    });
  }, [params]);

  if (err) return <AppWindow><div className="section"><p className="error">{err}</p></div></AppWindow>;
  if (!data) return <AppWindow><div className="section"><div className="skeleton" /></div></AppWindow>;
  if (data.sealed) {
    return (
      <AppWindow>
        <div className="section">
          <h1>Carta sellada</h1>
          <p className="banner">{data.message}</p>
        </div>
      </AppWindow>
    );
  }
  return (
    <AppWindow>
      <div className="section">
        <h1>Feliz Navidad</h1>
        <GiftArt tipo={data.tipo ?? "sealed_letter"} />
        <p className="lead">{data.message}</p>
        <p>{data.signature ? data.signature : data.senderLabel}</p>
        <p className="muted">De {data.senderLabel}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {THANKS_PRESETS.map((t) => (
            <button key={t} className="btn btn-ghost" type="button" onClick={async () => {
              await fetch(`/api/gifts/${token}/thanks`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ content: t }) });
              setOk("Gracias enviado.");
            }}>{t}</button>
          ))}
        </div>
        {ok ? <p className="success">{ok}</p> : null}
        <button className="btn btn-ribbon" type="button" onClick={async () => {
          await fetch(`/api/gifts/${token}/report`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ reason: "contenido hiriente" }) });
          setOk("Reporte recibido.");
        }}>Reportar</button>
        <button className="btn btn-ghost" type="button" onClick={async () => {
          await fetch(`/api/gifts/${token}/opt-out`, { method: "POST" });
          setOk("No recibirás más mensajes de ChristmasByou.");
        }}>No recibir más mensajes</button>
      </div>
    </AppWindow>
  );
}
