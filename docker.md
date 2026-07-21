# Docker — Frontend

## Build

```bash
# Desde la raíz del monorepo
docker build \
  -t auth-frontend:latest \
  -f frontend/dockerfile \
  --build-arg NEXT_PUBLIC_APP_ENV=production \
  --build-arg NEXT_PUBLIC_SITE_NAME="Frontend base" \
  --build-arg NEXT_PUBLIC_PATH= \
  --build-arg NEXT_PUBLIC_BASE_URL=http://localhost:3333/api \
<<<<<<< HEAD
  --build-arg NEXT_PUBLIC_CIUDADANIA_URL= \
=======
>>>>>>> main
  --build-arg NEXT_PUBLIC_FIRMADOR_URL= \
  --build-arg NEXT_PUBLIC_NOMINATIM_URL=https://nominatim.openstreetmap.org \
  --build-arg NEXT_PUBLIC_COOKIE_SECURE=true \
  --build-arg NEXT_PUBLIC_IMAGES_DOMAIN=localhost \
  .
```

> ⚠️ Los `--build-arg NEXT_PUBLIC_*` se incrustan en el bundle de JavaScript en timepo de build. Si cambian, hay que re-buildear la imagen.

## Tag para registry

```bash
# Docker Hub
docker tag auth-frontend:latest usuario/auth-frontend:latest
docker tag auth-frontend:latest usuario/auth-frontend:1.0.0

# GHCR
docker tag auth-frontend:latest ghcr.io/usuario/auth-frontend:latest

# Registry privado
docker tag auth-frontend:latest registry.midominio.com/auth-frontend:latest
```

## Push

```bash
docker push usuario/auth-frontend:latest
docker push usuario/auth-frontend:1.0.0
```

## Deploy con docker-compose

Ver `docker-compose.yml` en la raíz del proyecto. Las `NEXT_PUBLIC_*` se pasan como `args` en el build. `PORT` y `HOSTNAME` se pasan en `environment:`.

## Deploy con docker run

```bash
docker run -d \
  --name auth-frontend \
  --restart unless-stopped \
  -p 8080:8080 \
  -e PORT=8080 \
  -e HOSTNAME=0.0.0.0 \
  usuario/auth-frontend:latest
```

> ⚠️ Solo se necesitan `PORT` y `HOSTNAME` en tiempo de ejecución. Las `NEXT_PUBLIC_*` ya quedaron compiladas en el bundle durante el build.

## Notas

- El context de build es la **raíz del monorepo** (`.`), no `frontend/`.
- Las `NEXT_PUBLIC_*` se pasan como `--build-arg` y quedan compiladas en el bundle. En producción deben apuntar a la URL real del backend.
- El puerto interno es `8080`; el standalone server escucha en `0.0.0.0:8080`.
