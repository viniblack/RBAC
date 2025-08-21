CREATE TABLE `users` (
  `id` INTEGER PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(100),
  `email` VARCHAR(255),
  `password` VARCHAR(255),
  `phone` VARCHAR(20),
  `role_id` INTEGER,
  `created_at` TIMESTAMP DEFAULT (CURRENT_TIMESTAMP),
  `deleted_at` TIMESTAMP,
  `updated_at` TIMESTAMP
);
