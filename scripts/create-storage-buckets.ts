import { createClient } from "@supabase/supabase-js"

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    console.log("Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables.")
    return
  }

  const admin = createClient(url, serviceKey)

  // Create a private bucket for documents
  const { data: docBucket, error: docErr } = await admin.storage.createBucket("documents", {
    public: false,
    fileSizeLimit: 20 * 1024 * 1024, // 20MB
    allowedMimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/bmp",
      "image/tiff",
      "text/plain",
    ],
  })

  if (docErr && !/exists/i.test(docErr.message)) {
    console.error("Error creating 'documents' bucket:", docErr.message)
  } else {
    console.log("✅ documents bucket ready:", docBucket || "already exists")
  }

  // Create a public bucket for avatars
  const { data: avatarBucket, error: avatarErr } = await admin.storage.createBucket("avatars", {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  })

  if (avatarErr && !/exists/i.test(avatarErr.message)) {
    console.error("Error creating 'avatars' bucket:", avatarErr.message)
  } else {
    console.log("✅ avatars bucket ready:", avatarBucket || "already exists")
  }

  console.log("Done.")
}

main().catch((e) => {
  console.error(e)
})
