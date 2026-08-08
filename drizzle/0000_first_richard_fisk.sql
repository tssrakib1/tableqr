CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`sort_order` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `media` (
	`id` int AUTO_INCREMENT NOT NULL,
	`mime_type` varchar(255) NOT NULL,
	`data` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `media_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_id` int NOT NULL,
	`product_id` int,
	`name` varchar(255) NOT NULL,
	`unit_price` decimal(10,2) NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`note` text,
	`line_total` decimal(10,2) NOT NULL,
	CONSTRAINT `order_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_number` int NOT NULL,
	`type` varchar(50) NOT NULL,
	`table_number` varchar(50),
	`customer_name` varchar(255) NOT NULL DEFAULT '',
	`customer_phone` varchar(50) NOT NULL DEFAULT '',
	`address` varchar(255),
	`note` text,
	`subtotal` decimal(10,2) NOT NULL,
	`delivery_charge` decimal(10,2) NOT NULL DEFAULT '0',
	`total` decimal(10,2) NOT NULL,
	`payment_status` varchar(50) NOT NULL DEFAULT 'pending',
	`status` varchar(50) NOT NULL DEFAULT 'new',
	`payment_method` varchar(50),
	`invoice_id` varchar(255),
	`transaction_id` varchar(255),
	`public_token` varchar(255) NOT NULL,
	`completed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `orders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`category_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` varchar(2048) NOT NULL DEFAULT '',
	`image_url` varchar(2048),
	`price` decimal(10,2) NOT NULL DEFAULT '0',
	`is_available` boolean NOT NULL DEFAULT true,
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` int NOT NULL DEFAULT 1,
	`restaurant_name` varchar(255) NOT NULL DEFAULT 'My Restaurant',
	`tagline` varchar(255) NOT NULL DEFAULT 'Fresh food, fast service',
	`logo_url` text,
	`cover_url` text,
	`address` varchar(255) NOT NULL DEFAULT '',
	`phone` varchar(50) NOT NULL DEFAULT '',
	`business_hours` varchar(255) NOT NULL DEFAULT '11:00 AM - 11:00 PM',
	`theme_color` varchar(50) NOT NULL DEFAULT '#e11d48',
	`currency` varchar(10) NOT NULL DEFAULT 'BDT',
	`currency_symbol` varchar(10) NOT NULL DEFAULT '৳',
	`delivery_enabled` boolean NOT NULL DEFAULT true,
	`delivery_charge` decimal(10,2) NOT NULL DEFAULT '60',
	`minimum_order` decimal(10,2) NOT NULL DEFAULT '200',
	`uddoktapay_api_key` varchar(255) NOT NULL DEFAULT '',
	`uddoktapay_base_url` varchar(2048) NOT NULL DEFAULT 'https://sandbox.uddoktapay.com',
	`uddoktapay_mode` varchar(50) NOT NULL DEFAULT 'sandbox',
	`payment_enabled` boolean NOT NULL DEFAULT false,
	`cash_payment_enabled` boolean NOT NULL DEFAULT true,
	`bkash_enabled` boolean NOT NULL DEFAULT false,
	`bkash_number` varchar(50) NOT NULL DEFAULT '',
	`bkash_account_type` varchar(50) NOT NULL DEFAULT 'Personal',
	`bkash_description` varchar(255) NOT NULL DEFAULT '',
	`bkash_display_name` varchar(255) NOT NULL DEFAULT 'bKash',
	`bkash_logo_url` varchar(2048) NOT NULL DEFAULT '',
	`nagad_enabled` boolean NOT NULL DEFAULT false,
	`nagad_number` varchar(50) NOT NULL DEFAULT '',
	`nagad_account_type` varchar(50) NOT NULL DEFAULT 'Personal',
	`nagad_description` varchar(255) NOT NULL DEFAULT '',
	`nagad_display_name` varchar(255) NOT NULL DEFAULT 'Nagad',
	`nagad_logo_url` varchar(2048) NOT NULL DEFAULT '',
	`rocket_enabled` boolean NOT NULL DEFAULT false,
	`rocket_number` varchar(50) NOT NULL DEFAULT '',
	`rocket_account_type` varchar(50) NOT NULL DEFAULT 'Personal',
	`rocket_description` varchar(255) NOT NULL DEFAULT '',
	`rocket_display_name` varchar(255) NOT NULL DEFAULT 'Rocket',
	`rocket_logo_url` varchar(2048) NOT NULL DEFAULT '',
	`admin_password_hash` varchar(255) NOT NULL DEFAULT '',
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `settings_id` PRIMARY KEY(`id`)
) ROW_FORMAT=DYNAMIC;
--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_order_id_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;--> statement-breakpoint
CREATE INDEX `categories_sort_idx` ON `categories` (`sort_order`);--> statement-breakpoint
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `orders_created_idx` ON `orders` (`created_at`);--> statement-breakpoint
CREATE INDEX `orders_status_idx` ON `orders` (`status`);--> statement-breakpoint
CREATE INDEX `products_category_idx` ON `products` (`category_id`);