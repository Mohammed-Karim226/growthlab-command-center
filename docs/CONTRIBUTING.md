# Contributing

## Prerequisites

- Node.js ≥ 20
- pnpm ≥ 10
- MySQL 8+ running locally (or a remote connection string)

## Setup

```bash
# 1. Clone the repo
git clone <repo-url>
cd growthlab-command-center

# 2. Install dependencies
pnpm install

# 3. Copy environment template
cp .env.example .env
# Edit .env and fill in DATABASE_URL and JWT_SECRET at minimum

# 4. Push the database schema
pnpm db:push

# 5. Start the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).
Hit `/api/demo-login` to get a session cookie for local development.

---

## Development Workflow

```bash
pnpm dev          # Start Next.js dev server (hot reload)
pnpm check        # TypeScript type check (no emit)
pnpm lint         # ESLint
pnpm lint:fix     # ESLint with auto-fix
pnpm format       # Prettier (auto-format)
pnpm format:check # Prettier (check only)
pnpm test         # Vitest (single run)
pnpm test:watch   # Vitest (watch mode)
pnpm db:push      # Generate + apply DB migrations
pnpm build        # Production build
```

Always run `pnpm check && pnpm test` before opening a PR.

---

## Branch Strategy

```
main          ← production-ready, protected
  └── feat/your-feature-name
  └── fix/bug-description
  └── chore/maintenance-task
```

- Branch from `main`
- Keep PRs focused — one concern per PR
- Squash-merge preferred

---

## Commit Message Convention

```
type(scope): short description

feat(clients): add bulk import via CSV
fix(auth): handle expired JWT gracefully
chore(deps): upgrade drizzle-orm to 0.44
docs(arch): update architecture diagram
test(leads): add status transition unit tests
```

Types: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `perf`, `style`

---

## Adding a New Feature

### 1. Add DB schema (if needed)
Edit `drizzle/schema.ts`, add relations to `drizzle/relations.ts`, run `pnpm db:push`.

### 2. Add DB queries
Add functions to `server/db.ts` in the relevant domain section.

### 3. Add tRPC procedures
Add a sub-router in `server/routers.ts` or extend an existing one.
Export from the main `appRouter`.

### 4. Add UI
Create a page component in `src/pages/admin/` or `src/pages/client/`.
Wire it to a route in `src/app/`.

### 5. Add shared types (if needed)
Add constants/types to `shared/types.ts` if used by both client and server.

---

## Adding a shadcn/ui Component

```bash
npx shadcn@latest add <component-name>
```

Components land in `src/components/ui/` — do not edit them manually.

---

## Environment Variables

- Add new server-only vars to `server/_core/env.ts`
- Add new public vars with `NEXT_PUBLIC_` prefix
- Document all new vars in `.env.example`
- Never commit `.env`

---

## Code Review Checklist

- [ ] TypeScript — `pnpm check` passes
- [ ] Tests — `pnpm test` passes
- [ ] Lint — `pnpm lint` passes
- [ ] No `any` types introduced without justification
- [ ] No secrets hardcoded
- [ ] Error handling present (try/catch, TRPCError)
- [ ] New env vars documented in `.env.example`
- [ ] Accessibility: semantic HTML, aria labels, keyboard navigation
