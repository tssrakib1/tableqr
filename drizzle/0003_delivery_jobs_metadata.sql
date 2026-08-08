ALTER TABLE `delivery_jobs`
  ADD COLUMN IF NOT EXISTS `vehicle_type` varchar(100),
  ADD COLUMN IF NOT EXISTS `requested_by` int,
  ADD COLUMN IF NOT EXISTS `assigned_at` timestamp NULL,
  ADD COLUMN IF NOT EXISTS `failure_reason` text;
