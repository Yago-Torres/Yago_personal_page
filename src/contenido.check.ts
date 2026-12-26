/**
 * Comprobaciones del contenido. `npm run check` (Node 22.6 o más, por --experimental-strip-types).
 * Si algo de aquí falla, la imagen Docker no se construye.
 */
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import plano from "./contenido/plano.json" with { type: "json" };
import { SERVICIOS_PLANO, TEXTOS } from "./contenido/textos.ts";
import { CAPAS_PI, piezas, renderiza } from "./paginas.ts";

let fallos = 0;
const ok = (cond: unknown, msg: string) => {
  if (!cond) {
    fallos++;
    console.error("FALLA:", msg);
  }
};

// 1. El plano dibuja lo que corre de verdad: cada bloque existe en plano.json y sale por el túnel.
const ids = new Set(plano.servicios.map((s) => s.id));
for (const id of SERVICIOS_PLANO) {
  ok(ids.has(id), `el servicio ${id} no está en plano.json`);
  ok(plano.conexiones.some((c) => c.de === "cloudflared" && c.a === id), `${id} no tiene conexión desde cloudflared en plano.json`);
}
ok(SERVICIOS_PLANO.length <= 6, "la capa de servicios tiene sitio para seis bloques");
for (const c of CAPAS_PI) ok(plano.capas.some((x) => x.id === c), `falta la capa ${c} en plano.json`);

// 2. Los dos idiomas cuentan lo mismo.
for (const idioma of ["es", "en"] as const) {
  const t = TEXTOS[idioma];
  for (const id of SERVICIOS_PLANO) ok(t.servicio[id], `${idioma}: falta la descripción de ${id}`);
  for (const c of CAPAS_PI) ok(t.homelab.capas[c], `${idioma}: falta el nombre de la capa ${c}`);
  for (const s of piezas()) if (s.ejecucion) ok(t.homelab.ejecucion[s.ejecucion], `${idioma}: falta cómo se ejecuta «${s.ejecucion}»`);
  ok(t.proyectos.lista.map((p) => p.nombre).join() === "Nogler,yagotg.dev,Comida,Tom,Gastos,CropStory,NoScroll", `${idioma}: las siete láminas, por orden de inicio`);
  for (const p of t.proyectos.lista) {
    ok(p.hitos.length >= 1 && p.hitos.length <= 5, `${idioma}: ${p.nombre} tiene de 1 a 5 hitos (caben en la ficha)`);
    ok(p.fechas && p.stack, `${idioma}: ${p.nombre} necesita fechas y stack para el cajetín`);
  }
}
TEXTOS.es.proyectos.lista.forEach((p, i) => {
  const en = TEXTOS.en.proyectos.lista[i]!;
  ok(p.hitos.length === en.hitos.length, `${p.nombre}: mismos hitos en los dos idiomas`);
  ok(p.url === en.url && p.cifra === en.cifra, `${p.nombre}: mismo enlace y cifra en los dos idiomas`);
});
for (const s of piezas()) ok(TEXTOS.en.nombres?.[s.id], `en: falta el nombre de ${s.id}`);

// 3. Lo que no puede salir en la web.
const NO = [/\bLimpiar\b/i, /Bloste/i, /nebulin/i, /app-dormir/i, /href="\/aitana/i, /\[[^\]]*\]/];
for (const pagina of ["inicio", "homelab"] as const)
  for (const idioma of ["es", "en"] as const) {
    const html = renderiza(pagina, idioma).replace(/<script[\s\S]*?<\/script>/g, "");
    for (const r of NO) ok(!r.test(html.replace(/<[^>]+>/g, " ")) && !(r.source.startsWith("href") && r.test(html)), `${pagina}/${idioma}: aparece ${r}`);
  }

// 4. El script en línea coincide con el hash de la CSP de nginx.conf y de public/_headers.
const html = renderiza("inicio", "es");
const enLinea = html.match(/<script>([^<]*)<\/script>/)?.[1] ?? "";
const hash = createHash("sha256").update(enLinea).digest("base64");
ok(readFileSync(new URL("../nginx.conf", import.meta.url), "utf8").includes(`'sha256-${hash}'`), `la CSP de nginx.conf no lleva el hash del script en línea (sha256-${hash})`);
ok(readFileSync(new URL("../public/_headers", import.meta.url), "utf8").includes(`'sha256-${hash}'`), `la CSP de public/_headers no lleva el hash del script en línea (sha256-${hash})`);

if (fallos) {
  console.error(`${fallos} comprobaciones fallan`);
  process.exit(1);
}
console.log("ok");
