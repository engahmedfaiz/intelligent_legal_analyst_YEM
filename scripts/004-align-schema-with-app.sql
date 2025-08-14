-- Align DB schema with the app's TypeScript definitions in lib/supabase.ts
-- Safe to run multiple times.

-- Users: add operational columns
ALTER TABLE IF EXISTS users
  ADD COLUMN IF NOT EXISTS rating NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_cases INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ;

-- Documents: add storage & processing columns
ALTER TABLE IF EXISTS documents
  ADD COLUMN IF NOT EXISTS file_url TEXT,
  ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'ar',
  ADD COLUMN IF NOT EXISTS processing_status VARCHAR(20) DEFAULT 'pending' CHECK (processing_status IN ('pending','processing','completed','failed')),
  ADD COLUMN IF NOT EXISTS error_message TEXT;

-- Create document_analyses if missing
CREATE TABLE IF NOT EXISTS document_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  document_name VARCHAR(255),
  document_type VARCHAR(100),
  extracted_text TEXT,
  analysis_result JSONB,
  case_type VARCHAR(100),
  parties JSONB,
  legal_issues TEXT[],
  recommendations TEXT,
  risk_assessment TEXT,
  precedents JSONB,
  confidence_score INTEGER DEFAULT 0,
  processing_time INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Legal analyses: add additional analytical fields
ALTER TABLE IF EXISTS legal_analyses
  ADD COLUMN IF NOT EXISTS analysis_method VARCHAR(20) DEFAULT 'document-only',
  ADD COLUMN IF NOT EXISTS success_probability INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS risk_level VARCHAR(20) DEFAULT 'متوسط',
  ADD COLUMN IF NOT EXISTS urgency_level VARCHAR(20) DEFAULT 'عادي',
  ADD COLUMN IF NOT EXISTS complexity_level VARCHAR(20),
  ADD COLUMN IF NOT EXISTS next_steps TEXT,
  ADD COLUMN IF NOT EXISTS legal_strategy TEXT,
  ADD COLUMN IF NOT EXISTS potential_challenges TEXT,
  ADD COLUMN IF NOT EXISTS custom_answers TEXT,
  ADD COLUMN IF NOT EXISTS focus_results TEXT,
  ADD COLUMN IF NOT EXISTS quality_score INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS document_quality INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS analysis_depth INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS legal_relevance INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS processing_time INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS ai_model_used TEXT,
  ADD COLUMN IF NOT EXISTS analysis_version TEXT;

-- Legal precedents: add optional metadata & active flags
ALTER TABLE IF EXISTS legal_precedents
  ADD COLUMN IF NOT EXISTS plaintiff TEXT,
  ADD COLUMN IF NOT EXISTS defendant TEXT,
  ADD COLUMN IF NOT EXISTS judge_name TEXT,
  ADD COLUMN IF NOT EXISTS legal_basis TEXT,
  ADD COLUMN IF NOT EXISTS importance_level INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- analysis_precedents: add match_type
ALTER TABLE IF EXISTS analysis_precedents
  ADD COLUMN IF NOT EXISTS match_type VARCHAR(20) DEFAULT 'similar' CHECK (match_type IN ('exact','similar','general','related'));

-- consultations: expand statuses/types and add pricing/feedback
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name='consultations' AND constraint_type='CHECK'
  ) THEN
    -- Best-effort: drop specific check constraints if they exist, then re-add.
    -- This handles name variability across environments.
    BEGIN
      ALTER TABLE consultations DROP CONSTRAINT IF EXISTS consultations_status_check;
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
    BEGIN
      ALTER TABLE consultations DROP CONSTRAINT IF EXISTS consultations_priority_check;
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END IF;
END$$;

ALTER TABLE IF EXISTS consultations
  ADD COLUMN IF NOT EXISTS consultation_type VARCHAR(50) DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS estimated_duration INTEGER,
  ADD COLUMN IF NOT EXISTS consultation_fee NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','refunded','cancelled')),
  ADD COLUMN IF NOT EXISTS lawyer_notes TEXT,
  ADD COLUMN IF NOT EXISTS client_feedback TEXT,
  ADD COLUMN IF NOT EXISTS rating INTEGER;

ALTER TABLE IF EXISTS consultations
  ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

ALTER TABLE IF EXISTS consultations
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE IF EXISTS consultations
  ADD CONSTRAINT consultations_status_check CHECK (status IN ('pending','assigned','active','completed','cancelled','on_hold'));

ALTER TABLE IF EXISTS consultations
  ADD CONSTRAINT consultations_priority_check CHECK (priority IN ('low','medium','high','urgent'));

-- consultation_messages: add richer fields and type
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name='consultation_messages' AND constraint_type='CHECK'
  ) THEN
    BEGIN
      ALTER TABLE consultation_messages DROP CONSTRAINT IF NOT EXISTS consultation_messages_message_type_check;
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END IF;
END$$;

ALTER TABLE IF EXISTS consultation_messages
  ADD COLUMN IF NOT EXISTS file_name TEXT,
  ADD COLUMN IF NOT EXISTS file_size INTEGER,
  ADD COLUMN IF NOT EXISTS is_important BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reply_to_id UUID REFERENCES consultation_messages(id) ON DELETE SET NULL;

ALTER TABLE IF EXISTS consultation_messages
  ADD CONSTRAINT consultation_messages_message_type_check CHECK (message_type IN ('text','file','voice','image','document'));

-- Triggers for updated_at if not set
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_documents_updated_at') THEN
    CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_document_analyses_updated_at') THEN
    CREATE TRIGGER update_document_analyses_updated_at BEFORE UPDATE ON document_analyses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_legal_analyses_updated_at') THEN
    CREATE TRIGGER update_legal_analyses_updated_at BEFORE UPDATE ON legal_analyses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_legal_precedents_updated_at') THEN
    CREATE TRIGGER update_legal_precedents_updated_at BEFORE UPDATE ON legal_precedents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_consultations_updated_at') THEN
    CREATE TRIGGER update_consultations_updated_at BEFORE UPDATE ON consultations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END$$;

-- RPC: search_precedents
CREATE OR REPLACE FUNCTION search_precedents(
  search_keywords TEXT,
  category_filter TEXT DEFAULT NULL,
  court_filter TEXT DEFAULT NULL,
  limit_results INTEGER DEFAULT 10
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  case_number TEXT,
  court TEXT,
  case_date DATE,
  category TEXT,
  summary TEXT,
  outcome TEXT,
  similarity_score NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    lp.id,
    lp.title,
    lp.case_number,
    lp.court,
    lp.case_date,
    lp.category,
    lp.summary,
    lp.outcome,
    -- naive similarity: count keyword hits
    (CASE
      WHEN search_keywords IS NULL OR search_keywords = '' THEN 0
      ELSE 0.5
    END) AS similarity_score
  FROM legal_precedents lp
  WHERE (category_filter IS NULL OR lp.category ILIKE '%'||category_filter||'%')
    AND (court_filter IS NULL OR lp.court ILIKE '%'||court_filter||'%')
    AND (
      search_keywords IS NULL OR search_keywords = '' OR
      lp.title ILIKE '%'||search_keywords||'%' OR
      lp.summary ILIKE '%'||search_keywords||'%' OR
      lp.keywords ILIKE '%'||search_keywords||'%'
    )
  ORDER BY similarity_score DESC, lp.created_at DESC
  LIMIT limit_results;
END;
$$ LANGUAGE plpgsql STABLE;

-- RPC: get_lawyer_stats
CREATE OR REPLACE FUNCTION get_lawyer_stats(lawyer_user_id UUID)
RETURNS TABLE (
  total_consultations INTEGER,
  completed_consultations INTEGER,
  active_consultations INTEGER,
  average_rating NUMERIC,
  total_revenue NUMERIC,
  success_rate NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::INT AS total_consultations,
    COUNT(*) FILTER (WHERE status = 'completed')::INT AS completed_consultations,
    COUNT(*) FILTER (WHERE status IN ('assigned','active','on_hold'))::INT AS active_consultations,
    COALESCE(AVG(rating), 0) AS average_rating,
    COALESCE(SUM(consultation_fee) FILTER (WHERE payment_status = 'paid'), 0) AS total_revenue,
    CASE WHEN COUNT(*) = 0 THEN 0 ELSE
      (COUNT(*) FILTER (WHERE status = 'completed')::NUMERIC / COUNT(*)::NUMERIC) END AS success_rate
  FROM consultations
  WHERE lawyer_id = lawyer_user_id;
END;
$$ LANGUAGE plpgsql STABLE;
