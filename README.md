# Aguinaldo

Navidad Virtual por WhatsApp. Cartas y regalos sellados, programados y enviados al número indicado. Hecho por **Logic Code Spot**.

## Cómo correr

```bash
pnpm install
copy .env.example .env.local
pnpm contrast
pnpm test
pnpm dev
```

Abre http://localhost:3000

## Cómo probar

1. Crear mi Navidad → guarda la llave (20 caracteres).
2. Agenda: nombre + número E.164 (máx. 2 regalos por contacto).
3. Armar carta → Bandeja → aceptar reglas → Programar todo.
4. Usa el botón **Enviar** (wa.me). **No hay envíos automáticos a terceros.**
5. Abre `/abrir/{token}` para la ceremonia del destinatario. Antes de la fecha el mensaje permanece sellado.

## Stack

Next.js 16.5.3 · React 19.3.1 · TypeScript estricto · Vitest · persistencia JSON cifrada (`data/aguinaldo.json`) · SQL Postgres listo en `src/db/schema.sql`.

## Flags

Fotos, mural y Cloud API **off**. Canal por defecto: `wame`.
