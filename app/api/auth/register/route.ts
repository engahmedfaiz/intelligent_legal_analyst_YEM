import { NextResponse } from "next/server"
import { tryGetSupabaseAdmin, getSupabaseAnonServer } from "@/lib/supabase/server"

type RegisterBody = {
  name: string
  email: string
  password: string
  type?: "citizen" | "lawyer"
  phone?: string | null
  licenseNumber?: string | null
  specialization?: string | null
  experience?: string | null
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RegisterBody
    const name = body?.name?.trim()
    const email = body?.email?.trim().toLowerCase()
    const password = body?.password
    const type: "citizen" | "lawyer" = body?.type || "citizen"
    const phone: string | null = body?.phone ?? null
    const licenseNumber: string | null = body?.licenseNumber ?? null
    const specialization: string | null = body?.specialization ?? null
    const experience: string | null = body?.experience ?? null

    if (!name || !email || !password) {
      return NextResponse.json({ success: false, error: "الاسم والبريد وكلمة المرور مطلوبة" }, { status: 400 })
    }

    const admin = tryGetSupabaseAdmin()

    // Path A: Service Role available — create user and profile immediately (email_confirm: true).
    if (admin) {
      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name, type },
      })
      if (createErr || !created?.user) {
        return NextResponse.json({ success: false, error: createErr?.message || "فشل إنشاء المستخدم" }, { status: 400 })
      }

      // Upsert profile row (bypass RLS safely with service role). Keep password_hash placeholder if schema requires it.
      await admin.from("users").upsert(
        {
          id: created.user.id,
          name,
          email,
          user_type: type,
          phone,
          license_number: licenseNumber,
          specialization,
          experience,
          is_verified: false,
          rating: 0,
          // If your schema enforces NOT NULL on password_hash, keep a placeholder value:
          password_hash: "$external$supabase",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as any,
        { onConflict: "id" },
      )

      // Sign in to return an access token for the client.
      const anon = getSupabaseAnonServer()
      const { data: sessionData, error: signErr } = await anon.auth.signInWithPassword({ email, password })
      if (signErr || !sessionData?.session?.access_token) {
        return NextResponse.json(
          { success: false, error: signErr?.message || "تم إنشاء المستخدم لكن فشل تسجيل الدخول" },
          { status: 400 },
        )
      }

      return NextResponse.json({
        success: true,
        user: {
          id: created.user.id,
          name,
          email,
          type,
          phone,
          licenseNumber,
          specialization,
          experience,
        },
        accessToken: sessionData.session.access_token,
      })
    }

    // Path B: No Service Role — use anon signUp (may require email confirmation). [^5]
    const anon = getSupabaseAnonServer()
    const { data: signUpData, error: signUpErr } = await anon.auth.signUp({
      email,
      password,
      options: { data: { name, type } },
    })
    if (signUpErr) {
      return NextResponse.json({ success: false, error: signUpErr.message || "فشل إنشاء الحساب" }, { status: 400 })
    }

    // Try to obtain a session immediately; if project requires email confirmation, session may be null.
    let accessToken: string | null = signUpData.session?.access_token ?? null
    let userId: string | null = signUpData.user?.id ?? null

    if (!accessToken) {
      // Attempt immediate sign-in (some setups allow it without email confirmation).
      const { data: signInData, error: signInErr } = await anon.auth.signInWithPassword({ email, password })
      if (!signInErr && signInData?.session?.access_token) {
        accessToken = signInData.session.access_token
        userId = signInData.user?.id ?? userId
      }
    }

    if (!accessToken) {
      // Inform client to verify email rather than failing hard.
      return NextResponse.json(
        {
          success: false,
          error: "تم إنشاء الحساب. الرجاء تأكيد بريدك الإلكتروني عبر رابط التفعيل ثم حاول تسجيل الدخول.",
        },
        { status: 200 },
      )
    }

    // Without Service Role we won't upsert profile here; other endpoints can lazily ensure the row exists.
    return NextResponse.json({
      success: true,
      user: {
        id: userId,
        name,
        email,
        type,
        phone,
        licenseNumber,
        specialization,
        experience,
      },
      accessToken,
    })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || "خطأ غير متوقع" }, { status: 500 })
  }
}
