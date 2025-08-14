"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { consultationService, type Consultation, type Message } from "@/lib/consultation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, ArchiveRestore, Send } from "lucide-react"

function decodeJwtSub(token?: string | null): string | null {
  if (!token) return null
  try {
    const payload = JSON.parse(atob(token.split(".")[1] || ""))
    return payload?.sub || null
  } catch {
    return null
  }
}
function getCurrentUserId(): string | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem("auth_state_v1")
    if (!raw) return null
    const parsed = JSON.parse(raw)
    const token = parsed?.accessToken || parsed?.access_token
    return decodeJwtSub(token)
  } catch {
    return null
  }
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  const [a, b] = [parts[0] || "", parts[1] || ""]
  return (a[0] || "").toUpperCase() + (b[0] || "").toUpperCase()
}

export default function LawyerArchivePage() {
  const userId = getCurrentUserId() || ""
  const [archived, setArchived] = useState<Consultation[]>([])
  const [selected, setSelected] = useState<Consultation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Load archived list and subscribe to updates
  useEffect(() => {
    const load = () => {
      setArchived(consultationService.getArchivedConsultationsForUser(userId))
    }
    load()
    const unsub = consultationService.subscribe(load)
    return () => unsub()
  }, [userId])

  // When a chat is selected, load messages and poll
  useEffect(() => {
    let timer: any
    const loadMessages = async () => {
      if (!selected) return
      try {
        const items = await consultationService.getMessages(selected.id)
        setMessages(items)
      } catch {
        // ignore
      }
    }
    void loadMessages()
    timer = setInterval(loadMessages, 3000)
    return () => clearInterval(timer)
  }, [selected])

  // Scroll to bottom on messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, selected])

  const list = useMemo(() => archived, [archived])

  async function handleSend() {
    if (!selected || !input.trim()) return
    setSending(true)
    try {
      const ok = await consultationService.sendMessage(selected.id, userId, "", input.trim())
      if (ok) {
        setInput("")
        const items = await consultationService.getMessages(selected.id)
        setMessages(items)
      }
    } finally {
      setSending(false)
    }
  }

  function handleUnarchive(cons: Consultation) {
    consultationService.unarchiveConsultationForUser(cons.id, userId)
    if (selected?.id === cons.id) {
      setSelected(null)
      setMessages([])
    }
    setArchived(consultationService.getArchivedConsultationsForUser(userId))
  }

  return (
    <main className="mx-auto max-w-6xl p-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl">الأرشيف</CardTitle>
          <div className="text-sm text-muted-foreground">محادثات مؤرشفة تشبه واتساب</div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Left: archived chat list */}
          <div className="col-span-1 border rounded-lg overflow-hidden">
            <div className="p-3">
              <Input placeholder="بحث..." aria-label="بحث" />
            </div>
            <Separator />
            <ScrollArea className="h-[65vh]">
              <div className="p-2 space-y-1">
                {list.length === 0 && (
                  <div className="py-10 text-center text-sm text-muted-foreground">لا توجد محادثات مؤرشفة</div>
                )}
                {list.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelected(c)}
                    className={`w-full text-right p-3 rounded-md hover:bg-muted transition ${
                      selected?.id === c.id ? "bg-muted" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback>{initials(c.citizenName || c.title || "م")}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-medium truncate">{c.title || "استشارة"}</div>
                          <Badge variant="secondary">{c.priority}</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground truncate">{c.description || "بدون وصف"}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Right: chat view */}
          <div className="col-span-1 md:col-span-2 border rounded-lg flex flex-col h-[75vh]">
            {!selected ? (
              <div className="m-auto text-center text-sm text-muted-foreground">اختر محادثة من القائمة</div>
            ) : (
              <>
                <div className="p-3 border-b flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={() => setSelected(null)} className="md:hidden">
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <Avatar className="h-9 w-9">
                      <AvatarFallback>{initials(selected.citizenName || "م")}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{selected.title || "استشارة"}</div>
                      <div className="text-xs text-muted-foreground">{selected.status}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleUnarchive(selected)}>
                      <ArchiveRestore className="h-4 w-4 ml-1" /> فك الأرشفة
                    </Button>
                  </div>
                </div>

                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-2">
                    {messages.map((m) => {
                      const isMe = userId && m.senderId === userId
                      return (
                        <div key={m.id} className={`flex ${isMe ? "justify-start" : "justify-end"}`}>
                          <div
                            className={`max-w-[80%] rounded-lg p-2 text-sm ${
                              isMe ? "bg-muted" : "bg-emerald-50 border border-emerald-100"
                            }`}
                          >
                            <div className="whitespace-pre-wrap break-words">{m.content}</div>
                            <div className="text-[10px] text-muted-foreground mt-1 text-left">
                              {new Date(m.timestamp).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                    <div ref={bottomRef} />
                  </div>
                </ScrollArea>

                <div className="p-3 border-t flex items-center gap-2">
                  <Input
                    placeholder="اكتب رسالة..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void handleSend()
                    }}
                    aria-label="اكتب رسالة"
                  />
                  <Button onClick={handleSend} disabled={!input.trim() || sending}>
                    <Send className="h-4 w-4 ml-1" /> إرسال
                  </Button>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
