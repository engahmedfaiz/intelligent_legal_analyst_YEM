-- اختبار الاتصال بقاعدة البيانات والتحقق من البيانات
-- تشغيل هذا السكريبت للتأكد من صحة إنشاء قاعدة البيانات

-- التحقق من وجود الجداول
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- التحقق من عدد السجلات في كل جدول
SELECT 
    'users' as table_name, 
    COUNT(*) as record_count 
FROM users
UNION ALL
SELECT 
    'documents' as table_name, 
    COUNT(*) as record_count 
FROM documents
UNION ALL
SELECT 
    'legal_analyses' as table_name, 
    COUNT(*) as record_count 
FROM legal_analyses
UNION ALL
SELECT 
    'legal_precedents' as table_name, 
    COUNT(*) as record_count 
FROM legal_precedents
UNION ALL
SELECT 
    'analysis_precedents' as table_name, 
    COUNT(*) as record_count 
FROM analysis_precedents
UNION ALL
SELECT 
    'consultations' as table_name, 
    COUNT(*) as record_count 
FROM consultations
UNION ALL
SELECT 
    'consultation_messages' as table_name, 
    COUNT(*) as record_count 
FROM consultation_messages;

-- التحقق من المستخدمين التجريبيين
SELECT 
    name,
    email,
    user_type,
    is_verified,
    rating,
    total_cases
FROM users
ORDER BY user_type, name;

-- التحقق من السوابق القضائية
SELECT 
    title,
    category,
    court,
    case_date,
    importance_level
FROM legal_precedents
ORDER BY importance_level DESC, case_date DESC
LIMIT 10;

-- اختبار دالة البحث في السوابق
SELECT * FROM search_precedents('إخلاء عقار', 'عقارات', NULL, 5);

-- التحقق من الفهارس
SELECT 
    indexname,
    tablename,
    indexdef
FROM pg_indexes 
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- التحقق من المشغلات (Triggers)
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- اختبار View الإحصائيات
SELECT * FROM user_statistics LIMIT 5;

-- رسالة تأكيد
SELECT 'اختبار قاعدة البيانات مكتمل بنجاح!' as test_result;
