# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Structure

This is a monorepo with three top-level directories:
- `BE/` — NestJS backend (TypeScript, Node.js)
- `fe-app/` — Vite + React frontend (TanStack Router + React Query)
- `docker-compose.yml` — orchestrates DB, backend, and frontend services

## BE Commands

Run from within `BE/`:

```bash
# Install dependencies
npm install

# Development (watch mode)
npm run start:dev

# Build
npm run build

# Run tests (unit)
npm test

# Run a single test file
npx jest src/auth/auth.service.spec.ts

# Run e2e tests
npm run test:e2e

# Lint (auto-fix)
npm run lint

# Format
npm run format

# Seed database (run after first start)
npm run seed:users
npm run seed:resources
```

## FE Commands

Run from within `fe-app/`:

```bash
npm install
npm run dev      # Vite dev server on http://localhost:3001
npm run build
npm run lint
```

## Docker

```bash
docker-compose up --build   # starts prms-db (5432), prms-backend (3000), prms-frontend (3001)
```

## Environment

### Backend — copy `BE/.env.example` to `BE/.env`:
```
DATABASE_USERNAME / DATABASE_PASSWORD / DATABASE_HOST / DATABASE_PORT / DATABASE_NAME
JWT_ACCESS_TOKEN_SECRET / JWT_ACCESS_TOKEN_EXPIRATION_MS
JWT_REFRESH_TOKEN_SECRET / JWT_REFRESH_TOKEN_EXPIRATION_MS
AUTH_UI_REDIRECT
```

### Frontend — copy `fe-app/.env.example` to `fe-app/.env`:
```
VITE_SERVER_URL=http://localhost:3000
```

The backend runs on `http://localhost:3000`. Swagger UI is at `http://localhost:3000/api`.

CORS is configured to allow `http://localhost:3001` (the FE dev server).

## Architecture

### Auth flow
- **Local strategy** (`passport-local`) validates username + password via bcrypt.
- On login, two HttpOnly cookies are issued: `Authentication` (access token) and `Refresh` (refresh token).
- The hashed refresh token is stored on the `User` entity (`refreshToken` column).
- `JwtStrategy` extracts the access token from the `Authentication` cookie (not the `Authorization` header).
- `JwtRefreshStrategy` (`jwt-refresh` named strategy) extracts from the `Refresh` cookie and calls `AuthService.verifyUserRefreshToken` to validate against the stored hash before issuing new tokens.
- Guards: `LocalAuthGuard`, `JwtAuthGuard`, `JwtRefreshAuthGuard`.

### Module layout
- `AuthModule` — login, logout, refresh, profile endpoints; imports `UsersModule`.
- `UsersModule` — CRUD on `User` entity; exports `UsersService` for use by `AuthModule`. Added `GET /users/uuid/:uuid` endpoint (JWT-protected, any role).
- `AnalyticsModule` — reporting endpoints for admin dashboards and user summaries (see below).
- `ConfigModule` (global) — typed config via `src/config/configuration.ts`; accessed as nested keys e.g. `jwt.access_token_secret`, `database.host`.
- `TypeOrmModule` — PostgreSQL via `pg`; `synchronize: true` (auto-migrates schema in dev).

### Analytics module

All endpoints require JWT auth (`JwtAuthGuard`).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/analytics/admin-passenger-level-summary` | Count of users per passenger level (Silver/Gold/Platinum) |
| GET | `/analytics/admin-resource-summary?resourceCode=<enum>` | 7-day consumption per resource (optional filter by `resourceCode`) |
| GET | `/analytics/user-well-being-summary` | Last usage of well-being resources for the current user |
| GET | `/analytics/user-O2-nutrition-summary` | Today's O2 and food intake with hourly breakdown for the current user |

Well-being resources (hardcoded): `sleeping_pods`, `medical_bay`, `basic_hygiene_pods`, `fitness_center`.
O2/Nutrition resources (hardcoded): `o2_refill_units`, `food_stations`.

### Common enums (`BE/src/common/enums/`)
- `PassengerLevel` — `Silver | Gold | Platinum`
- `Role` — `User | Admin`
- `Resource` — 10 values (e.g. `sleeping_pods`, `o2_refill_units`, `food_stations`, …)
- `ResourceType` — `Consumption | Pax`
- `ResourceTrackingStatus` — 5 statuses

### Passenger level metadata (`BE/src/common/data/passenger-level.data.ts`)
Static objects exported per level. Each contains `name`, `description`, `resources[]`, and `resourcesDisplay[]` used for seeding and UI rendering.

### Path alias
`@app/*` maps to `./src/*` in `tsconfig.json`. Use this for all intra-project imports (e.g. `import { User } from '@app/users/user.entity'`).

### Key patterns
- Services use `Logger` from `@nestjs/common` for structured logging.
- DTOs use `class-validator` decorators; `ValidationPipe` with `transform: true` is applied globally.
- Passwords are hashed with `bcrypt` (10 salt rounds) before storage.
- The `isError` utility (`src/utils/errors.ts`) narrows `unknown` catch values before accessing `.message`.
- Analytics services use TypeORM `QueryBuilder` for aggregation queries.

## Frontend architecture (`fe-app/`)

### Routing
File-based routing via TanStack Router. Key layout groups:
- `_authenticated/` — requires auth; redirects to login otherwise.
- `_authenticated/admin/` — additionally checks `isAdmin` in Zustand store; redirects to `/no-access` for non-admins.
- `_unauthenticated/` — login page.

### State & data fetching
- **Zustand** — global auth state (user object, `isAdmin` flag).
- **TanStack React Query** — all server data. Query keys follow the pattern `['admin-passenger-level-summary']`, `['admin-resource-summary', resourceCode]`, `['user-well-being-summary']`, `['user-O2-nutrition-summary']`.

### API client (`fe-app/src/api/apiClient.ts`)
Axios instance with `baseURL: VITE_SERVER_URL`, `withCredentials: true`. A response interceptor deduplicate-refreshes the access token on 401 and redirects to `/` on refresh failure.

### Analytics data layer (`fe-app/src/data/analytics.ts`)
Four exported async functions wrapping the four analytics endpoints:
`getAdminPassengerLevelSummary`, `getAdminResourceSummary`, `getUserWellBeingSummary`, `getUserO2NutritionSummary`.

### Key UI components
- `admin-passenger-level-summary.tsx` — card showing tier name, user count, and accessible resources.
- `admin-resourece-summary.tsx` — card with 7-day `PeriodChart` per resource (note: filename typo "resourece").
- `user-well-being-summary.tsx` — last-used time and duration per well-being resource.
- `user-O2-nutrition-summary.tsx` — today's intake count and `PeriodChartHourly` per O2/nutrition resource.
