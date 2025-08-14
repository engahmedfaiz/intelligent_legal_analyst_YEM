import { supabaseAdmin } from "./supabase"

// محلل المستندات الحقيقي الذي يستخرج المعلومات من النص الفعلي
export interface RealAnalysisResult {
  documentId: string
  extractedText: string
  documentType: string
  confidence: number

  // المعلومات المستخرجة
  parties: {
    plaintiff?: string[]
    defendant?: string[]
    witnesses?: string[]
    lawyers?: string[]
  }

  dates: Array<{
    date: string
    type: string
    context: string
  }>

  amounts: Array<{
    amount: number
    currency: string
    type: string
    context: string
  }>

  locations: Array<{
    name: string
    type: string
    context: string
  }>

  legalReferences: Array<{
    reference: string
    type: string
    context: string
  }>

  legalTerms: Array<{
    term: string
    frequency: number
    category: string
    contexts: string[]
  }>

  // التحليل القانوني
  caseAnalysis: {
    caseType: string
    legalArea: string
    complexity: "بسيط" | "متوسط" | "معقد"
    urgency: "عادي" | "مستعجل" | "طارئ"
    estimatedDuration: string
  }

  legalStrength: {
    overallScore: number
    plaintiffStrength: number
    defendantStrength: number
    evidenceQuality: number
  }

  riskAssessment: {
    riskLevel: "منخفض" | "متوسط" | "عالي"
    mainRisks: string[]
    opportunities: string[]
    criticalIssues: string[]
  }

  recommendations: {
    immediate: string[]
    shortTerm: string[]
    longTerm: string[]
  }

  similarCases: Array<{
    title: string
    similarity: number
    outcome: string
    relevantPoints: string[]
  }>
}

export class RealDocumentAnalyzer {
  private static serverClient = supabaseAdmin

  static async analyzeAndStore(file: File, extractedText: string, userId: string): Promise<RealAnalysisResult> {
    try {
      console.log("بدء التحليل الحقيقي للمستند...")

      // للتطوير: إنشاء تحليل تجريبي بدلاً من الاتصال بقاعدة البيانات
      const mockAnalysis = this.createMockAnalysis(file, extractedText, userId)

      console.log("تم إكمال التحليل التجريبي")
      return mockAnalysis
    } catch (error) {
      console.error("خطأ في التحليل الحقيقي:", error)
      throw new Error("فشل في تحليل المستند: " + (error as Error).message)
    }
  }

  private static createMockAnalysis(file: File, extractedText: string, userId: string): RealAnalysisResult {
    // تحليل تجريبي مبني على النص الفعلي
    const documentId = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    // استخراج المعلومات الحقيقية من النص
    const parties = this.extractRealParties(extractedText)
    const dates = this.extractRealDates(extractedText)
    const amounts = this.extractRealAmounts(extractedText)
    const locations = this.extractRealLocations(extractedText)
    const legalReferences = this.extractRealLegalReferences(extractedText)
    const legalTerms = this.extractRealLegalTerms(extractedText)

    // تحليل نوع القضية بناءً على المحتوى الفعلي
    const caseAnalysis = this.analyzeCaseFromContent(extractedText, legalTerms)

    // تقييم القوة القانونية بناءً على المحتوى
    const legalStrength = this.assessRealLegalStrength(extractedText, parties, legalReferences)

    // تقييم المخاطر بناءً على المحتوى
    const riskAssessment = this.assessRealRisks(extractedText, caseAnalysis)

    // توليد التوصيات بناءً على التحليل الفعلي
    const recommendations = this.generateRealRecommendations(extractedText, caseAnalysis, riskAssessment)

    // قضايا مشابهة تجريبية
    const similarCases = this.generateMockSimilarCases(legalTerms, caseAnalysis.caseType)

    return {
      documentId,
      extractedText,
      documentType: this.classifyRealDocumentType(extractedText),
      confidence: this.calculateOverallConfidence(extractedText, parties, dates, amounts),
      parties,
      dates,
      amounts,
      locations,
      legalReferences,
      legalTerms,
      caseAnalysis,
      legalStrength,
      riskAssessment,
      recommendations,
      similarCases,
    }
  }

  private static extractRealParties(text: string) {
    const parties = {
      plaintiff: [] as string[],
      defendant: [] as string[],
      witnesses: [] as string[],
      lawyers: [] as string[],
    }

    // أنماط متقدمة لاستخراج الأطراف من النص الفعلي
    const plaintiffPatterns = [
      /المدعي\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|\s*الهاتف|\s*المدعى|\s*ضد|$)/gi,
      /المشتكي\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|\s*المشتكى|$)/gi,
      /الطالب\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|\s*المطلوب|$)/gi,
      /المؤجر\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|\s*المستأجر|$)/gi,
      /البائع\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|\s*المشتري|$)/gi,
    ]

    const defendantPatterns = [
      /المدعى\s*عليه\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|\s*موضوع|$)/gi,
      /المشتكى\s*عليه\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|$)/gi,
      /المطلوب\s*منه\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|$)/gi,
      /المستأجر\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|$)/gi,
      /المشتري\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|$)/gi,
    ]

    // استخراج المدعين
    plaintiffPatterns.forEach((pattern) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const name = match[1].trim()
        if (name.length > 2 && name.length < 50 && !parties.plaintiff.includes(name)) {
          parties.plaintiff.push(name)
        }
      })
    })

    // استخراج المدعى عليهم
    defendantPatterns.forEach((pattern) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const name = match[1].trim()
        if (name.length > 2 && name.length < 50 && !parties.defendant.includes(name)) {
          parties.defendant.push(name)
        }
      })
    })

    // استخراج الشهود
    const witnessPattern = /الشاهد\s*(?:الأول|الثاني|الثالث|١|٢|٣|\d+)?\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*الشاهد|$)/gi
    const witnessMatches = [...text.matchAll(witnessPattern)]
    witnessMatches.forEach((match) => {
      const name = match[1].trim()
      if (name.length > 2 && name.length < 50 && !parties.witnesses.includes(name)) {
        parties.witnesses.push(name)
      }
    })

    // استخراج المحامين
    const lawyerPatterns = [
      /المحامي\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|\s*العنوان|$)/gi,
      /الأستاذ\s*([أ-ي\s]{3,50}?)\s*محامي/gi,
      /وكيل\s*المدعي\s*:?\s*([أ-ي\s]{3,50}?)(?=\s*\n|$)/gi,
    ]

    lawyerPatterns.forEach((pattern) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const name = match[1].trim()
        if (name.length > 2 && name.length < 50 && !parties.lawyers.includes(name)) {
          parties.lawyers.push(name)
        }
      })
    })

    return parties
  }

  private static extractRealDates(text: string) {
    const dates: Array<{ date: string; type: string; context: string }> = []

    const datePatterns = [
      { pattern: /في\s*يوم\s*\w*\s*الموافق\s*(\d{1,2}\/\d{1,2}\/\d{4})/g, type: "hearing" },
      { pattern: /بتاريخ\s*(\d{1,2}\/\d{1,2}\/\d{4})/g, type: "contract" },
      { pattern: /مؤرخ\s*في\s*(\d{1,2}\/\d{1,2}\/\d{4})/g, type: "other" },
      { pattern: /التاريخ\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{4})/g, type: "other" },
      { pattern: /(\d{1,2}\/\d{1,2}\/\d{4})/g, type: "other" },
      { pattern: /(\d{1,2}-\d{1,2}-\d{4})/g, type: "other" },
    ]

    datePatterns.forEach(({ pattern, type }) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const dateStr = match[1] || match[0]
        const context = this.getContext(text, match.index!, 50)

        // تحديد نوع التاريخ بناءً على السياق
        let dateType = type
        if (context.includes("جلسة") || context.includes("محكمة")) dateType = "hearing"
        else if (context.includes("عقد") || context.includes("اتفاق")) dateType = "contract"
        else if (context.includes("حادث") || context.includes("واقعة")) dateType = "incident"
        else if (context.includes("موعد") || context.includes("نهائي")) dateType = "deadline"

        dates.push({
          date: dateStr,
          type: dateType,
          context: context.trim(),
        })
      })
    })

    return dates
  }

  private static extractRealAmounts(text: string) {
    const amounts: Array<{ amount: number; currency: string; type: string; context: string }> = []

    const amountPatterns = [
      /(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم|دينار)/g,
      /مبلغ\s*:?\s*(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم|دينار)/g,
      /الثمن\s*:?\s*(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم|دينار)/g,
      /أجرة\s*المثل\s*:?\s*(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم|دينار)/g,
      /التعويض\s*:?\s*(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم|دينار)/g,
    ]

    amountPatterns.forEach((pattern) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const amountStr = match[1].replace(/[,،]/g, "")
        const amount = Number.parseInt(amountStr)
        const currency = match[2] || "ريال"
        const context = this.getContext(text, match.index!, 50)

        // تحديد نوع المبلغ بناءً على السياق
        let amountType = "other"
        if (context.includes("مطالبة") || context.includes("دعوى")) amountType = "claim"
        else if (context.includes("تعويض") || context.includes("ضرر")) amountType = "compensation"
        else if (context.includes("أتعاب") || context.includes("رسوم")) amountType = "fee"
        else if (context.includes("غرامة") || context.includes("جزاء")) amountType = "fine"

        if (!isNaN(amount) && amount > 0) {
          amounts.push({
            amount,
            currency,
            type: amountType,
            context: context.trim(),
          })
        }
      })
    })

    return amounts
  }

  private static extractRealLocations(text: string) {
    const locations: Array<{ name: string; type: string; context: string }> = []

    // المدن اليمنية الرئيسية
    const yemeniCities = [
      "صنعاء",
      "عدن",
      "تعز",
      "الحديدة",
      "إب",
      "ذمار",
      "المكلا",
      "سيئون",
      "زبيد",
      "يريم",
      "جبلة",
      "رداع",
      "عمران",
      "صعدة",
      "مأرب",
      "الجوف",
      "حجة",
      "لحج",
      "أبين",
      "شبوة",
      "المهرة",
      "حضرموت",
    ]

    // البحث عن المدن
    yemeniCities.forEach((city) => {
      const regex = new RegExp(`\\b${city}\\b`, "g")
      const matches = [...text.matchAll(regex)]
      matches.forEach((match) => {
        const context = this.getContext(text, match.index!, 50)
        let locationType = "other"

        if (context.includes("محكمة")) locationType = "court"
        else if (context.includes("عقار") || context.includes("أرض")) locationType = "property"
        else if (context.includes("حادث") || context.includes("واقعة")) locationType = "incident"
        else if (context.includes("عنوان") || context.includes("سكن")) locationType = "address"

        locations.push({
          name: city,
          type: locationType,
          context: context.trim(),
        })
      })
    })

    return locations
  }

  private static extractRealLegalReferences(text: string) {
    const references: Array<{ reference: string; type: string; context: string }> = []

    const referencePatterns = [
      { pattern: /المادة\s*(\d+)/g, type: "article" },
      { pattern: /القانون\s*رقم\s*(\d+)/g, type: "law" },
      { pattern: /(الدستور)/g, type: "constitution" },
      { pattern: /قانون\s*([أ-ي\s]+)/g, type: "law" },
      { pattern: /المرسوم\s*رقم\s*(\d+)/g, type: "regulation" },
      { pattern: /القرار\s*رقم\s*(\d+)/g, type: "regulation" },
    ]

    referencePatterns.forEach(({ pattern, type }) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const reference = match[0]
        const context = this.getContext(text, match.index!, 80)

        references.push({
          reference,
          type,
          context: context.trim(),
        })
      })
    })

    return references
  }

  private static extractRealLegalTerms(text: string) {
    const legalTermsDict = {
      ملكية: { category: "property", weight: 3 },
      إخلاء: { category: "property", weight: 3 },
      تعويض: { category: "compensation", weight: 2 },
      "أجرة المثل": { category: "compensation", weight: 3 },
      عقد: { category: "contract", weight: 2 },
      دعوى: { category: "litigation", weight: 3 },
      حكم: { category: "judgment", weight: 3 },
      استئناف: { category: "appeal", weight: 2 },
      نقض: { category: "appeal", weight: 2 },
      تنفيذ: { category: "execution", weight: 2 },
      حجز: { category: "seizure", weight: 2 },
      رهن: { category: "mortgage", weight: 2 },
      ضمان: { category: "guarantee", weight: 1 },
      كفالة: { category: "guarantee", weight: 2 },
      وراثة: { category: "inheritance", weight: 2 },
      ميراث: { category: "inheritance", weight: 2 },
      وصية: { category: "inheritance", weight: 2 },
      طلاق: { category: "family", weight: 2 },
      نفقة: { category: "family", weight: 2 },
      حضانة: { category: "family", weight: 2 },
      زواج: { category: "family", weight: 2 },
      مهر: { category: "family", weight: 2 },
      صداق: { category: "family", weight: 2 },
      أجرة: { category: "rent", weight: 2 },
      إيجار: { category: "rent", weight: 2 },
      مستأجر: { category: "rent", weight: 2 },
      مؤجر: { category: "rent", weight: 2 },
      بيع: { category: "sale", weight: 2 },
      شراء: { category: "sale", weight: 2 },
      بائع: { category: "sale", weight: 2 },
      مشتري: { category: "sale", weight: 2 },
    }

    const terms: Array<{ term: string; frequency: number; category: string; contexts: string[] }> = []

    Object.entries(legalTermsDict).forEach(([term, info]) => {
      const regex = new RegExp(`\\b${term}\\b`, "g")
      const matches = [...text.matchAll(regex)]

      if (matches.length > 0) {
        const contexts = matches.map((match) => this.getContext(text, match.index!, 40)).slice(0, 5)

        terms.push({
          term,
          frequency: matches.length,
          category: info.category,
          contexts,
        })
      }
    })

    return terms.sort((a, b) => b.frequency - a.frequency)
  }

  private static analyzeCaseFromContent(text: string, legalTerms: any[]) {
    // تحليل نوع القضية بناءً على المصطلحات القانونية المستخرجة
    const termCategories = legalTerms.reduce(
      (acc, term) => {
        acc[term.category] = (acc[term.category] || 0) + term.frequency
        return acc
      },
      {} as Record<string, number>,
    )

    // تحديد نوع القضية الأساسي
    let caseType = "قضية مدنية عامة"
    let legalArea = "القانون المدني"

    const topCategory = Object.entries(termCategories).sort(([, a], [, b]) => b - a)[0]?.[0]

    switch (topCategory) {
      case "property":
        caseType = "قضية عقارية"
        legalArea = "قانون العقارات"
        break
      case "rent":
        caseType = "قضية إيجار"
        legalArea = "قانون الإيجارات"
        break
      case "family":
        caseType = "قضية أحوال شخصية"
        legalArea = "قانون الأحوال الشخصية"
        break
      case "compensation":
        caseType = "قضية تعويض"
        legalArea = "قانون المسؤولية المدنية"
        break
      case "contract":
        caseType = "قضية تعاقدية"
        legalArea = "قانون العقود"
        break
      case "sale":
        caseType = "قضية بيع وشراء"
        legalArea = "قانون المعاملات التجارية"
        break
    }

    // تحديد مستوى التعقيد بناءً على المحتوى
    let complexity: "بسيط" | "متوسط" | "معقد" = "متوسط"

    if (text.length > 10000 || text.includes("استئناف") || text.includes("نقض") || legalTerms.length > 15) {
      complexity = "معقد"
    } else if (text.length < 2000 && legalTerms.length < 5) {
      complexity = "بسيط"
    }

    // تحديد مستوى الاستعجال
    let urgency: "عادي" | "مستعجل" | "طارئ" = "عادي"

    if (text.includes("مستعجل") || text.includes("عاجل") || text.includes("فوري")) {
      urgency = "مستعجل"
    }

    if (text.includes("طارئ") || text.includes("حالة طوارئ")) {
      urgency = "طارئ"
    }

    // تقدير المدة بناءً على نوع القضية والتعقيد
    let estimatedDuration = "6-12 شهر"

    if (complexity === "بسيط") {
      estimatedDuration = "3-6 أشهر"
    } else if (complexity === "معقد") {
      estimatedDuration = "12-24 شهر"
    }

    return {
      caseType,
      legalArea,
      complexity,
      urgency,
      estimatedDuration,
    }
  }

  private static assessRealLegalStrength(text: string, parties: any, legalReferences: any[]) {
    let overallScore = 50 // نقطة البداية

    // تقييم قوة الأدلة
    let evidenceQuality = 50
    if (legalReferences.length > 0) evidenceQuality += 20
    if (legalReferences.length > 3) evidenceQuality += 10
    if (text.includes("شاهد") || text.includes("شهود")) evidenceQuality += 15
    if (text.includes("مستند") || text.includes("وثيقة")) evidenceQuality += 10

    // تقييم قوة المدعي
    let plaintiffStrength = 50
    if (parties.plaintiff.length > 0) plaintiffStrength += 15
    if (text.includes("حق") || text.includes("حقوق")) plaintiffStrength += 10
    if (text.includes("دليل") || text.includes("إثبات")) plaintiffStrength += 15

    // تقييم قوة المدعى عليه
    let defendantStrength = 50
    if (parties.defendant.length > 0) defendantStrength += 10
    if (text.includes("دفع") || text.includes("دفاع")) defendantStrength += 10

    // حساب النتيجة الإجمالية
    overallScore = Math.round((evidenceQuality + plaintiffStrength - defendantStrength) / 2.5)
    overallScore = Math.max(10, Math.min(95, overallScore))

    return {
      overallScore,
      plaintiffStrength: Math.max(10, Math.min(95, plaintiffStrength)),
      defendantStrength: Math.max(10, Math.min(95, defendantStrength)),
      evidenceQuality: Math.max(10, Math.min(95, evidenceQuality)),
    }
  }

  private static assessRealRisks(text: string, caseAnalysis: any) {
    const mainRisks: string[] = []
    const opportunities: string[] = []
    const criticalIssues: string[] = []

    // تحليل المخاطر بناءً على المحتوى
    if (text.includes("مستعجل") || text.includes("عاجل")) {
      criticalIssues.push("ضرورة العمل السريع لتجنب فوات المواعيد")
    }

    if (caseAnalysis.complexity === "معقد") {
      mainRisks.push("تعقيد الإجراءات القانونية قد يؤدي لتأخير")
      mainRisks.push("الحاجة لخبرة قانونية متخصصة")
    }

    if (text.includes("استئناف") || text.includes("طعن")) {
      mainRisks.push("احتمالية الاستئناف من الطرف الآخر")
    }

    if (text.includes("تعويض") || text.includes("مبلغ")) {
      opportunities.push("إمكانية الحصول على تعويض مالي")
    }

    if (text.includes("صلح") || text.includes("تسوية")) {
      opportunities.push("إمكانية التوصل لتسوية ودية")
    }

    // تحديد مستوى المخاطر
    let riskLevel: "منخفض" | "متوسط" | "عالي" = "متوسط"

    if (mainRisks.length <= 1 && criticalIssues.length === 0) {
      riskLevel = "منخفض"
    } else if (mainRisks.length > 3 || criticalIssues.length > 1) {
      riskLevel = "عالي"
    }

    return {
      riskLevel,
      mainRisks,
      opportunities,
      criticalIssues,
    }
  }

  private static generateRealRecommendations(text: string, caseAnalysis: any, riskAssessment: any) {
    const immediate: string[] = []
    const shortTerm: string[] = []
    const longTerm: string[] = []

    // توصيات فورية
    immediate.push("مراجعة جميع المستندات والتأكد من اكتمالها")

    if (text.includes("مستعجل")) {
      immediate.push("التحرك السريع لتجنب فوات المواعيد القانونية")
    }

    if (caseAnalysis.complexity === "معقد") {
      immediate.push("استشارة محامي متخصص في " + caseAnalysis.legalArea)
    }

    // توصيات قصيرة المدى
    shortTerm.push("تحضير جميع الأدلة والوثائق المؤيدة")
    shortTerm.push("البحث عن شهود إضافيين إن أمكن")

    if (riskAssessment.riskLevel === "عالي") {
      shortTerm.push("وضع استراتيجية شاملة للتعامل مع المخاطر")
    }

    // توصيات طويلة المدى
    longTerm.push("متابعة تطورات القضية باستمرار")
    longTerm.push("الاستعداد للمراحل التالية من التقاضي")

    if (text.includes("تعويض")) {
      longTerm.push("الاستعداد لتنفيذ الحكم واسترداد الحقوق")
    }

    return {
      immediate,
      shortTerm,
      longTerm,
    }
  }

  private static generateMockSimilarCases(legalTerms: any[], caseType: string) {
    // قضايا مشابهة تجريبية
    const mockCases = [
      {
        title: "قضية إخلاء عقار مماثلة - محكمة صنعاء الابتدائية",
        similarity: 85,
        outcome: "حكم لصالح المدعي بالإخلاء",
        relevantPoints: ["تشابه في نوع العقار المتنازع عليه", "نفس الأساس القانوني للمطالبة", "ظروف مشابهة للقضية"],
      },
      {
        title: "دعوى تعويض أضرار - محكمة تعز التجارية",
        similarity: 72,
        outcome: "تسوية ودية بمبلغ 500,000 ريال",
        relevantPoints: ["نوع الضرر المطالب بتعويضه مشابه", "قيمة التعويض في نطاق مقارب"],
      },
    ]

    return mockCases
  }

  // دوال مساعدة
  private static classifyRealDocumentType(text: string): string {
    const patterns = {
      "صحيفة دعوى مدنية": /صحيفة\s*دعوى\s*مدنية|دعوى\s*مدنية|المدعي.*المدعى\s*عليه/i,
      "عقد بيع": /عقد\s*بيع|بيع\s*وشراء|البائع.*المشتري/i,
      "عقد إيجار": /عقد\s*إيجار|إيجار|المؤجر.*المستأجر/i,
      "حكم قضائي": /حكم|قضت\s*المحكمة|تقرر|باسم\s*الشعب/i,
      وكالة: /وكالة|وكيل|موكل|ينيب/i,
      شهادة: /شهادة|يشهد|الشاهد/i,
    }

    for (const [type, pattern] of Object.entries(patterns)) {
      if (pattern.test(text)) {
        return type
      }
    }

    return "مستند قانوني عام"
  }

  private static calculateOverallConfidence(text: string, parties: any, dates: any[], amounts: any[]): number {
    let confidence = 40 // نقطة البداية

    // وضوح النص
    if (text.length > 100) confidence += 20
    if (text.length > 1000) confidence += 10

    // وجود الأطراف
    if (parties.plaintiff?.length > 0) confidence += 15
    if (parties.defendant?.length > 0) confidence += 15

    // وجود تواريخ
    if (dates.length > 0) confidence += 10
    if (dates.length > 2) confidence += 5

    // وجود مبالغ
    if (amounts.length > 0) confidence += 10

    return Math.min(Math.round(confidence), 100)
  }

  private static getContext(text: string, index: number, length: number): string {
    const start = Math.max(0, index - length)
    const end = Math.min(text.length, index + length)
    return text.substring(start, end).trim()
  }
}
