# AGENTS.md — yagotg.dev

Web personal de Yago Torres. Portada con el plano técnico de su homelab en cianotipo y una ficha
de la Raspberry al estilo de neofetch, proyectos como un juego de láminas, trayectoria, música y
contacto, en español (`/`) y en inglés (`/en`).
La página del homelab está en `/homelab` y `/en/homelab`. Antes de tocar HTML, CSS, textos o
dibujo, carga la skill `ytg-diseno`.

## Stack fijo
- Vite + TypeScript, **sin framework ni librerías de interfaz**. El plano es canvas 2D escrito a
  mano (`src/plano.ts`) y las láminas, HTML y CSS (`src/hojas.ts`): **nada de librerías 3D** en la
  portada.
- `three` solo lo usa `/aitana` (`src/aitana.ts`, `src/minimundo.ts`), que viene de antes.
- El HTML lo genera `src/paginas.ts` en el build (plugin de `vite.config.ts`). Los ficheros
  `index.html`, `en/`, `homelab/` y `en/homelab/` son solo una marca `<!--ytg:pagina:idioma-->`.
- Todo el texto, en los dos idiomas, está en `src/contenido/textos.ts`.
- **yagotg.dev**: cada push a `main` lo despliega `.github/workflows/desplegar.yml` al Worker
  `ytg-01` (`wrangler.jsonc`), que solo sirve `dist/`: sin código ni formulario. Las cabeceras
  (CSP con el hash del script en línea) van en `public/_headers`. wrangler no es dependencia:
  lo instala la acción en versión fija. El dominio está enlazado en Cloudflare y no se toca.
- **Copia de la LAN**: Docker, imagen multi-stage para ARM64 (`Dockerfile`), nginx sin root
  (`nginx.conf`, mismas cabeceras) y `docker-compose.yml`.

## De dónde salen los datos
- Capas y servicios del plano: `src/contenido/plano.json`, copia tal cual del `plano.json` de la
  auditoría pública del homelab. Si cambia lo que corre en la Raspberry, se actualiza ese fichero,
  no el dibujo.
- Hitos de los proyectos: `git log` de cada repo y la historia de la auditoría. Comida (retirada
  de la Raspberry el 16/11/2026) sale de su copia comprimida; se enseña porque Yago lo pidió.
- La ficha de la portada: `plano.json` (máquina y recuentos de piezas) y la historia de la
  auditoría (fecha de instalación en `src/dias.ts` y lo aprendido por meses). Los días en marcha
  se cuentan desde esa fecha; **no es el uptime real**, que necesitaría un servicio en la
  Raspberry.
- **No se inventa nada.** Si una sección no tiene datos reales, no se muestra. Nada de texto
  entre corchetes ni de relleno.
- Nunca en la web, el código ni los commits: IPs, puertos, rutas de máquina, versiones exactas,
  dominios internos, secretos ni datos de otras personas. Solo un subdominio es público:
  la demo de CropStory.

## Reglas
1. No añadir dependencias. Si crees que hace falta una, pregunta antes.
2. El contenido vive en el HTML: la web se lee entera sin JavaScript, con teclado y con lector
   de pantalla. El JavaScript solo anima lo que ya está. La accesibilidad no se recorta nunca.
3. Animaciones con `transform` y `opacity`, pausadas fuera de pantalla (IntersectionObserver),
   y quietas con `prefers-reduced-motion`.
4. Lo que cambia lo que se ve va en un objeto `CALIBRACION` arriba del módulo, con una línea
   que diga qué pasa si sube. Nada de números mágicos enterrados.
5. Lógica no trivial deja una comprobación ejecutable, sin frameworks de test:
   `npm run check` (contenido, con Node 22.6 o más) y `npm run check:dist` (revisa lo compilado).
6. No enlazar Bloste, nebulin ni app-dormir. `/aitana` existe pero no se enlaza nunca.
7. No ampliar alcance sin autorización explícita. No hacer push sin que Yago lo pida: `main` es
   lo que se publica.

## Comprobar
```
npm ci
npm run check      # Node 22.6+ (en la Raspberry: dentro de Docker)
npm run build
npm run check:dist
YTG_PUERTO=<libre> docker compose up -d --build   # escucha en 127.0.0.1 salvo YTG_IP
```
