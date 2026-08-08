ALTER TABLE `settings` 
  ADD COLUMN IF NOT EXISTS `delivery_provider` varchar(50) NOT NULL DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS `provider_display_name` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `provider_account_id` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `provider_api_key` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `provider_api_secret` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `provider_endpoint` varchar(2048) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_enabled` boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS `pandago_environment` varchar(50) NOT NULL DEFAULT 'sandbox',
  ADD COLUMN IF NOT EXISTS `pandago_api_key` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_base_url` varchar(2048) NOT NULL DEFAULT 'https://api.pandago.com',
  ADD COLUMN IF NOT EXISTS `pandago_client_id` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_client_secret` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_shop_id` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_pickup_location_id` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_webhook_secret` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_pickup_name` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_pickup_phone` varchar(100) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_pickup_address` varchar(2048) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_pickup_latitude` varchar(32) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `pandago_pickup_longitude` varchar(32) NOT NULL DEFAULT ''; 
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS `delivery_jobs` (
  `id` int AUTO_INCREMENT NOT NULL,
  `order_id` int NOT NULL,
  `provider` varchar(50) NOT NULL DEFAULT 'manual',
  `provider_job_id` varchar(255),
  `status` varchar(50) NOT NULL DEFAULT 'requested',
  `rider_name` varchar(255),
  `rider_phone` varchar(50),
  `tracking_url` varchar(2048),
  `notes` text,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  `updated_at` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `delivery_jobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint

ALTER TABLE `delivery_jobs` ADD CONSTRAINT `delivery_jobs_order_id_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;
--> statement-breakpoint

CREATE INDEX IF NOT EXISTS `delivery_jobs_order_idx` ON `delivery_jobs` (`order_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `delivery_jobs_status_idx` ON `delivery_jobs` (`status`);
--> statement-breakpoint

ALTER TABLE `delivery_jobs`
  ADD COLUMN IF NOT EXISTS `vehicle_type` varchar(100),
  ADD COLUMN IF NOT EXISTS `requested_by` int,
  ADD COLUMN IF NOT EXISTS `assigned_at` timestamp NULL,
  ADD COLUMN IF NOT EXISTS `failure_reason` text;
