import type { Locale } from "../config";
import { de } from "./de";
import { en } from "./en";
import { es, type Messages } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { pt } from "./pt";

export type { Messages };

export const MESSAGES: Record<Locale, Messages> = { es, en, pt, fr, de, it };

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}

/** Solo lo que necesitan los componentes de cliente: el resto (legal, páginas, errores) se queda en el servidor. */
export type ClientMessages = Pick<Messages, "common" | "nav" | "audio" | "intro" | "hero" | "studio" | "wraps" | "save" | "reader">;

export function pickClientMessages(m: Messages): ClientMessages {
  return { common: m.common, nav: m.nav, audio: m.audio, intro: m.intro, hero: m.hero, studio: m.studio, wraps: m.wraps, save: m.save, reader: m.reader };
}
