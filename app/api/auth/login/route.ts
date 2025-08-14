import { NextResponse } from "next/server"
import { getSupabaseAnonServer, tryGetSupabaseAdmin } from "@/lib/supabase/server"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const email: string = body?.email?.trim().toLowerCase()
    const password: string = body?.password
    if (!email || !password) {
      return NextResponse.json({ success: false, error: "البريد وكلمة المرور مطلوبة" }, { status: 400 })
    }

    const anon = getSupabaseAnonServer()
    const { data, error } = await anon.auth.signInWithPassword({ email, password })
    if (error || !data?.session?.access_token || !data.user) {
      return NextResponse.json({ success: false, error: error?.message || "بيانات الدخول غير صحيحة" }, { status: 401 })
    }

    const accessToken = data.session.access_token
    const userId = data.user.id

    // Prefer Service Role for profile; fallback to user-scoped anon client (Authorization: Bearer <token>) under RLS. [^5]
    let profile: any = null
    const admin = tryGetSupabaseAdmin()
    if (admin) {
      const { data: p } = await admin.from("users").select("*").eq("id", userId).single()
      profile = p
    } else {
      const userScoped = getSupabaseAnonServer(accessToken)
      const { data: p } = await userScoped.from("users").select("*").eq("id", userId).single()
      profile = p
    }

    return NextResponse.json({
      success: true,
      user: {
        id: userId,
        name: profile?.name || data.user.user_metadata?.name || email,
        email: data.user.email,
        type: profile?.user_type || data.user.user_metadata?.type || "citizen",
        phone: profile?.phone || null,
        licenseNumber: profile?.license_number || null,
        specialization: profile?.specialization || null,
      },
      accessToken,
    })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || "خطأ غير متوقع" }, { status: 500 })
  }
}
