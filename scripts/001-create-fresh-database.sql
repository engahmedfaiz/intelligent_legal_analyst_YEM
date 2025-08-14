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
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('citizen', 'lawyer', 'admin')),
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
    processing_status VARCHAR(20) DEFAULT 'pending' CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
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
    analysis_type VARCHAR(50) NOT NULL DEFAULT 'comprehensive' CHECK (analysis_type IN ('basic', 'comprehensive', 'expert')),
    analysis_method VARCHAR(20) DEFAULT 'document-only' CHECK (analysis_method IN ('document-only', 'description-only', 'hybrid')),
    
    -- معلومات القضية الأساسية
    case_type VARCHAR(100),
    legal_area VARCHAR(100),
    summary TEXT,
    plaintiff VARCHAR(255),
    defendant VARCHAR(255),
    
    -- تقييمات ونتائج
    confidence_score INTEGER DEFAULT 0 CHECK (confidence_score BETWEEN 0 AND 100),
    success_probability INTEGER DEFAULT 0 CHECK (success_probability BETWEEN 0 AND 100),
    risk_level VARCHAR(20) DEFAULT 'متوسط' CHECK (risk_level IN ('منخفض', 'متوسط', 'عالي', 'حرج')),
    complexity_level VARCHAR(20) DEFAULT 'متوسط' CHECK (complexity_level IN ('بسيط', 'متوسط', 'معقد', 'معقد جداً')),
    urgency_level VARCHAR(20) DEFAULT 'عادي' CHECK (urgency_level IN ('عادي', 'مستعجل', 'طارئ')),
    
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
    match_type VARCHAR(50) DEFAULT 'general' CHECK (match_type IN ('exact', 'similar', 'general', 'related')),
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
    consultation_type VARCHAR(50) DEFAULT 'general' CHECK (consultation_type IN ('general', 'urgent', 'specialized', 'follow_up')),
    
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'active', 'completed', 'cancelled', 'on_hold')),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    
    -- معلومات الجدولة والتكلفة
    scheduled_at TIMESTAMP WITH TIME ZONE,
    estimated_duration INTEGER DEFAULT 60, -- بالدقائق
    consultation_fee DECIMAL(10,2) DEFAULT 0.00,
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded', 'cancelled')),
    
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
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'file', 'voice', 'image', 'document')),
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
CREATE INDEX idx_messages_sender ON consultation_messages(sender_id);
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

-- إدراج بيانات المستخدمين التجريبية
INSERT INTO users (name, email, password_hash, user_type, phone, license_number, specialization, experience, rating, total_cases, is_verified) VALUES
-- مواطنون
('أحمد محمد علي السالمي', 'ahmed.citizen@demo.com', '$2b$10$demo_hash_citizen1', 'citizen', '777123456', NULL, NULL, NULL, 0.00, 0, TRUE),
('فاطمة عبدالله قاسم', 'fatima.citizen@demo.com', '$2b$10$demo_hash_citizen2', 'citizen', '777234567', NULL, NULL, NULL, 0.00, 0, TRUE),
('محمد سالم أحمد', 'mohammed.citizen@demo.com', '$2b$10$demo_hash_citizen3', 'citizen', '777345678', NULL, NULL, NULL, 0.00, 0, TRUE),

-- محامون
('د. عبدالرحمن أحمد الزهراني', 'dr.abdulrahman@lawyer.com', '$2b$10$demo_hash_lawyer1', 'lawyer', '777654321', 'LAW-YE-2024-001', 'القانون المدني والتجاري، قانون العقود', 'أكثر من 15 سنة في المحاماة، متخصص في القضايا المدنية والتجارية', 4.8, 156, TRUE),
('أ. نادية حسن المقطري', 'nadia.lawyer@demo.com', '$2b$10$demo_hash_lawyer2', 'lawyer', '777765432', 'LAW-YE-2024-002', 'قانون الأحوال الشخصية، قانون الأسرة', '10 سنوات خبرة في قضايا الأحوال الشخصية والأسرة', 4.6, 89, TRUE),
('أ. خالد عبدالله الحميري', 'khalid.lawyer@demo.com', '$2b$10$demo_hash_lawyer3', 'lawyer', '777876543', 'LAW-YE-2024-003', 'القانون الجنائي، قانون العقوبات', '8 سنوات في القضايا الجنائية والدفاع', 4.4, 67, TRUE),
('د. أمل محمد الشامي', 'amal.lawyer@demo.com', '$2b$10$demo_hash_lawyer4', 'lawyer', '777987654', 'LAW-YE-2024-004', 'قانون العمل، القانون الإداري', '12 سنة في قضايا العمل والقانون الإداري', 4.7, 134, TRUE),
('أ. يوسف أحمد البردوني', 'youssef.lawyer@demo.com', '$2b$10$demo_hash_lawyer5', 'lawyer', '777098765', 'LAW-YE-2024-005', 'قانون العقارات، قانون الاستثمار', '6 سنوات في القضايا العقارية والاستثمار', 4.2, 45, TRUE);

-- إدراج السوابق القضائية الشاملة
INSERT INTO legal_precedents (title, case_number, court, case_date, category, case_type, summary, outcome, legal_principles, keywords, plaintiff, defendant, judge_name, legal_basis, importance_level) VALUES

-- قضايا مدنية وعقارات
('دعوى إخلاء عقار سكني لعدم دفع الأجرة', 'مدني/2023/1001', 'المحكمة الابتدائية بصنعاء', '2023-03-15', 'عقارات', 'إخلاء', 'دعوى إخلاء عقار سكني بسبب عدم دفع المستأجر للأجرة لمدة 6 أشهر متتالية رغم الإنذارات المتكررة', 'حكم لصالح المؤجر بإخلاء العقار ودفع الأجرة المتأخرة والتعويض', 'عدم دفع الأجرة المستحقة لمدة تزيد عن 3 أشهر يبرر طلب الإخلاء', 'إخلاء، عقار، أجرة، مؤجر، مستأجر، سكني', 'علي أحمد السالم', 'محمد عبدالله قاسم', 'القاضي أحمد الزبيري', 'قانون الإيجارات اليمني المادة 15، القانون المدني المادة 163', 4),

('قضية إثبات ملكية أرض زراعية', 'مدني/2023/1002', 'المحكمة الابتدائية بإب', '2023-04-20', 'عقارات', 'إثبات ملكية', 'دعوى إثبات ملكية قطعة أرض زراعية بالحيازة الهادئة لمدة 15 سنة', 'حكم بإثبات الملكية للمدعي', 'الحيازة الهادئة المستمرة لمدة 15 سنة تكسب الملكية', 'ملكية، أرض، زراعية، حيازة، إثبات', 'فاطمة محمد الحميري', 'ورثة سالم أحمد', 'القاضي محمد الشامي', 'القانون المدني المواد 1140-1150، قانون الأراضي الزراعية', 5),

('دعوى تعويض عن أضرار حادث مروري', 'مدني/2023/1003', 'المحكمة الابتدائية بعدن', '2023-05-10', 'تعويضات', 'حوادث مرورية', 'دعوى تعويض عن أضرار جسدية ومادية نتيجة حادث مروري بسبب إهمال السائق', 'حكم بالتعويض بمبلغ 850,000 ريال', 'المسؤولية عن الأضرار الناتجة عن الإهمال في القيادة', 'تعويض، حادث، مروري، أضرار، إهمال', 'خالد عبدالله باسلامة', 'أحمد محمد الصبري', 'القاضية نادية الحكيمي', 'القانون المدني المواد 163-170، قانون المرور', 4),

-- قضايا تجارية
('دعوى فسخ عقد بيع بضائع لعدم التسليم', 'تجاري/2023/2001', 'المحكمة التجارية بصنعاء', '2023-06-05', 'عقود تجارية', 'فسخ عقد', 'دعوى فسخ عقد بيع بضائع بقيمة 2 مليون ريال لعدم تسليم البضاعة في الموعد المحدد', 'حكم بفسخ العقد ورد المبلغ مع التعويض', 'عدم تنفيذ الالتزامات التعاقدية في الموعد المحدد يبرر الفسخ', 'فسخ، عقد، بيع، تسليم، بضائع، تجاري', 'شركة الأمل التجارية', 'مؤسسة النور للاستيراد', 'القاضي عبدالرحمن المحطوري', 'القانون التجاري المواد 45-60، القانون المدني', 4),

('قضية مطالبة بدين تجاري مع فوائد', 'تجاري/2023/2002', 'المحكمة التجارية بعدن', '2023-07-12', 'ديون تجارية', 'مطالبة بدين', 'دعوى مطالبة بسداد دين تجاري بقيمة 5 مليون ريال مع الفوائد التأخيرية', 'حكم بالسداد مع الفوائد المستحقة', 'الالتزام بسداد الديون التجارية مع الفوائد المتفق عليها', 'دين، تجاري، فوائد، سداد، مطالبة', 'بنك التضامن الإسلامي', 'شركة الخليج للتجارة', 'القاضي محمد الأهدل', 'القانون التجاري، قانون البنوك', 3),

-- قضايا أحوال شخصية
('دعوى نفقة زوجية وأطفال', 'أحوال/2023/3001', 'محكمة الأحوال الشخصية بتعز', '2023-08-18', 'أحوال شخصية', 'نفقة', 'دعوى مطالبة بنفقة زوجية شهرية وأطفال بعد امتناع الزوج عن الإنفاق', 'حكم بنفقة شهرية 45,000 ريال للزوجة و25,000 لكل طفل', 'حق الزوجة والأطفال في النفقة حسب قدرة الزوج المالية', 'نفقة، زوجية، أطفال، إنفاق، أحوال شخصية', 'أمل أحمد الزهراني', 'عبدالله محمد قاسم', 'القاضي الشرعي أحمد الوادعي', 'قانون الأحوال الشخصية المواد 78-85', 5),

('قضية تعديل حضانة الأطفال', 'أحوال/2023/3002', 'محكمة الأحوال الشخصية بصنعاء', '2023-09-25', 'أحوال شخصية', 'حضانة', 'دعوى تعديل حضانة الأطفال من الأم إلى الأب لتغير الظروف', 'حكم برفض التعديل وبقاء الحضانة مع الأم', 'مصلحة الطفل هي الأساس في تقدير الحضانة', 'حضانة، أطفال، مصلحة، تعديل، أحوال شخصية', 'محمد سالم الحميري', 'نادية عبدالله أحمد', 'القاضي الشرعي علي المقطري', 'قانون الأحوال الشخصية المواد 139-145', 4),

-- قضايا عمالية
('دعوى مطالبة بأجور متأخرة وتعويض', 'عمالي/2023/4001', 'المحكمة العمالية بالحديدة', '2023-10-30', 'قانون العمل', 'أجور', 'دعوى مطالبة بأجور متأخرة لمدة 4 أشهر مع تعويض عن الضرر', 'حكم بدفع الأجور المتأخرة والتعويض', 'حق العامل في الحصول على أجره في المواعيد المحددة', 'أجور، متأخرة، عمل، تعويض، عامل', 'أحمد محمد الصبري', 'شركة البحر الأحمر', 'القاضي خالد الزبيري', 'قانون العمل المواد 67-75', 4),

('قضية تعويض عن فصل تعسفي', 'عمالي/2023/4002', 'المحكمة العمالية بصنعاء', '2023-11-15', 'قانون العمل', 'فصل تعسفي', 'دعوى تعويض عن فصل تعسفي من العمل دون مبرر قانوني', 'حكم بالتعويض وإعادة التوظيف أو بدل الإعادة', 'الفصل التعسفي يستوجب التعويض أو الإعادة للعمل', 'فصل، تعسفي، تعويض، عمل، إعادة توظيف', 'فاطمة علي الحكيمي', 'مستشفى الثورة العام', 'القاضي محمد الأهدل', 'قانون العمل المواد 45-52', 5),

-- قضايا إدارية
('دعوى إلغاء قرار إداري لعدم المشروعية', 'إداري/2023/5001', 'المحكمة الإدارية العليا', '2023-12-20', 'قانون إداري', 'إلغاء قرار', 'دعوى إلغاء قرار إداري بنقل موظف لعدم اتباع الإجراءات القانونية', 'حكم بإلغاء القرار الإداري', 'القرارات الإدارية يجب أن تكون مشروعة ومسببة', 'إلغاء، قرار، إداري، مشروعية، موظف', 'يوسف أحمد الشامي', 'وزارة التربية والتعليم', 'القاضي الإداري علي الوادعي', 'قانون الخدمة المدنية، القانون الإداري', 4),

-- قضايا جنائية (للمرجع)
('قضية اختلاس أموال عامة', 'جنائي/2023/6001', 'المحكمة الجزائية المتخصصة', '2023-08-10', 'جرائم مالية', 'اختلاس', 'قضية اختلاس موظف عام لأموال بقيمة 3 مليون ريال', 'حكم بالسجن 5 سنوات ورد المبلغ', 'اختلاس الأموال العامة جريمة تستوجب العقوبة والتعويض', 'اختلاس، أموال، عامة، موظف، جنائي', 'النيابة العامة', 'محمد عبدالله الحوثي', 'القاضي الجنائي أحمد المحطوري', 'قانون العقوبات المواد 145-150', 5);

-- إدراج بيانات تجريبية للمستندات والتحليلات
DO $$
DECLARE
    user1_id UUID;
    user2_id UUID;
    user3_id UUID;
    doc1_id UUID;
    doc2_id UUID;
    analysis1_id UUID;
    analysis2_id UUID;
BEGIN
    -- الحصول على معرفات المستخدمين
    SELECT id INTO user1_id FROM users WHERE email = 'ahmed.citizen@demo.com';
    SELECT id INTO user2_id FROM users WHERE email = 'fatima.citizen@demo.com';
    SELECT id INTO user3_id FROM users WHERE email = 'mohammed.citizen@demo.com';
    
    -- إدراج مستندات تجريبية
    INSERT INTO documents (id, user_id, file_name, file_type, file_size, extracted_text, document_type, confidence_score, processing_status)
    VALUES 
    (uuid_generate_v4(), user1_id, 'عقد_إيجار_شقة_سكنية.pdf', 'application/pdf', 245760, 
     'عقد إيجار شقة سكنية بين المؤجر أحمد محمد علي والمستأجر خالد عبدالله بأجرة شهرية 35000 ريال لمدة سنة واحدة...', 
     'عقد إيجار', 85, 'completed'),
    (uuid_generate_v4(), user2_id, 'دعوى_مطالبة_بتعويض.docx', 'application/docx', 156432,
     'دعوى مطالبة بتعويض عن أضرار حادث مروري وقع بتاريخ 15/3/2023 نتج عنه أضرار مادية وجسدية...', 
     'دعوى قضائية', 78, 'completed')
    RETURNING id INTO doc1_id;
    
    SELECT id INTO doc2_id FROM documents WHERE user_id = user2_id LIMIT 1;
    
    -- إدراج تحليلات تجريبية
    INSERT INTO legal_analyses (
        id, user_id, document_id, analysis_type, analysis_method, case_type, legal_area,
        summary, plaintiff, defendant, confidence_score, success_probability, risk_level,
        estimated_duration, estimated_cost_min, estimated_cost_max, recommendations, next_steps,
        quality_score, document_quality, analysis_depth, legal_relevance
    ) VALUES 
    (uuid_generate_v4(), user1_id, doc1_id, 'comprehensive', 'document-only', 'عقد إيجار', 'قانون العقارات',
     'تحليل عقد إيجار شقة سكنية يظهر وضوح الشروط والالتزامات', 'أحمد محمد علي', 'خالد عبدالله',
     85, 75, 'منخفض', '2-3 أشهر', 50000, 150000,
     'العقد واضح ومحدد الشروط، يُنصح بإضافة بند الصيانة', 'مراجعة بنود الصيانة وتوقيع العقد',
     82, 85, 80, 85),
    (uuid_generate_v4(), user2_id, doc2_id, 'expert', 'hybrid', 'دعوى تعويض', 'القانون المدني',
     'دعوى تعويض عن حادث مروري مع أدلة قوية', 'فاطمة عبدالله قاسم', 'شركة التأمين الوطنية',
     78, 65, 'متوسط', '6-8 أشهر', 200000, 500000,
     'جمع المزيد من الأدلة الطبية والشهود', 'رفع الدعوى أمام المحكمة المختصة',
     75, 78, 72, 80)
    RETURNING id INTO analysis1_id;
    
    SELECT id INTO analysis2_id FROM legal_analyses WHERE user_id = user2_id LIMIT 1;
    
    -- ربط التحليلات بالسوابق القضائية
    INSERT INTO analysis_precedents (analysis_id, precedent_id, similarity_score, relevance_notes, match_type)
    SELECT analysis1_id, id, 85, 'سابقة مشابهة في قضايا الإيجار', 'similar'
    FROM legal_precedents WHERE category = 'عقارات' LIMIT 2;
    
    INSERT INTO analysis_precedents (analysis_id, precedent_id, similarity_score, relevance_notes, match_type)
    SELECT analysis2_id, id, 78, 'سابقة مشابهة في قضايا التعويض', 'similar'
    FROM legal_precedents WHERE category = 'تعويضات' LIMIT 2;
    
END $$;

-- إنشاء استشارات تجريبية
DO $$
DECLARE
    client1_id UUID;
    client2_id UUID;
    lawyer1_id UUID;
    lawyer2_id UUID;
    consultation1_id UUID;
    consultation2_id UUID;
BEGIN
    SELECT id INTO client1_id FROM users WHERE email = 'ahmed.citizen@demo.com';
    SELECT id INTO client2_id FROM users WHERE email = 'fatima.citizen@demo.com';
    SELECT id INTO lawyer1_id FROM users WHERE email = 'dr.abdulrahman@lawyer.com';
    SELECT id INTO lawyer2_id FROM users WHERE email = 'nadia.lawyer@demo.com';
    
    INSERT INTO consultations (
        id, client_id, lawyer_id, title, description, consultation_type, status, priority,
        scheduled_at, consultation_fee, estimated_duration
    ) VALUES 
    (uuid_generate_v4(), client1_id, lawyer1_id, 'استشارة حول عقد إيجار', 
     'أحتاج استشارة قانونية حول بنود عقد إيجار شقة سكنية', 'general', 'completed', 'medium',
     NOW() - INTERVAL '2 days', 25000.00, 60),
    (uuid_generate_v4(), client2_id, lawyer2_id, 'استشارة حول دعوى تعويض',
     'أريد رفع دعوى تعويض عن حادث مروري', 'specialized', 'active', 'high',
     NOW() + INTERVAL '1 day', 50000.00, 90)
    RETURNING id INTO consultation1_id;
    
    SELECT id INTO consultation2_id FROM consultations WHERE client_id = client2_id LIMIT 1;
    
    -- إضافة رسائل للاستشارات
    INSERT INTO consultation_messages (consultation_id, sender_id, message, message_type, is_read) VALUES
    (consultation1_id, client1_id, 'مرحباً دكتور، أحتاج مساعدتك في مراجعة عقد الإيجار', 'text', TRUE),
    (consultation1_id, lawyer1_id, 'أهلاً وسهلاً، سأراجع العقد وأعطيك رأيي القانوني', 'text', TRUE),
    (consultation2_id, client2_id, 'تعرضت لحادث مروري وأريد رفع دعوى تعويض', 'text', FALSE),
    (consultation2_id, lawyer2_id, 'سأحتاج لمراجعة تقرير الحادث والفحوصات الطبية', 'text', FALSE);
    
END $$;

-- إنشاء views مفيدة للاستعلامات
CREATE OR REPLACE VIEW user_statistics AS
SELECT 
    u.id,
    u.name,
    u.user_type,
    COUNT(DISTINCT d.id) as total_documents,
    COUNT(DISTINCT la.id) as total_analyses,
    COUNT(DISTINCT CASE WHEN c.client_id = u.id THEN c.id END) as consultations_as_client,
    COUNT(DISTINCT CASE WHEN c.lawyer_id = u.id THEN c.id END) as consultations_as_lawyer,
    u.rating,
    u.total_cases,
    u.created_at
FROM users u
LEFT JOIN documents d ON u.id = d.user_id
LEFT JOIN legal_analyses la ON u.id = la.user_id
LEFT JOIN consultations c ON u.id = c.client_id OR u.id = c.lawyer_id
GROUP BY u.id, u.name, u.user_type, u.rating, u.total_cases, u.created_at;

CREATE OR REPLACE VIEW analysis_with_precedents AS
SELECT 
    la.*,
    COUNT(ap.precedent_id) as related_precedents_count,
    AVG(ap.similarity_score) as avg_similarity_score
FROM legal_analyses la
LEFT JOIN analysis_precedents ap ON la.id = ap.analysis_id
GROUP BY la.id;

-- إنشاء دالة للبحث في السوابق القضائية
CREATE OR REPLACE FUNCTION search_precedents(
    search_keywords TEXT,
    category_filter TEXT DEFAULT NULL,
    court_filter TEXT DEFAULT NULL,
    limit_results INTEGER DEFAULT 10
)
RETURNS TABLE (
    id UUID,
    title VARCHAR(500),
    case_number VARCHAR(100),
    court VARCHAR(200),
    case_date DATE,
    category VARCHAR(100),
    summary TEXT,
    outcome VARCHAR(500),
    similarity_score REAL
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
        ts_rank(to_tsvector('arabic', lp.keywords || ' ' || lp.summary), plainto_tsquery('arabic', search_keywords)) as similarity_score
    FROM legal_precedents lp
    WHERE 
        lp.is_active = TRUE
        AND (category_filter IS NULL OR lp.category ILIKE '%' || category_filter || '%')
        AND (court_filter IS NULL OR lp.court ILIKE '%' || court_filter || '%')
        AND (
            to_tsvector('arabic', lp.keywords || ' ' || lp.summary) @@ plainto_tsquery('arabic', search_keywords)
            OR lp.title ILIKE '%' || search_keywords || '%'
        )
    ORDER BY similarity_score DESC, lp.importance_level DESC
    LIMIT limit_results;
END;
$$ LANGUAGE plpgsql;

-- إنشاء دالة لحساب إحصائيات المحامي
CREATE OR REPLACE FUNCTION get_lawyer_stats(lawyer_user_id UUID)
RETURNS TABLE (
    total_consultations BIGINT,
    completed_consultations BIGINT,
    active_consultations BIGINT,
    average_rating DECIMAL(3,2),
    total_revenue DECIMAL(12,2),
    success_rate DECIMAL(5,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_consultations,
        COUNT(CASE WHEN c.status = 'completed' THEN 1 END) as completed_consultations,
        COUNT(CASE WHEN c.status IN ('active', 'assigned') THEN 1 END) as active_consultations,
        COALESCE(AVG(c.rating), 0.00) as average_rating,
        COALESCE(SUM(CASE WHEN c.payment_status = 'paid' THEN c.consultation_fee ELSE 0 END), 0.00) as total_revenue,
        CASE 
            WHEN COUNT(CASE WHEN c.status = 'completed' THEN 1 END) > 0 
            THEN (COUNT(CASE WHEN c.status = 'completed' AND c.rating >= 4 THEN 1 END) * 100.0 / COUNT(CASE WHEN c.status = 'completed' THEN 1 END))
            ELSE 0.00 
        END as success_rate
    FROM consultations c
    WHERE c.lawyer_id = lawyer_user_id;
END;
$$ LANGUAGE plpgsql;

COMMIT;

-- رسالة تأكيد
SELECT 'تم إنشاء قاعدة البيانات بنجاح! يمكنك الآن البدء في استخدام النظام.' as status;
