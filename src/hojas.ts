/**
 * Proyectos: un juego de láminas, como los planos de una obra.
 *
 * La lista lleva una lámina por proyecto (P-01, P-02…, por orden de inicio). Al
 * señalar una fila, la lámina grande de la derecha cambia de número con un
 * deslizamiento vertical y el cajetín se rellena con sus datos. Al pulsarla se
 * abre su ficha debajo; solo hay una abierta a la vez. Si el proyecto tiene captura,
 * la lámina la enseña encima del número, un poco girada, como una foto pegada.
 *
 * Sin JavaScript todas las fichas se ven abiertas y la lámina grande no existe.
 */

/** Si suben: */
const CALIBRACION = {
  /** …el número sale y entra más despacio (ms, cada mitad del cambio). */
  CAMBIO_MS: 170,
};

export function montaHojas(raiz: HTMLElement) {
  const hojas = [...raiz.querySelectorAll<HTMLElement>(".hoja")];
  const num = raiz.querySelector<HTMLElement>(".lamina__num span");
  const caj = raiz.querySelector<HTMLElement>(".lamina .cajetin");
  const foto = raiz.querySelector<HTMLImageElement>(".lamina__foto img");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  let actual = -1;
  let espera = 0;

  const rellena = (i: number) => {
    const h = hojas[i]!.dataset;
    if (!caj) return;
    const pon = (c: string, v: string) => {
      const dd = caj.querySelector<HTMLElement>(`[data-c="${c}"]`);
      if (dd) dd.textContent = v;
    };
    pon("nombre", h.nombre ?? "");
    pon("lamina", `${h.lamina} ${caj.dataset.de} ${caj.dataset.total}`);
    pon("fechas", h.fechas ?? "");
    pon("stack", h.stack ?? "");
  };

  const ponFoto = (i: number) => {
    if (!foto) return;
    const d = hojas[i]!.dataset;
    foto.classList.remove("fuera");
    if (!d.foto) {
      foto.hidden = true;
      return;
    }
    foto.width = Number(d.fotoAncho);
    foto.height = Number(d.fotoAlto);
    foto.src = d.foto;
    foto.style.setProperty("--giro", `${i % 2 ? 1.4 : -1.2}deg`);
    foto.hidden = false;
  };

  /** Señala una lámina: número grande, foto y cajetín. */
  const muestra = (i: number) => {
    if (i === actual || !num) return;
    const baja = i > actual;
    const primera = actual < 0;
    actual = i;
    rellena(i);
    hojas.forEach((h, j) => h.classList.toggle("senalada", j === i));
    const texto = hojas[i]!.dataset.lamina ?? "";
    if (primera || quieto.matches) {
      num.textContent = texto;
      ponFoto(i);
      return;
    }
    clearTimeout(espera);
    foto?.classList.add("fuera");
    // sale hacia un lado y entra por el otro, como un cartel de estación
    num.style.transform = `translate3d(0, ${baja ? -45 : 45}%, 0)`;
    num.style.opacity = "0";
    espera = window.setTimeout(() => {
      num.textContent = texto;
      ponFoto(i);
      num.style.transition = "none";
      num.style.transform = `translate3d(0, ${baja ? 45 : -45}%, 0)`;
      void num.offsetWidth;
      num.style.transition = "";
      num.style.transform = "translate3d(0, 0, 0)";
      num.style.opacity = "1";
    }, CALIBRACION.CAMBIO_MS);
  };

  const abre = (i: number) => {
    hojas.forEach((h, j) => {
      const abierta = j === i && !h.classList.contains("abierta");
      h.classList.toggle("abierta", abierta);
      h.querySelector(".hoja__boton")?.setAttribute("aria-expanded", String(abierta));
    });
  };

  hojas.forEach((h, i) => {
    const boton = h.querySelector<HTMLButtonElement>(".hoja__boton");
    if (!boton) return;
    boton.addEventListener("pointerenter", () => muestra(i));
    boton.addEventListener("focus", () => muestra(i));
    boton.addEventListener("click", () => {
      muestra(i);
      abre(i);
    });
  });
  if (hojas.length) muestra(0);

  // en escritorio, las capturas se bajan antes de pasar por encima, para que no lleguen tarde
  if (foto && matchMedia("(min-width: 761px)").matches) {
    addEventListener("load", () => {
      for (const h of hojas) if (h.dataset.foto) new Image().src = h.dataset.foto;
    }, { once: true });
  }
}
