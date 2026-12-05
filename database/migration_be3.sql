ALTER TABLE users
  ADD COLUMN username VARCHAR(50) NOT NULL DEFAULT '' AFTER full_name;

ALTER TABLE users
  ADD COLUMN is_verified BOOLEAN NOT NULL DEFAULT FALSE AFTER is_active,
  ADD COLUMN verification_token VARCHAR(100) DEFAULT NULL AFTER is_verified;

ALTER TABLE users
  ADD UNIQUE KEY uq_users_username (username),
  ADD KEY idx_users_verification_token (verification_token);
