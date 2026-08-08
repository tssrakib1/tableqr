CREATE TABLE IF NOT EXISTS `delivery_provider_configs` (
  `id` int AUTO_INCREMENT NOT NULL,
  `provider` varchar(50) NOT NULL,
  `enabled` boolean NOT NULL DEFAULT false,
  `config` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `delivery_provider_configs_id` PRIMARY KEY (`id`)
);

CREATE UNIQUE INDEX `delivery_provider_configs_provider_idx` ON `delivery_provider_configs` (`provider`);
