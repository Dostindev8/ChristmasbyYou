# AGENTS.md — Aguinaldo

- Fuente de verdad: `docs/Aguinaldo_Especificacion_Maestra_v3.pdf`
- Sellado: ningún endpoint revela mensaje/firma/foto antes de `reveal_at` (reloj de servidor).
- Fail closed: moderación con error = retener; foto sin scan = invisible; canal Cloud API off.
- No envíes WhatsApp reales a terceros. Solo wa.me manual.
- Secretos fuera de git. `data/` es local y está en `.gitignore`.
- Commits: Conventional Commits. Push a `Dostindev8/ChristmasbyYou` solo con pedido.
- Español en UI; identificadores en inglés.
