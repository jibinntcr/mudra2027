# Mudra Publications (`mudra2027`) — Complete Developer Handover Guide

## 1. Live Production & Hosting (Vercel)
- **Production URL**: https://mudra2027.vercel.app
- **Key Routes**:
  - Public Home: https://mudra2027.vercel.app/
  - Login (1-Click + ID/Password): https://mudra2027.vercel.app/login
  - Digital Library (22 Categories, 272 Documents): https://mudra2027.vercel.app/library
  - Bilingual & Case/Order ID Search: https://mudra2027.vercel.app/library/search
  - Exclusive 100-Question Layman & Scribe Model Exam Quiz: https://mudra2027.vercel.app/quiz/model-exam
  - Live Multiplayer Quiz Arena: https://mudra2027.vercel.app/quiz
  - Admin Console (Users, Categories, Documents, Quizzes, Live Host): https://mudra2027.vercel.app/admin
- **Hosting Platform**: Vercel (Auto-deploys on push to `main` branch)
  - **Vercel Project Name**: `mudra2027` (`jibin-ns-projects/mudra2027`)
  - **Vercel Project ID**: `prj_ntxB97eg9mR5hqRaEI4EPfkw3xuz`
  - **Vercel Org / Team ID**: `team_W8EIZeoEGBkEJ1KEVgGt3IBN`

---

## 2. Git Repository
- **GitHub Repository URL (HTTPS)**: https://github.com/jibinntcr/mudra2027
- **GitHub Repository URL (SSH)**: `git@github.com:jibinntcr/mudra2027.git`
- **Production Branch**: `main`
- **Clone & Run Commands**:
  ```bash
  git clone https://github.com/jibinntcr/mudra2027.git
  cd mudra2027
  cp .env.example .env.local
  npm install
  npm run dev
  ```

---

## 3. Application Login IDs & Passwords (Verified Live)

| Role | Login ID | Password | Access Level & Notes |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin.mudra` | `MudraAdmin@2026!` | Full access to `/admin`, `/library`, `/quiz`, user management, document uploads, and live quiz hosting |
| **Reader** | `reader.kerala` | `MudraReader@2026!` | Full reader access to `/library`, bilingual search, PDF viewer/downloads, and quizzes |
| **First-Login Test Reader** | `newreader.mudra` | `TempPass@2026!` | Forces `/change-password` flow on sign-in (`mustChangePassword: true`) |

> **Note on Quick Testing Mode**: `/login` currently includes **1-Click Instant Access** cards (`quickLogin: true` in `src/app/api/auth/login/route.ts` and `src/app/(public)/login/page.tsx`) for easy testing. Before closing public access for paid subscribers, disable the `isQuickLogin` branch in `src/app/api/auth/login/route.ts` and set `showManualForm` as the only form on `/login`, and rotate `JWT_SECRET` + default passwords.

---

## 4. Live Quiz Room Codes (Pre-Seeded for Testing)
- `MOD100` — Kerala Document Writers' Licence Exam (100 Model Questions Layman Guide)
- `REG022` — Paper 022: Indian Registration Act (100 MCQs Final Answer Key)
- `AAD100` — Aadharam Ezhuthu (Deed Writing) 100 MCQs Full Exam
- `LIVE01` / `MUD207` — Kerala Registration & Stamp Act Mastery Quiz

---

## 5. Tech Stack & Backend Architecture
- **Framework**: Next.js `15.5.14` (App Router, Server Components + Route Handlers), React `19`, TypeScript `5.6`, Tailwind CSS `3.4`
- **Authentication**:
  - `jose` (`HS256` signed HTTP-only cookie `mudra_session`, 8-hour TTL `28800s`) + `bcryptjs` (cost factor 12)
  - Server-side session tracking & instant revocation via `sessions` collection + `sessionVersion` counter (`src/features/auth/session.ts`)
  - Brute-force login rate limiting (`src/features/auth/rate-limit.ts`)
- **Database Architecture (Dual MongoDB + Serverless Snapshot Fallback)**:
  - **Primary Driver**: Official `mongodb` Node driver (`v6.11`) connecting via `MONGODB_URI` (`src/lib/db/client.ts`).
  - **Collections**:
    `users`, `sessions`, `rate_limits`, `categories` (22 categories), `documents` (272 documents), `import_logs`, `quizzes` (9 quizzes), `quiz_versions`, `quiz_rooms` (5 rooms), `quiz_participants`, `quiz_submissions`, `quiz_attempts`.
  - **Serverless Fallback**: When deployed to Vercel without an external MongoDB Atlas URI configured, `getCollections()` automatically falls back to `src/lib/db/memory-store.ts`, hydrated from `src/lib/db/seed-snapshot.json` (which contains all 22 categories, 272 `mudra30` documents, users, and quizzes).
  - **To Connect Production MongoDB Atlas**: Create a MongoDB Atlas cluster, add `MONGODB_URI`, `MONGODB_DB_NAME=mudra_publications`, and a strong `JWT_SECRET` in **Vercel Dashboard → Project Settings → Environment Variables**, then run `npm run db:setup && npx tsx scripts/import/migrate-mudra30.ts` against the Atlas URI.
- **PDF Storage & Streaming Delivery**:
  - All 272 authentic PDFs and clean unbranded `.docx`/`.pmd`/`.xlsx` PDF conversions are stored in `public/mudra30_pdfs/` and hydrated on demand via `src/lib/storage/pdf-hydration.ts` into `PRIVATE_STORAGE_ROOT` (`./private_storage` locally or `/tmp/mudra_private_storage` on Vercel).
  - Authenticated byte-range streaming (`HTTP 206 Partial Content`) is served by `src/app/api/documents/[docId]/pdf/route.ts` into the dual-mode Mudra PDF Reader (`Canvas PDF.js` + `Standard PDF View`).

---

## 6. Environment Variables (`.env.local` / Vercel Environment)

```env
# MongoDB Configuration (Use MongoDB Atlas mongodb+srv://... in production for persistent writes)
MONGODB_URI=mongodb://127.0.0.1:27017/mudra_publications
MONGODB_DB_NAME=mudra_publications

# Authentication & Session Security (Rotate in production!)
JWT_SECRET=mudra-publications-super-secret-jwt-key-2026-kerala-registration-library
SESSION_COOKIE_NAME=mudra_session
SESSION_MAX_AGE_SECONDS=28800

# Private Object Storage
STORAGE_PROVIDER=local
PRIVATE_STORAGE_ROOT=./private_storage

# Default Bootstrap Accounts (used by scripts/db/schema-migration.ts)
DEFAULT_ADMIN_LOGIN_ID=admin.mudra
DEFAULT_ADMIN_PASSWORD=MudraAdmin@2026!
DEFAULT_READER_LOGIN_ID=reader.kerala
DEFAULT_READER_PASSWORD=MudraReader@2026!
```

---

## 7. Key Backend API Endpoints & Scripts

### API Routes (`src/app/api/`)
- **Auth**: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/change-password`
- **Library & Search**: `GET /api/categories`, `GET /api/search?q=...&category=...&year=...`, `GET /api/documents/[docId]/pdf` (HTTP 206 byte-range), `GET /api/documents/[docId]/download`, `GET /api/documents/[docId]/thumbnail`
- **Quiz**: `GET /api/quiz/catalog`, `POST /api/quiz/rooms/[roomCode]/join`, `GET|POST /api/quiz/rooms/[roomCode]/state`, `POST /api/quiz/rooms/[roomCode]/answer`, `POST /api/quiz/self-paced`, `GET|POST /api/quiz/self-paced/[attemptId]`, `GET /api/quiz/history`
- **Admin**: `/api/admin/users`, `/api/admin/categories`, `/api/admin/documents`, `/api/admin/import`, `/api/admin/quizzes`, `/api/admin/quizzes/import`, `/api/admin/quizzes/rooms`, `/api/admin/quizzes/rooms/[roomCode]/export`

### Maintenance & Migration Scripts
- `npm run db:setup` — Creates all MongoDB unique/compound indexes and Atlas Search index (`scripts/db/setup-indexes.ts`)
- `npm run db:migrate` — Bootstraps collections and default admin/reader accounts (`scripts/db/schema-migration.ts`)
- `npx tsx scripts/import/migrate-mudra30.ts` — Wipes & re-imports the 22-category, 272-document `mudra30` archive and updates `src/lib/db/seed-snapshot.json`
- `npm run verify` / `npm run verify:quiz` — Runs automated end-to-end verification tests
