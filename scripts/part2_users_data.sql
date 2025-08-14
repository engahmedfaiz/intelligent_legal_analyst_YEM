-- إدراج بيانات المستخدمين التجريبية
INSERT INTO users (name, email, password_hash, user_type, phone, license_number, specialization, experience, rating, total_cases, is_verified) VALUES
-- مواطنون
(''أحمد محمد علي السالمي'', ''ahmed.citizen@demo.com'', ''$2b$10$demo_hash_citizen1'', ''citizen'', ''777123456'', NULL, NULL, NULL, 0.00, 0, TRUE),
(''فاطمة عبدالله قاسم'', ''fatima.citizen@demo.com'', ''$2b$10$demo_hash_citizen2'', ''citizen'', ''777234567'', NULL, NULL, NULL, 0.00, 0, TRUE),
(''محمد سالم أحمد'', ''mohammed.citizen@demo.com'', ''$2b$10$demo_hash_citizen3'', ''citizen'', ''777345678'', NULL, NULL, NULL, 0.00, 0, TRUE),

-- محامون
(''د. عبدالرحمن أحمد الزهراني'', ''dr.abdulrahman@lawyer.com'', ''$2b$10$demo_hash_lawyer1'', ''lawyer'', ''777654321'', ''LAW-YE-2024-001'', ''القانون المدني والتجاري، قانون العقود'', ''أكثر من 15 سنة في المحاماة، متخصص في القضايا المدنية والتجارية'', 4.8, 156, TRUE),
(''أ. نادية حسن المقطري'', ''nadia.lawyer@demo.com'', ''$2b$10$demo_hash_lawyer2'', ''lawyer'', ''777765432'', ''LAW-YE-2024-002'', ''قانون الأحوال الشخصية، قانون الأسرة'', ''10 سنوات خبرة في قضايا الأحوال الشخصية والأسرة'', 4.6, 89, TRUE),
(''أ. خالد عبدالله الحميري'', ''khalid.lawyer@demo.com'', ''$2b$10$demo_hash_lawyer3'', ''lawyer'', ''777876543'', ''LAW-YE-2024-003'', ''القانون الجنائي، قانون العقوبات'', ''8 سنوات في القضايا الجنائية والدفاع'', 4.4, 67, TRUE),
(''د. أمل محمد الشامي'', ''amal.lawyer@demo.com'', ''$2b$10$demo_hash_lawyer4'', ''lawyer'', ''777987654'', ''LAW-YE-2024-004'', ''قانون العمل، القانون الإداري'', ''12 سنة في قضايا العمل والقانون الإداري'', 4.7, 134, TRUE),
(''أ. يوسف أحمد البردوني'', ''youssef.lawyer@demo.com'', ''$2b$10$demo_hash_lawyer5'', ''lawyer'', ''777098765'', ''LAW-YE-2024-005'', ''قانون العقارات، قانون الاستثمار'', ''6 سنوات في القضايا العقارية والاستثمار'', 4.2, 45, TRUE);
