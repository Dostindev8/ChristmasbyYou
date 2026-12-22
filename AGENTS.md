# AGENTS.md — ChristmasByou

- Fuente de verdad: `private/Aguinaldo_Especificacion_Maestra_v3.pdf` (local, no versionado)
- Sellado: ningún endpoint revela mensaje/firma/foto antes de `reveal_at` (reloj de servidor).
- Fail closed: moderación con error = retener; foto sin scan = invisible; canal Cloud API off.
- No envíes WhatsApp reales a terceros. Solo wa.me manual.
- Secretos fuera de git. `data/` y `private/` son locales y están en `.gitignore`.
- Commits: Conventional Commits. Push a `Dostindev8/ChristmasbyYou` solo con pedido.
- Español en UI; identificadores en inglés.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
