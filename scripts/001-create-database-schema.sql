-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('citizen', 'lawyer')),
    phone VARCHAR(20),
    license_number VARCHAR(100),
    specialization TEXT,
    experience TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size INTEGER NOT NULL,
    extracted_text TEXT,
    document_type VARCHAR(100),
    confidence_score INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Legal analyses table
CREATE TABLE IF NOT EXISTS legal_analyses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    analysis_type VARCHAR(50) NOT NULL DEFAULT 'comprehensive',
    case_type VARCHAR(100),
    legal_area VARCHAR(100),
    summary TEXT,
    plaintiff VARCHAR(255),
    defendant VARCHAR(255),
    confidence_score INTEGER DEFAULT 0,
    success_probability INTEGER DEFAULT 0,
    risk_level VARCHAR(20) DEFAULT 'متوسط',
    estimated_duration VARCHAR(50),
    estimated_cost_min INTEGER,
    estimated_cost_max INTEGER,
    recommendations TEXT,
    next_steps TEXT,
    analysis_method VARCHAR(20) DEFAULT 'document-only',
    input_description TEXT,
    custom_questions TEXT,
    focus_areas TEXT,
    quality_score INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Legal precedents table
CREATE TABLE IF NOT EXISTS legal_precedents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(500) NOT NULL,
    case_number VARCHAR(100),
    court VARCHAR(200),
    case_date DATE,
    category VARCHAR(100),
    summary TEXT,
    outcome VARCHAR(200),
    legal_principles TEXT,
    keywords TEXT,
    full_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Analysis precedents junction table
CREATE TABLE IF NOT EXISTS analysis_precedents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_id UUID NOT NULL REFERENCES legal_analyses(id) ON DELETE CASCADE,
    precedent_id UUID NOT NULL REFERENCES legal_precedents(id) ON DELETE CASCADE,
    similarity_score INTEGER DEFAULT 0,
    relevance_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Consultations table
CREATE TABLE IF NOT EXISTS consultations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lawyer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    analysis_id UUID REFERENCES legal_analyses(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    consultation_type VARCHAR(50) DEFAULT 'general',
    scheduled_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Consultation messages table
CREATE TABLE IF NOT EXISTS consultation_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultation_id UUID NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'file', 'voice', 'image')),
    file_url VARCHAR(500),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents(created_at);
CREATE INDEX IF NOT EXISTS idx_legal_analyses_user_id ON legal_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_legal_analyses_document_id ON legal_analyses(document_id);
CREATE INDEX IF NOT EXISTS idx_legal_analyses_created_at ON legal_analyses(created_at);
CREATE INDEX IF NOT EXISTS idx_legal_precedents_category ON legal_precedents(category);
CREATE INDEX IF NOT EXISTS idx_legal_precedents_keywords ON legal_precedents USING gin(to_tsvector('arabic', keywords));
CREATE INDEX IF NOT EXISTS idx_consultations_client_id ON consultations(client_id);
CREATE INDEX IF NOT EXISTS idx_consultations_lawyer_id ON consultations(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_consultations_status ON consultations(status);
CREATE INDEX IF NOT EXISTS idx_consultation_messages_consultation_id ON consultation_messages(consultation_id);

-- Insert sample legal precedents
INSERT INTO legal_precedents (title, case_number, court, case_date, category, summary, outcome, legal_principles, keywords) VALUES
('قضية إخلاء عقار سكني', 'مدني/2023/1001', 'المحكمة الابتدائية بصنعاء', '2023-03-15', 'عقارات', 'دعوى إخلاء عقار سكني لعدم دفع الأجرة', 'حكم بالإخلاء', 'عدم دفع الأجرة يبرر الإخلاء', 'إخلاء، عقار، أجرة، سكني'),
('قضية تعويض أضرار حادث مروري', 'مدني/2023/1002', 'المحكمة الابتدائية بعدن', '2023-04-20', 'تعويضات', 'دعوى تعويض عن أضرار حادث مروري', 'حكم بالتعويض', 'المسؤولية عن الأضرار الناتجة عن الإهمال', 'تعويض، حادث، مروري، أضرار'),
('قضية فسخ عقد بيع', 'تجاري/2023/2001', 'المحكمة التجارية بصنعاء', '2023-05-10', 'عقود', 'دعوى فسخ عقد بيع لعدم التسليم', 'حكم بالفسخ', 'عدم تنفيذ الالتزامات التعاقدية يبرر الفسخ', 'فسخ، عقد، بيع، تسليم'),
('قضية نفقة زوجية', 'أحوال/2023/3001', 'محكمة الأحوال الشخصية بتعز', '2023-06-05', 'أحوال شخصية', 'دعوى نفقة زوجية وأطفال', 'حكم بالنفقة', 'حق الزوجة والأطفال في النفقة', 'نفقة، زوجية، أطفال، حضانة'),
('قضية مطالبة بأجور', 'عمالي/2023/4001', 'المحكمة العمالية بالحديدة', '2023-07-12', 'عمل', 'دعوى مطالبة بأجور متأخرة', 'حكم لصالح العامل', 'حق العامل في الحصول على أجره', 'أجور، عمل، متأخرة، عامل'),
('قضية إثبات ملكية أرض', 'مدني/2023/1003', 'المحكمة الابتدائية بإب', '2023-08-18', 'عقارات', 'دعوى إثبات ملكية قطعة أرض', 'حكم بإثبات الملكية', 'الحيازة الهادئة تكسب الملكية', 'ملكية، أرض، حيازة، إثبات'),
('قضية تعويض عن فصل تعسفي', 'عمالي/2023/4002', 'المحكمة العمالية بصنعاء', '2023-09-25', 'عمل', 'دعوى تعويض عن فصل تعسفي من العمل', 'حكم بالتعويض', 'الفصل التعسفي يستوجب التعويض', 'فصل، تعسفي، تعويض، عمل'),
('قضية مطالبة بدين تجاري', 'تجاري/2023/2002', 'المحكمة التجارية بعدن', '2023-10-30', 'ديون', 'دعوى مطالبة بسداد دين تجاري', 'حكم بالسداد', 'الالتزام بسداد الديون المستحقة', 'دين، تجاري، سداد، مطالبة'),
('قضية حضانة أطفال', 'أحوال/2023/3002', 'محكمة الأحوال الشخصية بصنعاء', '2023-11-15', 'أحوال شخصية', 'دعوى تعديل حضانة الأطفال', 'حكم بتعديل الحضانة', 'مصلحة الطفل هي الأساس في الحضانة', 'حضانة، أطفال، مصلحة، تعديل'),
('قضية إلغاء قرار إداري', 'إداري/2023/5001', 'المحكمة الإدارية العليا', '2023-12-20', 'إداري', 'دعوى إلغاء قرار إداري لعدم المشروعية', 'حكم بالإلغاء', 'القرارات الإدارية يجب أن تكون مشروعة', 'إلغاء، قرار، إداري، مشروعية');

-- Insert sample users for testing
INSERT INTO users (name, email, password_hash, user_type, phone, license_number, specialization, experience) VALUES
('أحمد محمد علي', 'citizen@demo.com', '$2b$10$demo_hash_citizen', 'citizen', '777123456', NULL, NULL, NULL),
('د. فاطمة أحمد الزهراني', 'lawyer@demo.com', '$2b$10$demo_hash_lawyer', 'lawyer', '777654321', 'LAW-2024-001', 'القانون المدني والتجاري', 'أكثر من 10 سنوات'),
('محمد سالم قاسم', 'citizen2@demo.com', '$2b$10$demo_hash_citizen2', 'citizen', '777111222', NULL, NULL, NULL),
('أ. عبدالله حسن المقطري', 'lawyer2@demo.com', '$2b$10$demo_hash_lawyer2', 'lawyer', '777333444', 'LAW-2024-002', 'قانون الأحوال الشخصية', '5-10 سنوات');

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update the updated_at column
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_legal_analyses_updated_at BEFORE UPDATE ON legal_analyses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_legal_precedents_updated_at BEFORE UPDATE ON legal_precedents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_consultations_updated_at BEFORE UPDATE ON consultations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
