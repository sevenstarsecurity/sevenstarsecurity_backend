# Seven Star Security Backend

Enterprise-grade REST API built for **Seven Star Security** with full CRUD, JWT admin auth, caching, rate limiting, file uploads, and a modular repository/service architecture.

---

## 🚀 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Runtime**: Node.js 22
- **Database ORM**: Prisma ORM v6
- **Database**: PostgreSQL 16 (Aiven Cloud)
- **Cache**: Redis 7 (via ioredis) + MemoryCache fallback
- **Media Storage**: Cloudinary SDK v2
- **Password Security**: Argon2id
- **Tokens**: JWT (`jsonwebtoken`) access + refresh
- **Validation**: Zod
- **Logging**: Pino (JSON + daily rotation)
- **Containerization**: Docker + docker-compose (Nginx, Certbot)
- **CI/CD**: GitHub Actions (lint → test → build → deploy)
- **API Documentation**: Swagger/OpenAPI 3.0
- **Monitoring**: Prometheus metrics + Sentry error tracking

---

## 📂 Architecture & Folder Structure

```text
src/
├── app/
│   └── api/                  # API Controllers (App Router routes)
│       ├── auth/             # Complete Enterprise Authentication Endpoints
│       │   ├── login/        # POST /api/auth/login
│       │   ├── logout/       # POST /api/auth/logout
│       │   ├── refresh/      # POST /api/auth/refresh
│       │   ├── me/           # GET /api/auth/me
│       │   ├── change-password/ # PUT /api/auth/change-password
│       │   ├── forgot-password/ # POST /api/auth/forgot-password
│       │   └── reset-password/  # POST /api/auth/reset-password
│       ├── health/           # Health check endpoint
│       └── test/             # Test verification endpoints
├── config/
│   └── env.ts                # Strict Zod environment variable loader
├── constants/
│   ├── index.ts              # System static constants & HTTP status codes
│   └── upload.constants.ts   # Cloudinary folder mappings & upload limits
├── cookies/
│   └── index.ts              # HTTP-Only, Secure, SameSite=Strict cookie helper
├── errors/
│   └── index.ts              # Enterprise error hierarchy (AppError, AuthenticationError, etc.)
├── helpers/
│   ├── response.helper.ts    # Standard response builder (success, created, error, pagination)
│   ├── error-handler.helper.ts # Global error interceptor
│   ├── async-handler.helper.ts # Uncaught exception & request timing wrapper
│   ├── validate-request.helper.ts # Dynamic Zod request parser
│   ├── response-formatter.ts  # Standard error/success response formatter
│   └── security-utils.ts     # Client IP, request ID, user-agent extractors
├── hooks/
│   └── index.ts              # Custom backend event lifecycle hooks
├── interfaces/
│   └── index.ts              # Generic contract definitions (IRepository)
├── jwt/
│   └── index.ts              # JWT sign, verify, decode & token rotation
├── lib/
│   ├── cookies.ts            # HTTP-Only, Secure, SameSite=Strict cookie manager
│   ├── jwt.ts                # Global JWT configuration & interfaces
│   ├── prisma.ts             # Hot-reload safe Prisma Client Singleton
│   ├── cloudinary.ts         # Cloudinary SDK client wrapper & singleton
│   └── logger.ts             # Console & Request activity logger
├── logger/
│   └── index.ts              # Security & Request activity logger
├── middleware/
│   ├── auth/                 # Bearer JWT Authentication guard
│   ├── guest/                # Guest session guard
│   ├── admin/                 # Role-based & Admin authorization guard
│   └── index.ts              # Middleware index
├── rate-limit/
│   └── index.ts              # Sliding window rate limiter with configurable presets
├── repositories/
│   ├── auth.repository.ts    # Admin & ActivityLog repository
│   ├── client.repository.ts  # Clients repository
│   └── upload.repository.ts  # Upload activity log repository
├── security/
│   ├── password.ts           # Argon2 Hashing & password policy enforcement
│   ├── sanitizer.ts          # XSS & HTML string/object sanitizers
│   └── headers.ts           # CSP, HSTS, X-Frame-Options, security headers
├── services/
│   ├── auth.service.ts       # Auth service
│   ├── client.service.ts     # Clients business logic service
│   └── upload.service.ts     # Universal Cloudinary upload service
├── types/
│   ├── upload.types.ts       # Upload options & Cloudinary result types
│   └── index.ts              # System type definitions
├── utils/
│   ├── file.utils.ts         # File MIME, size validation & publicId generation
│   ├── errors.ts            # Custom domain exception classes
│   └── helpers.ts           # Pure helpers (generateSlug, paginationHelper, sanitizeString)
└── validations/
    ├── upload.validation.ts  # Zod single & batch upload schemas
    └── index.ts              # Zod validation schemas index

prisma/
├── schema.prisma             # PostgreSQL database datasource & client generator
├── seed.ts                   # Database seed entrypoint
└── migrations/               # Applied SQL migration history
```

---

## 🛡️ Enterprise Security Features

1. **Security Headers**: Automatic enforcement of `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
2. **JWT Authentication & Rotation**: Reusable access/refresh token generation, verification, and rotation utilities.
3. **HTTP-Only Cookies**: Secure cookie setter and clearer with strict cross-site protections.
4. **Argon2 Hashing**: Argon2id password hashing with strict password complexity rules (Min 12 chars, Upper, Lower, Number, Special char).
5. **Sanitization**: Automatic string, HTML, and object tree sanitization preventing XSS and injection.
6. **Rate Limiting**: IP-based rate limiter supporting custom routes and presets (`login`, `contact`, `newsletter`, `uploads`).

---

## ☁️ Cloudinary Upload Infrastructure

The backend includes a centralized, auto-optimizing `UploadService` (`src/services/upload.service.ts`):

- **Single & Multiple Image Uploads**: Supports batch uploads (up to 20 images per batch).
- **Auto-Optimization**: Automatic `quality: "auto"`, `fetch_format: "auto"`, and metadata stripping (`flags: "strip_profile"`).
- **Image Validation**: Restricts file size (`<= 5MB`) and allowed formats (`JPG`, `JPEG`, `PNG`, `WEBP`, `SVG`).
- **Replace Image**: Atomic upload-then-delete flow ensuring zero downtime during file replacements.
- **Enterprise Folder Mappings (`CLOUDINARY_FOLDERS`)**:
  - `CLIENTS`: `"sevenstar/clients"`
  - `LEADERS`: `"sevenstar/leaders"`
  - `EXECUTIVE`: `"sevenstar/executive"`
  - `GALLERY`: `"sevenstar/gallery"`
  - `VIGILANCE`: `"sevenstar/vigilance"`
  - `BRANCHES`: `"sevenstar/branches"`
  - `SETTINGS`: `"sevenstar/settings"`
  - `DOCUMENTS`: `"sevenstar/documents"`
  - `BACKUP`: `"sevenstar/backup"`

---

## ⚙️ Environment Configuration

Create a `.env` file based on `.env.example`:

```env
DATABASE_URL="postgres://username:password@host:port/database?sslmode=require"
JWT_SECRET="super-secret-jwt-key-min-32-chars"
JWT_REFRESH_SECRET="super-secret-jwt-refresh-key-min-32-chars"
COOKIE_SECRET="super-secret-cookie-signing-key-min-32-chars"
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
NODE_ENV="development"
APP_URL="http://localhost:3000"
```

---

## 🛠️ CLI NPM Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `next dev` | Start Next.js development server |
| `npm run build` | `next build` | Build production bundle |
| `npm run start` | `next start` | Run production build server |
| `npm run prisma:generate` | `prisma generate` | Generate Prisma Client |
| `npm run prisma:migrate:dev` | `prisma migrate dev` | Run dev database migrations |
| `npm run prisma:migrate:deploy` | `prisma migrate deploy` | Execute pending migrations in production |
| `npm run prisma:db:push` | `prisma db push` | Push schema directly to database |
| `npm run prisma:db:pull` | `prisma db pull` | Pull existing database schema |
| `npm run prisma:studio` | `prisma studio` | Open Prisma Studio GUI |
| `npm run seed` | `ts-node ... prisma/seed.ts` | Execute seed script |

---

## 🧪 Verification Endpoints

### 1. Security & Protection Verification
```bash
# Test Protected Route Without Token (401 Unauthorized)
curl -i http://localhost:3000/api/test/protected

# Test Protected Route With Valid Token (200 OK)
curl -i -H "Authorization: Bearer <VALID_JWT_TOKEN>" http://localhost:3000/api/test/protected
```

### 2. Cloudinary Upload Infrastructure Verification (`/api/test/upload`)
```bash
# Upload Single Image (POST)
curl -i -X POST -F "file=@/path/to/image.png" -F "folder=sevenstar/gallery" http://localhost:3000/api/test/upload

# Delete Image (DELETE)
curl -i -X DELETE "http://localhost:3000/api/test/upload?publicId=sevenstar/gallery/sample_id"

# Replace Image (PUT)
curl -i -X PUT -F "file=@/path/to/new_image.png" -F "oldPublicId=sevenstar/gallery/sample_id" http://localhost:3000/api/test/upload
```

---

## 🗄️ Enterprise Database Architecture

### Database

- **Provider**: PostgreSQL (Aiven Cloud)
- **ORM**: Prisma v6
- **IDs**: UUID (`@default(uuid())`) on every model
- **Naming**: `snake_case` PostgreSQL table names via `@@map()`
- **Timestamps**: `createdAt` / `updatedAt` on all relevant models

---

### Enums

| Enum | Values |
| :--- | :--- |
| `SocialPlatform` | `FACEBOOK`, `INSTAGRAM`, `TWITTER`, `LINKEDIN`, `TIKTOK`, `YOUTUBE` |
| `LeadershipType` | `LEADER`, `EXECUTIVE` |
| `ContactSector` | `BANKING`, `CORPORATE`, `HOTEL`, `HOSPITAL`, `NGO`, `EDUCATION`, `RESIDENTIAL`, `OTHER` |
| `ContactStatus` | `NEW`, `READ`, `ARCHIVED` |
| `BackupFrequency` | `HOURLY`, `DAILY`, `WEEKLY`, `MONTHLY` |
| `BackupStatus` | `SUCCESS`, `FAILED`, `PENDING` |

---

### Models Overview

| Model | Table | Purpose |
| :--- | :--- | :--- |
| `Admin` | `admins` | System admin accounts with Argon2 hashed passwords |
| `ActivityLog` | `activity_logs` | Full audit trail of every admin action |
| `Client` | `clients` | Homepage carousel client logos |
| `NewsletterSubscriber` | `newsletter_subscribers` | Email newsletter subscriptions with unsubscribe tokens |
| `SocialMediaLink` | `social_media_links` | Configurable social media platform URLs |
| `LeadershipMember` | `leadership_members` | Leadership & Executive section profiles |
| `VigilanceImage` | `vigilance_images` | Vigilance section images (max 3, enforced in app logic) |
| `Branch` | `branches` | Company branch locations with GPS & map support |
| `Staff` | `staff` | Standalone staff directory (image, name, role) shown like Leadership |
| `GalleryImage` | `gallery_images` | Photo gallery with Cloudinary integration |
| `GalleryVideo` | `gallery_videos` | YouTube video embeds for video gallery |
| `PdfDocument` | `pdf_documents` | Downloadable PDF documents (admin-managed, public download) |
| `ContactSubmission` | `contact_submissions` | Visitor contact form submissions |
| `BackupConfig` | `backup_configs` | System backup scheduling configuration |
| `BackupLog` | `backup_logs` | Audit log of every backup job execution |

---

### Relations & Cascade Rules

- **`Admin` → `ActivityLog`**: One admin can have many activity logs. If admin is deleted, logs are retained but `adminId` is set to `NULL` (`onDelete: SetNull`) to preserve audit history.

---

### Database Seed

Default seeded data on `npm run seed`:

| Type | Value |
| :--- | :--- |
| Default Admin Email | `admin@sevenstar.com` |
| Default Admin Password | `Admin@SevenStar2024!` |
| Social Media | Facebook, Instagram, LinkedIn, YouTube, TikTok, Twitter |
| Backup Config | Enabled, Daily frequency, 7-day retention |

> ⚠️ **Change the default admin password immediately after first deployment.**

---

## 📱 Social Media Management Module

### Endpoints

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/social-media` | Public | Active platforms ordered by `displayOrder` ASC |
| `GET` | `/api/admin/social-media` | Admin JWT | All platforms (paginated, filterable by platform/status) |
| `GET` | `/api/admin/social-media/:id` | Admin JWT | Single platform detail |
| `POST` | `/api/admin/social-media` | Admin JWT | Create new platform link |
| `PUT` | `/api/admin/social-media/:id` | Admin JWT | Update URL, displayOrder, status |
| `PATCH` | `/api/admin/social-media/:id/status` | Admin JWT | Enable or disable a platform |
| `PATCH` | `/api/admin/social-media/reorder` | Admin JWT | Batch reorder via Prisma transaction |
| `DELETE` | `/api/admin/social-media/:id` | Admin JWT | Delete platform record |

### Supported Platforms

`FACEBOOK` · `INSTAGRAM` · `TWITTER` · `LINKEDIN` · `TIKTOK` · `YOUTUBE`

### Business Rules

- **One record per platform**: Creating a duplicate `FACEBOOK` link returns `409 Conflict`.
- **Unique `displayOrder`**: Duplicate order values are rejected with `409 Conflict`.
- **Auto-increment order**: If `displayOrder` is omitted on create, it is set to `highest + 1` automatically.
- **Pre-seeded data**: All 6 platforms are pre-seeded from `prisma/seed.ts` on fresh setup.

### Activity Audit Logging

| Action | Triggered By |
| :--- | :--- |
| `SOCIAL_CREATE` | `POST /api/admin/social-media` |
| `SOCIAL_UPDATE` | `PUT /api/admin/social-media/:id` |
| `SOCIAL_ENABLE` | `PATCH /api/admin/social-media/:id/status` (`isActive: true`) |
| `SOCIAL_DISABLE` | `PATCH /api/admin/social-media/:id/status` (`isActive: false`) |
| `SOCIAL_REORDER` | `PATCH /api/admin/social-media/reorder` |
| `SOCIAL_DELETE` | `DELETE /api/admin/social-media/:id` |

### Query Parameters (`GET /api/admin/social-media`)

| Param | Type | Example | Description |
| :--- | :--- | :--- | :--- |
| `page` | number | `1` | Page number |
| `limit` | number | `10` | Results per page |
| `platform` | enum | `FACEBOOK` | Filter by platform |
| `status` | enum | `active` \| `inactive` \| `all` | Filter by status |

---

## 👔 Leadership & Executive Committee Modules

### Endpoints

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/leadership` | Public | Active Leaders ordered by `displayOrder` ASC |
| `GET` | `/api/executive` | Public | Active Executives ordered by `displayOrder` ASC |
| `GET` | `/api/admin/leadership` | Admin JWT | All Leaders (paginated, search, status) |
| `GET` | `/api/admin/executive` | Admin JWT | All Executives (paginated, search, status) |
| `POST` | `/api/admin/leadership` | Admin JWT | Create new Leader (Max 3 active enforced) |
| `POST` | `/api/admin/executive` | Admin JWT | Create new Executive member (Unlimited active) |
| `PUT` | `/api/admin/leadership/:id` | Admin JWT | Update Leader profile & Cloudinary image replacement |
| `PUT` | `/api/admin/executive/:id` | Admin JWT | Update Executive profile & Cloudinary image replacement |
| `PATCH` | `/api/admin/leadership/:id/status` | Admin JWT | Enable/Disable Leader status (Max 3 check) |
| `PATCH` | `/api/admin/executive/:id/status` | Admin JWT | Enable/Disable Executive status |
| `PATCH` | `/api/admin/leadership/reorder` | Admin JWT | Batch reorder Leaders via Prisma `$transaction` |
| `PATCH` | `/api/admin/executive/reorder` | Admin JWT | Batch reorder Executives via Prisma `$transaction` |
| `DELETE` | `/api/admin/leadership/:id` | Admin JWT | Delete Leader & Cloudinary asset |
| `DELETE` | `/api/admin/executive/:id` | Admin JWT | Delete Executive & Cloudinary asset |

---

## 👁️ Vigilance in Action Module

### Endpoints

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/vigilance` | Public | Active Vigilance images ordered by `displayOrder` ASC |
| `GET` | `/api/admin/vigilance` | Admin JWT | All Vigilance images (paginated, status) |
| `GET` | `/api/admin/vigilance/:id` | Admin JWT | Single Vigilance image detail |
| `POST` | `/api/admin/vigilance` | Admin JWT | Create Vigilance image (Max 3 active enforced) |
| `PUT` | `/api/admin/vigilance/:id` | Admin JWT | Replace image/caption/order (Cloudinary auto-cleanup) |
| `PATCH` | `/api/admin/vigilance/:id/status` | Admin JWT | Enable/Disable status (Max 3 check) |
| `PATCH` | `/api/admin/vigilance/reorder` | Admin JWT | Batch reorder images via Prisma `$transaction` |
| `DELETE` | `/api/admin/vigilance/:id` | Admin JWT | Delete record & Cloudinary asset |

### Activity Audit Logging (`Vigilance`)

| Action | Triggered By |
| :--- | :--- |
| `VIGILANCE_CREATE` | `POST /api/admin/vigilance` |
| `VIGILANCE_UPDATE` | `PUT /api/admin/vigilance/:id` |
| `VIGILANCE_ENABLE` | `PATCH /api/admin/vigilance/:id/status` (`isActive: true`) |
| `VIGILANCE_DISABLE` | `PATCH /api/admin/vigilance/:id/status` (`isActive: false`) |
| `VIGILANCE_REORDER` | `PATCH /api/admin/vigilance/reorder` |
| `VIGILANCE_DELETE` | `DELETE /api/admin/vigilance/:id` |

---

## 🧩 Reusable Media Collection Architecture

The Vigilance module introduces a generic, reusable **Media Collection Architecture**. Future media modules (Homepage Banners, Awards, Certificates, Partners, Testimonials, Gallery Highlights) can reuse this identical pattern without rewriting core business logic:

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                     REUSABLE MEDIA ARCHITECTURE MODEL                     │
├──────────────────────────────────────────────────────────────────────────┤
│ - Image upload + auto Cloudinary asset cleanup on replace/delete          │
│ - Configurable active item quota guards (e.g., max 3 active items)       │
│ - Unique display order & auto-increment ordering                          │
│ - Atomic Prisma $transaction batch reordering                            │
│ - Standardized activity logging audit trail                              │
│ - Generic pagination & search/status filters                             │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 🏢 Branch Management Module

### Endpoints

#### Public Branch Endpoints
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/branches` | Public | Active branches ordered by `displayOrder` ASC |
| `GET` | `/api/branches/:id` | Public | Single active branch with location coordinates |

#### Admin Branch Endpoints
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/branches` | Admin JWT | All branches (paginated, search, status filter) |
| `GET` | `/api/admin/branches/:id` | Admin JWT | Single branch detail |
| `POST` | `/api/admin/branches` | Admin JWT | Create new branch |
| `PUT` | `/api/admin/branches/:id` | Admin JWT | Update branch details & location |
| `PATCH` | `/api/admin/branches/:id/status` | Admin JWT | Enable/Disable branch status |
| `PUT` | `/api/admin/branches/reorder` | Admin JWT | Batch reorder branches via Prisma `$transaction` |
| `DELETE` | `/api/admin/branches/:id` | Admin JWT | Delete branch |

### Activity Audit Logging (`Branch`)

| Action | Triggered By |
| :--- | :--- |
| `BRANCH_CREATE` | `POST /api/admin/branches` |
| `BRANCH_UPDATE` | `PUT /api/admin/branches/:id` |
| `BRANCH_ENABLE` | `PATCH /api/admin/branches/:id/status` (`isActive: true`) |
| `BRANCH_DISABLE` | `PATCH /api/admin/branches/:id/status` (`isActive: false`) |
| `BRANCH_REORDER` | `PUT /api/admin/branches/reorder` |
| `BRANCH_DELETE` | `DELETE /api/admin/branches/:id` |

---

## 🖼️ Enterprise Media Library Module

### Endpoints

#### Public Media Endpoints
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/gallery` | Public | Active gallery images ordered by `displayOrder` ASC |
| `GET` | `/api/gallery/videos` | Public | Active YouTube videos ordered by `createdAt` DESC |

#### Admin Image Endpoints
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/gallery/images` | Admin JWT | Paginated list of gallery images (`?page`, `?limit`, `?search`) |
| `GET` | `/api/admin/gallery/images/:id` | Admin JWT | Single gallery image detail |
| `POST` | `/api/admin/gallery/images` | Admin JWT | Single image upload |
| `POST` | `/api/admin/gallery/images/bulk` | Admin JWT | Bulk upload images (up to 50 images) |
| `PUT` | `/api/admin/gallery/images/:id` | Admin JWT | Replace image/caption/order (Cloudinary auto-cleanup) |
| `PATCH` | `/api/admin/gallery/images/reorder` | Admin JWT | Batch reorder images via Prisma `$transaction` |
| `DELETE` | `/api/admin/gallery/images/:id` | Admin JWT | Delete single image & Cloudinary asset |
| `POST` | `/api/admin/gallery/images/bulk-delete` | Admin JWT | Bulk delete images & Cloudinary assets via Prisma `$transaction` |

#### Admin Video Endpoints
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/gallery/videos` | Admin JWT | Paginated list of gallery YouTube videos |
| `GET` | `/api/admin/gallery/videos/:id` | Admin JWT | Single YouTube video detail |
| `POST` | `/api/admin/gallery/videos` | Admin JWT | Add YouTube video (`youtube.com` or `youtu.be`) |
| `PUT` | `/api/admin/gallery/videos/:id` | Admin JWT | Update YouTube video title/URL |
| `DELETE` | `/api/admin/gallery/videos/:id` | Admin JWT | Delete YouTube video |

#### Admin Statistics Endpoint
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/gallery/stats` | Admin JWT | Gallery stats: total images, total videos, oldest & newest upload dates |

### Activity Audit Logging (`Gallery`)

| Action | Triggered By |
| :--- | :--- |
| `GALLERY_IMAGE_CREATE` | `POST /api/admin/gallery/images` |
| `GALLERY_IMAGE_BULK_UPLOAD` | `POST /api/admin/gallery/images/bulk` |
| `GALLERY_IMAGE_UPDATE` | `PUT /api/admin/gallery/images/:id` |
| `GALLERY_IMAGE_REORDER` | `PATCH /api/admin/gallery/images/reorder` |
| `GALLERY_IMAGE_DELETE` | `DELETE /api/admin/gallery/images/:id` |
| `GALLERY_IMAGE_BULK_DELETE` | `POST /api/admin/gallery/images/bulk-delete` |
| `GALLERY_VIDEO_CREATE` | `POST /api/admin/gallery/videos` |
| `GALLERY_VIDEO_UPDATE` | `PUT /api/admin/gallery/videos/:id` |
| `GALLERY_VIDEO_DELETE` | `DELETE /api/admin/gallery/videos/:id` |

---

## 📄 PDF Documents Module

Manage downloadable PDF documents (brochures, certificates, reports). Admins create, update, reorder, enable/disable and delete PDF records by providing a **public Google Drive share link**; the public UI can only list and download them.

### Endpoints

#### Public Download Endpoints (no auth)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/pdfs` | Public | Active PDF documents ordered by `displayOrder` ASC (with `fileUrl`) |
| `GET` | `/api/pdfs/:id/download` | Public | Returns a direct force-download Google Drive link for an active PDF |

> Only active (`isActive: true`) documents are exposed publicly. Inactive documents return `404 Not Found` on download.

#### Admin Endpoints (Admin JWT)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/pdfs` | Admin JWT | Paginated list (`?page`, `?limit`, `?search`, `?status`) |
| `GET` | `/api/admin/pdfs/stats` | Admin JWT | PDF statistics (total, active) |
| `GET` | `/api/admin/pdfs/:id` | Admin JWT | Single PDF document detail |
| `POST` | `/api/admin/pdfs` | Admin JWT | Create a PDF record with a Google Drive link |
| `PUT` | `/api/admin/pdfs/:id` | Admin JWT | Update metadata & Google Drive link |
| `PATCH` | `/api/admin/pdfs/:id/status` | Admin JWT | Enable/Disable the document |
| `PUT` | `/api/admin/pdfs/reorder` | Admin JWT | Batch reorder documents via Prisma `$transaction` |
| `DELETE` | `/api/admin/pdfs/:id` | Admin JWT | Delete document record |

### Create / Update Payload (JSON)

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `title` | string | Yes | Document title |
| `fileUrl` | string | Yes | Public Google Drive share link (`drive.google.com` or `docs.google.com`) |
| `description` | string | No | Optional description |
| `displayOrder` | integer | No | Sort order (auto-incremented if omitted) |
| `isActive` | boolean | No | Defaults to `true` |

No file is uploaded to the server or Cloudinary — only the Google Drive URL is stored. On download, the service converts the share link into a direct `https://drive.google.com/uc?export=download&id=<FILE_ID>` link that forces a download.

### Activity Audit Logging

| Action | Triggered By |
| :--- | :--- |
| `PDF_DOCUMENT_CREATE` | `POST /api/admin/pdfs` |
| `PDF_DOCUMENT_UPDATE` | `PUT /api/admin/pdfs/:id` |
| `PDF_DOCUMENT_ENABLE` | `PATCH /api/admin/pdfs/:id/status` (`isActive: true`) |
| `PDF_DOCUMENT_DISABLE` | `PATCH /api/admin/pdfs/:id/status` (`isActive: false`) |
| `PDF_DOCUMENT_REORDER` | `PUT /api/admin/pdfs/reorder` |
| `PDF_DOCUMENT_DELETE` | `DELETE /api/admin/pdfs/:id` |

---

## 👥 Staff Directory Module

Manage staff members with a Cloudinary profile image, displayed on the site exactly like the Leadership section — backed by a dedicated standalone `Staff` model (no branch association).

### Endpoints

#### Public Endpoint (no auth)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/staff` | Public | Active staff members ordered by `displayOrder` ASC |

#### Admin Endpoints (Admin JWT)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/staff` | Admin JWT | Paginated list (`?page`, `?limit`, `?search`, `?status`) |
| `GET` | `/api/admin/staff/:id` | Admin JWT | Single staff member detail |
| `POST` | `/api/admin/staff` | Admin JWT | Create staff member (multipart: image + name + role) |
| `PUT` | `/api/admin/staff/:id` | Admin JWT | Update metadata & optionally replace image (Cloudinary auto-cleanup) |
| `PATCH` | `/api/admin/staff/:id/status` | Admin JWT | Enable/Disable the member |
| `PUT` | `/api/admin/staff/reorder` | Admin JWT | Batch reorder via Prisma `$transaction` |
| `DELETE` | `/api/admin/staff/:id` | Admin JWT | Delete member & Cloudinary image asset |

### Create / Update Payload (multipart/form-data)

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `file` | binary | Yes (POST) / optional (PUT) | Profile image (uploaded to Cloudinary `staff` folder) |
| `name` | text | Yes | Staff member name |
| `role` | text | Yes | Job title / role |
| `displayOrder` | integer | No | Sort order (auto-incremented if omitted) |
| `isActive` | boolean | No | Defaults to `true` |

Images are stored in the Cloudinary `sevenstar/staff` folder. Replacing an image and deleting a member both auto-clean the previous Cloudinary asset.

### Activity Audit Logging

| Action | Triggered By |
| :--- | :--- |
| `STAFF_CREATE` | `POST /api/admin/staff` |
| `STAFF_UPDATE` | `PUT /api/admin/staff/:id` |
| `STAFF_ENABLE` | `PATCH /api/admin/staff/:id/status` (`isActive: true`) |
| `STAFF_DISABLE` | `PATCH /api/admin/staff/:id/status` (`isActive: false`) |
| `STAFF_REORDER` | `PUT /api/admin/staff/reorder` |
| `STAFF_DELETE` | `DELETE /api/admin/staff/:id` |

---

## 📬 Enterprise Communication Module

A reusable communication architecture serving Newsletter Subscriptions and Contact Form submissions. Future modules (quote requests, career applications, feedback forms, complaint forms) can reuse this identical architecture.

### Newsletter Endpoints

#### Public Newsletter Endpoints
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/newsletter/subscribe` | Public | Subscribe or re-subscribe an email address |
| `POST` | `/api/newsletter/unsubscribe` | Public | Unsubscribe using the token from the email footer |
| `GET` | `/api/newsletter/verify?token=<uuid>` | Public | Verify token validity and check subscription status |

#### Admin Newsletter Endpoints
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/newsletter` | Admin JWT | Paginated list of subscribers (`?page`, `?limit`, `?search`, `?status`) |
| `GET` | `/api/admin/newsletter/stats` | Admin JWT | Newsletter statistics (total, active, unsubscribed, today's count) |
| `GET` | `/api/admin/newsletter/export` | Admin JWT | Download all subscribers as a CSV file |
| `DELETE` | `/api/admin/newsletter/:id` | Admin JWT | Permanently delete a subscriber record |

### Newsletter Business Rules

- **Re-subscribe**: If an unsubscribed email re-subscribes, it receives a fresh `unsubscribeToken` and the `subscribedAt` timestamp is refreshed.
- **Duplicate Guard**: Active subscribers attempting to subscribe again receive a `409 Conflict`.
- **Rate Limit**: 10 requests/hour per IP (`RATE_LIMIT_PRESETS.newsletter`).
- **Token Security**: The `unsubscribeToken` (UUID) is never exposed in the subscribe or list responses.
- **CSV Export**: Returns a plain `text/csv` response with `Content-Disposition: attachment` for direct download.

### Newsletter Query Parameters

| Param | Type | Example | Description |
| :--- | :--- | :--- | :--- |
| `page` | number | `1` | Page number |
| `limit` | number | `10` | Results per page (max 100) |
| `search` | string | `john@` | Filter by email (case-insensitive) |
| `status` | enum | `subscribed` \| `unsubscribed` \| `all` | Filter by subscription status |

---

### Contact Endpoints

#### Public Contact Endpoints
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/contact` | Public | Submit a contact enquiry form |

#### Admin Contact Endpoints
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/contact` | Admin JWT | Paginated list of submissions (full filter support) |
| `GET` | `/api/admin/contact/stats` | Admin JWT | Contact statistics (total, new, read, archived, top sector) |
| `GET` | `/api/admin/contact/:id` | Admin JWT | Single submission detail (auto-marks NEW → READ) |
| `PATCH` | `/api/admin/contact/:id` | Admin JWT | Manually update submission status |
| `PATCH` | `/api/admin/contact/bulk-status` | Admin JWT | Bulk update status for multiple submissions |
| `DELETE` | `/api/admin/contact/:id` | Admin JWT | Permanently delete a contact submission |

### Contact Business Rules

- **Rate Limit**: 5 requests/hour per IP (`RATE_LIMIT_PRESETS.contact`).
- **Auto-Read**: When an admin opens a `NEW` submission via `GET /api/admin/contact/:id`, it is automatically marked as `READ` and the state change is activity-logged.
- **Bulk Operations**: `PATCH /api/admin/contact/bulk-status` accepts an array of UUIDs and applies a status atomically via `updateMany`.
- **Status Flow**: `NEW` → `READ` → `ARCHIVED` (manual or bulk).

### Contact Query Parameters

| Param | Type | Example | Description |
| :--- | :--- | :--- | :--- |
| `page` | number | `1` | Page number |
| `limit` | number | `10` | Results per page (max 100) |
| `search` | string | `John` | Search by name, email, phone, or details |
| `sector` | enum | `BANKING` | Filter by contact sector |
| `status` | enum | `NEW` \| `READ` \| `ARCHIVED` \| `all` | Filter by submission status |
| `startDate` | ISO date | `2025-01-01` | Filter submissions from this date |
| `endDate` | ISO date | `2025-12-31` | Filter submissions up to this date |

### Activity Audit Logging (`Communication`)

| Action | Triggered By |
| :--- | :--- |
| `NEWSLETTER_SUBSCRIBE` | `POST /api/newsletter/subscribe` (new subscriber) |
| `NEWSLETTER_RESUBSCRIBE` | `POST /api/newsletter/subscribe` (re-subscribe) |
| `NEWSLETTER_UNSUBSCRIBE` | `POST /api/newsletter/unsubscribe` (via token) |
| `NEWSLETTER_DELETE` | `DELETE /api/admin/newsletter/:id` |
| `NEWSLETTER_EXPORT` | `GET /api/admin/newsletter/export` |
| `CONTACT_SUBMITTED` | `POST /api/contact` |
| `CONTACT_MARKED_READ` | `GET /api/admin/contact/:id` (auto-read on open) |
| `CONTACT_STATUS_UPDATED` | `PATCH /api/admin/contact/:id` |
| `CONTACT_BULK_STATUS_UPDATED` | `PATCH /api/admin/contact/bulk-status` |
| `CONTACT_DELETED` | `DELETE /api/admin/contact/:id` |

### Reusable Communication Architecture

This module is designed for extension. Future communication channels can reuse the same pattern:

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                  REUSABLE COMMUNICATION ARCHITECTURE                       │
├──────────────────────────────────────────────────────────────────────────┤
│ - Public submission endpoint with per-IP rate limiting                    │
│ - Token-based unsubscribe/verify flow (future: email CRM links)          │
│ - Paginated admin list with full search + filter + date range            │
│ - Status lifecycle (NEW → READ → ARCHIVED) with audit log                │
│ - Bulk status update via atomic Prisma updateMany                        │
│ - CSV/JSON export with admin activity logging                            │
│ - Extensible provider interfaces: IEmailProvider, ICrmIntegration, ISms  │
└──────────────────────────────────────────────────────────────────────────┘
```

**Future modules that can reuse this pattern:**
- Quote Request Forms
- Career / Job Applications
- Feedback & Complaint Forms
- Event Registrations

---

## 📊 Enterprise Dashboard & Analytics Module

A dedicated analytics layer that aggregates data from every module in a **single request**. Never calls CRUD APIs internally — all data comes from optimised Prisma aggregate queries via `Promise.all()`.

### Endpoints

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Admin JWT | Full dashboard payload — all sections in one request |
| `GET` | `/api/admin/dashboard/overview` | Admin JWT | Overview counts only (lightweight widget polling) |
| `GET` | `/api/admin/dashboard/charts` | Admin JWT | Time-series chart data (last 12 months / 30 days) |
| `GET` | `/api/admin/dashboard/recent-activity` | Admin JWT | Latest 20 activity logs with admin names (always live) |
| `GET` | `/api/admin/dashboard/system` | Admin JWT | Live DB latency probe + server uptime + environment |
| `GET` | `/api/admin/dashboard/storage` | Admin JWT | Cloudinary usage bytes + tracked image count |

### Full Dashboard Response Shape

```jsonc
{
  "success": true,
  "data": {
    "overview": {
      "clients": { "total": 12, "active": 10, "inactive": 2 },
      "leadership": { "totalLeaders": 3, "activeLeaders": 3, "totalExecutives": 8, "activeExecutives": 7 },
      "branches": { "total": 5, "active": 4, "inactive": 1, "totalStaff": 45, "activeStaff": 42 },
      "gallery": { "totalImages": 120, "totalVideos": 15 },
      "vigilance": { "totalImages": 3, "activeImages": 3 },
      "newsletter": { "totalSubscribers": 450, "activeSubscribers": 420, "unsubscribed": 30, "todaySubscribers": 5 },
      "contact": { "totalSubmissions": 80, "newSubmissions": 12, "readSubmissions": 55, "archivedSubmissions": 13 },
      "social": { "totalPlatforms": 6, "activePlatforms": 6 }
    },
    "charts": {
      "contactsPerMonth": [{ "month": "2025-01", "label": "Jan 2025", "count": 4 }, ...],
      "subscribersPerMonth": [...],
      "galleryUploadsPerMonth": [...],
      "activityPerDay": [{ "date": "2025-01-15", "count": 23 }, ...]
    },
    "recentActivity": {
      "logs": [{ "id": "...", "adminName": "John", "action": "CONTACT_DELETED", "entity": "ContactSubmission", "createdAt": "..." }],
      "totalToday": 12,
      "totalThisWeek": 87
    },
    "systemHealth": {
      "database": { "status": "operational", "latencyMs": 14 },
      "cloudinary": { "status": "operational", "cloudName": "sevenstar" },
      "server": { "uptimeSeconds": 86400, "uptimeFormatted": "1d 0h 0m 0s", "nodeVersion": "v20.11.0", "environment": "production" },
      "application": { "version": "0.1.0", "name": "Seven Star Security Backend" }
    },
    "quickActions": {
      "pendingContacts": 12,
      "inactiveClients": 2,
      "inactiveBranches": 1,
      "inactiveSocialLinks": 0,
      "newsletterExportAvailable": true,
      "activeSubscribersForExport": 420,
      "backupEnabled": true,
      "lastBackupAt": "2025-01-15T03:00:00Z"
    },
    "storage": {
      "cloudinary": { "totalImages": 135, "usedBytes": 524288000, "usedFormatted": "500 MB", "cloudName": "sevenstar" }
    },
    "generatedAt": "2025-01-15T10:30:00Z",
    "cached": false
  }
}
```

### Dashboard Architecture

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                     ENTERPRISE DASHBOARD ARCHITECTURE                         │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                                │
│   Admin Request                                                                │
│        │                                                                       │
│        ▼                                                                       │
│   Route Handler (JWT auth + authorizeAdmin)                                    │
│        │                                                                       │
│        ▼                                                                       │
│   DashboardService.getFullDashboard()                                          │
│        │                                                                       │
│        ├── Cache HIT  ──────────────────────────────► Return cached payload   │
│        │                                                                       │
│        └── Cache MISS ──► Promise.all([                                        │
│                               _buildOverview(),        ◄─ DashboardRepository │
│                               _buildCharts(),          ◄─ DashboardRepository │
│                               _buildRecentActivity(),  ◄─ DashboardRepository │
│                               _buildSystemHealth(),    ◄─ DB probe + process  │
│                               _buildQuickActions(),    ◄─ DashboardRepository │
│                               _buildStorage(),         ◄─ DB + Cloudinary API │
│                           ])                                                   │
│                                │                                               │
│                                ▼                                               │
│                          Cache.set(60s TTL)                                    │
│                                │                                               │
│                                ▼                                               │
│                         Return payload                                         │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Caching Strategy

| Section | Cached? | TTL | Reason |
| :--- | :--- | :--- | :--- |
| Overview | ✅ Yes | 60s | Aggregate counts — tolerate 60s staleness |
| Charts | ✅ Yes | 60s | Time-series data — expensive queries |
| Quick Actions | ✅ Yes | 60s | Counts only — tolerate slight staleness |
| Storage | ✅ Yes | 60s | Cloudinary API is slow — must cache |
| Recent Activity | ❌ No | — | Must always be live — admins track real-time actions |
| System Health | ❌ No | — | Must always probe real system state |

**Redis-ready**: The `ICacheProvider` interface allows dropping in Redis without changing `DashboardService`. Steps to upgrade:
1. Create `src/lib/redis-cache.ts` implementing `ICacheProvider`
2. In `src/lib/dashboard-cache.ts`, replace `new MemoryCache()` with `new RedisCache(process.env.REDIS_URL)`

### Performance Optimisations

- **`Promise.all()` everywhere**: All 6 dashboard sections, and all ~24 sub-queries within the overview, run concurrently — no sequential waterfalls.
- **`prisma.$queryRaw` for charts**: PostgreSQL `DATE_TRUNC('month', ...)` + `GROUP BY` instead of fetching rows and grouping in JS.
- **`COUNT(*)` for all totals**: No `findMany` + `.length` anti-patterns anywhere.
- **Gap-fill in TypeScript**: Months/days with zero records are filled in the repository's `_fillMonthlyGaps` / `_fillDailyGaps` helpers — frontend always receives a complete series.
- **Indexes**: All group-by and filter columns (`createdAt`, `status`, `isActive`, `type`) are indexed in `schema.prisma`.
- **No N+1**: `recentActivity` uses a single Prisma `include` for admin names — not N separate admin lookups.

### How Future Modules Appear Automatically

When a new module is added (e.g., Awards, Events), simply:

1. **Add a `count()` to `getOverview()`** — the new model appears in the overview section automatically.
2. **Add a `_monthlyXxx()` method** and include it in `getCharts()` — the new time-series appears without touching the route.
3. **Add a quick-action count** in `getQuickActions()` — the admin badge count appears automatically.

The dashboard never needs to know about module-specific business logic — only aggregate counts.

### Analytics Repository — Query Types Used

| Query Type | Usage |
| :--- | :--- |
| `prisma.model.count()` | All overview counts, quick action counts |
| `prisma.model.count({ where: {...} })` | Filtered counts (active, status, type) |
| `prisma.$queryRaw` with `DATE_TRUNC` | Monthly and daily chart time-series |
| `prisma.activityLog.findMany({ include })` | Recent activity with JOIN to admin name |
| `prisma.backupConfig.findFirst` | Backup status check |
| `cloudinary.api.usage()` | Cloudinary storage bytes |
| `prisma.$queryRaw\`SELECT 1\`` | Database latency probe |

---

## ⚙️ Enterprise Infrastructure Module

Manages system settings, automatic backups, cron scheduling, maintenance mode, and feature flags. All endpoints are Admin JWT-protected.

### Database Models

| Model | Table | Purpose |
| :--- | :--- | :--- |
| `SystemSetting` | `system_settings` | Key-value store with typed values and categories |
| `BackupConfig` | `backup_configs` | Backup schedule configuration (singleton) |
| `BackupLog` | `backup_logs` | Individual backup job records (manual & scheduled) |

### Enums Added

| Enum | Values |
| :--- | :--- |
| `SettingType` | `STRING`, `NUMBER`, `BOOLEAN`, `JSON` |
| `BackupType` | `MANUAL`, `SCHEDULED` |
| `BackupDestination` | `LOCAL`, `S3`, `FTP` |

### Settings Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/settings` | All settings grouped by category |
| `GET` | `/api/admin/settings/:key` | Single setting by key |
| `PUT` | `/api/admin/settings/:key` | Update setting value (validated by type) |

**Setting Categories**: `general`, `seo`, `security`, `maintenance`, `backup`, `storage`, `company`, `smtp`, `api_keys`

**Default Settings**: `site_title`, `site_description`, `company_name`, `company_email`, `company_phone`, `maintenance_mode`, `maintenance_message`, `feature_flags`, `backup_retention_days`, `max_upload_size_mb`

### Backup Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/backups` | List backup job history |
| `GET` | `/api/admin/backups/:id` | Single backup job detail |
| `POST` | `/api/admin/backups/manual` | Trigger manual backup immediately |
| `GET` | `/api/admin/backups/schedule` | Get current schedule configuration |
| `POST` | `/api/admin/backups/schedule` | Create or update schedule (HOURLY/DAILY/WEEKLY/MONTHLY) |
| `PATCH` | `/api/admin/backups/:id/status` | Enable or disable the schedule (uses schedule ID) |
| `DELETE` | `/api/admin/backups/:id` | Delete a backup job record |

**Business Rules**:
- Only one active backup schedule at a time
- Manual backup always available
- Concurrent backup guard (prevents running two backups at once)
- Backup history retained for audit

### System Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/system/maintenance` | Get current maintenance status |
| `PATCH` | `/api/admin/system/maintenance` | Enable/disable maintenance mode with optional message |
| `GET` | `/api/admin/system/features` | Get all feature flags |
| `PATCH` | `/api/admin/system/features` | Toggle individual feature flags |
| `GET` | `/api/admin/system/info` | System information (node, DB, Cloudinary, uptime) |

### Maintenance Middleware

The maintenance guard runs in the root Next.js middleware (`src/middleware.ts`) as the first check:

```text
Request → maintenanceGuard() → if enabled & public API → 503 Service Unavailable
                              → if admin API or disabled → pass through
```

- Public API routes return `503 Service Unavailable` during maintenance
- Admin API routes (`/api/admin/*`) always bypass maintenance
- Maintenance state is stored in `SystemSetting.maintenance_mode` (boolean) and `SystemSetting.maintenance_message` (string)

### Feature Flags

Feature flags are stored as a JSON document in `SystemSetting.feature_flags`. Default flags:

```json
{
  "newsletter": true, "gallery": true, "branches": true,
  "leadership": true, "executive": true, "vigilance": true,
  "socialMedia": true, "contact": true
}
```

Flags can be toggled individually via `PATCH /api/admin/system/features` — only supplied keys are updated (partial merge).

### Scheduler Architecture (`src/services/scheduler.service.ts`)

```text
┌──────────────────────────────────────────────────────────────────┐
│                       SCHEDULER SERVICE                           │
├──────────────────────────────────────────────────────────────────┤
│  node-cron powered                                                │
│                                                                   │
│  initialize() → checks BACKUP_CRON env var or DB config           │
│  startSchedule(freq) → registers cron task                        │
│  stopSchedule()     → stops & removes task                        │
│                                                                   │
│  Frequency → Cron Expression Mapping:                             │
│    HOURLY  → "0 * * * *"                                          │
│    DAILY   → "0 3 * * *"   (3 AM)                                 │
│    WEEKLY  → "0 3 * * 0"   (Sunday 3 AM)                          │
│    MONTHLY → "0 3 1 * *"   (1st 3 AM)                             │
└──────────────────────────────────────────────────────────────────┘
```

### Backup Flow

```text
Manual Trigger (/api/admin/backups/manual)
  └─ BackupService.triggerManualBackup()
       ├─ Check no backup is already RUNNING (409 if so)
       ├─ BackupRepository.createJob({ type: "MANUAL", status: "RUNNING" })
       ├─ getBackupProvider(destination).execute()
       ├─ BackupRepository.updateJobStatus(id, "SUCCESS" | "FAILED")
       └─ Activity log: BACKUP_CREATED / BACKUP_FAILED

Scheduled (node-cron tick)
  └─ BackupService.executeScheduledBackup()
       ├─ Check config.isEnabled (skip if disabled)
       ├─ BackupRepository.createJob({ type: "SCHEDULED", ... })
       ├─ getBackupProvider(destination).execute()
       ├─ BackupRepository.updateJobStatus(id, result)
       └─ Activity log: BACKUP_COMPLETED / BACKUP_FAILED
```

### Backup Provider Architecture (`src/interfaces/backup-provider.interface.ts`)

```typescript
interface IBackupProvider {
  readonly name: string;
  execute(backupId: string): Promise<BackupResult>;
  validate(): Promise<boolean>;
}
```

| Provider | Status |
| :--- | :--- |
| `LocalBackupProvider` | ✅ Implemented (no-op — ready for pg_dump) |
| `S3BackupProvider` | 🔜 Interface ready, not yet implemented |
| `FTPBackupProvider` | 🔜 Interface ready, not yet implemented |

To add a new provider: implement `IBackupProvider`, add a case in `getBackupProvider()`, and the backup service uses it automatically.

### Activity Audit Logging

| Action | Triggered By |
| :--- | :--- |
| `SETTINGS_UPDATE` | `PUT /api/admin/settings/:key` |
| `BACKUP_CREATED` | `POST /api/admin/backups/manual` (success) |
| `BACKUP_FAILED` | `POST /api/admin/backups/manual` or scheduled (failure) |
| `BACKUP_COMPLETED` | Scheduled backup (success) |
| `BACKUP_SCHEDULE_UPDATED` | `POST /api/admin/backups/schedule` or `PATCH .../status` |
| `BACKUP_DELETED` | `DELETE /api/admin/backups/:id` |
| `MAINTENANCE_ENABLED` | `PATCH /api/admin/system/maintenance` (`enabled: true`) |
| `MAINTENANCE_DISABLED` | `PATCH /api/admin/system/maintenance` (`enabled: false`) |
| `FEATURE_FLAGS_UPDATED` | `PATCH /api/admin/system/features` |

### Infrastructure Architecture

```text
┌──────────────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE ARCHITECTURE                        │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Settings              Backups              System                    │
│  ────────              ───────              ──────                    │
│  SettingsService       BackupService        MaintenanceService        │
│       │                     │                     │                   │
│       ▼                     ▼                     ▼                   │
│  SettingsRepository   BackupRepository     SettingsRepository         │
│       │                     │                     │                   │
│       ▼                     ▼                     ▼                   │
│  SystemSetting        BackupConfig         SystemSetting              │
│                       BackupLog            (maintenance_mode,         │
│                                             feature_flags)            │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐  │
│  │                   SCHEDULER SERVICE                              │  │
│  │  node-cron tasks → BackupService.executeScheduledBackup()       │  │
│  │  startSchedule / stopSchedule controlled by BackupConfig        │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐  │
│  │                MAINTENANCE MIDDLEWARE                            │  │
│  │  Root middleware → maintenanceGuard() → 503 for public APIs    │  │
│  │  Bypasses admin routes (/api/admin/*)                           │  │
│  └─────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
```

### How to Add New Infrastructure Services

1. **New Setting**: Add a `SystemSetting` row via seed or the API. It immediately appears in `GET /api/admin/settings` grouped by category.
2. **New Backup Provider**: Implement `IBackupProvider`, add to `getBackupProvider()` switch. The `BackupService` calls it automatically.
3. **New Feature Flag**: Toggle it via `PATCH /api/admin/system/features` — no code changes needed.
4. **New Scheduled Task**: Add a method to `SchedulerService` using `registerTask()`. The scheduler manages lifecycle.

---

## 🔐 Enterprise Security Center Module

Monitors the entire backend — audit trails, login history, security events, health checks, and rate limit analytics. This is a **monitoring module**, not business CRUD.

### Database Models

| Model | Table | Purpose |
| :--- | :--- | :--- |
| `ActivityLog` | `activity_logs` | Full audit trail of every admin action (extended with `module` field) |
| `LoginHistory` | `login_history` | Every login attempt — success and failure |
| `SecurityEvent` | `security_events` | Security-relevant events with severity levels |
| `HealthCheck` | `health_checks` | Historical health check results per service |

### Enums Added

| Enum | Values |
| :--- | :--- |
| `LoginStatus` | `SUCCESS`, `FAILED` |
| `EventSeverity` | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| `ServiceStatus` | `UP`, `DEGRADED`, `DOWN` |

### Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/security/audit` | Paginated audit logs with search, module, action, date filters |
| `GET` | `/api/admin/security/audit/:id` | Single audit log entry detail |
| `GET` | `/api/admin/security/logins` | Login history with status, search, date filters |
| `GET` | `/api/admin/security/events` | Security events with severity, type, resolved, date filters |
| `PATCH` | `/api/admin/security/events/:id/resolve` | Mark a security event as resolved |
| `GET` | `/api/admin/security/health` | Run and return health checks for all services |
| `GET` | `/api/admin/security/dashboard` | Security dashboard — failed logins, critical events, system resources |
| `GET` | `/api/admin/security/rate-limit` | Rate limit analytics — blocked IPs, requests today |

### Automatically Logged Events

| Event | Source | Trigger |
| :--- | :--- | :--- |
| `LOGIN` | `AuthService` | Successful admin login |
| `FAILED_LOGIN` | `AuthService` | Failed login attempt |
| `LOGOUT` | `AuthService` | Admin logout |
| `TOKEN_REFRESH` | `AuthService` | JWT token refresh |
| `PASSWORD_CHANGE` | `AuthService` | Password changed |
| `RATE_LIMIT_EXCEEDED` | `RateLimiter` | Rate limit triggered (fire-and-forget) |
| `MAINTENANCE_ENABLED` | `MaintenanceService` | Maintenance mode turned on (HIGH severity) |
| `SETTING_CHANGED` | `SettingsService` | Security-related setting updated |
| All CRUD operations | Business services | Every create/update/delete across all modules |

### Audit Middleware Architecture

```text
src/middleware/audit.middleware.ts
  ├── detectModule(pathname) → maps URL prefix to module name
  └── writeAuditLog(params)  → writes to ActivityLog via SecurityRepository

Each service (Branch, Client, etc.) calls writeAuditLog() after successful operations.
Login history is written inline in AuthService during login → SecurityRepository.createLoginHistory().
Rate limit events are created via fire-and-forget dynamic import when TooManyRequestsError is thrown.
```

### Health Check Flow

```text
GET /api/admin/security/health
  └─ SecurityService.runHealthChecks()
       ├── _checkDatabase()   → prisma.$queryRaw\`SELECT 1\` + latency check
       ├── _checkCloudinary() → env var verification
       ├── _checkScheduler()  → SchedulerService.isRunning()
       ├── _checkMemory()     → os.freemem() / os.totalmem()
       ├── _checkCpu()        → os.cpus() idle/tick calculation
       └── _checkDisk()       → platform-dependent (N/A on Windows)

Results stored → HealthCheck table (3 service checks: database, cloudinary, scheduler)
Returned as HealthSummary with UP/DEGRADED/DOWN per service + ResourceCheck objects
```

### Security Dashboard

```text
GET /api/admin/security/dashboard
  └─ SecurityService.getDashboard()
       ├── Failed logins today & total
       ├── Successful logins today
       ├── Critical events (unresolved & total)
       ├── Database status & latency
       ├── Cloudinary configuration status
       ├── Memory usage (percent, used, total)
       ├── CPU usage (percent)
       └── Recent 5 unresolved security events
```

### Rate Limit Analytics

```text
GET /api/admin/security/rate-limit
  └─ SecurityService.getRateLimitAnalytics()
       ├── Blocked IP count (from security events of type RATE_LIMIT)
       ├── Requests today (filtered by createdAt >= today)
       └── Last blocked event timestamp
```

### Monitoring Architecture

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                       SECURITY CENTER ARCHITECTURE                        │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│   AuthService ──────────────────► LoginHistory (DB)                      │
│       │                            │                                      │
│       ├── LOGIN / FAILED_LOGIN     └── SecurityService.queryLoginHistory │
│       └── ActivityLog (DB)                                               │
│                                                                           │
│   RateLimiter ───────────────────► SecurityEvent (DB)                    │
│       │                            │                                      │
│       └── RATE_LIMIT_EXCEEDED      ├── SecurityService.queryEvents()      │
│                                    └── SecurityService.getDashboard()     │
│   Business Services ─────────────► ActivityLog (DB)                       │
│       │                            │                                      │
│       └── CRUD actions             └── SecurityService.queryAuditLogs()   │
│                                                                           │
│   HealthService ─────────────────► HealthCheck (DB) + return live        │
│       │                                                                   │
│       ├── DB probe (SELECT 1)                                            │
│       ├── Cloudinary (env check)                                         │
│       ├── Scheduler (isRunning)                                          │
│       ├── Memory (os.freemem)                                            │
│       ├── CPU (os.cpus)                                                  │
│       └── Disk (N/A)                                                     │
│                                                                           │
└──────────────────────────────────────────────────────────────────────────┘
```

### Future Integration Points

| Integration | Interface | Status |
| :--- | :--- | :--- |
| **Prometheus** | Health check metrics could expose Prometheus-format `/metrics` endpoint | 🔜 Future |
| **Grafana** | Dashboard data structure ready for Grafana datasource | 🔜 Future |
| **Sentry** | Security events can be forwarded to Sentry for alerting | 🔜 Future |
| **OpenTelemetry** | Health check spans could integrate with OpenTelemetry SDK | 🔜 Future |
| **SIEM** | ActivityLog entries formatted for SIEM ingestion (JSON, syslog) | 🔜 Future |
| **Redis** | Rate limit store can swap from in-memory Map to Redis | 🔜 Future |

**To integrate with Prometheus**: Add a `GET /api/metrics` route that exports dashboard stats as Prometheus gauge/counter metrics. The `SecurityService.getDashboard()` already returns all required values.

**To integrate with SIEM**: The `writeAuditLog()` function already structures data with action, entity, module, IP, user agent — ready for syslog forwarding or webhook callout.

