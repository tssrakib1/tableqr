ALTER TABLE `orders` ADD COLUMN IF NOT EXISTS `payment_sender_number` varchar(50) NULL;
--> statement-breakpoint
ALTER TABLE `orders` ADD COLUMN IF NOT EXISTS `payment_transaction_id` varchar(255) NULL;
--> statement-breakpoint
ALTER TABLE `orders` ADD COLUMN IF NOT EXISTS `payment_note` text NULL;
--> statement-breakpoint
ALTER TABLE `orders` ADD COLUMN IF NOT EXISTS `paid_at` timestamp NULL;
--> statement-breakpoint
ALTER TABLE `orders` ADD COLUMN IF NOT EXISTS `paid_by` int NULL;
--> statement-breakpoint
ALTER TABLE `orders` MODIFY `payment_status` varchar(50) NOT NULL DEFAULT 'unpaid';
--> statement-breakpoint
ALTER TABLE `orders` MODIFY `payment_method` varchar(50) NOT NULL DEFAULT 'cash';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `cash_payment_enabled` boolean NOT NULL DEFAULT true;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `bkash_enabled` boolean NOT NULL DEFAULT false;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `bkash_number` varchar(50) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `bkash_account_type` varchar(50) NOT NULL DEFAULT 'Personal';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `bkash_description` varchar(255) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `nagad_enabled` boolean NOT NULL DEFAULT false;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `nagad_number` varchar(50) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `nagad_account_type` varchar(50) NOT NULL DEFAULT 'Personal';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `nagad_description` varchar(255) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `rocket_enabled` boolean NOT NULL DEFAULT false;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `rocket_number` varchar(50) NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `rocket_account_type` varchar(50) NOT NULL DEFAULT 'Personal';
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN IF NOT EXISTS `rocket_description` varchar(255) NOT NULL DEFAULT '';
--> statement-breakpoint
UPDATE `orders`
SET `payment_status` = CASE
  WHEN `payment_status` = 'paid' THEN 'paid'
  WHEN `payment_status` = 'pending' AND `payment_method` = 'online' THEN 'pending_verification'
  WHEN `payment_status` = 'pending' THEN 'unpaid'
  ELSE `payment_status`
END;
--> statement-breakpoint
UPDATE `orders`
SET `payment_method` = CASE
  WHEN `payment_method` IN ('bkash', 'nagad', 'rocket', 'cash') THEN `payment_method`
  WHEN `payment_method` IN ('online', 'Sandbox Wallet') THEN 'cash'
  ELSE 'cash'
END
WHERE `payment_method` IS NULL OR `payment_method` = '';
