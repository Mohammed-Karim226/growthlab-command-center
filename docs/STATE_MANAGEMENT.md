# State Management Guide

## Decision Tree

Before adding state, ask: **where does this data live?**

```
Is it server data (from DB / API)?
  └── YES → TanStack Query via tRPC  (trpc.x.y.useQuery / useMutation)

Is it URL-driven (filters, pagination, tabs)?
  └── YES → Next.js searchParams / useSearchParams

Is it temporary UI state (open/closed, focused, hover)?
  └── YES → React useState (local to the component)

Does it need to survive navigation (user preferences, sidebar width)?
  └── YES → localStorage (read in useEffect, not during render)

Does it need to be shared across a subtree without prop drilling?
  └── YES → React Context (keep context values stable with useMemo)

Is it auth state?
  └── YES → useAuth() hook (backed by trpc.auth.me TanStack Query)
```

---

## Server State (TanStack Query via tRPC)

All server data is fetched and cached by **TanStack Query**, exposed through the tRPC React integration.

```ts
// ✅ Query
const { data: clients, isLoading } = trpc.clients.list.useQuery();

// ✅ Mutation with cache invalidation
const utils = trpc.useUtils();
const create = trpc.clients.create.useMutation({
  onSuccess: () => utils.clients.list.invalidate(),
});
```

**Cache config (set in `src/trpc/Provider.tsx`):**
- `staleTime: 60_000` — data stays fresh for 60 s
- Auto-retry on failure (max 2 retries, skips auth errors)

**Do not** duplicate server data into `useState` — let TanStack Query own it.

---

## Auth State

Authentication is a special case of server state.

```ts
const { user, loading, isAuthenticated, logout } = useAuth();
```

`useAuth()` wraps `trpc.auth.me.useQuery()`. The result is cached like any other query.
After logout, the cache is explicitly cleared:

```ts
utils.auth.me.setData(undefined, null);
await utils.auth.me.invalidate();
```

**Do not** store `user` in a global Context or Zustand store — it's already cached.

---

## Local UI State

Use `useState` for state that:
- Lives inside a single component
- Controls visual behavior (modal open, tab selection, form input)
- Doesn't need to be shared

```ts
const [open, setOpen] = useState(false);
const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_WIDTH);
```

---

## Persistent UI State

Use `localStorage` for state that survives page refreshes.
**Always read it inside a `useEffect` or lazy `useState` initializer** to avoid SSR hydration mismatches:

```ts
// ✅ Safe — lazy initializer guarded against SSR
const [width, setWidth] = useState(() => {
  if (typeof window === "undefined") return DEFAULT_WIDTH;
  return parseInt(localStorage.getItem("sidebar-width") ?? String(DEFAULT_WIDTH), 10);
});

useEffect(() => {
  localStorage.setItem("sidebar-width", String(width));
}, [width]);
```

---

## Theme State

Theme (light/dark) is managed by **next-themes**, consumed via the `useTheme()` adapter in `src/contexts/ThemeContext.tsx`.

```ts
const { theme, toggleTheme } = useTheme();
```

---

## URL State

For paginated lists, filters, and active tabs — prefer URL state so users can bookmark and share views:

```ts
// Reading
const searchParams = useSearchParams();
const page = Number(searchParams.get("page") ?? "1");
const niche = searchParams.get("niche") ?? "";

// Writing
const router = useRouter();
router.push(`/admin/discovery?niche=${niche}&page=1`);
```

---

## What We Don't Use

| Library | Why not used |
|---|---|
| Redux | Overkill — TanStack Query covers server state, useState covers UI state |
| Zustand | No global client state complex enough to warrant it |
| Jotai / Recoil | Same reason |
| React Context for server data | Anti-pattern — creates stale data problems |

If a future feature requires complex client-side state machines (e.g. multi-step wizard, real-time collaboration), **Zustand** is the preferred choice — add it then, not preemptively.
