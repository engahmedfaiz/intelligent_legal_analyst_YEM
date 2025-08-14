"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Scale,
  Users,
  FileText,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Clock,
  Gavel,
  BookOpen,
  Star,
  ArrowLeft,
  Calendar,
  MapPin,
  Phone,
  Mail,
  User,
  Shield,
  Target,
  Award,
  AlertCircle,
  Info,
  ThumbsUp,
  ThumbsDown,
  Download,
  Share,
  PrinterIcon as Print,
  Briefcase,
  Eye,
  FileCheck,
  Zap,
  BarChart3,
  PieChart,
  Activity,
} from "lucide-react"

interface CaseAnalysis {
  id: string
  title: string
  caseNumber: string
  court: string
  judge: string
  filingDate: string
  status: "pending" | "in_progress" | "completed" | "appealed"

  // أطراف القضية
  parties: {
    plaintiff: {
      name: string
      type: "individual" | "company" | "government"
      address: string
      phone?: string
      email?: string
      nationalId?: string
      lawyer?: {
        name: string
        license: string
        phone: string
        email?: string
      }
    }
    defendant: {
      name: string
      type: "individual" | "company" | "government"
      address: string
      phone?: string
      email?: string
      nationalId?: string
      lawyer?: {
        name: string
        license: string
        phone: string
        email?: string
      }
    }
    witnesses?: Array<{
      name: string
      role: string
      testimony: string
      credibility: "high" | "medium" | "low"
    }>
  }

  // تفاصيل القضية والأزمة
  caseDetails: {
    type: string
    category: string
    description: string
    background: string
    claimedAmount?: number
    disputeOrigin: string
    keyEvents: Array<{
      date: string
      event: string
      description: string
      impact: "high" | "medium" | "low"
    }>
    evidence: Array<{
      type: string
      description: string
      strength: "strong" | "medium" | "weak"
      availability: "available" | "pending" | "missing"
    }>
  }

  // التحليل القانوني
  legalAnalysis: {
    // نقاط القوة
    strengths: Array<{
      point: string
      description: string
      impact: "high" | "medium" | "low"
      legalBasis: string
      constitutionalSupport?: string
      score: number
    }>

    // نقاط الضعف
    weaknesses: Array<{
      point: string
      description: string
      impact: "high" | "medium" | "low"
      mitigation: string
      riskLevel: "high" | "medium" | "low"
      score: number
    }>

    // الأساس الدستوري
    constitutionalBasis: Array<{
      article: number
      title: string
      text: string
      relevance: "direct" | "indirect"
      application: string
    }>

    // القوانين المطبقة
    applicableLaws: Array<{
      law: string
      article: string
      text: string
      relevance: number
      application: string
    }>

    // المخاطر والفرص
    risks: Array<{
      risk: string
      probability: number
      impact: "high" | "medium" | "low"
      mitigation: string
    }>

    opportunities: Array<{
      opportunity: string
      probability: number
      benefit: string
      requirements: string
    }>
  }

  // التوقعات والحكم المتوقع
  predictions: {
    successProbability: number
    expectedOutcome: string
    expectedJudgment: {
      ruling: string
      reasoning: string
      constitutionalBasis: string
      compensation?: number
      timeline: string
      appealProbability: number
      executionDifficulty: "easy" | "medium" | "difficult"
    }
    alternativeOutcomes: Array<{
      outcome: string
      probability: number
      description: string
      conditions: string
    }>
  }

  // التوصيات
  recommendations: {
    immediate: Array<{
      action: string
      priority: "high" | "medium" | "low"
      deadline: string
    }>
    strategic: Array<{
      strategy: string
      timeline: string
      expectedBenefit: string
    }>
    settlement: {
      recommended: boolean
      terms: string[]
      probability: number
      advantages: string[]
      disadvantages: string[]
    }
  }

  // تقييم شامل
  overallAssessment: {
    caseStrength: number
    legalBasisStrength: number
    evidenceQuality: number
    constitutionalSupport: number
    winProbability: number
    riskLevel: "low" | "medium" | "high"
    complexity: "simple" | "medium" | "complex"
    estimatedDuration: string
    estimatedCost: string
  }
}

export default function CaseDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const [caseData, setCaseData] = useState<CaseAnalysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    const loadCaseData = async () => {
      setLoading(true)

      // محاكاة تحميل البيانات
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // بيانات تجريبية شاملة
      const mockData: CaseAnalysis = {
        id: params.id as string,
        title: "دعوى إخلاء عقار سكني مع المطالبة بالتعويض والأجرة المتأخرة",
        caseNumber: "2024/456/مدني",
        court: "محكمة صنعاء الابتدائية - الدائرة المدنية الأولى",
        judge: "القاضي الدكتور أحمد محمد الشامي",
        filingDate: "2024-02-15",
        status: "in_progress",

        parties: {
          plaintiff: {
            name: "محمد علي أحمد الحداد",
            type: "individual",
            address: "صنعاء - حي الصافية - شارع الستين - منزل رقم 45",
            phone: "+967-1-234567",
            email: "m.alhaddad@email.com",
            nationalId: "04-01-02-1234567",
            lawyer: {
              name: "المحامي سالم أحمد باوزير",
              license: "ترخيص نقابة المحامين رقم 1234/2020",
              phone: "+967-1-345678",
              email: "s.bawazir@law.com",
            },
          },
          defendant: {
            name: "فاطمة حسن علي المقطري",
            type: "individual",
            address: "صنعاء - حي السبعين - شارع الزبيري - عمارة النور - شقة 3",
            phone: "+967-1-456789",
            nationalId: "04-01-03-7654321",
            lawyer: {
              name: "المحامية نادية سالم الأهدل",
              license: "ترخيص نقابة المحامين رقم 5678/2019",
              phone: "+967-1-567890",
              email: "n.alahdal@legal.com",
            },
          },
          witnesses: [
            {
              name: "خالد محمد الصلاحي",
              role: "جار مجاور للعقار",
              testimony: "شاهد على عدم دفع المستأجرة للأجرة لمدة 8 أشهر متتالية وعلى الأضرار التي لحقت بالعقار",
              credibility: "high",
            },
            {
              name: "أحمد سعيد الوادعي",
              role: "كاتب العدل",
              testimony: "موثق عقد الإيجار الأصلي وشاهد على توقيع الطرفين",
              credibility: "high",
            },
            {
              name: "عبدالله يحيى المحطوري",
              role: "خبير تقييم عقاري",
              testimony: "قام بتقييم الأضرار التي لحقت بالعقار وقدر قيمة الإصلاحات المطلوبة",
              credibility: "high",
            },
          ],
        },

        caseDetails: {
          type: "دعوى إخلاء عقار سكني",
          category: "قضايا عقارية مدنية",
          description:
            "دعوى مرفوعة من مالك العقار ضد المستأجرة لإخلاء العقار السكني وذلك لعدم دفع الأجرة الشهرية لمدة ثمانية أشهر متتالية، مع المطالبة بالتعويض عن الأضرار والأجرة المتأخرة وأجرة المثل.",
          background:
            "تم توقيع عقد إيجار العقار السكني في 1 يناير 2023 لمدة سنتين بأجرة شهرية قدرها 25,000 ريال يمني. التزمت المستأجرة بالدفع لمدة 4 أشهر ثم توقفت عن الدفع منذ مايو 2023 دون مبرر قانوني، كما تسببت في أضرار للعقار تتطلب إصلاحات مكلفة.",
          claimedAmount: 350000,
          disputeOrigin: "عدم التزام المستأجرة بدفع الأجرة الشهرية والتسبب في أضرار للعقار",
          keyEvents: [
            {
              date: "2023-01-01",
              event: "توقيع عقد الإيجار",
              description: "تم توقيع عقد إيجار العقار لمدة سنتين بأجرة شهرية 25,000 ريال",
              impact: "high",
            },
            {
              date: "2023-05-01",
              event: "توقف دفع الأجرة",
              description: "توقفت المستأجرة عن دفع الأجرة الشهرية دون إشعار أو مبرر",
              impact: "high",
            },
            {
              date: "2023-08-15",
              event: "الإنذار العدلي الأول",
              description: "تم توجيه إنذار عدلي للمستأجرة بضرورة دفع المتأخرات أو الإخلاء",
              impact: "medium",
            },
            {
              date: "2023-11-20",
              event: "اكتشاف الأضرار",
              description: "تم اكتشاف أضرار جسيمة في العقار نتيجة الإهمال وسوء الاستخدام",
              impact: "high",
            },
            {
              date: "2024-01-10",
              event: "الإنذار العدلي الثاني",
              description: "إنذار نهائي بالإخلاء والتعويض خلال 30 يوماً",
              impact: "medium",
            },
            {
              date: "2024-02-15",
              event: "رفع الدعوى",
              description: "تم رفع دعوى الإخلاء والتعويض أمام المحكمة",
              impact: "high",
            },
          ],
          evidence: [
            {
              type: "عقد الإيجار الأصلي",
              description: "عقد إيجار موثق لدى كاتب العدل يحدد الأجرة والشروط",
              strength: "strong",
              availability: "available",
            },
            {
              type: "إيصالات دفع الأجرة",
              description: "إيصالات دفع الأجرة للأشهر الأربعة الأولى من 2023",
              strength: "strong",
              availability: "available",
            },
            {
              type: "الإنذارات العدلية",
              description: "إنذاران عدليان بالدفع والإخلاء مع إشعارات التبليغ",
              strength: "strong",
              availability: "available",
            },
            {
              type: "تقرير الخبير العقاري",
              description: "تقرير مفصل عن الأضرار وتكلفة الإصلاحات",
              strength: "strong",
              availability: "available",
            },
            {
              type: "شهادات الشهود",
              description: "شهادات مكتوبة من الجيران وكاتب العدل",
              strength: "medium",
              availability: "available",
            },
            {
              type: "صور الأضرار",
              description: "صور فوتوغرافية موثقة للأضرار في العقار",
              strength: "medium",
              availability: "available",
            },
          ],
        },

        legalAnalysis: {
          strengths: [
            {
              point: "عقد إيجار صحيح وموثق قانونياً",
              description: "وجود عقد إيجار مكتوب وموثق لدى كاتب العدل يحدد بوضوح حقوق والتزامات الطرفين",
              impact: "high",
              legalBasis: "قانون الإيجارات اليمني - المادة 5: شروط صحة عقد الإيجار",
              constitutionalSupport: "الدستور اليمني - المادة 36: حماية الملكية الخاصة",
              score: 95,
            },
            {
              point: "عدم دفع الأجرة لمدة تزيد عن المدة القانونية",
              description: "توقف المستأجرة عن دفع الأجرة لمدة 8 أشهر وهي تزيد بكثير عن المدة المحددة قانونياً (3 أشهر)",
              impact: "high",
              legalBasis: "قانون الإيجارات اليمني - المادة 15: حق المؤجر في طلب الإخلاء",
              constitutionalSupport: "الدستور اليمني - المادة 36: عدم جواز الاعتداء على الملكية",
              score: 90,
            },
            {
              point: "الإنذارات العدلية الصحيحة",
              description: "تم توجيه إنذارين عدليين صحيحين للمستأجرة وفقاً للإجراءات القانونية",
              impact: "high",
              legalBasis: "قانون المرافعات المدنية - المادة 23: الإنذار قبل رفع الدعوى",
              score: 85,
            },
            {
              point: "وجود أضرار مادية موثقة",
              description: "تقرير خبير عقاري يثبت وجود أضرار جسيمة في العقار بسبب الإهمال",
              impact: "high",
              legalBasis: "القانون المدني اليمني - المادة 163: المسؤولية عن الضرر",
              score: 80,
            },
            {
              point: "شهود موثوقون ومتعددون",
              description: "وجود شهود متعددين من مصادر مختلفة (جيران، كاتب عدل، خبير)",
              impact: "medium",
              legalBasis: "قانون الإثبات اليمني - المادة 67: حجية شهادة الشهود",
              score: 75,
            },
          ],

          weaknesses: [
            {
              point: "تأخير في رفع الدعوى",
              description: "مرور فترة طويلة (6 أشهر) بين الإنذار الأول ورفع الدعوى",
              impact: "medium",
              mitigation: "تبرير التأخير بمحاولة إعطاء فرص إضافية للمستأجرة والتفاوض الودي",
              riskLevel: "medium",
              score: 30,
            },
            {
              point: "عدم وجود محاولات تسوية موثقة",
              description: "لا توجد مستندات تثبت محاولات جدية للتسوية الودية قبل التقاضي",
              impact: "low",
              mitigation: "التأكيد على أن الإنذارات العدلية تعتبر محاولات للتسوية",
              riskLevel: "low",
              score: 20,
            },
            {
              point: "احتمالية دفع المستأجرة بظروف اجتماعية صعبة",
              description: "قد تدفع المستأجرة بظروف اقتصادية أو اجتماعية صعبة كمبرر لعدم الدفع",
              impact: "medium",
              mitigation: "التأكيد على أن الظروف الشخصية لا تبرر عدم الوفاء بالالتزامات التعاقدية",
              riskLevel: "medium",
              score: 35,
            },
          ],

          constitutionalBasis: [
            {
              article: 36,
              title: "حماية الملكية الخاصة",
              text: "الملكية الخاصة مصونة، ولا يجوز المساس بها إلا للمنفعة العامة ومقابل تعويض عادل وفقاً للقانون",
              relevance: "direct",
              application:
                "يحمي هذا النص الدستوري حق المالك في استرداد عقاره والتصرف فيه، ويمنع الاعتداء على حقوق الملكية",
            },
            {
              article: 33,
              title: "حق التقاضي",
              text: "حق التقاضي مكفول للجميع، والمحاكم مفتوحة لجميع المتقاضين",
              relevance: "direct",
              application: "يضمن حق المدعي في اللجوء للقضاء لاسترداد حقوقه المشروعة",
            },
            {
              article: 34,
              title: "المحاكمة العادلة",
              text: "المتهم بريء حتى تثبت إدانته في محاكمة قانونية عادلة تؤمن له فيها الضمانات الضرورية للدفاع عن نفسه",
              relevance: "indirect",
              application: "يضمن حق جميع الأطراف في محاكمة عادلة وإجراءات قانونية سليمة",
            },
            {
              article: 35,
              title: "سيادة القانون",
              text: "سيادة القانون أساس الحكم في الدولة، والقضاء مستقل، والمحاكم تحكم بالعدل",
              relevance: "indirect",
              application: "يؤكد على ضرورة تطبيق القانون بعدالة على جميع الأطراف دون تمييز",
            },
          ],

          applicableLaws: [
            {
              law: "قانون الإيجارات اليمني",
              article: "المادة 15",
              text: "يحق للمؤجر طلب إخلاء العقار في حالة عدم دفع الأجرة لمدة ثلاثة أشهر متتالية، أو في حالة استعمال العقار لغير الغرض المتفق عليه، أو في حالة الإضرار بالعقار",
              relevance: 95,
              application: "تنطبق مباشرة على القضية حيث توقفت المستأجرة عن الدفع لمدة 8 أشهر",
            },
            {
              law: "القانون المدني اليمني",
              article: "المادة 163",
              text: "كل من أضر بالغير يلتزم بالتعويض، سواء كان الضرر مادياً أو معنوياً، وسواء وقع الضرر على النفس أو المال أو الاعتبار",
              relevance: 85,
              application: "تبرر المطالبة بالتعويض عن الأضرار التي لحقت بالعقار",
            },
            {
              law: "قانون المرافعات المدنية اليمني",
              article: "المادة 23",
              text: "يجب على المدعي توجيه إنذار كتابي للمدعى عليه قبل رفع الدعوى بالمدة التي يحددها القانون",
              relevance: 80,
              application: "تم الالتزام بهذا الشرط من خلال الإنذارات العدلية",
            },
            {
              law: "قانون الإثبات اليمني",
              article: "المادة 67",
              text: "تقبل شهادة الشهود في جميع المسائل المدنية والتجارية، ويقدر القاضي قيمة الشهادة وفقاً لظروف الدعوى",
              relevance: 70,
              application: "يدعم الاعتماد على شهادات الشهود في إثبات الوقائع",
            },
          ],

          risks: [
            {
              risk: "دفع المستأجرة بظروف اجتماعية صعبة",
              probability: 60,
              impact: "medium",
              mitigation: "التأكيد على الحقوق القانونية والالتزامات التعاقدية وعدم تأثر القانون بالظروف الشخصية",
            },
            {
              risk: "طلب المستأجرة مهلة إضافية للدفع",
              probability: 70,
              impact: "low",
              mitigation: "إثبات طول فترة التأخير (8 أشهر) وعدم الاستجابة للإنذارات المتكررة",
            },
            {
              risk: "الاستئناف في حالة الحكم لصالح المدعي",
              probability: 35,
              impact: "medium",
              mitigation: "التأكد من قوة الأدلة والأساس القانوني والدستوري للدعوى",
            },
            {
              risk: "صعوبة في تنفيذ حكم الإخلاء",
              probability: 40,
              impact: "medium",
              mitigation: "الاستعانة بدائرة التنفيذ والشرطة القضائية عند الحاجة",
            },
          ],

          opportunities: [
            {
              opportunity: "التسوية الودية قبل الحكم",
              probability: 45,
              benefit: "توفير الوقت والتكاليف وضمان التنفيذ السريع",
              requirements: "موافقة المستأجرة على دفع جزء من المتأخرات والإخلاء الطوعي",
            },
            {
              opportunity: "الحصول على حكم سريع",
              probability: 85,
              benefit: "وضوح الحقوق القانونية يسمح بحكم سريع وحاسم",
              requirements: "تقديم جميع الأدلة بشكل منظم ومقنع",
            },
            {
              opportunity: "الحصول على تعويض كامل",
              probability: 75,
              benefit: "قوة الأدلة تدعم المطالبة بالتعويض الكامل",
              requirements: "تقديم تقرير خبير مفصل عن الأضرار والتكاليف",
            },
          ],
        },

        predictions: {
          successProbability: 88,
          expectedOutcome: "حكم لصالح المدعي بالإخلاء والتعويض الكامل",
          expectedJudgment: {
            ruling:
              "تقضي المحكمة بإلزام المدعى عليها بإخلاء العقار المؤجر وتسليمه للمدعي خالياً من الشواغل خلال 30 يوماً من تاريخ صدور الحكم، ودفع مبلغ 200,000 ريال كأجرة متأخرة، ومبلغ 100,000 ريال كتعويض عن الأضرار، ومبلغ 50,000 ريال كأتعاب محاماة ومصاريف الدعوى",
            reasoning:
              "استناداً إلى قانون الإيجارات اليمني المادة 15 والقانون المدني المادة 163، وبناءً على الدستور اليمني المادة 36 الخاصة بحماية الملكية الخاصة، وثبوت عدم دفع الأجرة لمدة 8 أشهر تزيد عن المدة القانونية المحددة، ووجود أضرار مادية موثقة بتقرير خبير",
            constitutionalBasis:
              "الحكم مستند إلى المادة 36 من الدستور اليمني التي تحمي الملكية الخاصة وتمنع الاعتداء عليها، والمادة 33 التي تكفل حق التقاضي، والمادة 35 التي تؤكد سيادة القانون",
            compensation: 350000,
            timeline: "3-4 أشهر من تاريخ رفع الدعوى",
            appealProbability: 35,
            executionDifficulty: "medium",
          },
          alternativeOutcomes: [
            {
              outcome: "تسوية ودية جزئية",
              probability: 20,
              description: "اتفاق على دفع 60% من المتأخرات مع الإخلاء الطوعي",
              conditions: "موافقة المستأجرة على التفاوض والدفع الجزئي",
            },
            {
              outcome: "حكم بالإخلاء دون التعويض الكامل",
              probability: 10,
              description: "حكم بالإخلاء مع تعويض مخفض عن الأضرار",
              conditions: "في حالة عدم إقناع المحكمة بحجم الأضرار الكامل",
            },
            {
              outcome: "رفض الدعوى",
              probability: 2,
              description: "احتمالية ضعيفة جداً نظراً لقوة الأدلة",
              conditions: "فقط في حالة وجود عيوب إجرائية جوهرية",
            },
          ],
        },

        recommendations: {
          immediate: [
            {
              action: "تحضير جميع المستندات الأصلية وصورها المصدقة",
              priority: "high",
              deadline: "خلال 3 أيام",
            },
            {
              action: "التأكد من حضور جميع الشهود في الجلسة المحددة",
              priority: "high",
              deadline: "قبل الجلسة بيومين",
            },
            {
              action: "إعداد مذكرة قانونية تفصيلية بالحقوق والمطالب",
              priority: "high",
              deadline: "خلال أسبوع",
            },
            {
              action: "الحصول على تقرير خبير محدث عن الأضرار",
              priority: "medium",
              deadline: "خلال 10 أيام",
            },
          ],
          strategic: [
            {
              strategy: "التحضير لإجراءات التنفيذ فور صدور الحكم",
              timeline: "بعد صدور الحكم مباشرة",
              expectedBenefit: "ضمان التنفيذ السريع وتجنب المماطلة",
            },
            {
              strategy: "وضع خطة للتعامل مع احتمالية الاستئناف",
              timeline: "خلال شهر من الحكم",
              expectedBenefit: "الاستعداد المسبق لمرحلة الاستئناف",
            },
            {
              strategy: "دراسة إمكانية المطالبة بأجرة المثل للفترة القادمة",
              timeline: "أثناء سير الدعوى",
              expectedBenefit: "زيادة قيمة التعويض المستحق",
            },
          ],
          settlement: {
            recommended: true,
            terms: [
              "دفع 70% من الأجرة المتأخرة (140,000 ريال)",
              "دفع 50% من تكلفة إصلاح الأضرار (50,000 ريال)",
              "الإخلاء الطوعي خلال 30 يوماً",
              "تحمل المستأجرة لنصف رسوم الدعوى",
            ],
            probability: 45,
            advantages: [
              "توفير الوقت والجهد",
              "ضمان التنفيذ السريع",
              "تجنب تكاليف الاستئناف",
              "الحفاظ على العلاقات الاجتماعية",
            ],
            disadvantages: [
              "عدم الحصول على التعويض الكامل",
              "إمكانية تفسير التسوية كضعف في الموقف",
              "عدم وجود سابقة قضائية رادعة",
            ],
          },
        },

        overallAssessment: {
          caseStrength: 88,
          legalBasisStrength: 92,
          evidenceQuality: 85,
          constitutionalSupport: 90,
          winProbability: 88,
          riskLevel: "low",
          complexity: "medium",
          estimatedDuration: "3-4 أشهر",
          estimatedCost: "150,000 - 200,000 ريال",
        },
      }

      setCaseData(mockData)
      setLoading(false)
    }

    loadCaseData()
  }, [params.id])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case "in_progress":
        return "bg-blue-100 text-blue-800 border-blue-300"
      case "completed":
        return "bg-green-100 text-green-800 border-green-300"
      case "appealed":
        return "bg-red-100 text-red-800 border-red-300"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high":
        return "text-red-600 bg-red-50 border-red-200"
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "low":
        return "text-green-600 bg-green-50 border-green-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-700 bg-red-100 border-red-300"
      case "medium":
        return "text-yellow-700 bg-yellow-100 border-yellow-300"
      case "low":
        return "text-green-700 bg-green-100 border-green-300"
      default:
        return "text-gray-700 bg-gray-100 border-gray-300"
    }
  }

  if (loading) {
    return (
      <div
        className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center"
        dir="rtl"
      >
        <div className="text-center bg-white p-8 rounded-xl shadow-lg">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-6"></div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">جاري تحليل القضية</h3>
          <p className="text-gray-600">يتم تحميل التفاصيل الكاملة والتحليل القانوني...</p>
        </div>
      </div>
    )
  }

  if (!caseData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">لم يتم العثور على القضية</h3>
          <p className="text-gray-600 mb-4">القضية المطلوبة غير موجودة أو تم حذفها</p>
          <Button onClick={() => router.back()} className="bg-blue-600 hover:bg-blue-700">
            <ArrowLeft className="h-4 w-4 ml-2" />
            العودة للخلف
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-6">
              <Button
                variant="ghost"
                onClick={() => router.back()}
                className="flex items-center gap-2 hover:bg-gray-100 px-4 py-2 rounded-lg"
              >
                <ArrowLeft className="h-5 w-5" />
                العودة
              </Button>
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-xl shadow-lg">
                  <Scale className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">التحليل القانوني الشامل</h1>
                  <p className="text-gray-600">رقم القضية: {caseData.caseNumber}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                <Share className="h-4 w-4" />
                مشاركة
              </Button>
              <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                تحميل
              </Button>
              <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                <Print className="h-4 w-4" />
                طباعة
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Case Summary Card */}
        <Card className="mb-8 shadow-xl border-0 bg-gradient-to-r from-white to-blue-50">
          <CardHeader className="pb-6">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <CardTitle className="text-3xl mb-3 text-gray-900">{caseData.title}</CardTitle>
                <CardDescription className="text-lg text-gray-700 leading-relaxed">
                  {caseData.caseDetails.description}
                </CardDescription>
                <div className="flex items-center gap-6 mt-6">
                  <Badge className={`px-4 py-2 text-sm font-medium border ${getStatusColor(caseData.status)}`}>
                    {caseData.status === "pending"
                      ? "في الانتظار"
                      : caseData.status === "in_progress"
                        ? "قيد النظر"
                        : caseData.status === "completed"
                          ? "مكتملة"
                          : "مستأنفة"}
                  </Badge>
                  <Badge variant="outline" className="px-4 py-2 text-sm">
                    {caseData.caseDetails.category}
                  </Badge>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">
                      تاريخ الرفع: {new Date(caseData.filingDate).toLocaleDateString("ar-SA")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-center bg-gradient-to-br from-green-500 to-emerald-600 text-white p-6 rounded-2xl shadow-lg">
                <div className="text-4xl font-bold mb-2">{caseData.predictions.successProbability}%</div>
                <div className="text-sm opacity-90">احتمالية النجاح</div>
                <div className="mt-2">
                  <Badge className="bg-white/20 text-white border-white/30">
                    {caseData.overallAssessment.riskLevel === "low"
                      ? "مخاطر منخفضة"
                      : caseData.overallAssessment.riskLevel === "medium"
                        ? "مخاطر متوسطة"
                        : "مخاطر عالية"}
                  </Badge>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">قوة القضية</p>
                  <p className="text-3xl font-bold">{caseData.overallAssessment.caseStrength}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">الأساس القانوني</p>
                  <p className="text-3xl font-bold">{caseData.overallAssessment.legalBasisStrength}%</p>
                </div>
                <BookOpen className="h-8 w-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">جودة الأدلة</p>
                  <p className="text-3xl font-bold">{caseData.overallAssessment.evidenceQuality}%</p>
                </div>
                <FileCheck className="h-8 w-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm">الدعم الدستوري</p>
                  <p className="text-3xl font-bold">{caseData.overallAssessment.constitutionalSupport}%</p>
                </div>
                <Shield className="h-8 w-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-7 bg-white shadow-lg rounded-xl p-2">
            <TabsTrigger value="overview" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
              نظرة عامة
            </TabsTrigger>
            <TabsTrigger value="parties" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
              الأطراف
            </TabsTrigger>
            <TabsTrigger value="strengths" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
              نقاط القوة
            </TabsTrigger>
            <TabsTrigger value="weaknesses" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
              نقاط الضعف
            </TabsTrigger>
            <TabsTrigger
              value="constitution"
              className="data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              الأساس الدستوري
            </TabsTrigger>
            <TabsTrigger value="judgment" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
              الحكم المتوقع
            </TabsTrigger>
            <TabsTrigger
              value="recommendations"
              className="data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              التوصيات
            </TabsTrigger>
          </TabsList>

          {/* نظرة عامة */}
          <TabsContent value="overview" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* تفاصيل القضية */}
              <Card className="lg:col-span-2 shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <CardTitle className="flex items-center gap-3 text-xl">
                    <FileText className="h-6 w-6 text-blue-600" />
                    تفاصيل القضية والأزمة
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-600">رقم القضية</label>
                      <p className="font-bold text-lg text-gray-900">{caseData.caseNumber}</p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-600">المحكمة</label>
                      <p className="font-bold text-lg text-gray-900">{caseData.court}</p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-600">القاضي المختص</label>
                      <p className="font-bold text-lg text-gray-900">{caseData.judge}</p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-600">نوع القضية</label>
                      <p className="font-bold text-lg text-gray-900">{caseData.caseDetails.type}</p>
                    </div>
                  </div>

                  {caseData.caseDetails.claimedAmount && (
                    <div className="bg-green-50 border border-green-200 p-4 rounded-xl">
                      <label className="text-sm font-semibold text-green-700">إجمالي قيمة المطالبة</label>
                      <p className="text-3xl font-bold text-green-800 mt-1">
                        {caseData.caseDetails.claimedAmount.toLocaleString()} ريال يمني
                      </p>
                    </div>
                  )}

                  <Separator />

                  <div>
                    <h4 className="font-bold text-lg mb-4 text-gray-900">خلفية النزاع</h4>
                    <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
                      <p className="text-gray-800 leading-relaxed">{caseData.caseDetails.background}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-lg mb-4 text-gray-900">الأحداث الرئيسية</h4>
                    <div className="space-y-4">
                      {caseData.caseDetails.keyEvents.map((event, index) => (
                        <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                          <div className={`p-2 rounded-full ${getImpactColor(event.impact)}`}>
                            <div className="w-3 h-3 rounded-full bg-current"></div>
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                              <h5 className="font-semibold text-gray-900">{event.event}</h5>
                              <span className="text-sm text-gray-500 bg-white px-3 py-1 rounded-full">
                                {new Date(event.date).toLocaleDateString("ar-SA")}
                              </span>
                            </div>
                            <p className="text-gray-700">{event.description}</p>
                            <Badge className={`mt-2 ${getImpactColor(event.impact)} border`}>
                              تأثير {event.impact === "high" ? "عالي" : event.impact === "medium" ? "متوسط" : "منخفض"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* الأدلة والمستندات */}
              <div className="space-y-6">
                <Card className="shadow-lg border-0">
                  <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Eye className="h-5 w-5 text-green-600" />
                      الأدلة والمستندات
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      {caseData.caseDetails.evidence.map((evidence, index) => (
                        <div key={index} className="border border-gray-200 p-3 rounded-lg bg-white">
                          <div className="flex justify-between items-start mb-2">
                            <h5 className="font-medium text-sm text-gray-900">{evidence.type}</h5>
                            <div className="flex gap-2">
                              <Badge
                                variant={
                                  evidence.strength === "strong"
                                    ? "default"
                                    : evidence.strength === "medium"
                                      ? "secondary"
                                      : "outline"
                                }
                                className="text-xs"
                              >
                                {evidence.strength === "strong"
                                  ? "قوي"
                                  : evidence.strength === "medium"
                                    ? "متوسط"
                                    : "ضعيف"}
                              </Badge>
                              <Badge
                                variant={evidence.availability === "available" ? "default" : "outline"}
                                className="text-xs"
                              >
                                {evidence.availability === "available"
                                  ? "متوفر"
                                  : evidence.availability === "pending"
                                    ? "قيد التحضير"
                                    : "مفقود"}
                              </Badge>
                            </div>
                          </div>
                          <p className="text-xs text-gray-600">{evidence.description}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-lg border-0">
                  <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-purple-600" />
                      التقييم السريع
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">قوة الأدلة</span>
                        <span className="text-sm font-bold">{caseData.overallAssessment.evidenceQuality}%</span>
                      </div>
                      <Progress value={caseData.overallAssessment.evidenceQuality} className="h-3" />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">الأساس القانوني</span>
                        <span className="text-sm font-bold">{caseData.overallAssessment.legalBasisStrength}%</span>
                      </div>
                      <Progress value={caseData.overallAssessment.legalBasisStrength} className="h-3" />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">الدعم الدستوري</span>
                        <span className="text-sm font-bold">{caseData.overallAssessment.constitutionalSupport}%</span>
                      </div>
                      <Progress value={caseData.overallAssessment.constitutionalSupport} className="h-3" />
                    </div>

                    <Separator />

                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600 mb-1">
                        {caseData.predictions.successProbability}%
                      </div>
                      <div className="text-sm text-gray-600">احتمالية النجاح الإجمالية</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* الأطراف */}
          <TabsContent value="parties" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* المدعي */}
              <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
                  <CardTitle className="flex items-center gap-3 text-xl text-green-800">
                    <User className="h-6 w-6" />
                    المدعي (صاحب الحق)
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16 border-4 border-green-200">
                      <AvatarFallback className="bg-green-100 text-green-700 text-xl font-bold">
                        {caseData.parties.plaintiff.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{caseData.parties.plaintiff.name}</h3>
                      <Badge className="bg-green-100 text-green-800 border-green-300 mt-2">
                        {caseData.parties.plaintiff.type === "individual"
                          ? "شخص طبيعي"
                          : caseData.parties.plaintiff.type === "company"
                            ? "شركة"
                            : "جهة حكومية"}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <MapPin className="h-5 w-5 text-gray-500" />
                      <span className="text-gray-800">{caseData.parties.plaintiff.address}</span>
                    </div>
                    {caseData.parties.plaintiff.phone && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Phone className="h-5 w-5 text-gray-500" />
                        <span className="text-gray-800">{caseData.parties.plaintiff.phone}</span>
                      </div>
                    )}
                    {caseData.parties.plaintiff.email && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Mail className="h-5 w-5 text-gray-500" />
                        <span className="text-gray-800">{caseData.parties.plaintiff.email}</span>
                      </div>
                    )}
                    {caseData.parties.plaintiff.nationalId && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <FileText className="h-5 w-5 text-gray-500" />
                        <span className="text-gray-800">الرقم الوطني: {caseData.parties.plaintiff.nationalId}</span>
                      </div>
                    )}
                  </div>

                  {caseData.parties.plaintiff.lawyer && (
                    <div className="bg-green-50 border border-green-200 p-4 rounded-xl">
                      <h4 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                        <Briefcase className="h-5 w-5" />
                        المحامي الممثل
                      </h4>
                      <div className="space-y-2">
                        <p>
                          <strong>الاسم:</strong> {caseData.parties.plaintiff.lawyer.name}
                        </p>
                        <p>
                          <strong>الترخيص:</strong> {caseData.parties.plaintiff.lawyer.license}
                        </p>
                        <p>
                          <strong>الهاتف:</strong> {caseData.parties.plaintiff.lawyer.phone}
                        </p>
                        {caseData.parties.plaintiff.lawyer.email && (
                          <p>
                            <strong>البريد الإلكتروني:</strong> {caseData.parties.plaintiff.lawyer.email}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* المدعى عليه */}
              <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-red-50 to-red-100">
                  <CardTitle className="flex items-center gap-3 text-xl text-red-800">
                    <User className="h-6 w-6" />
                    المدعى عليه
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16 border-4 border-red-200">
                      <AvatarFallback className="bg-red-100 text-red-700 text-xl font-bold">
                        {caseData.parties.defendant.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{caseData.parties.defendant.name}</h3>
                      <Badge className="bg-red-100 text-red-800 border-red-300 mt-2">
                        {caseData.parties.defendant.type === "individual"
                          ? "شخص طبيعي"
                          : caseData.parties.defendant.type === "company"
                            ? "شركة"
                            : "جهة حكومية"}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <MapPin className="h-5 w-5 text-gray-500" />
                      <span className="text-gray-800">{caseData.parties.defendant.address}</span>
                    </div>
                    {caseData.parties.defendant.phone && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Phone className="h-5 w-5 text-gray-500" />
                        <span className="text-gray-800">{caseData.parties.defendant.phone}</span>
                      </div>
                    )}
                    {caseData.parties.defendant.nationalId && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <FileText className="h-5 w-5 text-gray-500" />
                        <span className="text-gray-800">الرقم الوطني: {caseData.parties.defendant.nationalId}</span>
                      </div>
                    )}
                  </div>

                  {caseData.parties.defendant.lawyer && (
                    <div className="bg-red-50 border border-red-200 p-4 rounded-xl">
                      <h4 className="font-bold text-red-800 mb-3 flex items-center gap-2">
                        <Briefcase className="h-5 w-5" />
                        المحامي الممثل
                      </h4>
                      <div className="space-y-2">
                        <p>
                          <strong>الاسم:</strong> {caseData.parties.defendant.lawyer.name}
                        </p>
                        <p>
                          <strong>الترخيص:</strong> {caseData.parties.defendant.lawyer.license}
                        </p>
                        <p>
                          <strong>الهاتف:</strong> {caseData.parties.defendant.lawyer.phone}
                        </p>
                        {caseData.parties.defendant.lawyer.email && (
                          <p>
                            <strong>البريد الإلكتروني:</strong> {caseData.parties.defendant.lawyer.email}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* الشهود */}
            {caseData.parties.witnesses && caseData.parties.witnesses.length > 0 && (
              <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
                  <CardTitle className="flex items-center gap-3 text-xl text-blue-800">
                    <Users className="h-6 w-6" />
                    الشهود ({caseData.parties.witnesses.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {caseData.parties.witnesses.map((witness, index) => (
                      <div
                        key={index}
                        className="bg-gradient-to-br from-gray-50 to-gray-100 p-5 rounded-xl border border-gray-200"
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <Avatar className="h-12 w-12 border-2 border-blue-200">
                            <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">
                              {witness.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h4 className="font-bold text-gray-900">{witness.name}</h4>
                            <Badge variant="outline" className="text-xs mt-1">
                              {witness.role}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mb-3 leading-relaxed">{witness.testimony}</p>
                        <Badge
                          className={`${
                            witness.credibility === "high"
                              ? "bg-green-100 text-green-800 border-green-300"
                              : witness.credibility === "medium"
                                ? "bg-yellow-100 text-yellow-800 border-yellow-300"
                                : "bg-red-100 text-red-800 border-red-300"
                          } text-xs`}
                        >
                          مصداقية{" "}
                          {witness.credibility === "high"
                            ? "عالية"
                            : witness.credibility === "medium"
                              ? "متوسطة"
                              : "منخفضة"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* نقاط القوة */}
          <TabsContent value="strengths" className="space-y-8">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100">
                <CardTitle className="flex items-center gap-3 text-2xl text-green-800">
                  <ThumbsUp className="h-7 w-7" />
                  نقاط القوة في القضية
                </CardTitle>
                <CardDescription className="text-lg text-green-700 mt-2">
                  العوامل الإيجابية التي تدعم موقف المدعي وتزيد من احتمالية النجاح
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  {caseData.legalAnalysis.strengths.map((strength, index) => (
                    <div
                      key={index}
                      className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl shadow-sm"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-green-800 mb-2">{strength.point}</h4>
                          <div className="flex items-center gap-3">
                            <Badge className={`${getImpactColor(strength.impact)} border font-medium`}>
                              تأثير{" "}
                              {strength.impact === "high" ? "عالي" : strength.impact === "medium" ? "متوسط" : "منخفض"}
                            </Badge>
                            <div className="flex items-center gap-2">
                              <Star className="h-4 w-4 text-yellow-500 fill-current" />
                              <span className="font-bold text-green-700">{strength.score}/100</span>
                            </div>
                          </div>
                        </div>
                        <div className="bg-green-600 text-white p-3 rounded-full">
                          <CheckCircle className="h-6 w-6" />
                        </div>
                      </div>

                      <p className="text-green-800 mb-4 leading-relaxed text-lg">{strength.description}</p>

                      <div className="space-y-3">
                        <div className="bg-white/70 p-4 rounded-lg border border-green-200">
                          <div className="flex items-center gap-2 mb-2">
                            <BookOpen className="h-4 w-4 text-green-600" />
                            <span className="font-semibold text-green-800">الأساس القانوني:</span>
                          </div>
                          <p className="text-green-700 text-sm">{strength.legalBasis}</p>
                        </div>

                        {strength.constitutionalSupport && (
                          <div className="bg-white/70 p-4 rounded-lg border border-green-200">
                            <div className="flex items-center gap-2 mb-2">
                              <Shield className="h-4 w-4 text-green-600" />
                              <span className="font-semibold text-green-800">الدعم الدستوري:</span>
                            </div>
                            <p className="text-green-700 text-sm">{strength.constitutionalSupport}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 bg-gradient-to-r from-green-100 to-emerald-100 p-6 rounded-xl border border-green-300">
                  <div className="flex items-center gap-3 mb-4">
                    <Award className="h-6 w-6 text-green-600" />
                    <h3 className="text-xl font-bold text-green-800">تقييم نقاط القوة الإجمالي</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-700 mb-1">
                        {caseData.legalAnalysis.strengths.length}
                      </div>
                      <div className="text-sm text-green-600">نقاط قوة رئيسية</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-700 mb-1">
                        {Math.round(
                          caseData.legalAnalysis.strengths.reduce((sum, s) => sum + s.score, 0) /
                            caseData.legalAnalysis.strengths.length,
                        )}
                      </div>
                      <div className="text-sm text-green-600">متوسط القوة</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-700 mb-1">
                        {caseData.legalAnalysis.strengths.filter((s) => s.impact === "high").length}
                      </div>
                      <div className="text-sm text-green-600">عالية التأثير</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* نقاط الضعف */}
          <TabsContent value="weaknesses" className="space-y-8">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-red-50 to-rose-100">
                <CardTitle className="flex items-center gap-3 text-2xl text-red-800">
                  <ThumbsDown className="h-7 w-7" />
                  نقاط الضعف والتحديات
                </CardTitle>
                <CardDescription className="text-lg text-red-700 mt-2">
                  العوامل التي قد تؤثر سلباً على القضية واستراتيجيات التعامل معها
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  {caseData.legalAnalysis.weaknesses.map((weakness, index) => (
                    <div
                      key={index}
                      className="border-2 border-red-200 bg-gradient-to-r from-red-50 to-rose-50 p-6 rounded-xl shadow-sm"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-red-800 mb-2">{weakness.point}</h4>
                          <div className="flex items-center gap-3">
                            <Badge className={`${getImpactColor(weakness.impact)} border font-medium`}>
                              تأثير{" "}
                              {weakness.impact === "high" ? "عالي" : weakness.impact === "medium" ? "متوسط" : "منخفض"}
                            </Badge>
                            <Badge
                              className={`${
                                weakness.riskLevel === "high"
                                  ? "bg-red-100 text-red-800 border-red-300"
                                  : weakness.riskLevel === "medium"
                                    ? "bg-yellow-100 text-yellow-800 border-yellow-300"
                                    : "bg-green-100 text-green-800 border-green-300"
                              } border font-medium`}
                            >
                              خطر{" "}
                              {weakness.riskLevel === "high"
                                ? "عالي"
                                : weakness.riskLevel === "medium"
                                  ? "متوسط"
                                  : "منخفض"}
                            </Badge>
                            <div className="flex items-center gap-2">
                              <AlertTriangle className="h-4 w-4 text-red-500" />
                              <span className="font-bold text-red-700">{weakness.score}/100</span>
                            </div>
                          </div>
                        </div>
                        <div className="bg-red-600 text-white p-3 rounded-full">
                          <AlertTriangle className="h-6 w-6" />
                        </div>
                      </div>

                      <p className="text-red-800 mb-4 leading-relaxed text-lg">{weakness.description}</p>

                      <div className="bg-white/70 p-4 rounded-lg border border-red-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Shield className="h-4 w-4 text-red-600" />
                          <span className="font-semibold text-red-800">استراتيجية التخفيف:</span>
                        </div>
                        <p className="text-red-700">{weakness.mitigation}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {caseData.legalAnalysis.weaknesses.length === 0 && (
                  <div className="text-center py-12">
                    <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">لا توجد نقاط ضعف جوهرية</h3>
                    <p className="text-gray-600">القضية تتمتع بموقف قانوني قوي دون نقاط ضعف واضحة</p>
                  </div>
                )}

                <div className="mt-8 bg-gradient-to-r from-orange-100 to-red-100 p-6 rounded-xl border border-orange-300">
                  <div className="flex items-center gap-3 mb-4">
                    <AlertCircle className="h-6 w-6 text-orange-600" />
                    <h3 className="text-xl font-bold text-orange-800">تقييم المخاطر والتحديات</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-orange-700 mb-1">
                        {caseData.legalAnalysis.weaknesses.length}
                      </div>
                      <div className="text-sm text-orange-600">نقاط ضعف محددة</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-orange-700 mb-1">
                        {caseData.legalAnalysis.weaknesses.length > 0
                          ? Math.round(
                              caseData.legalAnalysis.weaknesses.reduce((sum, w) => sum + w.score, 0) /
                                caseData.legalAnalysis.weaknesses.length,
                            )
                          : 0}
                      </div>
                      <div className="text-sm text-orange-600">متوسط الخطر</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-orange-700 mb-1">
                        {caseData.legalAnalysis.weaknesses.filter((w) => w.impact === "high").length}
                      </div>
                      <div className="text-sm text-orange-600">عالية التأثير</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* الأساس الدستوري */}
          <TabsContent value="constitution" className="space-y-8">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-100">
                <CardTitle className="flex items-center gap-3 text-2xl text-blue-800">
                  <Shield className="h-7 w-7" />
                  الأساس الدستوري للقضية
                </CardTitle>
                <CardDescription className="text-lg text-blue-700 mt-2">
                  المواد الدستورية ذات الصلة من الدستور اليمني وتطبيقها على القضية
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-8">
                  {caseData.legalAnalysis.constitutionalBasis.map((article, index) => (
                    <div
                      key={index}
                      className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-8 rounded-xl shadow-sm"
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-blue-800 mb-3">
                            المادة {article.article}: {article.title}
                          </h3>
                          <Badge
                            className={`${article.relevance === "direct" ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-800 border-blue-300"} text-sm font-medium`}
                          >
                            الصلة: {article.relevance === "direct" ? "مباشرة" : "غير مباشرة"}
                          </Badge>
                        </div>
                        <div className="bg-blue-600 text-white p-4 rounded-full">
                          <Shield className="h-8 w-8" />
                        </div>
                      </div>

                      <div className="bg-white/80 p-6 rounded-xl border-r-4 border-blue-600 mb-6">
                        <h4 className="font-semibold text-blue-800 mb-3">نص المادة الدستورية:</h4>
                        <p className="text-gray-800 leading-relaxed text-lg italic">"{article.text}"</p>
                      </div>

                      <div className="bg-green-50 border border-green-200 p-6 rounded-xl">
                        <h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                          <Target className="h-5 w-5" />
                          التطبيق على القضية:
                        </h4>
                        <p className="text-green-700 leading-relaxed">{article.application}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 bg-gradient-to-r from-yellow-50 to-amber-100 border-2 border-yellow-300 p-6 rounded-xl">
                  <div className="flex items-start gap-4">
                    <Info className="h-6 w-6 text-yellow-600 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-bold text-yellow-800 text-lg mb-3">الخلاصة الدستورية</h4>
                      <p className="text-yellow-700 leading-relaxed">
                        الدستور اليمني يوفر أساساً قوياً لهذه القضية من خلال حماية الملكية الخاصة (المادة 36) وضمان حق
                        التقاضي (المادة 33). هذه المبادئ الدستورية تدعم حق المدعي في استرداد عقاره والحصول على تعويض
                        عادل، كما تضمن إجراءات قانونية عادلة لجميع الأطراف. القضية تتماشى مع روح الدستور في حماية الحقوق
                        الفردية وتطبيق سيادة القانون.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
                    <CardContent className="p-6 text-center">
                      <Shield className="h-12 w-12 mx-auto mb-4 text-blue-200" />
                      <div className="text-3xl font-bold mb-2">{caseData.overallAssessment.constitutionalSupport}%</div>
                      <div className="text-blue-100">قوة الدعم الدستوري</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
                    <CardContent className="p-6 text-center">
                      <BookOpen className="h-12 w-12 mx-auto mb-4 text-green-200" />
                      <div className="text-3xl font-bold mb-2">{caseData.legalAnalysis.constitutionalBasis.length}</div>
                      <div className="text-green-100">مواد دستورية مطبقة</div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* الحكم المتوقع */}
          <TabsContent value="judgment" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* الحكم المتوقع الرئيسي */}
              <Card className="lg:col-span-2 shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100">
                  <CardTitle className="flex items-center gap-3 text-2xl text-green-800">
                    <Gavel className="h-7 w-7" />
                    الحكم المتوقع
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="bg-gradient-to-r from-green-100 to-emerald-100 border-2 border-green-300 p-6 rounded-xl">
                    <h3 className="font-bold text-green-800 text-xl mb-4 flex items-center gap-2">
                      <Gavel className="h-6 w-6" />
                      منطوق الحكم المتوقع:
                    </h3>
                    <p className="text-green-700 leading-relaxed text-lg">
                      {caseData.predictions.expectedJudgment.ruling}
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-blue-100 to-indigo-100 border-2 border-blue-300 p-6 rounded-xl">
                    <h3 className="font-bold text-blue-800 text-xl mb-4 flex items-center gap-2">
                      <BookOpen className="h-6 w-6" />
                      أسباب الحكم:
                    </h3>
                    <p className="text-blue-700 leading-relaxed text-lg">
                      {caseData.predictions.expectedJudgment.reasoning}
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-purple-100 to-violet-100 border-2 border-purple-300 p-6 rounded-xl">
                    <h3 className="font-bold text-purple-800 text-xl mb-4 flex items-center gap-2">
                      <Shield className="h-6 w-6" />
                      الأساس الدستوري للحكم:
                    </h3>
                    <p className="text-purple-700 leading-relaxed text-lg">
                      {caseData.predictions.expectedJudgment.constitutionalBasis}
                    </p>
                  </div>

                  {caseData.predictions.expectedJudgment.compensation && (
                    <div className="bg-gradient-to-r from-yellow-100 to-amber-100 border-2 border-yellow-300 p-6 rounded-xl">
                      <h3 className="font-bold text-yellow-800 text-xl mb-4">التعويض المتوقع:</h3>
                      <div className="text-center">
                        <p className="text-4xl font-bold text-yellow-700 mb-2">
                          {caseData.predictions.expectedJudgment.compensation.toLocaleString()} ريال يمني
                        </p>
                        <p className="text-yellow-600">يشمل الأجرة المتأخرة والتعويض عن الأضرار والمصاريف</p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <Clock className="h-8 w-8 text-gray-600 mx-auto mb-3" />
                      <p className="text-sm font-medium text-gray-800 mb-1">المدة المتوقعة</p>
                      <p className="text-lg font-bold text-gray-700">
                        {caseData.predictions.expectedJudgment.timeline}
                      </p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <TrendingUp className="h-8 w-8 text-gray-600 mx-auto mb-3" />
                      <p className="text-sm font-medium text-gray-800 mb-1">احتمالية الاستئناف</p>
                      <p className="text-lg font-bold text-gray-700">
                        {caseData.predictions.expectedJudgment.appealProbability}%
                      </p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <Activity className="h-8 w-8 text-gray-600 mx-auto mb-3" />
                      <p className="text-sm font-medium text-gray-800 mb-1">صعوبة التنفيذ</p>
                      <p className="text-lg font-bold text-gray-700">
                        {caseData.predictions.expectedJudgment.executionDifficulty === "easy"
                          ? "سهل"
                          : caseData.predictions.expectedJudgment.executionDifficulty === "medium"
                            ? "متوسط"
                            : "صعب"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* النتائج البديلة والإحصائيات */}
              <div className="space-y-6">
                <Card className="shadow-lg border-0">
                  <CardHeader className="bg-gradient-to-r from-orange-50 to-red-100">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <PieChart className="h-5 w-5 text-orange-600" />
                      النتائج البديلة
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="space-y-4">
                      {caseData.predictions.alternativeOutcomes.map((outcome, index) => (
                        <div key={index} className="border border-gray-200 p-4 rounded-lg bg-white">
                          <div className="flex justify-between items-center mb-2">
                            <h4 className="font-medium text-sm text-gray-900">{outcome.outcome}</h4>
                            <Badge variant="outline" className="text-xs">
                              {outcome.probability}%
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-600 mb-2">{outcome.description}</p>
                          <p className="text-xs text-gray-500 italic">الشروط: {outcome.conditions}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-lg border-0">
                  <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-100">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-purple-600" />
                      تحليل الاحتمالات
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="relative w-20 h-20 mx-auto mb-3">
                          <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="35" stroke="#e5e7eb" strokeWidth="10" fill="none" />
                            <circle
                              cx="50"
                              cy="50"
                              r="35"
                              stroke="#10b981"
                              strokeWidth="10"
                              fill="none"
                              strokeDasharray={`${caseData.predictions.successProbability * 2.2} 220`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xl font-bold text-green-600">
                              {caseData.predictions.successProbability}%
                            </span>
                          </div>
                        </div>
                        <h3 className="font-semibold text-green-700">احتمالية النجاح</h3>
                        <p className="text-sm text-gray-600 mt-1">عالية جداً</p>
                      </div>

                      <Separator />

                      <div className="space-y-3">
                        <h4 className="font-semibold text-sm">العوامل المؤثرة إيجابياً:</h4>
                        <ul className="space-y-2 text-xs">
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            <span>قوة الأدلة المتوفرة</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            <span>وضوح الأساس القانوني</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            <span>الدعم الدستوري القوي</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            <span>السوابق القضائية المؤيدة</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* التوصيات */}
          <TabsContent value="recommendations" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* الإجراءات الفورية */}
              <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-red-50 to-rose-100">
                  <CardTitle className="flex items-center gap-3 text-xl text-red-800">
                    <Zap className="h-6 w-6" />
                    إجراءات فورية مطلوبة
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {caseData.recommendations.immediate.map((item, index) => (
                      <div
                        key={index}
                        className={`flex items-start gap-4 p-4 rounded-xl border-2 ${getPriorityColor(item.priority)}`}
                      >
                        <div
                          className={`rounded-full p-2 text-white ${
                            item.priority === "high"
                              ? "bg-red-600"
                              : item.priority === "medium"
                                ? "bg-yellow-600"
                                : "bg-green-600"
                          }`}
                        >
                          <span className="text-sm font-bold w-5 h-5 flex items-center justify-center">
                            {index + 1}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 mb-2">{item.action}</p>
                          <div className="flex items-center gap-3">
                            <Badge className={`text-xs ${getPriorityColor(item.priority)} border`}>
                              أولوية{" "}
                              {item.priority === "high" ? "عالية" : item.priority === "medium" ? "متوسطة" : "منخفضة"}
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-gray-600">
                              <Clock className="h-3 w-3" />
                              <span>{item.deadline}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* التوصيات الاستراتيجية */}
              <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-100">
                  <CardTitle className="flex items-center gap-3 text-xl text-blue-800">
                    <Target className="h-6 w-6" />
                    توصيات استراتيجية
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {caseData.recommendations.strategic.map((item, index) => (
                      <div
                        key={index}
                        className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 p-4 rounded-xl"
                      >
                        <div className="flex items-start gap-3">
                          <div className="bg-blue-600 text-white rounded-full p-2">
                            <span className="text-sm font-bold w-5 h-5 flex items-center justify-center">
                              {index + 1}
                            </span>
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-blue-900 mb-2">{item.strategy}</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-blue-600" />
                                <span className="text-blue-700">الجدول الزمني: {item.timeline}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Award className="h-4 w-4 text-blue-600" />
                                <span className="text-blue-700">الفائدة المتوقعة: {item.expectedBenefit}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* التسوية الودية */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100">
                <CardTitle className="flex items-center gap-3 text-xl text-green-800">
                  <CheckCircle className="h-6 w-6" />
                  إمكانية التسوية الودية
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    <div className="flex items-center gap-4 mb-6">
                      <div
                        className={`p-3 rounded-full ${
                          caseData.recommendations.settlement.recommended
                            ? "bg-green-100 text-green-600"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {caseData.recommendations.settlement.recommended ? (
                          <CheckCircle className="h-6 w-6" />
                        ) : (
                          <AlertTriangle className="h-6 w-6" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {caseData.recommendations.settlement.recommended
                            ? "التسوية الودية مُوصى بها"
                            : "التسوية الودية غير مُوصى بها"}
                        </h3>
                        <p className="text-gray-600">
                          احتمالية النجاح: {caseData.recommendations.settlement.probability}%
                        </p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <h4 className="font-semibold text-lg mb-4">شروط التسوية المقترحة:</h4>
                        <div className="space-y-3">
                          {caseData.recommendations.settlement.terms.map((term, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200"
                            >
                              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                              <span className="text-green-800">{term}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-semibold text-green-800 mb-3">مزايا التسوية:</h4>
                          <ul className="space-y-2">
                            {caseData.recommendations.settlement.advantages.map((advantage, index) => (
                              <li key={index} className="flex items-center gap-2 text-sm">
                                <ThumbsUp className="h-4 w-4 text-green-500" />
                                <span className="text-green-700">{advantage}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-semibold text-red-800 mb-3">عيوب التسوية:</h4>
                          <ul className="space-y-2">
                            {caseData.recommendations.settlement.disadvantages.map((disadvantage, index) => (
                              <li key={index} className="flex items-center gap-2 text-sm">
                                <ThumbsDown className="h-4 w-4 text-red-500" />
                                <span className="text-red-700">{disadvantage}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200">
                    <h4 className="font-semibold text-lg mb-4 text-center">إحصائيات التسوية</h4>

                    <div className="text-center mb-6">
                      <div className="text-3xl font-bold text-blue-600 mb-2">
                        {caseData.recommendations.settlement.probability}%
                      </div>
                      <div className="text-sm text-gray-600">احتمالية قبول التسوية</div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                        <span className="text-sm font-medium">توفير الوقت</span>
                        <Badge className="bg-green-100 text-green-800">3-6 أشهر</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                        <span className="text-sm font-medium">توفير التكاليف</span>
                        <Badge className="bg-blue-100 text-blue-800">40-60%</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                        <span className="text-sm font-medium">ضمان التنفيذ</span>
                        <Badge className="bg-purple-100 text-purple-800">عالي</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* خطة العمل */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-100">
                <CardTitle className="flex items-center gap-3 text-xl text-purple-800">
                  <Calendar className="h-6 w-6" />
                  خطة العمل المقترحة
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-red-50 to-rose-100 border-2 border-red-200 p-6 rounded-xl">
                    <h4 className="font-bold text-red-800 text-lg mb-4 flex items-center gap-2">
                      <Zap className="h-5 w-5" />
                      الأسبوع الأول
                    </h4>
                    <ul className="space-y-3 text-sm text-red-700">
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>تحضير جميع المستندات الأصلية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>التواصل مع جميع الشهود</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>مراجعة المذكرة القانونية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>تحديث تقرير الخبير</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-gradient-to-br from-yellow-50 to-amber-100 border-2 border-yellow-200 p-6 rounded-xl">
                    <h4 className="font-bold text-yellow-800 text-lg mb-4 flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      الأسبوع الثاني
                    </h4>
                    <ul className="space-y-3 text-sm text-yellow-700">
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>تقديم عرض التسوية الودية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>التحضير النهائي للجلسة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>إعداد الأدلة الإضافية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>مراجعة الاستراتيجية القانونية</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-emerald-100 border-2 border-green-200 p-6 rounded-xl">
                    <h4 className="font-bold text-green-800 text-lg mb-4 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5" />
                      الأسبوع الثالث
                    </h4>
                    <ul className="space-y-3 text-sm text-green-700">
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>حضور الجلسة الأولى</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>تقديم المرافعة الشفهية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>متابعة قرار المحكمة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>التحضير لإجراءات التنفيذ</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <Alert className="mt-6 border-blue-200 bg-blue-50">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    <strong>ملاحظة مهمة:</strong> هذه الخطة قابلة للتعديل حسب تطورات القضية وقرارات المحكمة. يُنصح
                    بالمراجعة الدورية مع المحامي المختص لضمان اتباع أفضل الاستراتيجيات.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
