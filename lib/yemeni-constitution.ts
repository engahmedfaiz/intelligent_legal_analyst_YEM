export interface ConstitutionalArticle {
  number: number
  title: string
  text: string
  chapter: string
  keywords: string[]
}

export class YemeniConstitution {
  private static articles: ConstitutionalArticle[] = [
    {
      number: 1,
      title: "الجمهورية اليمنية",
      text: "الجمهورية اليمنية دولة عربية إسلامية مستقلة ذات سيادة، وحدتها لا تتجزأ، ولا يجوز التنازل عن أي جزء منها، والشعب اليمني جزء من الأمة العربية والإسلامية.",
      chapter: "الأسس السياسية للدولة",
      keywords: ["دولة", "سيادة", "وحدة", "عربية", "إسلامية"],
    },
    {
      number: 2,
      title: "الإسلام دين الدولة",
      text: "الإسلام دين الدولة، واللغة العربية لغتها الرسمية، والشريعة الإسلامية مصدر جميع التشريعات.",
      chapter: "الأسس السياسية للدولة",
      keywords: ["إسلام", "دين", "عربية", "شريعة", "تشريعات"],
    },
    {
      number: 6,
      title: "سيادة القانون",
      text: "الدولة ملتزمة بميثاق الأمم المتحدة والإعلان العالمي لحقوق الإنسان وميثاق جامعة الدول العربية والقانون الدولي المعترف به عموماً.",
      chapter: "الأسس السياسية للدولة",
      keywords: ["قانون دولي", "حقوق إنسان", "أمم متحدة", "جامعة عربية"],
    },
    {
      number: 33,
      title: "حق التقاضي",
      text: "حق التقاضي مكفول للجميع، والمحاكم مفتوحة لجميع المتقاضين، والدولة تكفل تقريب جهات القضاء من المتقاضين وسرعة الفصل في القضايا.",
      chapter: "الحقوق والحريات العامة",
      keywords: ["تقاضي", "محاكم", "قضاء", "عدالة", "حقوق"],
    },
    {
      number: 34,
      title: "المحاكمة العادلة",
      text: "المتهم بريء حتى تثبت إدانته في محاكمة قانونية عادلة تؤمن له فيها الضمانات الضرورية للدفاع عن نفسه، ولا يجوز محاكمة أي شخص إلا بحضور محام يدافع عنه.",
      chapter: "الحقوق والحريات العامة",
      keywords: ["محاكمة عادلة", "براءة", "دفاع", "محام", "ضمانات"],
    },
    {
      number: 35,
      title: "استقلال القضاء",
      text: "سيادة القانون أساس الحكم في الدولة، والقضاء مستقل، والمحاكم تحكم بالعدل، وتصدر أحكامها وفقاً للقانون.",
      chapter: "الحقوق والحريات العامة",
      keywords: ["سيادة القانون", "قضاء مستقل", "عدل", "أحكام"],
    },
    {
      number: 36,
      title: "حماية الملكية الخاصة",
      text: "الملكية الخاصة مصونة، ولا يجوز المساس بها إلا للمنفعة العامة ومقابل تعويض عادل وفقاً للقانون، ولا يجوز نزع الملكية إلا بحكم قضائي.",
      chapter: "الحقوق والحريات العامة",
      keywords: ["ملكية خاصة", "مصونة", "تعويض", "منفعة عامة", "نزع ملكية"],
    },
    {
      number: 37,
      title: "حرية التنقل والإقامة",
      text: "حرية التنقل من مكان إلى آخر داخل أراضي الجمهورية مكفولة لكل مواطن، ولا يجوز تقييدها إلا بحكم قضائي أو لأسباب تتعلق بالأمن القومي أو الصحة العامة.",
      chapter: "الحقوق والحريات العامة",
      keywords: ["حرية تنقل", "إقامة", "مواطن", "أمن قومي", "صحة عامة"],
    },
    {
      number: 41,
      title: "حق العمل",
      text: "العمل حق وشرف وضرورة لكل مواطن قادر عليه، والدولة تسعى لتوفير فرص العمل لكل قادر عليه وراغب فيه.",
      chapter: "الحقوق والحريات العامة",
      keywords: ["عمل", "حق", "شرف", "فرص عمل", "مواطن"],
    },
    {
      number: 42,
      title: "حق التعليم",
      text: "التعليم حق لكل مواطن، وهو واجب على الدولة، والتعليم الأساسي إلزامي، والدولة تكفل محو الأمية.",
      chapter: "الحقوق والحريات العامة",
      keywords: ["تعليم", "حق", "واجب", "إلزامي", "أمية"],
    },
    {
      number: 55,
      title: "حق الانتخاب",
      text: "حق الانتخاب والترشيح ينظمه القانون، ولكل مواطن بلغ الثامنة عشرة من عمره حق الانتخاب.",
      chapter: "الحقوق والحريات العامة",
      keywords: ["انتخاب", "ترشيح", "مواطن", "ثامنة عشرة"],
    },
    {
      number: 149,
      title: "المحكمة العليا",
      text: "المحكمة العليا هي أعلى هيئة قضائية في الجمهورية، وهي المرجع الأخير في تفسير القانون، وتختص بالرقابة على دستورية القوانين واللوائح.",
      chapter: "السلطة القضائية",
      keywords: ["محكمة عليا", "هيئة قضائية", "تفسير قانون", "دستورية", "رقابة"],
    },
    {
      number: 150,
      title: "تشكيل المحاكم",
      text: "تتكون السلطة القضائية من المحكمة العليا ومحاكم الاستئناف والمحاكم الابتدائية والمحاكم الجزئية وغيرها من المحاكم التي ينص عليها القانون.",
      chapter: "السلطة القضائية",
      keywords: ["سلطة قضائية", "محاكم", "استئناف", "ابتدائية", "جزئية"],
    },
  ]

  static getAllArticles(): ConstitutionalArticle[] {
    return this.articles
  }

  static getArticleByNumber(number: number): ConstitutionalArticle | null {
    return this.articles.find((article) => article.number === number) || null
  }

  static getArticlesByChapter(chapter: string): ConstitutionalArticle[] {
    return this.articles.filter((article) => article.chapter === chapter)
  }

  static searchArticles(query: string): ConstitutionalArticle[] {
    const queryWords = query.toLowerCase().split(/\s+/)
    const results: Array<{ article: ConstitutionalArticle; score: number }> = []

    this.articles.forEach((article) => {
      let score = 0

      queryWords.forEach((word) => {
        if (word.length > 2) {
          // البحث في العنوان
          if (article.title.toLowerCase().includes(word)) {
            score += 10
          }

          // البحث في النص
          if (article.text.toLowerCase().includes(word)) {
            score += 5
          }

          // البحث في الكلمات المفتاحية
          if (article.keywords.some((keyword) => keyword.toLowerCase().includes(word))) {
            score += 8
          }

          // البحث في الفصل
          if (article.chapter.toLowerCase().includes(word)) {
            score += 3
          }
        }
      })

      if (score > 0) {
        results.push({ article, score })
      }
    })

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((result) => result.article)
  }

  static getRelevantArticlesForCase(caseType: string): ConstitutionalArticle[] {
    const caseKeywords: { [key: string]: string[] } = {
      عقاري: ["ملكية", "تعويض", "نزع", "منفعة"],
      مدني: ["حقوق", "تقاضي", "عدالة", "قانون"],
      عمالي: ["عمل", "حق", "مواطن"],
      "أحوال شخصية": ["أسرة", "زواج", "طلاق"],
      تجاري: ["تجارة", "اقتصاد", "استثمار"],
      جنائي: ["محاكمة", "براءة", "دفاع", "عدالة"],
      إداري: ["دولة", "إدارة", "خدمات"],
      دستوري: ["دستور", "قانون", "حقوق"],
    }

    const keywords = caseKeywords[caseType] || ["حقوق", "قانون", "عدالة"]
    const relevantArticles: Array<{ article: ConstitutionalArticle; relevance: number }> = []

    this.articles.forEach((article) => {
      let relevance = 0

      keywords.forEach((keyword) => {
        if (article.keywords.some((k) => k.includes(keyword))) {
          relevance += 15
        }
        if (article.text.toLowerCase().includes(keyword)) {
          relevance += 10
        }
        if (article.title.toLowerCase().includes(keyword)) {
          relevance += 12
        }
      })

      if (relevance > 0) {
        relevantArticles.push({ article, relevance })
      }
    })

    return relevantArticles
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, 5)
      .map((result) => result.article)
  }

  static getArticlesForPropertyRights(): ConstitutionalArticle[] {
    return this.articles.filter(
      (article) =>
        article.keywords.some((keyword) => ["ملكية", "تعويض", "نزع"].includes(keyword)) || article.number === 36,
    )
  }

  static getArticlesForJusticeAndCourts(): ConstitutionalArticle[] {
    return this.articles.filter(
      (article) =>
        article.keywords.some((keyword) => ["تقاضي", "محاكم", "قضاء", "عدالة", "محاكمة"].includes(keyword)) ||
        [33, 34, 35, 149, 150].includes(article.number),
    )
  }

  static getArticlesForRightsAndFreedoms(): ConstitutionalArticle[] {
    return this.articles.filter((article) => article.chapter === "الحقوق والحريات العامة")
  }

  static analyzeConstitutionalSupport(
    caseType: string,
    caseDetails: string,
  ): {
    supportLevel: "strong" | "moderate" | "weak"
    relevantArticles: ConstitutionalArticle[]
    analysis: string
  } {
    const relevantArticles = this.getRelevantArticlesForCase(caseType)
    let supportLevel: "strong" | "moderate" | "weak" = "weak"
    let analysis = ""

    if (relevantArticles.length >= 3) {
      supportLevel = "strong"
      analysis = "القضية تتمتع بدعم دستوري قوي من خلال عدة مواد دستورية ذات صلة مباشرة."
    } else if (relevantArticles.length >= 2) {
      supportLevel = "moderate"
      analysis = "القضية تحظى بدعم دستوري متوسط مع وجود مواد دستورية مؤيدة."
    } else {
      supportLevel = "weak"
      analysis = "الدعم الدستوري للقضية محدود ويحتاج لتعزيز بأسس قانونية أخرى."
    }

    // تحليل خاص بالقضايا العقارية
    if (caseType === "عقاري" && caseDetails.includes("ملكية")) {
      supportLevel = "strong"
      analysis = "القضية تستند بقوة إلى المادة 36 من الدستور التي تحمي الملكية الخاصة وتمنع المساس بها."
    }

    return {
      supportLevel,
      relevantArticles,
      analysis,
    }
  }

  static formatArticleForDisplay(article: ConstitutionalArticle): string {
    return `المادة ${article.number}: ${article.title}\n"${article.text}"`
  }

  static getConstitutionalPrinciples(): { [key: string]: string[] } {
    return {
      "سيادة القانون": ["المادة 35: سيادة القانون أساس الحكم في الدولة"],
      "حماية الحقوق": ["المادة 33: حق التقاضي مكفول للجميع", "المادة 36: الملكية الخاصة مصونة"],
      العدالة: ["المادة 34: المتهم بريء حتى تثبت إدانته", "المادة 35: المحاكم تحكم بالعدل"],
      "استقلال القضاء": ["المادة 35: القضاء مستقل", "المادة 149: المحكمة العليا أعلى هيئة قضائية"],
      "الحريات العامة": ["المادة 37: حرية التنقل مكفولة", "المادة 41: العمل حق وشرف"],
    }
  }
}
