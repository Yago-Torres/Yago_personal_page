/**
 * Revisa dist/ antes de servirlo: nada de secretos, IPs, rutas de máquina, dominios internos
 * ni correos que no sean el de contacto. `npm run check:dist` (después de `npm run build`).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const RAIZ = new URL("../dist/", import.meta.url).pathname;
const TEXTO = /\.(html|js|css|json|svg|txt|xml|map)$/;
const CORREO_PUBLICO = "torresgarciayago@gmail.com";
const SUBDOMINIOS_PUBLICOS = new Set(["cropstory.yagotg.dev"]);

const REGLAS = [
  ["clave privada", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["token de GitHub", /\b(ghp|gho|ghs|ghu)_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/],
  ["clave de Anthropic", /sk-ant-[A-Za-z0-9_-]{10,}/],
  ["clave de AWS", /\bAKIA[0-9A-Z]{16}\b/],
  ["token de Slack", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ["token de bot de Telegram", /\b\d{8,10}:[A-Za-z0-9_-]{35}\b/],
  ["JWT", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  // sin un punto delante ni detrás: three.js lleva una tabla hexadecimal «…0f.10.11.12.13.14…»
  ["IP privada", /(?<![\w.])(10\.\d{1,3}|192\.168|172\.(1[6-9]|2\d|3[01])|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7]))\.\d{1,3}\.\d{1,3}(?![\w.])/],
  ["localhost", /\b(localhost|127\.0\.0\.1|0\.0\.0\.0)\b/],
  ["URL con puerto", /https?:\/\/[^\s"'<>]+:\d{2,5}\b/],
  ["ruta de máquina", /(^|[\s"'(=])(\/home\/|\/srv\/|\/etc\/|\/mnt\/|\/usr\/local\/|~\/)/],
  ["asignación de secreto", /\b(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["'][^"']{6,}["']/i],
];

let fallos = 0;
const recorre = (d) =>
  readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? recorre(p) : [p];
  });

for (const f of recorre(RAIZ).filter((f) => TEXTO.test(f))) {
  const t = readFileSync(f, "utf8");
  const r = relative(RAIZ, f);
  for (const [nombre, re] of REGLAS) {
    const m = t.match(re);
    if (m) {
      fallos++;
      console.error(`FALLA ${r}: ${nombre} (${m[0].slice(0, 40)})`);
    }
  }
  for (const m of t.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g))
    if (m[0] !== CORREO_PUBLICO && !/\.(png|webp|svg|js)$/.test(m[0])) {
      fallos++;
      console.error(`FALLA ${r}: correo ${m[0]}`);
    }
  for (const m of t.matchAll(/\b([a-z0-9-]+\.)+yagotg\.dev\b/gi))
    if (!SUBDOMINIOS_PUBLICOS.has(m[0].toLowerCase())) {
      fallos++;
      console.error(`FALLA ${r}: subdominio ${m[0]}`);
    }
}
if (fallos) {
  console.error(`${fallos} problemas en dist/`);
  process.exit(1);
}
console.log("dist/ limpio");
