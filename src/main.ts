import { montaPlano } from "./plano.ts";
import { montaCuerdas } from "./cuerdas.ts";

/* Cianotipo: el plano en azul de copia de planos. Se recuerda en este navegador. */
const CLAVE = "ytg-tema";
const html = document.documentElement;
const botonCiano = document.querySelector<HTMLButtonElement>("[data-ciano]");

function ponTema(ciano: boolean) {
  if (ciano) html.dataset.tema = "ciano";
  else delete html.dataset.tema;
  if (botonCiano) {
    botonCiano.setAttribute("aria-pressed", String(ciano));
    botonCiano.textContent = (ciano ? botonCiano.dataset.volver : botonCiano.dataset.ver) ?? "";
  }
  document.dispatchEvent(new Event("ciano"));
}

let guardado = false;
try {
  guardado = localStorage.getItem(CLAVE) === "ciano";
} catch {
  /* sin almacenamiento: se queda en papel */
}
if (botonCiano) {
  ponTema(guardado);
  botonCiano.addEventListener("click", () => {
    const ciano = html.dataset.tema !== "ciano";
    ponTema(ciano);
    try {
      localStorage.setItem(CLAVE, ciano ? "ciano" : "papel");
    } catch {
      /* da igual: solo es una preferencia */
    }
  });
}

const plano = document.querySelector<HTMLElement>(".plano");
if (plano) montaPlano(plano);
const proyectos = document.querySelector<HTMLElement>(".proyectos");
if (proyectos) montaCuerdas(proyectos);
