-- Insert safe seed data, avoiding multi-row RETURNING into a single variable.

DO $$
DECLARE
  user1_id UUID;
  user2_id UUID;
  doc1_id UUID;
  doc2_id UUID;
  analysis1_id UUID;
  analysis2_id UUID;
BEGIN
  -- Sample users
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE email = 'ahmed.citizen@demo.com') THEN
    INSERT INTO public.users (name, email, password_hash, user_type, phone, is_verified)
    VALUES ('أحمد محمد علي السالمي', 'ahmed.citizen@demo.com', '$2b$10$demo_hash_citizen1', 'citizen', '777123456', TRUE);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.users WHERE email = 'fatima.citizen@demo.com') THEN
    INSERT INTO public.users (name, email, password_hash, user_type, phone, is_verified)
    VALUES ('فاطمة عبدالله قاسم', 'fatima.citizen@demo.com', '$2b$10$demo_hash_citizen2', 'citizen', '777234567', TRUE);
  END IF;

  SELECT id INTO user1_id FROM public.users WHERE email = 'ahmed.citizen@demo.com' LIMIT 1;
  SELECT id INTO user2_id FROM public.users WHERE email = 'fatima.citizen@demo.com' LIMIT 1;

  -- Documents (one-by-one with RETURNING)
  IF NOT EXISTS (
    SELECT 1 FROM public.documents WHERE user_id = user1_id AND file_name = 'عقد_إيجار_شقة_سكنية.pdf'
  ) THEN
    INSERT INTO public.documents (user_id, file_name, file_type, file_size, extracted_text, document_type, confidence_score, processing_status)
    VALUES (
      user1_id,
      'عقد_إيجار_شقة_سكنية.pdf',
      'application/pdf',
      245760,
      'عقد إيجار شقة سكنية بين المؤجر أحمد محمد علي والمستأجر خالد عبدالله بأجرة شهرية 35000 ريال لمدة سنة واحدة...',
      'عقد إيجار',
      85,
      'completed'
    )
    RETURNING id INTO doc1_id;
  ELSE
    SELECT id INTO doc1_id FROM public.documents WHERE user_id = user1_id AND file_name = 'عقد_إيجار_شقة_سكنية.pdf' LIMIT 1;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.documents WHERE user_id = user2_id AND file_name = 'دعوى_مطالبة_بتعويض.docx'
  ) THEN
    INSERT INTO public.documents (user_id, file_name, file_type, file_size, extracted_text, document_type, confidence_score, processing_status)
    VALUES (
      user2_id,
      'دعوى_مطالبة_بتعويض.docx',
      'application/docx',
      156432,
      'دعوى مطالبة بتعويض عن أضرار حادث مروري وقع بتاريخ 15/3/2023 نتج عنه أضرار مادية وجسدية...',
      'دعوى قضائية',
      78,
      'completed'
    )
    RETURNING id INTO doc2_id;
  ELSE
    SELECT id INTO doc2_id FROM public.documents WHERE user_id = user2_id AND file_name = 'دعوى_مطالبة_بتعويض.docx' LIMIT 1;
  END IF;

  -- Legal analyses
  IF NOT EXISTS (SELECT 1 FROM public.legal_analyses WHERE document_id = doc1_id) THEN
    INSERT INTO public.legal_analyses (
      user_id, document_id, analysis_type, analysis_method, case_type, legal_area,
      summary, plaintiff, defendant, confidence_score, success_probability, risk_level,
      estimated_duration, estimated_cost_min, estimated_cost_max, recommendations, next_steps,
      quality_score, document_quality, analysis_depth, legal_relevance
    ) VALUES (
      user1_id, doc1_id, 'comprehensive', 'document-only', 'عقد إيجار', 'قانون العقارات',
      'تحليل عقد إيجار شقة سكنية يظهر وضوح الشروط والالتزامات', 'أحمد محمد علي', 'خالد عبدالله',
      85, 75, 'منخفض', '2-3 أشهر', 50000, 150000,
      'العقد واضح ومحدد الشروط، يُنصح بإضافة بند الصيانة', 'مراجعة بنود الصيانة وتوقيع العقد',
      82, 85, 80, 85
    )
    RETURNING id INTO analysis1_id;
  ELSE
    SELECT id INTO analysis1_id FROM public.legal_analyses WHERE document_id = doc1_id LIMIT 1;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.legal_analyses WHERE document_id = doc2_id) THEN
    INSERT INTO public.legal_analyses (
      user_id, document_id, analysis_type, analysis_method, case_type, legal_area,
      summary, plaintiff, defendant, confidence_score, success_probability, risk_level,
      estimated_duration, estimated_cost_min, estimated_cost_max, recommendations, next_steps,
      quality_score, document_quality, analysis_depth, legal_relevance
    ) VALUES (
      user2_id, doc2_id, 'expert', 'hybrid', 'دعوى تعويض', 'القانون المدني',
      'دعوى تعويض عن حادث مروري مع أدلة قوية', 'فاطمة عبدالله قاسم', 'شركة التأمين الوطنية',
      78, 65, 'متوسط', '6-8 أشهر', 200000, 500000,
      'جمع المزيد من الأدلة الطبية والشهود', 'رفع الدعوى أمام المحكمة المختصة',
      75, 78, 72, 80
    )
    RETURNING id INTO analysis2_id;
  ELSE
    SELECT id INTO analysis2_id FROM public.legal_analyses WHERE document_id = doc2_id LIMIT 1;
  END IF;

  RAISE NOTICE 'تم إدراج/التحقق من البيانات التجريبية بنجاح.';
END $$;
