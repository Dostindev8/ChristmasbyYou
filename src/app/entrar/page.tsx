"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppWindow } from "@/components/AppWindow";

export default function Entrar() {
  const [slug, setSlug] = useState("");
  const [ownerKey, setOwnerKey] = useState("");
  const [err, setErr] = useState("");
  const router = useRouter();
  return (
    <AppWindow>
      <div className="section">
        <h1>Ya tengo una Navidad</h1>
        <form className="form" onSubmit={async (e) => {
          e.preventDefault();
          const res = await fetch("/api/owner/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, ownerKey }) });
          const j = (await res.json()) as { error?: string; slug?: string };
          if (!res.ok) { setErr(j.error ?? "No pudimos abrir esa Navidad. Revisa tu llave."); return; }
          router.push(`/mi/${j.slug}`);
        }}>
          <label>Slug<input value={slug} onChange={(e) => setSlug(e.target.value)} required /></label>
          <label>Llave<input value={ownerKey} onChange={(e) => setOwnerKey(e.target.value)} required /></label>
          {err ? <p className="error">{err}</p> : null}
          <button className="btn btn-primary" type="submit">Entrar</button>
        </form>
      </div>
    </AppWindow>
  );
}
