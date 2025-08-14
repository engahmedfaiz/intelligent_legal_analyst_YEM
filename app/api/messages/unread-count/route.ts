import { NextResponse, type NextRequest } from "next/server"

function env(name: string): string | null {
  return typeof process !== "undefined" && process.env ? (process.env[name] ?? null) : null
}
function getSupabaseUrl(): string {
  const url = env("NEXT_PUBLIC_SUPABASE_URL") || env("SUPABASE_URL")
  if (!url) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL")
  return url
}
function getServiceRoleKey(): string {
  const key = env("SUPABASE_SERVICE_ROLE_KEY")
  if (!key) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY")
  return key
}
function restHeaders() {
  const key = getServiceRoleKey()
  return { apikey: key, Authorization: `Bearer ${key}` }
}

export async function GET(req: NextRequest) {
  try {
    const base = getSupabaseUrl()
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")
    if (!userId) {
      return NextResponse.json({ success: false, error: "userId is required" }, { status: 400 })
    }

    // 1) Get consultations for user (as client or lawyer)
    const consUrl = `${base}/rest/v1/consultations?select=id&or=(client_id.eq.${encodeURIComponent(
      userId,
    )},lawyer_id.eq.${encodeURIComponent(userId)})`
    const consRes = await fetch(consUrl, { headers: restHeaders() })
    if (!consRes.ok) {
      const text = await consRes.text().catch(() => "")
      return NextResponse.json({ success: false, error: text || `HTTP ${consRes.status}` }, { status: consRes.status })
    }
    const cons = (await consRes.json()) as Array<{ id: string }>
    if (!cons.length) return NextResponse.json({ success: true, count: 0 })

    // 2) Count unread messages in those consultations, where sender != userId
    const ids = cons
      .map((c) => c.id)
      .map((id) => id.replace(/[,$$$$]/g, ""))
      .join(",")
    const msgUrl = `${base}/rest/v1/consultation_messages?consultation_id=in.(${ids})&is_read=eq.false&sender_id=neq.${encodeURIComponent(
      userId,
    )}`
    const msgRes = await fetch(msgUrl, {
      headers: { ...restHeaders(), Prefer: "count=exact" },
    })
    if (!msgRes.ok) {
      const text = await msgRes.text().catch(() => "")
      return NextResponse.json({ success: false, error: text || `HTTP ${msgRes.status}` }, { status: msgRes.status })
    }

    // Content-Range: 0-0/COUNT when using count=exact with range
    const contentRange = msgRes.headers.get("content-range")
    let total = 0
    if (contentRange && contentRange.includes("/")) {
      const parts = contentRange.split("/")
      const t = Number(parts[1] || 0)
      if (!Number.isNaN(t)) total = t
    } else {
      const arr = (await msgRes.json()) as any[]
      total = Array.isArray(arr) ? arr.length : 0
    }

    return NextResponse.json({ success: true, count: total })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
