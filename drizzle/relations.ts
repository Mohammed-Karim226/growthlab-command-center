import { relations } from "drizzle-orm";
import {
  users,
  clients,
  gmailAccounts,
  managedAccounts,
  subscriptions,
  payments,
  monthlyReports,
  leads,
  emailDrafts,
  leadStatusEvents,
  notifications,
  plans,
  channelProspects,
} from "./schema";

// ============================================================================
// USER RELATIONS
// ============================================================================
export const usersRelations = relations(users, ({ one, many }) => ({
  client: one(clients, { fields: [users.clientId], references: [clients.id] }),
  notifications: many(notifications),
  leadStatusEvents: many(leadStatusEvents),
}));

// ============================================================================
// CLIENT RELATIONS
// ============================================================================
export const clientsRelations = relations(clients, ({ many, one }) => ({
  users: many(users),
  gmailAccounts: many(gmailAccounts),
  managedAccounts: many(managedAccounts),
  subscription: one(subscriptions, {
    fields: [clients.id],
    references: [subscriptions.clientId],
  }),
  payments: many(payments),
  monthlyReports: many(monthlyReports),
}));

// ============================================================================
// GMAIL ACCOUNT RELATIONS
// ============================================================================
export const gmailAccountsRelations = relations(gmailAccounts, ({ one, many }) => ({
  client: one(clients, {
    fields: [gmailAccounts.clientId],
    references: [clients.id],
  }),
  managedAccounts: many(managedAccounts),
}));

// ============================================================================
// MANAGED ACCOUNT RELATIONS
// ============================================================================
export const managedAccountsRelations = relations(managedAccounts, ({ one }) => ({
  client: one(clients, {
    fields: [managedAccounts.clientId],
    references: [clients.id],
  }),
  gmailAccount: one(gmailAccounts, {
    fields: [managedAccounts.gmailAccountId],
    references: [gmailAccounts.id],
  }),
}));

// ============================================================================
// PLAN + SUBSCRIPTION RELATIONS
// ============================================================================
export const plansRelations = relations(plans, ({ many }) => ({
  subscriptions: many(subscriptions),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  client: one(clients, {
    fields: [subscriptions.clientId],
    references: [clients.id],
  }),
  plan: one(plans, {
    fields: [subscriptions.planId],
    references: [plans.id],
  }),
}));

// ============================================================================
// PAYMENT RELATIONS
// ============================================================================
export const paymentsRelations = relations(payments, ({ one }) => ({
  client: one(clients, {
    fields: [payments.clientId],
    references: [clients.id],
  }),
}));

// ============================================================================
// REPORT RELATIONS
// ============================================================================
export const monthlyReportsRelations = relations(monthlyReports, ({ one }) => ({
  client: one(clients, {
    fields: [monthlyReports.clientId],
    references: [clients.id],
  }),
}));

// ============================================================================
// PROSPECT + LEAD RELATIONS
// ============================================================================
export const channelProspectsRelations = relations(channelProspects, ({ one }) => ({
  lead: one(leads, {
    fields: [channelProspects.id],
    references: [leads.prospectId],
  }),
}));

export const leadsRelations = relations(leads, ({ one, many }) => ({
  prospect: one(channelProspects, {
    fields: [leads.prospectId],
    references: [channelProspects.id],
  }),
  emailDrafts: many(emailDrafts),
  statusEvents: many(leadStatusEvents),
}));

// ============================================================================
// EMAIL DRAFT RELATIONS
// ============================================================================
export const emailDraftsRelations = relations(emailDrafts, ({ one }) => ({
  lead: one(leads, {
    fields: [emailDrafts.leadId],
    references: [leads.id],
  }),
}));

// ============================================================================
// LEAD STATUS EVENT RELATIONS
// ============================================================================
export const leadStatusEventsRelations = relations(leadStatusEvents, ({ one }) => ({
  lead: one(leads, {
    fields: [leadStatusEvents.leadId],
    references: [leads.id],
  }),
  triggeredBy: one(users, {
    fields: [leadStatusEvents.triggeredByUserId],
    references: [users.id],
  }),
}));

// ============================================================================
// NOTIFICATION RELATIONS
// ============================================================================
export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));
