"use client"

export interface Consultation {
  id: string
  title: string
  description: string
  category: string
  priority: "منخفض" | "متوسط" | "عالي" | "عاجل"
  status: "جديد" | "قيد المراجعة" | "مقبول" | "مكتمل" | "مرفوض" | "ملغي"
  client_id: string
  citizenName: string
  lawyer_id?: string | null
  lawyerName?: string | null
  createdAt: Date
  updatedAt: Date
  acceptedAt?: Date | null
  budget?: number | null
  expectedDuration?: string | null
  attachments: string[]
  tags: string[]
  location?: string | null
  isUrgent: boolean
  rating?: number | null
  feedback?: string | null
  messages: Message[]
}

export interface Message {
  id: string
  consultationId: string
  senderId: string
  senderName: string
  senderType: "lawyer" | "citizen"
  content: string
  timestamp: Date
  isRead: boolean
  attachments?: string[]
  messageType: "text" | "file" | "image" | "voice"
}

export interface ConsultationStats {
  total: number
  active: number
  completed: number
  pending: number
  byCategory: Record<string, number>
  byPriority: Record<string, number>
  averageRating: number
  responseTime: number
}

type Listener = () => void

// ---------- Safe fetch helpers ----------
class HttpError extends Error {
  status: number
  retryAfterMs?: number
  constructor(message: string, status: number, retryAfterMs?: number) {
    super(message)
    this.name = "HttpError"
    this.status = status
    this.retryAfterMs = retryAfterMs
  }
}

async function readBodySafely(res: Response) {
  const ct = res.headers.get("content-type") || ""
  const isJson = ct.toLowerCase().includes("application/json")
  try {
    if (isJson) {
      const data = await res.json()
      return { isJson: true, data, text: "" }
    } else {
      const text = await res.text()
      return { isJson: false, data: null, text }
    }
  } catch {
    try {
      const text = await res.text()
      return { isJson: false, data: null, text }
    } catch {
      return { isJson: false, data: null, text: "" }
    }
  }
}

function parseRetryAfter(headerVal?: string | null): number | undefined {
  if (!headerVal) return undefined
  const num = Number(headerVal)
  if (!Number.isNaN(num)) return num * 1000
  const when = new Date(headerVal).getTime()
  if (!Number.isNaN(when)) {
    const ms = when - Date.now()
    return ms > 0 ? ms : undefined
  }
  return undefined
}

async function fetchJson(input: RequestInfo, init?: RequestInit) {
  const res = await fetch(input, init)
  const { isJson, data, text } = await readBodySafely(res)
  if (!res.ok) {
    const msg =
      (isJson ? (data as any)?.error || (data as any)?.message : undefined) ||
      (text ? text.slice(0, 200) : "") ||
      `HTTP ${res.status}`
    const retryAfterMs = parseRetryAfter(res.headers.get("retry-after"))
    throw new HttpError(msg, res.status, retryAfterMs)
  }
  if (isJson) return data
  return { success: true, data: text }
}

// ---------- Arabic/DB mapping helpers (عمليات تحويل قبل الإرسال إلى السيرفر) ----------
function mapPriorityToAr(val: string | undefined | null): Consultation["priority"] {
  const v = (val || "").toLowerCase()
  const map: Record<string, Consultation["priority"]> = {
    low: "منخفض",
    medium: "متوسط",
    high: "عالي",
    urgent: "عاجل",
    منخفض: "منخفض",
    متوسط: "متوسط",
    عالي: "عالي",
    عاجل: "عاجل",
  }
  return map[v] ?? "متوسط"
}

function mapStatusToAr(val: string | undefined | null): Consultation["status"] {
  const v = (val || "").toLowerCase()
  const map: Record<string, Consultation["status"]> = {
    pending: "جديد",
    active: "قيد المراجعة",
    accepted: "مقبول",
    completed: "مكتمل",
    cancelled: "ملغي",
    canceled: "ملغي",
    rejected: "مرفوض",
    جديد: "جديد",
    "قيد المراجعة": "قيد المراجعة",
    مقبول: "مقبول",
    مكتمل: "مكتمل",
    ملغي: "ملغي",
    مرفوض: "مرفوض",
  }
  return map[v] ?? "جديد"
}

// **جديدة**: تحويل من قيمة عربية/إنجليزية إلى القيمة المتوقعة في DB (إنجليزية)
function mapStatusToDb(val?: string | null): "pending" | "active" | "completed" | "cancelled" | undefined {
  if (!val) return undefined
  const v = val.toLowerCase()
  const m: Record<string, "pending" | "active" | "completed" | "cancelled"> = {
    pending: "pending",
    active: "active",
    accepted: "active",
    completed: "completed",
    cancelled: "cancelled",
    canceled: "cancelled",
    rejected: "cancelled",
    "قيد المراجعة": "active",
    "قيد-المراجعة": "active",
    "مقبول": "active",
    "مكتمل": "completed",
    "ملغي": "cancelled",
    "مرفوض": "cancelled",
    "جديد": "pending",
  }
  return m[v]
}

function mapPriorityToDb(val?: string | null): "low" | "medium" | "high" | "urgent" | undefined {
  if (!val) return undefined
  const v = val.toLowerCase()
  const m: Record<string, "low" | "medium" | "high" | "urgent"> = {
    low: "low",
    medium: "medium",
    high: "high",
    urgent: "urgent",
    منخفض: "low",
    متوسط: "medium",
    عالي: "high",
    عاجل: "urgent",
  }
  return m[v]
}

class ConsultationService {
  private listeners: Listener[] = []
  private pollInterval: any = null

  private getAuthHeader(): Record<string, string> {
    if (typeof window === "undefined") return {}
    const saved = localStorage.getItem("auth_state_v1")
    if (!saved) return {}
    try {
      const parsed = JSON.parse(saved)
      if (parsed?.accessToken) return { Authorization: `Bearer ${parsed.accessToken}` }
      return {}
    } catch {
      return {}
    }
  }

  private notify() {
    this.listeners.forEach((l) => l())
  }

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener)
    if (!this.pollInterval) {
      this.pollInterval = setInterval(() => this.notify(), 5000)
    }
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
      if (this.listeners.length === 0 && this.pollInterval) {
        clearInterval(this.pollInterval)
        this.pollInterval = null
      }
    }
  }

  // Create
  async createConsultation(data: {
    client_id: string
    citizenName: string
    title: string
    description: string
    category: string
    priority: "low" | "medium" | "high" | "urgent"
  }): Promise<Consultation> {
    const authHeader = this.getAuthHeader()
    if (!("Authorization" in authHeader)) {
      throw new HttpError("غير مصرح", 401)
    }
    const resData = await fetchJson("/api/consultations", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json", 
        ...authHeader 
      },
      body: JSON.stringify({
        title: data.title,
        description: data.description,
        priority: data.priority,
      }),
    })

    const created = this.mapConsultation(((resData as any)?.item ?? (resData as any)?.data ?? resData) as any)

    if (typeof window !== "undefined") {
      const key = "consultations_cache_v1"
      const cached = sessionStorage.getItem(key)
      let arr: Consultation[] = []
      if (cached) {
        try {
          arr = JSON.parse(cached).map(this.mapConsultation)
        } catch {}
      }
      sessionStorage.setItem(key, JSON.stringify([created, ...arr]))
    }

    this.notify()
    return created
  }

  // Update
  async updateConsultation(id: string, updates: Partial<Consultation>): Promise<Consultation> {
    // تحويل الحقول الحساسة قبل الإرسال
    const dbUpdates: Record<string, any> = this.toDbUpdates(updates)

    const resData = await fetchJson(`/api/consultations/${id}`, {
      method: "PATCH",
      headers: { 
        "Content-Type": "application/json", 
        ...this.getAuthHeader() 
      },
      body: JSON.stringify(dbUpdates),
    })

    const updated = this.mapConsultation(((resData as any)?.item ?? (resData as any)?.data ?? resData) as any)

    if (typeof window !== "undefined") {
      const key = "consultations_cache_v1"
      const cached = sessionStorage.getItem(key)
      if (cached) {
        try {
          const arr: Consultation[] = JSON.parse(cached).map(this.mapConsultation)
          const idx = arr.findIndex((c) => c.id === id)
          if (idx >= 0) {
            arr[idx] = updated
            sessionStorage.setItem(key, JSON.stringify(arr))
          }
        } catch {}
      }
    }

    this.notify()
    return updated
  }

  // Accept (used in LawyerDashboard)
  async acceptConsultation(consultationId: string, lawyer_id: string, lawyerName: string): Promise<boolean> {
    try {
      // نرسل القيمة العربية أو الإنجليزية — السيرفر أيضاً يملك ماب لتحويلها إن لزم
      // لكن هنا نرسل القيمة العربية "مقبول" لأن الواجهة تعرض العربية
      await fetchJson(`/api/consultations/${consultationId}`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json", 
          ...this.getAuthHeader() 
        },
        body: JSON.stringify({
          // نرسل status بالعربية، والـ API على السيرفر سيقوم بالـ mapping إلى DB value
          status: "مقبول",
          lawyer_id: lawyer_id,
          lawyer_name: lawyerName,
        }),
      })
      this.notify()
      return true
    } catch (e: any) {
      console.warn("Failed to accept consultation:", e?.message || e)
      return false
    }
  }

  // Delete
  async deleteConsultation(id: string): Promise<void> {
    await fetchJson(`/api/consultations/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeader(),
    })

    if (typeof window !== "undefined") {
      const key = "consultations_cache_v1"
      const cached = sessionStorage.getItem(key)
      if (cached) {
        try {
          const arr: Consultation[] = JSON.parse(cached).map(this.mapConsultation)
          sessionStorage.setItem(key, JSON.stringify(arr.filter((c) => c.id !== id)))
        } catch {}
      }
    }

    this.notify()
  }

  // Sync cached getter
  getConsultations(filters?: {
    status?: string
    category?: string
    client_id?: string
    lawyer_id?: string
    priority?: string
  }): Consultation[] {
    const key = "consultations_cache_v1"
    const cached = typeof window !== "undefined" ? sessionStorage.getItem(key) : null
    let list: Consultation[] = []
    if (cached) {
      try {
        const arr = JSON.parse(cached)
        list = arr.map(this.mapConsultation)
      } catch {}
    }
    if (filters?.client_id) list = list.filter((c) => c.client_id === filters.client_id)
    if (filters?.lawyer_id) list = list.filter((c) => c.lawyer_id === filters.lawyer_id)
    if (filters?.status) list = list.filter((c) => c.status === filters.status)
    if (filters?.category) list = list.filter((c) => c.category === filters.category)
    if (filters?.priority) list = list.filter((c) => c.priority === (filters.priority as any))
    return list
  }

  // Async fetch; safe JSON; update cache
  async getConsultationsAsync(filters?: {
    status?: string
    category?: string
    client_id?: string
    lawyer_id?: string
    priority?: string
  }): Promise<Consultation[]> {
    const params = new URLSearchParams()
    if (filters?.status) params.set("status", filters.status)
    if (filters?.category) params.set("category", filters.category)
  if (filters?.client_id) params.set("client_id", filters.client_id);
    if (filters?.lawyer_id) params.set("lawyer_id", filters.lawyer_id)
    if (filters?.priority) params.set("priority", filters.priority)

    let data: any
    try {
      data = await fetchJson(`/api/consultations?${params.toString()}`, {
        headers: this.getAuthHeader(),
      })
    } catch (e: any) {
      if (e instanceof HttpError && e.status === 429) {
        return this.getConsultations(filters)
      }
      console.warn("Failed to refresh consultations:", e?.message || e)
      const cached = this.getConsultations(filters)
      if (cached.length) return cached
      throw e
    }

    const itemsRaw = ((data as any)?.items ?? (data as any)?.data ?? data) as any[]
    const items: Consultation[] = (itemsRaw ?? []).map(this.mapConsultation)

    if (typeof window !== "undefined") {
      const key = "consultations_cache_v1"
      const cached = sessionStorage.getItem(key)
      if (cached) {
        try {
          const existing: Consultation[] = JSON.parse(cached).map(this.mapConsultation)
          const map = new Map(existing.map((c) => [c.id, c]))
          for (const it of items) map.set(it.id, it)
          sessionStorage.setItem(key, JSON.stringify(Array.from(map.values())))
        } catch {
          sessionStorage.setItem(key, JSON.stringify(items))
        }
      } else {
        sessionStorage.setItem(key, JSON.stringify(items))
      }
    }

    this.notify()
    return items
  }

  // Used by dashboards
  getConsultationsForUser(userId: string, userType: "citizen" | "lawyer"): Consultation[] {
    const cached = this.getConsultations()
    const filtered =
      userType === "citizen"
        ? cached.filter((c) => c.client_id === userId)
        : cached.filter((c) => c.lawyer_id === userId)

    void this.getConsultationsAsync(userType === "citizen" ? { client_id: userId } : { lawyer_id: userId }).catch(
      (e) => {
        console.warn("Failed to refresh consultations:", e?.message || e)
      },
    )

    return filtered
  }

  getConsultation(id: string): Consultation | null {
    const cached = this.getConsultations()
    const found = cached.find((c) => c.id === id)
    return found ?? null
  }

  async getConsultationById(id: string): Promise<Consultation | null> {
    let data: any
    try {
      data = await fetchJson(`/api/consultations/${id}`, { 
        headers: this.getAuthHeader() 
      })
    } catch (e: any) {
      if (e instanceof HttpError && e.status === 429) {
        return this.getConsultation(id)
      }
      throw e
    }
    const item = this.mapConsultation(((data as any)?.item ?? (data as any)?.data ?? data) as any)

    // Fetch messages and attach to item for a WhatsApp-like full thread
    try {
      const messages = await this.getMessages(id)
      item.messages = messages
    } catch {
      item.messages = []
    }

    if (typeof window !== "undefined") {
      const key = "consultations_cache_v1"
      const cached = sessionStorage.getItem(key)
      if (cached) {
        try {
          const arr: Consultation[] = JSON.parse(cached).map(this.mapConsultation)
          const idx = arr.findIndex((c) => c.id === id)
          if (idx >= 0) arr[idx] = item
          else arr.unshift(item)
          sessionStorage.setItem(key, JSON.stringify(arr))
        } catch {
          sessionStorage.setItem(key, JSON.stringify([item]))
        }
      } else {
        sessionStorage.setItem(key, JSON.stringify([item]))
      }
    }

    this.notify()
    return item
  }

  // Messaging
  async sendMessage(
    consultationId: string, 
    _senderId: string, 
    _senderName: string, 
    content: string
  ): Promise<boolean> {
    try {
      // NOTE: fetchJson either returns parsed payload or throws HttpError.
      // لذلك لا نفحص response.ok هنا — إذا لم يتم رمي استثناء فالمكالمة نجحت.
      await fetchJson(`/api/consultations/${consultationId}/messages`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          ...this.getAuthHeader() 
        },
        body: JSON.stringify({ content }),
      });

      this.notify();
      return true;
    } catch (e: unknown) {
      const error = e instanceof Error ? e.message : 'Unknown error';
      console.warn("Failed to send message:", error);
      return false;
    }
  }

  async getMessages(consultationId: string): Promise<Message[]> {
    let data: any
    try {
      data = await fetchJson(`/api/consultations/${consultationId}/messages`, {
        headers: this.getAuthHeader(),
      })
    } catch (e: any) {
      if (e instanceof HttpError && e.status === 429) return []
      throw e
    }
    const itemsRaw = ((data as any)?.items ?? (data as any)?.data ?? data) as any[]
    const mapped = (itemsRaw ?? []).map(this.mapMessage)
    mapped.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
    return mapped
  }

  async markMessagesAsRead(consultationId: string, _userId: string): Promise<void> {
    try {
      await fetchJson(`/api/consultations/${consultationId}/messages/read`, {
        method: "POST",
        headers: this.getAuthHeader(),
      })
    } catch (e: any) {
      console.warn("Failed to mark as read:", e?.message || e)
    }
  }

  async getUnreadMessagesCount(userId: string): Promise<number> {
    try {
      const data = await fetchJson(`/api/messages/unread-count?userId=${encodeURIComponent(userId)}`, {
        headers: this.getAuthHeader(),
      })
      return ((data as any)?.count ?? 0) as number
    } catch {
      return 0
    }
  }

  // Local archive helpers (per-user, client-only)
  private getArchiveKey(userId: string) {
    return `archived_consultations_v1_${userId}`
  }

  getArchivedIdsForUser(userId: string): string[] {
    if (typeof window === "undefined") return []
    const raw = localStorage.getItem(this.getArchiveKey(userId))
    if (!raw) return []
    try {
      const ids = JSON.parse(raw)
      return Array.isArray(ids) ? ids : []
    } catch {
      return []
    }
  }

  archiveConsultationForUser(consultationId: string, userId: string) {
    if (typeof window === "undefined") return
    const ids = new Set(this.getArchivedIdsForUser(userId))
    ids.add(consultationId)
    localStorage.setItem(this.getArchiveKey(userId), JSON.stringify(Array.from(ids)))
    this.notify()
  }

  unarchiveConsultationForUser(consultationId: string, userId: string) {
    if (typeof window === "undefined") return
    const ids = new Set(this.getArchivedIdsForUser(userId))
    ids.delete(consultationId)
    localStorage.setItem(this.getArchiveKey(userId), JSON.stringify(Array.from(ids)))
    this.notify()
  }

  getArchivedConsultationsForUser(userId: string): Consultation[] {
    const archivedIds = new Set(this.getArchivedIdsForUser(userId))
    return this.getConsultations().filter((c) => archivedIds.has(c.id))
  }

  getConsultationStats(_userId?: string, _userType?: "lawyer" | "citizen"): ConsultationStats {
    const list = this.getConsultations()
    return {
      total: list.length,
      active: list.filter((c) => ["قيد المراجعة", "مقبول"].includes(c.status)).length,
      completed: list.filter((c) => c.status === "مكتمل").length,
      pending: list.filter((c) => c.status === "جديد").length,
      byCategory: list.reduce(
        (acc, c) => ((acc[c.category] = (acc[c.category] || 0) + 1), acc),
        {} as Record<string, number>,
      ),
      byPriority: list.reduce(
        (acc, c) => ((acc[c.priority] = (acc[c.priority] || 0) + 1), acc),
        {} as Record<string, number>,
      ),
      averageRating: 0,
      responseTime: 2,
    }
  }

  searchConsultations(_query: string, _filters?: any): Consultation[] {
    return this.getConsultations()
  }

  getAvailableLawyers(_category: string): Array<{ id: string; name: string; specialization: string; rating: number }> {
    return []
  }

  getConsultationCategories(): string[] {
    return [
      "القانون المدني",
      "قانون العمل",
      "الأحوال الشخصية",
      "القانون التجاري",
      "القانون الجنائي",
      "القانون الإداري",
      "قانون العقارات",
      "قانون الأسرة",
      "قانون الشركات",
      "قانون الضرائب",
    ]
  }

  getPriorityLevels(): Array<{ value: string; label: string; color: string }> {
    return [
      { value: "منخفض", label: "منخفض", color: "green" },
      { value: "متوسط", label: "متوسط", color: "yellow" },
      { value: "عالي", label: "عالي", color: "orange" },
      { value: "عاجل", label: "عاجل", color: "red" },
    ]
  }

  getStatusOptions(): Array<{ value: string; label: string; color: string }> {
    return [
      { value: "جديد", label: "جديد", color: "blue" },
      { value: "قيد المراجعة", label: "قيد المراجعة", color: "yellow" },
      { value: "مقبول", label: "مقبول", color: "green" },
      { value: "مكتمل", label: "مكتمل", color: "gray" },
      { value: "مرفوض", label: "مرفوض", color: "red" },
      { value: "ملغي", label: "ملغي", color: "gray" },
    ]
  }

  // Mappers
  private mapConsultation = (row: any): Consultation => {
    const p = mapPriorityToAr(row.priority)
    const s = mapStatusToAr(row.status)
    return {
      id: row.id,
      title: row.title ?? "",
      description: row.description ?? "",
      category: row.category ?? "عام",
      priority: p,
      status: s,
      client_id: row.client_id?? row.client_id ?? "",
      citizenName: row.citizen_name ?? row.client_name ?? "",
      lawyer_id: row.lawyer_id ?? null,
      lawyerName: row.lawyer_name ?? null,
      createdAt: new Date(row.created_at || row.createdAt || Date.now()),
      updatedAt: new Date(row.updated_at || row.updatedAt || Date.now()),
      acceptedAt: row.accepted_at ? new Date(row.accepted_at) : null,
      budget: row.budget ?? null,
      expectedDuration: row.expected_duration ?? null,
      attachments: Array.isArray(row.attachments) ? row.attachments : [],
      tags: Array.isArray(row.tags) ? row.tags : [],
      location: row.location ?? null,
      isUrgent: (p === "عاجل"),
      rating: row.rating ?? null,
      feedback: row.feedback ?? null,
      messages: Array.isArray(row.messages) ? row.messages.map(this.mapMessage) : [],
    }
  }

  private mapMessage = (row: any): Message => {
    return {
      id: row.id,
      consultationId: row.consultation_id,
      senderId: row.sender_id,
      senderName: row.sender_name ?? "",
      senderType: row.sender_type ?? "citizen",
      content: row.content ?? row.message ?? "",
      timestamp: new Date(row.timestamp || row.created_at || Date.now()),
      isRead: !!row.is_read,
      attachments: Array.isArray(row.attachments) ? row.attachments : undefined,
      messageType: row.message_type ?? "text",
    }
  }

  // **محدّث**: عند إرسال التحديثات إلى الخادم نحرص على تحويل status/priority إلى القيم المتوقعة في DB
  private toDbUpdates(updates: Partial<Consultation>) {
    const out: any = {}
    if (updates.status) {
      const mapped = mapStatusToDb(typeof updates.status === "string" ? updates.status : undefined)
      if (mapped) out.status = mapped
      else out.status = updates.status // fallback: send raw if mapping not found
    }
    if (updates.priority) {
      const mappedP = mapPriorityToDb(typeof updates.priority === "string" ? updates.priority : undefined)
      if (mappedP) out.priority = mappedP
      else out.priority = updates.priority
    }
    if (updates.category) out.category = updates.category
    if (typeof updates.budget !== "undefined") out.budget = updates.budget
    if (typeof updates.expectedDuration !== "undefined") out.expected_duration = updates.expectedDuration
    if (typeof updates.location !== "undefined") out.location = updates.location
    if (typeof updates.feedback !== "undefined") out.feedback = updates.feedback
    if (typeof updates.rating !== "undefined") out.rating = updates.rating
    // Allow setting lawyer_id via updates (useful for accept)
    if ((updates as any).lawyer_id) out.lawyer_id = (updates as any).lawyer_id
    if ((updates as any).lawyerName) out.lawyer_name = (updates as any).lawyerName
    return out
  }
}

export const consultationService = new ConsultationService()
