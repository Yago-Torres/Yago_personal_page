---
name: ytg-diseno
description: Sistema de diseño de yagotg.dev, la web personal de Yago Torres. Cargar SIEMPRE antes de escribir o modificar HTML, CSS, textos de la interfaz, el plano de la portada, la ficha o las láminas de proyectos. Define la estética Swiss, los colores, la tipografía, el plano técnico, la ficha tipo neofetch, el juego de láminas y lo descartado.
---

# Sistema de diseño de yagotg.dev

**Swiss minimalista.** Mucho aire, todo alineado a la izquierda, sin tarjetas, sin sombras y
sin degradados. **Un único elemento enorme por pantalla**: el nombre, el título de la sección o
la cifra. Lo demás es texto de 18px.

La referencia visual exacta son los prototipos de la rama `diseno-referencia`
(`referencia/plano.html` y `referencia/capturas/`). Si la descripción y los prototipos no
coinciden, mandan los prototipos en lo visual. Esa rama no se fusiona. Las cuerdas de
`referencia/cuerdas.html` se descartaron el 26/12/2026: Yago eligió el juego de láminas.

## Tipografía
- Archivo variable, servida en local (`public/fuentes/archivo.woff2`, licencia OFL al lado).
- Títulos de 700 a 800, interlineado de 0.82 a 0.92 y tracking negativo (−0.045em a −0.07em).
- Texto a 18px, interlineado 1.45. Navegación a 16–17px.
- La ficha y los números de lámina usan la mono del sistema (`--mono`): no se sirve otra fuente.
- **Los títulos solo nombran la sección.** Nada de eslóganes ni frases tipo Medium.

## Color
Una sola paleta para toda la web, **Cianotipo**, elegida por Yago el 26/12/2026 entre seis.
El papel es la alternativa del botón de la cabecera y se recuerda en el navegador. Los tokens
están en `src/estilo.css` y el canvas usa los mismos en `COLOR` de `src/plano.ts`.

| Token | Cianotipo (por defecto) | Papel |
|---|---|---|
| `--papel` (fondo) | `#0F2E86` | `#F4F5F2` |
| `--tinta` (texto) | `#EAF0FF` | `#10131C` |
| `--linea` | `#9DB8FF` (en el canvas, `#E2ECFF`) | `#122CB0` |
| `--acento` | `#FFB21E` | `#FF4A1C` |
| `--suave` (texto secundario) | `#A9B8E0` | `#4A4F5C` |
| `--tinte` (fondo de proyectos) | `#173A9C` | `#E3E7F4` |

El acento es para el punto de la petición, la lámina señalada, las cifras y lo que se mueve.

## Portada: plano técnico
- «Yago Torres» enorme, solapado con el dibujo. Debajo (en la cabecera): «Ingeniero de software.
  Agentes de IA y DevOps.»
- Al cargar, la planta de la Raspberry se dibuja línea a línea como un plóter, con cotas de 85 y
  56 mm.
- Al bajar (scroll nativo y un escenario `position: sticky`), pasa de planta a isométrica y se
  separa en capas: entrada (A), servicios (B), sistema (C) y máquina (D). La capa activa se
  rellena de azul y su texto aparece a la izquierda.
- Los bloques de la capa de servicios son los que salen por el túnel según `plano.json`. Al pasar
  el ratón, tocar o enfocar uno, se eleva, dice qué es y el punto rojo va hacia él.
- Botones para saltar a cada capa (se ocultan en móvil, como en la referencia).
- Botón para ver la web en papel; se recuerda en el navegador.

## Portada: la ficha
- Como la salida de neofetch, adaptada al plano: `yago@yagotg.dev`, una raya y filas de clave
  (en color de línea) y valor, en mono. Abajo, los cinco colores de la paleta.
- Filas: máquina, sistema, disco, días en marcha, piezas, cómo corren, aprendido aquí,
  lenguajes y proyectos. Todo sale de `plano.json` y de la historia de la auditoría.
- En escritorio va bajo el nombre; si no cabe, `main.ts` quita filas por orden
  (`ficha--corta`, `ficha--mini`) y, en último caso, la oculta. En tablet y móvil va abajo, a todo
  el ancho, con menos filas. Se apaga al bajar, como la pista.
- Es una ficha quieta: nada de terminal en el que se escriba.

## Proyectos: juego de láminas
- Siete láminas por orden de inicio: Nogler, yagotg.dev, Comida, Tom, Gastos, CropStory y
  NoScroll (P-01 a P-07). Fondo `--tinte`.
- A la izquierda, la lista: número, nombre enorme y fechas. Al señalar una fila, el nombre se
  adelanta 8px y la raya de debajo se alarga.
- A la derecha, pegada (sticky), la lámina: el número enorme en acento, que cambia con un
  deslizamiento vertical como un cartel de estación, y un cajetín con proyecto, lámina, fechas y
  con qué. Si el proyecto tiene captura, sale encima del número con marco de papel y girada
  ~1°, como una foto pegada; al cambiar de fila se endereza, se apaga y entra la siguiente.
- Al pulsar se abre la ficha: qué es, mi parte, con qué, historia y enlace, la captura (si hay)
  y la cifra enorme. Solo una abierta. Sin JavaScript se ven todas abiertas.
- En móvil no hay lámina: la lista y la ficha, con el cajetín y la captura dentro.
- Capturas (`public/img/`, webp), siempre de la última versión:
  - Tom y Gastos: el código público de `~/publicar/{todo,gastos}` arrancado en un contenedor
    aislado (sin acceso a los datos ni a los servicios de la Pi) con datos inventados, a 390 px
    y escala 2. El `alt` dice que los datos son inventados; Yago lo pidió el 26/12.
  - Comida: la del repo público, que es su última versión (se retiró el 16/11).
  - CropStory, la demo; yagotg.dev, su propia portada. Nogler y NoScroll van sin foto.

## Voz
Castellano (e inglés en `/en`), primera persona, frases cortas y sin humo. Sin emoji ni signos
de exclamación. Las etapas profesionales no llevan nombres de clientes ni proyectos internos.

## Lo descartado, para que nadie lo reintroduzca
- El parte meteorológico, la azotea en 3D, las tarjetas de cristal y el cielo como fondo.
- Chasis amarillo y estética Teenage Engineering; Y2K, cromados y arcoíris.
- Tramado y post-proceso de dither; low-poly con caras planas.
- Terminales, intérpretes de comandos y emuladores de consola (la ficha tipo neofetch sí: es
  texto quieto).
- Las seis cuerdas de guitarra, el amarillo de proyectos y el sonido con Web Audio.
- El jardín: la isla flotante, las plantas como proyectos y los estratos.
- Las islas y la estética de Tom: Tom es un proyecto más.
- Tarjetas, sombras, degradados y formulario de contacto.
