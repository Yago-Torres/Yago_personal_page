# yagotg.dev

Mi web personal: el plano técnico de mi homelab, mis proyectos en seis cuerdas de guitarra,
trayectoria, música y contacto. En español y en inglés.

Vite y TypeScript sin framework; el plano es canvas 2D y las cuerdas, SVG y Web Audio.
Se sirve desde un contenedor con nginx.

```
npm ci && npm run build      # dist/
YTG_PUERTO=<puerto libre> docker compose up -d --build   # http://127.0.0.1:<puerto>
```

Las reglas del proyecto están en `AGENTS.md` y el sistema de diseño en
`.claude/skills/ytg-diseno/SKILL.md`.
