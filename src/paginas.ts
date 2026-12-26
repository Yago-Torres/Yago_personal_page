/**
 * Genera el HTML de cada página en el build (lo llama el plugin de vite.config.ts).
 *
 * Todo el contenido queda en el HTML: la página se lee entera sin JavaScript,
 * con teclado y con lector de pantalla. El JavaScript solo anima lo que ya está.
 */
import plano from "./contenido/plano.json" with { type: "json" };
import { ENLACES, SERVICIOS_PLANO, TEXTOS, type Idioma, type Proyecto, type Textos } from "./contenido/textos.ts";

export type Pagina = "inicio" | "homelab";

interface Servicio {
  id: string;
  capa: string;
  nombre: string;
  ejecucion?: string;
}

const WEB = "https://yagotg.dev";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Capas del plano que corren en la Raspberry (fuera y clientes no). */
export const CAPAS_PI = ["borde", "apps", "bots", "base", "operacion"];
export const piezas = (): Servicio[] => (plano.servicios as Servicio[]).filter((s) => CAPAS_PI.includes(s.capa));

const ruta = (pagina: Pagina, idioma: Idioma) => (idioma === "en" ? "/en" : "") + (pagina === "homelab" ? "/homelab" : "/");

function cabeza(idioma: Idioma, pagina: Pagina, titulo: string, descripcion: string, tema: string) {
  const otro: Idioma = idioma === "es" ? "en" : "es";
  return `<!doctype html>
<html lang="${idioma}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="theme-color" content="${tema}">
<link rel="canonical" href="${WEB}${ruta(pagina, idioma)}">
<link rel="alternate" hreflang="${idioma}" href="${WEB}${ruta(pagina, idioma)}">
<link rel="alternate" hreflang="${otro}" href="${WEB}${ruta(pagina, otro)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fuentes/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/src/estilo.css">
<script>document.documentElement.classList.add("js")</script>
<script type="module" src="/src/main.ts"></script>
</head>`;
}

/* ─── portada ──────────────────────────────────────────────────────────── */

function portada(t: Textos, idioma: Idioma) {
  const p = t.plano;
  const otro: Idioma = idioma === "es" ? "en" : "es";
  const servicios = SERVICIOS_PLANO.map((id, i) => {
    const s = t.servicio[id]!;
    return `<li><button type="button" data-servicio="${i}" data-nombre="${esc(s.nombre)}" data-que="${esc(s.que)}">${esc(s.nombre)}</button></li>`;
  }).join("");
  const capa = (n: number, titulo: string, texto: string, extra = "") =>
    `<article class="capa" data-capa="${n}"><h2>${esc(titulo)}</h2><p>${esc(texto)}</p>${extra}</article>`;

  return `<section class="plano" id="inicio" aria-label="${esc(p.etiqueta)}">
<div class="plano__escena">
<div class="plano__ciano" aria-hidden="true"></div>
<h1 class="plano__nombre">Yago<br>Torres</h1>
<canvas class="plano__lienzo" aria-hidden="true"></canvas>
<header class="cabecera">
<p class="cabecera__quien">${esc(t.quien)}</p>
<nav class="cabecera__nav" aria-label="${esc(t.nav.inicio)}">
<button type="button" class="solo-js cabecera__ciano" data-ciano aria-pressed="false" data-ver="${esc(t.ciano.ver)}" data-volver="${esc(t.ciano.volver)}">${esc(t.ciano.ver)}</button>
<a href="#proyectos">${esc(t.nav.proyectos)}</a>
<a href="${ruta("homelab", idioma)}">${esc(t.nav.homelab)}</a>
<a href="#contacto">${esc(t.nav.contacto)}</a>
<a href="${ruta("inicio", otro)}" lang="${otro}" hreflang="${otro}" aria-label="${esc(t.nav.otroIdiomaNombre)}">${t.nav.otroIdioma}</a>
</nav>
</header>
<div class="plano__capas" aria-live="polite">
${capa(1, p.entrada.titulo, p.entrada.texto)}
${capa(2, p.servicios.titulo, p.servicios.texto, `<ul class="plano__servicios" aria-label="${esc(p.servicios.lista)}">${servicios}</ul>`)}
${capa(3, p.sistema.titulo, p.sistema.texto(piezas().length))}
${capa(4, p.maquina.titulo, p.maquina.texto)}
</div>
<nav class="plano__guia solo-js" aria-label="${esc(p.guia)}">
${p.pasos.map((n, i) => `<button type="button" data-ir="${i}" aria-pressed="${i === 0}">${esc(n)}</button>`).join("\n")}
</nav>
<p class="plano__pista solo-js">${esc(p.pista)}</p>
</div>
</section>`;
}

function cuerda(pr: Proyecto, i: number, t: Textos) {
  const n = pr.hitos.length;
  const x = (j: number) => 47 + j * (47 / Math.max(1, n - 1));
  const trastes = pr.hitos
    .map(
      (h, j) =>
        `<button type="button" class="traste" data-traste="${j}" style="left:${x(j).toFixed(3)}%" aria-label="${esc(`${pr.nombre}, ${h.fecha}: ${h.que}`)}"><i></i></button>`,
    )
    .join("");
  const visual = pr.imagen
    ? `<img src="${pr.imagen.src}" alt="${esc(pr.imagen.alt)}" width="${pr.imagen.ancho}" height="${pr.imagen.alto}" loading="lazy" decoding="async">`
    : `<p class="cuerda__cifra">${esc(pr.cifra ?? "")}</p>`;
  const externo = /^https?:/.test(pr.url) ? ` rel="noopener"` : "";
  return `<section class="cuerda" data-cuerda="${i}" data-hz="${pr.hz}" style="--g:${pr.grosor}px">
<div class="cuerda__fila">
<h3 class="cuerda__titulo"><button type="button" class="cuerda__nombre" aria-expanded="false" aria-controls="p-${i}">
<svg aria-hidden="true" viewBox="0 0 1000 128" preserveAspectRatio="none"><path d="M0 112 L1000 112" stroke-width="${pr.grosor}" vector-effect="non-scaling-stroke"/></svg>
<span>${esc(pr.nombre)}</span></button></h3>
<div class="cuerda__trastes solo-js">${trastes}</div>
<p class="cuerda__etiqueta solo-js" aria-live="polite"><b></b><span></span></p>
</div>
<div class="cuerda__caja" id="p-${i}">
<div>
<div class="cuerda__dentro">
<div class="cuerda__texto">
<p class="cuerda__que">${esc(pr.que)}</p>
<div><h4>${esc(t.proyectos.miParte)}</h4><p>${esc(pr.yo)}</p></div>
<div><h4>${esc(t.proyectos.conQue)}</h4><p>${esc(pr.con)}</p></div>
<div class="cuerda__hitos"><h4>${esc(t.proyectos.historia)}</h4><ol>${pr.hitos.map((h) => `<li><b>${esc(h.fecha)}</b> ${esc(h.que)}</li>`).join("")}</ol></div>
<a class="cuerda__enlace" href="${pr.url}"${externo}>${esc(pr.ver)}</a>
</div>
<div class="cuerda__visual">${visual}<p>${esc(pr.pie)}</p></div>
</div>
</div>
</div>
</section>`;
}

function proyectos(t: Textos, idioma: Idioma) {
  const otro: Idioma = idioma === "es" ? "en" : "es";
  return `<section class="proyectos" id="proyectos" aria-labelledby="t-proyectos">
<header class="proyectos__cabecera">
<a href="#inicio" class="proyectos__yo">Yago Torres</a>
<h2 id="t-proyectos">${esc(t.proyectos.titulo)}</h2>
<button type="button" class="solo-js proyectos__sonido" data-sonido aria-pressed="false" data-on="${esc(t.proyectos.sonidoOn)}" data-off="${esc(t.proyectos.sonidoOff)}">${esc(t.proyectos.sonidoOn)}</button>
<a href="${ruta("inicio", otro)}#proyectos" lang="${otro}" hreflang="${otro}" aria-label="${esc(t.nav.otroIdiomaNombre)}">${t.nav.otroIdioma}</a>
</header>
<div class="proyectos__cuerdas">
${t.proyectos.lista.map((p, i) => cuerda(p, i, t)).join("\n")}
</div>
</section>`;
}

function resto(t: Textos) {
  const tr = t.trayectoria;
  return `<section class="bloque" id="trayectoria" aria-labelledby="t-tray">
<h2 class="bloque__titulo" id="t-tray">${esc(tr.titulo)}</h2>
<ol class="filas">
${tr.filas
  .map(
    (f) =>
      `<li class="fila"><p class="fila__cuando">${esc(f.cuando)}</p><div><h3>${esc(f.donde)}</h3><p>${esc(f.que)}</p>${f.nota ? `<p class="fila__nota">${esc(f.nota)}</p>` : ""}</div></li>`,
  )
  .join("\n")}
</ol>
</section>
<section class="bloque" id="musica" aria-labelledby="t-musica">
<h2 class="bloque__etiqueta" id="t-musica">${esc(t.musica.titulo)}</h2>
<a class="bloque__enorme" href="${ENLACES.spotify}" rel="noopener">yagø</a>
<p><a href="${ENLACES.spotify}" rel="noopener">${esc(t.musica.texto)}</a></p>
</section>
<section class="bloque" id="contacto" aria-labelledby="t-contacto">
<h2 class="bloque__titulo" id="t-contacto">${esc(t.contacto.titulo)}</h2>
<ul class="contacto">
<li><span>${esc(t.contacto.correo)}</span><a href="mailto:${ENLACES.correo}">${ENLACES.correo}</a></li>
<li><span>${esc(t.contacto.github)}</span><a href="${ENLACES.github}" rel="noopener">github.com/Yago-Torres</a></li>
</ul>
</section>`;
}

/* ─── homelab ──────────────────────────────────────────────────────────── */

function homelab(t: Textos, idioma: Idioma) {
  const h = t.homelab;
  const otro: Idioma = idioma === "es" ? "en" : "es";
  const nombre = (s: Servicio) => (idioma === "en" ? t.nombres?.[s.id] ?? s.nombre : s.nombre);
  const grupos = CAPAS_PI.map((c) => {
    const lista = piezas().filter((s) => s.capa === c);
    return `<div class="capas__grupo"><h3>${esc(h.capas[c] ?? c)}</h3><ul>${lista
      .map((s) => `<li>${esc(nombre(s))}${s.ejecucion ? ` <span>${esc(h.ejecucion[s.ejecucion] ?? s.ejecucion)}</span>` : ""}</li>`)
      .join("")}</ul></div>`;
  }).join("\n");

  return `<header class="barra">
<a href="${ruta("inicio", idioma)}" class="barra__yo">Yago Torres</a>
<nav aria-label="${esc(t.nav.inicio)}">
<a href="${ruta("inicio", idioma)}#proyectos">${esc(t.nav.proyectos)}</a>
<a href="${ruta("homelab", idioma)}" aria-current="page">${esc(t.nav.homelab)}</a>
<a href="${ruta("inicio", idioma)}#contacto">${esc(t.nav.contacto)}</a>
<a href="${ruta("homelab", otro)}" lang="${otro}" hreflang="${otro}" aria-label="${esc(t.nav.otroIdiomaNombre)}">${t.nav.otroIdioma}</a>
</nav>
</header>
<main class="homelab">
<h1 class="homelab__titulo">${esc(h.titulo)}</h1>
<div class="homelab__entradilla">${h.entradilla.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
<section class="bloque" aria-labelledby="h-peticion">
<h2 class="bloque__sub" id="h-peticion">${esc(h.peticionTitulo)}</h2>
<div class="prosa">${h.peticion.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
<p><a class="enlace-fuerte" href="${ruta("inicio", idioma)}">${esc(h.plano)}</a></p>
</section>
<section class="bloque" aria-labelledby="h-corre">
<h2 class="bloque__sub" id="h-corre">${esc(h.queCorreTitulo)}</h2>
<p class="prosa">${esc(h.queCorreTexto)}</p>
<div class="capas">${grupos}</div>
</section>
<section class="bloque" aria-labelledby="h-decisiones">
<h2 class="bloque__sub" id="h-decisiones">${esc(h.decisionesTitulo)}</h2>
<ol class="decisiones">${h.decisiones.map((d, i) => `<li><span class="decisiones__n">${String(i + 1).padStart(2, "0")}</span><div><h3>${esc(d.titulo)}</h3><p>${esc(d.texto)}</p></div></li>`).join("")}</ol>
</section>
<section class="bloque" aria-labelledby="h-averias">
<h2 class="bloque__sub" id="h-averias">${esc(h.averiasTitulo)}</h2>
<ol class="filas">${h.averias.map((a) => `<li class="fila"><p class="fila__cuando">${esc(a.cuando)}</p><div><p>${esc(a.que)}</p><p class="fila__nota">${esc(a.arreglo)}</p></div></li>`).join("")}</ol>
</section>
</main>`;
}

export function renderiza(pagina: Pagina, idioma: Idioma): string {
  const t = TEXTOS[idioma];
  if (pagina === "homelab") {
    return `${cabeza(idioma, pagina, `${t.homelab.titulo}, Yago Torres`, t.homelab.descripcion, "#f4f5f2")}
<body class="pagina-homelab">
${homelab(t, idioma)}
<footer class="pie"><p>${esc(t.pie)}</p></footer>
</body>
</html>`;
  }
  return `${cabeza(idioma, pagina, t.titulo, t.descripcion, "#f4f5f2")}
<body class="pagina-inicio">
<main>
${portada(t, idioma)}
${proyectos(t, idioma)}
${resto(t)}
</main>
<footer class="pie"><p>${esc(t.pie)}</p></footer>
</body>
</html>`;
}
