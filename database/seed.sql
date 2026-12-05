INSERT INTO users (full_name, username, email, password_hash, phone_number, gender, role, is_active, is_verified) VALUES
('Jenna Ortega',   'jenna', 'jenna@educourse.id',  '$2b$10$dummyhashvalueforseeddata000001', '081234567890', 'female', 'student', TRUE, TRUE),
('Budi Santoso',   'budi',  'budi@educourse.id',   '$2b$10$dummyhashvalueforseeddata000002', '081298765432', 'male',   'student', TRUE, TRUE),
('Admin Edu',      'admin', 'admin@educourse.id',  '$2b$10$dummyhashvalueforseeddata000003', '081200000000', 'male',   'admin',   TRUE, TRUE);

-- categories
INSERT INTO categories (name, slug, description) VALUES
('Pemasaran',         'pemasaran',         'Kelas seputar marketing & digital marketing'),
('Desain',            'desain',            'Kelas desain grafis & UI/UX'),
('Pengembangan Diri', 'pengembangan-diri', 'Kelas soft skill & pengembangan diri'),
('Bisnis',            'bisnis',            'Kelas kewirausahaan & manajemen bisnis');

-- tutors
INSERT INTO tutors (name, job_title, company, bio) VALUES
('Gregorius Edrik Lawanto', 'Senior Talent Acquisition', 'Wings Group', 'Berkarier di bidang HR selama lebih dari 3 tahun.'),
('Sarah Wijaya',            'Senior UI/UX Designer',     'Tokopedia',   'Desainer produk digital dengan pengalaman 5 tahun.'),
('Andi Pratama',            'Digital Marketing Lead',    'Gojek',       'Spesialis performance marketing & growth.');

-- courses
INSERT INTO courses (category_id, tutor_id, title, slug, headline, description, price, rating_average, rating_count, is_published) VALUES
(1, 3, 'Big 4 Auditor Financial Analyst', 'big-4-auditor-financial-analyst', 'Mulai transformasi dengan instruktur profesional, harga terjangkau.', 'Kelas lengkap menjadi financial analyst.', 300000.00, 3.50, 86, TRUE),
(2, 2, 'UI/UX Design Fundamental',        'uiux-design-fundamental',         'Pelajari dasar desain antarmuka yang menarik.',                     'Dari wireframe sampai prototype interaktif.',        250000.00, 4.70, 120, TRUE),
(1, 3, 'Digital Marketing Mastery',       'digital-marketing-mastery',       'Kuasai strategi pemasaran digital modern.',                         'SEO, SEM, social media, dan analytics.',             350000.00, 4.20, 64, TRUE),
(3, 1, 'Personal Branding 101',           'personal-branding-101',           'Bangun citra diri profesional.',                                    'Teknik membangun personal brand di era digital.',    150000.00, 4.00, 30, FALSE);

-- course_modules (untuk course 1)
INSERT INTO course_modules (course_id, title, position) VALUES
(1, 'Introduction to Financial Analysis', 1),
(1, 'Praktik Financial Analysis',         2);

-- materials (untuk module 1 & 2)
INSERT INTO materials (module_id, type, title, content, video_url, duration_minutes, position) VALUES
(1, 'video',   'Mengenal Financial Analysis', NULL, 'https://cdn.educourse.id/video/fa-1.mp4', 12, 1),
(1, 'summary', 'Rangkuman: Financial Analysis', 'Inti materi financial analysis...', NULL, 5, 2),
(1, 'quiz',    'Quiz: Financial Analysis', NULL, NULL, NULL, 3),
(2, 'video',   'Studi Kasus Financial Analysis', NULL, 'https://cdn.educourse.id/video/fa-2.mp4', 18, 1);

-- quiz_questions (untuk material quiz id 3)
INSERT INTO quiz_questions (material_id, question, options, correct_index) VALUES
(3, 'Apa tujuan utama financial analysis?', JSON_ARRAY('Menilai kesehatan keuangan','Menghafal istilah','Melewati latihan','Mengisi profil'), 0),
(3, 'Rasio likuiditas mengukur...',          JSON_ARRAY('Kemampuan bayar utang jangka pendek','Jumlah karyawan','Harga saham','Warna laporan'), 0);

-- pretests (1:1 dengan course 1)
INSERT INTO pretests (course_id, title, total_questions) VALUES
(1, 'Pre-Test: Financial Analysis', 2);

-- pretest_questions
INSERT INTO pretest_questions (pretest_id, question, options, correct_index) VALUES
(1, 'Mengapa pre-test dikerjakan di awal?', JSON_ARRAY('Mengukur pemahaman awal','Menentukan harga','Menerbitkan sertifikat','Mengganti video'), 0);

-- orders
INSERT INTO orders (order_code, user_id, course_id, item_price, admin_fee, total_amount, status, expires_at) VALUES
('HEL/VI/000001/123456', 1, 1, 300000.00, 7000.00, 307000.00, 'success', NULL),
('HEL/VI/000002/123457', 2, 2, 250000.00, 7000.00, 257000.00, 'pending', '2026-12-31 23:59:59');

-- payments (1:1 dengan order)
INSERT INTO payments (order_id, payment_method, amount, status, reference_no, paid_at) VALUES
(1, 'gopay', 307000.00, 'paid', 'REF-0001-GP', '2026-10-01 10:15:00');

-- enrollments (Kelas Saya)
INSERT INTO enrollments (user_id, course_id, order_id, progress_percent, status, is_certified) VALUES
(1, 1, 1, 40, 'ongoing', FALSE);

-- material_progress
INSERT INTO material_progress (enrollment_id, material_id, is_completed, completed_at) VALUES
(1, 1, TRUE, '2026-10-02 09:00:00'),
(1, 2, FALSE, NULL);

-- reviews
INSERT INTO reviews (user_id, course_id, rating, comment) VALUES
(1, 1, 4.5, 'Materinya jelas dan aplikatif, recommended!');
