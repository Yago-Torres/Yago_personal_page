/**
 * Todo el texto de la web, en español y en inglés.
 *
 * De dónde sale cada cosa (para no inventar nada):
 * - Capas y servicios del plano: `plano.json`, copiado tal cual de la auditoría
 *   pública del homelab (26/12/2026). Aquí solo van sus descripciones, sacadas
 *   del README de esa auditoría.
 * - Hitos de los proyectos: `git log` de cada repo y la historia de la auditoría.
 * - Homelab: el README y los ADR de la auditoría pública.
 */

export type Idioma = "es" | "en";

export interface Hito {
  fecha: string;
  que: string;
}

export interface Proyecto {
  nombre: string;
  /** Para el cajetín de la lámina: cuándo y con qué, en corto. */
  fechas: string;
  stack: string;
  url: string;
  que: string;
  yo: string;
  con: string;
  /** Cifra enorme (va debajo de la imagen si hay las dos). */
  cifra?: string;
  /** Captura real, ya publicada en su repo o hecha de la propia web. Sale en la ficha y en la lámina grande. */
  imagen?: { src: string; alt: string; ancho: number; alto: number };
  pie: string;
  ver: string;
  hitos: Hito[];
}

export interface Adr {
  titulo: string;
  texto: string;
}

export interface Averia {
  cuando: string;
  que: string;
  arreglo: string;
}

export interface Textos {
  titulo: string;
  descripcion: string;
  quien: string;
  nav: { proyectos: string; homelab: string; contacto: string; otroIdioma: string; otroIdiomaNombre: string; inicio: string };
  ciano: { ver: string; volver: string };
  plano: {
    etiqueta: string;
    pista: string;
    guia: string;
    pasos: [string, string, string, string, string];
    entrada: { titulo: string; texto: string };
    servicios: { titulo: string; texto: string; lista: string };
    sistema: { titulo: string; texto: (piezas: number) => string };
    maquina: { titulo: string; texto: string };
  };
  /** Qué es cada servicio que sale por el túnel, por id de `plano.json`. */
  servicio: Record<string, { nombre: string; que: string }>;
  /** La ficha de la portada, al estilo de neofetch. */
  ficha: {
    etiqueta: string;
    maquina: string;
    sistema: string;
    sistemaTexto: string;
    disco: string;
    discoTexto: string;
    enMarcha: string;
    dias: (n: number) => string;
    piezas: string;
    piezasTexto: (n: number, webs: number) => string;
    corren: string;
    correnTexto: (systemd: number, docker: number, programadas: number) => string;
    camino: string;
    caminoTexto: string;
    lenguajes: string;
    lenguajesTexto: string;
    proyectos: string;
  };
  proyectos: {
    titulo: string;
    juego: (n: number) => string;
    cajetin: { proyecto: string; lamina: string; fechas: string; con: string; de: string };
    miParte: string;
    conQue: string;
    historia: string;
    abrir: string;
    lista: Proyecto[];
  };
  trayectoria: {
    titulo: string;
    filas: { cuando: string; donde: string; que: string; nota?: string }[];
  };
  musica: { titulo: string; texto: string };
  contacto: { titulo: string; correo: string; github: string };
  pie: string;
  homelab: {
    titulo: string;
    descripcion: string;
    entradilla: string[];
    peticionTitulo: string;
    peticion: string[];
    queCorreTitulo: string;
    queCorreTexto: string;
    capas: Record<string, string>;
    ejecucion: Record<string, string>;
    decisionesTitulo: string;
    decisiones: Adr[];
    averiasTitulo: string;
    averias: Averia[];
    plano: string;
  };
  /** Nombre en inglés de cada pieza de `plano.json` (en español se usa el suyo). */
  nombres?: Record<string, string>;
}

const G = "https://github.com/Yago-Torres/";
const CORREO = "torresgarciayago@gmail.com";
export const ENLACES = {
  correo: CORREO,
  github: "https://github.com/Yago-Torres",
  spotify: "https://open.spotify.com/artist/2wQAVEN5QyWXhDbqlN55jq",
};

/** Servicios que se dibujan como bloques en la capa de servicios: los que salen por el túnel. */
export const SERVICIOS_PLANO = ["tom", "gastos", "invest", "podcasts", "cropstory", "ficheros"] as const;

const IMG_CROP = { src: "/img/cropstory.webp", ancho: 1200, alto: 717 };
const IMG_YTG = { src: "/img/yagotg.webp", ancho: 1200, alto: 667 };
const IMG_COMIDA = { src: "/img/comida.webp", ancho: 360, alto: 779 };
const IMG_TOM = { src: "/img/tom.webp", ancho: 1200, alto: 837 };
const IMG_GASTOS = { src: "/img/gastos.webp", ancho: 480, alto: 1039 };

export const TEXTOS: Record<Idioma, Textos> = {
  es: {
    titulo: "Yago Torres",
    descripcion: "Yago Torres, ingeniero de software. Agentes de IA y DevOps.",
    quien: "Ingeniero de software. Agentes de IA y DevOps.",
    nav: { proyectos: "Proyectos", homelab: "Homelab", contacto: "Contacto", otroIdioma: "EN", otroIdiomaNombre: "English", inicio: "Yago Torres" },
    ciano: { ver: "Ver en cianotipo", volver: "Ver en papel" },
    plano: {
      etiqueta: "Plano del homelab",
      pista: "Baja para levantar el plano",
      guia: "Capas",
      pasos: ["Planta", "Entrada", "Servicios", "Sistema", "Máquina"],
      entrada: {
        titulo: "Cloudflare Tunnel",
        texto:
          "Todo lo que se ve desde fuera entra por un túnel de Cloudflare, con Cloudflare Access delante. La Raspberry no abre ningún puerto web a internet. Para entrar en la red de casa hay una VPN WireGuard.",
      },
      servicios: {
        titulo: "Servicios",
        texto: "Las apps web que salen por el túnel. Pasa el ratón o toca una: la petición irá hasta ella.",
        lista: "Apps que salen por el túnel",
      },
      sistema: {
        titulo: "Sistema",
        texto: (n) =>
          `${n} piezas entre servicios de systemd, contenedores de Docker y tareas programadas: bots de Telegram, Pi-hole como DNS de la casa, Home Assistant, copias diarias a un pendrive y avisos si algo lleva un día caído.`,
      },
      maquina: {
        titulo: "Raspberry Pi",
        texto: "Una Raspberry Pi 4: una placa de 85 por 56 milímetros con 4 GB de memoria, una microSD para el sistema y un pendrive para las copias. Está en mi casa.",
      },
    },
    servicio: {
      tom: { nombre: "Tom", que: "Hábitos, entreno, salud, pendientes y calendario. Web, app de iPhone y app de escritorio." },
      gastos: { nombre: "Gastos", que: "Gastos por ciclos, con presupuestos, reglas de categoría, viajes y movimientos de los bancos." },
      invest: { nombre: "Invest", que: "Ficha de empresa, screener, backtesting, carteras y un comité de inversión con Claude." },
      podcasts: { nombre: "Podcasts", que: "Pegas el enlace de un episodio y se descarga en mp3 en el aparato." },
      cropstory: { nombre: "CropStory", que: "La app de un hackathon de la NASA, en contenedores." },
      ficheros: { nombre: "Ficheros", que: "Una web para subir y bajar ficheros." },
    },
    ficha: {
      etiqueta: "Ficha de la Raspberry",
      maquina: "Máquina",
      sistema: "Sistema",
      sistemaTexto: "Raspberry Pi OS de 64 bits",
      disco: "Disco",
      discoTexto: "microSD, con copias en un pendrive",
      enMarcha: "En marcha",
      dias: (n) => `${n} días, desde jun 2026`,
      piezas: "Piezas",
      piezasTexto: (n, webs) => `${n} (${webs} webs públicas)`,
      corren: "Cómo corren",
      correnTexto: (s, d, p) => `${s} con systemd, ${d} en Docker, ${p} programadas`,
      camino: "Aprendido aquí",
      caminoTexto: "Cloudflare Tunnel en julio; WireGuard, Pi-hole y Home Assistant en septiembre; Docker y WebDAV en octubre; MediaPipe en noviembre",
      lenguajes: "Lenguajes",
      lenguajesTexto: "Python, TypeScript, Swift y Go",
      proyectos: "Proyectos",
    },
    proyectos: {
      titulo: "Proyectos",
      juego: (n) => `Juego de ${n} láminas`,
      cajetin: { proyecto: "Proyecto", lamina: "Lámina", fechas: "Fechas", con: "Con qué", de: "de" },
      miParte: "Mi parte",
      conQue: "Con qué",
      historia: "Historia",
      abrir: "Abrir",
      lista: [
        {
          nombre: "Nogler",
          fechas: "feb–may 2025",
          stack: "Go",
          url: "https://github.com/UNIZAR-30226-2025-04/Backend",
          que: "Un juego de cartas multijugador, hecho en equipo.",
          yo: "Backend: amigos, salas, mensajes y parte de la partida.",
          con: "Go, PostgreSQL, Redis y Socket.IO, con el servidor en una Raspberry Pi 4.",
          cifra: "135",
          pie: "de los 573 commits del backend son míos. De febrero a mayo de 2025.",
          ver: "Ver el código",
          hitos: [
            { fecha: "14 feb 2025", que: "Primer commit" },
            { fecha: "5 mar", que: "Amigos y despliegue automático" },
            { fecha: "8 mar", que: "Salas de juego" },
            { fecha: "14 mar", que: "Tiempo real con Socket.IO" },
            { fecha: "11 may", que: "Última versión del backend" },
          ],
        },
        {
          nombre: "yagotg.dev",
          fechas: "sep–dic 2026",
          stack: "TypeScript",
          url: G + "Yago_personal_page",
          que: "Esta web, y las que fue antes.",
          yo: "Todo: diseño, código y despliegue.",
          con: "TypeScript, Vite y canvas 2D, servida desde un contenedor.",
          cifra: "18",
          imagen: { ...IMG_YTG, alt: "La portada de esta web, en cianotipo" },
          pie: "de sus 21 primeros commits, el mismo día: el 26 de septiembre de 2026.",
          ver: "Ver el código",
          hitos: [
            { fecha: "26 sep 2026", que: "Primera versión" },
            { fecha: "26 sep", que: "Despliegue en cada push" },
            { fecha: "26 sep", que: "El currículum como parte del tiempo" },
            { fecha: "27 sep", que: "Formulario de contacto" },
            { fecha: "26 dic", que: "El plano y el juego de láminas" },
          ],
        },
        {
          nombre: "Comida",
          fechas: "oct–nov 2026",
          stack: "FastAPI",
          url: G + "comida",
          que: "El menú de la semana y la lista de la compra, comparada entre supermercados.",
          yo: "Todo: diseño, código y despliegue.",
          con: "FastAPI. Cada noche apuntaba los precios de Mercadona y Dia, y Claude escribía el menú a partir de lo que estaba barato.",
          cifra: "42",
          imagen: { ...IMG_COMIDA, alt: "Lista de la compra comparando supermercados" },
          pie: "commits en tres semanas, del 26 de octubre al 16 de noviembre de 2026. Con su menú, la lista de una semana bajó de 37,31 € a 32,98 €.",
          ver: "Ver el código",
          hitos: [
            { fecha: "26 oct 2026", que: "Primera versión" },
            { fecha: "11 nov", que: "Nutrición real por cada 100 g" },
            { fecha: "11 nov", que: "Variantes: seco, cocido, de bote" },
            { fecha: "13 nov", que: "Recetas con lo que hay en casa" },
            { fecha: "16 nov", que: "Retirada de la Raspberry" },
          ],
        },
        {
          nombre: "Tom",
          fechas: "oct–dic 2026",
          stack: "FastAPI y SwiftUI",
          url: G + "todo",
          que: "Mi día en una app: hábitos, entreno, salud y tareas.",
          yo: "Todo: diseño, código y despliegue.",
          con: "FastAPI, SwiftUI, three.js y Tauri.",
          cifra: "208",
          imagen: { ...IMG_TOM, alt: "Tom: la portada con el archipiélago, Entreno y Salud, con datos inventados" },
          pie: "commits públicos desde el 28 de octubre de 2026. Web, iPhone, Windows y Linux.",
          ver: "Ver el código",
          hitos: [
            { fecha: "28 oct 2026", que: "Primera versión pública" },
            { fecha: "11 nov", que: "App de iPhone con Siri" },
            { fecha: "17 nov", que: "Escritorio para Windows y Linux" },
            { fecha: "13 dic", que: "Portada con un archipiélago de vóxeles" },
            { fecha: "26 dic", que: "Paneles por sección y buscador" },
          ],
        },
        {
          nombre: "Gastos",
          fechas: "oct–dic 2026",
          stack: "FastAPI",
          url: G + "gastos",
          que: "Cuánto gasto en cada ciclo de cobro, con presupuestos, reglas y viajes.",
          yo: "Todo: diseño, código y despliegue.",
          con: "FastAPI, con los gastos también por Telegram.",
          cifra: "14",
          imagen: { ...IMG_GASTOS, alt: "Gastos: el ciclo y adónde va lo que entra, con datos inventados" },
          pie: "commits públicos, de octubre a diciembre de 2026.",
          ver: "Ver el código",
          hitos: [
            { fecha: "28 oct 2026", que: "Primera versión pública" },
            { fecha: "2 nov", que: "Gastos desde una captura del banco" },
            { fecha: "16 nov", que: "Viajes, hucha y reglas" },
            { fecha: "22 nov", que: "Freno a contraseñas a ciegas" },
            { fecha: "18 dic", que: "La previsión cuenta lo invertido" },
          ],
        },
        {
          nombre: "CropStory",
          fechas: "14–15 nov 2026",
          stack: "Python y React",
          url: "https://cropstory.yagotg.dev",
          que: "Qué le pasó a una cosecha, con datos de la NASA y artículos científicos.",
          yo: "Diseño, asistente de casos, línea temporal, comparador de rotaciones e informe en PDF.",
          con: "Python y React, con NASA POWER, GPM IMERG y OpenAlex.",
          imagen: { ...IMG_CROP, alt: "Portada de CropStory" },
          pie: "51 commits en dos días, entre tres personas. NASA Space Apps 2026, 14 y 15 de noviembre.",
          ver: "Abrir la demo",
          hitos: [
            { fecha: "14 nov 2026", que: "Primera versión, muy limitada" },
            { fecha: "14 nov", que: "Artículos verificados por DOI" },
            { fecha: "14 nov", que: "Informe del caso en PDF" },
            { fecha: "15 nov", que: "Compara con los diez años anteriores" },
            { fecha: "15 nov", que: "Publicada" },
          ],
        },
        {
          nombre: "NoScroll",
          fechas: "22 nov 2026",
          stack: "Swift",
          url: G + "NoScroll",
          que: "Instagram sin Reels y YouTube sin Shorts, para iPhone.",
          yo: "Todo.",
          con: "Swift, compilado en GitHub Actions.",
          cifra: "1",
          pie: "día, el 22 de noviembre de 2026, del primer commit a los controles en la pantalla de bloqueo.",
          ver: "Ver el código",
          hitos: [
            { fecha: "22 nov 2026", que: "Sin Reels y sin Shorts" },
            { fecha: "22 nov", que: "Las dos webs en una sola app" },
            { fecha: "22 nov", que: "Audio con la pantalla apagada" },
            { fecha: "22 nov", que: "Controles en la pantalla de bloqueo" },
          ],
        },
      ],
    },
    trayectoria: {
      titulo: "Trayectoria",
      filas: [
        { cuando: "Desde sep 2026", donde: "Capgemini", que: "Equipo GenAI", nota: "Agentes y automatización sobre IA generativa." },
        { cuando: "Verano de 2024", donde: "Inetum", que: "Análisis documental con IA", nota: "Llevé una infraestructura de análisis documental de la nube a on-premise." },
        { cuando: "2022–2026", donde: "Universidad de Zaragoza y Universität Konstanz", que: "Formación universitaria" },
      ],
    },
    musica: { titulo: "Música", texto: "Escúchalo en Spotify" },
    contacto: { titulo: "Contacto", correo: "Correo", github: "GitHub" },
    pie: "Yago Torres, 2026",
    homelab: {
      titulo: "Homelab",
      descripcion: "Cómo funciona el servidor que tengo en casa: una Raspberry Pi 4 con mis apps, bots, domótica, DNS y VPN.",
      entradilla: [
        "Un homelab es un servidor en casa. El mío es una Raspberry Pi 4 con 4 GB de memoria, una microSD para el sistema y un pendrive para las copias.",
        "En ella viven las apps que uso cada día (hábitos, gastos, inversión), varios bots de Telegram, la domótica, el DNS de toda la casa y la VPN. El código y los datos viven aquí; a GitHub solo sube una copia limpia, sin datos ni secretos, y desde ahí se compilan las apps de iPhone y de escritorio.",
      ],
      peticionTitulo: "Cómo entra una petición",
      peticion: [
        "Desde fuera, nadie habla directamente con la Raspberry. Ella abre un túnel saliente hacia Cloudflare, y todo lo que llega a una de mis direcciones viaja por ese túnel. En casa no hay ningún puerto web abierto a internet.",
        "Delante de cada app está Cloudflare Access: antes de ver nada hay que identificarse con un segundo factor. Detrás, la app vuelve a pedir su contraseña. Si una capa falla, queda la otra.",
        "Para entrar en la red de casa desde fuera hay una VPN WireGuard, con DNS dinámico para encontrarla aunque cambie la IP de casa.",
      ],
      queCorreTitulo: "Qué corre",
      queCorreTexto: "Cada pieza, por capas, con cómo se ejecuta. Sale del inventario de la Raspberry del 26 de diciembre de 2026.",
      capas: {
        borde: "Entrada",
        apps: "Apps web",
        bots: "Bots y tareas en segundo plano",
        base: "Servicios de la casa",
        operacion: "Copias, avisos y mantenimiento",
      },
      ejecucion: {
        systemd: "servicio de systemd",
        contenedor: "contenedor",
        contenedores: "contenedores",
        timer: "tarea programada",
        timers: "tareas programadas",
        ficheros: "ficheros",
      },
      decisionesTitulo: "Decisiones",
      decisiones: [
        {
          titulo: "La Raspberry es la fuente de la verdad",
          texto:
            "Tenía copias del código en el PC, y desplegar desde una sin sincronizar pisó cambios hechos en la Raspberry. Desde entonces el código y los datos viven en ella, y todo lo demás va detrás. A cambio, es un punto único de fallo y las copias pasan a ser críticas.",
        },
        {
          titulo: "Dos capas de acceso",
          texto:
            "Las apps llevan datos personales y las uso desde fuera de casa. Delante va Cloudflare Access con un segundo factor; las máquinas entran con una credencial propia por aparato, que se puede revocar sin tocar las demás. Detrás, cada app pide su contraseña, y si no tiene ninguna configurada no deja entrar a nadie.",
        },
        {
          titulo: "Sin webhooks",
          texto:
            "Con Access delante, un servicio externo que llamase a un webhook recibiría una redirección al login. Así que los datos se piden cada cierto tiempo o los manda el móvil, que sí pasa Access.",
        },
        {
          titulo: "Las tareas viven en Obsidian",
          texto:
            "La lista de tareas propia de la app no la usaba. Ahora las tareas son líneas dentro de mis notas de Obsidian, y la app y los bots las leen y escriben ahí, con escritura atómica para que la sincronización nunca suba medio fichero.",
        },
        {
          titulo: "Sin Strava",
          texto: "Escribí un conector para traer las carreras, pero la API exige una suscripción de pago. Lo retiré: las carreras llegan del reloj por otras vías.",
        },
        {
          titulo: "Copia diaria a un pendrive",
          texto:
            "Si la microSD muere, se pierde lo que solo vive aquí. Cada noche se hace una foto con rsync y enlaces duros: cada día parece una copia entera, pero solo ocupa lo que cambió. Hay una guía y un script para reconstruir la Raspberry desde ella, y un simulacro de restauración al mes.",
        },
        {
          titulo: "Versión en la URL",
          texto: "Cloudflare guarda el CSS y el JS en caché unas horas, y tras desplegar se veía la versión vieja. Ahora cada fichero lleva en su URL un hash de su contenido: cambia el fichero, cambia la URL.",
        },
        {
          titulo: "Caché de DNS y ritmo",
          texto:
            "Invest pide miles de datos de bolsa seguidos. Pi-hole corta a quien pasa de unas mil consultas de DNS por minuto, y la propia Raspberry también es un cliente: se quedaba sin DNS y fallaba todo lo demás. Las tareas que hacen muchas peticiones llevan caché de DNS y un límite de ritmo.",
        },
        {
          titulo: "Secretos fuera del código",
          texto:
            "Tokens y contraseñas van en un fichero de entorno por servicio, nunca en el código ni en los repos. La copia nocturna de la configuración en git deja fuera cualquier fichero que parezca llevar un secreto.",
        },
        {
          titulo: "Un estilo común",
          texto: "Las apps empezaron con un estilo brutalista que no me convencía. Ahora comparten uno, con modo claro y oscuro automático, que un script copia a cada app.",
        },
      ],
      averiasTitulo: "Averías",
      averias: [
        { cuando: "Antes del 25 oct 2026", que: "Redesplegar desde una copia vieja del PC pisó cambios hechos en la Raspberry.", arreglo: "La Raspberry pasa a ser la única fuente." },
        { cuando: "26 oct 2026", que: "Una página se quedaba en blanco: el navegador abortaba la transición animada con la pestaña oculta.", arreglo: "La primera pintura nunca va animada." },
        { cuando: "28 oct 2026", que: "Tras cada despliegue se veía el CSS y el JS de antes durante horas.", arreglo: "Un hash del contenido en la URL de cada fichero." },
        { cuando: "29 oct 2026", que: "Una prueba empezó a fallar sola un día concreto porque dependía de la fecha.", arreglo: "La prueba usa una fecha fija." },
        { cuando: "Noviembre de 2026", que: "Descargar miles de datos de bolsa seguidos dejó a la Raspberry sin DNS.", arreglo: "Caché de DNS en el proceso y un ritmo máximo." },
        { cuando: "24 nov 2026", que: "Los enlaces de invitación perdían lo que iba tras el # al pasar por Access.", arreglo: "La invitación va en un parámetro de la URL." },
        { cuando: "Nov–dic 2026", que: "Los informes semanales avisan de poca tensión o calor, y un día el pendrive de copias se desmontó.", arreglo: "El pendrive volvió y las copias siguen saliendo cada noche. La alimentación sigue en estudio." },
        { cuando: "9 dic 2026", que: "El vigilante avisaba de cortes de segundos y dejé de mirarlo.", arreglo: "Solo avisa de lo que lleva un día caído." },
      ],
      plano: "Ver el plano",
    },
  },

  en: {
    titulo: "Yago Torres",
    descripcion: "Yago Torres, software engineer. AI agents and DevOps.",
    quien: "Software engineer. AI agents and DevOps.",
    nav: { proyectos: "Projects", homelab: "Homelab", contacto: "Contact", otroIdioma: "ES", otroIdiomaNombre: "Español", inicio: "Yago Torres" },
    ciano: { ver: "View as blueprint", volver: "View on paper" },
    plano: {
      etiqueta: "Homelab blueprint",
      pista: "Scroll to lift the blueprint",
      guia: "Layers",
      pasos: ["Plan", "Entry", "Services", "System", "Machine"],
      entrada: {
        titulo: "Cloudflare Tunnel",
        texto:
          "Everything visible from outside comes in through a Cloudflare tunnel, with Cloudflare Access in front. The Raspberry opens no web port to the internet. A WireGuard VPN gets me into the home network.",
      },
      servicios: {
        titulo: "Services",
        texto: "The web apps reachable through the tunnel. Hover or tap one and the request will travel to it.",
        lista: "Apps behind the tunnel",
      },
      sistema: {
        titulo: "System",
        texto: (n) =>
          `${n} pieces across systemd services, Docker containers and scheduled jobs: Telegram bots, Pi-hole as the home DNS, Home Assistant, daily backups to a USB stick and alerts when something has been down for a day.`,
      },
      maquina: {
        titulo: "Raspberry Pi",
        texto: "A Raspberry Pi 4: an 85 by 56 millimetre board with 4 GB of memory, a microSD card for the system and a USB stick for backups. It lives at my home.",
      },
    },
    servicio: {
      tom: { nombre: "Tom", que: "Habits, training, health, to-dos and calendar. Web, iPhone app and desktop app." },
      gastos: { nombre: "Gastos", que: "Spending by pay cycle, with budgets, category rules, trips and bank transactions." },
      invest: { nombre: "Invest", que: "Company profiles, screener, backtesting, portfolios and an investment committee run by Claude." },
      podcasts: { nombre: "Podcasts", que: "Paste an episode link and it downloads as an mp3 on the device." },
      cropstory: { nombre: "CropStory", que: "A NASA hackathon app, in containers." },
      ficheros: { nombre: "Files", que: "A web page to upload and download files." },
    },
    ficha: {
      etiqueta: "Raspberry spec sheet",
      maquina: "Machine",
      sistema: "System",
      sistemaTexto: "Raspberry Pi OS, 64-bit",
      disco: "Storage",
      discoTexto: "microSD, backed up to a USB stick",
      enMarcha: "Running",
      dias: (n) => `${n} days, since Jun 2026`,
      piezas: "Pieces",
      piezasTexto: (n, webs) => `${n} (${webs} public sites)`,
      corren: "Running as",
      correnTexto: (s, d, p) => `${s} systemd services, ${d} in Docker, ${p} scheduled`,
      camino: "Learned here",
      caminoTexto: "Cloudflare Tunnel in July; WireGuard, Pi-hole and Home Assistant in September; Docker and WebDAV in October; MediaPipe in November",
      lenguajes: "Languages",
      lenguajesTexto: "Python, TypeScript, Swift and Go",
      proyectos: "Projects",
    },
    proyectos: {
      titulo: "Projects",
      juego: (n) => `A set of ${n} sheets`,
      cajetin: { proyecto: "Project", lamina: "Sheet", fechas: "Dates", con: "Built with", de: "of" },
      miParte: "My part",
      conQue: "Built with",
      historia: "History",
      abrir: "Open",
      lista: [
        {
          nombre: "Nogler",
          fechas: "Feb–May 2025",
          stack: "Go",
          url: "https://github.com/UNIZAR-30226-2025-04/Backend",
          que: "A multiplayer card game, built as a team.",
          yo: "Backend: friends, lobbies, messages and part of the game itself.",
          con: "Go, PostgreSQL, Redis and Socket.IO, with the server on a Raspberry Pi 4.",
          cifra: "135",
          pie: "of the backend's 573 commits are mine. February to May 2025.",
          ver: "See the code",
          hitos: [
            { fecha: "14 Feb 2025", que: "First commit" },
            { fecha: "5 Mar", que: "Friends and automatic deploys" },
            { fecha: "8 Mar", que: "Game lobbies" },
            { fecha: "14 Mar", que: "Real time with Socket.IO" },
            { fecha: "11 May", que: "Last backend release" },
          ],
        },
        {
          nombre: "yagotg.dev",
          fechas: "Sep–Dec 2026",
          stack: "TypeScript",
          url: G + "Yago_personal_page",
          que: "This website, and everything it was before.",
          yo: "All of it: design, code and deployment.",
          con: "TypeScript, Vite and 2D canvas, served from a container.",
          cifra: "18",
          imagen: { ...IMG_YTG, alt: "This site's home page, in cyanotype" },
          pie: "of its first 21 commits, on a single day: 26 September 2026.",
          ver: "See the code",
          hitos: [
            { fecha: "26 Sep 2026", que: "First version" },
            { fecha: "26 Sep", que: "Deploy on every push" },
            { fecha: "26 Sep", que: "The CV as a weather report" },
            { fecha: "27 Sep", que: "Contact form" },
            { fecha: "26 Dec", que: "The blueprint and the set of sheets" },
          ],
        },
        {
          nombre: "Comida",
          fechas: "Oct–Nov 2026",
          stack: "FastAPI",
          url: G + "comida",
          que: "The week's meal plan and the shopping list, compared across supermarkets.",
          yo: "All of it: design, code and deployment.",
          con: "FastAPI. Every night it logged Mercadona and Dia prices, and Claude wrote the meal plan around what was cheap.",
          cifra: "42",
          imagen: { ...IMG_COMIDA, alt: "Shopping list comparing supermarkets" },
          pie: "commits in three weeks, from 26 October to 16 November 2026. With its meal plan, a week's shopping list went from €37.31 to €32.98.",
          ver: "See the code",
          hitos: [
            { fecha: "26 Oct 2026", que: "First version" },
            { fecha: "11 Nov", que: "Real nutrition per 100 g" },
            { fecha: "11 Nov", que: "Variants: dry, cooked, canned" },
            { fecha: "13 Nov", que: "Recipes from what's at home" },
            { fecha: "16 Nov", que: "Retired from the Raspberry" },
          ],
        },
        {
          nombre: "Tom",
          fechas: "Oct–Dec 2026",
          stack: "FastAPI and SwiftUI",
          url: G + "todo",
          que: "My day in one app: habits, training, health and to-dos.",
          yo: "All of it: design, code and deployment.",
          con: "FastAPI, SwiftUI, three.js and Tauri.",
          cifra: "208",
          imagen: { ...IMG_TOM, alt: "Tom: the archipelago home screen, Training and Health, with made-up data" },
          pie: "public commits since 28 October 2026. Web, iPhone, Windows and Linux.",
          ver: "See the code",
          hitos: [
            { fecha: "28 Oct 2026", que: "First public version" },
            { fecha: "11 Nov", que: "iPhone app with Siri" },
            { fecha: "17 Nov", que: "Desktop app for Windows and Linux" },
            { fecha: "13 Dec", que: "Home screen with a voxel archipelago" },
            { fecha: "26 Dec", que: "Panels per section and search" },
          ],
        },
        {
          nombre: "Gastos",
          fechas: "Oct–Dec 2026",
          stack: "FastAPI",
          url: G + "gastos",
          que: "What I spend in each pay cycle, with budgets, rules and trips.",
          yo: "All of it: design, code and deployment.",
          con: "FastAPI, with expenses also logged through Telegram.",
          cifra: "14",
          imagen: { ...IMG_GASTOS, alt: "Gastos: the cycle and where the money goes, with made-up data" },
          pie: "public commits, October to December 2026.",
          ver: "See the code",
          hitos: [
            { fecha: "28 Oct 2026", que: "First public version" },
            { fecha: "2 Nov", que: "Expenses from a banking app screenshot" },
            { fecha: "16 Nov", que: "Trips, savings jar and rules" },
            { fecha: "22 Nov", que: "Brake on password guessing" },
            { fecha: "18 Dec", que: "The forecast counts investments" },
          ],
        },
        {
          nombre: "CropStory",
          fechas: "14–15 Nov 2026",
          stack: "Python and React",
          url: "https://cropstory.yagotg.dev",
          que: "What happened to a harvest, told with NASA data and scientific papers.",
          yo: "Design, case wizard, timeline, crop rotation comparison and PDF report.",
          con: "Python and React, with NASA POWER, GPM IMERG and OpenAlex.",
          imagen: { ...IMG_CROP, alt: "CropStory home page" },
          pie: "51 commits in two days, by three people. NASA Space Apps 2026, 14 and 15 November.",
          ver: "Open the demo",
          hitos: [
            { fecha: "14 Nov 2026", que: "First, very limited version" },
            { fecha: "14 Nov", que: "Papers verified by DOI" },
            { fecha: "14 Nov", que: "Case report as PDF" },
            { fecha: "15 Nov", que: "Compared with the previous ten years" },
            { fecha: "15 Nov", que: "Published" },
          ],
        },
        {
          nombre: "NoScroll",
          fechas: "22 Nov 2026",
          stack: "Swift",
          url: G + "NoScroll",
          que: "Instagram without Reels and YouTube without Shorts, for iPhone.",
          yo: "All of it.",
          con: "Swift, built on GitHub Actions.",
          cifra: "1",
          pie: "day, 22 November 2026, from the first commit to lock screen controls.",
          ver: "See the code",
          hitos: [
            { fecha: "22 Nov 2026", que: "No Reels, no Shorts" },
            { fecha: "22 Nov", que: "Both sites in one app" },
            { fecha: "22 Nov", que: "Audio with the screen off" },
            { fecha: "22 Nov", que: "Lock screen controls" },
          ],
        },
      ],
    },
    trayectoria: {
      titulo: "Experience",
      filas: [
        { cuando: "Since Sep 2026", donde: "Capgemini", que: "GenAI team", nota: "Agents and automation on generative AI." },
        { cuando: "Summer 2024", donde: "Inetum", que: "AI document analysis", nota: "I moved a document analysis platform from the cloud to on-premise." },
        { cuando: "2022–2026", donde: "Universidad de Zaragoza and Universität Konstanz", que: "University studies" },
      ],
    },
    musica: { titulo: "Music", texto: "Listen on Spotify" },
    contacto: { titulo: "Contact", correo: "Email", github: "GitHub" },
    pie: "Yago Torres, 2026",
    homelab: {
      titulo: "Homelab",
      descripcion: "How the server I keep at home works: a Raspberry Pi 4 running my apps, bots, home automation, DNS and VPN.",
      entradilla: [
        "A homelab is a server at home. Mine is a Raspberry Pi 4 with 4 GB of memory, a microSD card for the system and a USB stick for backups.",
        "It runs the apps I use every day (habits, spending, investing), several Telegram bots, home automation, the DNS for the whole house and the VPN. Code and data live here; only a clean copy, with no data or secrets, goes up to GitHub, where the iPhone and desktop apps get built.",
      ],
      peticionTitulo: "How a request gets in",
      peticion: [
        "Nobody outside talks to the Raspberry directly. It opens an outbound tunnel to Cloudflare, and everything sent to one of my addresses travels through it. No web port at home is open to the internet.",
        "Cloudflare Access sits in front of every app: you have to sign in with a second factor before seeing anything. Behind it, the app asks for its own password. If one layer fails, the other is still there.",
        "To get into the home network from outside there is a WireGuard VPN, with dynamic DNS so it can be found even when the home IP changes.",
      ],
      queCorreTitulo: "What runs",
      queCorreTexto: "Every piece, by layer, and how it runs. Taken from the Raspberry inventory of 26 December 2026.",
      capas: {
        borde: "Entry",
        apps: "Web apps",
        bots: "Bots and background jobs",
        base: "Home services",
        operacion: "Backups, alerts and maintenance",
      },
      ejecucion: {
        systemd: "systemd service",
        contenedor: "container",
        contenedores: "containers",
        timer: "scheduled job",
        timers: "scheduled jobs",
        ficheros: "files",
      },
      decisionesTitulo: "Decisions",
      decisiones: [
        {
          titulo: "The Raspberry is the source of truth",
          texto:
            "I had copies of the code on my PC, and deploying from one that was out of sync overwrote changes made on the Raspberry. Since then code and data live on it and everything else follows. The price: it is a single point of failure, so backups become critical.",
        },
        {
          titulo: "Two layers of access",
          texto:
            "The apps hold personal data and I use them away from home. Cloudflare Access with a second factor goes in front; machines get in with their own credential per device, which can be revoked without touching the rest. Behind it, each app asks for its password, and with none configured it lets nobody in.",
        },
        {
          titulo: "No webhooks",
          texto: "With Access in front, an outside service calling a webhook would get redirected to a login page. So data is polled every so often, or pushed by the phone, which can get through Access.",
        },
        {
          titulo: "To-dos live in Obsidian",
          texto:
            "I never used the app's own to-do list. Now to-dos are lines inside my Obsidian notes, and the app and the bots read and write them there, with atomic writes so sync never uploads half a file.",
        },
        {
          titulo: "No Strava",
          texto: "I wrote a connector to pull in my runs, but the API requires a paid subscription. I removed it: runs come from the watch in other ways.",
        },
        {
          titulo: "Daily backup to a USB stick",
          texto:
            "If the microSD card dies, whatever only lives here is gone. Every night rsync takes a snapshot with hard links: each day looks like a full copy but only takes up what changed. There is a guide and a script to rebuild the Raspberry from it, and a restore drill every month.",
        },
        {
          titulo: "Version in the URL",
          texto: "Cloudflare caches CSS and JS for a few hours, so after a deploy the old version kept showing. Now each file carries a hash of its content in its URL: change the file, change the URL.",
        },
        {
          titulo: "DNS cache and rate limits",
          texto:
            "Invest fetches thousands of market data points in a row. Pi-hole blocks any client above roughly a thousand DNS queries a minute, and the Raspberry is a client too: it ran out of DNS and everything else failed. Jobs that make many requests now carry a DNS cache and a rate limit.",
        },
        {
          titulo: "Secrets out of the code",
          texto:
            "Tokens and passwords go in one environment file per service, never in the code or the repos. The nightly git snapshot of the system configuration leaves out any file that looks like it holds a secret.",
        },
        {
          titulo: "A shared style",
          texto: "The apps started with a brutalist look I never liked. Now they share one style, with automatic light and dark mode, copied into each app by a script.",
        },
      ],
      averiasTitulo: "Incidents",
      averias: [
        { cuando: "Before 25 Oct 2026", que: "Redeploying from an old copy on the PC overwrote changes made on the Raspberry.", arreglo: "The Raspberry became the only source." },
        { cuando: "26 Oct 2026", que: "A page went blank: the browser aborted the animated transition while the tab was hidden.", arreglo: "The first paint is never animated." },
        { cuando: "28 Oct 2026", que: "After every deploy the old CSS and JS kept showing for hours.", arreglo: "A content hash in every file's URL." },
        { cuando: "29 Oct 2026", que: "A test started failing on its own on one particular day because it depended on the date.", arreglo: "The test uses a fixed date." },
        { cuando: "November 2026", que: "Downloading thousands of market data points in a row left the Raspberry without DNS.", arreglo: "An in-process DNS cache and a maximum rate." },
        { cuando: "24 Nov 2026", que: "Invitation links lost everything after the # when going through Access.", arreglo: "The invitation travels as a URL parameter." },
        { cuando: "Nov–Dec 2026", que: "Weekly reports warned of undervoltage or heat, and one day the backup stick got unmounted.", arreglo: "The stick came back and backups still run every night. Power is still being looked into." },
        { cuando: "9 Dec 2026", que: "The watchdog alerted on outages lasting seconds, and I stopped reading it.", arreglo: "It only alerts on what has been down for a full day." },
      ],
      plano: "See the blueprint",
    },
    nombres: {
      cloudflared: "cloudflared",
      wireguard: "WireGuard VPN",
      ddns: "Dynamic DNS for the VPN",
      tom: "Tom",
      "tom-2": "Tom, second instance (same code, other data)",
      gastos: "Gastos (two instances)",
      invest: "Invest",
      podcasts: "Podcasts to mp3",
      cropstory: "CropStory (web, API and database)",
      ficheros: "File browser",
      certis: "Certis sync",
      "bot-tom": "Tom's bot",
      cerebro: "Cerebro, the notes bot",
      tranvia: "Tram (API for the display, and bot)",
      escalada: "Climbing video analysis",
      reunion: "In-a-meeting alert",
      "tareas-programadas": "Scheduled jobs for Tom, Gastos and Invest",
      pihole: "Pi-hole (DNS and DHCP)",
      homeassistant: "Home Assistant",
      webdav: "WebDAV for the notes vault (two)",
      vault: "Obsidian vault",
      copias: "Daily snapshot to the USB stick, SQLite with history and monthly drill",
      "foto-git": "Git snapshot of the system configuration",
      vigia: "Watchdog",
      revision: "Weekly log review with Claude, and metrics",
      mantenimiento: "Weekly maintenance with rollback",
    },
  },
};
