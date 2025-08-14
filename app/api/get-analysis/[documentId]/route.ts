import { type NextRequest, NextResponse } from "next/server"
import { supabase, DocumentAnalysisService } from "@/lib/supabase"

export async function GET(request: NextRequest, { params }: { params: { documentId: string } }) {
  try {
    const { documentId } = params

    if (!documentId) {
      return NextResponse.json({ success: false, error: "معرف المستند مطلوب" }, { status: 400 })
    }

    // Get analysis from database using the service
    const analysis = await DocumentAnalysisService.getDocumentAnalysis(documentId)

    if (!analysis) {
      return NextResponse.json({ success: false, error: "التحليل غير موجود" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      analysis: {
        id: analysis.id,
        documentName: analysis.document_name,
        documentType: analysis.document_type,
        extractedText: analysis.extracted_text,
        analysisResult: analysis.analysis_result,
        caseType: analysis.case_type,
        parties: analysis.parties,
        legalIssues: analysis.legal_issues,
        recommendations: analysis.recommendations,
        riskAssessment: analysis.risk_assessment,
        precedents: analysis.precedents,
        confidenceScore: analysis.confidence_score,
        processingTime: analysis.processing_time,
        createdAt: analysis.created_at,
        updatedAt: analysis.updated_at,
      },
    })
  } catch (error) {
    console.error("Error retrieving analysis:", error)
    return NextResponse.json(
      {
        success: false,
        error: "حدث خطأ في استرجاع التحليل",
        details: error instanceof Error ? error.message : "خطأ غير معروف",
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: { documentId: string } }) {
  try {
    const { documentId } = params
    const body = await request.json()

    if (!documentId) {
      return NextResponse.json({ success: false, error: "معرف المستند مطلوب" }, { status: 400 })
    }

    // Update analysis using the service
    const updatedAnalysis = await DocumentAnalysisService.updateDocumentAnalysis(documentId, {
      analysis_result: body.analysisResult,
      case_type: body.caseType,
      parties: body.parties,
      legal_issues: body.legalIssues,
      recommendations: body.recommendations,
      risk_assessment: body.riskAssessment,
      precedents: body.precedents,
      confidence_score: body.confidenceScore,
    })

    return NextResponse.json({
      success: true,
      message: "تم تحديث التحليل بنجاح",
      analysis: updatedAnalysis,
    })
  } catch (error) {
    console.error("Error updating analysis:", error)
    return NextResponse.json(
      {
        success: false,
        error: "حدث خطأ في تحديث التحليل",
        details: error instanceof Error ? error.message : "خطأ غير معروف",
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { documentId: string } }) {
  try {
    const { documentId } = params

    if (!documentId) {
      return NextResponse.json({ success: false, error: "معرف المستند مطلوب" }, { status: 400 })
    }

    // Delete analysis using the service
    await DocumentAnalysisService.deleteDocumentAnalysis(documentId)

    return NextResponse.json({
      success: true,
      message: "تم حذف التحليل بنجاح",
    })
  } catch (error) {
    console.error("Error deleting analysis:", error)
    return NextResponse.json(
      {
        success: false,
        error: "حدث خطأ في حذف التحليل",
        details: error instanceof Error ? error.message : "خطأ غير معروف",
      },
      { status: 500 },
    )
  }
}
