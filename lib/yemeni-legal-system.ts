export interface YemeniLaw {
  id: string
  name: string
  category: string
  articles: Array<{
    number: string
    title: string
    text: string
    keywords: string[]
  }>
}

export interface LegalPrecedent {
  id: string
  title: string
  court: string
  date: string
  caseNumber: string
  summary: string
  ruling: string
  legalBasis: string[]
  relevantLaws: string[]
  keywords: string[]
}

export class YemeniLegalSystem {
  private static laws: YemeniLaw[] = [
    {
      id: "rental_law",
      name: "قانون الإيجارات اليمني",
      category: "عقاري",
      articles: [
        {
          number: "المادة 15",
          title: "حق المؤجر في طلب الإخلاء",
          text: "يحق للمؤجر طلب إخلاء العقار في حالة عدم دفع الأجرة لمدة ثلاثة أشهر متتالية، أو في حالة استعمال العقار لغير الغرض المتفق عليه، أو في حالة الإضرار بالعقار.",
          keywords: ["إخلاء", "أجرة", "مؤجر", "مستأجر", "عقار"],
        },
        {
          number: "المادة 5",
          title: "شروط عقد الإيجار",
          text: "يجب أن يكون عقد الإيجار مكتوباً ومحدد المدة والأجرة والغرض من الاستئجار، ويُستحب توثيقه لدى الجهات المختصة.",
          keywords: ["عقد", "إيجار", "مكتوب", "مدة", "أجرة", "توثيق"],
        },
        {
          number: "المادة 23",
          title: "الإنذار قبل الإخلاء",
          text: "يجب على المؤجر توجيه إنذار كتابي للمستأجر قبل رفع دعوى الإخلاء بمدة لا تقل عن ثلاثين يوماً.",
          keywords: ["إنذار", "كتابي", "إخلاء", "ثلاثين يوم"],
        },
      ],
    },
    {
      id: "civil_law",
      name: "القانون المدني اليمني",
      category: "مدني",
      articles: [
        {
          number: "المادة 163",
          title: "المسؤولية عن الضرر",
          text: "كل من أضر بالغير يلتزم بالتعويض، سواء كان الضرر مادياً أو معنوياً، وسواء وقع الضرر على النفس أو المال أو الاعتبار.",
          keywords: ["ضرر", "تعويض", "مادي", "معنوي", "مسؤولية"],
        },
        {
          number: "المادة 125",
          title: "التصرف في الملكية المشتركة",
          text: "لا يجوز لأحد الشركاء التصرف في العقار المشترك دون موافقة باقي الشركاء، وإلا كان التصرف باطلاً.",
          keywords: ["ملكية", "مشتركة", "شركاء", "تصرف", "موافقة", "باطل"],
        },
      ],
    },
    {
      id: "labor_law",
      name: "قانون العمل اليمني",
      category: "عمالي",
      articles: [
        {
          number: "المادة 45",
          title: "حظر الفصل التعسفي",
          text: "لا يجوز فصل العامل من عمله إلا لأسباب مشروعة ووفقاً للإجراءات المحددة في هذا القانون، وإلا اعتبر الفصل تعسفياً.",
          keywords: ["فصل", "تعسفي", "عامل", "أسباب مشروعة", "إجراءات"],
        },
        {
          number: "المادة 67",
          title: "حق العامل في الأجر",
          text: "للعامل الحق في أجره كاملاً في المواعيد المحددة، ولا يجوز حسم أي مبلغ من أجره إلا في الحالات المنصوص عليها قانوناً.",
          keywords: ["أجر", "عامل", "مواعيد", "حسم", "قانوناً"],
        },
      ],
    },
    {
      id: "family_law",
      name: "قانون الأحوال الشخصية اليمني",
      category: "أحوال شخصية",
      articles: [
        {
          number: "المادة 78",
          title: "نفقة الزوجة والأطفال",
          text: "تجب النفقة للزوجة على زوجها من تاريخ العقد الصحيح، وتشمل الطعام والكسوة والسكن والعلاج، وتجب نفقة الأطفال على الأب حتى سن الرشد.",
          keywords: ["نفقة", "زوجة", "أطفال", "طعام", "كسوة", "سكن", "علاج"],
        },
        {
          number: "المادة 139",
          title: "حضانة الأطفال",
          text: "الأم أحق بحضانة الطفل حتى سن السابعة للذكر والتاسعة للأنثى، ثم ينتقل الحق للأب، مع مراعاة مصلحة الطفل الفضلى.",
          keywords: ["حضانة", "أطفال", "أم", "أب", "سن", "مصلحة الطفل"],
        },
      ],
    },
  ]

  private static precedents: LegalPrecedent[] = [
    {
      id: "precedent_1",
      title: "قضية إخلاء عقار سكني - محكمة صنعاء 2023",
      court: "محكمة صنعاء الابتدائية",
      date: "2023-05-15",
      caseNumber: "123/2023/مدني",
      summary: "دعوى إخلاء مرفوعة من مالك العقار ضد المستأجر لعدم دفع الأجرة لمدة ستة أشهر",
      ruling:
        "حكمت المحكمة بإلزام المدعى عليه بإخلاء العقار وتسليمه للمدعي خالياً من الشواغل، ودفع الأجرة المتأخرة مع التعويض",
      legalBasis: ["قانون الإيجارات - المادة 15", "القانون المدني - المادة 163"],
      relevantLaws: ["قانون الإيجارات", "القانون المدني"],
      keywords: ["إخلاء", "عقار", "أجرة", "تعويض"],
    },
    {
      id: "precedent_2",
      title: "قضية تعويض عن ضرر مادي - محكمة عدن 2023",
      court: "محكمة عدن التجارية",
      date: "2023-03-22",
      caseNumber: "456/2023/تجاري",
      summary: "دعوى تعويض مرفوعة من صاحب محل تجاري ضد شركة مقاولات بسبب أضرار ناتجة عن أعمال الحفر",
      ruling: "حكمت المحكمة بإلزام الشركة المدعى عليها بدفع تعويض قدره 500,000 ريال للمدعي",
      legalBasis: ["القانون المدني - المادة 163"],
      relevantLaws: ["القانون المدني"],
      keywords: ["تعويض", "ضرر", "مادي", "شركة", "مقاولات"],
    },
  ]

  static getLawByCategory(category: string): YemeniLaw[] {
    return this.laws.filter((law) => law.category === category)
  }

  static searchLaws(query: string): YemeniLaw[] {
    const queryWords = query.toLowerCase().split(/\s+/)
    const results: Array<{ law: YemeniLaw; score: number }> = []

    this.laws.forEach((law) => {
      let score = 0

      queryWords.forEach((word) => {
        if (word.length > 2) {
          // البحث في اسم القانون
          if (law.name.toLowerCase().includes(word)) {
            score += 5
          }

          // البحث في المواد
          law.articles.forEach((article) => {
            if (article.text.toLowerCase().includes(word)) {
              score += 3
            }
            if (article.title.toLowerCase().includes(word)) {
              score += 4
            }
            if (article.keywords.some((keyword) => keyword.toLowerCase().includes(word))) {
              score += 2
            }
          })
        }
      })

      if (score > 0) {
        results.push({ law, score })
      }
    })

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((result) => result.law)
  }

  static getRelevantArticles(
    caseType: string,
    keywords: string[],
  ): Array<{
    law: string
    article: string
    text: string
    relevance: number
  }> {
    const results: Array<{
      law: string
      article: string
      text: string
      relevance: number
    }> = []

    this.laws.forEach((law) => {
      law.articles.forEach((article) => {
        let relevance = 0

        keywords.forEach((keyword) => {
          if (article.keywords.some((k) => k.toLowerCase().includes(keyword.toLowerCase()))) {
            relevance += 20
          }
          if (article.text.toLowerCase().includes(keyword.toLowerCase())) {
            relevance += 15
          }
          if (article.title.toLowerCase().includes(keyword.toLowerCase())) {
            relevance += 10
          }
        })

        // إضافة نقاط للتطابق مع نوع القضية
        if (law.category === caseType) {
          relevance += 25
        }

        if (relevance > 0) {
          results.push({
            law: law.name,
            article: article.number,
            text: article.text,
            relevance: Math.min(relevance, 100),
          })
        }
      })
    })

    return results.sort((a, b) => b.relevance - a.relevance).slice(0, 5)
  }

  static getSimilarPrecedents(caseType: string, keywords: string[]): LegalPrecedent[] {
    const results: Array<{ precedent: LegalPrecedent; score: number }> = []

    this.precedents.forEach((precedent) => {
      let score = 0

      keywords.forEach((keyword) => {
        if (precedent.keywords.some((k) => k.toLowerCase().includes(keyword.toLowerCase()))) {
          score += 15
        }
        if (precedent.summary.toLowerCase().includes(keyword.toLowerCase())) {
          score += 10
        }
        if (precedent.title.toLowerCase().includes(keyword.toLowerCase())) {
          score += 12
        }
        if (precedent.ruling.toLowerCase().includes(keyword.toLowerCase())) {
          score += 8
        }
      })

      if (score > 0) {
        results.push({ precedent, score })
      }
    })

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((result) => result.precedent)
  }

  static predictCaseOutcome(
    caseType: string,
    evidenceStrength: number,
    legalBasis: number,
  ): {
    successProbability: number
    expectedOutcome: string
    reasoning: string
  } {
    let successProbability = 50

    // تعديل الاحتمالية بناءً على قوة الأدلة
    successProbability += (evidenceStrength - 50) * 0.6

    // تعديل الاحتمالية بناءً على قوة الأساس القانوني
    successProbability += (legalBasis - 50) * 0.4

    // تعديل بناءً على نوع القضية
    switch (caseType) {
      case "إخلاء":
        successProbability += 10 // قضايا الإخلاء عادة ما تكون واضحة
        break
      case "تعويض":
        successProbability -= 5 // قضايا التعويض تحتاج إثبات أكثر
        break
      case "عمالي":
        successProbability += 5 // القانون يميل لحماية العمال
        break
    }

    successProbability = Math.max(5, Math.min(95, successProbability))

    let expectedOutcome = ""
    let reasoning = ""

    if (successProbability >= 80) {
      expectedOutcome = "حكم لصالح المدعي مع التعويض الكامل"
      reasoning = "قوة الأدلة والأساس القانوني تدعم موقف المدعي بشكل قوي"
    } else if (successProbability >= 60) {
      expectedOutcome = "حكم لصالح المدعي مع تعويض جزئي"
      reasoning = "الأدلة والأساس القانوني جيدان ولكن قد تكون هناك بعض التحديات"
    } else if (successProbability >= 40) {
      expectedOutcome = "نتيجة غير مؤكدة - قد تحتاج لتسوية"
      reasoning = "القضية متوازنة وقد تستفيد من التسوية الودية"
    } else {
      expectedOutcome = "صعوبة في الحصول على حكم مؤيد"
      reasoning = "ضعف في الأدلة أو الأساس القانوني يجعل النجاح صعباً"
    }

    return {
      successProbability: Math.round(successProbability),
      expectedOutcome,
      reasoning,
    }
  }

  static generateLegalRecommendations(
    caseType: string,
    strengths: string[],
    weaknesses: string[],
  ): {
    immediate: string[]
    strategic: string[]
    settlement: boolean
  } {
    const immediate: string[] = []
    const strategic: string[] = []
    let settlement = false

    // توصيات عامة
    immediate.push("جمع وتنظيم جميع المستندات ذات الصلة")
    immediate.push("التأكد من صحة وسلامة الأدلة")

    // توصيات بناءً على نوع القضية
    switch (caseType) {
      case "إخلاء":
        immediate.push("التأكد من صحة الإنذار العدلي")
        immediate.push("إعداد قائمة بالأضرار إن وجدت")
        strategic.push("النظر في إمكانية التسوية لتوفير الوقت")
        strategic.push("التحضير لإجراءات التنفيذ")
        settlement = true
        break

      case "تعويض":
        immediate.push("تقدير قيمة الأضرار بدقة")
        immediate.push("الحصول على تقارير خبراء")
        strategic.push("جمع أدلة إضافية على الضرر")
        strategic.push("دراسة السوابق القضائية المشابهة")
        break

      case "عمالي":
        immediate.push("مراجعة عقد العمل والأنظمة الداخلية")
        immediate.push("توثيق جميع المراسلات مع صاحب العمل")
        strategic.push("التواصل مع نقابة العمال إن أمكن")
        strategic.push("النظر في الحلول البديلة")
        settlement = true
        break
    }

    // توصيات بناءً على نقاط القوة والضعف
    if (strengths.length > weaknesses.length) {
      strategic.push("الاستفادة من نقاط القوة في المرافعة")
      strategic.push("التركيز على الأدلة القوية")
    } else {
      immediate.push("معالجة نقاط الضعف قبل الجلسة")
      strategic.push("البحث عن أدلة إضافية")
      settlement = true
    }

    return {
      immediate,
      strategic,
      settlement,
    }
  }

  static calculateLegalStrength(
    evidence: any[],
    legalBasis: any[],
  ): {
    evidenceScore: number
    legalBasisScore: number
    overallScore: number
  } {
    // حساب قوة الأدلة
    let evidenceScore = 0
    evidence.forEach((item) => {
      switch (item.strength) {
        case "strong":
          evidenceScore += 25
          break
        case "medium":
          evidenceScore += 15
          break
        case "weak":
          evidenceScore += 5
          break
      }
    })
    evidenceScore = Math.min(100, evidenceScore)

    // حساب قوة الأساس القانوني
    let legalBasisScore = 0
    legalBasis.forEach((item) => {
      legalBasisScore += item.relevance || 20
    })
    legalBasisScore = Math.min(100, legalBasisScore / legalBasis.length)

    // الدرجة الإجمالية
    const overallScore = Math.round(evidenceScore * 0.6 + legalBasisScore * 0.4)

    return {
      evidenceScore: Math.round(evidenceScore),
      legalBasisScore: Math.round(legalBasisScore),
      overallScore,
    }
  }
}
