# GrowthLab Command Center - Implementation Roadmap

## Phase 1: Database Schema & Core Setup
- [x] Create Prisma schema with all core models (User, Client, ManagedAccount, Plan, Subscription, Payment, MonthlyReport, ChannelProspect, Lead, EmailDraft, LeadStatusEvent, GmailAccount)
- [x] Define enums: Role (ADMIN, CLIENT), Platform (FACEBOOK, INSTAGRAM, TIKTOK, YOUTUBE), SubscriptionStatus, LeadStatus
- [x] Set up Row Level Security (RLS) for client portal isolation
- [x] Create database migration and apply schema
- [x] Set up Zod schemas for shared types across client/server
- [x] Configure auth roles: ADMIN and CLIENT with middleware protection

## Phase 2: Authentication & Authorization
- [x] Implement Auth.js with credentials for admin login
- [x] Set up Google OAuth for client Gmail linking (gmail.readonly, youtube.readonly scopes)
- [x] Create (admin) and (portal) route groups with role-based protection
- [x] Implement secure OAuth token storage (encrypted)
- [x] Add token refresh logic for silent auth
- [x] Create login/signup pages for both admin and client flows

## Phase 3: Admin Dashboard & Layout
- [x] Set up dark violet/slate theme tokens in Tailwind config
- [x] Create admin DashboardLayout with sidebar navigation
- [x] Build KPI cards: MRR, active clients, leads pipeline, reports generated
- [x] Implement sidebar navigation with links to all admin features
- [x] Add user profile dropdown and logout functionality
- [x] Create responsive layout for desktop/tablet

## Phase 4: Client & Account Management (Admin)
- [x] Create Client CRUD pages (list, create, edit, archive)
- [x] Build ManagedAccount CRUD (add/remove social accounts per client)
- [x] Implement data table with server-side pagination and search
- [ ] Add CSV bulk import for client onboarding
- [x] Create client detail page with tabs: Accounts, Subscription, Payments, Reports
- [x] Add validation for platform handles and Gmail assignments

## Phase 5: Financial Management
- [x] Create Plan CRUD (name, price, reels/day, platforms)
- [x] Build Subscription assignment UI per client
- [x] Implement Payment log with status tracking (paid, pending, overdue)
- [ ] Create MRR dashboard with revenue charts (Recharts)
- [ ] Add payment reminder job (BullMQ cron)
- [ ] Build financial KPI cards and trend charts
- [x] Implement payment status update workflow

## Phase 6: Client Portal - Gmail & Channel Connection
- [ ] Create client login/signup flow
- [ ] Build "Connect Gmail" OAuth flow with channel verification
- [ ] Implement GmailAccount model to store multiple Gmail per client
- [ ] Create UI to display each Gmail account separately
- [ ] Build social media account linking per Gmail
- [ ] Add YouTube channel stats display (via YouTube Data API)
- [ ] Implement RLS queries to ensure client sees only their data

## Phase 7: Client Portal - Dashboard & Reports
- [ ] Create client dashboard showing all connected Gmails
- [ ] Build per-Gmail breakdown with linked social accounts
- [ ] Display channel stats and performance metrics per Gmail
- [ ] Create monthly report view with charts (Recharts)
- [ ] Implement PDF export for monthly reports
- [ ] Add report filtering and date range selection
- [ ] Build empty states and loading skeletons

## Phase 8: Monthly Report Engine
- [ ] Create report generation job (report.worker.ts)
- [ ] Build metrics aggregation: reels published, views, engagement, subscriber delta
- [ ] Implement Recharts visualizations: line chart (growth trend), bar chart (platform comparison)
- [ ] Add PDF generation and storage (Supabase Storage)
- [ ] Create on-demand report trigger for admins
- [ ] Implement monthly cron job for automatic report generation
- [ ] Build report preview and download UI

## Phase 9: YouTube Discovery Engine
- [ ] Create discovery form UI (niche input, subscriber range)
- [ ] Implement discovery job (discovery.worker.ts) with YouTube API integration
- [ ] Add batch channels.list calls to respect API quota
- [ ] Build real-time streaming UI with polling/EventSource
- [ ] Implement idempotency keys to prevent duplicate prospects
- [ ] Add circuit breaker + timeout wrapper for YouTube API
- [ ] Create prospects table with filtering and search
- [ ] Add quota exhaustion handling and user notifications

## Phase 10: AI Outreach Draft Generation
- [ ] Create AI draft job (ai-draft.worker.ts) using Claude API
- [ ] Build prompt template with Egyptian-English tone
- [ ] Implement structured JSON output (subject, bodyText, bodyHtml)
- [ ] Add fallback static template on LLM failure
- [ ] Create retry logic (up to 3 times with backoff)
- [ ] Implement EmailDraft model and versioning
- [ ] Build draft generation trigger per prospect
- [ ] Add draft preview in UI

## Phase 11: Human Review Kanban Board
- [ ] Create Kanban board UI with Framer Motion drag-and-drop
- [ ] Build columns: New, Draft Generated, Approved, Sent, Replied/Rejected
- [ ] Implement editable email draft cards
- [ ] Add approve/reject/regenerate buttons
- [ ] Create review panel with diff indicator for human edits
- [ ] Implement status transition animations
- [ ] Add lead assignment to admin users
- [ ] Build filter views by status

## Phase 12: Gmail Send Integration
- [ ] Implement Gmail OAuth with gmail.send scope
- [ ] Create outreach send job (outreach.worker.ts)
- [ ] Build email sending with company Gmail accounts
- [ ] Implement token rotation across multiple company Gmails
- [ ] Add send failure handling and dead-letter queue
- [ ] Create status tracking: SENT, OPENED, REPLIED, ACCEPTED, REJECTED
- [ ] Build reply detection (manual or automated)
- [ ] Add failure surface in UI with clear error messages

## Phase 13: Lead Lifecycle & Status Tracking
- [ ] Implement LeadStatusEvent audit trail
- [ ] Create status machine: DISCOVERED → DRAFT_GENERATED → PENDING_REVIEW → APPROVED → SENT → OPENED → REPLIED → ACCEPTED/REJECTED → IN_CALL → CONVERTED
- [ ] Build manual status update workflow
- [ ] Add lead filtering by status
- [ ] Implement lead archive functionality
- [ ] Create lead detail page with full history
- [ ] Add notes and admin assignment tracking

## Phase 14: In-App Notifications (Admin)
- [ ] Create notification bell component
- [ ] Implement notification events: new prospect batch, draft ready, payment overdue, report generated
- [ ] Build notification center with history
- [ ] Add real-time notification updates (Supabase Realtime or polling)
- [ ] Create notification preferences UI
- [ ] Implement notification clear/dismiss actions
- [ ] Add badge count on bell icon

## Phase 15: Background Jobs & Queue Management
- [ ] Set up BullMQ with Redis (Upstash)
- [ ] Create job processors: discovery, ai-draft, outreach, report, billing
- [ ] Implement idempotency keys for all jobs
- [ ] Build job retry logic with exponential backoff
- [ ] Add circuit breaker pattern for external APIs
- [ ] Create job monitoring dashboard (Bull Board)
- [ ] Implement dead-letter queue for failed jobs
- [ ] Add job status tracking in UI

## Phase 16: Error Handling & Reliability
- [ ] Implement circuit breaker for YouTube API
- [ ] Add timeout wrappers for all external calls
- [ ] Create retry logic with exponential backoff
- [ ] Build error boundaries in React components
- [ ] Implement Sentry integration for error tracking
- [ ] Add user-friendly error messages
- [ ] Create fallback UI states for API failures
- [ ] Implement logging for debugging

## Phase 17: UI Polish & Animations
- [ ] Apply violet/slate dark theme throughout
- [ ] Implement glassmorphism cards (bg-surface/60 backdrop-blur-xl)
- [ ] Add Framer Motion micro-interactions
- [ ] Create smooth page transitions
- [ ] Build loading states and skeletons
- [ ] Add empty state illustrations
- [ ] Implement responsive design for mobile/tablet
- [ ] Add accessibility features (focus rings, keyboard nav)

## Phase 18: Testing & Validation
- [ ] Write Vitest unit tests for: subscriber filter logic, LeadStatus state machine, payment status reducer
- [ ] Create Playwright E2E tests: outreach flow, client portal RLS, payment webhook
- [ ] Load-test discovery worker with mocked YouTube API
- [ ] Test quota-batching optimization
- [ ] Verify token refresh flows
- [ ] Test email send failure scenarios
- [ ] Validate PDF export rendering
- [ ] Test RLS isolation for client data

## Phase 19: Documentation & Deployment
- [ ] Document API contracts and tRPC procedures
- [ ] Create deployment guide
- [ ] Set up Sentry alert rules
- [ ] Configure monitoring and logging
- [ ] Document environment variables
- [ ] Create admin onboarding guide
- [ ] Document client portal features
- [ ] Set up CI/CD pipeline

## Completed Features
(None yet - will be marked as [x] as features are completed)
