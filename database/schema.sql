SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS material_progress;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS enrollments;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS pretest_questions;
DROP TABLE IF EXISTS pretests;
DROP TABLE IF EXISTS quiz_questions;
DROP TABLE IF EXISTS materials;
DROP TABLE IF EXISTS course_modules;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS tutors;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================ users ============================
CREATE TABLE users (
  id                 BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name          VARCHAR(100)    NOT NULL,
  username           VARCHAR(50)     NOT NULL,
  email              VARCHAR(150)    NOT NULL,
  password_hash      VARCHAR(255)    NOT NULL,
  phone_number       VARCHAR(20)     DEFAULT NULL,
  gender             ENUM('male','female') DEFAULT NULL,
  avatar_url         VARCHAR(255)    DEFAULT NULL,
  role               ENUM('student','admin') NOT NULL DEFAULT 'student',
  is_active          BOOLEAN         NOT NULL DEFAULT TRUE,
  is_verified        BOOLEAN         NOT NULL DEFAULT FALSE,
  verification_token VARCHAR(100)    DEFAULT NULL,
  created_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_username (username),
  KEY idx_users_verification_token (verification_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================== categories =========================
CREATE TABLE categories (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(80)  NOT NULL,
  slug        VARCHAR(100) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================ tutors ===========================
CREATE TABLE tutors (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(100)    NOT NULL,
  job_title  VARCHAR(120)    DEFAULT NULL,
  company    VARCHAR(120)    DEFAULT NULL,
  avatar_url VARCHAR(255)    DEFAULT NULL,
  bio        TEXT            DEFAULT NULL,
  created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================ courses ==========================
CREATE TABLE courses (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id    INT UNSIGNED    NOT NULL,
  tutor_id       BIGINT UNSIGNED NOT NULL,
  title          VARCHAR(150)    NOT NULL,
  slug           VARCHAR(180)    NOT NULL,
  headline       VARCHAR(255)    DEFAULT NULL,
  description    TEXT            DEFAULT NULL,
  image_url      VARCHAR(255)    DEFAULT NULL,
  price          DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  rating_average DECIMAL(3,2)    NOT NULL DEFAULT 0.00,
  rating_count   INT UNSIGNED    NOT NULL DEFAULT 0,
  is_published   BOOLEAN         NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_courses_slug (slug),
  KEY idx_courses_category_id (category_id),
  KEY idx_courses_tutor_id (tutor_id),
  CONSTRAINT fk_courses_categories FOREIGN KEY (category_id) REFERENCES categories (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_courses_tutors     FOREIGN KEY (tutor_id)    REFERENCES tutors (id)     ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ======================== course_modules ======================
CREATE TABLE course_modules (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  course_id  BIGINT UNSIGNED NOT NULL,
  title      VARCHAR(150)    NOT NULL,
  position   SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_course_modules_course_id (course_id),
  CONSTRAINT fk_course_modules_courses FOREIGN KEY (course_id) REFERENCES courses (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================== materials =========================
CREATE TABLE materials (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  module_id        BIGINT UNSIGNED NOT NULL,
  type             ENUM('video','summary','quiz') NOT NULL,
  title            VARCHAR(150)    NOT NULL,
  content          TEXT            DEFAULT NULL,
  video_url        VARCHAR(255)    DEFAULT NULL,
  duration_minutes SMALLINT UNSIGNED DEFAULT NULL,
  position         SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_materials_module_id (module_id),
  CONSTRAINT fk_materials_modules FOREIGN KEY (module_id) REFERENCES course_modules (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ======================== quiz_questions =======================
CREATE TABLE quiz_questions (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  material_id   BIGINT UNSIGNED NOT NULL,
  question      TEXT            NOT NULL,
  options       JSON            NOT NULL,
  correct_index TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_quiz_questions_material_id (material_id),
  CONSTRAINT fk_quiz_questions_materials FOREIGN KEY (material_id) REFERENCES materials (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================== pretests ==========================
CREATE TABLE pretests (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  course_id       BIGINT UNSIGNED NOT NULL,
  title           VARCHAR(150)    NOT NULL,
  total_questions SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pretests_course_id (course_id),
  CONSTRAINT fk_pretests_courses FOREIGN KEY (course_id) REFERENCES courses (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ======================= pretest_questions =====================
CREATE TABLE pretest_questions (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  pretest_id    BIGINT UNSIGNED NOT NULL,
  question      TEXT            NOT NULL,
  options       JSON            NOT NULL,
  correct_index TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_pretest_questions_pretest_id (pretest_id),
  CONSTRAINT fk_pretest_questions_pretests FOREIGN KEY (pretest_id) REFERENCES pretests (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================ orders ===========================
CREATE TABLE orders (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_code   VARCHAR(40)     NOT NULL,
  user_id      BIGINT UNSIGNED NOT NULL,
  course_id    BIGINT UNSIGNED NOT NULL,
  item_price   DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  admin_fee    DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  status       ENUM('pending','success','failed') NOT NULL DEFAULT 'pending',
  expires_at   DATETIME        DEFAULT NULL,
  created_at   TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_orders_order_code (order_code),
  KEY idx_orders_user_id (user_id),
  KEY idx_orders_course_id (course_id),
  KEY idx_orders_user_status (user_id, status),
  CONSTRAINT fk_orders_users   FOREIGN KEY (user_id)   REFERENCES users (id)   ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_orders_courses FOREIGN KEY (course_id) REFERENCES courses (id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================== payments ==========================
CREATE TABLE payments (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id       BIGINT UNSIGNED NOT NULL,
  payment_method VARCHAR(50)     NOT NULL,
  amount         DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  status         ENUM('pending','paid','failed') NOT NULL DEFAULT 'pending',
  reference_no   VARCHAR(100)    DEFAULT NULL,
  paid_at        DATETIME        DEFAULT NULL,
  created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_payments_order_id (order_id),
  UNIQUE KEY uq_payments_reference_no (reference_no),
  CONSTRAINT fk_payments_orders FOREIGN KEY (order_id) REFERENCES orders (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================== enrollments ========================
CREATE TABLE enrollments (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id          BIGINT UNSIGNED NOT NULL,
  course_id        BIGINT UNSIGNED NOT NULL,
  order_id         BIGINT UNSIGNED DEFAULT NULL,
  progress_percent TINYINT UNSIGNED NOT NULL DEFAULT 0,
  status           ENUM('not_started','ongoing','completed') NOT NULL DEFAULT 'not_started',
  is_certified     BOOLEAN         NOT NULL DEFAULT FALSE,
  enrolled_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at     DATETIME        DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_enrollments_user_course (user_id, course_id),
  UNIQUE KEY uq_enrollments_order_id (order_id),
  KEY idx_enrollments_user_id (user_id),
  KEY idx_enrollments_course_id (course_id),
  CONSTRAINT fk_enrollments_users   FOREIGN KEY (user_id)   REFERENCES users (id)   ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_courses FOREIGN KEY (course_id) REFERENCES courses (id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_orders  FOREIGN KEY (order_id)  REFERENCES orders (id)  ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ======================= material_progress =====================
CREATE TABLE material_progress (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  enrollment_id BIGINT UNSIGNED NOT NULL,
  material_id   BIGINT UNSIGNED NOT NULL,
  is_completed  BOOLEAN         NOT NULL DEFAULT FALSE,
  completed_at  DATETIME        DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_material_progress (enrollment_id, material_id),
  KEY idx_material_progress_material_id (material_id),
  CONSTRAINT fk_material_progress_enrollments FOREIGN KEY (enrollment_id) REFERENCES enrollments (id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_material_progress_materials   FOREIGN KEY (material_id)   REFERENCES materials (id)   ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================ reviews ==========================
CREATE TABLE reviews (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    BIGINT UNSIGNED NOT NULL,
  course_id  BIGINT UNSIGNED NOT NULL,
  rating     DECIMAL(2,1)    NOT NULL DEFAULT 0.0,
  comment    TEXT            DEFAULT NULL,
  created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_reviews_user_course (user_id, course_id),
  KEY idx_reviews_course_id (course_id),
  CONSTRAINT fk_reviews_users   FOREIGN KEY (user_id)   REFERENCES users (id)   ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_reviews_courses FOREIGN KEY (course_id) REFERENCES courses (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
