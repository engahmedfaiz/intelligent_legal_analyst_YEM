import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData()
    const file = form.get("file") as File | null
    const userId = (form.get("userId") as string) || "anonymous"

    if (!file) {
      return NextResponse.json({ success: false, error: "الملف مطلوب" }, { status: 400 })
    }

    // Use server-side service role for secure uploads to a private bucket
    const admin = getSupabaseAdmin()

    // Ensure a path under user namespace
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_")
    const objectPath = `${userId}/${Date.now()}-${safeName}`

    const { data, error } = await admin.storage.from("documents").upload(objectPath, file, {
      upsert: false,
      cacheControl: "3600",
    })

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    // For private buckets, you can generate a signed URL if needed:
    const { data: signed, error: signedErr } = await admin.storage
      .from("documents")
      .createSignedUrl(objectPath, 60 * 60) // 1 hour

    if (signedErr) {
      return NextResponse.json(
        { success: true, path: data?.path, signedUrl: null, note: "تم رفع الملف بدون توقيع" },
        { status: 200 },
      )
    }

    return NextResponse.json({ success: true, path: data?.path, signedUrl: signed?.signedUrl }, { status: 200 })
  } catch (e) {
    return NextResponse.json({ success: false, error: (e as Error).message }, { status: 500 })
  }
}
