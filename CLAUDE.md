# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Structure

This is a monorepo with two top-level directories:
- `BE/` — NestJS backend (TypeScript, Node.js)
- `FE/` — Frontend (currently empty/in progress)

All commands below should be run from within `BE/`.

## BE Commands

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
```

## Environment

Copy `.env.example` to `.env` and fill in values before running:

```
DATABASE_USERNAME / DATABASE_PASSWORD / DATABASE_HOST / DATABASE_PORT / DATABASE_NAME
JWT_ACCESS_TOKEN_SECRET / JWT_ACCESS_TOKEN_EXPIRATION_MS
JWT_REFRESH_TOKEN_SECRET / JWT_REFRESH_TOKEN_EXPIRATION_MS
AUTH_UI_REDIRECT
```

The app runs on `http://localhost:3000` by default. Swagger UI is at `http://localhost:3000/api`.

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
- `UsersModule` — CRUD on `User` entity; exports `UsersService` for use by `AuthModule`.
- `ConfigModule` (global) — typed config via `src/config/configuration.ts`; accessed as nested keys e.g. `jwt.access_token_secret`, `database.host`.
- `TypeOrmModule` — PostgreSQL via `pg`; `synchronize: true` (auto-migrates schema in dev).

### Path alias
`@app/*` maps to `./src/*` in `tsconfig.json`. Use this for all intra-project imports (e.g. `import { User } from '@app/users/user.entity'`).

### Key patterns
- Services use `Logger` from `@nestjs/common` for structured logging.
- DTOs use `class-validator` decorators; `ValidationPipe` with `transform: true` is applied globally.
- Passwords are hashed with `bcrypt` (10 salt rounds) before storage.
- The `isError` utility (`src/utils/errors.ts`) narrows `unknown` catch values before accessing `.message`.
