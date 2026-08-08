ALTER TABLE `orders` ADD COLUMN IF NOT EXISTS `paid_at` timestamp NULL;
--> statement-breakpoint
ALTER TABLE `orders` ADD COLUMN IF NOT EXISTS `paid_by` int NULL;
--> statement-breakpoint
ALTER TABLE `orders` MODIFY `payment_method` varchar(50) NOT NULL DEFAULT 'cash';
--> statement-breakpoint
ALTER TABLE `orders` MODIFY `payment_status` varchar(50) NOT NULL DEFAULT 'pending';
--> statement-breakpoint
UPDATE `orders`
SET `payment_method` = COALESCE(NULLIF(`payment_method`, ''), CASE WHEN `payment_status` = 'paid' THEN 'online' ELSE 'cash' END)
WHERE `payment_method` IS NULL OR `payment_method` = '';
--> statement-breakpoint
UPDATE `orders`
SET `payment_status` = CASE
  WHEN `payment_status` = 'paid' THEN 'paid'
  WHEN `payment_status` = 'pending' AND `payment_method` = 'online' THEN 'pending'
  WHEN `payment_status` = 'pending' THEN 'unpaid'
  ELSE `payment_status`
END;
