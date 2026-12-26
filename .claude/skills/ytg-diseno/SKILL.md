---
name: ytg-diseno
description: Sistema de diseño de yagotg.dev, la web personal de Yago Torres. Cargar SIEMPRE antes de escribir o modificar HTML, CSS, textos de la interfaz, el plano de la portada o las cuerdas de proyectos. Define la estética Swiss, los colores, la tipografía, el plano técnico, las seis cuerdas y lo descartado.
---

# Sistema de diseño de yagotg.dev

**Swiss minimalista.** Mucho aire, todo alineado a la izquierda, sin tarjetas, sin sombras y
sin degradados. **Un único elemento enorme por pantalla**: el nombre, el título de la sección o
la cifra. Lo demás es texto de 18px.

La referencia visual exacta son los prototipos de la rama `diseno-referencia`
(`referencia/plano.html`, `referencia/cuerdas.html` y `referencia/capturas/`). Si la
descripción y los prototipos no coinciden, mandan los prototipos en lo visual. Esa rama no se
fusiona.

## Tipografía
- Archivo variable, servida en local (`public/fuentes/archivo.woff2`, licencia OFL al lado).
- Títulos de 700 a 800, interlineado de 0.82 a 0.92 y tracking negativo (−0.045em a −0.07em).
- Texto a 18px, interlineado 1.45. Navegación a 16–17px.
- **Los títulos solo nombran la sección.** Nada de eslóganes ni frases tipo Medium.

## Color
| Dónde | Fondo | Texto | Líneas | Acento |
|---|---|---|---|---|
| Plano, papel | `#F4F5F2` | `#10131C` | `#122CB0` | `#FF4A1C` |
| Plano, cianotipo | `#103494` | `#EEF3FF` | `#E2ECFF` | `#FFD23F` |
| Proyectos | `#FFD60A` | `#111111` | `#111111` | — |

El acento rojo es solo para el punto de la petición y la cruz del plóter.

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
- Botón para ver el plano en cianotipo; se recuerda en el navegador.

## Proyectos: seis cuerdas
- Nogler, yagotg.dev, Tom, Gastos, CropStory y NoScroll, de la cuerda más gruesa a la más fina.
- La cuerda vibra por donde pasa el ratón. Cada traste es un hito con fecha; al tocarlo suena su
  nota (pentatónica sobre la cuerda al aire). Sonido apagado por defecto, con Web Audio.
- Al pulsar un nombre se abre: qué es, mi parte, con qué está hecho, historia y enlace, y una
  cifra enorme o una imagen real. En móvil, los hitos van en lista.
- Nada de capturas con datos inventados.

## Voz
Castellano (e inglés en `/en`), primera persona, frases cortas y sin humo. Sin emoji ni signos
de exclamación. Las etapas profesionales no llevan nombres de clientes ni proyectos internos.

## Lo descartado, para que nadie lo reintroduzca
- El parte meteorológico, la azotea en 3D, las tarjetas de cristal y el cielo como fondo.
- Chasis amarillo y estética Teenage Engineering; Y2K, cromados y arcoíris.
- Tramado y post-proceso de dither; low-poly con caras planas.
- Terminales, intérpretes de comandos y emuladores de consola.
- El jardín: la isla flotante, las plantas como proyectos y los estratos.
- Las islas y la estética de Tom: Tom es un proyecto más.
- Tarjetas, sombras, degradados y formulario de contacto.
