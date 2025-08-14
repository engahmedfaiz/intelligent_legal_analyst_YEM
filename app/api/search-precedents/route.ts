import { type NextRequest, NextResponse } from "next/server"

interface Precedent {
  id: string
  title: string
  court: string
  date: string
  summary: string
  relevance: number
  category: string
  keywords: string[]
  fullText: string
}

// Mock legal precedents database
const mockPrecedents: Precedent[] = [
  {
    id: "prec_001",
    title: "قضية النزاع حول عقد الإيجار - المحكمة العليا",
    court: "المحكمة العليا",
    date: "2023-05-15",
    summary: "حكم يتعلق بحقوق المستأجر في حالة زيادة الإيجار بشكل مفاجئ",
    relevance: 0,
    category: "القانون المدني",
    keywords: ["إيجار", "عقد", "زيادة", "حقوق المستأجر"],
    fullText: "في هذه القضية، قررت المحكمة العليا أن زيادة الإيجار يجب أن تكون معقولة ومبررة...",
  },
  {
    id: "prec_002",
    title: "قضية فصل تعسفي من العمل - محكمة العمل",
    court: "محكمة العمل",
    date: "2023-03-20",
    summary: "حكم يحدد معايير الفصل التعسفي وحقوق الموظف",
    relevance: 0,
    category: "قانون العمل",
    keywords: ["فصل تعسفي", "عمل", "تعويض", "حقوق الموظف"],
    fullText: "حكمت المحكمة بأن الفصل كان تعسفياً وأوجبت على الشركة دفع تعويض...",
  },
  {
    id: "prec_003",
    title: "قضية تقسيم الميراث - محكمة الأحوال الشخصية",
    court: "محكمة الأحوال الشخصية",
    date: "2023-01-10",
    summary: "حكم في تقسيم الميراث وفقاً للشريعة الإسلامية",
    relevance: 0,
    category: "الأحوال الشخصية",
    keywords: ["ميراث", "تقسيم", "شريعة", "ورثة"],
    fullText: "تم تقسيم التركة وفقاً لأحكام الشريعة الإسلامية مع مراعاة حقوق جميع الورثة...",
  },
  {
    id: "prec_004",
    title: "قضية نزاع تجاري - المحكمة التجارية",
    court: "المحكمة التجارية",
    date: "2023-07-08",
    summary: "حكم في نزاع بين شركتين حول عقد توريد",
    relevance: 0,
    category: "القانون التجاري",
    keywords: ["نزاع تجاري", "عقد توريد", "شركات", "تعويض"],
    fullText: "قضت المحكمة بإلزام الشركة المدعى عليها بتنفيذ التزاماتها التعاقدية...",
  },
  {
    id: "prec_005",
    title: "قضية جريمة احتيال - المحكمة الجنائية",
    court: "المحكمة الجنائية",
    date: "2023-09-12",
    summary: "حكم في قضية احتيال مالي",
    relevance: 0,
    category: "القانون الجنائي",
    keywords: ["احتيال", "جريمة مالية", "عقوبة", "تعويض"],
    fullText: "حكمت المحكمة بإدانة المتهم بجريمة الاحتيال وأوجبت عليه رد المبالغ المختلسة...",
  },
]

function calculateRelevance(query: string, precedent: Precedent): number {
  const queryWords = query
    .toLowerCase()
    .split(" ")
    .filter((word) => word.length > 2)
  let relevanceScore = 0

  // Check title relevance (weight: 3)
  queryWords.forEach((word) => {
    if (precedent.title.toLowerCase().includes(word)) {
      relevanceScore += 3
    }
  })

  // Check keywords relevance (weight: 2)
  queryWords.forEach((word) => {
    precedent.keywords.forEach((keyword) => {
      if (keyword.toLowerCase().includes(word)) {
        relevanceScore += 2
      }
    })
  })

  // Check summary relevance (weight: 1)
  queryWords.forEach((word) => {
    if (precedent.summary.toLowerCase().includes(word)) {
      relevanceScore += 1
    }
  })

  // Check full text relevance (weight: 0.5)
  queryWords.forEach((word) => {
    if (precedent.fullText.toLowerCase().includes(word)) {
      relevanceScore += 0.5
    }
  })

  // Normalize score (0-100)
  return Math.min(100, (relevanceScore / queryWords.length) * 10)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { query, category, limit = 10 } = body

    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "Query parameter is required" }, { status: 400 })
    }

    // Filter by category if provided
    let filteredPrecedents = mockPrecedents
    if (category && category !== "all") {
      filteredPrecedents = mockPrecedents.filter((p) => p.category === category)
    }

    // Calculate relevance for each precedent
    const precedentsWithRelevance = filteredPrecedents.map((precedent) => ({
      ...precedent,
      relevance: calculateRelevance(query, precedent),
    }))

    // Filter out low relevance results (less than 10%)
    const relevantPrecedents = precedentsWithRelevance.filter((p) => p.relevance >= 10)

    // Sort by relevance (highest first)
    const sortedPrecedents = relevantPrecedents.sort((a, b) => b.relevance - a.relevance)

    // Limit results
    const limitedResults = sortedPrecedents.slice(0, limit)

    // Format response
    const results = limitedResults.map((precedent) => ({
      id: precedent.id,
      title: precedent.title,
      court: precedent.court,
      date: precedent.date,
      summary: precedent.summary,
      relevance: Math.round(precedent.relevance),
      category: precedent.category,
      keywords: precedent.keywords,
    }))

    return NextResponse.json({
      success: true,
      results,
      total: results.length,
      query,
      category: category || "all",
    })
  } catch (error) {
    console.error("Search precedents error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        results: [],
        total: 0,
      },
      { status: 500 },
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("query")
    const category = searchParams.get("category")
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    if (!query) {
      return NextResponse.json({ error: "Query parameter is required" }, { status: 400 })
    }

    // Use the same logic as POST
    let filteredPrecedents = mockPrecedents
    if (category && category !== "all") {
      filteredPrecedents = mockPrecedents.filter((p) => p.category === category)
    }

    const precedentsWithRelevance = filteredPrecedents.map((precedent) => ({
      ...precedent,
      relevance: calculateRelevance(query, precedent),
    }))

    const relevantPrecedents = precedentsWithRelevance.filter((p) => p.relevance >= 10)
    const sortedPrecedents = relevantPrecedents.sort((a, b) => b.relevance - a.relevance)
    const limitedResults = sortedPrecedents.slice(0, limit)

    const results = limitedResults.map((precedent) => ({
      id: precedent.id,
      title: precedent.title,
      court: precedent.court,
      date: precedent.date,
      summary: precedent.summary,
      relevance: Math.round(precedent.relevance),
      category: precedent.category,
      keywords: precedent.keywords,
    }))

    return NextResponse.json({
      success: true,
      results,
      total: results.length,
      query,
      category: category || "all",
    })
  } catch (error) {
    console.error("Search precedents error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        results: [],
        total: 0,
      },
      { status: 500 },
    )
  }
}
