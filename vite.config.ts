import { defineConfig, type Plugin } from "vite";
import { resolve } from "node:path";
import { renderiza, type Pagina } from "./src/paginas.ts";
import type { Idioma } from "./src/contenido/textos.ts";

/**
 * Cada página es un HTML de tres líneas con una marca `<!--ytg:pagina:idioma-->`.
 * Aquí se sustituye por la página entera, generada desde src/paginas.ts. Así el
 * contenido llega en el HTML (se lee sin JavaScript) y hay una sola fuente para
 * los dos idiomas.
 */
function paginas(): Plugin {
  return {
    name: "ytg-paginas",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const m = html.match(/<!--ytg:(inicio|homelab):(es|en)-->/);
        return m ? renderiza(m[1] as Pagina, m[2] as Idioma) : html;
      },
    },
  };
}

/**
 * En producción nginx sirve /en como en/index.html (ver nginx.conf). El servidor
 * de desarrollo no hace esa equivalencia, así que se la damos aquí.
 */
function rutasSinBarra(): Plugin {
  const RUTAS: Record<string, string> = {
    "/en": "/en/index.html",
    "/en/": "/en/index.html",
    "/homelab": "/homelab/index.html",
    "/homelab/": "/homelab/index.html",
    "/en/homelab": "/en/homelab/index.html",
    "/en/homelab/": "/en/homelab/index.html",
    "/aitana": "/aitana/index.html",
    "/aitana/": "/aitana/index.html",
  };
  return {
    name: "ytg-rutas-sin-barra",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, _res, siguiente) => {
        const limpia = (req.url ?? "").split("?")[0] ?? "";
        const destino = RUTAS[limpia];
        if (destino) req.url = destino;
        siguiente();
      });
    },
  };
}

const raiz = import.meta.dirname;

// Vite solo empaqueta index.html por defecto: cada página necesita su entrada.
// /aitana no tiene ningún enlace hacia ella; es la entrada la que hace que exista.
export default defineConfig({
  appType: "mpa",
  plugins: [paginas(), rutasSinBarra()],
  build: {
    // three.js de /aitana pesa ~540 kB; la portada no lo carga.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      input: {
        inicio: resolve(raiz, "index.html"),
        inicioEn: resolve(raiz, "en/index.html"),
        homelab: resolve(raiz, "homelab/index.html"),
        homelabEn: resolve(raiz, "en/homelab/index.html"),
        aitana: resolve(raiz, "aitana/index.html"),
      },
    },
  },
});
