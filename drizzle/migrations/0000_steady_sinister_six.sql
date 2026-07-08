DO $$ BEGIN
  CREATE TYPE "user_role" AS ENUM ('user', 'admin');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  CREATE TYPE "client_status" AS ENUM ('active', 'trial', 'paused', 'archived');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  CREATE TYPE "social_platform" AS ENUM ('FACEBOOK', 'INSTAGRAM', 'TIKTOK', 'YOUTUBE');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  CREATE TYPE "subscription_status" AS ENUM ('ACTIVE', 'PAST_DUE', 'CANCELED', 'TRIAL');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  CREATE TYPE "payment_status" AS ENUM ('paid', 'pending', 'overdue', 'failed');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  CREATE TYPE "lead_status" AS ENUM ('DISCOVERED', 'DRAFT_GENERATED', 'PENDING_REVIEW', 'APPROVED', 'SENT', 'OPENED', 'REPLIED', 'ACCEPTED', 'REJECTED', 'IN_CALL', 'CONVERTED', 'ARCHIVED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  CREATE TYPE "lead_status_event" AS ENUM ('DISCOVERED', 'DRAFT_GENERATED', 'PENDING_REVIEW', 'APPROVED', 'SENT', 'OPENED', 'REPLIED', 'ACCEPTED', 'REJECTED', 'IN_CALL', 'CONVERTED', 'ARCHIVED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  CREATE TYPE "notification_type" AS ENUM ('PROSPECT_BATCH_READY', 'DRAFT_READY_FOR_REVIEW', 'PAYMENT_OVERDUE', 'REPORT_GENERATED', 'EMAIL_SEND_FAILED', 'LEAD_REPLIED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "channel_prospects" (
	"id" serial PRIMARY KEY NOT NULL,
	"youtubeChannelId" varchar(255) NOT NULL,
	"title" varchar(255) NOT NULL,
	"subscriberCount" integer NOT NULL,
	"niche" varchar(255),
	"description" text,
	"contactEmail" varchar(320),
	"thumbnailUrl" varchar(512),
	"discoveredAt" timestamp DEFAULT now() NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "channel_prospects_youtubeChannelId_unique" UNIQUE("youtubeChannelId")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "clients" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(320),
	"youtubeChannel" varchar(255),
	"niche" varchar(255),
	"subscriberCountAtStart" integer,
	"status" "client_status" DEFAULT 'active',
	"notes" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "email_drafts" (
	"id" serial PRIMARY KEY NOT NULL,
	"leadId" integer NOT NULL,
	"subject" varchar(255) NOT NULL,
	"bodyHtml" text NOT NULL,
	"bodyText" text NOT NULL,
	"version" integer DEFAULT 1,
	"editedByHuman" boolean DEFAULT false,
	"approvedAt" timestamp,
	"sentAt" timestamp,
	"sentFromGmail" varchar(320),
	"failureReason" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "gmail_accounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"clientId" integer NOT NULL,
	"email" varchar(320) NOT NULL,
	"googleAccountId" varchar(255) NOT NULL,
	"accessToken" text,
	"refreshToken" text,
	"tokenExpiresAt" timestamp,
	"isConnected" boolean DEFAULT true,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "lead_status_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"leadId" integer NOT NULL,
	"status" "lead_status_event" NOT NULL,
	"note" text,
	"triggeredByUserId" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "leads" (
	"id" serial PRIMARY KEY NOT NULL,
	"prospectId" integer NOT NULL,
	"status" "lead_status" DEFAULT 'DISCOVERED',
	"assignedToUserId" integer,
	"notes" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "leads_prospectId_unique" UNIQUE("prospectId")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "managed_accounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"gmailAccountId" integer NOT NULL,
	"clientId" integer NOT NULL,
	"platform" "social_platform" NOT NULL,
	"handle" varchar(255) NOT NULL,
	"platformAccountId" varchar(255),
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "monthly_reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"clientId" integer NOT NULL,
	"periodStart" timestamp NOT NULL,
	"periodEnd" timestamp NOT NULL,
	"metricsJson" jsonb,
	"pdfUrl" varchar(512),
	"generatedAt" timestamp DEFAULT now() NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" integer NOT NULL,
	"type" "notification_type" NOT NULL,
	"title" varchar(255) NOT NULL,
	"message" text,
	"relatedEntityId" integer,
	"isRead" boolean DEFAULT false,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "payments" (
	"id" serial PRIMARY KEY NOT NULL,
	"clientId" integer NOT NULL,
	"amount" numeric(10, 2) NOT NULL,
	"month" timestamp NOT NULL,
	"paidAt" timestamp,
	"status" "payment_status" DEFAULT 'pending',
	"provider" varchar(64),
	"providerRef" varchar(255),
	"notes" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "plans" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"priceMonthly" numeric(10, 2) NOT NULL,
	"reelsPerDay" integer DEFAULT 6,
	"platforms" jsonb DEFAULT '[]'::jsonb,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "subscriptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"clientId" integer NOT NULL,
	"planId" integer NOT NULL,
	"status" "subscription_status" DEFAULT 'TRIAL',
	"startedAt" timestamp DEFAULT now() NOT NULL,
	"renewsAt" timestamp NOT NULL,
	"canceledAt" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "subscriptions_clientId_unique" UNIQUE("clientId")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"openId" varchar(64) NOT NULL,
	"name" text,
	"email" varchar(320),
	"loginMethod" varchar(64),
	"role" "user_role" DEFAULT 'user' NOT NULL,
	"clientId" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"lastSignedIn" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_openId_unique" UNIQUE("openId"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "prospect_niche_idx" ON "channel_prospects" USING btree ("niche");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "prospect_subscriber_idx" ON "channel_prospects" USING btree ("subscriberCount");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "email_idx" ON "clients" USING btree ("email");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "draft_lead_idx" ON "email_drafts" USING btree ("leadId");
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "client_email_idx" ON "gmail_accounts" USING btree ("clientId","email");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "event_lead_idx" ON "lead_status_events" USING btree ("leadId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "event_status_idx" ON "lead_status_events" USING btree ("status");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "lead_status_idx" ON "leads" USING btree ("status");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "lead_assigned_idx" ON "leads" USING btree ("assignedToUserId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "gmail_account_idx" ON "managed_accounts" USING btree ("gmailAccountId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "client_idx" ON "managed_accounts" USING btree ("clientId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "report_client_idx" ON "monthly_reports" USING btree ("clientId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "report_period_idx" ON "monthly_reports" USING btree ("periodStart","periodEnd");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "notification_user_idx" ON "notifications" USING btree ("userId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "payment_client_idx" ON "payments" USING btree ("clientId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "payment_month_idx" ON "payments" USING btree ("month");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "subscription_client_idx" ON "subscriptions" USING btree ("clientId");
