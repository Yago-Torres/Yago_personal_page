/** Día en que se instaló el sistema de la Raspberry (historia de la auditoría pública del homelab). */
export const INSTALADA = "2026-06-18";

/** Días desde que se instaló. Aparte de paginas.ts para que el navegador no cargue los textos. */
export const diasEnMarcha = (hoy = Date.now()) => Math.floor((hoy - Date.parse(INSTALADA + "T00:00:00Z")) / 864e5);
