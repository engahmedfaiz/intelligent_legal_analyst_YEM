import { NextResponse, type NextRequest } from "next/server"

// Supabase REST utils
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

// UUID v4 validator (same as other routes)
function isValidUUID(uuid?: unknown) {
  if (typeof uuid !== "string") return false
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid)
}

// Lightweight JWT parsing to read payload (NOT verifying signature)
function parseJwt(token: string): any | null {
  try {
    const parts = token.split(".")
    if (parts.length < 2) return null
    // Node Buffer is available in server runtime; fallback to atob-like if not
    const payloadBase64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    let json = ""
    if (typeof Buffer !== "undefined") {
      json = Buffer.from(payloadBase64, "base64").toString("utf8")
    } else if (typeof atob !== "undefined") {
      // best-effort fallback (rare on server)
      json = decodeURIComponent(
        Array.prototype.map
          .call(atob(payloadBase64), (c: string) => {
            return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)
          })
          .join(""),
      )
    } else {
      return null
    }
    return JSON.parse(json)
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

/**
 * GET messages for a consultation
 * - supports optional ?limit= & ?order=created_at.asc|desc
 */
export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params

  if (!isValidUUID(id)) {
    return NextResponse.json({ success: false, error: "معرف الاستشارة غير صالح" }, { status: 400 })
  }

  try {
    const base = getSupabaseUrl()
    const url = new URL(`${base}/rest/v1/consultation_messages`)
    // select all, filter by consultation, order ascending by created_at by default
    url.searchParams.set("select", "*")
    url.searchParams.set("consultation_id", `eq.${encodeURIComponent(id)}`)
    url.searchParams.set("order", "created_at.asc")

    const res = await fetch(url.toString(), { headers: restHeaders() })
    if (!res.ok) {
      const txt = await res.text().catch(() => "")
      console.error("Supabase GET consultation_messages error:", res.status, txt)
      return NextResponse.json({ success: false, error: txt || `HTTP ${res.status}` }, { status: res.status })
    }

    const items = await res.json()
    return NextResponse.json({ success: true, items })
  } catch (e: any) {
    console.error("GET /messages error:", e)
    return NextResponse.json({ success: false, error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

/**
 * POST a new message for a consultation
 * Body: { content?: string, message?: string, message_type?: string }
 * Auth: expects Authorization: Bearer <accessToken> (JWT) — function extracts `sub` as sender id
 */
export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params

  if (!isValidUUID(id)) {
    return NextResponse.json({ success: false, error: "معرف الاستشارة غير صالح" }, { status: 400 })
  }

  try {
    const base = getSupabaseUrl()
    const body = await req.json().catch(() => ({}))
    const content = (body?.content ?? body?.message ?? "").toString().trim()
    const messageType = (body?.message_type ?? "text").toString()

    if (!content) {
      return NextResponse.json({ success: false, error: "المحتوى فارغ" }, { status: 400 })
    }

    // Authenticate: expect client access token (JWT) so we can set sender_id
    const token = getBearer(req)
    if (!token) {
      return NextResponse.json({ success: false, error: "غير مصرح" }, { status: 401 })
    }
    const payload = parseJwt(token)
    const senderId = payload?.sub
    if (!isValidUUID(senderId)) {
      return NextResponse.json({ success: false, error: "معرف المرسل غير صالح" }, { status: 401 })
    }

    // Prepare and post to Supabase
    const url = `${base}/rest/v1/consultation_messages`
    const res = await fetch(url, {
      method: "POST",
      headers: { ...restHeaders(), "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify({
        consultation_id: id,
        sender_id: senderId,
        message: content,
        message_type: messageType,
        is_read: false,
      }),
    })

    if (!res.ok) {
      const txt = await res.text().catch(() => "")
      console.error("Supabase POST consultation_messages error:", res.status, txt)
      return NextResponse.json({ success: false, error: txt || `HTTP ${res.status}` }, { status: res.status })
    }

    const rows = (await res.json()) as any[]
    const item = rows?.[0] ?? null
    return NextResponse.json({ success: true, item })
  } catch (e: any) {
    console.error("POST /messages error:", e)
    return NextResponse.json({ success: false, error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
