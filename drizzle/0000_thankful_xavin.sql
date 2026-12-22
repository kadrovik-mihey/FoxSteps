CREATE TABLE `pupils` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`name` text NOT NULL,
	`avatar` integer NOT NULL,
	`assigned` text DEFAULT '' NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `study` (
	`pupil` text NOT NULL,
	`lesson` text NOT NULL,
	`step` integer NOT NULL,
	`errors` integer NOT NULL,
	`best` integer NOT NULL,
	`runs` integer NOT NULL,
	`updated` integer NOT NULL,
	`miss` text DEFAULT '' NOT NULL,
	`version` integer NOT NULL,
	PRIMARY KEY(`pupil`, `lesson`),
	FOREIGN KEY (`pupil`) REFERENCES `pupils`(`id`) ON UPDATE no action ON DELETE cascade
);
