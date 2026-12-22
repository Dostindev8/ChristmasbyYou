/** Studio (`/crear`): datos puros y reglas del armador de cartas. Sin dependencias de UI. */

export const MESSAGE_MAX = 500;

export type StudioTemplateId = "familia" | "pareja" | "amistad" | "trabajo" | "secreta";

/** Ids de plantilla. Etiqueta y texto de cada una viven en `src/i18n/messages/*` (`studio.templates[id]`). */
export const STUDIO_TEMPLATES: ReadonlyArray<{ id: StudioTemplateId }> = [{ id: "familia" }, { id: "pareja" }, { id: "amistad" }, { id: "trabajo" }, { id: "secreta" }];

export type WrapId = "box" | "bag" | "ornament" | "stocking" | "letter" | "party";

/** El nombre visible de cada envoltorio está en `wraps[id]` de los mensajes (traducido). */
export type WrapDef = {
  id: WrapId;
  thumb: string;
  scene: string;
  /** Posición del logo oficial sobre la escena (porcentajes del marco). `null` = insignia de esquina. */
  logo: { x: number; y: number; w: number } | null;
};

export const WRAPS: ReadonlyArray<WrapDef> = [
  { id: "box", thumb: "/wraps/box.jpg", scene: "/scene/scene-box.jpg", logo: null },
  { id: "bag", thumb: "/wraps/bag.jpg", scene: "/scene/scene-bag.jpg", logo: null },
  { id: "ornament", thumb: "/wraps/ornament.jpg", scene: "/scene/scene-ornament.jpg", logo: null },
  { id: "stocking", thumb: "/wraps/stocking.jpg", scene: "/scene/scene-stocking.jpg", logo: null },
  { id: "letter", thumb: "/wraps/letter.jpg", scene: "/scene/scene-letter.jpg", logo: { x: 50, y: 33, w: 17 } },
  { id: "party", thumb: "/wraps/party.jpg", scene: "/scene/scene-party.jpg", logo: null },
];

export const DEFAULT_WRAP: WrapId = "letter";
export const DEFAULT_TEMPLATE: StudioTemplateId = "familia";

const segmenter: Intl.Segmenter | null =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? new Intl.Segmenter("es", { granularity: "grapheme" }) : null;

/** Caracteres percibidos por el usuario: 🇩🇴, 👨‍👩‍👧 o «é» (e + acento) cuentan como 1. Sin Segmenter, por code points. */
function graphemes(value: string): string[] {
  return segmenter ? Array.from(segmenter.segment(value), (s) => s.segment) : Array.from(value);
}

/** Recorta a MESSAGE_MAX caracteres percibidos (nunca parte un emoji ni separa una letra de su acento). */
export function clampMessage(value: string): string {
  const chars = graphemes(value);
  return chars.length <= MESSAGE_MAX ? value : chars.slice(0, MESSAGE_MAX).join("");
}

export function messageLength(value: string): number {
  return graphemes(value).length;
}

/**
 * Tamaño de la tarjeta de vista previa según el largo del mensaje.
 * Cuanto más texto, más grande la tarjeta: así 500 caracteres siguen siendo legibles y nunca se cortan.
 * Valores en % del marco de la escena; el ajuste fino de la letra lo hace el componente midiendo el DOM.
 */
export type CardBox = { tier: 0 | 1 | 2 | 3; widthPct: number; heightPct: number; maxFontCqw: number };

export function cardBoxFor(length: number): CardBox {
  if (length <= 130) return { tier: 0, widthPct: 44, heightPct: 32, maxFontCqw: 3.1 };
  if (length <= 240) return { tier: 1, widthPct: 50, heightPct: 37, maxFontCqw: 2.9 };
  if (length <= 360) return { tier: 2, widthPct: 58, heightPct: 44, maxFontCqw: 2.7 };
  return { tier: 3, widthPct: 66, heightPct: 52, maxFontCqw: 2.5 };
}

