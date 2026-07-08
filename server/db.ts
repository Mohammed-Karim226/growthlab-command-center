import { eq, and, gte, lte, desc, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import {
  InsertUser,
  users,
  clients,
  gmailAccounts,
  managedAccounts,
  plans,
  subscriptions,
  payments,
  monthlyReports,
  channelProspects,
  leads,
  emailDrafts,
  leadStatusEvents,
  notifications,
} from "../drizzle/schema";
import { type LeadStatus, type NotificationType } from "@shared/types";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;
let _client: ReturnType<typeof postgres> | null = null;
let _connectFailed = false;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL && !_connectFailed) {
    try {
      _client = postgres(process.env.DATABASE_URL);
      _db = drizzle(_client);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _connectFailed = true;
      _client = null;
      _db = null;
    }
  }
  return _db;
}

// ============================================================================
// USER QUERIES
// ============================================================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// CLIENT QUERIES
// ============================================================================

export async function createClient(data: {
  name: string;
  email?: string;
  youtubeChannel?: string;
  niche?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(clients).values(data);
  return result;
}

export async function getClientById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function listClients(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(clients)
    .orderBy(desc(clients.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateClient(
  id: number,
  data: Partial<typeof clients.$inferInsert>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(clients).set(data).where(eq(clients.id, id));
}

// ============================================================================
// GMAIL ACCOUNT QUERIES
// ============================================================================

export async function createGmailAccount(data: {
  clientId: number;
  email: string;
  googleAccountId: string;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(gmailAccounts).values(data);
}

export async function getGmailAccountsByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(gmailAccounts).where(eq(gmailAccounts.clientId, clientId));
}

export async function getGmailAccountById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(gmailAccounts)
    .where(eq(gmailAccounts.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// MANAGED ACCOUNT QUERIES
// ============================================================================

export async function createManagedAccount(data: {
  gmailAccountId: number;
  clientId: number;
  platform: "FACEBOOK" | "INSTAGRAM" | "TIKTOK" | "YOUTUBE";
  handle: string;
  platformAccountId?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(managedAccounts).values(data);
}

export async function getManagedAccountsByGmailId(gmailAccountId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(managedAccounts)
    .where(eq(managedAccounts.gmailAccountId, gmailAccountId));
}

export async function getManagedAccountsByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(managedAccounts)
    .where(eq(managedAccounts.clientId, clientId));
}

// ============================================================================
// PLAN QUERIES
// ============================================================================

export async function createPlan(data: {
  name: string;
  description?: string;
  priceMonthly: number | string;
  reelsPerDay?: number;
  platforms?: string[];
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const values: typeof plans.$inferInsert = {
    name: data.name,
    description: data.description,
    priceMonthly: String(data.priceMonthly),
    reelsPerDay: data.reelsPerDay,
    ...(data.platforms ? { platforms: data.platforms } : {}),
  };
  return db.insert(plans).values(values);
}

export async function listPlans() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(plans).orderBy(asc(plans.priceMonthly));
}

export async function getPlanById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(plans).where(eq(plans.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// SUBSCRIPTION QUERIES
// ============================================================================

export async function createSubscription(data: {
  clientId: number;
  planId: number;
  renewsAt: Date;
  status?: "ACTIVE" | "PAST_DUE" | "CANCELED" | "TRIAL";
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(subscriptions).values(data);
}

export async function getSubscriptionByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.clientId, clientId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateSubscription(
  id: number,
  data: Partial<typeof subscriptions.$inferInsert>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(subscriptions).set(data).where(eq(subscriptions.id, id));
}

// ============================================================================
// PAYMENT QUERIES
// ============================================================================

export async function createPayment(data: {
  clientId: number;
  amount: string | number;
  month: Date;
  status?: "paid" | "pending" | "overdue" | "failed";
  provider?: string;
  providerRef?: string;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(payments).values({
    ...data,
    amount: String(data.amount),
  });
}

export async function getPaymentsByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(payments)
    .where(eq(payments.clientId, clientId))
    .orderBy(desc(payments.month));
}

export async function updatePayment(
  id: number,
  data: Partial<typeof payments.$inferInsert>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(payments).set(data).where(eq(payments.id, id));
}

// ============================================================================
// MONTHLY REPORT QUERIES
// ============================================================================

export async function createMonthlyReport(data: {
  clientId: number;
  periodStart: Date;
  periodEnd: Date;
  metricsJson?: Record<string, unknown>;
  pdfUrl?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const values: typeof monthlyReports.$inferInsert = {
    clientId: data.clientId,
    periodStart: data.periodStart,
    periodEnd: data.periodEnd,
    pdfUrl: data.pdfUrl,
    ...(data.metricsJson ? { metricsJson: data.metricsJson } : {}),
  };
  return db.insert(monthlyReports).values(values);
}

export async function getReportsByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(monthlyReports)
    .where(eq(monthlyReports.clientId, clientId))
    .orderBy(desc(monthlyReports.periodStart));
}

export async function getLatestReportByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(monthlyReports)
    .where(eq(monthlyReports.clientId, clientId))
    .orderBy(desc(monthlyReports.periodStart))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// CHANNEL PROSPECT QUERIES
// ============================================================================

export async function createChannelProspect(data: {
  youtubeChannelId: string;
  title: string;
  subscriberCount: number;
  niche?: string;
  description?: string;
  contactEmail?: string;
  thumbnailUrl?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(channelProspects).values(data);
}

export async function getProspectsByNiche(niche: string, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(channelProspects)
    .where(eq(channelProspects.niche, niche))
    .orderBy(desc(channelProspects.subscriberCount))
    .limit(limit)
    .offset(offset);
}

export async function getProspectsBySubscriberRange(
  minSubs: number,
  maxSubs: number,
  niche?: string,
  limit = 50,
  offset = 0
) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [
    gte(channelProspects.subscriberCount, minSubs),
    lte(channelProspects.subscriberCount, maxSubs),
  ];

  if (niche) {
    conditions.push(eq(channelProspects.niche, niche));
  }

  return db
    .select()
    .from(channelProspects)
    .where(and(...conditions))
    .orderBy(desc(channelProspects.subscriberCount))
    .limit(limit)
    .offset(offset);
}

// ============================================================================
// LEAD QUERIES
// ============================================================================

export async function createLead(data: { prospectId: number; status?: LeadStatus }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(leads).values(data);
}

export async function getLeadByProspectId(prospectId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(leads)
    .where(eq(leads.prospectId, prospectId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getLeadById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function listLeadsByStatus(status: LeadStatus, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(leads)
    .where(eq(leads.status, status))
    .orderBy(desc(leads.updatedAt))
    .limit(limit)
    .offset(offset);
}

export async function updateLead(
  id: number,
  data: Partial<typeof leads.$inferInsert>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(leads).set(data).where(eq(leads.id, id));
}

// ============================================================================
// EMAIL DRAFT QUERIES
// ============================================================================

export async function createEmailDraft(data: {
  leadId: number;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  version?: number;
  editedByHuman?: boolean;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(emailDrafts).values(data);
}

export async function getEmailDraftsByLeadId(leadId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(emailDrafts)
    .where(eq(emailDrafts.leadId, leadId))
    .orderBy(desc(emailDrafts.version));
}

export async function getLatestEmailDraftByLeadId(leadId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(emailDrafts)
    .where(eq(emailDrafts.leadId, leadId))
    .orderBy(desc(emailDrafts.version))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateEmailDraft(
  id: number,
  data: Partial<typeof emailDrafts.$inferInsert>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(emailDrafts).set(data).where(eq(emailDrafts.id, id));
}

// ============================================================================
// LEAD STATUS EVENT QUERIES
// ============================================================================

export async function createLeadStatusEvent(data: {
  leadId: number;
  status: LeadStatus;
  note?: string;
  triggeredByUserId?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(leadStatusEvents).values(data);
}

export async function getStatusEventsByLeadId(leadId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(leadStatusEvents)
    .where(eq(leadStatusEvents.leadId, leadId))
    .orderBy(asc(leadStatusEvents.createdAt));
}

// ============================================================================
// NOTIFICATION QUERIES
// ============================================================================

export async function createNotification(data: {
  userId: number;
  type: NotificationType;
  title: string;
  message?: string;
  relatedEntityId?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(notifications).values(data);
}

export async function getNotificationsByUserId(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
}
