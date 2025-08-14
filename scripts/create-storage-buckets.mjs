import { createClient } from '@supabase/supabase-js'

function requireEnv(name) {
  const v = process.env[name]
  if (!v) {
    console.error(`Missing required env var: ${name}`)
    process.exit(1)
  }
  return v
}

const url = requireEnv('NEXT_PUBLIC_SUPABASE_URL')
const serviceRole = requireEnv('SUPABASE_SERVICE_ROLE_KEY')

const supabase = createClient(url, serviceRole, {
  auth: { persistSession: false },
})

async function ensureBucket(name, isPublic) {
  const { data: buckets, error: listErr } = await supabase.storage.listBuckets()
  if (listErr) throw listErr
  const exists = buckets?.find(b => b.name === name)
  if (!exists) {
    const { data, error } = await supabase.storage.createBucket(name, {
      public: isPublic,
      fileSizeLimit: '50mb',
    })
    if (error) throw error
    console.log(`Created bucket "${name}" (public=${isPublic})`)
  } else {
    // Update public flag if needed
    if (exists.public !== isPublic) {
      const { error } = await supabase.storage.updateBucket(name, { public: isPublic })
      if (error) throw error
      console.log(`Updated bucket "${name}" to public=${isPublic}`)
    } else {
      console.log(`Bucket "${name}" already exists (public=${exists.public})`)
    }
  }
}

async function main() {
  try {
    await ensureBucket('avatars', true)
    await ensureBucket('documents', false)
    console.log('Buckets are ready.')
    process.exit(0)
  } catch (err) {
    console.error('Bucket setup error:', err)
    process.exit(1)
  }
}

main()
