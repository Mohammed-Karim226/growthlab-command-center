# GrowthLab Command Center — Architecture

## Overview

GrowthLab Command Center is a full-stack SaaS dashboard built on **Next.js 15 App Router**. It serves two audiences:

- **Admin users** — manage clients, subscriptions, payments, YouTube lead discovery, and outreach pipelines
- **Client users** — view their own reports and connected accounts

---

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5 (strict mode) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| API | tRPC v11 (end-to-end type-safe) |
| Server State | TanStack Query v5 (via tRPC) |
| Database | MySQL via Drizzle ORM |
| Auth | JWT (jose) + session cookie |
| AI | Forge API (OpenAI-compatible) |
| Storage | S3 via Forge presigned URLs |
| Testing | Vitest |
| Validation | Zod |

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Browser / Client                     │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │           Next.js App Router (Client)            │  │
│  │  src/app/admin/*   src/app/client/*              │  │
│  │  src/pages/admin/* src/pages/client/*            │  │
│  │  src/components/   src/hooks/   src/trpc/        │  │
│  └────────────────────────┬─────────────────────────┘  │
└───────────────────────────│─────────────────────────────┘
                            │ HTTPS / tRPC batch requests
┌───────────────────────────▼─────────────────────────────┐
│               Next.js Edge Middleware                   │
│         src/middleware.ts  (JWT check, redirect)        │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│              Next.js API Routes (Node.js)               │
│                                                         │
│  /api/trpc/[trpc]   ◄── tRPC fetchRequestHandler       │
│  /api/oauth/callback ◄── OAuth code exchange           │
│  /api/demo-login    ◄── Dev-only demo session          │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │              server/ (tRPC Routers)              │  │
│  │  routers.ts  ── clients, leads, finance, etc.   │  │
│  │  db.ts       ── all DB query functions          │  │
│  │  storage.ts  ── S3 upload/download helpers      │  │
│  │                                                  │  │
│  │  _core/                                         │  │
│  │  ├── trpc.ts     (procedure builders)           │  │
│  │  ├── context.ts  (request context)              │  │
│  │  ├── sdk.ts      (JWT + auth)                   │  │
│  │  ├── env.ts      (typed env vars)               │  │
│  │  ├── cookies.ts  (cookie helpers)               │  │
│  │  ├── llm.ts      (Forge AI calls)               │  │
│  │  ├── dataApi.ts  (external data proxy)          │  │
│  │  ├── imageGeneration.ts                         │  │
│  │  ├── voiceTranscription.ts                      │  │
│  │  ├── map.ts      (Google Maps proxy)            │  │
│  │  ├── notification.ts                            │  │
│  │  └── heartbeat.ts (cron job management)        │  │
│  └──────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│                   Infrastructure                        │
│                                                         │
│   MySQL (drizzle ORM)   S3 (Forge)   Forge AI API      │
└─────────────────────────────────────────────────────────┘
```

---

## Request Lifecycle

```
1. Browser makes request to /admin/dashboard
2. Edge Middleware (src/middleware.ts)
   → Checks JWT cookie → valid? continue : redirect to /api/demo-login
3. Next.js renders page.tsx (Server Component shell)
4. Client Component mounts → useAuth() fires trpc.auth.me.useQuery()
5. tRPC handler: createContext() → sdk.authenticateRequest() → DB lookup
6. User object returned → DashboardLayout renders with correct nav
7. Page-level queries run (trpc.clients.list, etc.)
```

---

## Authentication Flow

```
Login (OAuth)                          Login (Demo)
     │                                      │
     ▼                                      ▼
/api/oauth/callback              /api/demo-login
     │                                      │
     ├── exchangeCodeForToken()             ├── createSessionToken("demo-user")
     ├── getUserInfo()                      │
     ├── upsertUser() → DB                 │
     ▼                                      ▼
sdk.createSessionToken()          Set-Cookie: app_session_id=<JWT>
     │                                      │
     └──────────────┬───────────────────────┘
                    ▼
         Redirect to / → useAuth() → role-based redirect
              admin → /admin/dashboard
              user  → /client/portal
```

---

## Database Schema

13 tables across 4 domains:

**Auth:** `users`

**Client Management:** `clients`, `gmail_accounts`, `managed_accounts`

**Finance:** `plans`, `subscriptions`, `payments`

**Lead Pipeline:** `channel_prospects`, `leads`, `email_drafts`, `lead_status_events`, `monthly_reports`

**Notifications:** `notifications`

---

## Role-Based Access

| Role | Access |
|---|---|
| `admin` | All tRPC procedures (adminProcedure + protectedProcedure) |
| `user` | Own client data only (protectedProcedure with clientId check) |
| Anonymous | `publicProcedure` only (`auth.me`, `plans.list`) |

---

## Shared Code

The `shared/` directory contains code consumed by both client and server:

- `shared/const.ts` — cookie name, timeouts, error messages
- `shared/types.ts` — re-exports DB types + domain enums (LeadStatus, Platform, etc.)
- `shared/_core/errors.ts` — typed HTTP error helpers

Path alias: `@shared/*`

---

## Environment Variables

See `.env.example` for a fully documented list.

Server-only vars (no prefix) are never bundled into the client.
Client-safe vars must be prefixed `NEXT_PUBLIC_`.

---

## Key Architectural Decisions

### Why tRPC?
End-to-end type safety without a separate OpenAPI spec. The `AppRouter` type is shared from `server/routers.ts` to the client via `src/trpc/client.ts`, giving fully-typed API calls with zero codegen.

### Why Drizzle?
Lightweight, type-safe SQL builder. Schemas are plain TypeScript objects — no annotation magic. Migrations are plain SQL files under `drizzle/`.

### Why `src/pages/` alongside `src/app/`?
The App Router `page.tsx` files are thin `"use client"` wrappers that delegate to components in `src/pages/`. This keeps all business-logic-containing components in a testable, framework-agnostic location while still leveraging Next.js routing.

### Why edge middleware for auth?
The JWT check in middleware runs before any React rendering, preventing the flash of admin content on direct URL access. It's a fast, stateless check — no DB call. The full user record is fetched in the tRPC context.
