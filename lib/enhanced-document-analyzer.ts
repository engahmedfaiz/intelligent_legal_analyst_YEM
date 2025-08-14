import { AdvancedPDFReader } from "./advanced-pdf-reader"
import { AdvancedOCR } from "./advanced-ocr"
import { AdvancedWordReader } from "./advanced-word-reader"

// محلل المستندات المحسن
export interface EnhancedAnalysisResult {
  extractedText: string
  documentType: string
  fileInfo: {
    name: string
    size: number
    type: string
    lastModified: Date
  }
  extractionMethod: string
  confidence: number
  metadata: any
  structure: {
    headings: string[]
    paragraphs: string[]
    tables: string[][]
  }
  entities: {
    parties: {
      plaintiff?: string
      defendant?: string
      witnesses?: string[]
      lawyers?: string[]
    }
    dates: Array<{
      date: string
      context: string
      type: "hearing" | "contract" | "incident" | "deadline" | "other"
    }>
    amounts: Array<{
      amount: string
      currency: string
      context: string
      type: "claim" | "compensation" | "fee" | "fine" | "other"
    }>
    locations: Array<{
      location: string
      context: string
      type: "court" | "property" | "incident" | "address" | "other"
    }>
    legalReferences: Array<{
      reference: string
      type: "law" | "article" | "constitution" | "regulation"
      context: string
    }>
  }
  legalTerms: Array<{
    term: string
    frequency: number
    context: string[]
    category: string
  }>
  qualityMetrics: {
    textClarity: number
    structureQuality: number
    completeness: number
    legalRelevance: number
  }
}

export class EnhancedDocumentAnalyzer {
  static async analyzeDocument(file: File): Promise<EnhancedAnalysisResult> {
    try {
      console.log(`بدء تحليل الملف: ${file.name}`)

      // تحديد طريقة الاستخراج المناسبة
      const extractionMethod = this.determineExtractionMethod(file)

      // استخراج النص والبيانات الوصفية
      const extractionResult = await this.extractWithMethod(file, extractionMethod)

      // تحليل النص المستخرج
      const analysisResult = await this.analyzeExtractedContent(
        extractionResult.text,
        extractionResult.metadata,
        extractionResult.structure,
      )

      // حساب مقاييس الجودة
      const qualityMetrics = this.calculateQualityMetrics(
        extractionResult.text,
        analysisResult.entities,
        extractionResult.structure,
      )

      return {
        extractedText: extractionResult.text,
        documentType: this.classifyDocument(extractionResult.text, analysisResult.legalTerms),
        fileInfo: {
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: new Date(file.lastModified),
        },
        extractionMethod,
        confidence: extractionResult.confidence,
        metadata: extractionResult.metadata,
        structure: extractionResult.structure,
        entities: analysisResult.entities,
        legalTerms: analysisResult.legalTerms,
        qualityMetrics,
      }
    } catch (error) {
      console.error("خطأ في تحليل المستند:", error)
      return this.createErrorResult(file, error as Error)
    }
  }

  private static determineExtractionMethod(file: File): string {
    const fileType = file.type.toLowerCase()
    const fileName = file.name.toLowerCase()

    if (fileType === "application/pdf" || fileName.endsWith(".pdf")) {
      return "advanced-pdf"
    } else if (fileType.includes("image/") || /\.(jpg|jpeg|png|gif|bmp|tiff)$/i.test(fileName)) {
      return "advanced-ocr"
    } else if (fileType.includes("word") || fileType.includes("document") || /\.(doc|docx)$/i.test(fileName)) {
      return "advanced-word"
    } else if (fileType === "text/plain" || fileName.endsWith(".txt")) {
      return "text-file"
    } else {
      return "binary-analysis"
    }
  }

  private static async extractWithMethod(
    file: File,
    method: string,
  ): Promise<{
    text: string
    confidence: number
    metadata: any
    structure: any
  }> {
    switch (method) {
      case "advanced-pdf":
        const pdfResult = await AdvancedPDFReader.extractTextFromPDF(file)
        return {
          text: pdfResult.text,
          confidence: pdfResult.confidence,
          metadata: pdfResult.metadata,
          structure: { headings: [], paragraphs: this.splitIntoParagraphs(pdfResult.text), tables: [] },
        }

  case "advanced-ocr":
  const ocrResult = await AdvancedOCR.extractTextFromImage(file);
  return {
    text: ocrResult.text,
    confidence: ocrResult.confidence,
    metadata: { 
      language: ocrResult.metadata?.language || 'ar', // استخدام القيمة الافتراضية 'ar' للغة العربية
      regions: [] // إضافة قيمة افتراضية فارغة
    },
    structure: { 
      headings: [], 
      paragraphs: this.splitIntoParagraphs(ocrResult.text), 
      tables: [] 
    },
  };
      case "advanced-word":
        const wordResult = await AdvancedWordReader.extractTextFromWord(file)
        return {
          text: wordResult.text,
          confidence: wordResult.confidence,
          metadata: wordResult.metadata,
          structure: wordResult.structure,
        }

      case "text-file":
        const textResult = await this.extractFromTextFile(file)
        return {
          text: textResult,
          confidence: 90,
          metadata: { encoding: "utf-8" },
          structure: { headings: [], paragraphs: this.splitIntoParagraphs(textResult), tables: [] },
        }

      default:
        const binaryResult = await this.extractFromBinaryFile(file)
        return {
          text: binaryResult,
          confidence: 30,
          metadata: { method: "binary-analysis" },
          structure: { headings: [], paragraphs: this.splitIntoParagraphs(binaryResult), tables: [] },
        }
    }
  }

  private static async extractFromTextFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsText(file, "utf-8")
    })
  }

  private static async extractFromBinaryFile(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    const decoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: false })
    const rawText = decoder.decode(uint8Array)

    // استخراج النصوص المفيدة من البيانات الثنائية
    const textMatches = rawText.match(/[\u0600-\u06FFa-zA-Z\s\d.,:\-/()]{10,}/g)

    if (textMatches) {
      return textMatches
        .filter((text) => text.trim().length > 10)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim()
    }

    return "لم يتم العثور على نص قابل للقراءة في هذا الملف"
  }

  private static async analyzeExtractedContent(
    text: string,
    metadata: any,
    structure: any,
  ): Promise<{
    entities: EnhancedAnalysisResult["entities"]
    legalTerms: EnhancedAnalysisResult["legalTerms"]
  }> {
    const entities = await this.extractEntities(text)
    const legalTerms = this.extractLegalTerms(text)

    return { entities, legalTerms }
  }

  private static async extractEntities(text: string): Promise<EnhancedAnalysisResult["entities"]> {
    return {
      parties: this.extractParties(text),
      dates: this.extractDatesWithContext(text),
      amounts: this.extractAmountsWithContext(text),
      locations: this.extractLocationsWithContext(text),
      legalReferences: this.extractLegalReferencesWithContext(text),
    }
  }

  private static extractParties(text: string): EnhancedAnalysisResult["entities"]["parties"] {
    const parties: EnhancedAnalysisResult["entities"]["parties"] = {}

    // أنماط متقدمة لاستخراج الأطراف
    const plaintiffPatterns = [
      /المدعي\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|المدعى|ضد|$)/gi,
      /المشتكي\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|المشتكى|ضد|$)/gi,
      /الطالب\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|المطلوب|ضد|$)/gi,
      /المؤجر\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|المستأجر|$)/gi,
      /البائع\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|المشتري|$)/gi,
    ]

    const defendantPatterns = [
      /المدعى\s*عليه\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|موضوع|$)/gi,
      /المشتكى\s*عليه\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|موضوع|$)/gi,
      /المطلوب\s*منه\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|موضوع|$)/gi,
      /المستأجر\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|المؤجر|$)/gi,
      /المشتري\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|البائع|$)/gi,
    ]

    // استخراج المدعي
    for (const pattern of plaintiffPatterns) {
      const matches = [...text.matchAll(pattern)]
      if (matches.length > 0) {
        parties.plaintiff = matches[0][1].trim()
        break
      }
    }

    // استخراج المدعى عليه
    for (const pattern of defendantPatterns) {
      const matches = [...text.matchAll(pattern)]
      if (matches.length > 0) {
        parties.defendant = matches[0][1].trim()
        break
      }
    }

    // استخراج الشهود
    const witnessPatterns = [
      /الشاهد\s*(?:الأول|الثاني|الثالث|١|٢|٣|\d+)?\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|الشاهد|$)/gi,
      /شاهد\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|شاهد|$)/gi,
    ]

    const witnesses: string[] = []
    witnessPatterns.forEach((pattern) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const witness = match[1].trim()
        if (witness && !witnesses.includes(witness)) {
          witnesses.push(witness)
        }
      })
    })

    if (witnesses.length > 0) {
      parties.witnesses = witnesses
    }

    // استخراج المحامين
    const lawyerPatterns = [
      /المحامي\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|$)/gi,
      /وكيل\s*المدعي\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|$)/gi,
      /الأستاذ\s*([أ-ي\s]{5,50}?)\s*محامي/gi,
    ]

    const lawyers: string[] = []
    lawyerPatterns.forEach((pattern) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const lawyer = match[1].trim()
        if (lawyer && !lawyers.includes(lawyer)) {
          lawyers.push(lawyer)
        }
      })
    })

    if (lawyers.length > 0) {
      parties.lawyers = lawyers
    }

    return parties
  }

  private static extractDatesWithContext(text: string): EnhancedAnalysisResult["entities"]["dates"] {
    const dates: EnhancedAnalysisResult["entities"]["dates"] = []

    const datePatterns = [
      { pattern: /في\s*يوم\s*\w*\s*الموافق\s*(\d{1,2}\/\d{1,2}\/\d{4})/g, type: "hearing" as const },
      { pattern: /بتاريخ\s*(\d{1,2}\/\d{1,2}\/\d{4})/g, type: "contract" as const },
      { pattern: /مؤرخ\s*في\s*(\d{1,2}\/\d{1,2}\/\d{4})/g, type: "other" as const },
      { pattern: /التاريخ\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{4})/g, type: "other" as const },
      { pattern: /(\d{1,2}\/\d{1,2}\/\d{4})/g, type: "other" as const },
    ]

    datePatterns.forEach(({ pattern, type }) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const dateStr = match[1] || match[0]
        const context = this.getContext(text, match.index!, 50)

        dates.push({
          date: dateStr,
          context,
          type: this.classifyDateType(context),
        })
      })
    })

    return dates
  }

  private static extractAmountsWithContext(text: string): EnhancedAnalysisResult["entities"]["amounts"] {
    const amounts: EnhancedAnalysisResult["entities"]["amounts"] = []

    const amountPatterns = [
      /(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم)/g,
      /مبلغ\s*:?\s*(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم)/g,
      /الثمن\s*:?\s*(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم)/g,
      /أجرة\s*المثل\s*:?\s*(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم)/g,
    ]

    amountPatterns.forEach((pattern) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const amount = match[1]
        const currency = match[2] || "ريال"
        const context = this.getContext(text, match.index!, 50)

        amounts.push({
          amount,
          currency,
          context,
          type: this.classifyAmountType(context),
        })
      })
    })

    return amounts
  }

  private static extractLocationsWithContext(text: string): EnhancedAnalysisResult["entities"]["locations"] {
    const locations: EnhancedAnalysisResult["entities"]["locations"] = []

    // المدن اليمنية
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
    ]

    yemeniCities.forEach((city) => {
      const regex = new RegExp(`\\b${city}\\b`, "g")
      const matches = [...text.matchAll(regex)]
      matches.forEach((match) => {
        const context = this.getContext(text, match.index!, 50)
        locations.push({
          location: city,
          context,
          type: this.classifyLocationType(context),
        })
      })
    })

    // أنماط المواقع الأخرى
    const locationPatterns = [
      /حي\s*([أ-ي\s]+?)(?=\s*-|\s*،|\s*\.|\n|$)/g,
      /منطقة\s*([أ-ي\s]+?)(?=\s*-|\s*،|\s*\.|\n|$)/g,
      /شارع\s*([أ-ي\s]+?)(?=\s*-|\s*،|\s*\.|\n|$)/g,
      /العنوان\s*:?\s*([أ-ي\s-]+?)(?=\n|الهاتف|$)/g,
    ]

    locationPatterns.forEach((pattern) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const location = match[1].trim()
        const context = this.getContext(text, match.index!, 50)

        if (location && location.length > 2 && location.length < 50) {
          locations.push({
            location,
            context,
            type: this.classifyLocationType(context),
          })
        }
      })
    })

    return locations
  }

  private static extractLegalReferencesWithContext(
    text: string,
  ): EnhancedAnalysisResult["entities"]["legalReferences"] {
    const references: EnhancedAnalysisResult["entities"]["legalReferences"] = []

    const referencePatterns = [
      { pattern: /المادة\s*(\d+)/g, type: "article" as const },
      { pattern: /القانون\s*رقم\s*(\d+)/g, type: "law" as const },
      { pattern: /(الدستور)/g, type: "constitution" as const },
      { pattern: /قانون\s*([أ-ي\s]+)/g, type: "law" as const },
      { pattern: /المرسوم\s*رقم\s*(\d+)/g, type: "regulation" as const },
      { pattern: /القرار\s*رقم\s*(\d+)/g, type: "regulation" as const },
    ]

    referencePatterns.forEach(({ pattern, type }) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const reference = match[0]
        const context = this.getContext(text, match.index!, 50)

        references.push({
          reference,
          type,
          context,
        })
      })
    })

    return references
  }

  private static extractLegalTerms(text: string): EnhancedAnalysisResult["legalTerms"] {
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
    }

    const terms: EnhancedAnalysisResult["legalTerms"] = []

    Object.entries(legalTermsDict).forEach(([term, info]) => {
      const regex = new RegExp(`\\b${term}\\b`, "g")
      const matches = [...text.matchAll(regex)]

      if (matches.length > 0) {
        const contexts = matches.map((match) => this.getContext(text, match.index!, 30)).slice(0, 3) // أول 3 سياقات

        terms.push({
          term,
          frequency: matches.length,
          context: contexts,
          category: info.category,
        })
      }
    })

    return terms.sort((a, b) => b.frequency - a.frequency)
  }

  private static getContext(text: string, index: number, length: number): string {
    const start = Math.max(0, index - length)
    const end = Math.min(text.length, index + length)
    return text.substring(start, end).trim()
  }

  private static classifyDateType(context: string): "hearing" | "contract" | "incident" | "deadline" | "other" {
    if (/جلسة|محكمة|حضور/.test(context)) return "hearing"
    if (/عقد|اتفاق|توقيع/.test(context)) return "contract"
    if (/حادث|واقعة|حدث/.test(context)) return "incident"
    if (/موعد|نهائي|أخير/.test(context)) return "deadline"
    return "other"
  }

  private static classifyAmountType(context: string): "claim" | "compensation" | "fee" | "fine" | "other" {
    if (/مطالبة|طلب|دعوى/.test(context)) return "claim"
    if (/تعويض|ضرر/.test(context)) return "compensation"
    if (/أتعاب|رسوم/.test(context)) return "fee"
    if (/غرامة|جزاء/.test(context)) return "fine"
    return "other"
  }

  private static classifyLocationType(context: string): "court" | "property" | "incident" | "address" | "other" {
    if (/محكمة|قضاء/.test(context)) return "court"
    if (/عقار|أرض|منزل|بيت/.test(context)) return "property"
    if (/حادث|واقعة/.test(context)) return "incident"
    if (/عنوان|سكن|إقامة/.test(context)) return "address"
    return "other"
  }

  private static classifyDocument(text: string, legalTerms: EnhancedAnalysisResult["legalTerms"]): string {
    const patterns = {
      "صحيفة دعوى مدنية": /صحيفة\s*دعوى\s*مدنية|دعوى\s*مدنية|المدعي|المدعى\s*عليه/gi,
      "صحيفة دعوى جنائية": /صحيفة\s*دعوى\s*جنائية|دعوى\s*جنائية|المشتكي|المشتكى\s*عليه/gi,
      "عقد بيع": /عقد\s*بيع|بيع\s*وشراء|البائع|المشتري|الثمن|المبيع/gi,
      "عقد إيجار": /عقد\s*إيجار|إيجار|المؤجر|المستأجر|الأجرة|المأجور/gi,
      "حكم قضائي": /حكم|قضت\s*المحكمة|تقرر|باسم\s*الشعب|المحكمة\s*العليا/gi,
      "إنذار عدلي": /إنذار\s*عدلي|إنذار|كاتب\s*العدل|ينذر|المنذر/gi,
      "وكالة قانونية": /وكالة|وكيل|موكل|ينيب|بالوكالة/gi,
      شهادة: /شهادة|يشهد|الشاهد|نشهد/gi,
      "عقد زواج": /عقد\s*زواج|زواج|الزوج|الزوجة|المهر|الصداق/gi,
      وصية: /وصية|الموصي|الموصى\s*له|أوصي|وصيتي/gi,
    }

    // فحص الأنماط
    for (const [type, pattern] of Object.entries(patterns)) {
      if (pattern.test(text)) {
        return type
      }
    }

    // تصنيف بناءً على المصطلحات القانونية
    const topCategories = legalTerms.slice(0, 3).map((term) => term.category)

    if (topCategories.includes("property")) return "مستند عقاري"
    if (topCategories.includes("family")) return "مستند أحوال شخصية"
    if (topCategories.includes("contract")) return "مستند تعاقدي"
    if (topCategories.includes("litigation")) return "مستند قضائي"

    return "مستند قانوني عام"
  }

  private static calculateQualityMetrics(
    text: string,
    entities: EnhancedAnalysisResult["entities"],
    structure: any,
  ): EnhancedAnalysisResult["qualityMetrics"] {
    // حساب وضوح النص
    const textClarity = this.calculateTextClarity(text)

    // حساب جودة الهيكل
    const structureQuality = this.calculateStructureQuality(structure)

    // حساب اكتمال البيانات
    const completeness = this.calculateCompleteness(entities)

    // حساب الصلة القانونية
    const legalRelevance = this.calculateLegalRelevance(text, entities)

    return {
      textClarity,
      structureQuality,
      completeness,
      legalRelevance,
    }
  }

  private static calculateTextClarity(text: string): number {
    if (!text || text.length < 10) return 0

    let score = 0

    // نقاط للطول المناسب
    if (text.length > 100) score += 20
    if (text.length > 500) score += 15
    if (text.length > 1000) score += 10

    // نقاط لوضوح النص العربي
    const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length
    const totalChars = text.length
    const arabicRatio = arabicChars / totalChars

    if (arabicRatio > 0.3) score += 20
    if (arabicRatio > 0.6) score += 10

    // نقاط للكلمات المفيدة
    const words = text.split(/\s+/).filter((word) => word.length > 2)
    const wordDensity = words.length / (totalChars / 100)

    if (wordDensity > 10) score += 15
    if (wordDensity > 20) score += 10

    // خصم نقاط للأحرف الغريبة
    const strangeChars = (text.match(/[^\u0600-\u06FFa-zA-Z\s\d.,:\-/()[\]]/g) || []).length
    const strangeRatio = strangeChars / totalChars
    score -= strangeRatio * 30

    return Math.min(Math.max(score, 0), 100)
  }

  private static calculateStructureQuality(structure: any): number {
    let score = 30 // نقطة البداية

    // نقاط للعناوين
    if (structure.headings && structure.headings.length > 0) {
      score += Math.min(structure.headings.length * 5, 20)
    }

    // نقاط للفقرات
    if (structure.paragraphs && structure.paragraphs.length > 0) {
      score += Math.min(structure.paragraphs.length * 2, 25)
    }

    // نقاط للجداول
    if (structure.tables && structure.tables.length > 0) {
      score += Math.min(structure.tables.length * 10, 25)
    }

    return Math.min(score, 100)
  }

  private static calculateCompleteness(entities: EnhancedAnalysisResult["entities"]): number {
    let score = 0

    // نقاط للأطراف
    if (entities.parties.plaintiff) score += 20
    if (entities.parties.defendant) score += 20
    if (entities.parties.witnesses && entities.parties.witnesses.length > 0) score += 10
    if (entities.parties.lawyers && entities.parties.lawyers.length > 0) score += 5

    // نقاط للتواريخ
    if (entities.dates.length > 0) score += 15
    if (entities.dates.length > 2) score += 5

    // نقاط للمبالغ
    if (entities.amounts.length > 0) score += 10
    if (entities.amounts.length > 1) score += 5

    // نقاط للمواقع
    if (entities.locations.length > 0) score += 10

    // نقاط للمراجع القانونية
    if (entities.legalReferences.length > 0) score += 15

    return Math.min(score, 100)
  }

  private static calculateLegalRelevance(text: string, entities: EnhancedAnalysisResult["entities"]): number {
    let score = 0

    // نقاط للمصطلحات القانونية
    const legalTermsCount = this.countLegalTerms(text)
    score += Math.min(legalTermsCount * 3, 30)

    // نقاط للمراجع القانونية
    score += Math.min(entities.legalReferences.length * 10, 25)

    // نقاط لهيكل المستند القانوني
    const hasLegalStructure = /المادة|الفصل|الباب|البند/.test(text)
    if (hasLegalStructure) score += 15

    // نقاط للصيغ القانونية
    const legalPhrases = [
      "باسم الشعب",
      "تقرر المحكمة",
      "حيث أن",
      "وحيث أن",
      "لذلك قررت المحكمة",
      "وبناء عليه",
      "استناداً إلى",
    ]

    const foundPhrases = legalPhrases.filter((phrase) => text.includes(phrase))
    score += foundPhrases.length * 5

    // نقاط لأنواع القضايا المحددة
    const caseTypes = ["مدنية", "جنائية", "تجارية", "إدارية", "أحوال شخصية"]
    const foundTypes = caseTypes.filter((type) => text.includes(type))
    score += foundTypes.length * 5

    return Math.min(score, 100)
  }

  private static countLegalTerms(text: string): number {
    const legalTerms = [
      "ملكية",
      "إخلاء",
      "تعويض",
      "أجرة المثل",
      "عقد",
      "دعوى",
      "حكم",
      "استئناف",
      "نقض",
      "تنفيذ",
      "حجز",
      "رهن",
      "ضمان",
      "كفالة",
      "وراثة",
      "ميراث",
      "وصية",
      "طلاق",
      "نفقة",
      "حضانة",
      "زواج",
    ]

    let count = 0
    legalTerms.forEach((term) => {
      const regex = new RegExp(`\\b${term}\\b`, "g")
      const matches = text.match(regex)
      if (matches) count += matches.length
    })

    return count
  }

  private static splitIntoParagraphs(text: string): string[] {
    if (!text) return []

    return text
      .split(/\n\s*\n|\.\s+(?=[A-Z\u0600-\u06FF])/)
      .map((p) => p.trim())
      .filter((p) => p.length > 20)
  }

  private static createErrorResult(file: File, error: Error): EnhancedAnalysisResult {
    return {
      extractedText: `خطأ في تحليل الملف: ${error.message}`,
      documentType: "خطأ في التحليل",
      fileInfo: {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: new Date(file.lastModified),
      },
      extractionMethod: "error",
      confidence: 0,
      metadata: {},
      structure: { headings: [], paragraphs: [], tables: [] },
      entities: {
        parties: {},
        dates: [],
        amounts: [],
        locations: [],
        legalReferences: [],
      },
      legalTerms: [],
      qualityMetrics: {
        textClarity: 0,
        structureQuality: 0,
        completeness: 0,
        legalRelevance: 0,
      },
    }
  }

  // دالة مساعدة لتحسين جودة النص المستخرج
  static enhanceExtractedText(text: string): string {
    if (!text) return text

    return (
      text
        // تنظيف المسافات
        .replace(/\s+/g, " ")
        // إزالة الأحرف الغريبة
        .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\sa-zA-Z\d.,:\-/()[\]]/g, " ")
        // تصحيح علامات الترقيم
        .replace(/\s+([.,:])/g, "$1")
        .replace(/([.,:])\s*/g, "$1 ")
        // تنظيف البداية والنهاية
        .trim()
    )
  }

  // دالة لتقييم جودة الاستخراج
  static assessExtractionQuality(result: EnhancedAnalysisResult): {
    overall: "excellent" | "good" | "fair" | "poor"
    recommendations: string[]
  } {
    const avgScore =
      (result.qualityMetrics.textClarity +
        result.qualityMetrics.structureQuality +
        result.qualityMetrics.completeness +
        result.qualityMetrics.legalRelevance) /
      4

    let overall: "excellent" | "good" | "fair" | "poor"
    const recommendations: string[] = []

    if (avgScore >= 80) {
      overall = "excellent"
    } else if (avgScore >= 65) {
      overall = "good"
    } else if (avgScore >= 45) {
      overall = "fair"
      recommendations.push("يُنصح بإرفاق مستندات إضافية لتحسين جودة التحليل")
    } else {
      overall = "poor"
      recommendations.push("جودة الاستخراج منخفضة - يُنصح بإرفاق مستندات أوضح")
    }

    // توصيات محددة
    if (result.qualityMetrics.textClarity < 50) {
      recommendations.push("جودة النص منخفضة - تأكد من وضوح المستند")
    }

    if (result.qualityMetrics.completeness < 40) {
      recommendations.push("بيانات ناقصة - أرفق مستندات تحتوي على تفاصيل أكثر")
    }

    if (result.qualityMetrics.legalRelevance < 30) {
      recommendations.push("المحتوى قد لا يكون قانونياً - تأكد من نوع المستند")
    }

    if (result.entities.parties.plaintiff && !result.entities.parties.defendant) {
      recommendations.push("لم يتم تحديد جميع أطراف القضية")
    }

    if (result.entities.dates.length === 0) {
      recommendations.push("لم يتم العثور على تواريخ مهمة في المستند")
    }

    return { overall, recommendations }
  }
}
