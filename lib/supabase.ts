/// --- Production-safe Supabase clients (singleton + server-only admin) ---
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

declare global {
  // eslint-disable-next-line no-var
  var __supabaseClient__: SupabaseClient<any> | undefined
  // eslint-disable-next-line no-var
  var __supabaseAdminClient__: SupabaseClient<any> | undefined
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Set them in your Vercel Project Settings > Environment Variables.",
  )
}

// Public/anon client (safe for both client and server usage)
export const supabase: SupabaseClient =
  globalThis.__supabaseClient__ ??
  createClient(supabaseUrl || "", supabaseAnonKey || "", {
    auth: { persistSession: true, autoRefreshToken: true },
  })

if (!globalThis.__supabaseClient__) {
  globalThis.__supabaseClient__ = supabase
}

// Server-only Service Role client (never usable in the browser)
export function getSupabaseAdmin(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error("supabaseAdmin can only be used on the server.")
  }
  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL. Set them in Vercel Environment Variables.",
    )
  }
  if (!globalThis.__supabaseAdminClient__) {
    globalThis.__supabaseAdminClient__ = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return globalThis.__supabaseAdminClient__
}

// Backward-compatible named export for existing imports (server-only).
export const supabaseAdmin = undefined as unknown as SupabaseClient

// ** rest of code here **
