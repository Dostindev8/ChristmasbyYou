# ADR 0001 — Cartas selladas sin estado, envío manual por wa.me

- Producto: ChristmasByou. Canal: `wa.me` manual (la API de WhatsApp Business queda detrás de `FLAG_CHANNEL_WHATSAPP=off`).
- Persistencia: cada carta es un token autocontenido (AES-256-GCM); el servidor solo guarda contadores, ALTO y reportes como huellas HMAC, con caducidad a 30 días.
- Fotos desactivadas hasta contar con un escáner de contenido.
- Contraste: `--on-night` `#EAF0FF`, validado con `pnpm contrast`.
