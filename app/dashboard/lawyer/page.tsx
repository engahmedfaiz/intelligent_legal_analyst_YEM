"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { authService, type User } from "@/lib/auth"
import { consultationService, type Consultation } from "@/lib/consultation"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  MessageCircle,
  Users,
  Clock,
  Star,
  TrendingUp,
  CheckCircle,
  Send,
  UserCheck,
  Calendar,
  DollarSign,
  Home,
  LogOut,
} from "lucide-react"
import Link from "next/link"

export default function LawyerDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [archivedIds, setArchivedIds] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [processingAcceptId, setProcessingAcceptId] = useState<string | null>(null)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [completingConsultation, setCompletingConsultation] = useState(false)

  const pollRef = useRef<number | null>(null)

  useEffect(() => {
    const currentUser = authService.getCurrentUser()
    if (!currentUser || currentUser.type !== "lawyer") {
      router.push("/")
      return
    }

    setUser(currentUser)
    setArchivedIds(consultationService.getArchivedIdsForUser(currentUser.id))
    void loadConsultations(currentUser)

    const unsubscribeAuth = authService.subscribe((state) => {
      if (!state.isAuthenticated) {
        router.push("/")
      }
    })

    return () => {
      unsubscribeAuth()
      if (pollRef.current !== null) {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
    }
  }, [router])

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [selectedConsultation?.messages])

  const loadConsultations = async (currentUser?: User | null) => {
    setLoading(true)
    try {
      const cu = currentUser ?? authService.getCurrentUser()
      const [availableConsultations, myConsultations] = await Promise.all([
        consultationService.getConsultations({ status: "جديد" }),
        cu ? consultationService.getConsultationsForUser(cu.id, "lawyer") : Promise.resolve([]),
      ])

      const allConsultations = [...availableConsultations, ...myConsultations]
        .filter((consultation, index, self) => index === self.findIndex((c) => c.id === consultation.id))
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

      const archivedSet = new Set(consultationService.getArchivedIdsForUser(cu?.id ?? ""))
      const visibleConsultations = allConsultations.filter((c) => !archivedSet.has(c.id))
      setConsultations(visibleConsultations)

      if (cu) {
        try {
          const count = await consultationService.getUnreadMessagesCount(cu.id)
          setUnreadCount(count)
        } catch (e) {
          console.warn("Failed to get unread count:", e)
          setUnreadCount(0)
        }
      }
    } catch (error) {
      console.error("Error loading consultations:", error)
      toast.error("حدث خطأ أثناء تحميل الاستشارات")
    } finally {
      setLoading(false)
    }
  }

  const handleAcceptConsultation = async (consultationId: string) => {
    if (!user) return
    if (processingAcceptId) return
    setProcessingAcceptId(consultationId)

    try {
      const lawyerName = user.name || "محامي"
      const success = await consultationService.acceptConsultation(consultationId, user.id, lawyerName)

      if (success) {
        toast.success("تم قبول الاستشارة بنجاح")
        const updatedConsultation = await consultationService.getConsultationById(consultationId)
        if (updatedConsultation) {
          setSelectedConsultation(updatedConsultation)
          await loadConsultations(user)
        }
      } else {
        toast.error("فشل في قبول الاستشارة")
      }
    } catch (error: any) {
      console.error("Error accepting consultation:", error)
      toast.error(error?.message || "حدث خطأ أثناء قبول الاستشارة")
    } finally {
      setProcessingAcceptId(null)
    }
  }

  const handleSendMessage = async () => {
    if (!selectedConsultation || !user) return
    const content = newMessage.trim()
    if (!content) return

    if (sendingMessage) return
    setSendingMessage(true)

    try {
      const success = await consultationService.sendMessage(
        selectedConsultation.id,
        user.id,
        user.name || "محامي",
        content,
      )

      if (success) {
        setNewMessage("")
        const updated = await consultationService.getConsultationById(selectedConsultation.id)
        if (updated) {
          setSelectedConsultation(updated)
          const count = await consultationService.getUnreadMessagesCount(user.id)
          setUnreadCount(count)
        }
      } else {
        toast.error("فشل في إرسال الرسالة")
      }
    } catch (error: any) {
      console.error("Error sending message:", error)
      toast.error(error?.message || "حدث خطأ أثناء إرسال الرسالة")
    } finally {
      setSendingMessage(false)
    }
  }

  const handleSelectConsultation = async (consultation: Consultation) => {
    setSelectedConsultation(consultation)
    if (user) {
      try {
        await consultationService.markMessagesAsRead(consultation.id, user.id)
        const count = await consultationService.getUnreadMessagesCount(user.id)
        setUnreadCount(count)
      } catch (e) {
        console.warn("Error marking messages as read:", e)
      }
    }
    try {
      const msgs = await consultationService.getMessages(consultation.id)
      setSelectedConsultation((prev) => (prev ? { ...prev, messages: msgs } : { ...consultation, messages: msgs }))
    } catch (e) {
      console.warn("Error getting messages:", e)
    }
  }

  useEffect(() => {
    if (!selectedConsultation) {
      if (pollRef.current !== null) {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
      return
    }

    async function refreshMessages() {
      try {
        if (!selectedConsultation) return
        const msgs = await consultationService.getMessages(selectedConsultation.id)
        setSelectedConsultation((prev) => (prev ? { ...prev, messages: msgs } : prev))
      } catch (e) {
        console.warn("Error refreshing messages:", e)
      }
    }

    void refreshMessages()
    pollRef.current = window.setInterval(refreshMessages, 3000)

    return () => {
      if (pollRef.current !== null) {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
    }
  }, [selectedConsultation])

  const handleCompleteConsultation = async (consultationId: string) => {
    if (!user) return
    setCompletingConsultation(true)

    try {
      const updated = await consultationService.updateConsultation(consultationId, {
        status: "مكتمل",
        updatedAt: new Date(),
      })

      if (updated) {
        toast.success("تم إكمال الاستشارة بنجاح")
        setSelectedConsultation(updated)
        await loadConsultations(user)
      }
    } catch (error: any) {
      console.error("Error completing consultation:", error)
      toast.error(error?.message || "فشل في إكمال الاستشارة")
    } finally {
      setCompletingConsultation(false)
    }
  }

  const handleLogout = () => {
    authService.logout()
    router.push("/")
  }

  const getStatusBadge = (status: string) => {
    const options = consultationService.getStatusOptions()
    const option = options.find((opt) => opt.value === status)

    if (!option) return <Badge variant="outline">غير محدد</Badge>

    return (
      <Badge
        variant="default"
        className={
          option.color === "blue"
            ? "bg-blue-600"
            : option.color === "yellow"
              ? "bg-yellow-600"
              : option.color === "green"
                ? "bg-green-600"
                : option.color === "red"
                  ? "bg-red-600"
                  : "bg-gray-600"
        }
      >
        {option.label}
      </Badge>
    )
  }

  const getPriorityBadge = (priority: string) => {
    const options = consultationService.getPriorityLevels()
    const option = options.find((opt) => opt.value === priority)

    if (!option) return <Badge variant="outline">غير محدد</Badge>

    return (
      <Badge
        variant="default"
        className={
          option.color === "green"
            ? "bg-green-600"
            : option.color === "yellow"
              ? "bg-yellow-600"
              : option.color === "orange"
                ? "bg-orange-600"
                : option.color === "red"
                  ? "bg-red-600"
                  : "bg-gray-600"
        }
      >
        {option.label}
      </Badge>
    )
  }

  const stats = {
    total: consultations.length,
    pending: consultations.filter((c) => c.status === "جديد").length,
    active: consultations.filter((c) => ["قيد المراجعة", "مقبول"].includes(c.status)).length,
    completed: consultations.filter((c) => c.status === "مكتمل").length,
    rating: user?.rating || 0,
  }

  if (!user) {
    return <div className="flex justify-center items-center h-screen">جاري التحميل...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user.avatar || "/placeholder.svg"} />
                <AvatarFallback>{user.name?.charAt(0) ?? "م"}</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-lg font-semibold">مرحباً، {user.name}</h1>
                <p className="text-sm text-gray-600">{user.specialization}</p>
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">إجمالي الاستشارات</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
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
                <TrendingUp className="h-8 w-8 text-blue-600" />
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

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">التقييم</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.rating.toFixed(1)}</p>
                </div>
                <Star className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5" />
                    الاستشارات
                    {unreadCount > 0 && (
                      <Badge variant="destructive" className="ml-2">
                        {unreadCount}
                      </Badge>
                    )}
                  </CardTitle>
                  <Link href="/dashboard/lawyer/archive" className="text-sm text-blue-600 hover:underline">
                    الأرشيف
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                  </div>
                ) : (
                  <ScrollArea className="h-[600px]">
                    <div className="space-y-2 p-4">
                      {consultations.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <p>لا توجد استشارات متاحة</p>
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
                            <p className="text-xs text-gray-600 mb-2 flex items-center gap-1">
                              <UserCheck className="h-3 w-3" />
                              {consultation.citizenName}
                            </p>
                            <p className="text-xs text-gray-500 line-clamp-2 mb-2">{consultation.description}</p>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {getPriorityBadge(consultation.priority)}
                                <Badge variant="outline" className="text-xs">
                                  {consultation.category}
                                </Badge>
                              </div>
                              {consultation.status === "جديد" && (
                                <Button
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleAcceptConsultation(consultation.id)
                                  }}
                                  className="text-xs"
                                  disabled={processingAcceptId === consultation.id}
                                >
                                  <UserCheck className="h-3 w-3 ml-1" />
                                  {processingAcceptId === consultation.id ? "جارٍ..." : "قبول"}
                                </Button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            {selectedConsultation ? (
              <Card className="h-[700px] flex flex-col">
                <CardHeader className="flex-shrink-0 border-b">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{selectedConsultation.title}</CardTitle>
                      <CardDescription>
                        مع {selectedConsultation.citizenName} • {selectedConsultation.category}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(selectedConsultation.status)}
                      {getPriorityBadge(selectedConsultation.priority)}
                    </div>
                  </div>
                </CardHeader>

                <div className="flex-1 flex flex-col overflow-hidden">
                  <ScrollArea className="flex-1 p-4 overflow-y-auto">
                    <div className="space-y-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-medium mb-2">تفاصيل الاستشارة:</h4>
                        <p className="text-sm text-gray-700">{selectedConsultation.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(selectedConsultation.createdAt).toLocaleDateString("ar-SA")}
                          </span>
                          {selectedConsultation.budget && (
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              {selectedConsultation.budget} ريال
                            </span>
                          )}
                        </div>
                      </div>

                      {selectedConsultation.messages && selectedConsultation.messages.length > 0 ? (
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
                              <div className="flex items-center gap-2 mb-1">
                                {message.senderId !== user?.id && (
                                  <span className="text-xs font-medium">{message.senderName}</span>
                                )}
                              </div>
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
                        <div className="text-center text-gray-500 py-8">
                          <p>لا توجد رسائل بعد</p>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>

                  {selectedConsultation?.status !== "مكتمل" && selectedConsultation?.status !== "مرفوض" && (
                    <div className="p-4 border-t">
                      <div className="flex gap-2">
                        <Textarea
                          placeholder="اكتب رسالتك هنا..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          className="flex-1 min-h-[60px] resize-none"
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault()
                              void handleSendMessage()
                            }
                          }}
                        />
                        <Button 
                          onClick={handleSendMessage} 
                          disabled={!newMessage.trim() || sendingMessage} 
                          className="self-end"
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="mt-2 flex justify-between">
                        <Button
                          variant="ghost"
                          onClick={() => {
                            if (user && selectedConsultation) {
                              consultationService.archiveConsultationForUser(selectedConsultation.id, user.id)
                              setArchivedIds(consultationService.getArchivedIdsForUser(user.id))
                              setConsultations((prev) => prev.filter((c) => c.id !== selectedConsultation.id))
                              setSelectedConsultation(null)
                              toast.success("تمت أرشفة المحادثة")
                            }
                          }}
                          className="text-gray-600 hover:bg-gray-100"
                        >
                          أرشفة المحادثة
                        </Button>

                        {selectedConsultation?.status === "مقبول" && (
                          <Button
                            variant="outline"
                            onClick={() => handleCompleteConsultation(selectedConsultation.id)}
                            disabled={completingConsultation}
                            className="text-green-600 border-green-200 hover:bg-green-50"
                          >
                            {completingConsultation ? "جارٍ الإنهاء..." : "إنهاء الاستشارة"}
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            ) : (
              <Card className="h-[700px] flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>اختر استشارة لبدء المحادثة</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}