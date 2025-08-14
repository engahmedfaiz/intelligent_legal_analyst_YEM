# دليل تشغيل المشروع على VS Code (محلياً) وتجهيزه للنشر

هذا الدليل يشرح خطوة بخطوة كيفية:
- تشغيل المشروع محلياً على VS Code
- تهيئة Supabase (قاعدة البيانات والتخزين)
- اختبار الوظائف الأساسية (التسجيل، تسجيل الدخول، الاستشارات)
- التحضير للنشر على Vercel

المتطلبات الأساسية
1) Node.js 18+ (الموصى به 20 LTS)
   - تحقق: node -v
2) Git
   - تحقق: git --version
3) VS Code
4) حساب Supabase ومشروع جديد (Project)

فتح المشروع في VS Code
- إن كان المشروع ملف ZIP:
  - فك الضغط إلى مجلد مثل: Newfolder
  - افتح VS Code على المجلد: 
    - من الطرفية: cd Newfolder && code .
- أو إن كان عبر Git:
  - git clone <repo-url>
  - cd Newfolder
  - code .

تثبيت الاعتمادات
- في طرفية VS Code داخل جذر المشروع:
  - npm install
  - (أو pnpm install إن كنت تستخدم pnpm)

إعداد مفاتيح البيئة (محلياً)
- أنشئ ملف باسم .env.local في جذر المشروع وضع القيم التالية (استبدل YOUR-... بقيم Supabase):
  NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.ref.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
  SUPABASE_SERVICE_ROLE_KEY=YOUR-SERVICE-ROLE-KEY

تحذير:
- لا تستخدم SUPABASE_SERVICE_ROLE_KEY على المتصفح. يُستخدم هذا المفتاح فقط على الخادم أو السكربتات المحلية.

تهيئة قاعدة البيانات (مرة واحدة)
- افتح لوحة Supabase > SQL Editor.
- نفّذ السكربتات بالترتيب التالي (انسخ محتوى كل ملف من المشروع إلى SQL Editor):
  1) scripts/001-create-database-schema.sql
  2) scripts/005-fix-schema-alignment.sql
  3) scripts/006-fix-index-consultation-messages.sql
  4) scripts/007-insert-sample-data-safe.sql
  5) scripts/008-test-database-connection-v2.sql

ملاحظات:
- لو ظهرت رسائل already exists فهذا طبيعي (سكربتات متسامحة قدر الإمكان).
- إن ظهرت أخطاء أسماء جداول، تأكد من تشغيل 001 أولاً.

إنشاء حاويات التخزين في Supabase (Storage)
- يوصى بحاويتين:
  - avatars (عام Public) لصور المستخدمين
  - documents (خاص Private) لملفات المستندات
- طريقتان:
  أ) من لوحة Supabase > Storage:
     - New bucket: avatars (Public)
     - New bucket: documents (Private)
  ب) عبر سكربت جاهز في المشروع:
     - node scripts/create-storage-buckets.mjs

التحقق من الإعداد
- شغّل سكربت الفحص:
  - node scripts/check-setup.mjs
- سيقوم بالتحقق من:
  - مفاتيح البيئة
  - الاتصال بقاعدة البيانات
  - وجود الجداول الأساسية
  - وجود الحاويات avatars و documents

تشغيل الخادم محلياً
- npm run dev
- افتح المتصفح: http://localhost:3000

اختبار التدفقات الأساسية
1) إنشاء حساب:
   - من الواجهة، افتح نموذج التسجيل (LoginModal) أو نفّذ API:
   curl -s -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Ahmed","email":"ahmed@example.com","password":"demo123","type":"citizen","phone":"777000111"}' | jq

   - النتيجة المتوقعة: userId يعود، ويُنشأ حساب في Supabase Auth وصفّ في جدول users.

2) تسجيل الدخول:
   curl -s -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"ahmed@example.com","password":"demo123"}' | jq

   - احفظ accessToken من الاستجابة لاختبار نقاط API الأخرى.

3) جلب معلوماتي (Me)
   curl -s http://localhost:3000/api/auth/me \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" | jq

4) إنشاء استشارة:
   curl -s -X POST http://localhost:3000/api/consultations \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -d '{"title":"استشارة عقارية","description":"تفاصيل الحالة"}' | jq

5) عرض الاستشارات:
   - حسب الهوية (كمواطن client):
   curl -s "http://localhost:3000/api/consultations?citizenId=YOUR_USER_ID" | jq

   - كمحامٍ (إن كان لديك محامٍ مرتبط):
   curl -s "http://localhost:3000/api/consultations?lawyerId=LAWYER_USER_ID" | jq

6) إضافة رسالة لاستشارة:
   curl -s -X POST http://localhost:3000/api/consultations/CONSULTATION_ID/messages \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -d '{"message":"مرحبا، أحتاج تفاصيل أكثر.", "message_type":"text"}' | jq

7) تعليم رسائل الاستشارة كـ مقروءة
   curl -s -X POST http://localhost:3000/api/consultations/CONSULTATION_ID/messages/read \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" | jq

تجهيز للنشر على Vercel
1) اربط المشروع بـ GitHub (مستحسن).
2) على Vercel: Project Settings > Environment Variables:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_ROLE_KEY
3) Deploy.
4) بعد النشر:
   - افتح /api/health (إن وُجد المسار الصحي) أو اختبر /api/auth/login لتأكيد المفاتيح.
   - تأكد من أن /api/consultations يعمل (مع Authorization Bearer).

ملاحظات واستكشاف الأخطاء
- authService.getAuthState is not a function:
  - تأكد أن ملف lib/auth.ts يحتوي الدالة getAuthState. هذه موجودة حالياً وتُستخدم في app/page.tsx.
- relation "..." does not exist:
  - تأكد من تشغيل السكربتات بالترتيب (خاصة 001 قبل البقية).
- Storage: لا تستخدم SQL لحذف الملفات (storage.objects). استخدم Storage API عبر سكربت برمجي. حذف SQL يحذف الميتاداتا فقط ويترك الملفات الفعلية.

أوامر سريعة (نسخ/لصق)
- تثبيت الاعتمادات: npm install
- إعداد الحاويات: node scripts/create-storage-buckets.mjs
- فحص الإعداد: node scripts/check-setup.mjs
- تشغيل محلي: npm run dev

\`\`\`json file="package.json"
{
  "name": "my-v0-project",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "check:setup": "node scripts/check-setup.mjs",
    "create:buckets": "node scripts/create-storage-buckets.mjs"
  },
  "dependencies": {
    "@hookform/resolvers": "^3.9.1",
    "@radix-ui/react-accordion": "1.2.2",
    "@radix-ui/react-alert-dialog": "1.1.4",
    "@radix-ui/react-aspect-ratio": "1.1.1",
    "@radix-ui/react-avatar": "1.1.2",
    "@radix-ui/react-checkbox": "1.1.3",
    "@radix-ui/react-collapsible": "1.1.2",
    "@radix-ui/react-context-menu": "2.2.4",
    "@radix-ui/react-dialog": "1.1.4",
    "@radix-ui/react-dropdown-menu": "2.1.4",
    "@radix-ui/react-hover-card": "1.1.4",
    "@radix-ui/react-label": "2.1.1",
    "@radix-ui/react-menubar": "1.1.4",
    "@radix-ui/react-navigation-menu": "1.2.3",
    "@radix-ui/react-popover": "1.1.4",
    "@radix-ui/react-progress": "1.1.1",
    "@radix-ui/react-radio-group": "1.2.2",
    "@radix-ui/react-scroll-area": "1.2.2",
    "@radix-ui/react-select": "2.1.4",
    "@radix-ui/react-separator": "1.1.1",
    "@radix-ui/react-slider": "1.2.2",
    "@radix-ui/react-slot": "1.1.1",
    "@radix-ui/react-switch": "1.1.2",
    "@radix-ui/react-tabs": "1.1.2",
    "@radix-ui/react-toast": "1.2.4",
    "@radix-ui/react-toggle": "1.1.1",
    "@radix-ui/react-toggle-group": "1.1.1",
    "@radix-ui/react-tooltip": "1.1.6",
    "autoprefixer": "^10.4.20",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cmdk": "1.0.4",
    "date-fns": "4.1.0",
    "embla-carousel-react": "8.5.1",
    "geist": "^1.3.1",
    "input-otp": "1.4.1",
    "lucide-react": "^0.454.0",
    "next": "14.2.25",
    "next-themes": "^0.4.4",
    "react": "^19",
    "react-day-picker": "9.8.0",
    "react-dom": "^19",
    "react-hook-form": "^7.54.1",
    "react-resizable-panels": "^2.1.7",
    "recharts": "2.15.0",
    "sonner": "^1.7.1",
    "tailwind-merge": "^2.5.5",
    "tailwindcss-animate": "^1.0.7",
    "vaul": "^0.9.6",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@types/node": "^22",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "postcss": "^8.5",
    "tailwindcss": "^3.4.17",
    "typescript": "5.7.3"
  }
}
\`\`\`

ملاحظات مهمة
- حسابات Supabase Auth منفصلة عن صفوف جدول users. مسار /api/auth/register يقوم بإنشاء الاثنين ويربطهما بنفس UUID.
- عمود password_hash في جدول users موجود فقط للتوافق مع المخطط، لكن كلمة المرور الفعلية تُدار عبر Supabase Auth؛ نضع قيمة مكانية "supabase-auth" أو تجزئة لاحقاً عند الحاجة.
- لا تحذف ملفات التخزين عبر SQL (storage.objects). استخدم Storage API دائماً.
