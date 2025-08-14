import Tesseract from "tesseract.js"

export interface EnhancedOCRResult {
  text: string
  confidence: number
  language: string
  metadata: {
    processingTime: number
    imageWidth: number
    imageHeight: number
    textBlocks: number
    averageWordConfidence: number
  }
  textBlocks: Array<{
    text: string
    confidence: number
    bbox: {
      x0: number
      y0: number
      x1: number
      y1: number
    }
    isArabic: boolean
    fontSize: number
    fontFamily: string
  }>
  structuredData: {
    headers: string[]
    paragraphs: string[]
    dates: string[]
    names: string[]
    amounts: string[]
    signatures: string[]
  }
}

export class EnhancedOCR {
  static async extractTextFromImage(file: File): Promise<EnhancedOCRResult> {
    const startTime = Date.now()

    try {
      // تحسين الصورة قبل المعالجة
      const processedFile = await this.preprocessImage(file)

      // إنشاء صورة للحصول على الأبعاد
      const img = new Image()
      const imageUrl = URL.createObjectURL(processedFile)

      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
        img.src = imageUrl
      })

      // تشغيل Tesseract مع إعدادات محسنة للعربية
      const result = await Tesseract.recognize(processedFile, "ara+eng", {
        logger: (m) => {
          if (m.status === "recognizing text") {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`)
          }
        },
        tessedit_pageseg_mode: Tesseract.PSM.AUTO,
        tessedit_char_whitelist: undefined,
        // إعدادات محسنة للعربية
        tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
        preserve_interword_spaces: "1",
        user_defined_dpi: "300",
      })

      URL.revokeObjectURL(imageUrl)

      const processingTime = Date.now() - startTime

      // تحليل النتائج وتنظيمها
      const analysisResult = this.analyzeOCRResult(result.data, img.width, img.height, processingTime)

      return analysisResult
    } catch (error) {
      console.error("خطأ في OCR المحسن:", error)
      return this.createFallbackResult(file, error as Error)
    }
  }

  private static async preprocessImage(file: File): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      const img = new Image()

      img.onload = () => {
        if (!ctx) {
          reject(new Error("فشل في إنشاء سياق الكانفاس"))
          return
        }

        // تحديد حجم الكانفاس مع زيادة الدقة
        const scale = 2 // زيادة الدقة
        canvas.width = img.width * scale
        canvas.height = img.height * scale

        // تطبيق تحسينات على الصورة
        ctx.imageSmoothingEnabled = false
        ctx.scale(scale, scale)

        // رسم الصورة
        ctx.drawImage(img, 0, 0)

        // تحسين التباين والسطوع
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const data = imageData.data

        for (let i = 0; i < data.length; i += 4) {
          // تحويل إلى رمادي للنص الأوضح
          const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114

          // تحسين التباين
          const enhanced = gray > 128 ? Math.min(255, gray * 1.2) : Math.max(0, gray * 0.8)

          data[i] = enhanced // أحمر
          data[i + 1] = enhanced // أخضر
          data[i + 2] = enhanced // أزرق
          // data[i + 3] يبقى كما هو (الشفافية)
        }

        ctx.putImageData(imageData, 0, 0)

        // تحويل إلى Blob ثم File
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const processedFile = new File([blob], `processed_${file.name}`, {
                type: "image/png",
                lastModified: Date.now(),
              })
              resolve(processedFile)
            } else {
              reject(new Error("فشل في معالجة الصورة"))
            }
          },
          "image/png",
          1.0,
        )
      }

      img.onerror = () => reject(new Error("فشل في تحميل الصورة"))
      img.src = URL.createObjectURL(file)
    })
  }

  private static analyzeOCRResult(
    data: any,
    imageWidth: number,
    imageHeight: number,
    processingTime: number,
  ): EnhancedOCRResult {
    // تنظيف النص الأساسي
    const cleanedText = this.cleanOCRText(data.text)

    // تحليل الكتل النصية
    const textBlocks = this.analyzeTextBlocks(data.words || [])

    // استخراج البيانات المنظمة
    const structuredData = this.extractStructuredData(cleanedText, textBlocks)

    // حساب الثقة المتوسطة
    const averageWordConfidence = this.calculateAverageConfidence(data.words || [])

    // تحديد اللغة
    const language = this.detectLanguage(cleanedText)

    return {
      text: cleanedText,
      confidence: data.confidence || 0,
      language,
      metadata: {
        processingTime,
        imageWidth,
        imageHeight,
        textBlocks: textBlocks.length,
        averageWordConfidence,
      },
      textBlocks,
      structuredData,
    }
  }

  private static analyzeTextBlocks(words: any[]): EnhancedOCRResult["textBlocks"] {
    return words
      .filter((word) => word.text && word.text.trim().length > 0 && word.confidence > 30)
      .map((word) => ({
        text: word.text,
        confidence: word.confidence,
        bbox: word.bbox,
        isArabic: this.isArabicText(word.text),
        fontSize: this.estimateFontSize(word.bbox),
        fontFamily: this.estimateFontFamily(word.text),
      }))
  }

  private static extractStructuredData(
    text: string,
    textBlocks: EnhancedOCRResult["textBlocks"],
  ): EnhancedOCRResult["structuredData"] {
    return {
      headers: this.extractHeaders(text, textBlocks),
      paragraphs: this.extractParagraphs(text),
      dates: this.extractDates(text),
      names: this.extractNames(text),
      amounts: this.extractAmounts(text),
      signatures: this.extractSignatures(textBlocks),
    }
  }

  private static extractHeaders(text: string, textBlocks: EnhancedOCRResult["textBlocks"]): string[] {
    const headers: string[] = []

    // البحث عن النصوص الكبيرة (عناوين محتملة)
    const largeTextBlocks = textBlocks.filter((block) => block.fontSize > 16 && block.confidence > 70)

    largeTextBlocks.forEach((block) => {
      if (block.text.length < 100 && block.text.length > 5) {
        headers.push(block.text.trim())
      }
    })

    // البحث عن أنماط العناوين في النص
    const headerPatterns = [/^(الفصل|الباب|المادة|البند|القسم)\s+\d+/gm, /^[أ-ي\s\d.:-]{5,50}$/gm, /^\d+[.-]\s*[أ-ي]/gm]

    headerPatterns.forEach((pattern) => {
      const matches = text.match(pattern)
      if (matches) {
        matches.forEach((match) => {
          const trimmed = match.trim()
          if (!headers.includes(trimmed)) {
            headers.push(trimmed)
          }
        })
      }
    })

    return headers.slice(0, 10) // أول 10 عناوين
  }

  private static extractParagraphs(text: string): string[] {
    return text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 50)
      .slice(0, 20) // أول 20 فقرة
  }

  private static extractDates(text: string): string[] {
    const datePatterns = [
      /\d{1,2}\/\d{1,2}\/\d{4}/g,
      /\d{4}\/\d{1,2}\/\d{1,2}/g,
      /\d{1,2}-\d{1,2}-\d{4}/g,
      /\d{1,2}\.\d{1,2}\.\d{4}/g,
      /في\s*يوم\s*\w*\s*الموافق\s*(\d{1,2}\/\d{1,2}\/\d{4})/g,
      /بتاريخ\s*(\d{1,2}\/\d{1,2}\/\d{4})/g,
    ]

    const dates: string[] = []
    datePatterns.forEach((pattern) => {
      const matches = text.match(pattern)
      if (matches) {
        matches.forEach((match) => {
          if (!dates.includes(match)) {
            dates.push(match)
          }
        })
      }
    })

    return dates
  }

  private static extractNames(text: string): string[] {
    const namePatterns = [
      /المدعي\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|المدعى|$)/gi,
      /المدعى\s*عليه\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|موضوع|$)/gi,
      /الشاهد\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|الشاهد|$)/gi,
      /المحامي\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|$)/gi,
      /الاسم\s*:?\s*([أ-ي\s]{5,50}?)(?=\n|العنوان|الهاتف|$)/gi,
    ]

    const names: string[] = []
    namePatterns.forEach((pattern) => {
      const matches = [...text.matchAll(pattern)]
      matches.forEach((match) => {
        const name = match[1]?.trim()
        if (name && !names.includes(name)) {
          names.push(name)
        }
      })
    })

    return names
  }

  private static extractAmounts(text: string): string[] {
    const amountPatterns = [
      /(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم|دينار)/g,
      /مبلغ\s*:?\s*(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم|دينار)/g,
      /الثمن\s*:?\s*(\d{1,3}(?:[,،]\d{3})*)\s*(ريال|دولار|درهم|دينار)/g,
    ]

    const amounts: string[] = []
    amountPatterns.forEach((pattern) => {
      const matches = text.match(pattern)
      if (matches) {
        matches.forEach((match) => {
          if (!amounts.includes(match)) {
            amounts.push(match)
          }
        })
      }
    })

    return amounts
  }

  private static extractSignatures(textBlocks: EnhancedOCRResult["textBlocks"]): string[] {
    // البحث عن التوقيعات (نصوص صغيرة منخفضة الثقة قد تكون توقيعات)
    const signatures: string[] = []

    const potentialSignatures = textBlocks.filter(
      (block) => block.confidence < 60 && block.text.length < 30 && block.fontSize < 12,
    )

    potentialSignatures.forEach((block) => {
      if (block.text.includes("توقيع") || block.text.includes("التوقيع") || block.text.includes("امضاء")) {
        signatures.push(block.text)
      }
    })

    return signatures
  }

  private static isArabicText(text: string): boolean {
    const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length
    return arabicChars / text.length > 0.5
  }

  private static estimateFontSize(bbox: any): number {
    if (!bbox) return 12
    const height = bbox.y1 - bbox.y0
    return Math.max(8, Math.min(72, height))
  }

  private static estimateFontFamily(text: string): string {
    if (this.isArabicText(text)) {
      return "Arabic"
    }
    return "Latin"
  }

  private static calculateAverageConfidence(words: any[]): number {
    if (words.length === 0) return 0
    const total = words.reduce((sum, word) => sum + (word.confidence || 0), 0)
    return total / words.length
  }

  private static cleanOCRText(text: string): string {
    if (!text) return text

    return (
      text
        // إزالة الأحرف الغريبة الناتجة عن OCR
        .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFFa-zA-Z\s\d.,:\-/()[\]]/g, " ")
        // تنظيف المسافات
        .replace(/\s+/g, " ")
        // إصلاح علامات الترقيم
        .replace(/\s+([.,:])/g, "$1")
        .replace(/([.,:])\s*/g, "$1 ")
        // إزالة الأسطر الفارغة المتعددة
        .replace(/\n\s*\n\s*\n/g, "\n\n")
        .trim()
    )
  }

  private static detectLanguage(text: string): string {
    const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length
    const englishChars = (text.match(/[a-zA-Z]/g) || []).length
    const totalChars = arabicChars + englishChars

    if (totalChars === 0) return "unknown"

    const arabicRatio = arabicChars / totalChars

    if (arabicRatio > 0.7) return "arabic"
    if (arabicRatio < 0.3) return "english"
    return "mixed"
  }

  private static createFallbackResult(file: File, error: Error): EnhancedOCRResult {
    return {
      text: `خطأ في استخراج النص من الصورة: ${error.message}. يرجى التأكد من وضوح الصورة وجودة النص.`,
      confidence: 0,
      language: "unknown",
      metadata: {
        processingTime: 0,
        imageWidth: 0,
        imageHeight: 0,
        textBlocks: 0,
        averageWordConfidence: 0,
      },
      textBlocks: [],
      structuredData: {
        headers: [],
        paragraphs: [],
        dates: [],
        names: [],
        amounts: [],
        signatures: [],
      },
    }
  }
}
