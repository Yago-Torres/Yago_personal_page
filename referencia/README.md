# Referencia visual del rediseño

Prototipos para copiar el aspecto y el movimiento, no código de producción. Esta rama no se fusiona con `main`.

- `plano.html`: portada. Planta, isométrica y despiece por capas.
- `cuerdas.html`: proyectos en seis cuerdas, con hitos en los trastes.
- `capturas/`: cada estado a 1280 px y en móvil (`-mob`).
- `original/`: fuente de cada prototipo. La lógica del dibujo está en `pinta()` y la de las cuerdas en `vibra()` y `nota()`.

Para verlos: `python3 -m http.server --bind 127.0.0.1` en esta carpeta.

## Al llevarlo a la web

- Reescribir en TypeScript sin React ni `recursos/motor.js`. Se puede reutilizar la matemática del canvas.
- El prototipo rueda dentro de una caja de 860 px. En la web debe usar el scroll de la página y `100svh`.
- Servicios y capas son de ejemplo: mandan los datos reales de la auditoría (`plano.json`).
- Lo que va entre corchetes está pendiente. No publicarlo ni inventarlo.
- La captura de Tom usa datos inventados.
- Las cuerdas pasan a lista de hitos en móvil. Con `prefers-reduced-motion` no hay animación.
