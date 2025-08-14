import { AILegalAnalyzer, type ComprehensiveLegalAnalysis } from "./ai-legal-analyzer"
import { RealDocumentAnalyzer } from "./real-document-analyzer"

export interface AnalysisRequest {
  type: "document" | "description" | "both"
  file?: File
  description?: string
  analysisType?: "basic" | "comprehensive" | "expert"
  focusAreas?: string[]
  specificQuestions?: string[]
}

export interface EnhancedAnalysisResult extends ComprehensiveLegalAnalysis {
  analysisMethod: "document-only" | "description-only" | "hybrid"
  inputSummary: {
    hasDocument: boolean
    hasDescription: boolean
    documentType?: string
    descriptionLength?: number
  }
  customInsights: {
    userQuestions: Array<{
      question: string
      answer: string
      confidence: number
    }>
    focusAreaAnalysis: Array<{
      area: string
      findings: string[]
      recommendations: string[]
    }>
  }
  qualityScore: {
    overall: number
    documentQuality: number
    analysisDepth: number
    relevance: number
  }
}

export class EnhancedAnalysisService {
  static async analyzeWithOptions(request: AnalysisRequest, userId: string): Promise<EnhancedAnalysisResult> {
    console.log("بدء التحليل المحسن:", request.type)

    let baseAnalysis: ComprehensiveLegalAnalysis
    let analysisMethod: "document-only" | "description-only" | "hybrid"
    let documentText = ""

    // تحديد طريقة التحليل
    if (request.type === "document" && request.file) {
      // تحليل المستند فقط
      const realAnalysis = await RealDocumentAnalyzer.analyzeAndStore(request.file, "", userId)
      baseAnalysis = AILegalAnalyzer.convertRealAnalysisToComprehensive(realAnalysis)
      analysisMethod = "document-only"
documentText = realAnalysis.extractedText || ""    } else if (request.type === "description" && request.description) {
      // تحليل الوصف فقط
      baseAnalysis = await this.analyzeDescription(request.description, userId)
      analysisMethod = "description-only"
      documentText = request.description
    } else if (request.type === "both" && request.file && request.description) {
      // تحليل مختلط
      const realAnalysis = await RealDocumentAnalyzer.analyzeAndStore(request.file, "", userId)
      const documentAnalysis = AILegalAnalyzer.convertRealAnalysisToComprehensive(realAnalysis)
      const descriptionAnalysis = await this.analyzeDescription(request.description, userId)

      baseAnalysis = await this.combineAnalyses(documentAnalysis, descriptionAnalysis, request.description)
      analysisMethod = "hybrid"
documentText = (realAnalysis.extractedText || "") + "\n\n" + request.description    } else {
      throw new Error("بيانات التحليل غير مكتملة")
    }

    // تحسين التحليل بناءً على الطلبات المحددة
    const enhancedAnalysis = await this.enhanceAnalysis(baseAnalysis, request, documentText, analysisMethod)

    return enhancedAnalysis
  }

  private static async analyzeDescription(description: string, userId: string): Promise<ComprehensiveLegalAnalysis> {
    console.log("تحليل الوصف النصي...")

    // استخدام AI لتحليل الوصف
    const analysis = await AILegalAnalyzer.analyzeDocument(description, "text-description", "user-description")

    // تخصيص التحليل للوصف النصي
    return {
      ...analysis,
      documentId: `desc_${Date.now()}`,
      executiveSummary: `تم تحليل الوصف المقدم: ${description.substring(0, 100)}...`,
      caseAnalysis: {
        ...analysis.caseAnalysis,
        caseType: this.inferCaseTypeFromDescription(description),
        legalArea: this.inferLegalAreaFromDescription(description),
      },
    }
  }

  private static async combineAnalyses(
    documentAnalysis: ComprehensiveLegalAnalysis,
    descriptionAnalysis: ComprehensiveLegalAnalysis,
    description: string,
  ): Promise<ComprehensiveLegalAnalysis> {
    console.log("دمج تحليل المستند والوصف...")

    return {
      ...documentAnalysis,
      documentId: `hybrid_${Date.now()}`,
      executiveSummary: `${documentAnalysis.executiveSummary}\n\nبناءً على الوصف المقدم: ${description.substring(0, 200)}...`,

      // دمج نقاط القوة
      legalStrength: {
        overallScore: Math.round(
          (documentAnalysis.legalStrength.overallScore + descriptionAnalysis.legalStrength.overallScore) / 2,
        ),
        plaintiffStrength: Math.max(
          documentAnalysis.legalStrength.plaintiffStrength,
          descriptionAnalysis.legalStrength.plaintiffStrength,
        ),
        evidenceQuality: documentAnalysis.legalStrength.evidenceQuality, // الأولوية للمستند
        legalBasisStrength: Math.max(
          documentAnalysis.legalStrength.legalBasisStrength,
          descriptionAnalysis.legalStrength.legalBasisStrength,
        ),
        proceduralCompliance: documentAnalysis.legalStrength.proceduralCompliance,
      },

      // دمج المخاطر والفرص
      riskAssessment: {
        riskLevel: this.combineRiskLevels(
          documentAnalysis.riskAssessment.riskLevel,
          descriptionAnalysis.riskAssessment.riskLevel,
        ),
        mainRisks: [
          ...new Set([...documentAnalysis.riskAssessment.mainRisks, ...descriptionAnalysis.riskAssessment.mainRisks]),
        ],
        opportunities: [
          ...new Set([
            ...documentAnalysis.riskAssessment.opportunities,
            ...descriptionAnalysis.riskAssessment.opportunities,
          ]),
        ],
        mitigationStrategies: [
          ...new Set([
            ...documentAnalysis.riskAssessment.mitigationStrategies,
            ...descriptionAnalysis.riskAssessment.mitigationStrategies,
          ]),
        ],
      },

      // دمج التوصيات
      recommendations: {
        immediate: [
          ...new Set([...documentAnalysis.recommendations.immediate, ...descriptionAnalysis.recommendations.immediate]),
        ],
        shortTerm: [
          ...new Set([...documentAnalysis.recommendations.shortTerm, ...descriptionAnalysis.recommendations.shortTerm]),
        ],
        longTerm: [
          ...new Set([...documentAnalysis.recommendations.longTerm, ...descriptionAnalysis.recommendations.longTerm]),
        ],
      },

      // تحسين التنبؤات
      predictions: {
        successProbability: Math.round(
          (documentAnalysis.predictions.successProbability + descriptionAnalysis.predictions.successProbability) / 2,
        ),
        possibleOutcomes: this.combineOutcomes(
          documentAnalysis.predictions.possibleOutcomes,
          descriptionAnalysis.predictions.possibleOutcomes,
        ),
        timelineEstimate: documentAnalysis.predictions.timelineEstimate, // الأولوية للمستند
      },
    }
  }

  private static async enhanceAnalysis(
    baseAnalysis: ComprehensiveLegalAnalysis,
    request: AnalysisRequest,
    documentText: string,
    analysisMethod: "document-only" | "description-only" | "hybrid",
  ): Promise<EnhancedAnalysisResult> {
    console.log("تحسين التحليل بناءً على الطلبات المحددة...")

    // الإجابة على الأسئلة المحددة
    const userQuestions = await this.answerSpecificQuestions(
      request.specificQuestions || [],
      documentText,
      baseAnalysis,
    )

    // تحليل المجالات المحددة
    const focusAreaAnalysis = await this.analyzeFocusAreas(request.focusAreas || [], documentText, baseAnalysis)

    // حساب درجة الجودة
    const qualityScore = this.calculateQualityScore(baseAnalysis, request, analysisMethod)

    return {
      ...baseAnalysis,
      analysisMethod,
      inputSummary: {
        hasDocument: !!request.file,
        hasDescription: !!request.description,
        documentType: request.file?.type,
        descriptionLength: request.description?.length,
      },
      customInsights: {
        userQuestions,
        focusAreaAnalysis,
      },
      qualityScore,
    }
  }

  private static async answerSpecificQuestions(
    questions: string[],
    documentText: string,
    analysis: ComprehensiveLegalAnalysis,
  ): Promise<Array<{ question: string; answer: string; confidence: number }>> {
    const answers = []

    for (const question of questions) {
      try {
        // استخدام AI للإجابة على السؤال المحدد
        const answer = await this.generateAnswerForQuestion(question, documentText, analysis)
        answers.push({
          question,
          answer: answer.text,
          confidence: answer.confidence,
        })
      } catch (error) {
        console.error("خطأ في الإجابة على السؤال:", question, error)
        answers.push({
          question,
          answer: "لم يتم العثور على إجابة واضحة لهذا السؤال في المستند المقدم.",
          confidence: 0,
        })
      }
    }

    return answers
  }

  private static async analyzeFocusAreas(
    focusAreas: string[],
    documentText: string,
    analysis: ComprehensiveLegalAnalysis,
  ): Promise<Array<{ area: string; findings: string[]; recommendations: string[] }>> {
    const areaAnalyses = []

    for (const area of focusAreas) {
      const findings = this.extractFindingsForArea(area, documentText, analysis)
      const recommendations = this.generateRecommendationsForArea(area, findings, analysis)

      areaAnalyses.push({
        area,
        findings,
        recommendations,
      })
    }

    return areaAnalyses
  }

  private static async generateAnswerForQuestion(
    question: string,
    documentText: string,
    analysis: ComprehensiveLegalAnalysis,
  ): Promise<{ text: string; confidence: number }> {
    // تحليل السؤال وإيجاد الإجابة من المستند والتحليل
    const lowerQuestion = question.toLowerCase()

    if (lowerQuestion.includes("احتمالية النجاح") || lowerQuestion.includes("فرص النجاح")) {
      return {
        text: `بناءً على التحليل، احتمالية نجاح القضية هي ${analysis.predictions.successProbability}%. هذا التقدير يعتمد على قوة الأدلة المتاحة وطبيعة القضية والسوابق القضائية المشابهة.`,
        confidence: 85,
      }
    }

    if (lowerQuestion.includes("المدة") || lowerQuestion.includes("الوقت") || lowerQuestion.includes("كم")) {
      return {
        text: `المدة المتوقعة لحل هذه القضية تتراوح بين ${analysis.predictions.timelineEstimate.minMonths} إلى ${analysis.predictions.timelineEstimate.maxMonths} شهر، وذلك حسب تعقيد القضية وسرعة الإجراءات القضائية.`,
        confidence: 80,
      }
    }

    if (lowerQuestion.includes("التكلفة") || lowerQuestion.includes("المصاريف") || lowerQuestion.includes("الرسوم")) {
      return {
        text: `التكلفة المتوقعة تشمل: رسوم المحكمة (${analysis.estimatedCosts.courtFees}) وأتعاب المحامي (${analysis.estimatedCosts.lawyerFees}). إجمالي التكلفة المتوقعة: ${analysis.estimatedCosts.totalEstimate}.`,
        confidence: 75,
      }
    }

    if (lowerQuestion.includes("المخاطر") || lowerQuestion.includes("التحديات")) {
      return {
        text: `المخاطر الرئيسية في هذه القضية تشمل: ${analysis.riskAssessment.mainRisks.join("، ")}. مستوى المخاطر العام: ${analysis.riskAssessment.riskLevel}.`,
        confidence: 90,
      }
    }

    // إجابة عامة بناءً على محتوى المستند
    const relevantSentences = this.findRelevantSentences(question, documentText)
    if (relevantSentences.length > 0) {
      return {
        text: `بناءً على المستند: ${relevantSentences.join(" ")}`,
        confidence: 60,
      }
    }

    return {
      text: "لم يتم العثور على معلومات كافية في المستند للإجابة على هذا السؤال بدقة.",
      confidence: 20,
    }
  }

  private static findRelevantSentences(question: string, text: string): string[] {
    const sentences = text.split(/[.!?؟]/).filter((s) => s.trim().length > 10)
    const questionWords = question
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2)

    return sentences
      .filter((sentence) => {
        const lowerSentence = sentence.toLowerCase()
        return questionWords.some((word) => lowerSentence.includes(word))
      })
      .slice(0, 3) // أول 3 جمل ذات صلة
  }

  private static extractFindingsForArea(
    area: string,
    documentText: string,
    analysis: ComprehensiveLegalAnalysis,
  ): string[] {
    const findings = []

    switch (area.toLowerCase()) {
      case "الأدلة":
        findings.push(`جودة الأدلة: ${analysis.legalStrength.evidenceQuality}%`)
        if (documentText.includes("شاهد")) {
          findings.push("يحتوي المستند على شهادات")
        }
        if (documentText.includes("مستند") || documentText.includes("وثيقة")) {
          findings.push("توجد وثائق مرفقة")
        }
        break

      case "الإجراءات":
        findings.push(`الامتثال الإجرائي: ${analysis.legalStrength.proceduralCompliance}%`)
        findings.push(...analysis.predictions.timelineEstimate.phases.map((p) => `${p.phase}: ${p.duration}`))
        break

      case "التكاليف":
        findings.push(`رسوم المحكمة: ${analysis.estimatedCosts.courtFees}`)
        findings.push(`أتعاب المحامي: ${analysis.estimatedCosts.lawyerFees}`)
        findings.push(`إجمالي التكلفة: ${analysis.estimatedCosts.totalEstimate}`)
        break

      case "المخاطر":
        findings.push(`مستوى المخاطر: ${analysis.riskAssessment.riskLevel}`)
        findings.push(...analysis.riskAssessment.mainRisks)
        break

      default:
        findings.push(`تم تحليل مجال "${area}" بناءً على المعلومات المتاحة`)
    }

    return findings
  }

  private static generateRecommendationsForArea(
    area: string,
    findings: string[],
    analysis: ComprehensiveLegalAnalysis,
  ): string[] {
    const recommendations = []

    switch (area.toLowerCase()) {
      case "الأدلة":
        recommendations.push("جمع أدلة إضافية لتقوية الموقف القانوني")
        recommendations.push("توثيق جميع الأدلة بطريقة قانونية صحيحة")
        if (analysis.legalStrength.evidenceQuality < 70) {
          recommendations.push("البحث عن شهود إضافيين أو وثائق داعمة")
        }
        break

      case "الإجراءات":
        recommendations.push("الالتزام الدقيق بالمواعيد القانونية")
        recommendations.push("إعداد جميع الأوراق المطلوبة مسبقاً")
        recommendations.push("متابعة سير القضية بانتظام")
        break

      case "التكاليف":
        recommendations.push("وضع ميزانية واضحة للقضية")
        recommendations.push("البحث عن إمكانيات التسوية لتوفير التكاليف")
        recommendations.push("مناقشة أتعاب المحامي مقدماً")
        break

      case "المخاطر":
        recommendations.push(...analysis.riskAssessment.mitigationStrategies)
        recommendations.push("وضع خطة بديلة في حالة عدم النجاح")
        break

      default:
        recommendations.push(`مراجعة متخصصة لمجال "${area}"`)
    }

    return recommendations
  }

  private static calculateQualityScore(
    analysis: ComprehensiveLegalAnalysis,
    request: AnalysisRequest,
    analysisMethod: "document-only" | "description-only" | "hybrid",
  ): { overall: number; documentQuality: number; analysisDepth: number; relevance: number } {
    let documentQuality = 50
    let analysisDepth = 70
    let relevance = 80

    // تقييم جودة المستند
    if (analysisMethod === "document-only" || analysisMethod === "hybrid") {
      documentQuality = 80
      if (request.file?.size && request.file.size > 1024 * 100) {
        // أكبر من 100KB
        documentQuality += 10
      }
    }

    if (analysisMethod === "description-only") {
      documentQuality = request.description && request.description.length > 100 ? 70 : 40
    }

    // تقييم عمق التحليل
    if (request.analysisType === "expert") {
      analysisDepth = 90
    } else if (request.analysisType === "comprehensive") {
      analysisDepth = 80
    }

    if (request.specificQuestions && request.specificQuestions.length > 0) {
      analysisDepth += 10
    }

    if (request.focusAreas && request.focusAreas.length > 0) {
      analysisDepth += 5
    }

    // تقييم الصلة
    if (analysis.legalStrength.overallScore > 70) {
      relevance += 10
    }

    if (analysis.precedents.length > 0) {
      relevance += 10
    }

    const overall = Math.round((documentQuality + analysisDepth + relevance) / 3)

    return {
      overall: Math.min(overall, 100),
      documentQuality: Math.min(documentQuality, 100),
      analysisDepth: Math.min(analysisDepth, 100),
      relevance: Math.min(relevance, 100),
    }
  }

  // Helper methods
  private static inferCaseTypeFromDescription(description: string): string {
    const lowerDesc = description.toLowerCase()

    if (lowerDesc.includes("إخلاء") || lowerDesc.includes("عقار") || lowerDesc.includes("أرض")) {
      return "قضية عقارية"
    }
    if (lowerDesc.includes("طلاق") || lowerDesc.includes("نفقة") || lowerDesc.includes("حضانة")) {
      return "أحوال شخصية"
    }
    if (lowerDesc.includes("عقد") || lowerDesc.includes("بيع") || lowerDesc.includes("شراء")) {
      return "قضية تجارية"
    }
    if (lowerDesc.includes("تعويض") || lowerDesc.includes("ضرر") || lowerDesc.includes("حادث")) {
      return "قضية تعويض"
    }

    return "قضية مدنية"
  }

  private static inferLegalAreaFromDescription(description: string): string {
    const lowerDesc = description.toLowerCase()

    if (lowerDesc.includes("عقار") || lowerDesc.includes("ملكية")) {
      return "قانون العقارات"
    }
    if (lowerDesc.includes("عمل") || lowerDesc.includes("موظف")) {
      return "قانون العمل"
    }
    if (lowerDesc.includes("تجارة") || lowerDesc.includes("شركة")) {
      return "القانون التجاري"
    }
    if (lowerDesc.includes("أسرة") || lowerDesc.includes("زواج")) {
      return "قانون الأسرة"
    }

    return "القانون المدني"
  }

  private static combineRiskLevels(level1: string, level2: string): string {
    const riskOrder = ["منخفض", "متوسط", "عالي", "عالي جداً"]
    const index1 = riskOrder.indexOf(level1)
    const index2 = riskOrder.indexOf(level2)

    return riskOrder[Math.max(index1, index2)] || "متوسط"
  }

  private static combineOutcomes(
    outcomes1: Array<{ outcome: string; probability: number; description: string }>,
    outcomes2: Array<{ outcome: string; probability: number; description: string }>,
  ): Array<{ outcome: string; probability: number; description: string }> {
    const combined = [...outcomes1]

    outcomes2.forEach((outcome2) => {
      const existing = combined.find((o) => o.outcome === outcome2.outcome)
      if (existing) {
        existing.probability = Math.round((existing.probability + outcome2.probability) / 2)
      } else {
        combined.push(outcome2)
      }
    })

    return combined.sort((a, b) => b.probability - a.probability)
  }
}
