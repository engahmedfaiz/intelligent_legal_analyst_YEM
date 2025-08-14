import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { getAuthUserFromRequest } from "@/lib/auth-helpers";

// Improved priority mapping with type safety
function mapPriorityToDb(val?: string | null): "low" | "medium" | "high" | "urgent" | undefined {
  if (!val) return undefined;
  
  const priorityMap: Record<string, "low" | "medium" | "high" | "urgent"> = {
    // Arabic to English
    "منخفض": "low",
    "متوسط": "medium",
    "عالي": "high",
    "عاجل": "urgent",
    
    // English remains same
    "low": "low",
    "medium": "medium",
    "high": "high",
    "urgent": "urgent"
  };

  return priorityMap[val.toLowerCase()];
}

// Improved status mapping with type safety
function mapStatusToDb(val?: string | null): "pending" | "active" | "completed" | "cancelled" | undefined {
  if (!val) return undefined;

  const statusMap: Record<string, "pending" | "active" | "completed" | "cancelled"> = {
    // Arabic to English
    "جديد": "pending",
    "قيد المراجعة": "active",
    "قيد-المراجعة": "active",
    "مقبول": "active",
    "مكتمل": "completed",
    "ملغي": "cancelled",
    "مرفوض": "cancelled",
    
    // English remains same
    "pending": "pending",
    "active": "active",
    "completed": "completed",
    "cancelled": "cancelled"
  };

  return statusMap[val.toLowerCase()];
}

// Ensure user exists in public.users table
async function ensureUserRow(user: { id: string; email: string | null; name?: string | null }) {
  const supabase = getSupabaseAdmin();

  // Check if user exists
  const { data: existingUser, error: selectError } = await supabase
    .from("users")
    .select("id")
    .eq("id", user.id)
    .limit(1)
    .single();

  if (selectError && selectError.code !== 'PGRST116') {
    throw new Error(`فشل في التحقق من وجود المستخدم: ${selectError.message}`);
  }

  if (existingUser) return;

  // Create user if not exists
  const { error: upsertError } = await supabase
    .from("users")
    .upsert({
      id: user.id,
      email: user.email,
      name: user.name || user.email || "مستخدم",
      user_type: "citizen",
      is_verified: false,
      is_active: true,
      password_hash: "auth-managed",
    }, {
      onConflict: "id"
    });

  if (upsertError) {
    if (!upsertError.message.includes("duplicate") && !upsertError.message.includes("unique")) {
      throw new Error(`فشل في إنشاء مستخدم: ${upsertError.message}`);
    }
  }
}

// GET /api/consultations?status=&priority=&citizenId=&lawyerId=
export async function GET(req: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    const { searchParams } = new URL(req.url);

    // Validate and map query parameters
    const status = mapStatusToDb(searchParams.get("status"));
    const priority = mapPriorityToDb(searchParams.get("priority"));
    const client_id = searchParams.get("client_id");
    const lawyer_id = searchParams.get("lawyer_Id");

    // ✅ مؤقتاً: إلغاء التحقق الصارم لـ client_id
    if (client_id && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(client_id)) {
      return NextResponse.json(
        { success: false, error: "معرف المواطن غير صالح" },
        { status: 400 }
      );
    }

    if (lawyer_id && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(lawyer_id)) {
      return NextResponse.json(
        { success: false, error: "معرف المحامي غير صالح" },
        { status: 400 }
      );
    }

    // Build query
    let query = supabase
      .from("consultations")
      .select("*")
      .order("updated_at", { ascending: false });

    if (status) query = query.eq("status", status);
    if (priority) query = query.eq("priority", priority);
    if (client_id) query = query.eq("client_id", client_id);
    if (lawyer_id) query = query.eq("lawyer_id", lawyer_id);

    // Execute query
    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      items: data || []
    });

  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "خطأ غير متوقع";
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

// POST /api/consultations
export async function POST(req: NextRequest) {
  try {
    const authed = await getAuthUserFromRequest(req);
    if (!authed) {
      return NextResponse.json(
        { success: false, error: "غير مصرح" },
        { status: 401 }
      );
    }

    await ensureUserRow({
      id: authed.id,
      email: authed.email,
      name: authed.name
    });

    const body = await req.json();
    
    const title: string | undefined = body?.title;
    const description: string = body?.description ?? "";
    const priority = mapPriorityToDb(body?.priority) ?? "medium";
    const lawyer_id: string | null = body?.lawyer_id ?? null;
    const analysisId: string | null = body?.analysis_id ?? null;

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "العنوان مطلوب ويجب أن يكون نصًا غير فارغ" },
        { status: 400 }
      );
    }

    if (lawyer_id && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(lawyer_id)) {
      return NextResponse.json(
        { success: false, error: "معرف المحامي غير صالح" },
        { status: 400 }
      );
    }

    if (analysisId && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(analysisId)) {
      return NextResponse.json(
        { success: false, error: "معرف التحليل غير صالح" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: created, error } = await supabase
      .from("consultations")
      .insert({
        client_id: authed.id,
        lawyer_id: lawyer_id,
        analysis_id: analysisId,
        title: title.trim(),
        description: description.trim(),
        status: "pending",
        priority,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      item: created
    });

  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "خطأ غير متوقع";
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}