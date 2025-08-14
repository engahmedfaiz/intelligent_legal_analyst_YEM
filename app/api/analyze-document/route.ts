import { type NextRequest, NextResponse } from "next/server"
import { RealDocumentAnalyzer } from "@/lib/real-document-analyzer"
import { EnhancedOCR } from "@/lib/enhanced-ocr"
import { AdvancedWordReader } from "@/lib/advanced-word-reader"
import { AdvancedPDFReader } from "@/lib/advanced-pdf-reader"

export async function POST(request: NextRequest) {
  try {
    console.log("بدء معالجة طلب تحليل المستند...")

    const formData = await request.formData()
    const file = formData.get("file") as File
    const userId = formData.get("userId") as string

    console.log("الملف المستلم:", file?.name, "معرف المستخدم:", userId)

    if (!file || !userId) {
      console.log("خطأ: الملف أو معرف المستخدم مفقود")
      return NextResponse.json(
        {
          success: false,
          error: "الملف ومعرف المستخدم مطلوبان",
        },
        { status: 400 },
      )
    }

    console.log(`بدء تحليل الملف: ${file.name}, الحجم: ${file.size} بايت, النوع: ${file.type}`)

    // التحقق من حجم الملف (10MB كحد أقصى)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          error: "حجم الملف كبير جداً. الحد الأقصى 10MB",
        },
        { status: 400 },
      )
    }

    // التحقق من نوع الملف
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/bmp",
      "image/tiff",
      "text/plain",
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "نوع الملف غير مدعوم. يرجى اختيار PDF، Word، صورة، أو ملف نصي",
        },
        { status: 400 },
      )
    }

    // استخراج النص من الملف بناءً على نوعه
    let extractedText = ""
    let confidence = 0

    try {
      console.log("بدء استخراج النص من الملف...")

      if (file.type === "application/pdf") {
        console.log("معالجة ملف PDF...")
        try {
          const result = await AdvancedPDFReader.extractTextFromPDF(file)
          extractedText = result.text
          confidence = result.confidence
        } catch (pdfError) {
          console.error("خطأ في قراءة PDF:", pdfError)
          // Fallback to basic text extraction
          extractedText = await file.text()
          confidence = 50
        }
      } else if (file.type.startsWith("image/")) {
        console.log("معالجة ملف صورة...")
        try {
          const result = await EnhancedOCR.extractTextFromImage(file)
          extractedText = result.text
          confidence = result.confidence
        } catch (ocrError) {
          console.error("خطأ في OCR:", ocrError)
          return NextResponse.json(
            {
              success: false,
              error: "فشل في قراءة النص من الصورة. يرجى التأكد من وضوح النص في الصورة",
            },
            { status: 400 },
          )
        }
      } else if (file.type.includes("word") || file.name.endsWith(".docx")) {
        console.log("معالجة ملف Word...")
        try {
          const result = await AdvancedWordReader.extractTextFromWord(file)
          extractedText = result.text
          confidence = result.confidence
        } catch (wordError) {
          console.error("خطأ في قراءة Word:", wordError)
          // Fallback to basic text extraction
          extractedText = await file.text()
          confidence = 50
        }
      } else if (file.type === "text/plain") {
        console.log("معالجة ملف نصي...")
        extractedText = await file.text()
        confidence = 90
      } else {
        return NextResponse.json(
          {
            success: false,
            error: "نوع الملف غير مدعوم",
          },
          { status: 400 },
        )
      }

      console.log(`تم استخراج النص. الطول: ${extractedText.length} حرف, الثقة: ${confidence}%`)

      if (!extractedText || extractedText.trim().length < 10) {
        return NextResponse.json(
          {
            success: false,
            error: "لم يتم العثور على نص كافٍ في المستند. يرجى التأكد من وضوح المستند.",
          },
          { status: 400 },
        )
      }

      console.log("بدء التحليل القانوني...")

      // تحليل المستند وحفظ النتائج
      const analysisResult = await RealDocumentAnalyzer.analyzeAndStore(file, extractedText, userId)

      console.log("تم إكمال التحليل بنجاح")

      return NextResponse.json({
        success: true,
        analysis: analysisResult,
        message: "تم تحليل المستند بنجاح",
      })
    } catch (extractionError) {
      console.error("خطأ في استخراج النص:", extractionError)

      // إرجاع خطأ مفصل بناءً على نوع الخطأ
      let errorMessage = "فشل في استخراج النص من المستند"

      if (extractionError instanceof Error) {
        if (extractionError.message.includes("PDF")) {
          errorMessage = "فشل في قراءة ملف PDF. يرجى التأكد من أن الملف غير محمي بكلمة مرور"
        } else if (extractionError.message.includes("image")) {
          errorMessage = "فشل في قراءة الصورة. يرجى التأكد من وضوح النص في الصورة"
        } else if (extractionError.message.includes("Word")) {
          errorMessage = "فشل في قراءة ملف Word. يرجى التأكد من صحة الملف"
        }
      }

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
          details: process.env.NODE_ENV === "development"  ? (extractionError as Error)?.message 
            : undefined,
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("خطأ عام في تحليل المستند:", error)

    // Ensure we always return valid JSON
    const errorMessage = error instanceof Error ? error.message : "خطأ غير معروف"

    return NextResponse.json(
      {
        success: false,
        error: "حدث خطأ في تحليل المستند. يرجى المحاولة مرة أخرى.",
        details: process.env.NODE_ENV === "development" ? errorMessage : undefined,
      },
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    )
  }
}

// Handle other HTTP methods
export async function GET() {
  return NextResponse.json(
    {
      success: false,
      error: "هذا الطريق يدعم POST فقط",
    },
    { status: 405 },
  )
}
