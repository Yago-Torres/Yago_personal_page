# syntax=docker/dockerfile:1
# Imagen de la web para ARM64 (Raspberry Pi). Dos etapas: se compila con Node y se sirve con nginx sin root.

FROM node:24-alpine AS construye
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Comprobaciones de datos, build y revisión de lo compilado (secretos, IPs, rutas). Si algo falla, no hay imagen.
RUN npm run check && npm run build && npm run check:dist

FROM nginxinc/nginx-unprivileged:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=construye /app/dist /usr/share/nginx/html
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/salud || exit 1
