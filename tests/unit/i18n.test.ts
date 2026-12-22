import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, LOCALES, isLocale, localeFromCookieHeader, localeFromRequest, matchLocale } from "@/i18n/config";
import { format } from "@/i18n/format";
import { MESSAGES, pickClientMessages } from "@/i18n/messages";
import { AppError } from "@/lib/errors";
import { moderateText } from "@/lib/moderation";
import { waPrefill } from "@/lib/letters";

type Leaf = { path: string; value: string };

function leaves(node: unknown, path = ""): Leaf[] {
  if (typeof node === "string") return [{ path, value: node }];
  if (Array.isArray(node)) return node.flatMap((n, i) => leaves(n, `${path}[${i}]`));
  if (node && typeof node === "object") {
    return Object.entries(node).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  }
  return [];
}

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();

describe("i18n · diccionarios", () => {
  const base = leaves(MESSAGES.es);

  it("hay 6 idiomas y el español es el predeterminado", () => {
    expect(LOCALES).toEqual(["es", "en", "pt", "fr", "de", "it"]);
    expect(DEFAULT_LOCALE).toBe("es");
  });

  for (const locale of LOCALES) {
    it(`${locale}: mismas claves, mismos {placeholders} y sin textos vacíos`, () => {
      const got = leaves(MESSAGES[locale]);
      expect(got.map((l) => l.path)).toEqual(base.map((l) => l.path));
      for (const [i, leaf] of got.entries()) {
        const ref = base[i]!;
        if (ref.value !== "") expect(leaf.value.trim(), `${locale}:${leaf.path}`).not.toBe("");
        expect(placeholders(leaf.value), `${locale}:${leaf.path}`).toEqual(placeholders(ref.value));
      }
    });
  }

  it("el título del héroe está bien escrito en todos los idiomas", () => {
    expect(MESSAGES.es.hero).toEqual({ lineA: "Comparte la magia", lineB: "de la", em: "Navidad" });
    for (const locale of LOCALES) {
      const h = MESSAGES[locale].hero;
      expect(`${h.lineA} ${h.lineB} ${h.em}`).not.toMatch(/\s{2,}|magiade/i);
    }
  });

  it("solo los espacios de nombres del cliente viajan al navegador", () => {
    const client = pickClientMessages(MESSAGES.en) as Record<string, unknown>;
    expect(Object.keys(client)).not.toContain("pages");
    expect(Object.keys(client)).toContain("studio");
  });
});

describe("i18n · detección de idioma", () => {
  it("matchLocale respeta q-values y variantes regionales", () => {
    expect(matchLocale("fr-CA,fr;q=0.9,en;q=0.8")).toBe("fr");
    expect(matchLocale("ja,en-GB;q=0.7")).toBe("en");
    expect(matchLocale("pt-BR,pt;q=0.9")).toBe("pt");
    expect(matchLocale("de;q=0.2,it;q=0.9")).toBe("it");
    expect(matchLocale("ja,zh;q=0.8")).toBe("es");
    expect(matchLocale(null)).toBe("es");
  });

  it("isLocale y cookie", () => {
    expect(isLocale("de")).toBe(true);
    expect(isLocale("xx")).toBe(false);
    expect(localeFromCookieHeader("a=1; cbu-lang=pt; b=2")).toBe("pt");
    expect(localeFromCookieHeader("cbu-lang=zz")).toBeNull();
  });

  it("localeFromRequest: cabecera del proxy > cookie > Accept-Language > es", () => {
    const req = (h: Record<string, string>) => new Request("http://x.test/", { headers: h });
    expect(localeFromRequest(req({ "x-cbu-locale": "it", cookie: "cbu-lang=de", "accept-language": "fr" }))).toBe("it");
    expect(localeFromRequest(req({ cookie: "cbu-lang=de", "accept-language": "fr" }))).toBe("de");
    expect(localeFromRequest(req({ "accept-language": "fr" }))).toBe("fr");
    expect(localeFromRequest(req({}))).toBe("es");
  });
});

describe("i18n · servidor", () => {
  it("format sustituye variables", () => {
    expect(format("hasta {max} caracteres", { max: 500 })).toBe("hasta 500 caracteres");
  });

  it("los errores se traducen y mantienen el código HTTP", () => {
    const e = new AppError("bad_request", "messageTooLong", { max: 500 });
    expect(e.status()).toBe(400);
    expect(e.messageFor("es")).toContain("500");
    expect(e.messageFor("en")).toContain("500");
    expect(e.messageFor("en")).not.toBe(e.messageFor("es"));
    // Texto heredado (no es una clave): se devuelve tal cual.
    expect(new AppError("not_found", "Texto libre").messageFor("de")).toBe("Texto libre");
  });

  it("el texto del WhatsApp sale en el idioma del remitente e incluye fecha y enlace", () => {
    for (const locale of LOCALES) {
      const text = waPrefill("https://x.test/c/abc", "25 de diciembre", locale);
      expect(text).toContain("https://x.test/c/abc");
      expect(text).toContain("25 de diciembre");
      expect(text).not.toMatch(/\{\w+\}/);
    }
  });

  it("la moderación retiene frases dañinas en todos los idiomas (fail-closed)", () => {
    const bad = ["te voy a matar", "I will kill you", "vou te matar", "je vais te tuer", "ich bringe dich um", "ti uccido"];
    for (const text of bad) expect(moderateText(text).verdict, text).toBe("rejected");
    for (const text of ["Feliz Navidad", "Merry Christmas", "Frohe Weihnachten", "Joyeux Noël", "Buon Natale", "Feliz Natal"]) {
      expect(moderateText(text).verdict, text).toBe("approved");
    }
  });
});
