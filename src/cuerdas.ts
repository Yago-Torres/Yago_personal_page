/**
 * Proyectos en seis cuerdas de guitarra.
 *
 * La cuerda vibra por donde pasa el ratón; cada traste es un hito y, con el
 * sonido activado, suena su nota (Karplus-Strong con Web Audio, sin ficheros).
 * Al pulsar un nombre se abre su ficha. La matemática de `vibra()` y `nota()`
 * viene del prototipo de la rama diseno-referencia.
 */

const CALIBRACION = {
  /** …la vibración se apaga antes. */
  AMORTIGUA: 1.8,
  /** …la cuerda se mueve más al rozarla y al abrirla (px). */
  FUERZA_ROCE: 30,
  FUERZA_ABRIR: 40,
  /** …más armónicos en la forma de la cuerda (y más coste por fotograma). */
  ARMONICOS: 5,
  /** Puntos con los que se dibuja la cuerda vibrando. */
  PUNTOS: 50,
  /** …hace falta más tiempo entre dos punteos de la misma cuerda (ms). */
  ENTRE_PUNTEOS: 110,
  /** …la nota suena más fuerte (0 a 1). */
  VOLUMEN: 0.2,
  /** …la nota dura más (s). */
  DURACION: 1.8,
};

/** Semitonos sobre la cuerda al aire de cada traste: una pentatónica menor. */
const ESCALA = [0, 3, 5, 7, 10];
const Y0 = 112;

interface Cuerda {
  el: HTMLElement;
  path: SVGPathElement;
  hz: number;
  hitos: { fecha: string; que: string }[];
  trastes: HTMLButtonElement[];
  a: number;
  t0: number;
  x: number;
  de: number;
}

export function montaCuerdas(raiz: HTMLElement) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const botonSonido = raiz.querySelector<HTMLButtonElement>("[data-sonido]");
  let sonido = false;
  let ac: AudioContext | null = null;
  let raf = 0;
  let visible = false;
  let foco: [number, number] = [2, 3];

  const cuerdas: Cuerda[] = [...raiz.querySelectorAll<HTMLElement>(".cuerda")].map((el) => ({
    el,
    path: el.querySelector<SVGPathElement>("path")!,
    hz: Number(el.dataset.hz),
    hitos: [...el.querySelectorAll(".cuerda__hitos li")].map((li) => ({
      fecha: li.querySelector("b")?.textContent ?? "",
      que: (li.textContent ?? "").replace(li.querySelector("b")?.textContent ?? "", "").trim(),
    })),
    trastes: [...el.querySelectorAll<HTMLButtonElement>(".traste")],
    a: 0,
    t0: 0,
    x: 0.5,
    de: 0,
  }));

  const X = (j: number, n: number) => 0.47 + j * (0.47 / Math.max(1, n - 1));

  function vibra(c: Cuerda, i: number, t: number) {
    if (!c.a) return false;
    const s = (t - c.t0) / 1000;
    const A = c.a * Math.exp(-s * CALIBRACION.AMORTIGUA);
    if (A < 0.25) {
      c.a = 0;
      c.path.setAttribute("d", `M0 ${Y0} L1000 ${Y0}`);
      return false;
    }
    let d = `M0 ${Y0} L${c.de * 1000} ${Y0}`;
    const w = (24 + i * 6) / Math.max(0.35, 1 - c.de);
    for (let j = 1; j <= CALIBRACION.PUNTOS; j++) {
      const u = j / CALIBRACION.PUNTOS;
      let y = 0;
      for (let n = 1; n <= CALIBRACION.ARMONICOS; n++)
        y += (Math.sin(n * Math.PI * c.x) * Math.sin(n * Math.PI * u) * Math.cos(s * w * n) * Math.exp(-s * n * 0.8)) / (n * n);
      d += `L${((c.de + (1 - c.de) * u) * 1000).toFixed(1)} ${(Y0 + y * A).toFixed(2)}`;
    }
    c.path.setAttribute("d", d);
    return true;
  }

  const paso = (t: number) => {
    let sigue = false;
    cuerdas.forEach((c, i) => {
      if (vibra(c, i, t)) sigue = true;
    });
    raf = sigue && visible ? requestAnimationFrame(paso) : 0;
  };
  const anima = () => {
    if (!raf && visible) raf = requestAnimationFrame(paso);
  };

  function nota(hz: number) {
    if (!ac) return;
    const n = Math.round(ac.sampleRate / hz);
    const L = Math.round(ac.sampleRate * CALIBRACION.DURACION);
    const b = ac.createBuffer(1, L, ac.sampleRate);
    const d = b.getChannelData(0);
    for (let j = 0; j < n; j++) d[j] = Math.random() * 2 - 1;
    for (let j = n; j < L; j++) d[j] = 0.4975 * (d[j - n]! + d[j - n + 1]!);
    const s = ac.createBufferSource();
    const g = ac.createGain();
    s.buffer = b;
    g.gain.value = CALIBRACION.VOLUMEN;
    s.connect(g);
    g.connect(ac.destination);
    s.start();
  }

  function pulsa(i: number, x: number, fuerza: number, de = 0, traste = 0) {
    const c = cuerdas[i];
    if (!c) return;
    const ahora = performance.now();
    if (ahora - c.t0 < CALIBRACION.ENTRE_PUNTEOS) return;
    c.x = Math.min(0.92, Math.max(0.08, x));
    c.de = de;
    c.t0 = ahora;
    c.a = quieto.matches ? 0 : fuerza;
    if (sonido) nota(c.hz * Math.pow(2, traste / 12));
    anima();
  }

  function etiqueta() {
    cuerdas.forEach((c, i) => {
      const p = c.el.querySelector<HTMLElement>(".cuerda__etiqueta");
      if (!p) return;
      const on = i === foco[0];
      const j = on ? foco[1] : 0;
      const h = c.hitos[j] ?? c.hitos[0];
      const ex = X(j, c.hitos.length);
      p.style.left = `${ex * 100}%`;
      p.style.transform = `translateX(${ex > 0.8 ? -100 : ex > 0.6 ? -50 : 0}%)`;
      p.style.opacity = on ? "1" : "0";
      p.querySelector("b")!.textContent = h?.fecha ?? "";
      p.querySelector("span")!.textContent = h?.que ?? "";
      c.trastes.forEach((b, k) => b.classList.toggle("activo", on && k === foco[1]));
    });
  }

  cuerdas.forEach((c, i) => {
    const fila = c.el.querySelector<HTMLElement>(".cuerda__fila")!;
    const nombre = c.el.querySelector<HTMLButtonElement>(".cuerda__nombre")!;
    // rozar: al cruzar la línea de la cuerda con el ratón, vibra por ese punto
    let yAntes: number | null = null;
    fila.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const q = fila.getBoundingClientRect();
      const y = e.clientY - q.top;
      if (yAntes != null && (yAntes - Y0) * (y - Y0) <= 0) pulsa(i, (e.clientX - q.left) / q.width, CALIBRACION.FUERZA_ROCE);
      yAntes = y;
    });
    fila.addEventListener("pointerleave", () => (yAntes = null));
    nombre.addEventListener("pointerenter", (e) => {
      const q = nombre.getBoundingClientRect();
      pulsa(i, (e.clientX - q.left) / q.width || 0.3, CALIBRACION.FUERZA_ROCE);
    });
    nombre.addEventListener("click", () => {
      pulsa(i, 0.3, CALIBRACION.FUERZA_ABRIR);
      const abrir = nombre.getAttribute("aria-expanded") !== "true";
      cuerdas.forEach((o) => {
        const b = o.el.querySelector(".cuerda__nombre")!;
        const on = o === c && abrir;
        b.setAttribute("aria-expanded", String(on));
        o.el.classList.toggle("abierta", on);
      });
    });
    c.trastes.forEach((b, j) => {
      const toca = () => {
        pulsa(i, 0.5, CALIBRACION.FUERZA_ROCE, X(j, c.trastes.length), ESCALA[j] ?? 0);
        foco = [i, j];
        etiqueta();
      };
      b.addEventListener("pointerenter", toca);
      b.addEventListener("focus", toca);
      b.addEventListener("click", toca);
    });
  });

  botonSonido?.addEventListener("click", () => {
    if (!ac) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ac = new Ctx();
    }
    void ac.resume();
    sonido = !sonido;
    botonSonido.setAttribute("aria-pressed", String(sonido));
    botonSonido.textContent = (sonido ? botonSonido.dataset.off : botonSonido.dataset.on) ?? "";
  });

  new IntersectionObserver((e) => {
    visible = e.some((x) => x.isIntersecting);
    if (visible) anima();
  }).observe(raiz);
  etiqueta();
}
