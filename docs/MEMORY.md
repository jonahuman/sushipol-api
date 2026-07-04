# MEMORY.md — Seguridad del backend (sushipol-api)

> Memoria de seguridad del API REST de Sushipol (NestJS + Prisma + MySQL).
> Regla central: **este backend NUNCA expone secretos, credenciales, información
> sensible ni el contenido del `.env`**. Todo cambio futuro debe respetar este documento.
> (El frontend `sushipol-website` tiene su propio MEMORY.md.)

---

## 1. Regla de oro — qué NUNCA se expone

Ningún endpoint, log público, mensaje de error ni respuesta JSON debe contener:

| Secreto / dato sensible | Dónde vive | Nunca debe salir por |
|---|---|---|
| `DATABASE_URL` / credenciales MySQL (`DB_USER`, `DB_PASSWORD`, host, puerto) | `.env` | respuestas, errores, logs de request |
| `API_KEY_OPENAI` | `.env` | respuestas, errores, prompts devueltos al cliente |
| Contenido completo del `.env` | raíz del proyecto | git, endpoints, mensajes de error, archivos estáticos |
| Stack traces y rutas internas del servidor | runtime | cualquier respuesta HTTP (solo van al log del servidor) |
| Detalles de infraestructura (versión de Nest/Express, motor de BD, IPs internas) | runtime | cabeceras y cuerpos de respuesta |

Reglas derivadas:

- **`.env` jamás se versiona.** Está en `.gitignore` (verificado con `git check-ignore .env`).
  Solo `.env.example` (con placeholders, sin valores reales) va a git.
- **Nunca crear un endpoint de "debug", "config", "env" o "info"** que devuelva
  variables de entorno o configuración interna, ni siquiera "temporalmente".
- **Nunca interpolar valores del `.env` en mensajes de error o respuestas.**
- **Nunca loguear payloads del usuario ni secretos** — el logger se creó sin payloads
  a propósito ([src/main.ts](../src/main.ts) línea 12).
- Si un secreto se filtra (commit accidental, log, pantalla compartida): **rotarlo de
  inmediato** (cambiar la contraseña de MySQL / regenerar la API key de OpenAI) y
  actualizar el `.env`. Borrar el commit no basta: el historial de git lo conserva.

## 2. Defensas ya implementadas (no retroceder)

Estado actual verificado en el código. Cualquier refactor debe mantener o mejorar esto:

| Defensa | Implementación | Archivo |
|---|---|---|
| Cabeceras de seguridad (HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy) | `helmet()` | [src/main.ts](../src/main.ts) |
| Ocultar tecnología del servidor | `app.disable('x-powered-by')` | [src/main.ts](../src/main.ts) |
| CORS con lista blanca por entorno | `CORS_ORIGIN` separado por comas; solo `GET` y `POST`; `credentials: false` | [src/main.ts](../src/main.ts) |
| Anti-DoS por payload gigante | límite de body `100kb` (json y urlencoded) | [src/main.ts](../src/main.ts) |
| Rate limiting multi-ventana por IP | 5 req/seg · 120 req/min · 2000 req/hora (`ThrottlerGuard` global) | [src/app.module.ts](../src/app.module.ts) |
| Validación estricta de entrada | `ValidationPipe` con `whitelist`, `forbidNonWhitelisted`, `forbidUnknownValues`; en producción `disableErrorMessages` | [src/main.ts](../src/main.ts) |
| Errores sin fuga de información | Filtro global: los 5xx responden solo `"Error interno"`; el stack completo queda en el log del servidor, correlacionado por `X-Request-Id` | [src/common/filters/http-exception.filter.ts](../src/common/filters/http-exception.filter.ts) |
| Trazabilidad sin datos sensibles | `X-Request-Id` por request para correlacionar logs | [src/common/middleware/request-id.middleware.ts](../src/common/middleware/request-id.middleware.ts) |
| Validación del `.env` al arrancar | `validateEnv` — el server no arranca con config inválida | [src/config/env.validation.ts](../src/config/env.validation.ts) |
| Anti-inyección SQL | Prisma ORM con queries parametrizadas (nunca concatenar SQL crudo) | `src/prisma/` |
| IP real detrás de proxy | `trust proxy: 1` (necesario para que el rate-limit no sea burlable con `X-Forwarded-For`) | [src/main.ts](../src/main.ts) |
| Escrituras solo desde orígenes propios | `OriginGuard` global: POST con header `Origin` fuera de `CORS_ORIGIN` → 403 (complementa CORS contra abuso desde sitios de terceros) | [src/common/guards/origin.guard.ts](../src/common/guards/origin.guard.ts) |
| Anti prompt-injection en Sushibot | Texto del usuario sanitizado (control chars + Unicode invisible, tope 2000); `status` del cliente validado contra formatos cerrados (HH:MM, nombre de día, minutos 0-1440) antes de interpolarse en el system prompt; reglas de seguridad en el prompt | [src/chat/chat.service.ts](../src/chat/chat.service.ts) |
| Control de costo del LLM | Throttle propio de /chat (10/min, 50/hora por IP) + historial recortado server-side (máx. 12 mensajes / 8000 chars hacia OpenAI) + respuesta limitada a 400 tokens + timeout 20s | [src/chat/chat.service.ts](../src/chat/chat.service.ts) |
| Resiliencia ante caídas de la BD remota | Keepalive cada 4 min, arranque sin BD, `withRetry` con backoff en escrituras críticas, errores de conexión → 503 (no 500) | [src/prisma/prisma.service.ts](../src/prisma/prisma.service.ts) |

## 3. Superficie pública del API (mantenerla mínima)

Los endpoints son **solo lectura** (`GET`) más `POST /chat`. No hay autenticación de
usuarios, no hay panel admin, no hay endpoints de escritura sobre la base de datos.
Los datos se administran por seed (`pnpm db:seed`) o directamente en MySQL, nunca
por HTTP.

- `GET /business`, `/stats`, `/promos`, `/menu`, `/reviews`, `/delivery` — datos públicos del sitio.
- `GET /cookies` — configuración del banner de cookies (categorías + versión de política).
- `POST /chat` — entrada de usuario; validado por DTO y rate-limit.
- `POST /cookies/consent` y `GET /cookies/consent/:id` — registro y consulta del
  consentimiento de cookies (prueba de consentimiento GDPR). Por diseño es anónimo
  (no requiere login), pero **no guarda IP ni datos personales**: solo consentId
  (UUID aleatorio), acción, categorías, versión de política y user-agent truncado.
  Rate-limit reforzado (2/seg · 10/min) para evitar spam de inserciones.

Si algún día se agrega un endpoint de escritura (crear reseñas, editar menú, etc.):
1. Exigir autenticación (API key propia o JWT) — nunca abierto.
2. Mantener la validación DTO estricta.
3. Rate-limit más agresivo que el global.
4. Nunca devolver en la respuesta más campos de los que el frontend necesita
   (patrón actual: los services mapean a mano los campos públicos, p. ej.
   [src/reviews/reviews.service.ts](../src/reviews/reviews.service.ts)).

## 4. Checklist antes de cada despliegue / PR

- [ ] `CORS_ORIGIN` en producción tiene **solo los dominios reales** (nunca `*`).
- [ ] `NODE_ENV=production` en el servidor (activa `disableErrorMessages`).
- [ ] `.env` no aparece en `git status` ni en el historial (`git log --all -- .env` vacío).
- [ ] Ningún endpoint nuevo devuelve campos internos (ids de BD, timestamps internos,
      flags como `published`) que el frontend no necesita.
- [ ] Ningún `console.log` / `Logger` nuevo imprime secretos ni payloads de usuario.
- [ ] Los errores 5xx siguen respondiendo el mensaje genérico (probar forzando un error).
- [ ] `pnpm build` compila sin errores.

## 5. Verificaciones rápidas (comandos)

```powershell
# ¿.env está ignorado por git? (debe imprimir ".env")
git check-ignore .env

# ¿Algún secreto quedó hardcodeado en el código? (no debe haber resultados)
git grep -iE "api[_-]?key|password|secret" -- src/ ':!src/config/env.validation.ts'

# ¿Un 404 filtra información interna? (debe responder JSON genérico)
curl.exe -s http://localhost:3000/ruta-inexistente

# ¿Las cabeceras delatan la tecnología? (no debe existir X-Powered-By)
curl.exe -sI http://localhost:3000/reviews
```
