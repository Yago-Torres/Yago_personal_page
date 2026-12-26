/**
 * Genera el HTML de cada página en el build (lo llama el plugin de vite.config.ts).
 *
 * Todo el contenido queda en el HTML: la página se lee entera sin JavaScript,
 * con teclado y con lector de pantalla. El JavaScript solo anima lo que ya está.
 */
import plano from "./contenido/plano.json" with { type: "json" };
import { diasEnMarcha } from "./dias.ts";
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

/** Color de fondo por defecto (cianotipo), para la barra del navegador. */
const FONDO = "#0f2e86";

/**
 * Antes de pintar: marca que hay JavaScript y recupera el papel si se eligió.
 * Su hash va en la CSP de nginx.conf (lo comprueba contenido.check.ts).
 */
const SCRIPT_INICIAL = `document.documentElement.classList.add("js");try{if(localStorage.getItem("ytg-tema")==="papel")document.documentElement.dataset.tema="papel"}catch(e){}`;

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
<script>${SCRIPT_INICIAL}</script>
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
${ficha(t)}
</div>
</section>`;
}

/** La ficha de la portada, como la de neofetch: la máquina y lo que corre, con datos de plano.json. */
function ficha(t: Textos) {
  const f = t.ficha;
  const m = plano.maquina;
  const ps = piezas();
  const cuenta = (...tipos: string[]) => ps.filter((s) => tipos.includes(s.ejecucion ?? "")).length;
  const fila = (k: string, v: string, extra = "") => `<div${extra}><dt>${esc(k)}</dt><dd>${v}</dd></div>`;
  return `<aside class="ficha" aria-label="${esc(f.etiqueta)}">
<p class="ficha__quien">yago<span>@</span>yagotg.dev</p>
<dl>
${fila(f.maquina, esc(`${m.tipo} · ${m.memoria}`))}
${fila(f.sistema, esc(f.sistemaTexto), ' class="ficha__opcional"')}
${fila(f.disco, esc(f.discoTexto), ' class="ficha__extra"')}
${fila(f.enMarcha, `<span data-dias data-plantilla="${esc(f.dias(0)).replace(/^0/, "{n}")}">${esc(f.dias(diasEnMarcha()))}</span>`)}
${fila(f.piezas, esc(f.piezasTexto(ps.length, SERVICIOS_PLANO.length)))}
${fila(f.corren, esc(f.correnTexto(cuenta("systemd"), cuenta("contenedor", "contenedores"), cuenta("timer", "timers"))), ' class="ficha__extra"')}
${fila(f.camino, esc(f.caminoTexto), ' class="ficha__extra"')}
${fila(f.lenguajes, esc(f.lenguajesTexto), ' class="ficha__opcional"')}
${fila(f.proyectos, `<a href="#proyectos">${t.proyectos.lista.length}</a>`)}
</dl>
<p class="ficha__colores" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></p>
</aside>`;
}

const lamina = (i: number) => `P-${String(i + 1).padStart(2, "0")}`;

function hoja(pr: Proyecto, i: number, t: Textos) {
  const im = pr.imagen;
  const alta = im && im.alto > im.ancho ? " hoja__foto--alta" : "";
  const visual =
    (im ? `<img class="hoja__foto${alta}" src="${im.src}" alt="${esc(im.alt)}" width="${im.ancho}" height="${im.alto}" loading="lazy" decoding="async">` : "") +
    (pr.cifra ? `<p class="hoja__cifra">${esc(pr.cifra)}</p>` : "");
  // la lámina grande coge la foto de aquí al señalar la fila
  const foto = im ? ` data-foto="${im.src}" data-foto-ancho="${im.ancho}" data-foto-alto="${im.alto}"` : "";
  const externo = /^https?:/.test(pr.url) ? ` rel="noopener"` : "";
  const c = t.proyectos.cajetin;
  return `<li class="hoja" data-hoja="${i}" data-lamina="${lamina(i)}" data-nombre="${esc(pr.nombre)}" data-fechas="${esc(pr.fechas)}" data-stack="${esc(pr.stack)}"${foto}>
<h3><button type="button" class="hoja__boton" aria-expanded="false" aria-controls="p-${i}">
<span class="hoja__num">${lamina(i)}</span><span class="hoja__nombre">${esc(pr.nombre)}</span><span class="hoja__fechas">${esc(pr.fechas)}</span>
</button></h3>
<div class="hoja__caja" id="p-${i}">
<div>
<div class="hoja__dentro">
<div class="hoja__texto">
<p class="hoja__que">${esc(pr.que)}</p>
<div><h4>${esc(t.proyectos.miParte)}</h4><p>${esc(pr.yo)}</p></div>
<div><h4>${esc(t.proyectos.conQue)}</h4><p>${esc(pr.con)}</p></div>
<div><h4>${esc(t.proyectos.historia)}</h4><ol class="hoja__hitos">${pr.hitos.map((h) => `<li><b>${esc(h.fecha)}</b> ${esc(h.que)}</li>`).join("")}</ol></div>
<a class="hoja__enlace" href="${pr.url}"${externo}>${esc(pr.ver)}</a>
</div>
<div class="hoja__visual">${visual}<p>${esc(pr.pie)}</p>
<dl class="cajetin cajetin--fijo"><div><dt>${esc(c.proyecto)}</dt><dd>${esc(pr.nombre)}</dd></div><div><dt>${esc(c.lamina)}</dt><dd>${lamina(i)} ${esc(c.de)} ${lamina(t.proyectos.lista.length - 1).slice(2)}</dd></div><div><dt>${esc(c.fechas)}</dt><dd>${esc(pr.fechas)}</dd></div><div><dt>${esc(c.con)}</dt><dd>${esc(pr.stack)}</dd></div></dl>
</div>
</div>
</div>
</div>
</li>`;
}

function proyectos(t: Textos, idioma: Idioma) {
  const otro: Idioma = idioma === "es" ? "en" : "es";
  const n = t.proyectos.lista.length;
  const c = t.proyectos.cajetin;
  return `<section class="proyectos" id="proyectos" aria-labelledby="t-proyectos">
<header class="proyectos__cabecera">
<a href="#inicio" class="proyectos__yo">Yago Torres</a>
<a href="${ruta("inicio", otro)}#proyectos" lang="${otro}" hreflang="${otro}" aria-label="${esc(t.nav.otroIdiomaNombre)}">${t.nav.otroIdioma}</a>
</header>
<h2 class="proyectos__titulo" id="t-proyectos">${esc(t.proyectos.titulo)}</h2>
<p class="proyectos__juego">${esc(t.proyectos.juego(n))}</p>
<div class="hojas">
<ol class="hojas__lista">
${t.proyectos.lista.map((p, i) => hoja(p, i, t)).join("\n")}
</ol>
<div class="lamina solo-js" aria-hidden="true">
<p class="lamina__foto"><img alt="" decoding="async" hidden></p>
<p class="lamina__num"><span>${lamina(0)}</span></p>
<dl class="cajetin" data-de="${esc(c.de)}" data-total="${String(n).padStart(2, "0")}"><div><dt>${esc(c.proyecto)}</dt><dd data-c="nombre"></dd></div><div><dt>${esc(c.lamina)}</dt><dd data-c="lamina"></dd></div><div><dt>${esc(c.fechas)}</dt><dd data-c="fechas"></dd></div><div><dt>${esc(c.con)}</dt><dd data-c="stack"></dd></div></dl>
</div>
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
    return `${cabeza(idioma, pagina, `${t.homelab.titulo}, Yago Torres`, t.homelab.descripcion, FONDO)}
<body class="pagina-homelab">
${homelab(t, idioma)}
<footer class="pie"><p>${esc(t.pie)}</p></footer>
</body>
</html>`;
  }
  return `${cabeza(idioma, pagina, t.titulo, t.descripcion, FONDO)}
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
