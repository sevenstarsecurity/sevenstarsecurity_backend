# cPanel Node.js Deployment Guide (for any project)

A step-by-step guide to deploy a Node.js + Prisma + MySQL backend to cPanel shared hosting.
Written from real experience — every pitfall below was hit and fixed. Follow the order exactly.

---

## 1. Prerequisites

- cPanel access with **Terminal** (SSH) enabled
- Node.js 20 or 22 available in cPanel (**Software → Setup Node.js App**)
- A MySQL database created (e.g. `cpaneluser_dbname`)
- A subdomain ready for the API (e.g. `api.yourdomain.com`)

---

## 2. Prepare the project locally

Build the app on your machine **before** uploading:

```bash
npm install
npm run build        # produces dist/
npx prisma generate  # local client (for typechecking only)
```

> **P1 — Do NOT build on the server.** On cPanel, `npm install` puts packages into the virtualenv (`~/nodevenv/<app>/<ver>/lib/node_modules`), so the app folder has **no `node_modules/.bin`** → `tsc` / `tsc-alias` are `command not found`. The compiled `dist/` is platform-independent (plain JS), so building locally and uploading `dist/` works fine. The only native piece — the Prisma engine — is generated **on the server** in step 6.

Create the zip **with forward slashes** (Linux `unzip` treats backslashes as literal filename characters):

```bash
# Windows PowerShell: do NOT use Compress-Archive (creates backslashes)
tar -a -c -f app.zip -C <staging-folder> .
```

Include:
- `app.js` (startup file, see below)
- `package.json`, `package-lock.json`
- `dist/` (prebuilt)
- `prisma/schema.prisma`
- `src/` (if you plan to edit/redeploy later)
- `.env` (see step 4)
- `*.sql` import files

Exclude:
- `node_modules/` (installed on the server)
- `.git/`, `logs/`, `.next/`, test fixtures, docs

### Minimal `app.js` (startup file)

```js
const { mkdirSync, existsSync } = require("fs");
if (!existsSync("./logs")) mkdirSync("./logs", { recursive: true });
require("dotenv/config");
require("./dist/server.js");
```

Your real server entry (`dist/server.js`) must listen on `process.env.PORT` (see P4).

---

## 3. Upload & extract

1. cPanel → **File Manager** → upload `app.zip`
2. **Extract** into its own folder — e.g. `~/myapp/` (NOT `public_html/`)

Verify: `ls ~/myapp/app.js` and `ls ~/myapp/dist/server.js`.

---

## 4. Setup Node.js App

cPanel → **Software → Setup Node.js App** → **Create Application**:

- **Node.js version**: 20 or 22
- **Application root**: the folder you extracted into (`/myapp`)
- **Application URL**: `http://api.yourdomain.com`
- **Application startup file**: `app.js`
- **Application environment variables**: see below

### Environment variables

> **P4 — Never add `PORT`.** The server (Passenger/LiteSpeed) injects its own `PORT` env var and proxies to it. If your app binds a fixed port, you get `EADDRINUSE` + HTML 503. Use `HOST=0.0.0.0` (or omit it).

```text
NODE_ENV=production
HOST=0.0.0.0
APP_URL=http://api.yourdomain.com
DATABASE_URL=mysql://db_user:pass%40word%21@localhost:3306/db_name
JWT_SECRET=...
JWT_REFRESH_SECRET=...
COOKIE_SECRET=...
CORS_ORIGIN=http://www.yourdomain.com,http://localhost:3000
# ...any other config your app validates
```

Alternatively, keep a **`.env`** file in the app root. The app reads it via `dotenv` as a fallback, but **UI env vars take priority** (`dotenv` never overrides an already-set variable).

### Special characters in the MySQL URL

The password must be URL-encoded inside `DATABASE_URL`:

| char | encoded |
|------|---------|
| `@`  | `%40`   |
| `!`  | `%21`   |
| `#`  | `%23`   |
| `/`  | `%2F`   |
| `+`  | `%2B`   |

If your DB is on the **same server** as the app, use `localhost` as host (avoids Remote-MySQL restrictions). If not, use the DB server IP.

---

## 5. Database import

Import an existing dump into the (empty) database:

- phpMyAdmin → Import, or
- Terminal:

```bash
mysql -u db_user -p'your-password' -h localhost db_name < import.sql
```

> Note: if you import a full dump that already contains schema + data, **do not** run `prisma migrate deploy` afterwards (no migrations folder) — use `npx prisma db push` for future schema changes.

---

## 6. Install & generate on the server (Terminal)

cPanel → **Advanced → Terminal**, then **in this exact order**:

```bash
cd ~/myapp
npm install --include=dev --ignore-scripts
npx prisma generate --schema=prisma/schema.prisma
```

> **P2/P5 — `@prisma/client did not initialize yet` happens whenever `@prisma/client` is re-fetched by `npm install` after the last `prisma generate` (the shipped package is un-generated). NEVER re-run `npm install` without running `npx prisma generate` again right after.**
>
> `--ignore-scripts` avoids the postinstall echo; generation is done manually above.

Optional sanity test of the DB from the server:

```bash
node -e "require('dotenv/config'); const {PrismaClient}=require('@prisma/client'); const p=new PrismaClient(); p.$queryRaw\`SELECT 1\`.then(()=>{console.log('DB OK');process.exit(0)}).catch(e=>{console.error('DB FAIL:',e.message);process.exit(1)});"
```

- `DB OK` → connectivity fine
- `DB FAIL: ...` → check host, port, credentials, grants

---

## 7. Start & verify

1. Back in **Setup Node.js App** → click **Start** (or **Restart**)
2. **Never run `npm start` manually** (P6) — the server manages the process; a manual start fights it with `EADDRINUSE`
3. Verify:

```bash
curl http://api.yourdomain.com/api/health
```

- 200 JSON → app is up
- JSON 503 → app is up but DB/dependency failing — read the body
- **HTML 503** → the app crashed at boot — check the error log (below)

Logs: the app's own logs are at `~/myapp/logs/` (e.g. `app.log`). Server error output appears in the cPanel **Setup Node.js App → error log** (and `~/logs/`).

---

## 8. Troubleshooting — errors we actually hit

| Error | Cause | Fix |
|-------|-------|-----|
| `sh: tsc: command not found` | cPanel venv installs packages to `nodevenv/.../lib/node_modules`, so the app folder has no `node_modules/.bin` on PATH | Build locally; upload `dist/`. Don't build on the server (P1) |
| `@prisma/client did not initialize yet. Please run "prisma generate"` | `@prisma/client` re-installed after generate; client files lost | `npx prisma generate --schema=prisma/schema.prisma` (P2/P5) |
| `Error: listen EADDRINUSE ... :3000` | A second instance started manually, or `PORT` was set in env | Remove `PORT` from env vars; never `npm start`; click Stop then Start (P4/P6) |
| HTML `503 Service Unavailable` | App process crashed at boot (Prisma un-generated, DB down, bad env) | Read the server error log; fix the boot error; restart (P2/P5/P4) |
| `Cannot find module './dist/server.js'` | `dist/` not uploaded/built | Upload prebuilt `dist/` (P1) |
| `TypeError: worker is not a function` (thread-stream) | `pino-daily-rotate-file` transport uses worker threads incompatible with newer `thread-stream` (pino 9) | Don't use worker-thread log transports on shared hosting — use `pino.destination({ dest: "./logs/app.log", mkdir: true })` (P7) |
| 503 but logs show `Database: Connection failed` | Wrong host / credentials / Remote MySQL | Test with the `mysql` CLI; try `localhost` if DB is on the same server |
| ZIP extracts into a mess / one file `src\app.ts` | Zip built with Windows backslash separators | Rebuild with `tar -a -c -f` (forward slashes) (P3) |

---

## 9. Pitfall checklist (summary)

- [ ] Built `dist/` locally, uploaded it (don't build on server)
- [ ] Zip uses forward slashes (`tar`, not `Compress-Archive`)
- [ ] `node_modules/` NOT in the zip
- [ ] Startup file = `app.js`; it `require("./dist/server.js")`
- [ ] `PORT` NOT in env vars; `HOST=0.0.0.0`
- [ ] `.env` in app root (fallback); UI env vars override it
- [ ] `DATABASE_URL` password is URL-encoded; host `localhost` if same server
- [ ] Ran `npm install` **then** `npx prisma generate` (never install-only)
- [ ] Started via the UI **Start** button, never `npm start`
- [ ] `/api/health` returns 200 before calling it done

---

## 10. Why these happen (background)

- **cPanel nodevenv**: `npm install` installs into `~/nodevenv/<app>/<ver>/lib/node_modules`, not `./node_modules`. Runtime `require()` resolves via the venv, but npm scripts can't find CLI bins (`tsc`, etc.) — hence build locally.
- **`--ignore-scripts`**: skips package postinstall hooks (including `@prisma/client`'s generator trigger), so generation must be done explicitly every time after install.
- **Passenger/LiteSpeed**: injects a `PORT` the app must listen on and proxies to it. Fixed-port apps get proxied to nothing → HTML 503.
- **`pino-daily-rotate-file` 0.0.1 + `thread-stream` 3**: incompatible; `pino.transport()` spawns a worker that crashes on some hosts. A plain `pino.destination` file sink avoids worker threads entirely.