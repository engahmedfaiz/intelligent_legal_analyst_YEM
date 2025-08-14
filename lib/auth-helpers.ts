import type { NextRequest } from "next/server"
import { getSupabaseAnonServer } from "./supabase/server"

export function getBearerToken(req: Request | NextRequest): string | null {
  const auth = req.headers.get("authorization") || req.headers.get("Authorization")
  if (!auth) return null
  const parts = auth.split(" ")
  if (parts.length === 2 && /^Bearer$/i.test(parts[0])) return parts[1]
  return null
}

export async function getAuthUserFromRequest(req: Request | NextRequest): Promise<{
  id: string
  email: string | null
  name: string | null
} | null> {
  const token = getBearerToken(req)
  if (!token) return null
  const anon = getSupabaseAnonServer(token)
  const { data, error } = await anon.auth.getUser()
  if (error || !data?.user) return null
  return {
    id: data.user.id,
    email: data.user.email,
    name: (data.user.user_metadata as any)?.name ?? null,
  }
}
