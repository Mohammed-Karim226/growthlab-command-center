# Coding Standards

## TypeScript

- **Strict mode is on.** No `@ts-ignore` without a comment explaining why.
- **No `any`.** Use `unknown` and narrow it. If you must use `any`, add `// eslint-disable-next-line @typescript-eslint/no-explicit-any` with a reason.
- **Prefer `type` over `interface`** for object shapes unless you need declaration merging.
- **Infer types from Drizzle** — use `typeof table.$inferSelect` rather than manually redeclaring column types.
- **Use shared domain types** from `shared/types.ts` (e.g. `LeadStatus`, `Platform`) instead of inline union literals.

```ts
// ✅ Good
import type { LeadStatus } from "@shared/types";
function transitionLead(id: number, status: LeadStatus) { ... }

// ❌ Bad — duplicates the enum
function transitionLead(id: number, status: "DISCOVERED" | "SENT" | "REPLIED") { ... }
```

---

## React

- **Server Components first.** Default to Server Components. Only add `"use client"` when you need browser APIs, event handlers, or React state/effects.
- **Co-locate state.** Don't lift state higher than it needs to go.
- **No business logic in components.** Extract to hooks or server functions.
- **Prefer composition.** Pass `children` instead of render props or complex prop drilling.
- **Error Boundaries.** Wrap every significant feature subtree with `<ErrorBoundary>`.

```tsx
// ✅ Good — logic in hook
function ClientsPage() {
  const { clients, isLoading } = useClients();
  return <ClientsTable clients={clients} loading={isLoading} />;
}

// ❌ Bad — data fetching logic in component body
function ClientsPage() {
  const [clients, setClients] = useState([]);
  useEffect(() => { fetch("/api/clients").then(...) }, []);
  ...
}
```

---

## tRPC

- **Define procedures in `server/routers.ts`**, grouped by domain sub-router.
- **Always validate input with Zod** — never trust client data.
- **Use `adminProcedure` for admin-only routes**, `protectedProcedure` for any authenticated route, `publicProcedure` sparingly.
- **Return typed objects**, not raw DB rows where possible.

```ts
// ✅ Good
create: adminProcedure
  .input(z.object({ name: z.string().min(1) }))
  .mutation(async ({ input }) => {
    await db.createClient(input);
    return { success: true };
  }),
```

---

## Database (Drizzle)

- **All queries in `server/db.ts`** — never write raw Drizzle queries inside tRPC procedures.
- **Handle missing DB gracefully** — check `if (!db) return []` / `throw new Error(...)` as appropriate.
- **Use `$inferInsert` / `$inferSelect`** for insert/select types — never manually mirror column types.
- **Add indexes** for foreign keys and frequently filtered columns.

---

## Error Handling

- **Throw `TRPCError`** from procedures with the correct code (`UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_REQUEST`).
- **Never leak stack traces** to clients in production.
- **Log unexpected errors** with `console.error` (server) — not `console.log`.
- **Use `HttpError` helpers** from `shared/_core/errors.ts` in route handlers.

```ts
// ✅ Good
throw new TRPCError({ code: "NOT_FOUND", message: "Client not found" });

// ❌ Bad
throw new Error("Client not found"); // untyped, wrong code
```

---

## Naming

| Thing | Rule | Example |
|---|---|---|
| Boolean variables | `is`, `has`, `can` prefix | `isLoading`, `hasError` |
| Event handlers | `handle` prefix | `handleSubmit`, `handleDelete` |
| Async functions | verb + noun | `fetchClients`, `createPayment` |
| tRPC procedures | verb matching REST semantics | `list`, `getById`, `create`, `update` |
| Constants | SCREAMING_SNAKE_CASE | `COOKIE_NAME`, `ONE_YEAR_MS` |
| Types | PascalCase, no `I` prefix | `TrpcContext`, `LeadStatus` |

---

## File Size Limits

- **Components:** aim for < 200 lines. Split if larger.
- **Server routers:** split into sub-routers by domain (already done).
- **`db.ts`:** group by domain section with `// === DOMAIN ===` banners.

---

## Imports

Path aliases configured in `tsconfig.json`:

```ts
import { trpc } from "@/lib/trpc";           // src/*
import { COOKIE_NAME } from "@shared/const";  // shared/*
import { sdk } from "@server/_core/sdk";      // server/*
```

Never use relative `../../../` paths that cross the `src/`, `server/`, `shared/` boundary.

---

## Testing

- **Unit tests** for pure server-side logic live in `server/*.test.ts`.
- **Test file names** mirror the file they test: `auth.logout.test.ts` → `routers.ts` (auth section).
- **No DB in unit tests** — mock the `db` module or test pure logic.
- Run `pnpm test` before every commit.

---

## Security

- **Never log secrets.** Reference env vars by key name in logs.
- **Validate all user input** with Zod before it touches the database.
- **Session cookies** are `httpOnly: true`, `sameSite: "none"`, `secure: true` in production.
- **No `NEXT_PUBLIC_` prefix** on secrets — those are bundled into the browser.
- **Server Actions / API routes** check authentication before any data access.
