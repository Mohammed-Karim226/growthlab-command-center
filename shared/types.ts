/**
 * Unified type exports.
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

// ── Domain constants ──────────────────────────────────────────────────────────

/**
 * All possible status values for a lead in the outreach pipeline.
 * Kept in sync with the `leads.status` and `leadStatusEvents.status` DB enums.
 */
export const LEAD_STATUSES = [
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
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** Subscription billing cycle statuses. */
export const SUBSCRIPTION_STATUSES = [
  "ACTIVE",
  "PAST_DUE",
  "CANCELED",
  "TRIAL",
] as const;

export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

/** Payment record statuses. */
export const PAYMENT_STATUSES = ["paid", "pending", "overdue", "failed"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** Social media platforms managed by clients. */
export const PLATFORMS = [
  "FACEBOOK",
  "INSTAGRAM",
  "TIKTOK",
  "YOUTUBE",
] as const;

export type Platform = (typeof PLATFORMS)[number];

/** In-app notification types. */
export const NOTIFICATION_TYPES = [
  "PROSPECT_BATCH_READY",
  "DRAFT_READY_FOR_REVIEW",
  "PAYMENT_OVERDUE",
  "REPORT_GENERATED",
  "EMAIL_SEND_FAILED",
  "LEAD_REPLIED",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
