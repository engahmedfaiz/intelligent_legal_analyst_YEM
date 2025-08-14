-- Align schema with the app's expectations
-- Safe to run multiple times: uses IF EXISTS / IF NOT EXISTS

-- USERS
ALTER TABLE IF EXISTS public.users
  ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(500),
  ADD COLUMN IF NOT EXISTS rating DECIMAL(3,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS total_cases INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE;

-- DOCUMENTS
ALTER TABLE IF EXISTS public.documents
  ADD COLUMN IF NOT EXISTS file_url VARCHAR(500),
  ADD COLUMN IF NOT EXISTS language VARCHAR(10) DEFAULT 'ar',
  ADD COLUMN IF NOT EXISTS processing_status VARCHAR(20) DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS error_message TEXT;

-- LEGAL_PRECEDENTS
ALTER TABLE IF EXISTS public.legal_precedents
  ADD COLUMN IF NOT EXISTS case_type VARCHAR(100),
  ADD COLUMN IF NOT EXISTS plaintiff VARCHAR(255),
  ADD COLUMN IF NOT EXISTS defendant VARCHAR(255),
  ADD COLUMN IF NOT EXISTS judge_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS legal_basis TEXT,
  ADD COLUMN IF NOT EXISTS importance_level INTEGER DEFAULT 3,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- LEGAL_ANALYSES
ALTER TABLE IF EXISTS public.legal_analyses
  ADD COLUMN IF NOT EXISTS analysis_method VARCHAR(20) DEFAULT 'document-only',
  ADD COLUMN IF NOT EXISTS complexity_level VARCHAR(20) DEFAULT 'متوسط',
  ADD COLUMN IF NOT EXISTS urgency_level VARCHAR(20) DEFAULT 'عادي',
  ADD COLUMN IF NOT EXISTS legal_strategy TEXT,
  ADD COLUMN IF NOT EXISTS potential_challenges TEXT,
  ADD COLUMN IF NOT EXISTS custom_answers TEXT,
  ADD COLUMN IF NOT EXISTS focus_results TEXT,
  ADD COLUMN IF NOT EXISTS document_quality INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS analysis_depth INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS legal_relevance INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS processing_time INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS ai_model_used VARCHAR(50) DEFAULT 'gpt-4',
  ADD COLUMN IF NOT EXISTS analysis_version VARCHAR(10) DEFAULT '1.0';

-- CONSULTATIONS
ALTER TABLE IF EXISTS public.consultations
  ADD COLUMN IF NOT EXISTS consultation_type VARCHAR(50) DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS estimated_duration INTEGER DEFAULT 60,
  ADD COLUMN IF NOT EXISTS consultation_fee DECIMAL(10,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS lawyer_notes TEXT,
  ADD COLUMN IF NOT EXISTS client_feedback TEXT,
  ADD COLUMN IF NOT EXISTS rating INTEGER;

-- CONSULTATION_MESSAGES
ALTER TABLE IF EXISTS public.consultation_messages
  ADD COLUMN IF NOT EXISTS file_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS file_size INTEGER,
  ADD COLUMN IF NOT EXISTS is_important BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reply_to_id UUID REFERENCES public.consultation_messages(id);

-- Indexes (idempotent)
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_type ON public.users(user_type);
CREATE INDEX IF NOT EXISTS idx_users_active ON public.users(is_active);

CREATE INDEX IF NOT EXISTS idx_documents_user_id ON public.documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_status ON public.documents(processing_status);
CREATE INDEX IF NOT EXISTS idx_documents_created_at ON public.documents(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_precedents_category ON public.legal_precedents(category);
CREATE INDEX IF NOT EXISTS idx_precedents_court ON public.legal_precedents(court);
CREATE INDEX IF NOT EXISTS idx_precedents_active ON public.legal_precedents(is_active);

CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON public.legal_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_document_id ON public.legal_analyses(document_id);
CREATE INDEX IF NOT EXISTS idx_analyses_type ON public.legal_analyses(analysis_type);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON public.legal_analyses(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analysis_precedents_analysis ON public.analysis_precedents(analysis_id);
CREATE INDEX IF NOT EXISTS idx_analysis_precedents_precedent ON public.analysis_precedents(precedent_id);
CREATE INDEX IF NOT EXISTS idx_analysis_precedents_similarity ON public.analysis_precedents(similarity_score DESC);

CREATE INDEX IF NOT EXISTS idx_consultations_client ON public.consultations(client_id);
CREATE INDEX IF NOT EXISTS idx_consultations_lawyer ON public.consultations(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_consultations_status ON public.consultations(status);
CREATE INDEX IF NOT EXISTS idx_consultations_created_at ON public.consultations(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_consultation ON public.consultation_messages(consultation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON public.consultation_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.consultation_messages(created_at DESC);
