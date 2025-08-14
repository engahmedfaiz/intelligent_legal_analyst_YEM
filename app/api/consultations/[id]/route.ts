import { NextResponse, type NextRequest } from "next/server";

// Helper functions for Supabase configuration
function env(name: string): string | null {
  return process.env?.[name] ?? null;
}

function getSupabaseUrl(): string {
  const url = env("NEXT_PUBLIC_SUPABASE_URL") || env("SUPABASE_URL");
  if (!url) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL");
  return url;
}

function getServiceRoleKey(): string {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!key) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY");
  return key;
}

function restHeaders() {
  const key = getServiceRoleKey();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

// --- Map input status/priority (Arabic/English) to DB values (EN) ---
function mapStatusToDb(val?: string | null): "pending" | "active" | "completed" | "cancelled" | undefined {
  if (!val) return undefined;
  const v = String(val).trim().toLowerCase();

  const map: Record<string, "pending" | "active" | "completed" | "cancelled"> = {
    // English -> DB
    pending: "pending",
    active: "active",
    accepted: "active",
    completed: "completed",
    completedly: "completed", // defensive (typo) — harmless
    cancelled: "cancelled",
    canceled: "cancelled",
    rejected: "cancelled",

    // Arabic -> DB
    "جديد": "pending",
    "قيد المراجعة": "active",
    "قيد-المراجعة": "active",
    "مقبول": "active",
    "مكتمل": "completed",
    "ملغي": "cancelled",
    "مرفوض": "cancelled",
  };

  return map[v];
}

function mapPriorityToDb(val?: string | null): "low" | "medium" | "high" | "urgent" | undefined {
  if (!val) return undefined;
  const v = String(val).trim().toLowerCase();

  const map: Record<string, "low" | "medium" | "high" | "urgent"> = {
    // English
    low: "low",
    medium: "medium",
    high: "high",
    urgent: "urgent",

    // Arabic
    "منخفض": "low",
    "متوسط": "medium",
    "عالي": "high",
    "عاجل": "urgent",
  };

  return map[v];
}

// UUID validation (v4)
function isValidUUID(uuid: string): boolean {
  const regex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return regex.test(uuid);
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!isValidUUID(id)) {
      return NextResponse.json(
        { success: false, error: "معرف استشارة غير صالح" },
        { status: 400 }
      );
    }

    const base = getSupabaseUrl();
    const url = `${base}/rest/v1/consultations?select=*&id=eq.${encodeURIComponent(
      id
    )}`;

    const res = await fetch(url, {
      headers: restHeaders(),
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "")
      console.error("Supabase GET error:", res.status, body)
      return NextResponse.json(
        { success: false, error: `فشل جلب الاستشارة (HTTP ${res.status})` },
        { status: res.status }
      );
    }

    const [consultation] = await res.json();

    if (!consultation) {
      return NextResponse.json(
        { success: false, error: "الاستشارة غير موجودة" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, item: consultation });
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "خطأ غير متوقع";
    return NextResponse.json({ success: false, error }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!isValidUUID(id)) {
      return NextResponse.json(
        { success: false, error: "معرف استشارة غير صالح" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const base = getSupabaseUrl();
    const updates: Record<string, any> = {};

    // Map status/priority into DB values (EN)
    if (typeof body.status !== "undefined") {
      const mappedStatus = mapStatusToDb(body.status);
      if (mappedStatus) updates.status = mappedStatus;
      else {
        // إذا لم نستطع التعرّف على الحالة، ارجع خطأ توضيحي
        return NextResponse.json(
          { success: false, error: "حالة غير صالحة" },
          { status: 400 }
        );
      }
    }

    if (typeof body.priority !== "undefined") {
      const mappedPriority = mapPriorityToDb(body.priority);
      if (mappedPriority) updates.priority = mappedPriority;
      else {
        return NextResponse.json(
          { success: false, error: "أولوية غير صالحة" },
          { status: 400 }
        );
      }
    }

    if (typeof body.title !== "undefined") {
      updates.title = String(body.title).trim();
    }

    if (typeof body.description !== "undefined") {
      updates.description = String(body.description).trim();
    }

    if (typeof body.lawyer_id !== "undefined") {
      if (!isValidUUID(body.lawyer_id)) {
        return NextResponse.json(
          { success: false, error: "معرف المحامي غير صالح" },
          { status: 400 }
        );
      }
      updates.lawyer_id = body.lawyer_id;
    }

    // Allow optional lawyer_name too (useful)
    if (typeof body.lawyer_name !== "undefined") {
      updates.lawyer_name = String(body.lawyer_name ?? "").trim() || null;
    }

    // if there are no actual updates, return 400 with message
    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, error: "لا توجد تغييرات لتطبيقها" },
        { status: 400 }
      );
    }

    const becomingAccepted =
      // note: DB value for "accepted" is mapped to "active" above; 
      // we detect acceptance by input value as arabic "مقبول" or english "accepted"
      (String(body.status || "").toLowerCase() === "مقبول" ||
        String(body.status || "").toLowerCase() === "accepted" ||
        (updates.status && updates.status === "active")) &&
      !!updates.lawyer_id;

    const consultationUrl = `${base}/rest/v1/consultations?id=eq.${encodeURIComponent(
      id
    )}`;
    const consultationRes = await fetch(consultationUrl, {
      method: "PATCH",
      headers: {
        ...restHeaders(),
        Prefer: "return=representation",
      },
      body: JSON.stringify(updates),
    });

    if (!consultationRes.ok) {
      const bodyText = await consultationRes.text().catch(() => "")
      console.error("Supabase PATCH failed:", consultationRes.status, bodyText)
      // try parse json error if possible
      let parsed: any = {}
      try { parsed = JSON.parse(bodyText) } catch {}
      const message = parsed?.message || parsed?.error || `HTTP ${consultationRes.status}`
      return NextResponse.json(
        { success: false, error: `فشل تحديث الاستشارة: ${message}` },
        { status: consultationRes.status }
      );
    }

    const [updatedConsultation] = await consultationRes.json();

    // Send welcome message if consultation was accepted
    if (becomingAccepted) {
      try {
        const welcomeMessage =
          typeof body.welcome_message === "string" &&
          body.welcome_message.trim().length > 0
            ? body.welcome_message.trim()
            : "تم قبول الاستشارة. يسعدني مساعدتك.";

        const msgRes = await fetch(`${base}/rest/v1/consultation_messages`, {
          method: "POST",
          headers: restHeaders(),
          body: JSON.stringify({
            consultation_id: id,
            sender_id: updates.lawyer_id,
            message: welcomeMessage,
            message_type: "text",
            is_read: false,
          }),
        });

        if (!msgRes.ok) {
          const t = await msgRes.text().catch(() => "")
          console.error("Failed to create welcome message:", msgRes.status, t)
        }
      } catch (e) {
        console.error("Failed to send welcome message:", e);
      }
    }

    return NextResponse.json({ success: true, item: updatedConsultation });
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "خطأ غير متوقع";
    return NextResponse.json({ success: false, error }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!isValidUUID(id)) {
      return NextResponse.json(
        { success: false, error: "معرف استشارة غير صالح" },
        { status: 400 }
      );
    }

    const base = getSupabaseUrl();
    const url = `${base}/rest/v1/consultations?id=eq.${encodeURIComponent(id)}`;

    const res = await fetch(url, {
      method: "DELETE",
      headers: restHeaders(),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "")
      console.error("Supabase DELETE error:", res.status, body)
      return NextResponse.json(
        { success: false, error: `فشل حذف الاستشارة (HTTP ${res.status})` },
        { status: res.status }
      );
    }

    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "خطأ غير متوقع";
    return NextResponse.json({ success: false, error }, { status: 500 });
  }
}
