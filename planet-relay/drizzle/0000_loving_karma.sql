CREATE TABLE `reviews` (
	`user_id` text NOT NULL,
	`target_id` text NOT NULL,
	`verdict` text NOT NULL,
	`evidence` text NOT NULL,
	`event_day` text,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `target_id`)
);
