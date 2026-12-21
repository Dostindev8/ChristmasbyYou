"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RULES, TEMPLATES } from "@/lib/copy";
import type { GiftKind } from "@/lib/sealing";
import { AppWindow } from "./AppWindow";
import { GiftArt } from "./GiftArt";
import { Village } from "./Village";

type Contact = { id: string; name: string; phoneMasked: string; giftCount: number; max: number; statuses: string[] };
type Scene = {
  tree: { displayName: string; sendDateLabel: string; slug: string };
  partyLevel: number;
  gifts: Array<{ id: string; tipo: GiftKind; contactName?: string; revealAt: string; status: string }>;
  contactCount: number;
  pending: number;
};
type Outbox = {
  notice: string;
  honesty: string;
  dateLabel: string;
  rows: Array<{ name: string; phoneMasked: string; gifts: Array<{ id: string; tipo: string; status: string; href: string | null }> }>;
};

const KINDS: GiftKind[] = ["box", "bag", "ornament", "stocking", "sealed_letter", "party"];

export function Hub({ slug }: { slug: string }) {
  const [tab, setTab] = useState<"scene" | "agenda" | "armar" | "bandeja">("scene");
  const [scene, setScene] = useState<Scene | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [out, setOut] = useState<Outbox | null>(null);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const me = await fetch("/api/owner/me");
    if (!me.ok) {
      setError("No pudimos abrir esa Navidad. Revisa tu llave.");
      setLoading(false);
      return;
    }
    setScene((await me.json()) as Scene);
    const c = await fetch(`/api/trees/${slug}/contacts`);
    if (c.ok) {
      const j = (await c.json()) as { contacts: Contact[] };
      setContacts(j.contacts);
    }
    const o = await fetch("/api/owner/outbox");
    if (o.ok) setOut((await o.json()) as Outbox);
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(id);
  }, [load]);

  if (loading) {
    return (
      <AppWindow>
        <div className="section"><div className="skeleton" /> <p>Encendiendo la aldea…</p></div>
      </AppWindow>
    );
  }
  if (error || !scene) {
    return (
      <AppWindow>
        <div className="section"><p className="error">{error || "Vacío"}</p><a className="btn btn-primary" href="/entrar">Entrar con mi llave</a></div>
      </AppWindow>
    );
  }

  return (
    <AppWindow>
      <div className="section">
        <h1>{scene.tree.displayName}</h1>
        <p className="muted">Nivel de fiesta {scene.partyLevel}/12 · Entrega el {scene.tree.sendDateLabel}</p>
        <div className="tabs" role="tablist" aria-label="Mi Navidad">
          <button className="btn btn-ghost" type="button" role="tab" aria-current={tab === "scene"} onClick={() => setTab("scene")}>Aldea</button>
          <button className="btn btn-ghost" type="button" role="tab" aria-current={tab === "agenda"} onClick={() => setTab("agenda")}>Agenda</button>
          <button className="btn btn-ghost" type="button" role="tab" aria-current={tab === "armar"} onClick={() => setTab("armar")}>Armar</button>
          <button className="btn btn-ghost" type="button" role="tab" aria-current={tab === "bandeja"} onClick={() => setTab("bandeja")}>Bandeja</button>
        </div>
        {ok ? <p className="success">{ok}</p> : null}
        {tab === "scene" ? (
          <>
            <Village gifts={scene.gifts.length} />
            {scene.gifts.length === 0 ? (
              <p>Tu Navidad espera su primer regalo. Empieza por la agenda.</p>
            ) : (
              <ul>
                {scene.gifts.map((g, i) => (
                  <li key={g.id}>Regalo {i + 1} de {scene.gifts.length}, para {g.contactName ?? "alguien"}, cerrado hasta el {scene.tree.sendDateLabel}.</li>
                ))}
              </ul>
            )}
          </>
        ) : null}
        {tab === "agenda" ? <Agenda slug={slug} contacts={contacts} onChange={load} setOk={setOk} /> : null}
        {tab === "armar" ? <Armar slug={slug} contacts={contacts} onChange={load} setOk={setOk} /> : null}
        {tab === "bandeja" ? <Bandeja out={out} onChange={load} setOk={setOk} /> : null}
      </div>
    </AppWindow>
  );
}

function Agenda({ slug, contacts, onChange, setOk }: { slug: string; contacts: Contact[]; onChange: () => void; setOk: (s: string) => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  return (
    <div>
      <h2>Agenda</h2>
      {contacts.length === 0 ? <p>Agrega a quienes quieres sorprender. Ejemplo: Ana, +1 809 555 0100.</p> : null}
      <form className="form" onSubmit={async (e) => {
        e.preventDefault();
        setErr("");
        const res = await fetch(`/api/trees/${slug}/contacts`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, phone }) });
        const j = (await res.json()) as { error?: string };
        if (!res.ok) { setErr(j.error ?? "Error"); return; }
        setName(""); setPhone(""); setOk("Contacto agregado con 0/2 regalos."); onChange();
      }}>
        <label>Nombre<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} /></label>
        <label>WhatsApp (E.164)<input value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="+18095550100" /></label>
        {err ? <p className="error">{err}</p> : null}
        <button className="btn btn-primary" type="submit">Agregar</button>
      </form>
      <table className="table"><thead><tr><th>Nombre</th><th>Número</th><th>Regalos</th></tr></thead>
        <tbody>
          {contacts.map((c) => (
            <tr key={c.id}><td>{c.name}</td><td>{c.phoneMasked}</td><td>{c.giftCount}/{c.max}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Armar({ slug, contacts, onChange, setOk }: { slug: string; contacts: Contact[]; onChange: () => void; setOk: (s: string) => void }) {
  const [step, setStep] = useState(1);
  const [tipo, setTipo] = useState<GiftKind>("sealed_letter");
  const [paper, setPaper] = useState("cream");
  const [ribbon, setRibbon] = useState("red");
  const [tag, setTag] = useState("pine");
  const [message, setMessage] = useState<string>(TEMPLATES[0]!.text);
  const [signature, setSignature] = useState("");
  const [anon, setAnon] = useState(false);
  const [contactId, setContactId] = useState(contacts[0]?.id ?? "");
  const [err, setErr] = useState("");
  const papers = useMemo(() => ["cream", "navy", "red", "green", "gold", "snow", "pine", "night"], []);
  return (
    <div className="hero">
      <form className="form" onSubmit={async (e) => {
        e.preventDefault();
        setErr("");
        const res = await fetch(`/api/trees/${slug}/gifts`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ contactId, tipo, paper, ribbon, tag, message, signature, isAnonymous: anon, acceptedRules: true }),
        });
        const j = (await res.json()) as { error?: string; receiptCode?: string };
        if (!res.ok) { setErr(j.error ?? "No pudimos envolver tu regalo. Tu borrador está a salvo: inténtalo de nuevo."); return; }
        try { localStorage.setItem(`aguinaldo-draft-${slug}`, ""); } catch { /* ignore */ }
        setOk(`Regalo envuelto. Recibo ${j.receiptCode}. Máximo 2 por contacto.`);
        onChange();
        setStep(1);
      }}>
        <p>Paso {step} de 5</p>
        {step === 1 ? (
          <div>{KINDS.map((k) => <button className="btn btn-ghost" type="button" key={k} onClick={() => setTipo(k)}>{k}</button>)}</div>
        ) : null}
        {step === 2 ? (
          <>
            <label>Papel<select value={paper} onChange={(e) => setPaper(e.target.value)}>{papers.map((p) => <option key={p}>{p}</option>)}</select></label>
            <label>Lazo<select value={ribbon} onChange={(e) => setRibbon(e.target.value)}>{["red", "gold", "green", "navy", "cream", "pine"].map((p) => <option key={p}>{p}</option>)}</select></label>
            <label>Etiqueta<select value={tag} onChange={(e) => setTag(e.target.value)}>{["pine", "star", "heart", "peace", "home", "joy", "snow", "bell", "gift", "hope", "warmth", "light"].map((p) => <option key={p}>{p}</option>)}</select></label>
          </>
        ) : null}
        {step === 3 ? (
          <>
            <label>Mensaje ({message.length}/600)
              <textarea value={message} maxLength={600} onChange={(e) => setMessage(e.target.value)} required />
            </label>
            <label>Plantilla
              <select onChange={(e) => setMessage(e.target.value)} defaultValue={TEMPLATES[0]!.text}>
                {TEMPLATES.map((t) => <option key={t.id} value={t.text}>{t.cat}</option>)}
              </select>
            </label>
          </>
        ) : null}
        {step === 4 ? <p className="banner">Las fotos están apagadas en esta fase (compuerta de seguridad). Tu carta viaja con el mensaje.</p> : null}
        {step === 5 ? (
          <>
            <label>Firma<input value={signature} maxLength={40} onChange={(e) => setSignature(e.target.value)} disabled={anon} /></label>
            <label><input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} /> Anónimo: verán «Alguien que te quiere»</label>
            <label>Para
              <select value={contactId} onChange={(e) => setContactId(e.target.value)} required>
                {contacts.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.giftCount}/2</option>)}
              </select>
            </label>
            <p className="muted">Al envolver aceptas las reglas: mensaje amable, consentimiento del destinatario y envío por tu propio WhatsApp.</p>
          </>
        ) : null}
        {err ? <p className="error">{err}</p> : null}
        <div style={{ display: "flex", gap: 8 }}>
          {step > 1 ? <button className="btn btn-ghost" type="button" onClick={() => setStep(step - 1)}>Atrás</button> : null}
          {step < 5 ? <button className="btn btn-primary" type="button" onClick={() => setStep(step + 1)}>Seguir</button> : <button className="btn btn-ribbon" type="submit">Envolver</button>}
        </div>
      </form>
      <div className="card"><GiftArt tipo={tipo} /><p>{message.slice(0, 140)}</p></div>
    </div>
  );
}

function Bandeja({ out, onChange, setOk }: { out: Outbox | null; onChange: () => void; setOk: (s: string) => void }) {
  const [accept, setAccept] = useState(false);
  const [err, setErr] = useState("");
  if (!out || out.rows.length === 0) return <p>No hay nada programado todavía.</p>;
  return (
    <div>
      <h2>Bandeja de salida</h2>
      <p className="banner">{out.notice}</p>
      <p>{out.honesty}</p>
      <table className="table">
        <thead><tr><th>Contacto</th><th>Regalos</th><th>WhatsApp</th></tr></thead>
        <tbody>
          {out.rows.map((r) => (
            <tr key={r.name}>
              <td>{r.name}<br /><span className="muted">{r.phoneMasked}</span></td>
              <td>{r.gifts.map((g) => `${g.tipo} (${g.status})`).join(", ")}</td>
              <td>
                {r.gifts.map((g) => g.href ? <a key={g.id} className="btn btn-primary" href={g.href} target="_blank" rel="noopener noreferrer">Enviar</a> : <span key={g.id}>Pendiente</span>)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      <label><input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} /> Acepto las reglas y el consentimiento de cada destinatario.</label>
      {err ? <p className="error">{err}</p> : null}
      <button className="btn btn-gold" type="button" disabled={!accept} onClick={async () => {
        const res = await fetch("/api/owner/schedule", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ acceptedRules: true }) });
        const j = (await res.json()) as { error?: string; notice?: string };
        if (!res.ok) { setErr(j.error ?? "Error"); return; }
        setOk(j.notice ?? "Todo programado.");
        onChange();
      }}>Programar todo</button>
    </div>
  );
}
