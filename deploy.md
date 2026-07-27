# cPanel Node.js Deployment Guide

> Target: MySQL-only cPanel Node.js hosting environment

## Overview

This guide covers adapting sevenstar-backend for deployment on cPanel-based Node.js hosting (MySQL only, no PostgreSQL, no Redis).

---

## 1. Required Code Changes

### 1a. `argon2` → `bcryptjs`

`argon2` requires native compilation (python3, make, g++) — fails on most cPanel setups. `bcryptjs` is pure JavaScript.

**`package.json`** — replace dependency:
```json
"argon2": "^0.45.1",   →   "bcryptjs": "^2.4.3",
```

**`src/security/password.ts`** — swap imports and calls:

```ts
// Before
import argon2 from "argon2";
return await argon2.hash(password, {
  type: argon2.argon2id,
  memoryCost: 2 ** 16,
  timeCost: 3,
  parallelism: 1,
});
// verify: await argon2.verify(hash, plainText)

// After
import bcrypt from "bcryptjs";
return await bcrypt.hash(password, 12);
// verify: await bcrypt.compare(plainText, hash)
```

**`src/services/auth.service.ts`** — same swap (2 occurrences: login at line ~141, password change at line ~282):

```ts
// Before
const passwordValid = await argon2.verify(admin.passwordHash, password);
const isCurrentValid = await argon2.verify(admin.passwordHash, currentPassword);

// After
const passwordValid = await bcrypt.compare(password, admin.passwordHash);
const isCurrentValid = await bcrypt.compare(currentPassword, admin.passwordHash);
```

### 1b. Prisma: PostgreSQL → MySQL

**`prisma/schema.prisma`** — change datasource provider:

```prisma
// Before
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// After
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}
```

**Delete existing PostgreSQL migrations:**

```
Remove-Item -Recurse -Force prisma/migrations
```

**Regenerate for MySQL:**

```bash
npx prisma migrate dev --name init
```

No other schema changes needed — Prisma handles UUIDs (CHAR(36)), enums, JSON, BigInt, `@db.Text` transparently on MySQL.

### 1c. Ensure logs directory exists

**`src/server.ts`** — add before logger initialization:

```ts
import { mkdirSync, existsSync } from "node:fs";

if (!existsSync("./logs")) {
  mkdirSync("./logs", { recursive: true });
}
```

### 1d. Remove unused dependencies

**`package.json`** — remove these (in `dependencies` but never imported):

- `express-prom-bundle`
- `prom-client`

---

## 2. Environment Variables

**`.env.example`** — update `DATABASE_URL` format:

```env
# Before (PostgreSQL)
DATABASE_URL="postgres://username:password@host:port/database?sslmode=require"

# After (MySQL)
DATABASE_URL="mysql://username:password@host:port/database"
```

Environment variables needed in cPanel:

| Variable | Required | Notes |
|----------|----------|-------|
| `DATABASE_URL` | ✅ | MySQL connection string |
| `JWT_SECRET` | ✅ | Min 32 chars |
| `JWT_REFRESH_SECRET` | ✅ | Min 32 chars |
| `COOKIE_SECRET` | ✅ | Min 32 chars |
| `CLOUDINARY_CLOUD_NAME` | ✅ | |
| `CLOUDINARY_API_KEY` | ✅ | |
| `CLOUDINARY_API_SECRET` | ✅ | |
| `APP_URL` | ✅ | Your domain |
| `NODE_ENV` | ✅ | `production` |
| `CORS_ORIGIN` | ✅ | Frontend URL or `*` |
| `REDIS_URL` | ❌ | Falls back to in-memory cache |
| `SENTRY_DSN` | ❌ | Optional |
| `BACKUP_CRON` | ❌ | Optional |

---

## 3. Deployment Steps (cPanel)

### Step 1 — Upload code

- Via Git (if cPanel supports Git clone) or
- Upload via File Manager / FTP

### Step 2 — Setup Node.js app in cPanel

1. Open **Setup Node.js App** (in Software section)
2. Create a new app:
   - **Node.js version:** 20 or 22
   - **Application root:** `/path/to/project`
   - **Application URL:** your domain
   - **Application startup file:** `dist/server.js`
   - **Passenger log file:** `logs/passenger.log`
3. Set environment variables in the UI (copy from `.env`)

### Step 3 — Create MySQL database

1. Open **MySQL Database Wizard**
2. Create database, user, and password
3. Set `DATABASE_URL` in env vars: `mysql://user:password@localhost/dbname`

### Step 4 — Install & build

Via cPanel Terminal or SSH:

```bash
cd /path/to/project
npm install
npm run build
npx prisma migrate deploy
npm run seed
```

### Step 5 — Deploy app

Click **Run** or **Start** in the Node.js app UI.

---

## 4. Things That Need NO Changes

| Feature | Why it works |
|---------|-------------|
| Redis → in-memory fallback | Automatic in `redis-cache.ts` |
| All middleware (helmet, cors, compression, cookie-parser, multer) | Pure JS |
| Swagger / OpenAPI | Pure JS |
| Zod validation | Pure JS |
| Rate limiter | Pure JS |
| Backup scheduler (node-cron) | Pure JS |
| All routes, services, repositories | No platform-specific code |
| Dockerfile, docker-compose.yml, nginx.conf, ecosystem.config.js | Config files — harmless to keep for future migration |

---

## 5. Future Migration Back to PostgreSQL

When moving off cPanel (e.g., to Render, VPS, or any platform with PostgreSQL):

1. Revert `prisma/schema.prisma` provider to `postgresql`
2. Delete MySQL migrations, regenerate for PostgreSQL
3. Re-add `argon2` (or keep `bcryptjs` — no need to switch back)
4. Enable `REDIS_URL` for Redis cache
5. Optionally activate Docker / PM2 / Nginx setup
