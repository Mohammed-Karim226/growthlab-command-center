import { publicProcedure, router, protectedProcedure, adminProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { LEAD_STATUSES, SUBSCRIPTION_STATUSES, PAYMENT_STATUSES, PLATFORMS } from "@shared/types";

// Reusable Zod enum built from the shared constant
const zLeadStatus = z.enum(LEAD_STATUSES);
const zSubscriptionStatus = z.enum(SUBSCRIPTION_STATUSES);
const zPaymentStatus = z.enum(PAYMENT_STATUSES);
const zPlatform = z.enum(PLATFORMS);

// ============================================================================
// CLIENTS ROUTER
// ============================================================================

const clientsRouter = router({
  list: adminProcedure.query(async () => {
    return db.listClients(100, 0);
  }),

  create: adminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        email: z.string().email().optional(),
        youtubeChannel: z.string().optional(),
        niche: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await db.createClient(input);
      return { success: true };
    }),

  getById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return db.getClientById(input.id);
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        youtubeChannel: z.string().optional(),
        niche: z.string().optional(),
        status: z.enum(["active", "trial", "paused", "archived"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateClient(id, data);
      return { success: true };
    }),
});

// ============================================================================
// GMAIL ACCOUNTS ROUTER
// ============================================================================

const gmailRouter = router({
  listByClient: protectedProcedure
    .input(z.object({ clientId: z.number() }))
    .query(async ({ input, ctx }) => {
      // Verify client ownership or admin
      if (ctx.user?.role !== "admin" && ctx.user?.clientId !== input.clientId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return db.getGmailAccountsByClientId(input.clientId);
    }),

  create: protectedProcedure
    .input(
      z.object({
        clientId: z.number(),
        email: z.string().email(),
        googleAccountId: z.string(),
        accessToken: z.string().optional(),
        refreshToken: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Verify client ownership or admin
      if (ctx.user?.role !== "admin" && ctx.user?.clientId !== input.clientId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      await db.createGmailAccount(input);
      return { success: true };
    }),
});

// ============================================================================
// MANAGED ACCOUNTS ROUTER
// ============================================================================

const accountsRouter = router({
  listByGmail: protectedProcedure
    .input(z.object({ gmailAccountId: z.number() }))
    .query(async ({ input }) => {
      return db.getManagedAccountsByGmailId(input.gmailAccountId);
    }),

  create: protectedProcedure
    .input(
      z.object({
        gmailAccountId: z.number(),
        clientId: z.number(),
        platform: zPlatform,
        handle: z.string().min(1),
        platformAccountId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin" && ctx.user?.clientId !== input.clientId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      await db.createManagedAccount(input);
      return { success: true };
    }),
});

// ============================================================================
// PLANS ROUTER
// ============================================================================

const plansRouter = router({
  list: publicProcedure.query(async () => {
    return db.listPlans();
  }),

  create: adminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        priceMonthly: z.number().positive(),
        reelsPerDay: z.number().optional(),
        platforms: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      await db.createPlan(input);
      return { success: true };
    }),
});

// ============================================================================
// SUBSCRIPTIONS ROUTER
// ============================================================================

const subscriptionsRouter = router({
  getByClient: protectedProcedure
    .input(z.object({ clientId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin" && ctx.user?.clientId !== input.clientId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return db.getSubscriptionByClientId(input.clientId);
    }),

  create: adminProcedure
    .input(
      z.object({
        clientId: z.number(),
        planId: z.number(),
        renewsAt: z.date(),
      })
    )
    .mutation(async ({ input }) => {
      await db.createSubscription(input);
      return { success: true };
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        status: zSubscriptionStatus.optional(),
        renewsAt: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateSubscription(id, data);
      return { success: true };
    }),
});

// ============================================================================
// PAYMENTS ROUTER
// ============================================================================

const paymentsRouter = router({
  listByClient: protectedProcedure
    .input(z.object({ clientId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin" && ctx.user?.clientId !== input.clientId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return db.getPaymentsByClientId(input.clientId);
    }),

  create: adminProcedure
    .input(
      z.object({
        clientId: z.number(),
        amount: z.number().positive(),
        month: z.date(),
        status: zPaymentStatus.optional(),
        provider: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await db.createPayment(input);
      return { success: true };
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        status: zPaymentStatus.optional(),
        paidAt: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updatePayment(id, data);
      return { success: true };
    }),
});

// ============================================================================
// REPORTS ROUTER
// ============================================================================

const reportsRouter = router({
  listByClient: protectedProcedure
    .input(z.object({ clientId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin" && ctx.user?.clientId !== input.clientId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return db.getReportsByClientId(input.clientId);
    }),

  getLatest: protectedProcedure
    .input(z.object({ clientId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin" && ctx.user?.clientId !== input.clientId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return db.getLatestReportByClientId(input.clientId);
    }),

  create: adminProcedure
    .input(
      z.object({
        clientId: z.number(),
        periodStart: z.date(),
        periodEnd: z.date(),
        metricsJson: z.record(z.string(), z.unknown()).optional(),
        pdfUrl: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await db.createMonthlyReport(input);
      return { success: true };
    }),
});

// ============================================================================
// PROSPECTS ROUTER
// ============================================================================

const prospectsRouter = router({
  searchByNiche: adminProcedure
    .input(
      z.object({
        niche: z.string(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      return db.getProspectsByNiche(input.niche, input.limit, input.offset);
    }),

  searchBySubscriberRange: adminProcedure
    .input(
      z.object({
        minSubs: z.number(),
        maxSubs: z.number(),
        niche: z.string().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      return db.getProspectsBySubscriberRange(
        input.minSubs,
        input.maxSubs,
        input.niche,
        input.limit,
        input.offset
      );
    }),

  create: adminProcedure
    .input(
      z.object({
        youtubeChannelId: z.string(),
        title: z.string(),
        subscriberCount: z.number(),
        niche: z.string().optional(),
        description: z.string().optional(),
        contactEmail: z.string().email().optional(),
        thumbnailUrl: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await db.createChannelProspect(input);
      return { success: true };
    }),
});

// ============================================================================
// LEADS ROUTER
// ============================================================================

const leadsRouter = router({
  listByStatus: adminProcedure
    .input(
      z.object({
        status: zLeadStatus,
        limit: z.number().optional(),
        offset: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      return db.listLeadsByStatus(input.status, input.limit, input.offset);
    }),

  getById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return db.getLeadById(input.id);
    }),

  create: adminProcedure
    .input(z.object({ prospectId: z.number() }))
    .mutation(async ({ input }) => {
      await db.createLead(input);
      return { success: true };
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        status: zLeadStatus,
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateLead(id, data);
      // Create status event for audit trail
      const lead = await db.getLeadById(id);
      if (lead) {
        await db.createLeadStatusEvent({
          leadId: id,
          status: data.status,
        });
      }
      return { success: true };
    }),
});

// ============================================================================
// EMAIL DRAFTS ROUTER
// ============================================================================

const emailRouter = router({
  getByLead: adminProcedure
    .input(z.object({ leadId: z.number() }))
    .query(async ({ input }) => {
      return db.getEmailDraftsByLeadId(input.leadId);
    }),

  getLatestByLead: adminProcedure
    .input(z.object({ leadId: z.number() }))
    .query(async ({ input }) => {
      return db.getLatestEmailDraftByLeadId(input.leadId);
    }),

  create: adminProcedure
    .input(
      z.object({
        leadId: z.number(),
        subject: z.string(),
        bodyHtml: z.string(),
        bodyText: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      await db.createEmailDraft(input);
      return { success: true };
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        subject: z.string().optional(),
        bodyHtml: z.string().optional(),
        bodyText: z.string().optional(),
        editedByHuman: z.boolean().optional(),
        approvedAt: z.date().optional(),
        sentAt: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateEmailDraft(id, data);
      return { success: true };
    }),
});

// ============================================================================
// NOTIFICATIONS ROUTER
// ============================================================================

const notificationsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user?.id) throw new TRPCError({ code: "UNAUTHORIZED" });
    return db.getNotificationsByUserId(ctx.user.id, 20);
  }),

  markAsRead: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.markNotificationAsRead(input.id);
      return { success: true };
    }),
});

// ============================================================================
// MAIN ROUTER
// ============================================================================

export const appRouter = router({
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(() => {
      // Cookie clearing will be handled in the API route handler
      return {
        success: true,
      } as const;
    }),
  }),

  // Feature routers
  clients: clientsRouter,
  gmail: gmailRouter,
  accounts: accountsRouter,
  plans: plansRouter,
  subscriptions: subscriptionsRouter,
  payments: paymentsRouter,
  reports: reportsRouter,
  prospects: prospectsRouter,
  leads: leadsRouter,
  email: emailRouter,
  notifications: notificationsRouter,
});

export type AppRouter = typeof appRouter;
