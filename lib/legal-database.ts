export interface LegalCase {
  id: string
  title: string
  summary: string
  outcome: string
  court: string
  date: string
  caseNumber: string
  category: string
  keywords: string[]
  parties: {
    plaintiff: string
    defendant: string
  }
  legalBasis: string[]
  precedentValue: "high" | "medium" | "low"
}

export class LegalDatabase {
  private static cases: LegalCase[] = [
    {
      id: "1",
      title: "قضية إخلاء عقار سكني",
      summary: "دعوى إخلاء مرفوعة من مالك العقار ضد المستأجر لعدم دفع الأجرة لمدة ستة أشهر متتالية",
      outcome: "حكم بالإخلاء مع التعويض",
      court: "محكمة صنعاء الابتدائية",
      date: "2023-05-15",
      caseNumber: "123/2023",
      category: "عقاري",
      keywords: ["إخلاء", "عقار", "أجرة", "مستأجر", "مالك"],
      parties: {
        plaintiff: "أحمد محمد الشامي",
        defendant: "علي حسن المقطري",
      },
      legalBasis: ["قانون الإيجارات", "المادة 15 من قانون المعاملات المدنية"],
      precedentValue: "high",
    },
    {
      id: "2",
      title: "قضية تعويض عن ضرر مادي",
      summary: "دعوى تعويض مرفوعة من صاحب محل تجاري ضد شركة مقاولات بسبب أضرار ناتجة عن أعمال الحفر",
      outcome: "حكم بالتعويض الجزئي",
      court: "محكمة عدن التجارية",
      date: "2023-03-22",
      caseNumber: "456/2023",
      category: "تجاري",
      keywords: ["تعويض", "ضرر", "مادي", "محل", "مقاولات"],
      parties: {
        plaintiff: "محمد سالم باوزير",
        defendant: "شركة البناء الحديث",
      },
      legalBasis: ["المادة 163 من القانون المدني", "قانون المسؤولية المدنية"],
      precedentValue: "medium",
    },
    {
      id: "3",
      title: "قضية نفقة زوجة وأطفال",
      summary: "دعوى نفقة مرفوعة من الزوجة المطلقة لتحديد نفقة لها ولأطفالها الثلاثة",
      outcome: "حكم بتحديد نفقة شهرية",
      court: "محكمة الأحوال الشخصية بتعز",
      date: "2023-07-10",
      caseNumber: "789/2023",
      category: "أحوال شخصية",
      keywords: ["نفقة", "زوجة", "أطفال", "طلاق", "شهرية"],
      parties: {
        plaintiff: "فاطمة أحمد الحداد",
        defendant: "يوسف محمد الزبيدي",
      },
      legalBasis: ["قانون الأحوال الشخصية", "المادة 78 من قانون الأسرة"],
      precedentValue: "high",
    },
    {
      id: "4",
      title: "قضية فصل تعسفي من العمل",
      summary: "دعوى مرفوعة من موظف ضد شركة خاصة بسبب الفصل التعسفي من العمل دون مبرر قانوني",
      outcome: "حكم بإعادة الموظف للعمل مع التعويض",
      court: "محكمة العمل بصنعاء",
      date: "2023-04-18",
      caseNumber: "321/2023",
      category: "عمالي",
      keywords: ["فصل", "تعسفي", "عمل", "موظف", "شركة"],
      parties: {
        plaintiff: "سالم عبدالله الأهدل",
        defendant: "شركة الاتصالات المتقدمة",
      },
      legalBasis: ["قانون العمل", "المادة 45 من قانون الخدمة المدنية"],
      precedentValue: "high",
    },
    {
      id: "5",
      title: "قضية بيع عقار بدون موافقة الشريك",
      summary: "دعوى بطلان عقد بيع مرفوعة من شريك في عقار ضد المشتري والبائع لبيع العقار دون موافقته",
      outcome: "حكم ببطلان العقد",
      court: "محكمة الحديدة الابتدائية",
      date: "2023-06-05",
      caseNumber: "654/2023",
      category: "عقاري",
      keywords: ["بيع", "عقار", "شريك", "موافقة", "بطلان"],
      parties: {
        plaintiff: "عبدالرحمن أحمد المخلافي",
        defendant: "حسن علي الشامي",
      },
      legalBasis: ["المادة 125 من القانون المدني", "قانون التسجيل العقاري"],
      precedentValue: "medium",
    },
    {
      id: "6",
      title: "قضية حضانة أطفال بعد الطلاق",
      summary: "نزاع حول حضانة الأطفال بين الوالدين المطلقين مع طلب تغيير الحاضن",
      outcome: "حكم بإبقاء الحضانة للأم مع حق الزيارة للأب",
      court: "محكمة الأحوال الشخصية بإب",
      date: "2023-08-12",
      caseNumber: "987/2023",
      category: "أحوال شخصية",
      keywords: ["حضانة", "أطفال", "طلاق", "أم", "أب", "زيارة"],
      parties: {
        plaintiff: "خالد محمد الصلاحي",
        defendant: "نادية سالم الحميري",
      },
      legalBasis: ["قانون الأحوال الشخصية", "المادة 139 من قانون الأسرة"],
      precedentValue: "high",
    },
    {
      id: "7",
      title: "قضية تزوير مستندات رسمية",
      summary: "قضية جنائية ضد متهم بتزوير شهادات جامعية واستخدامها في التوظيف",
      outcome: "حكم بالسجن سنتين مع الغرامة",
      court: "محكمة الجنايات بصنعاء",
      date: "2023-09-20",
      caseNumber: "147/2023",
      category: "جنائي",
      keywords: ["تزوير", "مستندات", "رسمية", "شهادات", "توظيف"],
      parties: {
        plaintiff: "النيابة العامة",
        defendant: "أحمد سعيد الوادعي",
      },
      legalBasis: ["قانون العقوبات", "المادة 234 من قانون الجرائم والعقوبات"],
      precedentValue: "medium",
    },
    {
      id: "8",
      title: "قضية مطالبة بأجور متأخرة",
      summary: "دعوى مرفوعة من مجموعة عمال ضد شركة إنشاءات للمطالبة بأجورهم المتأخرة لمدة أربعة أشهر",
      outcome: "حكم بدفع الأجور المتأخرة مع فوائد التأخير",
      court: "محكمة العمل بعدن",
      date: "2023-10-08",
      caseNumber: "258/2023",
      category: "عمالي",
      keywords: ["أجور", "متأخرة", "عمال", "شركة", "إنشاءات"],
      parties: {
        plaintiff: "نقابة عمال البناء",
        defendant: "شركة المشاريع الكبرى",
      },
      legalBasis: ["قانون العمل", "المادة 67 من قانون العمل"],
      precedentValue: "high",
    },
  ]

  static searchCases(query: string): LegalCase[] {
    const queryWords = query.toLowerCase().split(/\s+/)
    const results: Array<{ case: LegalCase; score: number }> = []

    this.cases.forEach((legalCase) => {
      let score = 0

      queryWords.forEach((word) => {
        if (word.length > 2) {
          // البحث في العنوان
          if (legalCase.title.toLowerCase().includes(word)) {
            score += 5
          }

          // البحث في الملخص
          if (legalCase.summary.toLowerCase().includes(word)) {
            score += 3
          }

          // البحث في الكلمات المفتاحية
          if (legalCase.keywords.some((keyword) => keyword.toLowerCase().includes(word))) {
            score += 4
          }

          // البحث في الفئة
          if (legalCase.category.toLowerCase().includes(word)) {
            score += 3
          }

          // البحث في النتيجة
          if (legalCase.outcome.toLowerCase().includes(word)) {
            score += 2
          }
        }
      })

      if (score > 0) {
        results.push({ case: legalCase, score })
      }
    })

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((result) => result.case)
  }

  static getCasesByCategory(category: string): LegalCase[] {
    return this.cases.filter((legalCase) => legalCase.category.toLowerCase() === category.toLowerCase())
  }

  static getCaseById(id: string): LegalCase | undefined {
    return this.cases.find((legalCase) => legalCase.id === id)
  }

  static getHighPrecedentCases(): LegalCase[] {
    return this.cases.filter((legalCase) => legalCase.precedentValue === "high")
  }

  static getCasesByCourt(court: string): LegalCase[] {
    return this.cases.filter((legalCase) => legalCase.court.toLowerCase().includes(court.toLowerCase()))
  }

  static getRecentCases(limit = 5): LegalCase[] {
    return this.cases.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, limit)
  }

  static searchSimilarCases(keywords: string[], category?: string): LegalCase[] {
    const results: Array<{ case: LegalCase; score: number }> = []

    this.cases.forEach((legalCase) => {
      let score = 0

      // إذا كانت الفئة محددة، أعط نقاط إضافية للحالات المطابقة
      if (category && legalCase.category.toLowerCase() === category.toLowerCase()) {
        score += 10
      }

      keywords.forEach((keyword) => {
        if (keyword.length > 2) {
          // البحث في الكلمات المفتاحية
          if (legalCase.keywords.some((k) => k.toLowerCase().includes(keyword.toLowerCase()))) {
            score += 5
          }

          // البحث في العنوان والملخص
          if (legalCase.title.toLowerCase().includes(keyword.toLowerCase())) {
            score += 3
          }

          if (legalCase.summary.toLowerCase().includes(keyword.toLowerCase())) {
            score += 2
          }
        }
      })

      if (score > 0) {
        results.push({ case: legalCase, score })
      }
    })

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((result) => result.case)
  }

  static getStatistics() {
    const totalCases = this.cases.length
    const categoryCounts = this.cases.reduce(
      (acc, legalCase) => {
        acc[legalCase.category] = (acc[legalCase.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const courtCounts = this.cases.reduce(
      (acc, legalCase) => {
        acc[legalCase.court] = (acc[legalCase.court] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const precedentCounts = this.cases.reduce(
      (acc, legalCase) => {
        acc[legalCase.precedentValue] = (acc[legalCase.precedentValue] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    return {
      totalCases,
      categoryCounts,
      courtCounts,
      precedentCounts,
    }
  }

  // إضافة قضية جديدة
  static addCase(newCase: Omit<LegalCase, "id">): string {
    const id = (this.cases.length + 1).toString()
    const caseWithId: LegalCase = { ...newCase, id }
    this.cases.push(caseWithId)
    return id
  }

  // تحديث قضية موجودة
  static updateCase(id: string, updates: Partial<LegalCase>): boolean {
    const index = this.cases.findIndex((legalCase) => legalCase.id === id)
    if (index !== -1) {
      this.cases[index] = { ...this.cases[index], ...updates }
      return true
    }
    return false
  }

  // حذف قضية
  static deleteCase(id: string): boolean {
    const index = this.cases.findIndex((legalCase) => legalCase.id === id)
    if (index !== -1) {
      this.cases.splice(index, 1)
      return true
    }
    return false
  }
}
