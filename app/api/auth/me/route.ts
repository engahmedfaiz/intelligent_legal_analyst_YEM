import { NextResponse } from "next/server"
import { getAuthUserFromRequest } from "@/lib/auth-helpers"
import { getSupabaseAdmin } from "@/lib/supabase/server"

export async function GET(req: Request) {
  const authed = await getAuthUserFromRequest(req)
  if (!authed) return NextResponse.json({ success: false, error: "غير مصرح" }, { status: 401 })
  const admin = getSupabaseAdmin()
  const { data: profile } = await admin.from("users").select("*").eq("id", authed.id).single()
  return NextResponse.json({
    success: true,
    user: {
      id: authed.id,
      name: profile?.name || authed.user_metadata?.name || authed.email,
      email: authed.email,
      type: profile?.user_type || authed.user_metadata?.type || "citizen",
      phone: profile?.phone || null,
      licenseNumber: profile?.license_number || null,
      specialization: profile?.specialization || null,
    },
  })
}
