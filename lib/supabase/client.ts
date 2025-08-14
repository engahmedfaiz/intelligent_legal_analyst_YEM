"use client"

import { createClient, type SupabaseClient } from "@supabase/supabase-js"

let supabaseBrowser: SupabaseClient | null = null

export function getSupabaseBrowser(): SupabaseClient {
  if (supabaseBrowser) return supabaseBrowser

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error(
      "Supabase browser environment variables are missing. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    )
  }

  supabaseBrowser = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      storage: typeof window !== "undefined" ? window.localStorage : undefined,
    },
    db: { schema: "public" },
  })

  return supabaseBrowser
}
