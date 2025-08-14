"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import {
  Scale,
  FileText,
  MessageCircle,
  Upload,
  Search,
  BookOpen,
  CheckCircle,
  Star,
  ArrowRight,
  Eye,
  Brain,
  Zap,
  TrendingUp,
  Target,
  BarChart3,
  Plus,
  Minus,
  HelpCircle,
  Settings,
} from "lucide-react"
import { LoginModal } from "@/components/login-modal"
import { authService, type User } from "@/lib/auth"
import { useRouter } from "next/navigation"
import type { EnhancedAnalysisResult } from "@/lib/enhanced-analysis-service"

export default function HomePage() {
  const router = useRouter()
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)

  // Document analysis states
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [analysisDescription, setAnalysisDescription] = useState("")
  const [analysisType, setAnalysisType] = useState<"document" | "description" | "both">("document")
  const [analysisLevel, setAnalysisLevel] = useState<"basic" | "comprehensive" | "expert">("comprehensive")

  // Custom analysis options
  const [focusAreas, setFocusAreas] = useState<string[]>([])
  const [specificQuestions, setSpecificQuestions] = useState<string[]>([])
  const [newQuestion, setNewQuestion] = useState("")

  // Results and UI states
  const [analysisResult, setAnalysisResult] = useState<EnhancedAnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])

  // Available focus areas
  const availableFocusAreas = [
    "الأدلة والوثائق",
    "الإجراءات القانونية",
    "التكاليف والرسوم",
    "المخاطر والتحديات",
    "الفرص والمزايا",
    "السوابق القضائية",
    "التوقيت والمدة",
    "الاستراتيجية القانونية",
  ]

  useEffect(() => {
    const authState = authService.getAuthState()
    setUser(authState.user)

    const unsubscribe = authService.subscribe((state) => {
      setUser(state.user)
      if (state.isAuthenticated && state.user) {
        if (state.user.type === "lawyer") {
          router.push("/dashboard/lawyer")
        } else {
          router.push("/dashboard/citizen")
        }
      }
    })

    return unsubscribe
  }, [router])

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // التحقق من حجم الملف (10MB كحد أقصى)
      if (file.size > 10 * 1024 * 1024) {
        toast.error("حجم الملف كبير جداً. الحد الأقصى 10MB")
        return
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
        toast.error("نوع الملف غير مدعوم. يرجى اختيار PDF، Word، صورة، أو ملف نصي")
        return
      }

      setSelectedFile(file)
      toast.success(`تم اختيار الملف: ${file.name}`)
    }
  }

  const addFocusArea = (area: string) => {
    if (!focusAreas.includes(area)) {
      setFocusAreas([...focusAreas, area])
    }
  }

  const removeFocusArea = (area: string) => {
    setFocusAreas(focusAreas.filter((a) => a !== area))
  }

  const addQuestion = () => {
    if (newQuestion.trim() && !specificQuestions.includes(newQuestion.trim())) {
      setSpecificQuestions([...specificQuestions, newQuestion.trim()])
      setNewQuestion("")
    }
  }

  const removeQuestion = (question: string) => {
    setSpecificQuestions(specificQuestions.filter((q) => q !== question))
  }

  const simulateProgress = (callback: () => void) => {
    setAnalysisProgress(0)
    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval)
          callback()
          return 100
        }
        return prev + Math.random() * 10
      })
    }, 800)
  }

  const handleEnhancedAnalysis = async () => {
    if (!user) {
      toast.error("يرجى تسجيل الدخول أولاً")
      setIsLoginModalOpen(true)
      return
    }

    // التحقق من المتطلبات حسب نوع التحليل
    if (analysisType === "document" && !selectedFile) {
      toast.error("يرجى اختيار ملف للتحليل")
      return
    }

    if (analysisType === "description" && !analysisDescription.trim()) {
      toast.error("يرجى إدخال وصف للحالة القانونية")
      return
    }

    if (analysisType === "both" && (!selectedFile || !analysisDescription.trim())) {
      toast.error("يرجى اختيار ملف وإدخال وصف للتحليل المختلط")
      return
    }

    setIsAnalyzing(true)
    setAnalysisResult(null)

    try {
      // محاكاة التقدم
      simulateProgress(async () => {
        try {
          // إعداد البيانات للإرسال
          const formData = new FormData()

          if (selectedFile) {
            formData.append("file", selectedFile)
          }

          if (analysisDescription.trim()) {
            formData.append("description", analysisDescription.trim())
          }

          formData.append("type", analysisType)
          formData.append("analysisType", analysisLevel)
          formData.append("userId", user.id)
          formData.append("focusAreas", JSON.stringify(focusAreas))
          formData.append("specificQuestions", JSON.stringify(specificQuestions))

          const response = await fetch("/api/enhanced-analyze", {
            method: "POST",
            body: formData,
          })

          if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.error || "فشل في التحليل المحسن")
          }

          const data = await response.json()

          if (data.success && data.analysis) {
            setAnalysisResult(data.analysis)
            toast.success("تم إكمال التحليل المحسن بنجاح!")
          } else {
            throw new Error(data.error || "فشل في التحليل المحسن")
          }
        } catch (error) {
          console.error("خطأ في التحليل:", error)
          toast.error(error instanceof Error ? error.message : "حدث خطأ في التحليل المحسن")
        } finally {
          setIsAnalyzing(false)
          setAnalysisProgress(0)
        }
      })
    } catch (error) {
      console.error("خطأ في التحليل المحسن:", error)
      toast.error("حدث خطأ في التحليل المحسن")
      setIsAnalyzing(false)
      setAnalysisProgress(0)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error("يرجى إدخال كلمة البحث")
      return
    }

    try {
      const response = await fetch("/api/search-precedents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          keywords: searchQuery.split(" ").filter((word) => word.length > 2),
          limit: 5,
        }),
      })

      if (!response.ok) {
        throw new Error("فشل في البحث")
      }

      const data = await response.json()

      if (data.success) {
        setSearchResults(
          data.cases.map((precedentCase: any) => ({
            title: precedentCase.title,
            content: precedentCase.summary,
            type: precedentCase.category || "قانون",
            relevance: precedentCase.similarity,
            category: precedentCase.category || "عام",
            court: precedentCase.court,
            date: precedentCase.case_date,
            outcome: precedentCase.outcome,
          })),
        )
        toast.success(`تم العثور على ${data.cases.length} نتيجة`)
      } else {
        toast.error("لم يتم العثور على نتائج")
        setSearchResults([])
      }
    } catch (error) {
      console.error("خطأ في البحث:", error)
      toast.error("حدث خطأ في البحث")
      setSearchResults([])
    }
  }

  const getStrengthColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    if (score >= 40) return "text-orange-600"
    return "text-red-600"
  }

  const getStrengthLabel = (score: number) => {
    if (score >= 80) return "قوي جداً"
    if (score >= 60) return "قوي"
    if (score >= 40) return "متوسط"
    return "ضعيف"
  }

  const getQualityColor = (score: number) => {
    if (score >= 80) return "bg-green-500"
    if (score >= 60) return "bg-yellow-500"
    if (score >= 40) return "bg-orange-500"
    return "bg-red-500"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Scale className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">النظام القانوني الذكي المحسن</h1>
                <p className="text-xs text-gray-600">مساعدك القانوني المدعوم بالذكاء الاصطناعي</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-700">مرحباً، {user.name}</span>
                  <Button
                    onClick={() => {
                      if (user.type === "lawyer") {
                        router.push("/dashboard/lawyer")
                      } else {
                        router.push("/dashboard/citizen")
                      }
                    }}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    لوحة التحكم
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => authService.logout()}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    تسجيل الخروج
                  </Button>
                </div>
              ) : (
                <Button onClick={() => setIsLoginModalOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                  تسجيل الدخول
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-100 p-4 rounded-full">
              <Brain className="h-12 w-12 text-blue-600" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            محلل قانوني ذكي
            <span className="text-blue-600"> محسن ومتطور</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            نظام متطور لتحليل المستندات القانونية والأوصاف النصية بدقة عالية، مع إمكانية التحليل المختلط والأسئلة
            المخصصة
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3"
              onClick={() => setIsLoginModalOpen(true)}
            >
              <Zap className="mr-2 h-5 w-5" />
              ابدأ التحليل المحسن
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-3 bg-transparent">
              <BookOpen className="mr-2 h-5 w-5" />
              تعرف على المزيد
            </Button>
          </div>
        </div>
      </section>

      {/* Enhanced Features Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">مميزات التحليل المحسن الجديدة</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              تحليل شامل مع خيارات متقدمة للحصول على نتائج مخصصة حسب احتياجاتك
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="text-center">
                <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Settings className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg">تحليل مخصص</CardTitle>
                <CardDescription className="text-sm">
                  اختر نوع التحليل: مستند فقط، وصف نصي، أو تحليل مختلط
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="text-center">
                <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <HelpCircle className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-lg">أسئلة محددة</CardTitle>
                <CardDescription className="text-sm">أضف أسئلة محددة للحصول على إجابات مفصلة حول قضيتك</CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="text-center">
                <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Target className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="text-lg">مجالات التركيز</CardTitle>
                <CardDescription className="text-sm">حدد المجالات التي تريد التركيز عليها في التحليل</CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="text-center">
                <div className="bg-orange-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle className="text-lg">تقييم الجودة</CardTitle>
                <CardDescription className="text-sm">تقييم شامل لجودة التحليل والنتائج</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Enhanced Interactive Demo Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">جرب المحلل المحسن الآن</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">اختر طريقة التحليل المناسبة لك واحصل على نتائج مخصصة</p>
          </div>

          <Tabs defaultValue="enhanced-analysis" className="max-w-6xl mx-auto">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="enhanced-analysis" className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                التحليل المحسن
              </TabsTrigger>
              <TabsTrigger value="search" className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                البحث في السوابق القضائية
              </TabsTrigger>
            </TabsList>

            <TabsContent value="enhanced-analysis">
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-blue-600" />
                    المحلل القانوني المحسن
                  </CardTitle>
                  <CardDescription>اختر نوع التحليل المناسب وخصص الخيارات حسب احتياجاتك</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* نوع التحليل */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">نوع التحليل</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card
                        className={`cursor-pointer transition-all ${analysisType === "document" ? "ring-2 ring-blue-500 bg-blue-50" : "hover:bg-gray-50"}`}
                        onClick={() => setAnalysisType("document")}
                      >
                        <CardContent className="p-4 text-center">
                          <FileText className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                          <h4 className="font-medium">تحليل المستند</h4>
                          <p className="text-sm text-gray-600">تحليل ملف PDF، Word، أو صورة</p>
                        </CardContent>
                      </Card>

                      <Card
                        className={`cursor-pointer transition-all ${analysisType === "description" ? "ring-2 ring-blue-500 bg-blue-50" : "hover:bg-gray-50"}`}
                        onClick={() => setAnalysisType("description")}
                      >
                        <CardContent className="p-4 text-center">
                          <MessageCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
                          <h4 className="font-medium">وصف نصي</h4>
                          <p className="text-sm text-gray-600">اكتب وصف لحالتك القانونية</p>
                        </CardContent>
                      </Card>

                      <Card
                        className={`cursor-pointer transition-all ${analysisType === "both" ? "ring-2 ring-blue-500 bg-blue-50" : "hover:bg-gray-50"}`}
                        onClick={() => setAnalysisType("both")}
                      >
                        <CardContent className="p-4 text-center">
                          <Brain className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                          <h4 className="font-medium">تحليل مختلط</h4>
                          <p className="text-sm text-gray-600">مستند + وصف نصي</p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  {/* رفع الملف */}
                  {(analysisType === "document" || analysisType === "both") && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">رفع المستند</h3>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <div className="space-y-2">
                          <p className="text-lg font-medium">اختر ملفاً للتحليل</p>
                          <p className="text-sm text-gray-500">PDF, Word, صورة، أو ملف نصي (حتى 10MB)</p>
                        </div>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,image/*,.txt"
                          onChange={handleFileUpload}
                          className="hidden"
                          id="file-upload-enhanced"
                        />
                        <label htmlFor="file-upload-enhanced">
                          <Button className="mt-4" asChild>
                            <span>اختيار ملف</span>
                          </Button>
                        </label>
                      </div>

                      {selectedFile && (
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-blue-600" />
                            <div>
                              <p className="font-medium">{selectedFile.name}</p>
                              <p className="text-sm text-gray-500">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB - {selectedFile.type}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* الوصف النصي */}
                  {(analysisType === "description" || analysisType === "both") && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">وصف الحالة القانونية</h3>
                      <Textarea
                        placeholder="اكتب وصفاً مفصلاً لحالتك القانونية، المشكلة، الأطراف المعنية، والظروف المحيطة..."
                        value={analysisDescription}
                        onChange={(e) => setAnalysisDescription(e.target.value)}
                        rows={6}
                        maxLength={5000}
                        className="resize-none"
                      />
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>اكتب وصفاً مفصلاً للحصول على تحليل أفضل</span>
                        <span>{analysisDescription.length}/5000</span>
                      </div>
                    </div>
                  )}

                  {/* مستوى التحليل */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">مستوى التحليل</h3>
                    <Select
                      value={analysisLevel}
                      onValueChange={(value: "basic" | "comprehensive" | "expert") => setAnalysisLevel(value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">أساسي - تحليل سريع</SelectItem>
                        <SelectItem value="comprehensive">شامل - تحليل مفصل (موصى به)</SelectItem>
                        <SelectItem value="expert">خبير - تحليل متقدم جداً</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* مجالات التركيز */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">مجالات التركيز (اختياري)</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {availableFocusAreas.map((area) => (
                        <div key={area} className="flex items-center space-x-2 space-x-reverse">
                          <Checkbox
                            id={area}
                            checked={focusAreas.includes(area)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                addFocusArea(area)
                              } else {
                                removeFocusArea(area)
                              }
                            }}
                          />
                          <label htmlFor={area} className="text-sm cursor-pointer">
                            {area}
                          </label>
                        </div>
                      ))}
                    </div>
                    {focusAreas.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {focusAreas.map((area) => (
                          <Badge key={area} variant="secondary" className="flex items-center gap-1">
                            {area}
                            <button onClick={() => removeFocusArea(area)} className="ml-1">
                              <Minus className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* الأسئلة المحددة */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">أسئلة محددة (اختياري)</h3>
                    <div className="flex gap-2">
                      <Input
                        placeholder="مثال: ما هي احتمالية نجاح قضيتي؟"
                        value={newQuestion}
                        onChange={(e) => setNewQuestion(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && addQuestion()}
                      />
                      <Button onClick={addQuestion} disabled={!newQuestion.trim()}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    {specificQuestions.length > 0 && (
                      <div className="space-y-2">
                        {specificQuestions.map((question, index) => (
                          <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                            <span className="text-sm">{question}</span>
                            <button onClick={() => removeQuestion(question)}>
                              <Minus className="h-4 w-4 text-red-500" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* زر التحليل */}
                  <div className="pt-6">
                    <Button
                      onClick={handleEnhancedAnalysis}
                      disabled={isAnalyzing}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-3"
                    >
                      {isAnalyzing ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          جاري التحليل المحسن...
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Brain className="h-5 w-5" />
                          بدء التحليل المحسن
                        </div>
                      )}
                    </Button>
                  </div>

                  {/* شريط التقدم */}
                  {isAnalyzing && (
                    <div className="bg-blue-50 p-6 rounded-lg">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                        <span className="font-medium text-blue-800">جاري التحليل المحسن...</span>
                      </div>
                      <Progress value={analysisProgress} className="mb-2" />
                      <p className="text-sm text-blue-600">
                        {analysisProgress < 30 && "استخراج وتحليل المحتوى..."}
                        {analysisProgress >= 30 && analysisProgress < 60 && "تطبيق التحليل المخصص..."}
                        {analysisProgress >= 60 && analysisProgress < 90 && "الإجابة على الأسئلة المحددة..."}
                        {analysisProgress >= 90 && "إنهاء التحليل وإعداد التقرير المحسن..."}
                      </p>
                    </div>
                  )}

                  {/* عرض النتائج المحسنة */}
                  {analysisResult && (
                    <div className="space-y-6 mt-8">
                      {/* معلومات التحليل */}
                      <Card className="border-blue-200 bg-blue-50">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-blue-800">
                            <Eye className="h-5 w-5" />
                            معلومات التحليل
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center">
                              <div className="text-2xl font-bold text-blue-600">
                                {analysisResult.analysisMethod === "document-only" && "مستند"}
                                {analysisResult.analysisMethod === "description-only" && "وصف"}
                                {analysisResult.analysisMethod === "hybrid" && "مختلط"}
                              </div>
                              <div className="text-sm text-gray-600">نوع التحليل</div>
                            </div>
                            <div className="text-center">
                              <div className="text-2xl font-bold text-green-600">
                                {analysisResult.qualityScore.overall}%
                              </div>
                              <div className="text-sm text-gray-600">جودة التحليل</div>
                            </div>
                            <div className="text-center">
                              <div className="text-2xl font-bold text-purple-600">
                                {analysisResult.customInsights.userQuestions.length}
                              </div>
                              <div className="text-sm text-gray-600">أسئلة مجابة</div>
                            </div>
                            <div className="text-center">
                              <div className="text-2xl font-bold text-orange-600">
                                {analysisResult.customInsights.focusAreaAnalysis.length}
                              </div>
                              <div className="text-sm text-gray-600">مجالات محللة</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* تقييم الجودة */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-blue-600" />
                            تقييم جودة التحليل
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div>
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium">الجودة الإجمالية</span>
                                <span className="text-sm font-bold">{analysisResult.qualityScore.overall}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${getQualityColor(analysisResult.qualityScore.overall)}`}
                                  style={{ width: `${analysisResult.qualityScore.overall}%` }}
                                ></div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-sm">جودة المستند</span>
                                  <span className="text-sm font-bold">
                                    {analysisResult.qualityScore.documentQuality}%
                                  </span>
                                </div>
                                <Progress value={analysisResult.qualityScore.documentQuality} className="h-2" />
                              </div>

                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-sm">عمق التحليل</span>
                                  <span className="text-sm font-bold">
                                    {analysisResult.qualityScore.analysisDepth}%
                                  </span>
                                </div>
                                <Progress value={analysisResult.qualityScore.analysisDepth} className="h-2" />
                              </div>

                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-sm">الصلة القانونية</span>
                                  <span className="text-sm font-bold">{analysisResult.qualityScore.relevance}%</span>
                                </div>
                                <Progress value={analysisResult.qualityScore.relevance} className="h-2" />
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* الإجابات على الأسئلة المحددة */}
                      {analysisResult.customInsights.userQuestions.length > 0 && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <HelpCircle className="h-5 w-5 text-green-600" />
                              إجابات الأسئلة المحددة
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              {analysisResult.customInsights.userQuestions.map((qa, index) => (
                                <div key={index} className="border border-gray-200 rounded-lg p-4">
                                  <div className="flex items-start justify-between mb-3">
                                    <h4 className="font-medium text-gray-900">{qa.question}</h4>
                                    <Badge
                                      variant={
                                        qa.confidence >= 80 ? "default" : qa.confidence >= 60 ? "secondary" : "outline"
                                      }
                                    >
                                      ثقة {qa.confidence}%
                                    </Badge>
                                  </div>
                                  <p className="text-gray-700 leading-relaxed">{qa.answer}</p>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* تحليل مجالات التركيز */}
                      {analysisResult.customInsights.focusAreaAnalysis.length > 0 && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Target className="h-5 w-5 text-purple-600" />
                              تحليل مجالات التركيز
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-6">
                              {analysisResult.customInsights.focusAreaAnalysis.map((area, index) => (
                                <div key={index} className="border border-gray-200 rounded-lg p-4">
                                  <h4 className="font-medium text-gray-900 mb-3">{area.area}</h4>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                      <h5 className="font-medium text-gray-700 mb-2">النتائج:</h5>
                                      <ul className="space-y-1">
                                        {area.findings.map((finding, fIndex) => (
                                          <li key={fIndex} className="flex items-start gap-2 text-sm">
                                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                            <span>{finding}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>

                                    <div>
                                      <h5 className="font-medium text-gray-700 mb-2">التوصيات:</h5>
                                      <ul className="space-y-1">
                                        {area.recommendations.map((rec, rIndex) => (
                                          <li key={rIndex} className="flex items-start gap-2 text-sm">
                                            <ArrowRight className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                            <span>{rec}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* باقي النتائج الأساسية */}
                      {/* ملخص تنفيذي */}
                      <Card className="border-green-200 bg-green-50">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-green-800">
                            <CheckCircle className="h-5 w-5" />
                            الملخص التنفيذي
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="prose prose-sm max-w-none text-green-700">
                            <p className="whitespace-pre-wrap">{analysisResult.executiveSummary}</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* تقييم القوة القانونية */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-blue-600" />
                            تقييم القوة القانونية
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-sm font-medium">التقييم الإجمالي</span>
                                  <span
                                    className={`text-sm font-bold ${getStrengthColor(analysisResult.legalStrength.overallScore)}`}
                                  >
                                    {analysisResult.legalStrength.overallScore}% -{" "}
                                    {getStrengthLabel(analysisResult.legalStrength.overallScore)}
                                  </span>
                                </div>
                                <Progress value={analysisResult.legalStrength.overallScore} className="h-2" />
                              </div>

                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-sm font-medium">قوة موقف المدعي</span>
                                  <span className="text-sm font-bold">
                                    {analysisResult.legalStrength.plaintiffStrength}%
                                  </span>
                                </div>
                                <Progress value={analysisResult.legalStrength.plaintiffStrength} className="h-2" />
                              </div>

                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-sm font-medium">جودة الأدلة</span>
                                  <span className="text-sm font-bold">
                                    {analysisResult.legalStrength.evidenceQuality}%
                                  </span>
                                </div>
                                <Progress value={analysisResult.legalStrength.evidenceQuality} className="h-2" />
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-sm font-medium">قوة الأساس القانوني</span>
                                  <span className="text-sm font-bold">
                                    {analysisResult.legalStrength.legalBasisStrength}%
                                  </span>
                                </div>
                                <Progress value={analysisResult.legalStrength.legalBasisStrength} className="h-2" />
                              </div>

                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-sm font-medium">الامتثال الإجرائي</span>
                                  <span className="text-sm font-bold">
                                    {analysisResult.legalStrength.proceduralCompliance}%
                                  </span>
                                </div>
                                <Progress value={analysisResult.legalStrength.proceduralCompliance} className="h-2" />
                              </div>

                              <div className="bg-blue-50 p-4 rounded-lg">
                                <div className="flex items-center gap-2 mb-2">
                                  <TrendingUp className="h-4 w-4 text-blue-600" />
                                  <span className="font-medium text-blue-800">احتمالية النجاح</span>
                                </div>
                                <div className="text-2xl font-bold text-blue-600">
                                  {analysisResult.predictions.successProbability}%
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* باقي المكونات... */}
                      {/* يمكن إضافة باقي المكونات من النسخة الأصلية هنا */}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="search">
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>البحث في السوابق القضائية اليمنية</CardTitle>
                  <CardDescription>ابحث في قاعدة بيانات شاملة للقضايا والأحكام القضائية</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex gap-2">
                    <Input
                      placeholder="ابحث في السوابق القضائية... مثال: إخلاء عقار"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                      className="flex-1"
                    />
                    <Button onClick={handleSearch} className="bg-blue-600 hover:bg-blue-700">
                      <Search className="h-4 w-4" />
                    </Button>
                  </div>

                  {searchResults.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="font-semibold text-gray-900">نتائج البحث:</h3>
                      {searchResults.map((result, index) => (
                        <Card key={index} className="border border-gray-200">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-medium text-blue-600">{result.title}</h4>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">{result.type}</Badge>
                                <div className="flex items-center gap-1">
                                  <Star className="h-3 w-3 text-yellow-500 fill-current" />
                                  <span className="text-xs">{result.relevance}%</span>
                                </div>
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 mb-3">{result.content}</p>
                            <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                              <span>{result.court}</span>
                              <span>{result.date}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <Badge variant="secondary">{result.category}</Badge>
                              <div className="text-xs">
                                <span className="font-medium">النتيجة: </span>
                                <span className="text-green-600">{result.outcome}</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-white/20 p-4 rounded-full">
              <Scale className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="text-3xl font-bold mb-4">ابدأ رحلتك القانونية مع التحليل المحسن</h2>
          <p className="text-xl mb-8 opacity-90">
            انضم إلى آلاف المستخدمين الذين يثقون في نظامنا المحسن للحصول على تحليل قانوني مخصص ودقيق
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              variant="secondary"
              className="text-lg px-8 py-3"
              onClick={() => setIsLoginModalOpen(true)}
            >
              <Brain className="mr-2 h-5 w-5" />
              إنشاء حساب مجاني
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 py-3 bg-transparent border-white text-white hover:bg-white hover:text-blue-600"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              تواصل مع محامي
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-blue-600 p-2 rounded-lg">
                  <Scale className="h-5 w-5 text-white" />
                </div>
                <span className="font-bold">النظام القانوني الذكي المحسن</span>
              </div>
              <p className="text-gray-400 text-sm">
                محلل قانوني محسن مع خيارات تحليل متقدمة وأسئلة مخصصة ومجالات تركيز محددة
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">المميزات المحسنة</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>تحليل مختلط (مستند + وصف)</li>
                <li>أسئلة مخصصة</li>
                <li>مجالات تركيز محددة</li>
                <li>تقييم جودة شامل</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">الدعم</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>مركز المساعدة</li>
                <li>الأسئلة الشائعة</li>
                <li>تواصل معنا</li>
                <li>الدعم الفني</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">الشركة</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>من نحن</li>
                <li>سياسة الخصوصية</li>
                <li>شروط الاستخدام</li>
                <li>اتصل بنا</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 النظام القانوني الذكي المحسن. جميع الحقوق محفوظة.</p>
            <p className="mt-2">مدعوم بتحليل محسن وخيارات مخصصة للحصول على أفضل النتائج</p>
          </div>
        </div>
      </footer>

      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </div>
  )
}
