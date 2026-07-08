CREATE TABLE `channel_prospects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`youtubeChannelId` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`subscriberCount` int NOT NULL,
	`niche` varchar(255),
	`description` text,
	`contactEmail` varchar(320),
	`thumbnailUrl` varchar(512),
	`discoveredAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `channel_prospects_id` PRIMARY KEY(`id`),
	CONSTRAINT `channel_prospects_youtubeChannelId_unique` UNIQUE(`youtubeChannelId`)
);
--> statement-breakpoint
CREATE TABLE `clients` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(320),
	`youtubeChannel` varchar(255),
	`niche` varchar(255),
	`subscriberCountAtStart` int,
	`status` enum('active','trial','paused','archived') DEFAULT 'active',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `clients_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `email_drafts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`leadId` int NOT NULL,
	`subject` varchar(255) NOT NULL,
	`bodyHtml` text NOT NULL,
	`bodyText` text NOT NULL,
	`version` int DEFAULT 1,
	`editedByHuman` boolean DEFAULT false,
	`approvedAt` timestamp,
	`sentAt` timestamp,
	`sentFromGmail` varchar(320),
	`failureReason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `email_drafts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gmail_accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`clientId` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`googleAccountId` varchar(255) NOT NULL,
	`accessToken` text,
	`refreshToken` text,
	`tokenExpiresAt` timestamp,
	`isConnected` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gmail_accounts_id` PRIMARY KEY(`id`),
	CONSTRAINT `client_email_idx` UNIQUE(`clientId`,`email`)
);
--> statement-breakpoint
CREATE TABLE `lead_status_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`leadId` int NOT NULL,
	`status` enum('DISCOVERED','DRAFT_GENERATED','PENDING_REVIEW','APPROVED','SENT','OPENED','REPLIED','ACCEPTED','REJECTED','IN_CALL','CONVERTED','ARCHIVED') NOT NULL,
	`note` text,
	`triggeredByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lead_status_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`prospectId` int NOT NULL,
	`status` enum('DISCOVERED','DRAFT_GENERATED','PENDING_REVIEW','APPROVED','SENT','OPENED','REPLIED','ACCEPTED','REJECTED','IN_CALL','CONVERTED','ARCHIVED') DEFAULT 'DISCOVERED',
	`assignedToUserId` int,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`),
	CONSTRAINT `leads_prospectId_unique` UNIQUE(`prospectId`)
);
--> statement-breakpoint
CREATE TABLE `managed_accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`gmailAccountId` int NOT NULL,
	`clientId` int NOT NULL,
	`platform` enum('FACEBOOK','INSTAGRAM','TIKTOK','YOUTUBE') NOT NULL,
	`handle` varchar(255) NOT NULL,
	`platformAccountId` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `managed_accounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `monthly_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`clientId` int NOT NULL,
	`periodStart` timestamp NOT NULL,
	`periodEnd` timestamp NOT NULL,
	`metricsJson` json,
	`pdfUrl` varchar(512),
	`generatedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `monthly_reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('PROSPECT_BATCH_READY','DRAFT_READY_FOR_REVIEW','PAYMENT_OVERDUE','REPORT_GENERATED','EMAIL_SEND_FAILED','LEAD_REPLIED') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text,
	`relatedEntityId` int,
	`isRead` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`clientId` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`month` timestamp NOT NULL,
	`paidAt` timestamp,
	`status` enum('paid','pending','overdue','failed') DEFAULT 'pending',
	`provider` varchar(64),
	`providerRef` varchar(255),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`priceMonthly` decimal(10,2) NOT NULL,
	`reelsPerDay` int DEFAULT 6,
	`platforms` json DEFAULT ('[]'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `plans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`clientId` int NOT NULL,
	`planId` int NOT NULL,
	`status` enum('ACTIVE','PAST_DUE','CANCELED','TRIAL') DEFAULT 'TRIAL',
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`renewsAt` timestamp NOT NULL,
	`canceledAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `subscriptions_clientId_unique` UNIQUE(`clientId`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `clientId` int;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_email_unique` UNIQUE(`email`);--> statement-breakpoint
CREATE INDEX `prospect_niche_idx` ON `channel_prospects` (`niche`);--> statement-breakpoint
CREATE INDEX `prospect_subscriber_idx` ON `channel_prospects` (`subscriberCount`);--> statement-breakpoint
CREATE INDEX `email_idx` ON `clients` (`email`);--> statement-breakpoint
CREATE INDEX `draft_lead_idx` ON `email_drafts` (`leadId`);--> statement-breakpoint
CREATE INDEX `event_lead_idx` ON `lead_status_events` (`leadId`);--> statement-breakpoint
CREATE INDEX `event_status_idx` ON `lead_status_events` (`status`);--> statement-breakpoint
CREATE INDEX `lead_status_idx` ON `leads` (`status`);--> statement-breakpoint
CREATE INDEX `lead_assigned_idx` ON `leads` (`assignedToUserId`);--> statement-breakpoint
CREATE INDEX `gmail_account_idx` ON `managed_accounts` (`gmailAccountId`);--> statement-breakpoint
CREATE INDEX `client_idx` ON `managed_accounts` (`clientId`);--> statement-breakpoint
CREATE INDEX `report_client_idx` ON `monthly_reports` (`clientId`);--> statement-breakpoint
CREATE INDEX `report_period_idx` ON `monthly_reports` (`periodStart`,`periodEnd`);--> statement-breakpoint
CREATE INDEX `notification_user_idx` ON `notifications` (`userId`);--> statement-breakpoint
CREATE INDEX `payment_client_idx` ON `payments` (`clientId`);--> statement-breakpoint
CREATE INDEX `payment_month_idx` ON `payments` (`month`);--> statement-breakpoint
CREATE INDEX `subscription_client_idx` ON `subscriptions` (`clientId`);