import Tesseract from "tesseract.js"

export interface OCRResult {
  text: string
  confidence: number
  metadata: {
    language: string
    processingTime: number
    imageWidth: number
    imageHeight: number
  }
  words: Array<{
    text: string
    confidence: number
    bbox: {
      x0: number
      y0: number
      x1: number
      y1: number
    }
  }>
}

export class AdvancedOCR {
  static async extractTextFromImage(file: File): Promise<OCRResult> {
    const startTime = Date.now()

    try {
      // إنشاء صورة للحصول على الأبعاد
      const img = new Image()
      const imageUrl = URL.createObjectURL(file)

      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
        img.src = imageUrl
      })

      // تشغيل Tesseract مع دعم العربية والإنجليزية
      const { data } = await Tesseract.recognize(file, "ara+eng", {
        logger: (m: Tesseract.LoggerMessage) => {
          if (m.status === "recognizing text") {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`)
          }
        },
      })

      URL.revokeObjectURL(imageUrl)

      const processingTime = Date.now() - startTime
      const cleanedText = this.cleanOCRText(data.text)

      // استخراج معلومات الكلمات
      const words = this.extractWordsFromPage(data)

      return {
        text: cleanedText,
        confidence: data.confidence,
        metadata: {
          language: this.detectLanguage(cleanedText),
          processingTime,
          imageWidth: img.width,
          imageHeight: img.height,
        },
        words,
      }
    } catch (error) {
      console.error("خطأ في OCR:", error)
      return this.createFallbackOCRResult(file, error as Error)
    }
  }

  private static extractWordsFromPage(page: Tesseract.Page): OCRResult['words'] {
    const words: OCRResult['words'] = []

    // استخراج الكلمات من جميع الكتل والخطوط
    page.blocks?.forEach((block: Tesseract.Block) => {
      block.paragraphs?.forEach((paragraph: Tesseract.Paragraph) => {
        paragraph.lines?.forEach((line: Tesseract.Line) => {
          line.words?.forEach((word: Tesseract.Word) => {
            words.push({
              text: word.text,
              confidence: word.confidence,
              bbox: {
                x0: word.bbox.x0,
                y0: word.bbox.y0,
                x1: word.bbox.x1,
                y1: word.bbox.y1
              }
            })
          })
        })
      })
    })

    return words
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

    if (arabicRatio > 0.6) return "arabic"
    if (arabicRatio < 0.4) return "english"
    return "mixed"
  }

  private static createFallbackOCRResult(file: File, error: Error): OCRResult {
    return {
      text: `خطأ في استخراج النص من الصورة: ${error.message}. يرجى التأكد من وضوح الصورة وجودة النص.`,
      confidence: 0,
      metadata: {
        language: "unknown",
        processingTime: 0,
        imageWidth: 0,
        imageHeight: 0,
      },
      words: [],
    }
  }
}
