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

// UUID v4 validator
function isValidUUID(val?: unknown) {
  return typeof val === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val)
}

// Lightweight JWT parsing (لا يتحقق من التوقيع — للقراءة فقط)
function parseJwt(token: string): any | null {
  try {
    const parts = token.split(".")
    if (parts.length < 2) return null
    const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"))
    return payload
  } catch {
    return null
  }
}
function getBearer(req: NextRequest): string | null {
  const auth = req.headers.get("authorization") || req.headers.get("Authorization")
  if (!auth) return null
  const m = auth.match(/^Bearer\s+(.+)$/i)
  return m ? m[1] : null
}

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params

    if (!isValidUUID(id)) {
      return NextResponse.json({ success: false, error: "معرف الاستشارة غير صالح" }, { status: 400 })
    }

    const token = getBearer(req)
    if (!token) {
      return NextResponse.json({ success: false, error: "غير مصرح" }, { status: 401 })
    }

    const payload = parseJwt(token)
    const userId = payload?.sub
    if (!isValidUUID(userId)) {
      return NextResponse.json({ success: false, error: "معرف المرسل غير صالح" }, { status: 401 })
    }

    const base = getSupabaseUrl()
    const url = `${base}/rest/v1/consultation_messages?consultation_id=eq.${encodeURIComponent(
      id,
    )}&sender_id=neq.${encodeURIComponent(userId)}&is_read=eq.false`

    const res = await fetch(url, {
      method: "PATCH",
      headers: { ...restHeaders(), "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ is_read: true }),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => "")
      console.error("Supabase PATCH /consultation_messages (mark read) failed:", res.status, text)
      return NextResponse.json(
        { success: false, error: text || `فشل تحديث الرسائل (HTTP ${res.status})` },
        { status: res.status },
      )
    }

    return NextResponse.json({ success: true })
  } catch (e: any) {
    console.error("POST /messages/read error:", e)
    return NextResponse.json({ success: false, error: e?.message || "خطأ غير متوقع" }, { status: 500 })
  }
}
