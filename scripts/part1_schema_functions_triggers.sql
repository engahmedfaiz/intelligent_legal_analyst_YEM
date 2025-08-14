-- إنشاء قاعدة بيانات النظام القانوني الذكي من الصفر
-- اسم قاعدة البيانات: intelligent_legal_system
-- تشغيل هذا السكريبت في Supabase SQL Editor

-- تمكين الامتدادات المطلوبة
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- حذف الجداول الموجودة إذا كانت موجودة (للبدء من جديد)
DROP TABLE IF EXISTS consultation_messages CASCADE;
DROP TABLE IF EXISTS consultations CASCADE;
DROP TABLE IF EXISTS analysis_precedents CASCADE;
DROP TABLE IF EXISTS legal_analyses CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS legal_precedents CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- جدول المستخدمين
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN (
        'citizen',
        'lawyer',
        'admin'
    )),
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    license_number VARCHAR(100), -- للمحامين
    specialization TEXT, -- للمحامين
    experience TEXT, -- للمحامين
    rating DECIMAL(3,2) DEFAULT 0.00, -- تقييم المحامي
    total_cases INTEGER DEFAULT 0, -- عدد القضايا المكتملة
    is_verified BOOLEAN DEFAULT FALSE, -- تحقق من الهوية
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- جدول المستندات
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size INTEGER NOT NULL,
    file_url VARCHAR(500), -- رابط الملف في التخزين
    extracted_text TEXT,
    document_type VARCHAR(100), -- نوع المستند (عقد، دعوى، إلخ)
    language VARCHAR(10) DEFAULT 'ar',
    confidence_score INTEGER DEFAULT 0,
    processing_status VARCHAR(20) DEFAULT 'pending' CHECK (processing_status IN (
        'pending',
        'processing',
        'completed',
        'failed'
    )),
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- جدول السوابق القضائية
CREATE TABLE legal_precedents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(500) NOT NULL,
    case_number VARCHAR(100),
    court VARCHAR(200) NOT NULL,
    case_date DATE,
    category VARCHAR(100) NOT NULL,
    case_type VARCHAR(100),
    summary TEXT NOT NULL,
    outcome VARCHAR(500) NOT NULL,
    legal_principles TEXT,
    keywords TEXT NOT NULL,
    full_text TEXT,
    plaintiff VARCHAR(255),
    defendant VARCHAR(255),
    judge_name VARCHAR(255),
    legal_basis TEXT,
    importance_level INTEGER DEFAULT 3 CHECK (importance_level BETWEEN 1 AND 5),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- جدول التحليلات القانونية
CREATE TABLE legal_analyses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    analysis_type VARCHAR(50) NOT NULL DEFAULT 'comprehensive' CHECK (analysis_type IN (
        'basic',
        'comprehensive',
        'expert'
    )),
    analysis_method VARCHAR(20) DEFAULT 'document-only' CHECK (analysis_method IN (
        'document-only',
        'description-only',
        'hybrid'
    )),
    
    -- معلومات القضية الأساسية
    case_type VARCHAR(100),
    legal_area VARCHAR(100),
    summary TEXT,
    plaintiff VARCHAR(255),
    defendant VARCHAR(255),
    
    -- تقييمات ونتائج
    confidence_score INTEGER DEFAULT 0 CHECK (confidence_score BETWEEN 0 AND 100),
    success_probability INTEGER DEFAULT 0 CHECK (success_probability BETWEEN 0 AND 100),
    risk_level VARCHAR(20) DEFAULT 'متوسط' CHECK (risk_level IN (
        'منخفض',
        'متوسط',
        'عالي',
        'حرج'
    )),
    complexity_level VARCHAR(20) DEFAULT 'متوسط' CHECK (complexity_level IN (
        'بسيط',
        'متوسط',
        'معقد',
        'معقد جداً'
    )),
    urgency_level VARCHAR(20) DEFAULT 'عادي' CHECK (urgency_level IN (
        'عادي',
        'مستعجل',
        'طارئ'
    )),
    
    -- تقديرات زمنية ومالية
    estimated_duration VARCHAR(50),
    estimated_cost_min INTEGER,
    estimated_cost_max INTEGER,
    
    -- نصوص التحليل
    recommendations TEXT,
    next_steps TEXT,
    legal_strategy TEXT,
    potential_challenges TEXT,
    
    -- المدخلات المخصصة
    input_description TEXT, -- الوصف النصي المدخل يدوياً
    custom_questions TEXT, -- الأسئلة المخصصة (JSON)
    focus_areas TEXT, -- مجالات التركيز (JSON)
    custom_answers TEXT, -- إجابات الأسئلة المخصصة (JSON)
    focus_results TEXT, -- نتائج مجالات التركيز (JSON)
    
    -- تقييم الجودة
    quality_score INTEGER DEFAULT 0 CHECK (quality_score BETWEEN 0 AND 100),
    document_quality INTEGER DEFAULT 0 CHECK (document_quality BETWEEN 0 AND 100),
    analysis_depth INTEGER DEFAULT 0 CHECK (analysis_depth BETWEEN 0 AND 100),
    legal_relevance INTEGER DEFAULT 0 CHECK (legal_relevance BETWEEN 0 AND 100),
    
    -- معلومات المعالجة
    processing_time INTEGER DEFAULT 0, -- بالثواني
    ai_model_used VARCHAR(50) DEFAULT 'gpt-4',
    analysis_version VARCHAR(10) DEFAULT '1.0',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- جدول ربط التحليلات بالسوابق القضائية
CREATE TABLE analysis_precedents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_id UUID NOT NULL REFERENCES legal_analyses(id) ON DELETE CASCADE,
    precedent_id UUID NOT NULL REFERENCES legal_precedents(id) ON DELETE CASCADE,
    similarity_score INTEGER DEFAULT 0 CHECK (similarity_score BETWEEN 0 AND 100),
    relevance_notes TEXT,
    match_type VARCHAR(50) DEFAULT 'general' CHECK (match_type IN (
        'exact',
        'similar',
        'general',
        'related'
    )),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(analysis_id, precedent_id)
);

-- جدول الاستشارات القانونية
CREATE TABLE consultations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lawyer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    analysis_id UUID REFERENCES legal_analyses(id) ON DELETE SET NULL,
    
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    consultation_type VARCHAR(50) DEFAULT 'general' CHECK (consultation_type IN (
        'general',
        'urgent',
        'specialized',
        'follow_up'
    )),
    
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN (
        'pending',
        'assigned',
        'active',
        'completed',
        'cancelled',
        'on_hold'
    )),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN (
        'low',
        'medium',
        'high',
        'urgent'
    )),
    
    -- معلومات الجدولة والتكلفة
    scheduled_at TIMESTAMP WITH TIME ZONE,
    estimated_duration INTEGER DEFAULT 60, -- بالدقائق
    consultation_fee DECIMAL(10,2) DEFAULT 0.00,
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN (
        'pending',
        'paid',
        'refunded',
        'cancelled'
    )),
    
    -- معلومات الإكمال
    completed_at TIMESTAMP WITH TIME ZONE,
    lawyer_notes TEXT,
    client_feedback TEXT,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- جدول رسائل الاستشارات
CREATE TABLE consultation_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultation_id UUID NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    message TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN (
        'text',
        'file',
        'voice',
        'image',
        'document'
    )),
    file_url VARCHAR(500),
    file_name VARCHAR(255),
    file_size INTEGER,
    
    is_read BOOLEAN DEFAULT FALSE,
    is_important BOOLEAN DEFAULT FALSE,
    reply_to_id UUID REFERENCES consultation_messages(id),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء الفهارس لتحسين الأداء
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_type ON users(user_type);
CREATE INDEX idx_users_active ON users(is_active);

CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_status ON documents(processing_status);
CREATE INDEX idx_documents_created_at ON documents(created_at DESC);

CREATE INDEX idx_precedents_category ON legal_precedents(category);
CREATE INDEX idx_precedents_court ON legal_precedents(court);
CREATE INDEX idx_precedents_keywords ON legal_precedents USING gin(to_tsvector('arabic', keywords));
CREATE INDEX idx_precedents_active ON legal_precedents(is_active);

CREATE INDEX idx_analyses_user_id ON legal_analyses(user_id);
CREATE INDEX idx_analyses_document_id ON legal_analyses(document_id);
CREATE INDEX idx_analyses_type ON legal_analyses(analysis_type);
CREATE INDEX idx_analyses_created_at ON legal_analyses(created_at DESC);

CREATE INDEX idx_analysis_precedents_analysis ON analysis_precedents(analysis_id);
CREATE INDEX idx_analysis_precedents_precedent ON analysis_precedents(precedent_id);
CREATE INDEX idx_analysis_precedents_similarity ON analysis_precedents(similarity_score DESC);

CREATE INDEX idx_consultations_client ON consultations(client_id);
CREATE INDEX idx_consultations_lawyer ON consultations(lawyer_id);
CREATE INDEX idx_consultations_status ON consultations(status);
CREATE INDEX idx_consultations_created_at ON consultations(created_at DESC);

CREATE INDEX idx_messages_consultation ON consultation_messages(consultation_id);
CREATE INDEX idx_messages_sender ON consultation(sender_id);
CREATE INDEX idx_messages_created_at ON consultation_messages(created_at DESC);

-- إنشاء دالة لتحديث updated_at تلقائياً
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- إضافة المشغلات للجداول
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at 
    BEFORE UPDATE ON documents 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_legal_analyses_updated_at 
    BEFORE UPDATE ON legal_analyses 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_legal_precedents_updated_at 
    BEFORE UPDATE ON legal_precedents 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_consultations_updated_at 
    BEFORE UPDATE ON consultations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
