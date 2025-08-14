import { createClient, type SupabaseClient } from "@supabase/supabase-js"

function getEnv(name: string) {
  const v = process.env[name]
  if (!v) throw new Error(`Missing env var: ${name}`)
  return v
}

// Anonymous client for user-scoped operations (safe for requests with user token)
export function getAnonClient(): SupabaseClient {
  const url = getEnv("NEXT_PUBLIC_SUPABASE_URL")
  const anon = getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
  return createClient(url, anon, { auth: { persistSession: false } })
}

// Service role client for admin/server operations (never expose to browser)
export function getServiceClient(): SupabaseClient {
  const url = getEnv("NEXT_PUBLIC_SUPABASE_URL")
  const service = getEnv("SUPABASE_SERVICE_ROLE_KEY")
  return createClient(url, service, { auth: { persistSession: false } })
}

// Extract Bearer token from Authorization header
export function getBearerToken(req: Request): string | null {
  const auth = req.headers.get("authorization") || req.headers.get("Authorization")
  if (!auth) return null
  const parts = auth.split(" ")
  if (parts.length === 2 && parts[0].toLowerCase() === "bearer") return parts[1]
  return null
}
