# cPanel Node.js Deployment Guide (MySQL)

> Target: cPanel Node.js hosting with **MySQL** (no PostgreSQL, no Redis).

This repo has already been converted for MySQL + cPanel:

- Prisma provider: `mysql` (schema in `prisma/schema.prisma`)
- Password hashing: `bcryptjs` (pure JS — no native compile)
- Dashboard time-series SQL: MySQL `DATE_FORMAT` (was Postgres `DATE_TRUNC`)
- Search filters: rely on MySQL's case-insensitive collation (removed Prisma `mode: "insensitive"`)
- Passenger entry point: **`app.js`** at project root
- One-time data migration from Aiven PostgreSQL: `npm run migrate:data` (direct) / `npm run migrate:dump` (file)

---

## 1. What cPanel needs (upload these)

| Path | Required | Notes |
|------|----------|-------|
| `app.js` | ✅ | Passenger startup file |
| `dist/` | ✅ | Compiled JS (build on server, or upload pre-built) |
| `prisma/schema.prisma` | ✅ | Needed by `prisma generate` / `db push` |
| `prisma/migrate-aiven-to-mysql.ts` | optional | Only if re-running the migration |
| `node_modules/` | ✅ | Installed on server via `npm install` |
| `logs/` | ✅ | Created automatically at runtime |
| `.env.production` | reference | Copy values into the cPanel env UI (don't upload `.env`) |

**Not needed on cPanel:** `src/`, `.next/`, Docker files, nginx.conf, tests.

> ⚠️ `dist/` is gitignored. If you deploy via git, run the build on the server
> (Terminal/SSH). The Prisma engine binary is platform-specific, so always run
> `prisma generate` **on the server**.

---

## 2. Env vars (set in the cPanel Node.js App UI)

| Variable | Required | Example |
|----------|----------|---------|
| `DATABASE_URL` | ✅ | `mysql://user:pass@host:3306/dbname` (URL-encode special chars: `@`→`%40`, `!`→`%21`) |
| `JWT_SECRET` | ✅ | min 32 chars |
| `JWT_REFRESH_SECRET` | ✅ | min 32 chars |
| `COOKIE_SECRET` | ✅ | min 32 chars |
| `CLOUDINARY_CLOUD_NAME` | ✅ | |
| `CLOUDINARY_API_KEY` | ✅ | |
| `CLOUDINARY_API_SECRET` | ✅ | |
| `APP_URL` | ✅ | `https://your-domain` |
| `CORS_ORIGIN` | ✅ | comma-separated origins or `*` |
| `NODE_ENV` | ✅ | `production` |
| `PORT` | ✅ | `3000` |
| `REDIS_URL` | ❌ | falls back to in-memory cache |
| `SOURCE_DATABASE_URL` | ❌ | only for the one-time migration |

---

## 3. Deployment steps

### 3.1 Upload code
Via git clone, FTP, or cPanel File Manager into the app folder.

### 3.2 Create the Node.js app
1. **Setup Node.js App** (Software section)
2. **Node.js version:** 20 or 22
3. **Application root:** `/path/to/your/app`
4. **Application URL:** your domain/subdomain
5. **Application startup file:** `app.js`
6. **Passenger log file:** `logs/passenger.log`
7. Paste all env vars from §2 into the UI (or use `.env` in the app root)

### 3.3 Create the MySQL database (if not done)
1. **MySQL Database Wizard** → create database + user + password
2. **Remote MySQL** → add your IP / host if connecting externally
3. Put the connection string in `DATABASE_URL` (URL-encode `@` and `!`)

### 3.4 Install, generate & build (Terminal/SSH)
```bash
cd /path/to/your/app
npm run cpanel:setup
```
This runs: `npm install --include=dev --ignore-scripts` → `prisma generate`
(MySQL client + Linux engine binary) → `tsc` → `tsc-alias`.

### 3.5 Create schema + import data
Two options — pick ONE:

**Option A — import the pre-built file (recommended, no terminal work):**
`mysql-full-import.sql` (in the project root) contains the full MySQL schema **and**
your Aiven data with admin passwords reset to bcrypt. Import it on the **empty**
database via phpMyAdmin → *Import*, or:
```bash
mysql -u USER -p DBNAME < mysql-full-import.sql
```
> After Option A, do **not** run `prisma migrate deploy` (there are no migration
> files). For future schema changes use `npx prisma db push`.

**Option B — Prisma-only (fresh DB, no data):**
```bash
npx prisma db push
npm run seed
```
(`npm run seed` wipes and reseeds — only for a brand-new empty database.)

### 3.6 Start the app
Click **Start/Restart** in the Node.js App UI.

### 3.7 Verify
- `https://your-domain/api/health` → `200` healthy
- `https://your-domain/api/docs/ui` → Swagger loads
- Login: `admin@sevenstar.com` / `Admin@SevenStar2024!` (change it!)

---

## 4. Moving Aiven PostgreSQL → MySQL again

If you need to re-run or re-do the data migration:

```bash
# 1. Direct into MySQL (requires DATABASE_URL reachable from your machine)
npm run migrate:data

# 2. Or generate a SQL file to import manually
npm run migrate:dump   # -> prisma/mysql-data-import.sql
```

The script reads every table from `SOURCE_DATABASE_URL` (Aiven Postgres) and
writes to `DATABASE_URL` (MySQL), FK-safe order, JSON/BigInt/date types mapped.
**All admin passwords are reset to a bcrypt hash of `Admin@SevenStar2024!`** so
login works with the bcrypt codebase.

---

## 5. Things that need no changes

| Feature | Why it works |
|---------|-------------|
| Redis → in-memory fallback | Automatic in `redis-cache.ts` |
| All middleware (helmet, cors, compression, cookie-parser, multer) | Pure JS |
| Swagger / OpenAPI | Pure JS |
| Zod validation | Pure JS |
| Rate limiter | Pure JS |
| Backup scheduler (node-cron) | Pure JS |
| Cloudinary uploads | Pure JS SDK |

---

## 6. Future migrations back to PostgreSQL

1. Revert `prisma/schema.prisma` provider to `postgresql`
2. Reintroduce `mode: "insensitive"` filters and `DATE_TRUNC` dashboard SQL
3. Regenerate migrations with `prisma migrate dev`
4. Re-enable `REDIS_URL` for Redis cache
