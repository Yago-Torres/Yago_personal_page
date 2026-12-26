/**
 * Portada: el plano técnico de la Raspberry.
 *
 * Al cargar, la planta se dibuja línea a línea como un plóter. Al bajar (scroll
 * nativo y un escenario sticky) pasa de planta a isométrica y se separa en
 * cuatro capas: entrada (A), servicios (B), sistema (C) y máquina (D). Un punto
 * rojo recorre el camino de una petición desde el túnel hasta un servicio.
 *
 * La matemática del dibujo viene del prototipo de la rama diseno-referencia
 * (`pinta()`), reescrita en TypeScript. Los nombres de los servicios se leen del
 * HTML (`[data-servicio]`), que a su vez sale de plano.json.
 */

type P2 = [number, number];
type P3 = [number, number, number];

/** Constantes que cambian lo que se ve. Si suben: */
const CALIBRACION = {
  /** …el plóter tarda más en dibujar la planta. */
  DIBUJO_MS: 2300,
  /** …el plano sigue al scroll con menos retraso. */
  SEGUIR_SCROLL: 0.14,
  /** …el giro con el ratón y el cambio de foco llegan antes. */
  SEGUIR_RATON: 0.1,
  /** …el bloque señalado sube y baja más deprisa. */
  SEGUIR_ALZA: 0.16,
  /** …el paso a cianotipo es más rápido. */
  SEGUIR_CIANO: 0.12,
  /** …gira más la placa al mover el ratón (radianes por media pantalla). */
  GIRO_RATON: 0.42,
  INCLINA_RATON: 0.16,
  /** …el punto rojo recorre el camino más deprisa (fracción por fotograma). */
  VELOCIDAD_PETICION: 0.0075,
  /** …el bloque señalado se eleva más (en unidades de placa). */
  ALZA: 0.9,
  /** Ancho por debajo del cual el plano pasa a su versión de móvil. */
  MOVIL: 760,
  /** …la placa se mete más bajo el nombre en la planta (px). */
  SOLAPE: 24,
};

/** Colores del papel y del cianotipo (el de por defecto), en RGB. Los mismos que los tokens de estilo.css. */
const COLOR = {
  papel: [244, 245, 242],
  linea: [18, 44, 176],
  cianoPapel: [15, 46, 134],
  cianoLinea: [226, 236, 255],
  acento: "#ff4a1c",
  acentoCiano: "#ffb21e",
} as const;

/** Bloques de la capa de servicios en la placa de 10 × 7: tres columnas, dos filas. */
const BLOQUE = { w: 2.87, d: 2.7, h: 1.7 };
const XY: P2[] = [
  [0.4, 0.5],
  [3.565, 0.5],
  [6.73, 0.5],
  [0.4, 3.8],
  [3.565, 3.8],
  [6.73, 3.8],
];

const sm = (x: number) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
const cl = (x: number) => Math.max(0, Math.min(1, x));

export function montaPlano(raiz: HTMLElement) {
  const escena = raiz.querySelector<HTMLElement>(".plano__escena")!;
  const cv = raiz.querySelector<HTMLCanvasElement>(".plano__lienzo")!;
  const nom = raiz.querySelector<HTMLElement>(".plano__nombre")!;
  const pis = raiz.querySelector<HTMLElement>(".plano__pista");
  const fic = raiz.querySelector<HTMLElement>(".ficha");
  const txt = raiz.querySelector<HTMLElement>(".plano__capas")!;
  const capas = [...raiz.querySelectorAll<HTMLElement>(".capa")];
  const pasos = [...raiz.querySelectorAll<HTMLButtonElement>("[data-ir]")];
  const botonesServicio = [...raiz.querySelectorAll<HTMLButtonElement>("[data-servicio]")];
  const nombres = botonesServicio.map((b) => b.dataset.nombre ?? b.textContent ?? "");
  const capaServicios = capas.find((c) => c.dataset.capa === "2");
  const h2Serv = capaServicios?.querySelector("h2");
  const pServ = capaServicios?.querySelector("p");
  const baseServ = [h2Serv?.textContent ?? "", pServ?.textContent ?? ""];
  const g = cv.getContext("2d");
  if (!g) return;

  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const N = nombres.length;
  const alza = new Array<number>(N).fill(0);
  const sel = [0, 0, 0, 0];
  let k = 0;
  let hot = -1;
  let elegido = -1;
  let px = -1;
  let py = -1;
  let mx = 0;
  let my = 0;
  let yw = 0;
  let ptc = 0;
  let a = 0;
  let ci = document.documentElement.dataset.tema === "papel" ? 0 : 1;
  let fy: number | null = null;
  let t0 = 0;
  let viaje = 0;
  let dest = 0;
  let raf = 0;
  let visible = true;
  let nomDer = 0;
  const mide = () => (nomDer = nom.offsetLeft + nom.offsetWidth);

  /* ─── scroll ─── */
  const avance = () => {
    const r = raiz.getBoundingClientRect();
    const total = raiz.offsetHeight - innerHeight;
    return total > 0 ? cl(-r.top / total) : 0;
  };
  const muestraCapa = () => {
    capas.forEach((c) => {
      const on = Number(c.dataset.capa) === k;
      c.classList.toggle("activa", on);
    });
    pasos.forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
  };
  const alRodar = () => {
    const nk = Math.min(4, Math.round(avance() * 4));
    if (nk !== k) {
      k = nk;
      muestraCapa();
    }
  };
  const irA = (n: number) => {
    const total = raiz.offsetHeight - innerHeight;
    const arriba = raiz.getBoundingClientRect().top + scrollY;
    scrollTo({ top: arriba + (n / 4) * total, behavior: quieto.matches ? "auto" : "smooth" });
  };
  pasos.forEach((b) => b.addEventListener("click", () => irA(Number(b.dataset.ir))));

  /* ─── servicio señalado: ratón, dedo o teclado ─── */
  const ponServicio = (i: number) => {
    if (h2Serv && pServ) {
      h2Serv.textContent = i >= 0 ? nombres[i] ?? "" : baseServ[0]!;
      pServ.textContent = i >= 0 ? botonesServicio[i]?.dataset.que ?? "" : baseServ[1]!;
    }
    botonesServicio.forEach((b, j) => b.classList.toggle("activo", j === i));
  };
  botonesServicio.forEach((b, i) => {
    const entra = () => {
      elegido = i;
      if (k !== 2) irA(2);
    };
    const sale = () => {
      if (elegido === i) elegido = -1;
    };
    b.addEventListener("pointerenter", entra);
    b.addEventListener("focus", entra);
    b.addEventListener("click", entra);
    b.addEventListener("pointerleave", sale);
    b.addEventListener("blur", sale);
  });
  const raton = (e: PointerEvent) => {
    const q = cv.getBoundingClientRect();
    px = e.clientX - q.left;
    py = e.clientY - q.top;
    mx = px / q.width - 0.5;
    my = py / q.height - 0.5;
  };
  escena.addEventListener("pointermove", raton);
  escena.addEventListener("pointerdown", raton);
  escena.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") px = py = -1;
  });

  /* ─── cianotipo ─── */
  const esCiano = () => document.documentElement.dataset.tema !== "papel";

  /* ─── dibujo ─── */
  function pinta(t: number) {
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    if (!W || !g) return;
    if (!t0) t0 = t;
    const D = Math.min(2, devicePixelRatio || 1);
    const Q = quieto.matches;
    if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) {
      cv.width = Math.round(W * D);
      cv.height = Math.round(H * D);
    }
    g.setTransform(D, 0, 0, D, 0, 0);
    g.clearRect(0, 0, W, H);
    g.lineJoin = g.lineCap = "round";
    const f = Q ? 1 : CALIBRACION.SEGUIR_RATON;
    const chico = W < CALIBRACION.MOVIL;

    a += (avance() * 4 - a) * (Q ? 1 : CALIBRACION.SEGUIR_SCROLL);
    const tl = sm(a / 0.62);
    const ab = sm((a - 0.38) / 0.62);
    const dib = Q ? 1 : Math.min(1, (t - t0) / CALIBRACION.DIBUJO_MS);
    yw += ((Q ? 0 : mx * CALIBRACION.GIRO_RATON * tl) - yw) * f;
    ptc += ((Q ? 0 : my * CALIBRACION.INCLINA_RATON * tl) - ptc) * f;
    ci += ((esCiano() ? 1 : 0) - ci) * (Q ? 1 : CALIBRACION.SEGUIR_CIANO);

    const mezcla = (A: readonly number[], B: readonly number[]) => A.map((v, i) => Math.round(v + (B[i]! - v) * ci));
    const PA = `rgb(${mezcla(COLOR.papel, COLOR.cianoPapel)})`;
    const lin = mezcla(COLOR.linea, COLOR.cianoLinea);
    const TI = `rgb(${lin})`;
    const TA = (o: number) => `rgba(${lin},${o})`;

    const th = (Math.PI / 4) * tl + yw;
    const ph = Math.PI / 2 - (Math.PI / 2 - 0.6155) * tl + ptc;
    const c = Math.cos(th);
    const s = Math.sin(th);
    const sp = Math.sin(ph);
    const cp = Math.cos(ph);
    const S = (chico ? W / (16.5 + 3 * tl) : Math.min(W / 21, 63)) * (1 + (1 - tl) * 0.12);
    const hu = (i: number) => sm(a - (4 - i));
    const z1 = 1.25 + 1.8 * ab + 3 * hu(1) * ab;
    const z2 = z1 + 0.22 + (0.05 + 1.7 * ab) + 2.6 * hu(2) * ab;
    const z3 = z2 + 1.7 + (0.1 + 2.9 * ab) + 5 * hu(3) * ab;
    const foco = [3.4, 8.8, 5.4, 3.2, 1.6][Math.max(0, Math.min(4, Math.round(a)))]! * tl;
    fy = fy == null ? foco : fy + (foco - fy) * f;
    // en escritorio la placa se solapa un poco con el nombre, como en la referencia
    const ox = chico ? W * 0.5 : Math.min(W * 0.69, nomDer - CALIBRACION.SOLAPE + 5 * S);
    const oy = H * (chico ? 0.56 - 0.1 * tl : 0.53) + fy * S * cp;
    const pt = (x: number, y: number, z: number): P2 => {
      x -= 5;
      y -= 3.5;
      return [ox + (x * c - y * s) * S, oy + (x * s + y * c) * S * sp - z * S * cp];
    };
    const ptv = (v: P3) => pt(v[0], v[1], v[2]);

    // trazo que se dibuja solo: cada línea arranca según su sitio, como un plóter
    let pluma: P2 | null = null;
    const an = (p: P2) => cl(cl(dib * 1.55 - ((p[0] / W) * 0.35 + (p[1] / H) * 0.2)) * 1.25);
    const li = (p: P2, q: P2, w = 1.1, col = TI) => {
      const u = dib >= 1 ? 1 : an(p);
      if (u <= 0) return;
      const e: P2 = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
      g.beginPath();
      g.moveTo(p[0], p[1]);
      g.lineTo(e[0], e[1]);
      g.lineWidth = w;
      g.strokeStyle = col;
      g.stroke();
      if (u < 1 && u > 0.1) pluma = e;
    };
    const cara = (q: P2[], col: string, al: number) => {
      if (al <= 0) return;
      g.beginPath();
      q.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])));
      g.closePath();
      g.globalAlpha = Math.min(1, al);
      g.fillStyle = col;
      g.fill();
      g.globalAlpha = 1;
    };
    const vela = dib < 1 ? 0 : Math.max(0, tl * 1.02 - 0.02);
    const caja = (x: number, y: number, z: number, w: number, d: number, h: number, o: { on?: number; w?: number; raya?: number } = {}) => {
      const T: P2[] = [pt(x, y, z + h), pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x, y + d, z + h)];
      const b: P2[] = [pt(x, y, z), pt(x + w, y, z), pt(x + w, y + d, z), pt(x, y + d, z)];
      const on = o.on ?? 0;
      const lw = (o.w ?? 1.1) + on * 0.5;
      cara([b[1]!, b[2]!, T[2]!, T[1]!], PA, vela);
      cara([b[3]!, b[2]!, T[2]!, T[3]!], PA, vela);
      cara(T, PA, vela);
      if (on > 0.01) {
        cara(T, TI, on);
        cara([b[1]!, b[2]!, T[2]!, T[1]!], TI, on * 0.22);
        cara([b[3]!, b[2]!, T[2]!, T[3]!], TI, on * 0.5);
      }
      if (tl > 0.03) {
        li(b[1]!, b[2]!, lw);
        li(b[2]!, b[3]!, lw);
        li(b[1]!, T[1]!, lw);
        li(b[2]!, T[2]!, lw);
        li(b[3]!, T[3]!, lw);
        if (o.raya)
          for (let j = 1; j < o.raya; j++) {
            const u = x + (w * j) / o.raya;
            li(pt(u, y + d, z + h * 0.08), pt(u, y + d, z + h * 0.92), 0.7, TA(0.55 * tl));
          }
      }
      li(T[0]!, T[1]!, lw);
      li(T[1]!, T[2]!, lw);
      li(T[2]!, T[3]!, lw);
      li(T[3]!, T[0]!, lw);
      return T;
    };
    const eje = (z: number, y: number) => {
      if (ab < 0.04) return;
      g.setLineDash([7, 4, 1.5, 4]);
      for (const [x, yy] of [
        [0, 7],
        [10, 7],
        [10, 0],
      ] as P2[])
        li(pt(x, yy, z), pt(x, yy, y), 0.8, TA(0.6 * ab));
      g.setLineDash([]);
    };
    const cota = (A: P3, B: P3, dx: number, dy: number, texto: string) => {
      const u = ptv(A);
      const v = ptv(B);
      const u2 = pt(A[0] + dx, A[1] + dy, A[2]);
      const v2 = pt(B[0] + dx, B[1] + dy, B[2]);
      li(u, pt(A[0] + dx * 1.2, A[1] + dy * 1.2, A[2]), 0.7);
      li(v, pt(B[0] + dx * 1.2, B[1] + dy * 1.2, B[2]), 0.7);
      li(u2, v2, 0.9);
      const L = Math.hypot(v2[0] - u2[0], v2[1] - u2[1]) || 1;
      const ex = (v2[0] - u2[0]) / L;
      const ey = (v2[1] - u2[1]) / L;
      for (const [p, m] of [
        [u2, 1],
        [v2, -1],
      ] as [P2, number][]) {
        li(p, [p[0] + (ex * 9 - ey * 3.5) * m, p[1] + (ey * 9 + ex * 3.5) * m], 0.9);
        li(p, [p[0] + (ex * 9 + ey * 3.5) * m, p[1] + (ey * 9 - ex * 3.5) * m], 0.9);
      }
      if (dib < 0.8) return;
      g.save();
      g.translate((u2[0] + v2[0]) / 2, (u2[1] + v2[1]) / 2);
      let r = Math.atan2(ey, ex);
      if (r > Math.PI / 2 - 0.01) r -= Math.PI;
      if (r < -Math.PI / 2) r += Math.PI;
      g.rotate(r);
      g.font = "600 15px Archivo, Arial, sans-serif";
      const w = g.measureText(texto).width + 14;
      g.fillStyle = PA;
      g.fillRect(-w / 2, -10, w, 20);
      g.fillStyle = TI;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(texto, 0, 1);
      g.restore();
    };
    const nota = (z: number, h: number, letra: string, n: number) => {
      if (ab < 0.3 || chico) return;
      const p = pt(10, 0, z + h / 2);
      const x = Math.min(W - 30, p[0] + 46);
      g.globalAlpha = Math.min(1, (ab - 0.3) * 2);
      li(p, [x - 13, p[1]], 0.9);
      g.beginPath();
      g.arc(x, p[1], 13, 0, 7);
      g.fillStyle = k === n ? TI : PA;
      g.fill();
      g.strokeStyle = TI;
      g.lineWidth = 1.1;
      g.stroke();
      g.fillStyle = k === n ? PA : TI;
      g.font = "700 14px Archivo, Arial, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(letra, x, p[1] + 1);
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
      g.globalAlpha = 1;
    };
    for (let i = 0; i < 4; i++) sel[i]! += ((k === 4 - i ? 1 : 0) - sel[i]!) * (Q ? 1 : CALIBRACION.SEGUIR_SCROLL);
    g.globalAlpha = 1;

    // D · máquina
    caja(0, 0, 0, 10, 7, 0.2, { on: sel[0], w: 1.5 });
    const inv = sel[0]! > 0.5;
    caja(3, 2.6, 0.2, 1.8, 1.8, 0.16);
    caja(6, 2.4, 0.2, 1.3, 1.6, 0.12);
    for (let i = 0; i < 20; i++) caja(0.75 + i * 0.3, 0.3, 0.2, 0.14, 0.14, 0.34);
    caja(1, 5.9, 0.2, 1, 0.9, 0.3);
    caja(3, 6.1, 0.2, 0.8, 0.8, 0.28);
    caja(4.6, 6.1, 0.2, 0.8, 0.8, 0.28);
    caja(8.1, 0.45, 0.2, 2.1, 1.6, 1);
    caja(8.1, 2.65, 0.2, 2.1, 1.6, 1);
    caja(8.1, 4.85, 0.2, 2.1, 1.6, 0.9);
    for (const [x, y] of [
      [0.45, 0.95],
      [0.45, 6.4],
      [7.4, 0.95],
      [7.4, 6.4],
    ] as P2[]) {
      const p = pt(x, y, 0.2);
      g.beginPath();
      g.ellipse(p[0], p[1], 0.2 * S, Math.max(0.01, 0.2 * S * sp), 0, 0, 7 * Math.max(0.01, dib));
      g.lineWidth = 1;
      g.strokeStyle = inv ? PA : TI;
      g.stroke();
    }
    if (tl < 0.5 || k === 4) {
      g.globalAlpha = k === 4 ? sel[0]! : 1 - tl * 2;
      cota([0, 7, 0], [10, 7, 0], 0, 1.3, "85 mm");
      cota([0, 0, 0], [0, 7, 0], -1.3, 0, "56 mm");
      g.globalAlpha = 1;
    }
    nota(0, 0.2, "D", 4);

    // C · sistema
    eje(0.2, z1);
    caja(0, 0, z1, 10, 7, 0.22, { on: sel[1], w: 1.3 });
    if (tl > 0.1) {
      const cc = sel[1]! > 0.5 ? PA : TA(0.4 * tl);
      for (let i = 1; i < 10; i++) li(pt(i, 0, z1 + 0.22), pt(i, 7, z1 + 0.22), 0.6, cc);
      for (let i = 1; i < 7; i++) li(pt(0, i, z1 + 0.22), pt(10, i, z1 + 0.22), 0.6, cc);
    }
    nota(z1, 0.22, "C", 3);

    // B · servicios
    eje(z1 + 0.22, z2);
    const zonas: P2[][] = [];
    const { w: BW, d: BD, h: BH } = BLOQUE;
    XY.slice(0, N).forEach(([x, y], i) => {
      const on = hot === i ? 1 : hot < 0 ? sel[2]! : 0;
      alza[i]! += ((hot === i ? 1 : 0) - alza[i]!) * (Q ? 1 : CALIBRACION.SEGUIR_ALZA);
      const z = z2 + alza[i]! * CALIBRACION.ALZA;
      const T = caja(x, y, z, BW, BD, BH, { on, raya: 9, w: 1.3 });
      if (dib > 0.75) {
        const o = T[0]!;
        const t1 = T[1]!;
        const t3 = T[3]!;
        g.save();
        g.globalAlpha = Math.min(1, (dib - 0.75) * 4);
        g.setTransform((D * (t1[0] - o[0])) / 172, (D * (t1[1] - o[1])) / 172, (D * (t3[0] - o[0])) / 162, (D * (t3[1] - o[1])) / 162, D * o[0], D * o[1]);
        g.fillStyle = on > 0.5 ? PA : TI;
        let tam = 30;
        g.font = `700 ${tam}px Archivo, Arial, sans-serif`;
        const ancho = g.measureText(nombres[i] ?? "").width;
        if (ancho > 148) {
          tam = (30 * 148) / ancho;
          g.font = `700 ${tam.toFixed(1)}px Archivo, Arial, sans-serif`;
        }
        g.fillText(nombres[i] ?? "", 13, 140);
        g.restore();
      }
      zonas.push([pt(x, y, z2 + BH), pt(x + BW, y, z2 + BH), pt(x + BW, y, z2), pt(x + BW, y + BD, z2), pt(x, y + BD, z2), pt(x, y + BD, z2 + BH)]);
    });
    nota(z2, BH, "B", 2);
    let nh = -1;
    if (elegido >= 0) nh = elegido;
    else if (px >= 0 && k === 2)
      zonas.forEach((q, i) => {
        g.beginPath();
        q.forEach((v, j) => (j ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])));
        g.closePath();
        g.setTransform(1, 0, 0, 1, 0, 0);
        if (g.isPointInPath(px * D, py * D)) nh = i;
        g.setTransform(D, 0, 0, D, 0, 0);
      });
    if (nh !== hot) {
      hot = nh;
      viaje = 0;
      if (hot >= 0) dest = hot;
      ponServicio(hot);
    }

    // A · entrada
    eje(z2 + BH, z3);
    const m = sel[3]!;
    const ma: [number, number, number, number][] = [
      [0, 0, 10, 1.1],
      [0, 1.1, 1.1, 4.8],
      [8.9, 1.1, 1.1, 4.8],
      [0, 5.9, 10, 1.1],
    ];
    for (const [x, y, w, d] of ma) cara([pt(x, y, z3 + 0.3), pt(x + w, y, z3 + 0.3), pt(x + w, y + d, z3 + 0.3), pt(x, y + d, z3 + 0.3)], PA, vela);
    cara([pt(1.1, 1.1, z3 + 0.3), pt(8.9, 1.1, z3 + 0.3), pt(8.9, 1.1, z3), pt(1.1, 1.1, z3)], PA, vela);
    cara([pt(1.1, 1.1, z3 + 0.3), pt(1.1, 5.9, z3 + 0.3), pt(1.1, 5.9, z3), pt(1.1, 1.1, z3)], PA, vela);
    for (const F of [
      [pt(10, 0, z3), pt(10, 7, z3), pt(10, 7, z3 + 0.3), pt(10, 0, z3 + 0.3)],
      [pt(0, 7, z3), pt(10, 7, z3), pt(10, 7, z3 + 0.3), pt(0, 7, z3 + 0.3)],
    ]) {
      cara(F, PA, vela);
      if (m > 0.01) cara(F, TI, m * 0.5);
      if (tl > 0.03) {
        li(F[0]!, F[1]!, 1.4);
        li(F[1]!, F[2]!, 1.4);
        li(F[0]!, F[3]!, 1.4);
      }
    }
    if (m > 0.01) for (const [x, y, w, d] of ma) cara([pt(x, y, z3 + 0.3), pt(x + w, y, z3 + 0.3), pt(x + w, y + d, z3 + 0.3), pt(x, y + d, z3 + 0.3)], TI, m);
    const R = (x: number, y: number, w: number, d: number, z: number) => {
      const q = [pt(x, y, z), pt(x + w, y, z), pt(x + w, y + d, z), pt(x, y + d, z)];
      q.forEach((v, i) => li(v, q[(i + 1) % 4]!, 1.5));
    };
    R(0, 0, 10, 7, z3 + 0.3);
    R(1.1, 1.1, 7.8, 4.8, z3 + 0.3);
    nota(z3, 0.3, "A", 1);

    // la petición: entra por el túnel, llega a un servicio y vuelve
    if (ab > 0.5 && N > 0) {
      if (!Q) viaje += CALIBRACION.VELOCIDAD_PETICION;
      if (viaje >= 1) {
        viaje = 0;
        if (hot < 0) dest = (dest + 1) % N;
      }
      const [x, y] = XY[dest]!;
      const X = x + BW / 2;
      const Y = y + BD / 2;
      const al = z2 + BH + alza[dest]! * CALIBRACION.ALZA;
      const camino: P3[] = [
        [5, 3.5, z3 + 4],
        [5, 3.5, z3 - 1],
        [X, Y, z3 - 1],
        [X, Y, al],
      ];
      const larg = camino.slice(1).map((q, i) => Math.hypot(q[0] - camino[i]![0], q[1] - camino[i]![1], q[2] - camino[i]![2]));
      const tot = larg.reduce((A, B) => A + B, 0) || 1;
      const en = (u: number) => {
        let d = u * tot;
        for (let i = 0; i < larg.length; i++) {
          if (d <= larg[i]!) {
            const r = d / larg[i]!;
            const p = camino[i]!;
            const q = camino[i + 1]!;
            return pt(p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r, p[2] + (q[2] - p[2]) * r);
          }
          d -= larg[i]!;
        }
        return ptv(camino[3]!);
      };
      g.setLineDash([2, 6]);
      for (let i = 0; i < 3; i++) li(ptv(camino[i]!), ptv(camino[i + 1]!), 1.4, TA(0.75));
      g.setLineDash([]);
      const v = Q ? 0.5 : viaje;
      const u = v < 0.5 ? sm(v * 2) : 1 - sm(v * 2 - 1);
      g.fillStyle = ci > 0.5 ? COLOR.acentoCiano : COLOR.acento;
      for (let i = 7; i >= 0; i--) {
        const p = en(cl(u + (v < 0.5 ? -1 : 1) * i * 0.014));
        g.globalAlpha = 1 - i / 8;
        const l = 9 - i * 0.7;
        g.fillRect(p[0] - l / 2, p[1] - l / 2, l, l);
      }
      g.globalAlpha = 1;
    }
    const pl = pluma as P2 | null;
    if (pl && dib < 1) {
      g.strokeStyle = COLOR.acento;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(pl[0] - 13, pl[1]);
      g.lineTo(pl[0] + 13, pl[1]);
      g.moveTo(pl[0], pl[1] - 13);
      g.lineTo(pl[0], pl[1] + 13);
      g.stroke();
    }

    // lo que hay en el DOM se mueve solo con opacity y transform
    const ini = Math.max(0, 1 - a * 1.9);
    nom.style.opacity = String(ini);
    nom.style.transform = `translate3d(0,${(-a * 50).toFixed(1)}px,0)`;
    if (pis) pis.style.opacity = String(ini);
    if (fic) {
      fic.style.opacity = String(ini);
      fic.style.visibility = ini > 0 ? "" : "hidden";
    }
    txt.style.opacity = String(cl((a - 0.55) * 3));
    txt.style.pointerEvents = a > 0.55 ? "" : "none";
  }

  const paso = (t: number) => {
    pinta(t);
    raf = visible ? requestAnimationFrame(paso) : 0;
  };
  const arranca = () => {
    if (!raf && visible) raf = requestAnimationFrame(paso);
  };
  new IntersectionObserver((e) => {
    visible = e.some((x) => x.isIntersecting);
    arranca();
  }).observe(raiz);
  addEventListener("scroll", alRodar, { passive: true });
  addEventListener("resize", () => {
    mide();
    alRodar();
  });
  mide();
  document.addEventListener("ciano", arranca);
  alRodar();
  muestraCapa();
  // el texto del lienzo usa Archivo: se espera a que cargue para no dibujar con la de reserva
  const empieza = () => {
    mide();
    t0 = 0;
    arranca();
  };
  if (document.fonts?.load) document.fonts.load("700 30px Archivo").then(empieza, empieza);
  else empieza();
}
