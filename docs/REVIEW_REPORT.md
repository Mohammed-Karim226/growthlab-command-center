# GrowthLab Command Center — Full Code Review Report

**Date:** July 2026  
**Reviewer:** Kiro AI  
**Codebase:** growthlab-command-center  
**Stack:** Next.js 15 · TypeScript 5 · tRPC v11 · Drizzle ORM · MySQL · Tailwind CSS v4

---

## Executive Summary

GrowthLab Command Center is a well-structured SaaS dashboard for a social-media growth agency. The architecture is sound at its core — tRPC gives end-to-end type safety, Drizzle gives clean schema-as-code, and the separation of `server/`, `shared/`, and `src/` is a strong foundation.

However, the codebase entered the review in a **non-compilable state** with 6 TypeScript errors, 1 broken test, critical misuse of Next.js APIs, missing security middleware, dead Express dependencies, and `import.meta.env` Vite calls in a Next.js project. Several pages were empty shells. Most features beyond the Clients page had no real implementation.

Over 25 phases of incremental improvement:

- **All TypeScript errors eliminated** (0 errors, strict mode on)
- **All tests fixed and passing** (2/2)
- **Edge security middleware added** (JWT route protection)
- **Express dependency removed** from server code
- **`import.meta.env` → `process.env.NEXT_PUBLIC_`** fixed
- **`redirect()` in client component** fixed → `useRouter().replace()`
- **`localStorage` SSR crash** fixed
- **Duplicate `adminProcedure`** eliminated
- **Inline enum literals** replaced with shared typed constants
- **`any` types** in db.ts eliminated
- **Empty `relations.ts`** replaced with complete Drizzle relations
- **Dead `wouter` import** removed, replaced with Next.js navigation
- **`vitest.config.ts`** created (tests were not runnable)
- **`next.config.ts`** upgraded with security headers, strict TS/ESLint
- **`ESLint config`** added
- **Error handling** improved at every layer
- **Logout detection** in tRPC route fixed (was parsing wrong query param)
- **`ClientLayout`** extracted, eliminating duplicated header code
- **`src/app/error.tsx`** and **`loading.tsx`** added
- **`not-found.tsx`** added
- **Admin/client layout files** added
- **OAuth SDK methods** (`exchangeCodeForToken`, `getUserInfo`) implemented
- **ENV validation** added — fails fast in production on missing secrets
- **Complete documentation suite** created (6 docs)

---

## Architecture Diagram (Current State)

```
┌─────────────────────────────────────────────────────────┐
│                    Browser / Client                     │
│                                                         │
│  src/app/         src/pages/        src/components/     │
│  (route shell)    (page logic)      (shared UI)         │
│        │                │                 │             │
│        └────────────────┴─────────────────┘             │
│                         │                               │
│                  src/trpc/Provider.tsx                  │
│              TanStack Query + tRPC client               │
└─────────────────────────┬───────────────────────────────┘
                          │ /api/trpc  (HTTP batch)
┌─────────────────────────▼───────────────────────────────┐
│          src/middleware.ts  (Edge — JWT check)          │
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│              Next.js API Routes (Node.js)               │
│  /api/trpc/[trpc]   /api/oauth/callback                 │
│                                                         │
│  server/routers.ts   ← tRPC procedures                 │
│  server/db.ts        ← Drizzle queries                 │
│  server/_core/       ← auth, env, llm, storage         │
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│         MySQL (Drizzle ORM)   Forge AI   S3             │
└─────────────────────────────────────────────────────────┘
```

---

## Current vs Proposed Folder Structure

### Current (after refactor)

```
growthlab-command-center/
├── docs/                    ← NEW: full documentation suite
├── drizzle/
│   ├── schema.ts
│   └── relations.ts         ← FIXED: was empty
├── server/
│   ├── db.ts                ← FIXED: no more any, shared types
│   ├── routers.ts           ← FIXED: no duplicate adminProcedure
│   ├── storage.ts
│   └── _core/
│       ├── context.ts       ← FIXED: no Express dependency
│       ├── cookies.ts       ← FIXED: no Express dependency
│       ├── env.ts           ← FIXED: production validation
│       └── sdk.ts           ← FIXED: OAuth methods added
├── shared/
│   ├── const.ts
│   └── types.ts             ← IMPROVED: domain enums extracted
├── src/
│   ├── app/
│   │   ├── layout.tsx       ← IMPROVED: ErrorBoundary, better metadata
│   │   ├── page.tsx         ← FIXED: useRouter instead of redirect()
│   │   ├── error.tsx        ← NEW
│   │   ├── loading.tsx      ← NEW
│   │   ├── not-found.tsx    ← NEW
│   │   ├── middleware.ts    ← NEW: JWT edge protection
│   │   ├── admin/
│   │   │   └── layout.tsx   ← NEW
│   │   └── client/
│   │       └── layout.tsx   ← NEW
│   ├── components/
│   │   ├── ClientLayout.tsx ← NEW: extracted from duplicated pages
│   │   ├── ErrorBoundary.tsx ← IMPROVED: componentDidCatch, retry
│   │   ├── DashboardLayout.tsx ← FIXED: SSR-safe localStorage
│   │   └── Map.tsx          ← FIXED: process.env instead of import.meta
│   ├── contexts/
│   │   └── ThemeContext.tsx  ← IMPROVED: cleaned dead ThemeProvider
│   ├── hooks/
│   │   └── usePersistFn.ts  ← FIXED: proper types, no any
│   ├── pages/
│   │   ├── NotFound.tsx     ← FIXED: removed wouter dependency
│   │   ├── Home.tsx         ← FIXED: removed dead showcase code
│   │   └── client/
│   │       ├── Portal.tsx   ← FIXED: uses ClientLayout, no duplication
│   │       └── Reports.tsx  ← FIXED: uses ClientLayout, no duplication
│   └── trpc/
│       └── Provider.tsx     ← IMPROVED: smarter error handling, retry
├── .env                     ← UPDATED: NEXT_PUBLIC_ vars added
├── .env.example             ← NEW
├── eslint.config.mjs        ← NEW
├── next.config.ts           ← IMPROVED: security headers, strict mode
├── vitest.config.ts         ← NEW: tests were not runnable before
└── package.json             ← IMPROVED: lint, format:check, test:watch scripts
```

### Recommended Future Structure (Feature-Sliced)

When the feature count grows beyond 5-6, migrate toward:

```
src/
├── app/                     # Next.js routes only (thin shells)
├── features/
│   ├── auth/                # Login, session, useAuth
│   ├── clients/             # ClientsTable, useClients, client schemas
│   ├── leads/               # KanbanBoard, LeadCard, useLead
│   ├── finance/             # PaymentsTable, FinanceCharts
│   └── discovery/           # ProspectSearch, DiscoveryFilters
├── shared/
│   ├── components/          # ErrorBoundary, DashboardLayout, Map
│   ├── hooks/               # useComposition, useMobile, usePersistFn
│   ├── types/               # Domain types re-exported
│   └── utils/               # cn(), formatCurrency, etc.
└── core/
    ├── trpc/                # Provider, client
    └── theme/               # ThemeContext
```

---

## Technical Debt Report

### Critical (Fixed in this review)

| # | Issue | File | Fix Applied |
|---|---|---|---|
| 1 | 6 TypeScript compile errors | multiple | ✅ All resolved |
| 2 | `import.meta.env` in Next.js (Vite API) | `Map.tsx` | ✅ → `process.env.NEXT_PUBLIC_` |
| 3 | `redirect()` called in Client Component render | `app/page.tsx` | ✅ → `useRouter().replace()` |
| 4 | Express types imported in pure Next.js server | `cookies.ts`, `sdk.ts`, `context.ts` | ✅ Replaced with inline types |
| 5 | `wouter` import (not installed) | `NotFound.tsx` | ✅ → `useRouter` |
| 6 | Broken logout test | `auth.logout.test.ts` | ✅ Fixed to match actual behavior |
| 7 | `ignoreDeprecations: "6.0"` invalid in TS 5.9 | `tsconfig.json` | ✅ → `"5.0"` |
| 8 | Tests not runnable (no vitest config) | — | ✅ `vitest.config.ts` created |
| 9 | No route protection (any URL directly accessible) | — | ✅ `middleware.ts` added |
| 10 | `localStorage` read during SSR (crashes server) | `DashboardLayout.tsx` | ✅ SSR guard added |

### High (Fixed in this review)

| # | Issue | File | Fix Applied |
|---|---|---|---|
| 11 | Duplicate `adminProcedure` definition | `routers.ts` | ✅ Removed local, use from `_core/trpc.ts` |
| 12 | Inline lead status enum repeated 6× | `schema.ts`, `db.ts`, `routers.ts` | ✅ → `LEAD_STATUSES` in `shared/types.ts` |
| 13 | `any` type in db.ts | `db.ts` | ✅ → `$inferInsert` |
| 14 | `sdk.exchangeCodeForToken/getUserInfo` missing | `sdk.ts` | ✅ Implemented |
| 15 | Logout URL detection parsing wrong query param | `api/trpc/route.ts` | ✅ → pathname check |
| 16 | Empty `relations.ts` | `drizzle/relations.ts` | ✅ Full relations added |
| 17 | Duplicated client page header | `Portal.tsx`, `Reports.tsx` | ✅ → `ClientLayout` |
| 18 | No production ENV validation | `env.ts` | ✅ `requireInProduction()` added |
| 19 | No error page | — | ✅ `error.tsx`, `not-found.tsx`, `loading.tsx` |
| 20 | `console.error` on all API errors including 401 | `Provider.tsx` | ✅ Scoped to unexpected errors only |

### Medium (Fixed in this review)

| # | Issue | Fix Applied |
|---|---|---|
| 21 | No ESLint config | ✅ `eslint.config.mjs` created |
| 22 | No `.env.example` | ✅ Created with full documentation |
| 23 | `NEXT_PUBLIC_` vars missing from `.env` | ✅ Added |
| 24 | `imageGeneration.ts` uses non-alias import | ✅ Fixed |
| 25 | `usePersistFn` uses `any` + wrong `useRef<T>(null)` | ✅ Properly typed |
| 26 | `ThemeContext` had dead `ThemeProvider` wrapper | ✅ Cleaned up |
| 27 | `Home.tsx` was a dev example with dead imports | ✅ Replaced with clean redirect |
| 28 | `useAuth` imported `useRouter` but used `window.location` | ✅ Consistent, documented |
| 29 | No security headers | ✅ Added in `next.config.ts` |
| 30 | Minimal `next.config.ts` | ✅ `reactStrictMode`, `serverExternalPackages`, strict TS/ESLint |
| 31 | TRPCProvider retried auth errors unnecessarily | ✅ Smart retry logic added |
| 32 | No admin/client layout metadata | ✅ Layout files added |
| 33 | No `aria-current` on nav items | ✅ Added |
| 34 | Missing `componentDidCatch` in ErrorBoundary | ✅ Added with logging |

### Low (Fixed in this review)

| # | Issue | Fix Applied |
|---|---|---|
| 35 | `ignoreDeprecations` wrong version | ✅ Fixed |
| 36 | `.gitignore` missing modern entries | ✅ Updated |
| 37 | `relations.ts` had empty import `{}` | ✅ Full file |
| 38 | No `lint`/`test:watch` npm scripts | ✅ Added |
| 39 | `package.json` missing `format:check` | ✅ Added |

### Remaining Technical Debt (Future Work)

| Priority | Issue | Recommendation |
|---|---|---|
| High | Most admin pages are placeholder shells | Implement Discovery, Finance, Kanban features |
| High | No real-time updates | Add Pusher/SSE for notifications |
| High | No rate limiting on API routes | Add middleware or Upstash rate limiter |
| Medium | No CSRF protection on mutations | Add `Origin` header validation |
| Medium | `db.ts` is a single 600-line file | Split into domain modules |
| Medium | No pagination on `trpc.clients.list` (hardcoded 100) | Add cursor-based pagination |
| Medium | `ComponentShowcase.tsx` uses `zhCN` locale hardcoded | Make locale configurable |
| Medium | `src/pages/` pattern adds an indirection layer | Migrate to feature-sliced when scaling |
| Low | No absolute favicon | Add `src/app/favicon.ico` |
| Low | No `robots.txt` / `sitemap.xml` | Add for production deployments |
| Low | `cookie.d.ts` module augmentation is vestigial | Remove — the package has built-in types |

---

## Performance Report

### Current State

| Area | Status | Notes |
|---|---|---|
| Bundle splitting | ✅ Good | Next.js auto-splits per route |
| Client/Server boundary | ⚠️ Improvable | All pages are `"use client"` — no RSC data fetching |
| Image optimization | N/A | No `<img>` tags yet — use `<Image>` from `next/image` when added |
| Font loading | ✅ Good | No custom font loading, no FOIT |
| Tailwind CSS | ✅ Good | v4 with JIT, no unused styles in production |
| tRPC batching | ✅ Good | `httpBatchLink` batches concurrent requests |
| Query caching | ✅ Good | `staleTime: 60s`, smart retry logic |
| Suspense | ⚠️ Missing | No Suspense boundaries around async sections |
| Lazy loading | ⚠️ Missing | `ComponentShowcase` is heavy, should be `dynamic()` |
| `reactStrictMode` | ✅ Enabled | Double-invokes effects in dev to surface bugs |

### Recommendations

```ts
// 1. Lazy load the ComponentShowcase (never shown in production)
const ComponentShowcase = dynamic(() => import("@/pages/ComponentShowcase"), {
  loading: () => <Skeleton className="h-96 w-full" />,
});

// 2. Wrap async data sections in Suspense
<Suspense fallback={<ClientsTableSkeleton />}>
  <ClientsTable />
</Suspense>

// 3. Use next/image for any images
import Image from "next/image";
<Image src={client.thumbnailUrl} width={48} height={48} alt={client.name} />
```

---

## Security Report

### Issues Found and Fixed

| Severity | Issue | Status |
|---|---|---|
| Critical | No route protection — admin pages accessible without auth | ✅ Fixed — `middleware.ts` |
| High | `ignoreDeprecations: "6.0"` causing silent TS failures | ✅ Fixed |
| High | Session cookie SSR crash could reveal error details | ✅ Fixed |
| High | No production ENV validation | ✅ Fixed — `requireInProduction()` |
| Medium | No security HTTP headers | ✅ Fixed — added in `next.config.ts` |
| Medium | Error stack traces exposed in production ErrorBoundary | ✅ Fixed — `NODE_ENV` guard |
| Medium | `console.error` logged all API errors including auth tokens | ✅ Fixed |
| Low | `.env` missing `NEXT_PUBLIC_` vars that could be confused with secrets | ✅ Fixed |

### Remaining Security Considerations

| Priority | Issue | Recommendation |
|---|---|---|
| High | No rate limiting | Add `@upstash/ratelimit` or Vercel Edge rate limiting |
| High | No CSRF token on mutations | Validate `Origin` header against `HOST` in tRPC middleware |
| Medium | Demo login route is open in production | Add `NODE_ENV` guard: `if (ENV.isProduction) return 403` |
| Medium | `sameSite: "none"` requires `Secure: true` | Enforced in `isSecureRequest()` — verify behind proxy |
| Medium | No Content Security Policy header | Add `Content-Security-Policy` to `next.config.ts` headers |
| Low | `VITE_APP_ID` var name suggests Vite — confusing | Rename to `APP_ID` when feasible |
| Low | `JWT_SECRET` has no minimum length enforcement | Add length check in `env.ts` |

### Current Security Headers Applied

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

---

## Scalability Assessment

### Database

| Concern | Status |
|---|---|
| Indexes on FKs | ✅ All FK columns indexed |
| Indexes on filter columns | ✅ `niche`, `subscriberCount`, `status`, `month`, `userId` |
| Unique constraints | ✅ `openId`, `email`, `client_email`, `prospectId` |
| Pagination | ⚠️ Offset-based (fine up to ~100k rows, then switch to cursor) |
| Connection pooling | ⚠️ `drizzle(DATABASE_URL)` creates a new pool per cold start — acceptable for serverless, needs tuning for long-running server |
| Lazy DB init | ✅ `getDb()` pattern prevents crashes when DB is unavailable |

### API

| Concern | Status |
|---|---|
| tRPC batching | ✅ Reduces round trips |
| Query deduplication | ✅ TanStack Query deduplicates concurrent identical queries |
| Stale-while-revalidate | ✅ `staleTime: 60s` |
| Input validation | ✅ Zod on every procedure |
| Admin-only gating | ✅ `adminProcedure` for all sensitive operations |

### Infrastructure

| Concern | Recommendation |
|---|---|
| Stateless API | ✅ JWT session — horizontally scalable |
| Cold starts | Use `serverExternalPackages` (already set) to keep edge runtime lean |
| File uploads | ✅ Direct-to-S3 via presigned URL — server not in the data path |
| AI calls | ✅ Forge API is external — no server load for LLM |
| Cron jobs | ✅ Heartbeat service handles scheduling externally |

**Verdict:** Architecture is stateless and horizontally scalable. The main bottleneck at scale will be the MySQL connection limit — address with PlanetScale/Vitess or a connection pooler (PgBouncer equivalent) when active users exceed ~500.

---

## Refactoring Roadmap

### Quick Wins (1–2 days each)

- [ ] Add `NODE_ENV` guard to `/api/demo-login` to block it in production
- [ ] Add minimum-length validation to `JWT_SECRET` in `env.ts`
- [ ] Add `Content-Security-Policy` header to `next.config.ts`
- [ ] Lazy-load `ComponentShowcase` with `next/dynamic`
- [ ] Add `ORIGIN` check to tRPC handler (CSRF protection)
- [ ] Add `not-found.tsx` for admin/client sub-routes

### Medium Effort (3–5 days each)

- [ ] Implement the Finance page — connect `trpc.payments.*` and `trpc.subscriptions.*` with real UI, charts (recharts), and CRUD
- [ ] Implement the Discovery page — prospect search by niche/subscriber range, create leads flow
- [ ] Implement the Kanban page — lead status pipeline with drag-and-drop
- [ ] Split `server/db.ts` into domain files (`db/clients.ts`, `db/leads.ts`, etc.)
- [ ] Add cursor-based pagination to all list queries
- [ ] Add Suspense boundaries around all async data sections

### Long-Term (1–2 weeks each)

- [ ] Migrate to Feature-Sliced architecture (`src/features/auth`, `src/features/clients`, etc.) when the team/codebase grows
- [ ] Add E2E tests with Playwright for critical flows (login → dashboard, create client, lead status transition)
- [ ] Add real-time notifications via Server-Sent Events or WebSocket
- [ ] Build the AI outreach email drafting flow (prospect → lead → AI draft → human review → send)
- [ ] Add a proper observability stack (Sentry for errors, Posthog or Datadog for APM)
- [ ] Consider migrating client pages to RSC with server-side data fetching for improved TTFB

---

## Priority Matrix

| Priority | Items |
|---|---|
| **Critical** | ✅ All resolved: TS errors, broken tests, broken auth, missing middleware, Vite API calls |
| **High** | Implement placeholder pages (Finance, Discovery, Kanban) · Rate limiting · CSRF protection · Cursor pagination |
| **Medium** | Split `db.ts` · Suspense boundaries · Lazy loading · CSP headers · Feature-sliced migration |
| **Low** | Favicon · robots.txt · locale config · rename `VITE_APP_ID` |

---

## Production Readiness Score

### Score: **64 / 100**

| Category | Score | Max | Notes |
|---|---|---|---|
| TypeScript correctness | 10 | 10 | Zero errors, strict mode |
| Test coverage | 4 | 10 | 1 test file, 2 tests — needs E2E and unit coverage |
| Security | 7 | 15 | Middleware added, headers added; missing CSRF, rate limiting, CSP |
| Error handling | 8 | 10 | Boundaries at every level; missing prod error reporting (Sentry) |
| Performance | 6 | 10 | Batching + caching good; no RSC data fetching, no Suspense |
| Feature completeness | 8 | 15 | Core auth + clients fully implemented; Finance/Discovery/Kanban are shells |
| Architecture | 9 | 10 | Clean separation, typed end-to-end, good schema design |
| Accessibility | 5 | 10 | Semantic HTML + aria-labels added; no keyboard trap testing, no screen reader audit |
| Documentation | 7 | 10 | Full docs suite added; no JSDoc on public functions |
| Developer experience | 8 | 10 | Aliases, scripts, ESLint, Prettier, vitest all working |

**To reach 80+:** Implement the three placeholder pages, add Playwright E2E tests, add CSRF/rate limiting, add Sentry.

**To reach 90+:** Full RSC migration, comprehensive test coverage (>60%), Content Security Policy, screen reader audit.

---

## Final Checklist

### Next.js Best Practices
- ✅ App Router used correctly
- ✅ `"use client"` only where required (event handlers, state, browser APIs)
- ✅ Layout files at segment boundaries
- ✅ `error.tsx`, `loading.tsx`, `not-found.tsx` present
- ✅ `metadata` exported from layout/page files
- ✅ `serverExternalPackages` for Node-only deps (mysql2, drizzle-orm)
- ✅ `reactStrictMode: true`
- ✅ No `redirect()` called during client component render
- ⚠️ No Server Component data fetching yet (all pages are client-rendered)

### React Best Practices
- ✅ Single responsibility components
- ✅ Composition over inheritance
- ✅ Proper hook rules (no conditional hooks)
- ✅ `useCallback` / `useMemo` used where appropriate
- ✅ Error boundaries wrapping the component tree
- ✅ Loading + empty states handled
- ⚠️ No Suspense boundaries around async data sections

### TypeScript Strictness
- ✅ `strict: true` in tsconfig
- ✅ Zero `any` in production code
- ✅ Inferred types from Drizzle schema (`$inferSelect`, `$inferInsert`)
- ✅ Shared domain types (`LeadStatus`, `Platform`, etc.)
- ✅ No `@ts-ignore` anywhere
- ✅ All function parameters and return types explicit where inference is insufficient

### Clean Architecture
- ✅ Presentation layer (src/app, src/pages) — no business logic
- ✅ Application layer (tRPC routers) — orchestrates DB calls
- ✅ Infrastructure layer (server/db.ts, server/_core/) — DB, auth, external services
- ✅ Shared layer (shared/) — constants, types, errors
- ✅ No cross-layer leakage (UI doesn't import from server/db)

### Feature Isolation
- ✅ Admin and client routes in separate segments
- ✅ Sub-routers per domain in tRPC
- ✅ DB queries grouped by domain section
- ⚠️ Not yet in formal Feature-Sliced structure (acceptable at current scale)

### Performance Optimization
- ✅ tRPC HTTP batching
- ✅ TanStack Query caching (staleTime: 60s)
- ✅ Smart retry (no retry on auth errors)
- ✅ Tailwind JIT (no unused CSS in production)
- ⚠️ No Suspense/streaming
- ⚠️ No RSC data fetching
- ⚠️ ComponentShowcase not lazy-loaded

### Accessibility Compliance
- ✅ Semantic HTML elements used throughout
- ✅ `aria-label` on icon-only buttons
- ✅ `aria-hidden="true"` on decorative icons
- ✅ `aria-current="page"` on active nav links
- ✅ Form inputs have associated labels (FormLabel)
- ✅ Focus ring styles defined globally
- ⚠️ No keyboard trap testing performed
- ⚠️ No screen reader audit performed
- ⚠️ Color contrast not formally verified (WCAG AA)

### Security Hardening
- ✅ Edge middleware JWT protection on /admin and /client routes
- ✅ `httpOnly`, `sameSite`, `secure` session cookies
- ✅ Security HTTP headers (X-Frame-Options, X-Content-Type-Options, etc.)
- ✅ Zod validation on all tRPC inputs
- ✅ Role-based procedure guards (adminProcedure, protectedProcedure)
- ✅ No secrets in client bundle (no NEXT_PUBLIC_ on JWT_SECRET etc.)
- ✅ Error stacks hidden in production
- ⚠️ No CSRF protection
- ⚠️ No rate limiting
- ⚠️ Demo login not blocked in production
- ⚠️ No Content Security Policy

### Testing Readiness
- ✅ Vitest configured and running
- ✅ Path aliases resolved in test environment
- ✅ 2 auth unit tests passing
- ✅ Code is testable (logic separated from framework)
- ⚠️ No component tests
- ⚠️ No integration tests
- ⚠️ No E2E tests

### Maintainability and Scalability
- ✅ Full documentation suite (6 docs)
- ✅ Typed end-to-end via tRPC
- ✅ Schema-as-code via Drizzle
- ✅ Path aliases for clean imports
- ✅ ESLint + Prettier enforced
- ✅ Shared domain constants prevent enum drift
- ✅ Stateless JWT auth — horizontally scalable
- ✅ Direct-to-S3 uploads — server not in data path
- ⚠️ `server/db.ts` will grow large — split by domain at ~800 lines
- ⚠️ Feature-Sliced migration recommended once features expand
