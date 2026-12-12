CREATE TABLE `survey_checkouts` (
	`id` text PRIMARY KEY NOT NULL,
	`key_hash` text NOT NULL,
	`dataset` text NOT NULL,
	`pass` integer NOT NULL,
	`purpose` text NOT NULL,
	`started` integer NOT NULL,
	`expires` integer NOT NULL,
	`search` text NOT NULL,
	`method` text NOT NULL,
	`verifier` text NOT NULL,
	`early_sha256` text NOT NULL,
	`series_sha256` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `survey_checkouts_key_hash_unique` ON `survey_checkouts` (`key_hash`);