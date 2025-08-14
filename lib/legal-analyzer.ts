import { AdvancedPDFReader } from "./advanced-pdf-reader"
import { AdvancedWordReader } from "./advanced-word-reader"
import { AdvancedOCR } from "./advanced-ocr"
import { AILegalAnalyzer } from "./ai-legal-analyzer"

export interface ComprehensiveLegalAnalysis {
  documentAnalysis: {
    documentType: string
    extractedText: string
    confidence: number
    metadata: any
  }
  aiAnalysis: {
    aiSummary: string
    keyPoints: string[]
    legalIssues: string[]
    recommendations: string[]
    category: string
  }
  overallAssessment: {
    strength: "strong" | "moderate" | "weak"
    complexity: "simple" | "moderate" | "complex"
    urgency: "low" | "medium" | "high"
    recommendation: string
  }
}

export class LegalAnalyzer {
  static async analyzeDocument(file: File): Promise<ComprehensiveLegalAnalysis> {
    try {
      // استخراج النص حسب نوع الملف
      let extractionResult: any
      let documentType: string

      if (file.type === "application/pdf") {
        extractionResult = await AdvancedPDFReader.extractTextFromPDF(file)
        documentType = "PDF"
      } else if (file.type.includes("word") || file.name.endsWith(".docx")) {
        extractionResult = await AdvancedWordReader.extractTextFromWord(file)
        documentType = "Word"
      } else if (file.type.startsWith("image/")) {
        extractionResult = await AdvancedOCR.extractTextFromImage(file)
        documentType = "صورة"
      } else {
        throw new Error("نوع الملف غير مدعوم")
      }

      // تحليل النص بالذكاء الاصطناعي
      const aiAnalysis = await AILegalAnalyzer.analyzeDocument(extractionResult.text)

      // التقييم الشامل
      const overallAssessment = this.generateOverallAssessment(extractionResult, aiAnalysis)

      return {
        documentAnalysis: {
          documentType,
          extractedText: extractionResult.text,
          confidence: extractionResult.confidence,
          metadata: extractionResult.metadata || {},
        },
        aiAnalysis,
        overallAssessment,
      }
    } catch (error) {
      console.error("خطأ في تحليل المستند:", error)
      throw error
    }
  }

  private static generateOverallAssessment(
    extractionResult: any,
    aiAnalysis: any,
  ): ComprehensiveLegalAnalysis["overallAssessment"] {
    // تحديد قوة القضية
    let strength: "strong" | "moderate" | "weak" = "moderate"
    if (aiAnalysis.confidence > 80 && aiAnalysis.legalIssues.length < 2) {
      strength = "strong"
    } else if (aiAnalysis.confidence < 60 || aiAnalysis.legalIssues.length > 3) {
      strength = "weak"
    }

    // تحديد التعقيد
    let complexity: "simple" | "moderate" | "complex" = "moderate"
    const textLength = extractionResult.text.length
    if (textLength < 500 && aiAnalysis.keyPoints.length < 3) {
      complexity = "simple"
    } else if (textLength > 2000 || aiAnalysis.keyPoints.length > 6) {
      complexity = "complex"
    }

    // تحديد الأولوية
    let urgency: "low" | "medium" | "high" = "medium"
    const urgentKeywords = ["عاجل", "فوري", "مهلة", "انتهاء", "إنذار"]
    const hasUrgentKeywords = urgentKeywords.some((keyword) => extractionResult.text.includes(keyword))

    if (hasUrgentKeywords || aiAnalysis.legalIssues.length > 3) {
      urgency = "high"
    } else if (aiAnalysis.legalIssues.length < 2) {
      urgency = "low"
    }

    // التوصية العامة
    const recommendation = this.generateRecommendation(strength, complexity, urgency, aiAnalysis)

    return {
      strength,
      complexity,
      urgency,
      recommendation,
    }
  }

  private static generateRecommendation(
    strength: string,
    complexity: string,
    urgency: string,
    aiAnalysis: any,
  ): string {
    let recommendation = ""

    if (strength === "strong") {
      recommendation += "الوثيقة تبدو سليمة قانونياً بشكل عام. "
    } else if (strength === "weak") {
      recommendation += "الوثيقة تحتاج مراجعة قانونية عاجلة. "
    } else {
      recommendation += "الوثيقة تحتاج مراجعة قانونية. "
    }

    if (complexity === "complex") {
      recommendation += "نظراً لتعقيد الوثيقة، يُنصح بشدة باستشارة محامي متخصص. "
    }

    if (urgency === "high") {
      recommendation += "هناك أمور عاجلة تتطلب اتخاذ إجراءات فورية. "
    }

    recommendation += `تم تصنيف الوثيقة كـ "${aiAnalysis.category}" وتحتاج للمتابعة المناسبة.`

    return recommendation
  }
}
