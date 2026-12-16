# ---------- Build ----------
FROM node:lts-alpine AS builder

WORKDIR /app

# Ferramentas para compilar o better-sqlite3 caso não exista binário pronto para Alpine
RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN mkdir -p public && npm run build

# ---------- Runtime ----------
FROM node:lts-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=80
# Banco SQLite fica em um volume persistente (monte /app/data no Easypanel)
ENV DATABASE_PATH=/app/data/galeai.db

RUN apk add --no-cache libcap su-exec \
  && setcap 'cap_net_bind_service=+ep' /usr/local/bin/node \
  && mkdir -p /app/data && chown node:node /app/data

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

VOLUME ["/app/data"]
EXPOSE 80

CMD ["/usr/local/bin/docker-entrypoint.sh"]
