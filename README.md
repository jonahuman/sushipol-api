# Sushipol API

API REST para el sitio **Sushipol** (`sushipol-website`), construida con **NestJS + TypeScript + Prisma** sobre **MySQL** (gestionable con phpMyAdmin / XAMPP / MariaDB).

El asistente `/chat` (Sushibot) usa el **SDK de OpenAI** con el modelo `gpt-4o-mini`. OpenAI cachea automáticamente prefijos largos repetidos (>1024 tokens), así que el system prompt estable se reutiliza entre requests sin configurar nada.

## Requisitos

- Node.js 20+ (probado con 24)
- pnpm
- MySQL corriendo (XAMPP/MariaDB) accesible vía phpMyAdmin

## Configuración

1. Copia el entorno y ajusta credenciales:

   ```bash
   cp .env.example .env
   ```

   - Credenciales MySQL como **partes** separadas: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`. La URL completa se compone en runtime (usuario/contraseña se URL-encodean automáticamente, así que no te preocupes por chars especiales).
   - `API_KEY_OPENAI` — clave de OpenAI para `/chat` (Sushibot).
   - `PORT` — puerto del servidor (por defecto **3000**).
   - `CORS_ORIGIN` — origen permitido para CORS (por defecto `*`).

2. Crea la base `sushipol` en phpMyAdmin (o deja que Prisma la cree con `migrate`).

## Instalación y arranque

```bash
pnpm install
pnpm prisma:generate          # genera el cliente Prisma
pnpm prisma:migrate           # crea/actualiza las tablas
pnpm db:seed                  # carga los datos del frontend
pnpm run start:dev            # API en http://localhost:3000
```

> Los scripts `prisma:*` y `db:seed` van a través de `scripts/prisma.cjs`, que arma `DATABASE_URL` desde `DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME` y URL-encodea la contraseña. No uses `pnpx prisma ...` directo, porque entonces falta `DATABASE_URL`.

## Endpoints (consumidos por el frontend)

| Método | Ruta              | Devuelve                                                                  |
|--------|-------------------|---------------------------------------------------------------------------|
| GET    | `/business`       | `{ name, phone, location, address, email, coords, paymentMethods }`       |
| GET    | `/stats`          | `{ rating, ordersThisMonth, repeatRate }`                                 |
| GET    | `/menu`           | `{ categories: [{id,label}], items: { [id]: [...] } }`                    |
| GET    | `/promos`         | `[{ code, tone, name, label, sub, old, price, tag, tagColor, servings }]` |
| GET    | `/promos/bonus`   | `{ threshold, text, sub }`                                                |
| GET    | `/reviews`        | `[{ name, dist, stars, time, text }]`                                     |
| GET    | `/delivery/zones` | `[{ place, eta, fee, coords, isHome? }]`                                  |
| GET    | `/delivery/meta`  | `{ radiusKm, contactCopy }`                                               |
| POST   | `/chat`           | body `{ messages, status }` → `{ reply }`                                 |

`POST /chat` body: `{ messages: [{role:'user'|'bot', text}], status: {open, closesAt, minsToClose, nextDay, nextHour} }`.

## Conectar el frontend

En `sushipol-website/code/api.js`:

1. Define `API_BASE_URL = 'http://localhost:3000'`.
2. En cada método `getXxx()` reemplaza el `return FIXTURES.xxx` por el `return _get('/ruta')` ya comentado arriba de cada uno.
