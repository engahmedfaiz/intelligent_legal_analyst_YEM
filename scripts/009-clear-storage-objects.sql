-- تحذير شديد الأهمية:
-- لا يُنصح بحذف ملفات Supabase Storage عبر SQL مباشرة.
-- هذا الأمر سيحذف "البيانات الوصفية" فقط من جدول storage.objects ولن يزيل الملفات الفعلية من مزوّد التخزين،
-- مما يؤدي إلى أيتام (orphaned) ويمكن أن تُستمر الفوترة عليها. جميع عمليات التخزين يجب أن تتم عبر Storage API الرسمي [Supabase Docs].
-- استخدم هذا السكربت فقط إذا كنت تدرك العواقب وتريد تنظيف الميتاداتا لبيئة تجريبية.
--
-- الموصى به: استخدام Storage API: supabase.storage.from('bucket').remove([...]) لحذف الملفات فعلياً [^1][^2].

DO $$
DECLARE
  cnt BIGINT := 0;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'storage') THEN
    SELECT COUNT(*) INTO cnt FROM storage.objects;
    DELETE FROM storage.objects;
    RAISE NOTICE 'تم حذف % سجل من storage.objects (ميتاداتا فقط). يُنصح باستخدام Storage API للحذف الفعلي للملفات.', cnt;
  ELSE
    RAISE NOTICE 'مخطط storage غير موجود على هذه القاعدة.';
  END IF;
END $$;
