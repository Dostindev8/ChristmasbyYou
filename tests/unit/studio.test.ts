import { describe, expect, it } from "vitest";
import {
  MESSAGE_MAX,
  STUDIO_TEMPLATES,
  WRAPS,
  cardBoxFor,
  clampMessage,
  messageLength,
  templateText,
} from "@/lib/studio";

describe("studio", () => {
  it("la plantilla Familia mide 105 caracteres (el mockup decía 102)", () => {
    expect(messageLength(templateText("familia"))).toBe(105);
  });

  it("todas las plantillas caben en el límite", () => {
    expect(STUDIO_TEMPLATES).toHaveLength(5);
    for (const t of STUDIO_TEMPLATES) expect(messageLength(t.text)).toBeLessThanOrEqual(MESSAGE_MAX);
  });

  it("clampMessage corta en 500 y no parte pares sustitutos", () => {
    expect(messageLength(clampMessage("a".repeat(900)))).toBe(MESSAGE_MAX);
    const emoji = "🎄".repeat(600);
    const out = clampMessage(emoji);
    expect(messageLength(out)).toBe(MESSAGE_MAX);
    expect(Array.from(out).every((c) => c === "🎄")).toBe(true);
    expect(clampMessage("hola")).toBe("hola");
  });

  it("el contador cuenta lo que ve el usuario: banderas, emojis compuestos y acentos", () => {
    expect(messageLength("🇩🇴")).toBe(1);
    expect(messageLength("👨‍👩‍👧")).toBe(1);
    expect(messageLength("e\u0301")).toBe(1); // «é» descompuesta
    expect(messageLength("Navidad ¡Feliz! ñandú")).toBe(21);
    expect(messageLength(clampMessage("🇩🇴".repeat(700)))).toBe(MESSAGE_MAX);
  });

  it("el tamaño de tarjeta crece con el mensaje y cubre 0..500", () => {
    const widths = [0, 130, 131, 240, 241, 360, 361, 500].map((n) => cardBoxFor(n).widthPct);
    for (let i = 1; i < widths.length; i++) expect(widths[i]!).toBeGreaterThanOrEqual(widths[i - 1]!);
    expect(cardBoxFor(500).tier).toBe(3);
  });

  it("hay 6 envoltorios únicos con imágenes definidas", () => {
    expect(new Set(WRAPS.map((w) => w.id)).size).toBe(6);
    for (const w of WRAPS) {
      expect(w.thumb).toMatch(/^\/wraps\//);
      expect(w.scene).toMatch(/^\/scene\//);
    }
  });
});
