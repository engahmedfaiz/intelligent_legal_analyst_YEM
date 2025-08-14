import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET() {
  try {
    const urlOk = !!process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonOk = !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    const srvOk = !!process.env.SUPABASE_SERVICE_ROLE_KEY

    const { error } = await supabase.from("users").select("id").limit(1)
    const dbOk = !error

    return NextResponse.json({
      ok: urlOk && anonOk && dbOk,
      dbOk,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: urlOk,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: anonOk,
        SUPABASE_SERVICE_ROLE_KEY: srvOk, // should be set in Vercel (server only)
      },
    })
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 })
  }
}
