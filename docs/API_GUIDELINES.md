# API Guidelines

## Overview

All API communication uses **tRPC v11** over HTTP with batch requests.
The single endpoint is `/api/trpc/[trpc]` — no hand-rolled REST routes.

---

## Procedure Types

| Type | When to use | Example |
|---|---|---|
| `publicProcedure` | No auth required | `auth.me`, `plans.list` |
| `protectedProcedure` | Any logged-in user | `subscriptions.getByClient` |
| `adminProcedure` | Admin role only | `clients.list`, `leads.update` |

---

## Defining a Procedure

All procedures live in `server/routers.ts`, grouped by domain sub-router.

```ts
// server/routers.ts
const widgetsRouter = router({
  // Query — read data
  list: adminProcedure
    .input(z.object({ page: z.number().int().positive().default(1) }))
    .query(async ({ input }) => {
      return db.listWidgets(input.page);
    }),

  // Mutation — write data
  create: adminProcedure
    .input(z.object({ name: z.string().min(1).max(255) }))
    .mutation(async ({ input }) => {
      await db.createWidget(input);
      return { success: true };
    }),
});

// Add to appRouter
export const appRouter = router({
  ...existingRouters,
  widgets: widgetsRouter,
});
```

---

## Input Validation Rules

- **Always validate with Zod** — never trust raw client input.
- Constrain strings: `.min(1)`, `.max(255)`, `.email()`, `.url()`.
- Constrain numbers: `.int()`, `.positive()`, `.min(0)`.
- Use `z.enum(LEAD_STATUSES)` from `@shared/types` for domain enums — never hardcode union literals.
- Optional fields: use `.optional()` or `.nullable()` explicitly.

```ts
// ✅ Good
z.object({
  email: z.string().email().max(320),
  amount: z.number().positive().max(1_000_000),
  status: z.enum(PAYMENT_STATUSES).optional(),
})

// ❌ Bad — no constraints
z.object({ email: z.string(), amount: z.number() })
```

---

## Error Handling

Throw `TRPCError` with the correct code:

```ts
import { TRPCError } from "@trpc/server";

// Not found
throw new TRPCError({ code: "NOT_FOUND", message: "Client not found" });

// Unauthorized (not logged in)
throw new TRPCError({ code: "UNAUTHORIZED" });

// Forbidden (logged in but wrong role/ownership)
throw new TRPCError({ code: "FORBIDDEN" });

// Bad input not caught by Zod
throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid date range" });

// Unexpected server error
throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "..." });
```

**Never** throw plain `Error` from a procedure — it maps to `INTERNAL_SERVER_ERROR` without a useful code for the client.

---

## Authorization Pattern

For resources owned by a client, check both admin and ownership:

```ts
protectedProcedure
  .input(z.object({ clientId: z.number() }))
  .query(async ({ input, ctx }) => {
    if (ctx.user.role !== "admin" && ctx.user.clientId !== input.clientId) {
      throw new TRPCError({ code: "FORBIDDEN" });
    }
    return db.getDataForClient(input.clientId);
  }),
```

---

## Client Usage

```ts
// In a React component or hook:
import { trpc } from "@/lib/trpc";

// Query
const { data, isLoading, error } = trpc.clients.list.useQuery();

// Mutation
const utils = trpc.useUtils();
const mutation = trpc.clients.create.useMutation({
  onSuccess: () => {
    utils.clients.list.invalidate(); // ← always invalidate related queries
    toast.success("Client created");
  },
  onError: (err) => {
    toast.error(err.message);
  },
});

mutation.mutate({ name: "Acme Corp" });
```

---

## Response Shape Convention

Mutations should return `{ success: true }` or a created/updated entity.
Queries return the data directly (array or object).

```ts
// Mutation return
return { success: true };
// or
return { success: true, id: result.insertId };

// Query return — direct data, no wrapper
return db.listClients();
```

---

## Adding a New Domain

1. Create query functions in `server/db.ts` under a new `// === DOMAIN ===` section.
2. Create a sub-router in `server/routers.ts`.
3. Add the sub-router to `appRouter`.
4. Add domain types/enums to `shared/types.ts` if shared with the client.
5. Use the typed hook on the client: `trpc.yourDomain.yourProcedure.useQuery()`.

---

## Non-tRPC API Routes

Only use Next.js Route Handlers (`app/api/*/route.ts`) for:
- OAuth callback (requires redirect response)
- Demo login shortcut
- Any webhook receiver

Everything else goes through tRPC.
