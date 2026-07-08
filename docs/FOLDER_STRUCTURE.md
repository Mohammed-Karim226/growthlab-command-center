# Folder Structure

```
growthlab-command-center/
│
├── docs/                          # Project documentation
│   ├── ARCHITECTURE.md
│   ├── FOLDER_STRUCTURE.md
│   ├── CONTRIBUTING.md
│   ├── CODING_STANDARDS.md
│   ├── STATE_MANAGEMENT.md
│   ├── API_GUIDELINES.md
│   └── COMPONENT_GUIDELINES.md
│
├── drizzle/                       # Database
│   ├── schema.ts                  # Table definitions + inferred types
│   ├── relations.ts               # Drizzle ORM relations
│   ├── 0001_rainy_stingray.sql    # Migration file
│   └── meta/                      # Drizzle migration metadata
│
├── server/                        # Server-only code (never bundled client-side)
│   ├── db.ts                      # All database query functions
│   ├── routers.ts                 # tRPC router definitions
│   ├── storage.ts                 # S3 upload/download helpers
│   ├── auth.logout.test.ts        # Server-side unit tests
│   └── _core/                     # Server infrastructure
│       ├── context.ts             # tRPC request context factory
│       ├── cookies.ts             # Cookie attribute helpers
│       ├── dataApi.ts             # External data API proxy
│       ├── env.ts                 # Typed + validated env vars
│       ├── heartbeat.ts           # Cron job management (Forge)
│       ├── imageGeneration.ts     # AI image generation
│       ├── llm.ts                 # LLM invocation + retry logic
│       ├── map.ts                 # Google Maps API proxy
│       ├── notification.ts        # Push notification helper
│       ├── sdk.ts                 # JWT auth + session management
│       ├── trpc.ts                # tRPC procedure builders
│       ├── voiceTranscription.ts  # Whisper transcription
│       └── types/
│           └── cookie.d.ts        # Module augmentation for 'cookie'
│
├── shared/                        # Shared between server + client
│   ├── const.ts                   # App-wide constants
│   ├── types.ts                   # Domain types + enum constants
│   └── _core/
│       └── errors.ts              # Typed HTTP error constructors
│
├── src/                           # Client-side source
│   │
│   ├── _core/                     # Client-side core utilities
│   │   └── hooks/
│   │       └── useAuth.ts         # Auth hook (tRPC-backed)
│   │
│   ├── app/                       # Next.js App Router
│   │   ├── layout.tsx             # Root layout (providers, metadata)
│   │   ├── page.tsx               # Root page (auth guard + redirect)
│   │   ├── loading.tsx            # Root Suspense fallback
│   │   ├── error.tsx              # Root error boundary (Next.js)
│   │   ├── not-found.tsx          # 404 page
│   │   ├── middleware.ts          # Edge auth middleware
│   │   ├── admin/
│   │   │   ├── layout.tsx         # Admin section layout + metadata
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── clients/page.tsx
│   │   │   ├── finance/page.tsx
│   │   │   ├── discovery/page.tsx
│   │   │   └── kanban/page.tsx
│   │   ├── client/
│   │   │   ├── layout.tsx         # Client section layout + metadata
│   │   │   ├── portal/page.tsx
│   │   │   └── reports/page.tsx
│   │   └── api/
│   │       ├── trpc/[trpc]/route.ts   # tRPC HTTP handler
│   │       ├── oauth/callback/route.ts # OAuth callback
│   │       └── demo-login/route.ts     # Dev login shortcut
│   │
│   ├── components/                # Shared UI components
│   │   ├── AIChatBox.tsx          # Reusable AI chat widget
│   │   ├── ClientLayout.tsx       # Client section nav + wrapper
│   │   ├── DashboardLayout.tsx    # Admin sidebar layout
│   │   ├── DashboardLayoutSkeleton.tsx
│   │   ├── ErrorBoundary.tsx      # React error boundary
│   │   ├── Map.tsx                # Google Maps wrapper
│   │   └── ui/                    # shadcn/ui primitives (auto-generated)
│   │
│   ├── contexts/
│   │   └── ThemeContext.tsx       # next-themes adapter
│   │
│   ├── hooks/
│   │   ├── useComposition.ts      # IME composition handling
│   │   ├── useMobile.tsx          # Breakpoint detection
│   │   └── usePersistFn.ts        # Stable function reference
│   │
│   ├── lib/
│   │   ├── trpc.ts                # Re-export of src/trpc/client.ts
│   │   └── utils.ts               # cn() Tailwind class merger
│   │
│   ├── pages/                     # Page-level components
│   │   ├── Login.tsx
│   │   ├── Home.tsx
│   │   ├── NotFound.tsx
│   │   ├── ComponentShowcase.tsx  # Dev component reference
│   │   ├── admin/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Clients.tsx
│   │   │   ├── Finance.tsx
│   │   │   ├── Discovery.tsx
│   │   │   └── Kanban.tsx
│   │   └── client/
│   │       ├── Portal.tsx
│   │       └── Reports.tsx
│   │
│   ├── trpc/
│   │   ├── client.ts              # createTRPCReact<AppRouter>
│   │   └── Provider.tsx           # QueryClient + tRPC provider
│   │
│   ├── const.ts                   # Client-side constants (login URL)
│   └── index.css                  # Tailwind base + design tokens
│
├── .env                           # Local env (git-ignored)
├── .env.example                   # Documented env template
├── .gitignore
├── .prettierrc
├── .prettierignore
├── components.json                # shadcn/ui config
├── drizzle.config.ts
├── eslint.config.mjs
├── next.config.ts
├── next-env.d.ts
├── package.json
├── pnpm-lock.yaml
├── postcss.config.mjs
├── tsconfig.json
└── vitest.config.ts
```

## Naming Conventions

| Type | Convention | Example |
|---|---|---|
| React components | PascalCase | `DashboardLayout.tsx` |
| Hooks | camelCase with `use` prefix | `useAuth.ts` |
| Utilities | camelCase | `utils.ts` |
| Constants | SCREAMING_SNAKE_CASE | `COOKIE_NAME` |
| Types/Interfaces | PascalCase | `TrpcContext` |
| DB table exports | camelCase plural | `users`, `clients` |
| Route files | Next.js convention | `page.tsx`, `layout.tsx` |
| Test files | `.test.ts` suffix | `auth.logout.test.ts` |
