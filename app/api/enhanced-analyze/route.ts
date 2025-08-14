import { type NextRequest, NextResponse } from "next/server"
import { EnhancedAnalysisService, type AnalysisRequest } from "@/lib/enhanced-analysis-service"

export async function POST(request: NextRequest) {
  try {
    console.log("بدء معالجة طلب التحليل المحسن...")

    const formData = await request.formData()

    // استخراج البيانات من FormData
    const file = formData.get("file") as File | null
    const description = formData.get("description") as string | null
    const analysisType = (formData.get("analysisType") as string) || "comprehensive"
    const type = formData.get("type") as "document" | "description" | "both"
    const userId = formData.get("userId") as string
    const focusAreas = formData.get("focusAreas") ? JSON.parse(formData.get("focusAreas") as string) : []
    const specificQuestions = formData.get("specificQuestions")
      ? JSON.parse(formData.get("specificQuestions") as string)
      : []

    console.log("البيانات المستلمة:", {
      hasFile: !!file,
      hasDescription: !!description,
      type,
      analysisType,
      userId,
      focusAreasCount: focusAreas.length,
      questionsCount: specificQuestions.length,
    })

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: "معرف المستخدم مطلوب",
        },
        { status: 400 },
      )
    }

    // التحقق من صحة نوع التحليل
    if (type === "document" && !file) {
      return NextResponse.json(
        {
          success: false,
          error: "الملف مطلوب لتحليل المستند",
        },
        { status: 400 },
      )
    }

    if (type === "description" && !description) {
      return NextResponse.json(
        {
          success: false,
          error: "الوصف مطلوب للتحليل النصي",
        },
        { status: 400 },
      )
    }

    if (type === "both" && (!file || !description)) {
      return NextResponse.json(
        {
          success: false,
          error: "الملف والوصف مطلوبان للتحليل المختلط",
        },
        { status: 400 },
      )
    }

    // التحقق من حجم الملف إذا كان موجوداً
    if (file && file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          error: "حجم الملف كبير جداً. الحد الأقصى 10MB",
        },
        { status: 400 },
      )
    }

    // التحقق من طول الوصف إذا كان موجوداً
    if (description && description.length > 5000) {
      return NextResponse.json(
        {
          success: false,
          error: "الوصف طويل جداً. الحد الأقصى 5000 حرف",
        },
        { status: 400 },
      )
    }

    // إنشاء طلب التحليل
    const analysisRequest: AnalysisRequest = {
      type,
      file: file || undefined,
      description: description || undefined,
      analysisType: analysisType as "basic" | "comprehensive" | "expert",
      focusAreas,
      specificQuestions,
    }

    console.log("بدء التحليل المحسن...")

    // تنفيذ التحليل المحسن
    const analysisResult = await EnhancedAnalysisService.analyzeWithOptions(analysisRequest, userId)

    console.log("تم إكمال التحليل المحسن بنجاح")

    return NextResponse.json({
      success: true,
      analysis: analysisResult,
      message: "تم إكمال التحليل المحسن بنجاح",
    })
  } catch (error) {
    console.error("خطأ في التحليل المحسن:", error)

    const errorMessage = error instanceof Error ? error.message : "خطأ غير معروف"

    return NextResponse.json(
      {
        success: false,
        error: "حدث خطأ في التحليل المحسن. يرجى المحاولة مرة أخرى.",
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

export async function GET() {
  return NextResponse.json(
    {
      success: false,
      error: "هذا الطريق يدعم POST فقط",
    },
    { status: 405 },
  )
}
