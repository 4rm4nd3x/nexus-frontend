<<<<<<< HEAD
FROM node:24-alpine
WORKDIR /app
ENV CI=true
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json

=======
# ============================
# BUILD
# ============================
FROM node:24-alpine AS builder

WORKDIR /app

ENV CI=true

RUN corepack enable && \
    corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml ./

>>>>>>> main
RUN pnpm install --frozen-lockfile

COPY frontend/ ./frontend/

ARG NEXT_PUBLIC_APP_ENV=production
ARG NEXT_PUBLIC_SITE_NAME="Frontend base"
ARG NEXT_PUBLIC_PATH
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_CIUDADANIA_URL
ARG NEXT_PUBLIC_FIRMADOR_URL
ARG NEXT_PUBLIC_NOMINATIM_URL
ARG NEXT_PUBLIC_COOKIE_SECURE=false
ARG NEXT_PUBLIC_IMAGES_DOMAIN=localhost
ENV NEXT_PUBLIC_APP_ENV=${NEXT_PUBLIC_APP_ENV} \
    NEXT_PUBLIC_SITE_NAME=${NEXT_PUBLIC_SITE_NAME} \
    NEXT_PUBLIC_PATH=${NEXT_PUBLIC_PATH} \
    NEXT_PUBLIC_BASE_URL=${NEXT_PUBLIC_BASE_URL} \
    NEXT_PUBLIC_CIUDADANIA_URL=${NEXT_PUBLIC_CIUDADANIA_URL} \
    NEXT_PUBLIC_FIRMADOR_URL=${NEXT_PUBLIC_FIRMADOR_URL} \
    NEXT_PUBLIC_NOMINATIM_URL=${NEXT_PUBLIC_NOMINATIM_URL} \
    NEXT_PUBLIC_COOKIE_SECURE=${NEXT_PUBLIC_COOKIE_SECURE} \
    NEXT_PUBLIC_IMAGES_DOMAIN=${NEXT_PUBLIC_IMAGES_DOMAIN}

<<<<<<< HEAD
WORKDIR /app/frontend
RUN pnpm build && \
    cp -r .next/static .next/standalone/frontend/.next/static && \
    cp -r public/. .next/standalone/frontend/public/

USER node
CMD ["node", ".next/standalone/frontend/server.js"]
EXPOSE 8080
=======

# ============================
# RUNTIME
# ============================
FROM node:24-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/.next/standalone ./

COPY --from=builder /app/.next/static ./.next/static

COPY --from=builder /app/public ./public


USER node

EXPOSE 8080

CMD ["node", "server.js"]
>>>>>>> main
