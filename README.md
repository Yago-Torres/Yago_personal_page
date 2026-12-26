# yagotg.dev

Mi web personal: el plano técnico de mi homelab en cianotipo, una ficha de la Raspberry al
estilo de neofetch, mis proyectos como un juego de láminas, trayectoria, música y contacto.
En español y en inglés.

Vite y TypeScript sin framework; el plano es canvas 2D y las láminas, HTML y CSS.
Cada push a `main` la despliega en Cloudflare Workers (ficheros estáticos). En casa también
se sirve desde un contenedor con nginx.

```
npm ci && npm run build      # dist/
YTG_PUERTO=<puerto libre> docker compose up -d --build   # http://127.0.0.1:<puerto>
```

Las reglas del proyecto están en `AGENTS.md` y el sistema de diseño en
`.claude/skills/ytg-diseno/SKILL.md`.
