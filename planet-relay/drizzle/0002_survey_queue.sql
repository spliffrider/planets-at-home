CREATE TABLE `survey_reviews` (
	`dataset` text NOT NULL,
	`pass` integer NOT NULL,
	`key_hash` text NOT NULL,
	`id` text NOT NULL,
	`expires` integer NOT NULL,
	`finding` text,
	`result` text,
	`submitted` integer,
	`followup` integer DEFAULT false NOT NULL,
	PRIMARY KEY(`dataset`, `pass`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `survey_reviews_key_hash_unique` ON `survey_reviews` (`key_hash`);--> statement-breakpoint
CREATE UNIQUE INDEX `survey_reviews_id_unique` ON `survey_reviews` (`id`);