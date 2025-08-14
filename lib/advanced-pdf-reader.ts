export interface PDFExtractionResult {
  text: string
  confidence: number
  metadata: {
    title?: string
    author?: string
    creator?: string
    producer?: string
    creationDate?: Date
    modificationDate?: Date
    pages: number
    encrypted: boolean
  }
  structure: {
    headings: string[]
    paragraphs: string[]
    tables: Array<{
      rows: string[][]
      headers?: string[]
    }>
  }
}

export class AdvancedPDFReader {
  static async extractTextFromPDF(file: File): Promise<PDFExtractionResult> {
    try {
      // قراءة الملف كـ ArrayBuffer
      const arrayBuffer = await file.arrayBuffer()
      const uint8Array = new Uint8Array(arrayBuffer)

      // استخراج البيانات الوصفية الأساسية
      const metadata = this.extractBasicMetadata(uint8Array, file)

      // استخراج النص من البيانات الثنائية
      const extractedText = this.extractTextFromBinary(uint8Array)

      // تنظيف النص
      const cleanedText = this.cleanExtractedText(extractedText)

      // تحليل الهيكل
      const structure = this.analyzePDFStructure(cleanedText)

      // حساب درجة الثقة
      const confidence = this.calculatePDFConfidence(cleanedText, metadata)

      return {
        text: cleanedText,
        confidence,
        metadata,
        structure,
      }
    } catch (error) {
      console.error("خطأ في استخراج PDF:", error)
      return this.createFallbackPDFResult(file, error as Error)
    }
  }

  private static extractBasicMetadata(data: Uint8Array, file: File): PDFExtractionResult["metadata"] {
    const decoder = new TextDecoder("latin1")
    const content = decoder.decode(data)

    // البحث عن معلومات PDF الأساسية
    const titleMatch = content.match(/\/Title\s*$$([^)]+)$$/)
    const authorMatch = content.match(/\/Author\s*$$([^)]+)$$/)
    const creatorMatch = content.match(/\/Creator\s*$$([^)]+)$$/)
    const producerMatch = content.match(/\/Producer\s*$$([^)]+)$$/)

    // عد الصفحات
    const pageMatches = content.match(/\/Type\s*\/Page[^s]/g)
    const pageCount = pageMatches ? pageMatches.length : 1

    // فحص التشفير
    const isEncrypted = content.includes("/Encrypt") || content.includes("/Filter")

    return {
      title: titleMatch ? titleMatch[1] : undefined,
      author: authorMatch ? authorMatch[1] : undefined,
      creator: creatorMatch ? creatorMatch[1] : undefined,
      producer: producerMatch ? producerMatch[1] : undefined,
      pages: pageCount,
      encrypted: isEncrypted,
    }
  }

  private static extractTextFromBinary(data: Uint8Array): string {
    // تحويل البيانات الثنائية إلى نص
    const decoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: false })
    let rawText = decoder.decode(data)

    // إذا فشل UTF-8، جرب Latin-1
    if (!rawText || rawText.includes("�")) {
      const latin1Decoder = new TextDecoder("latin1")
      rawText = latin1Decoder.decode(data)
    }

    // استخراج النصوص من stream objects
    const streamMatches = rawText.match(/stream\s*([\s\S]*?)\s*endstream/g)
    let extractedText = ""

    if (streamMatches) {
      streamMatches.forEach((stream) => {
        const streamContent = stream.replace(/^stream\s*/, "").replace(/\s*endstream$/, "")

        // محاولة فك ضغط النص إذا كان مضغوطاً
        try {
          const decodedStream = this.decodeStream(streamContent)
          extractedText += decodedStream + " "
        } catch {
          // إذا فشل فك الضغط، استخدم النص كما هو
          extractedText += streamContent + " "
        }
      })
    }

    // البحث عن النصوص العربية والإنجليزية
    const textMatches = rawText.match(
      /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFFa-zA-Z\s\d.,:\-/()[\]]+/g,
    )

    if (textMatches) {
      const additionalText = textMatches.filter((text) => text.trim().length > 3).join(" ")
      extractedText += " " + additionalText
    }

    return extractedText.trim()
  }

  private static decodeStream(streamContent: string): string {
    // محاولة بسيطة لفك تشفير المحتوى
    // في التطبيق الحقيقي، ستحتاج لمكتبات متخصصة لفك ضغط PDF

    // إزالة الأحرف غير المرغوب فيها
    const decoded = streamContent.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, " ").replace(/\s+/g, " ")

    // البحث عن النصوص القابلة للقراءة
    const readableText = decoded.match(/[a-zA-Z\u0600-\u06FF\s\d.,:\-/()[\]]{3,}/g)

    return readableText ? readableText.join(" ") : decoded
  }

  private static analyzePDFStructure(text: string): PDFExtractionResult["structure"] {
    const structure: PDFExtractionResult["structure"] = {
      headings: [],
      paragraphs: [],
      tables: [],
    }

    if (!text) return structure

    const lines = text
      .split(/[\n\r]+/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)

    lines.forEach((line) => {
      // تحديد العناوين
      if (line.length < 100 && line.length > 5) {
        const isHeading = this.isLikelyHeading(line)
        if (isHeading) {
          structure.headings.push(line)
        }
      }

      // تحديد الفقرات
      if (line.length > 50) {
        structure.paragraphs.push(line)
      }
    })

    // تحليل الجداول
    const tableLines = lines.filter((line) => {
      const tabCount = (line.match(/\t/g) || []).length
      const spaceGroups = (line.match(/\s{3,}/g) || []).length
      return (tabCount >= 2 || spaceGroups >= 2) && line.length > 20
    })

    if (tableLines.length > 0) {
      const table = {
        rows: tableLines.map((line) =>
          line
            .split(/\t|\s{3,}/)
            .map((cell) => cell.trim())
            .filter((cell) => cell.length > 0)
        ),
        headers: structure.headings.length > 0 ? [structure.headings[0]] : undefined
      }
      structure.tables.push(table)
    }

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

  private static calculatePDFConfidence(text: string, metadata: PDFExtractionResult["metadata"]): number {
    let confidence = 30 // نقطة البداية منخفضة للطريقة البسيطة

    if (text.length > 100) confidence += 20
    if (text.length > 500) confidence += 15
    if (text.length > 1000) confidence += 10

    const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length
    const arabicRatio = arabicChars / text.length
    if (arabicRatio > 0.3) confidence += 15
    if (arabicRatio > 0.6) confidence += 10

    if (metadata.title) confidence += 5
    if (metadata.author) confidence += 5
    if (metadata.pages > 1) confidence += 5

    if (metadata.encrypted) confidence -= 20

    const words = text.split(/\s+/).filter((word) => word.length > 2)
    if (words.length > 10) confidence += 10

    return Math.min(Math.max(confidence, 0), 100)
  }

  private static cleanExtractedText(text: string): string {
    if (!text) return text

    return text
      .replace(/\s+/g, " ")
      .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFFa-zA-Z\s\d.,:\-/()[\]]/g, " ")
      .replace(/\s+([.,:])/g, "$1")
      .replace(/([.,:])\s*/g, "$1 ")
      .trim()
  }

  private static createFallbackPDFResult(file: File, error: Error): PDFExtractionResult {
    return {
      text: `خطأ في قراءة ملف PDF: ${error.message}. يرجى التأكد من أن الملف غير محمي بكلمة مرور وأنه يحتوي على نص قابل للاستخراج.`,
      confidence: 0,
      metadata: {
        pages: 1,
        encrypted: false,
      },
      structure: {
        headings: [],
        paragraphs: [],
        tables: [],
      },
    }
  }
}
