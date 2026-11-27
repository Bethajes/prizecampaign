# PrizeCampaign

A transparent, university-focused prize campaign platform for Ethiopian students.

> **Status:** Demonstration mode. No real entries, payments, or prizes are active until all required authorizations are obtained.

## Repository structure

```
prizecampaign/
├── apps/
│   ├── web/     # Public website + user dashboard (React + Vite + Tailwind)
│   └── admin/   # Admin dashboard (React + Vite + Tailwind)
├── server/      # API server (Express + TypeScript + Prisma)
├── packages/
│   └── shared/  # Zod schemas, TypeScript types, shared constants
└── docker-compose.yml
```

## Quick start

### 1. Prerequisites
- Node.js 18+
- Docker (for local PostgreSQL) or a PostgreSQL instance

### 2. Database
```bash
docker-compose up -d          # starts PostgreSQL on localhost:5432
```

### 3. Server
```bash
cp server/.env.example server/.env
# Edit server/.env — set strong JWT secrets
cd server
npx prisma migrate dev --name init
npx tsx prisma/seed.ts
npm run dev
```

Server starts at `http://localhost:4000`.

**Seed credentials:**
- Admin: `admin@prizecampaign.et` / `Admin@12345`

### 4. Web app
```bash
# From repo root
npm run dev:web    # http://localhost:5173
```

### 5. Admin app
```bash
npm run dev:admin  # http://localhost:5174
```

## Environment variables (server)

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✓ | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | ✓ | Min 32-char random string |
| `JWT_REFRESH_SECRET` | ✓ | Min 32-char random string, different from access secret |
| `JWT_ACCESS_EXPIRES_IN` | — | Default `15m` |
| `JWT_REFRESH_EXPIRES_IN` | — | Default `7d` |
| `PORT` | — | Default `4000` |
| `CORS_ORIGIN` | — | Comma-separated allowed origins |
| `CLOUDINARY_*` | — | Optional image storage |

## Authorization gate

Three feature flags in `SystemConfig` control restricted functionality:

| Flag | Default | Description |
|---|---|---|
| `entriesEnabled` | `false` | Allow students to register as campaign participants |
| `paymentsEnabled` | `false` | Enable payment collection |
| `drawEnabled` | `false` | Activate winner draw system |

None of these are enabled until an admin documents the authorization in the System page of the admin dashboard. All changes are recorded in the audit log.

## API routes

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/refresh` | cookie | Rotate refresh token |
| POST | `/api/auth/logout` | — | Revoke refresh token |
| GET  | `/api/auth/me` | Bearer | Current user profile |
| GET  | `/api/universities` | — | List active universities |
| GET  | `/api/campaigns` | — | List active campaigns |
| GET  | `/api/campaigns/:slug` | — | Campaign detail |
| GET  | `/api/campaigns/config` | — | System config (flags only) |
| GET  | `/api/users` | Admin | List users (paginated) |
| GET  | `/api/users/stats` | Admin | Platform stats |
| PATCH | `/api/users/:id/suspend` | Admin | Suspend account |
| PATCH | `/api/users/:id/activate` | Admin | Activate account |
| PATCH | `/api/campaigns/system/config` | Admin | Update authorization gate |

## Tech stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, React Hook Form, Zustand, Zod
- **Backend:** Node.js, Express, TypeScript, Prisma ORM, PostgreSQL
- **Auth:** Argon2 password hashing, JWT (access + httpOnly refresh cookie), RBAC
- **Security:** Helmet, rate limiting, CORS, server-side Zod validation, audit logging
