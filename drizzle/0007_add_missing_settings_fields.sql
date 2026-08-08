-- Drizzle migration: add missing settings columns from current schema
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `paperfly_merchant_code` varchar(255) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `paperfly_username` varchar(255) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `paperfly_password` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `paperfly_webhook_secret` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `ecourier_enabled` boolean NOT NULL DEFAULT false;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `ecourier_base_url` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `ecourier_api_key` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `ecourier_api_secret` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `ecourier_user_id` varchar(255) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `ecourier_webhook_secret` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_enabled` boolean NOT NULL DEFAULT false;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_provider_name` varchar(255) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_base_url` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_create_endpoint` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_status_endpoint` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_cancel_endpoint` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_auth_type` varchar(100) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_api_key` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_api_secret` text NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_header_name` varchar(255) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `custom_webhook_secret` text NOT NULL;
--> statement-breakpoint
