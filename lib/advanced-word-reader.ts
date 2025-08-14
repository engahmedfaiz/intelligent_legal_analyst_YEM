import mammoth from "mammoth"

export interface WordExtractionResult {
  text: string
  confidence: number
  metadata: {
    wordCount: number
    paragraphCount: number
    hasImages: boolean
    hasTable: boolean
  }
  structure: {
    headings: string[]
    paragraphs: string[]
    lists: string[]
  }
}

export class AdvancedWordReader {
  static async extractTextFromWord(file: File): Promise<WordExtractionResult> {
    try {
      // قراءة الملف باستخدام mammoth
      const arrayBuffer = await file.arrayBuffer()
      const result = await mammoth.extractRawText({ arrayBuffer })

      const extractedText = result.value
      const messages = result.messages

      // تنظيف النص
      const cleanedText = this.cleanExtractedText(extractedText)

      // تحليل الهيكل
      const structure = this.analyzeWordStructure(cleanedText)

      // استخراج البيانات الوصفية
      const metadata = this.extractWordMetadata(cleanedText, messages)

      // حساب درجة الثقة
      const confidence = this.calculateWordConfidence(cleanedText, messages)

      return {
        text: cleanedText,
        confidence,
        metadata,
        structure,
      }
    } catch (error) {
      console.error("خطأ في استخراج Word:", error)
      return this.createFallbackWordResult(file, error as Error)
    }
  }

  private static cleanExtractedText(text: string): string {
    if (!text) return text

    return text
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/\t+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  }

  private static analyzeWordStructure(text: string): WordExtractionResult["structure"] {
    const structure: WordExtractionResult["structure"] = {
      headings: [],
      paragraphs: [],
      lists: [],
    }

    if (!text) return structure

    const lines = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)

    lines.forEach((line) => {
      // تحديد العناوين
      if (line.length < 100 && this.isLikelyHeading(line)) {
        structure.headings.push(line)
      }
      // تحديد القوائم
      else if (this.isListItem(line)) {
        structure.lists.push(line)
      }
      // تحديد الفقرات
      else if (line.length > 20) {
        structure.paragraphs.push(line)
      }
    })

    return structure
  }

  private static isLikelyHeading(line: string): boolean {
    const headingPatterns = [
      /^(الفصل|الباب|المادة|البند)\s+\d+/i,
      /^[أ-ي\s\d.:-]{5,50}$/,
      /^\d+[.-]\s*[أ-ي]/,
      /^[A-Z\s\d.:-]{5,50}$/,
    ]

    return headingPatterns.some((pattern) => pattern.test(line))
  }

  private static isListItem(line: string): boolean {
    const listPatterns = [/^[-•*]\s+/, /^\d+[.)]\s+/, /^[أ-ي][.)]\s+/, /^[a-z][.)]\s+/i]

    return listPatterns.some((pattern) => pattern.test(line))
  }

  private static extractWordMetadata(text: string, messages: any[]): WordExtractionResult["metadata"] {
    const words = text.split(/\s+/).filter((word) => word.length > 0)
    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0)

    const hasImages = messages.some((msg) => msg.type === "warning" && msg.message.includes("image"))

    const hasTable =
      text.includes("\t") || messages.some((msg) => msg.type === "warning" && msg.message.includes("table"))

    return {
      wordCount: words.length,
      paragraphCount: paragraphs.length,
      hasImages,
      hasTable,
    }
  }

  private static calculateWordConfidence(text: string, messages: any[]): number {
    let confidence = 70 // نقطة البداية عالية لـ Word

    // نقاط للنص المستخرج
    if (text.length > 100) confidence += 15
    if (text.length > 500) confidence += 10
    if (text.length > 1000) confidence += 5

    // نقاط للنص العربي
    const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length
    const arabicRatio = arabicChars / text.length
    if (arabicRatio > 0.3) confidence += 10
    if (arabicRatio > 0.6) confidence += 5

    // خصم نقاط للتحذيرات
    const warningCount = messages.filter((msg) => msg.type === "warning").length
    confidence -= warningCount * 2

    // نقاط لجودة النص
    const words = text.split(/\s+/).filter((word) => word.length > 2)
    if (words.length > 10) confidence += 5

    return Math.min(Math.max(confidence, 0), 100)
  }

  private static createFallbackWordResult(file: File, error: Error): WordExtractionResult {
    return {
      text: `خطأ في قراءة ملف Word: ${error.message}. يرجى التأكد من أن الملف غير تالف وأنه بصيغة Word صحيحة.`,
      confidence: 0,
      metadata: {
        wordCount: 0,
        paragraphCount: 0,
        hasImages: false,
        hasTable: false,
      },
      structure: {
        headings: [],
        paragraphs: [],
        lists: [],
      },
    }
  }
}
