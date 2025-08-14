/**
 * Supabase server-side helpers.
 *
 * - Never expose SUPABASE_SERVICE_ROLE_KEY to the browser. Use only in Route Handlers / Server Actions. [^5][^2]
 * - For user-scoped operations, use the anon client and pass the user's access token so RLS applies. [^5]
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js"

let adminClient: SupabaseClient | null = null

function env(name: string): string | null {
  return typeof process !== "undefined" && process.env ? (process.env[name] ?? null) : null
}

function getUrl(): string | null {
  // Prefer NEXT_PUBLIC_SUPABASE_URL for Next.js; fallback to SUPABASE_URL if provided.
  return env("NEXT_PUBLIC_SUPABASE_URL") || env("SUPABASE_URL")
}

function getAnonKey(): string | null {
  // Prefer NEXT_PUBLIC_SUPABASE_ANON_KEY; fallback to SUPABASE_ANON_KEY if provided on the server.
  return env("NEXT_PUBLIC_SUPABASE_ANON_KEY") || env("SUPABASE_ANON_KEY")
}

function getServiceRoleKey(): string | null {
  return env("SUPABASE_SERVICE_ROLE_KEY")
}

/**
 * Returns a Service Role client if env vars exist; otherwise returns null.
 * Does NOT throw. Safe to call in routes that can fallback to anon flows. [^5][^2]
 */
export function tryGetSupabaseAdmin(): SupabaseClient | null {
  if (adminClient) return adminClient
  const url = getUrl()
  const serviceKey = getServiceRoleKey()
  if (!url || !serviceKey) return null
  adminClient = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return adminClient
}

/**
 * Strict admin getter. Only use where Service Role is mandatory.
 */
export function getSupabaseAdmin(): SupabaseClient {
  const client = tryGetSupabaseAdmin()
  if (!client) {
    throw new Error(
      "Supabase admin env vars missing: set NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY",
    )
  }
  return client
}

/**
 * Server-side anon client. If authToken is provided, requests impersonate that user (Authorization header),
 * so RLS policies apply correctly. Do not use Service Role in the browser. [^5][^2]
 */
export function getSupabaseAnonServer(authToken?: string): SupabaseClient {
  const url = getUrl()
  const anon = getAnonKey()
  if (!url || !anon) {
    throw new Error(
      "Supabase anon env vars missing: set NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) and NEXT_PUBLIC_SUPABASE_ANON_KEY (or SUPABASE_ANON_KEY)",
    )
  }
  const headers: Record<string, string> = {}
  if (authToken) headers["Authorization"] = `Bearer ${authToken}`

  // Important: do NOT singleton this when using per-user Authorization headers.
  return createClient(url, anon, {
    global: { headers },
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
