CREATE TABLE `playlist_tag` (
	`userId` text NOT NULL,
	`playlistId` text NOT NULL,
	`tag` text NOT NULL,
	`createdAt` text NOT NULL,
	PRIMARY KEY(`userId`, `playlistId`, `tag`),
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
