import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  json,
  boolean,
  uniqueIndex,
  index,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role-based access control for admin and client users.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  clientId: int("clientId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Client records managed by admins.
 * Each client can have multiple Gmail accounts and social media accounts.
 */
export const clients = mysqlTable(
  "clients",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 320 }),
    youtubeChannel: varchar("youtubeChannel", { length: 255 }),
    niche: varchar("niche", { length: 255 }),
    subscriberCountAtStart: int("subscriberCountAtStart"),
    status: mysqlEnum("status", ["active", "trial", "paused", "archived"]).default("active"),
    notes: text("notes"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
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
export const gmailAccounts = mysqlTable(
  "gmail_accounts",
  {
    id: int("id").autoincrement().primaryKey(),
    clientId: int("clientId").notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    googleAccountId: varchar("googleAccountId", { length: 255 }).notNull(),
    accessToken: text("accessToken"),
    refreshToken: text("refreshToken"),
    tokenExpiresAt: timestamp("tokenExpiresAt"),
    isConnected: boolean("isConnected").default(true),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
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
export const managedAccounts = mysqlTable(
  "managed_accounts",
  {
    id: int("id").autoincrement().primaryKey(),
    gmailAccountId: int("gmailAccountId").notNull(),
    clientId: int("clientId").notNull(),
    platform: mysqlEnum("platform", ["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE"]).notNull(),
    handle: varchar("handle", { length: 255 }).notNull(),
    platformAccountId: varchar("platformAccountId", { length: 255 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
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
export const plans = mysqlTable("plans", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  priceMonthly: decimal("priceMonthly", { precision: 10, scale: 2 }).notNull(),
  reelsPerDay: int("reelsPerDay").default(6),
  platforms: json("platforms").$type<string[]>().default([]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Plan = typeof plans.$inferSelect;
export type InsertPlan = typeof plans.$inferInsert;

/**
 * Client subscriptions to plans.
 */
export const subscriptions = mysqlTable(
  "subscriptions",
  {
    id: int("id").autoincrement().primaryKey(),
    clientId: int("clientId").notNull().unique(),
    planId: int("planId").notNull(),
    status: mysqlEnum("status", ["ACTIVE", "PAST_DUE", "CANCELED", "TRIAL"]).default("TRIAL"),
    startedAt: timestamp("startedAt").defaultNow().notNull(),
    renewsAt: timestamp("renewsAt").notNull(),
    canceledAt: timestamp("canceledAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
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
export const payments = mysqlTable(
  "payments",
  {
    id: int("id").autoincrement().primaryKey(),
    clientId: int("clientId").notNull(),
    amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
    month: timestamp("month").notNull(),
    paidAt: timestamp("paidAt"),
    status: mysqlEnum("status", ["paid", "pending", "overdue", "failed"]).default("pending"),
    provider: varchar("provider", { length: 64 }),
    providerRef: varchar("providerRef", { length: 255 }),
    notes: text("notes"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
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
export const monthlyReports = mysqlTable(
  "monthly_reports",
  {
    id: int("id").autoincrement().primaryKey(),
    clientId: int("clientId").notNull(),
    periodStart: timestamp("periodStart").notNull(),
    periodEnd: timestamp("periodEnd").notNull(),
    metricsJson: json("metricsJson").$type<Record<string, unknown>>(),
    pdfUrl: varchar("pdfUrl", { length: 512 }),
    generatedAt: timestamp("generatedAt").defaultNow().notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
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
export const channelProspects = mysqlTable(
  "channel_prospects",
  {
    id: int("id").autoincrement().primaryKey(),
    youtubeChannelId: varchar("youtubeChannelId", { length: 255 }).notNull().unique(),
    title: varchar("title", { length: 255 }).notNull(),
    subscriberCount: int("subscriberCount").notNull(),
    niche: varchar("niche", { length: 255 }),
    description: text("description"),
    contactEmail: varchar("contactEmail", { length: 320 }),
    thumbnailUrl: varchar("thumbnailUrl", { length: 512 }),
    discoveredAt: timestamp("discoveredAt").defaultNow().notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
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
export const leads = mysqlTable(
  "leads",
  {
    id: int("id").autoincrement().primaryKey(),
    prospectId: int("prospectId").notNull().unique(),
    status: mysqlEnum("status", [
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
    ]).default("DISCOVERED"),
    assignedToUserId: int("assignedToUserId"),
    notes: text("notes"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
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
export const emailDrafts = mysqlTable(
  "email_drafts",
  {
    id: int("id").autoincrement().primaryKey(),
    leadId: int("leadId").notNull(),
    subject: varchar("subject", { length: 255 }).notNull(),
    bodyHtml: text("bodyHtml").notNull(),
    bodyText: text("bodyText").notNull(),
    version: int("version").default(1),
    editedByHuman: boolean("editedByHuman").default(false),
    approvedAt: timestamp("approvedAt"),
    sentAt: timestamp("sentAt"),
    sentFromGmail: varchar("sentFromGmail", { length: 320 }),
    failureReason: text("failureReason"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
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
export const leadStatusEvents = mysqlTable(
  "lead_status_events",
  {
    id: int("id").autoincrement().primaryKey(),
    leadId: int("leadId").notNull(),
    status: mysqlEnum("status", [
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
    ]).notNull(),
    note: text("note"),
    triggeredByUserId: int("triggeredByUserId"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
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
export const notifications = mysqlTable(
  "notifications",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    type: mysqlEnum("type", [
      "PROSPECT_BATCH_READY",
      "DRAFT_READY_FOR_REVIEW",
      "PAYMENT_OVERDUE",
      "REPORT_GENERATED",
      "EMAIL_SEND_FAILED",
      "LEAD_REPLIED",
    ]).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message"),
    relatedEntityId: int("relatedEntityId"),
    isRead: boolean("isRead").default(false),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("notification_user_idx").on(table.userId),
  })
);

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;
