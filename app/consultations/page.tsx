"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { consultationService, type Consultation } from "@/lib/consultation"
import { authService, type User } from "@/lib/auth"
import { MessageCircle, Plus, ArrowRight, Briefcase } from "lucide-react"

export default function ConsultationsHubPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [items, setItems] = useState<Consultation[]>([])
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    priority: "medium" as "low" | "medium" | "high" | "urgent",
  })

  useEffect(() => {
    const u = authService.getCurrentUser()
    setUser(u)
    const unsub = consultationService.subscribe(async () => {
      if (!u) return
      const list =
        u.type === "citizen"
          ? consultationService.getConsultations({ client_id: u.id })
          : consultationService.getConsultations({ lawyer_id: u.id })
      setItems(list)
    })
    // initial async fetch
    if (u) {
      void consultationService
        .getConsultationsAsync(u.type === "citizen" ? { client_id: u.id } : { lawyer_id: u.id })
        .then((set) => {
          const list =
            u.type === "citizen"
              ? consultationService.getConsultations({ client_id: u.id })
              : consultationService.getConsultations({ lawyer_id: u.id })
          setItems(list)
        })
        .catch(() => {})
    }
    return () => unsub()
  }, [])

  const canCreate = user?.type === "citizen"

  const filtered = useMemo(() => items, [items])

  function gotoRoleDashboard() {
    if (!user) return router.push("/")
    if (user.type === "citizen") router.push("/dashboard/citizen")
    else router.push("/dashboard/lawyer")
  }

  async function handleCreate() {
    if (!user) {
      toast.error("يرجى تسجيل الدخول")
      return
    }
    if (!form.title.trim() || !form.description.trim() || !form.category) {
      toast.error("يرجى ملء جميع الحقول المطلوبة")
      return
    }
    setCreating(true)
    try {
      await consultationService.createConsultation({
        client_id: user.id,
        citizenName: user.name,
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        priority: form.priority,
      })
      toast.success("تم إنشاء الاستشارة")
      setForm({ title: "", description: "", category: "", priority: "medium" })
    } catch (e: any) {
      toast.error(e?.message || "فشل إنشاء الاستشارة")
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">لوحة الاستشارات</h1>
            <p className="text-gray-600 text-sm">
              عرض وإنشاء ومتابعة الاستشارات.{" "}
              {user ? `مرحباً ${user.name}! دورك: ${user.type === "citizen" ? "مواطن" : "محامي"}` : "يرجى تسجيل الدخول."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push("/")}>
              الرئيسية
            </Button>
            <Button onClick={gotoRoleDashboard} disabled={!user}>
              انتقل إلى لوحة {user?.type === "citizen" ? "المواطن" : "المحامي"}
              <ArrowRight className="h-4 w-4 mr-1" />
            </Button>
          </div>
        </header>

        {canCreate && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Plus className="h-4 w-4" />
                إنشاء استشارة جديدة
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">العنوان</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="مثال: نزاع عقد إيجار"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">التصنيف</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    {consultationService.getConsultationCategories().map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                    <SelectItem value="أخرى">أخرى</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">الوصف</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="اشرح التفاصيل…"
                  className="min-h-[100px]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">الأولوية</Label>
                <Select
                  value={form.priority}
                  onValueChange={(v: "low" | "medium" | "high" | "urgent") => setForm({ ...form, priority: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">منخفضة</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="high">عالية</SelectItem>
                    <SelectItem value="urgent">عاجلة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={handleCreate} disabled={creating}>
                  {creating ? "جاري الإنشاء…" : "إنشاء"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              استشاراتي
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filtered.length === 0 ? (
              <div className="text-center text-gray-500 py-10">لا توجد استشارات بعد.</div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filtered.map((c) => (
                  <div key={c.id} className="p-4 border rounded-lg bg-white">
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold">{c.title}</h3>
                      <div className="flex gap-2">
                        <Badge variant="outline">{c.category}</Badge>
                        <Badge
                          variant="default"
                          className={
                            c.priority === "عاجل"
                              ? "bg-red-600"
                              : c.priority === "عالي"
                                ? "bg-orange-600"
                                : c.priority === "متوسط"
                                  ? "bg-yellow-600"
                                  : "bg-green-600"
                          }
                        >
                          {c.priority}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{c.description}</p>
                    <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-3 w-3" />
                        {c.lawyerName || "في انتظار محامي"}
                      </span>
                      <span>{c.updatedAt.toLocaleDateString("ar-SA")}</span>
                    </div>
                    <div className="mt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (!user) return
                          if (user.type === "citizen") router.push("/dashboard/citizen")
                          else router.push("/dashboard/lawyer")
                        }}
                      >
                        فتح المحادثة
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
