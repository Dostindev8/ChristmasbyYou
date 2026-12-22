# ChristmasByou

Cartas navideñas selladas, con envoltorio y fecha de apertura, que compartes por WhatsApp. Un proyecto de **Logic Code Spot — Software Solutions** (República Dominicana).

Sitio: <https://christmasbyyou.vercel.app>

## Qué hace

1. Eliges un envoltorio (caja, bolsa, adorno, calcetín, carta sellada o fiesta), una plantilla y escribes tu mensaje (hasta 500 caracteres).
2. Indicas tu firma (o anónimo), el WhatsApp del destinatario y el día de apertura (24, 25, 31 de diciembre o 6 de enero, hora de República Dominicana).
3. La carta se sella y obtienes un enlace. Tú lo envías desde tu propio WhatsApp (`wa.me`); la aplicación no envía mensajes por ti.
4. Antes de la fecha, el servidor no entrega el mensaje a nadie. Después, el destinatario abre la carta con una animación de apertura, puede decir **ALTO** o **Reportar**.

## Privacidad y seguridad (resumen técnico)

- Cartas autocontenidas: el mensaje se cifra con **AES-256-GCM** y viaja dentro del enlace; no existe copia en claro en el servidor.
- El cuerpo solo se descifra cuando el reloj **del servidor** supera la fecha de apertura.
- El teléfono no se guarda: solo una huella **HMAC** irreversible para limitar a 2 cartas por número y respetar el ALTO.
- Retención: pasados **30 días** desde la apertura la carta deja de entregarse y se purgan cupos, retenciones y reportes asociados. Solo se conservan las huellas de ALTO.
- Moderación automática con política *fail closed* (ante error o duda, no se sella). Limitación de tasa por IP. CSP, HSTS y cabeceras de seguridad.
- Disuasión de copia en la carta (sin selección/arrastre/menú contextual, marca de agua, difuminado al ocultar la pestaña, sin impresión). No es una garantía frente a capturas de pantalla.

## Idiomas (i18n)

La interfaz está disponible en **español** (predeterminado), **inglés**, **portugués (BR)**, **francés**, **alemán** e **italiano**. El botón del globo (esquina del menú; en la portada, arriba a la izquierda) cambia el idioma de todo el sitio.

- Orden de detección: `?lang=xx` → cookie `cbu-lang` (funcional, 1 año) → `Accept-Language` → español.
- Los enlaces de carta incluyen `?lang=xx` (idioma del remitente) para que el destinatario la vea en ese idioma; el WhatsApp prellenado, las fechas y los errores de la API también salen en ese idioma.
- Los diccionarios viven en `src/i18n/messages/<idioma>.ts` y se tipan contra `es.ts`: una clave que falte en cualquier idioma rompe `tsc` y `tests/unit/i18n.test.ts`.
- Para añadir un idioma: agregar el código a `LOCALES` y `LOCALE_META` (`src/i18n/config.ts`), crear su diccionario y registrarlo en `messages/index.ts`; ampliar la lista de `src/lib/moderation.ts`.
- Textos legales (privacidad, términos, reglas): traducción de cortesía; prevalece la versión en español (aviso visible en los demás idiomas).
- Pruebas: `LANG_CODE=de node scripts/responsive-audit.mjs`, `node scripts/i18n-shots.mjs`, `node scripts/e2e-i18n.mjs` (con el servidor en `:3100`).
## Desarrollo

Requisitos: Node 22+ y pnpm 9.

```bash
pnpm install
cp .env.example .env.local   # completa los secretos (ver abajo)
pnpm dev                     # http://localhost:3000
```

| Comando | Para qué |
|---|---|
| `pnpm test` | Pruebas unitarias (Vitest) |
| `pnpm typecheck` | TypeScript estricto |
| `pnpm lint` | ESLint |
| `pnpm build` | Compilación de producción |
| `pnpm contrast` | Verificación de contraste WCAG de los tokens |

Scripts de verificación visual en `scripts/` (Playwright): `responsive-audit.mjs`, `intro-shots.mjs`, `e2e-letters.mjs`.

## Configuración

Las variables se documentan en `.env.example`. **Nunca** subas valores reales: `.env*` y `data/` están en `.gitignore`. En producción faltan secretos = el servidor se niega a arrancar (falla cerrado).

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Vitest · Playwright · Zod · lucide-react. Fuentes con `next/font`, imágenes con `next/image` (AVIF/WebP).

## Limitaciones conocidas

- La persistencia de cupos, ALTO y reportes usa un archivo JSON; en Vercel vive en `/tmp` (por instancia). Para garantía global se necesita una base persistente (p. ej. Postgres/Redis).
- No hay envío automático ni programado por WhatsApp: requeriría WhatsApp Business Platform (consentimiento, plantillas aprobadas, costo) y está desactivado.

---

© 2026 Logic Code Spot. Todos los derechos reservados.
