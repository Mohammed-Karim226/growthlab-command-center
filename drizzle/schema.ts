import {
  serial,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
  decimal,
  jsonb,
  boolean,
  uniqueIndex,
  index,
  integer,
} from "drizzle-orm/pg-core";

/**
 * Core user table backing auth flow.
 * Extended with role-based access control for admin and client users.
 */
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: pgEnum("user_role", ["user", "admin"])("role").default("user").notNull(),
  clientId: integer("clientId"),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn", { mode: "date" }).defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Client records managed by admins.
 * Each client can have multiple Gmail accounts and social media accounts.
 */
export const clients = pgTable(
  "clients",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 320 }),
    youtubeChannel: varchar("youtubeChannel", { length: 255 }),
    niche: varchar("niche", { length: 255 }),
    subscriberCountAtStart: integer("subscriberCountAtStart"),
    status: pgEnum("client_status", ["active", "trial", "paused", "archived"])("status").default("active"),
    notes: text("notes"),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: index("email_idx").on(table.email),
  })
);

export type Client = typeof clients.$inferSelect;
export type InsertClient = typeof clients.$inferInsert;

/**
 * Gmail accounts connected by clients via OAuth.
 * Each Gmail can have multiple social media accounts linked to it.
 */
export const gmailAccounts = pgTable(
  "gmail_accounts",
  {
    id: serial("id").primaryKey(),
    clientId: integer("clientId").notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    googleAccountId: varchar("googleAccountId", { length: 255 }).notNull(),
    accessToken: text("accessToken"),
    refreshToken: text("refreshToken"),
    tokenExpiresAt: timestamp("tokenExpiresAt", { mode: "date" }),
    isConnected: boolean("isConnected").default(true),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    clientEmailIdx: uniqueIndex("client_email_idx").on(table.clientId, table.email),
  })
);

export type GmailAccount = typeof gmailAccounts.$inferSelect;
export type InsertGmailAccount = typeof gmailAccounts.$inferInsert;

/**
 * Social media accounts managed by clients.
 * Each account is linked to a specific Gmail account.
 */
export const managedAccounts = pgTable(
  "managed_accounts",
  {
    id: serial("id").primaryKey(),
    gmailAccountId: integer("gmailAccountId").notNull(),
    clientId: integer("clientId").notNull(),
    platform: pgEnum("social_platform", ["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE"])("platform").notNull(),
    handle: varchar("handle", { length: 255 }).notNull(),
    platformAccountId: varchar("platformAccountId", { length: 255 }),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    gmailAccountIdx: index("gmail_account_idx").on(table.gmailAccountId),
    clientIdx: index("client_idx").on(table.clientId),
  })
);

export type ManagedAccount = typeof managedAccounts.$inferSelect;
export type InsertManagedAccount = typeof managedAccounts.$inferInsert;

/**
 * Subscription plans offered to clients.
 */
export const plans = pgTable("plans", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  priceMonthly: decimal("priceMonthly", { precision: 10, scale: 2 }).notNull(),
  reelsPerDay: integer("reelsPerDay").default(6),
  platforms: jsonb("platforms").$type<string[]>().default([]),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow().notNull(),
});

export type Plan = typeof plans.$inferSelect;
export type InsertPlan = typeof plans.$inferInsert;

/**
 * Client subscriptions to plans.
 */
export const subscriptions = pgTable(
  "subscriptions",
  {
    id: serial("id").primaryKey(),
    clientId: integer("clientId").notNull().unique(),
    planId: integer("planId").notNull(),
    status: pgEnum("subscription_status", ["ACTIVE", "PAST_DUE", "CANCELED", "TRIAL"])("status").default("TRIAL"),
    startedAt: timestamp("startedAt", { mode: "date" }).defaultNow().notNull(),
    renewsAt: timestamp("renewsAt", { mode: "date" }).notNull(),
    canceledAt: timestamp("canceledAt", { mode: "date" }),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    clientIdx: index("subscription_client_idx").on(table.clientId),
  })
);

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Payment records for subscription billing.
 */
export const payments = pgTable(
  "payments",
  {
    id: serial("id").primaryKey(),
    clientId: integer("clientId").notNull(),
    amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
    month: timestamp("month", { mode: "date" }).notNull(),
    paidAt: timestamp("paidAt", { mode: "date" }),
    status: pgEnum("payment_status", ["paid", "pending", "overdue", "failed"])("status").default("pending"),
    provider: varchar("provider", { length: 64 }),
    providerRef: varchar("providerRef", { length: 255 }),
    notes: text("notes"),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    clientIdx: index("payment_client_idx").on(table.clientId),
    monthIdx: index("payment_month_idx").on(table.month),
  })
);

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Monthly performance reports per client.
 */
export const monthlyReports = pgTable(
  "monthly_reports",
  {
    id: serial("id").primaryKey(),
    clientId: integer("clientId").notNull(),
    periodStart: timestamp("periodStart", { mode: "date" }).notNull(),
    periodEnd: timestamp("periodEnd", { mode: "date" }).notNull(),
    metricsJson: jsonb("metricsJson").$type<Record<string, unknown>>(),
    pdfUrl: varchar("pdfUrl", { length: 512 }),
    generatedAt: timestamp("generatedAt", { mode: "date" }).defaultNow().notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    clientIdx: index("report_client_idx").on(table.clientId),
    periodIdx: index("report_period_idx").on(table.periodStart, table.periodEnd),
  })
);

export type MonthlyReport = typeof monthlyReports.$inferSelect;
export type InsertMonthlyReport = typeof monthlyReports.$inferInsert;

/**
 * YouTube channel prospects discovered via AI search.
 */
export const channelProspects = pgTable(
  "channel_prospects",
  {
    id: serial("id").primaryKey(),
    youtubeChannelId: varchar("youtubeChannelId", { length: 255 }).notNull().unique(),
    title: varchar("title", { length: 255 }).notNull(),
    subscriberCount: integer("subscriberCount").notNull(),
    niche: varchar("niche", { length: 255 }),
    description: text("description"),
    contactEmail: varchar("contactEmail", { length: 320 }),
    thumbnailUrl: varchar("thumbnailUrl", { length: 512 }),
    discoveredAt: timestamp("discoveredAt", { mode: "date" }).defaultNow().notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    nicheIdx: index("prospect_niche_idx").on(table.niche),
    subscriberIdx: index("prospect_subscriber_idx").on(table.subscriberCount),
  })
);

export type ChannelProspect = typeof channelProspects.$inferSelect;
export type InsertChannelProspect = typeof channelProspects.$inferInsert;

/**
 * Leads generated from prospects during outreach campaign.
 */
export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    prospectId: integer("prospectId").notNull().unique(),
    status: pgEnum("lead_status", [
      "DISCOVERED",
      "DRAFT_GENERATED",
      "PENDING_REVIEW",
      "APPROVED",
      "SENT",
      "OPENED",
      "REPLIED",
      "ACCEPTED",
      "REJECTED",
      "IN_CALL",
      "CONVERTED",
      "ARCHIVED",
    ])("status").default("DISCOVERED"),
    assignedToUserId: integer("assignedToUserId"),
    notes: text("notes"),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    statusIdx: index("lead_status_idx").on(table.status),
    assignedIdx: index("lead_assigned_idx").on(table.assignedToUserId),
  })
);

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

/**
 * Email drafts for outreach to prospects.
 * Versioned to track AI regenerations and human edits.
 */
export const emailDrafts = pgTable(
  "email_drafts",
  {
    id: serial("id").primaryKey(),
    leadId: integer("leadId").notNull(),
    subject: varchar("subject", { length: 255 }).notNull(),
    bodyHtml: text("bodyHtml").notNull(),
    bodyText: text("bodyText").notNull(),
    version: integer("version").default(1),
    editedByHuman: boolean("editedByHuman").default(false),
    approvedAt: timestamp("approvedAt", { mode: "date" }),
    sentAt: timestamp("sentAt", { mode: "date" }),
    sentFromGmail: varchar("sentFromGmail", { length: 320 }),
    failureReason: text("failureReason"),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    leadIdx: index("draft_lead_idx").on(table.leadId),
  })
);

export type EmailDraft = typeof emailDrafts.$inferSelect;
export type InsertEmailDraft = typeof emailDrafts.$inferInsert;

/**
 * Audit trail for lead status transitions.
 */
export const leadStatusEvents = pgTable(
  "lead_status_events",
  {
    id: serial("id").primaryKey(),
    leadId: integer("leadId").notNull(),
    status: pgEnum("lead_status_event", [
      "DISCOVERED",
      "DRAFT_GENERATED",
      "PENDING_REVIEW",
      "APPROVED",
      "SENT",
      "OPENED",
      "REPLIED",
      "ACCEPTED",
      "REJECTED",
      "IN_CALL",
      "CONVERTED",
      "ARCHIVED",
    ])("status").notNull(),
    note: text("note"),
    triggeredByUserId: integer("triggeredByUserId"),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    leadIdx: index("event_lead_idx").on(table.leadId),
    statusIdx: index("event_status_idx").on(table.status),
  })
);

export type LeadStatusEvent = typeof leadStatusEvents.$inferSelect;
export type InsertLeadStatusEvent = typeof leadStatusEvents.$inferInsert;

/**
 * In-app notifications for admins.
 */
export const notifications = pgTable(
  "notifications",
  {
    id: serial("id").primaryKey(),
    userId: integer("userId").notNull(),
    type: pgEnum("notification_type", [
      "PROSPECT_BATCH_READY",
      "DRAFT_READY_FOR_REVIEW",
      "PAYMENT_OVERDUE",
      "REPORT_GENERATED",
      "EMAIL_SEND_FAILED",
      "LEAD_REPLIED",
    ])("type").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message"),
    relatedEntityId: integer("relatedEntityId"),
    isRead: boolean("isRead").default(false),
    createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("notification_user_idx").on(table.userId),
  })
);

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;
