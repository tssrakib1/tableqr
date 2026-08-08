ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `bkash_display_name` varchar(255) NOT NULL DEFAULT 'bKash';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `bkash_logo_url` varchar(2048) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `nagad_display_name` varchar(255) NOT NULL DEFAULT 'Nagad';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `nagad_logo_url` varchar(2048) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `rocket_display_name` varchar(255) NOT NULL DEFAULT 'Rocket';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `rocket_logo_url` varchar(2048) NOT NULL DEFAULT '';
