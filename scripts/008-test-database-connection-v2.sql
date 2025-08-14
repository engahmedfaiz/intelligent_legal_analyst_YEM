-- Post-fix connection and schema test

-- 1) List public tables
SELECT 
  schemaname,
  tablename
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 2) Count records in core tables
SELECT 'users' AS table_name, COUNT(*) AS record_count FROM public.users
UNION ALL SELECT 'documents', COUNT(*) FROM public.documents
UNION ALL SELECT 'legal_analyses', COUNT(*) FROM public.legal_analyses
UNION ALL SELECT 'legal_precedents', COUNT(*) FROM public.legal_precedents
UNION ALL SELECT 'analysis_precedents', COUNT(*) FROM public.analysis_precedents
UNION ALL SELECT 'consultations', COUNT(*) FROM public.consultations
UNION ALL SELECT 'consultation_messages', COUNT(*) FROM public.consultation_messages;

-- 3) Check required columns on users
SELECT 
  name,
  email,
  user_type,
  is_verified,
  rating,
  total_cases
FROM public.users
ORDER BY user_type, name
LIMIT 20;

-- 4) Indexes present
SELECT 
  indexname,
  tablename
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- 5) Triggers present
SELECT 
  trigger_name,
  event_object_table
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- 6) Optional: check search_precedents RPC if exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE p.proname = 'search_precedents' AND n.nspname = 'public'
  ) THEN
    PERFORM * FROM public.search_precedents('إخلاء عقار', 'عقارات', NULL, 3);
    RAISE NOTICE 'search_precedents() OK';
  ELSE
    RAISE NOTICE 'search_precedents() غير موجودة في هذا المخطط.';
  END IF;
END $$;

-- 7) Final status
SELECT 'اختبار ما بعد الإصلاح اكتمل بنجاح' AS status;
