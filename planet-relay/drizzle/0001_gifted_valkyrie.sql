CREATE TABLE `gaia_claims` (
	`id` text PRIMARY KEY NOT NULL,
	`dataset` text NOT NULL,
	`source` text NOT NULL,
	`period` real NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `gaia_saved_claims` (
	`user_id` text NOT NULL,
	`claim_id` text NOT NULL,
	PRIMARY KEY(`user_id`, `claim_id`),
	FOREIGN KEY (`claim_id`) REFERENCES `gaia_claims`(`id`) ON UPDATE no action ON DELETE no action
);
