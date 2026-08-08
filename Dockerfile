# Imagen de producción. Requiere `output: "standalone"` en next.config.ts.
# Pensada para Dokploy: sin Caddy ni gestión de TLS propia (tech-spec.md,
# Decisión 3) — Dokploy/Traefik resuelve el proxy inverso y el certificado.

FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Todas las páginas son dinámicas (leen la sesión), pero Next igual importa
# lib/db al recopilar datos de rutas durante el build, y lib/env.ts valida
# la configuración en el momento de importar. Estos valores no conectan a
# nada de verdad: los reales los pone Dokploy como variables de entorno del
# contenedor en producción.
ENV DATABASE_URL="postgres://build:build@localhost:5432/build"
ENV SESSION_SECRET="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup -g 1001 -S nodejs \
    && adduser -S hogar -u 1001

COPY --from=builder /app/public ./public
COPY --from=builder --chown=hogar:nodejs /app/.next/standalone ./
COPY --from=builder --chown=hogar:nodejs /app/.next/static ./.next/static

USER hogar
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
