"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { authService, type User as CitizenUser } from "@/lib/auth"
import { consultationService, type Consultation } from "@/lib/consultation"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Plus,
  MessageCircle,
  Clock,
  CheckCircle,
  Send,
  Home,
  LogOut,
  Calendar,
  Briefcase,
  FileText,
} from "lucide-react"

export default function CitizenDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<CitizenUser | null>(null)
  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [newConsultation, setNewConsultation] = useState({
    title: "",
    description: "",
    category: "",
    priority: "medium" as "low" | "medium" | "high",
  })

  useEffect(() => {
    const currentUser = authService.getCurrentUser()
    if (!currentUser || currentUser.type !== "citizen") {
      router.push("/")
      return
    }

    setUser(currentUser)

    const loadConsultations = async () => {
      try {
        const userConsultations = await consultationService.getConsultationsForUser(currentUser.id, "citizen")
        setConsultations(userConsultations)
      } catch (error) {
        console.error("Failed to load consultations:", error)
        toast.error("فشل في تحميل الاستشارات")
      }
    }

    loadConsultations()

    const unsubscribe = consultationService.subscribe(() => {
      loadConsultations()
    })

    return unsubscribe
  }, [router])

  async function handleCreateConsultation() {
    if (!user || !newConsultation.title.trim() || !newConsultation.description.trim() || !newConsultation.category) {
      toast.error("يرجى ملء جميع الحقول المطلوبة")
      return
    }

    setIsCreating(true)
    try {
      await consultationService.createConsultation({
        client_id: user.id,
        citizenName: user.name,
        title: newConsultation.title.trim(),
        description: newConsultation.description.trim(),
        category: newConsultation.category,
        priority: newConsultation.priority,
      })

      toast.success("تم إنشاء الاستشارة بنجاح")
      setIsCreateModalOpen(false)
      setNewConsultation({
        title: "",
        description: "",
        category: "",
        priority: "medium",
      })
    } catch (e: any) {
      const msg = (e?.message || "").toLowerCase()
      if (e?.status === 401 || msg.includes("غير مصرح") || msg.includes("unauth")) {
        toast.error("يرجى تسجيل الدخول للمتابعة")
      } else {
        toast.error(e?.message || "حدث خطأ أثناء إنشاء الاستشارة")
      }
    } finally {
      setIsCreating(false)
    }
  }

  const handleSendMessage = async () => {
    if (!selectedConsultation || !user || !newMessage.trim()) return

    try {
      const success = await consultationService.sendMessage(
        selectedConsultation.id,
        user.id,
        user.name,
        newMessage.trim()
      )

      if (success) {
        setNewMessage("")
        const updated = await consultationService.getConsultationById(selectedConsultation.id)
        if (updated) {
          setSelectedConsultation(updated)
        }
        toast.success("تم إرسال الرسالة بنجاح")
      } else {
        toast.error("فشل في إرسال الرسالة")
      }
    } catch (error) {
      console.error("Error sending message:", error)
      toast.error("حدث خطأ أثناء إرسال الرسالة")
    }
  }

  const handleSelectConsultation = async (consultation: Consultation) => {
    setIsLoadingMessages(true)
    try {
      const updatedConsultation = await consultationService.getConsultationById(consultation.id)
      setSelectedConsultation(updatedConsultation)
      
      if (user) {
        await consultationService.markMessagesAsRead(consultation.id, user.id)
      }
    } catch (error) {
      console.error("Failed to load consultation details:", error)
      toast.error("فشل في تحميل تفاصيل الاستشارة")
    } finally {
      setIsLoadingMessages(false)
    }
  }

  const handleLogout = () => {
    authService.logout()
    router.push("/")
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "جديد":
        return <Badge variant="secondary">في الانتظار</Badge>
      case "مقبول":
        return <Badge variant="default">مقبولة</Badge>
      case "قيد المراجعة":
        return <Badge variant="default" className="bg-blue-600">قيد المعالجة</Badge>
      case "مكتمل":
        return <Badge variant="default" className="bg-green-600">مكتملة</Badge>
      case "ملغي":
        return <Badge variant="destructive">ملغية</Badge>
      case "مرفوض":
        return <Badge variant="destructive">مرفوضة</Badge>
      default:
        return <Badge variant="outline">غير محدد</Badge>
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "عالي":
      case "high":
        return <Badge variant="destructive">عاجل</Badge>
      case "متوسط":
      case "medium":
        return <Badge variant="secondary">متوسط</Badge>
      case "منخفض":
      case "low":
        return <Badge variant="outline">منخفض</Badge>
      default:
        return <Badge variant="outline">غير محدد</Badge>
    }
  }

  const stats = {
    total: consultations.length,
    pending: consultations.filter((c) => c.status === "جديد").length,
    active: consultations.filter((c) => c.status === "قيد المراجعة" || c.status === "مقبول").length,
    completed: consultations.filter((c) => c.status === "مكتمل").length,
  }

  if (!user) {
    return <div className="flex justify-center items-center h-screen">جاري التحميل...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src="/placeholder.svg" />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-lg font-semibold">مرحباً، {user.name}</h1>
                <p className="text-sm text-gray-600">مواطن</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => router.push("/")} className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                الرئيسية
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50 bg-transparent"
              >
                <LogOut className="h-4 w-4" />
                تسجيل الخروج
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">إجمالي الاستشارات</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">في الانتظار</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.pending}</p>
                </div>
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">نشطة</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
                </div>
                <MessageCircle className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">مكتملة</p>
                  <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Button */}
        <div className="mb-8">
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 ml-2" />
                إنشاء استشارة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md" dir="rtl">
              <DialogHeader>
                <DialogTitle>إنشاء استشارة جديدة</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">عنوان الاستشارة</Label>
                  <Input
                    id="title"
                    placeholder="مثال: مشكلة في عقد العمل"
                    value={newConsultation.title}
                    onChange={(e) => setNewConsultation({ ...newConsultation, title: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">التصنيف</Label>
                  <Select
                    value={newConsultation.category}
                    onValueChange={(value) => setNewConsultation({ ...newConsultation, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر التصنيف" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="قانون العمل">قانون العمل</SelectItem>
                      <SelectItem value="الأحوال الشخصية">الأحوال الشخصية</SelectItem>
                      <SelectItem value="القانون المدني">القانون المدني</SelectItem>
                      <SelectItem value="القانون التجاري">القانون التجاري</SelectItem>
                      <SelectItem value="القانون الجنائي">القانون الجنائي</SelectItem>
                      <SelectItem value="القانون الإداري">القانون الإداري</SelectItem>
                      <SelectItem value="أخرى">أخرى</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">الأولوية</Label>
                  <Select
                    value={newConsultation.priority}
                    onValueChange={(value: "low" | "medium" | "high") =>
                      setNewConsultation({ ...newConsultation, priority: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">منخفضة</SelectItem>
                      <SelectItem value="medium">متوسطة</SelectItem>
                      <SelectItem value="high">عالية</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">وصف المشكلة</Label>
                  <Textarea
                    id="description"
                    placeholder="اشرح مشكلتك بالتفصيل..."
                    value={newConsultation.description}
                    onChange={(e) => setNewConsultation({ ...newConsultation, description: e.target.value })}
                    className="min-h-[100px]"
                  />
                </div>

                <Button onClick={handleCreateConsultation} className="w-full" disabled={isCreating}>
                  {isCreating ? "جاري الإنشاء..." : "إنشاء الاستشارة"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Consultations List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  استشاراتي
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[600px]">
                  <div className="space-y-2 p-4">
                    {consultations.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>لا توجد استشارات بعد</p>
                        <p className="text-sm">ابدأ بإنشاء استشارة جديدة</p>
                      </div>
                    ) : (
                      consultations.map((consultation) => (
                        <div
                          key={consultation.id}
                          className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                            selectedConsultation?.id === consultation.id
                              ? "bg-blue-50 border-blue-200"
                              : "bg-white hover:bg-gray-50"
                          }`}
                          onClick={() => handleSelectConsultation(consultation)}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-medium text-sm">{consultation.title}</h3>
                            {getStatusBadge(consultation.status)}
                          </div>
                          {consultation.lawyerName && (
                            <p className="text-xs text-gray-600 mb-2 flex items-center gap-1">
                              <Briefcase className="h-3 w-3" />
                              {consultation.lawyerName}
                            </p>
                          )}
                          <p className="text-xs text-gray-500 line-clamp-2 mb-2">{consultation.description}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {getPriorityBadge(consultation.priority)}
                              <Badge variant="outline" className="text-xs">
                                {consultation.category}
                              </Badge>
                            </div>
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(consultation.createdAt).toLocaleDateString("ar-SA")}
                            </span>
                          </div>
                          {consultation.messages.length > 0 && (
                            <div className="mt-2 pt-2 border-t">
                              <p className="text-xs text-gray-500">
                                آخر رسالة:{" "}
                                {consultation.messages[consultation.messages.length - 1].content.substring(0, 50)}...
                              </p>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2">
            {selectedConsultation ? (
              <Card className="h-[700px] flex flex-col">
                <CardHeader className="flex-shrink-0 border-b">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{selectedConsultation.title}</CardTitle>
                      <CardDescription>
                        {selectedConsultation.lawyerName ? (
                          <>
                            مع {selectedConsultation.lawyerName} • {selectedConsultation.category}
                          </>
                        ) : (
                          <>في انتظار محامي • {selectedConsultation.category}</>
                        )}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(selectedConsultation.status)}
                      {getPriorityBadge(selectedConsultation.priority)}
                    </div>
                  </div>
                </CardHeader>

                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Messages Container with proper scrolling */}
                  <ScrollArea className="flex-1 p-4 overflow-y-auto">
                    {isLoadingMessages ? (
                      <div className="flex justify-center items-center h-full">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Consultation Details */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">تفاصيل الاستشارة:</h4>
                          <p className="text-sm text-gray-700">{selectedConsultation.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(selectedConsultation.createdAt).toLocaleDateString("ar-SA")}
                            </span>
                            {selectedConsultation.status === "جديد" && (
                              <span className="text-orange-600">في انتظار قبول محامي</span>
                            )}
                          </div>
                        </div>

                        {/* Messages List with proper spacing */}
                        <div className="space-y-4 pb-4">
                          {selectedConsultation.messages.length > 0 ? (
                            selectedConsultation.messages.map((message) => (
                              <div
                                key={message.id}
                                className={`flex ${message.senderId === user?.id ? "justify-end" : "justify-start"}`}
                              >
                                <div
                                  className={`max-w-[80%] p-3 rounded-lg ${
                                    message.senderId === user?.id ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"
                                  }`}
                                >
                                  <p className="text-sm break-words whitespace-pre-wrap">{message.content}</p>
                                  <p
                                    className={`text-xs mt-1 ${
                                      message.senderId === user?.id ? "text-blue-100" : "text-gray-500"
                                    }`}
                                  >
                                    {new Date(message.timestamp).toLocaleTimeString("ar-SA", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-8 text-gray-500">
                              <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                              <p>لا توجد رسائل بعد</p>
                              {selectedConsultation.status === "جديد" && (
                                <p className="text-sm">سيتم إشعارك عند قبول الاستشارة</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </ScrollArea>

                  {/* Message Input Fixed at Bottom */}
                  {selectedConsultation.status !== "جديد" &&
                    selectedConsultation.status !== "مكتمل" &&
                    selectedConsultation.status !== "ملغي" && (
                      <div className="p-4 border-t">
                        <div className="flex gap-2">
                          <Textarea
                            placeholder="اكتب رسالتك هنا..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            className="flex-1 min-h-[60px] resize-none"
                            onKeyPress={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault()
                                handleSendMessage()
                              }
                            }}
                          />
                          <Button 
                            onClick={handleSendMessage} 
                            disabled={!newMessage.trim() || isLoadingMessages} 
                            className="self-end"
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                </div>
              </Card>
            ) : (
              <Card className="h-[700px] flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>اختر استشارة لعرض التفاصيل</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}