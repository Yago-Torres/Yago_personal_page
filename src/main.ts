import { montaPlano } from "./plano.ts";
import { montaHojas } from "./hojas.ts";
import { diasEnMarcha } from "./dias.ts";

/* Tema: cianotipo por defecto; el papel se puede elegir y se recuerda en este navegador.
   El script en línea del <head> ya lo aplica antes de pintar (ver paginas.ts). */
const CLAVE = "ytg-tema";
const html = document.documentElement;
const botonCiano = document.querySelector<HTMLButtonElement>("[data-ciano]");

function ponTema(ciano: boolean) {
  if (ciano) delete html.dataset.tema;
  else html.dataset.tema = "papel";
  if (botonCiano) {
    botonCiano.setAttribute("aria-pressed", String(ciano));
    botonCiano.textContent = (ciano ? botonCiano.dataset.volver : botonCiano.dataset.ver) ?? "";
  }
  document.dispatchEvent(new Event("ciano"));
}

if (botonCiano) {
  ponTema(html.dataset.tema !== "papel");
  botonCiano.addEventListener("click", () => {
    const ciano = html.dataset.tema === "papel";
    ponTema(ciano);
    try {
      localStorage.setItem(CLAVE, ciano ? "ciano" : "papel");
    } catch {
      /* da igual: solo es una preferencia */
    }
  });
}

/* La ficha cuenta los días de hoy, no los del día en que se compiló. */
const dias = document.querySelector<HTMLElement>("[data-dias]");
if (dias?.dataset.plantilla) dias.textContent = dias.dataset.plantilla.replace("{n}", String(diasEnMarcha()));

/* En escritorio la ficha va bajo el nombre: si no cabe, pierde filas por orden. */
const ficha = document.querySelector<HTMLElement>(".ficha");
const nombre = document.querySelector<HTMLElement>(".plano__nombre");
function colocaFicha() {
  if (!ficha || !nombre) return;
  ficha.classList.remove("ficha--corta", "ficha--mini", "ficha--fuera");
  if (innerWidth < 1100) return;
  const tope = nombre.offsetTop + nombre.offsetHeight + 20;
  for (const nivel of ["ficha--corta", "ficha--mini", "ficha--fuera"]) {
    if (ficha.offsetTop >= tope) return;
    ficha.classList.add(nivel);
  }
}
colocaFicha();
document.fonts?.ready.then(colocaFicha);
addEventListener("resize", colocaFicha);

const plano = document.querySelector<HTMLElement>(".plano");
if (plano) montaPlano(plano);
const proyectos = document.querySelector<HTMLElement>(".proyectos");
if (proyectos) montaHojas(proyectos);
