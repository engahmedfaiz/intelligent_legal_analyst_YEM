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
const anon = requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
const serviceRole = requireEnv('SUPABASE_SERVICE_ROLE_KEY')

const supabase = createClient(url, anon, { auth: { persistSession: false } })
const admin = createClient(url, serviceRole, { auth: { persistSession: false } })

async function tableCount(table) {
  const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true })
  if (error) {
    return { table, ok: false, error: error.message }
  }
  return { table, ok: true, count }
}

async function testColumns() {
  const checks = []
  // Try selecting expected columns (will error if columns missing)
  const trySelect = async (table, columns) => {
    const { error } = await supabase.from(table).select(columns.join(',')) .limit(1)
    checks.push({ table, columns, ok: !error, error: error?.message })
  }
  await trySelect('users', ['id','name','email','user_type','is_verified'])
  await trySelect('documents', ['id','user_id','file_name','file_type','file_size','processing_status'])
  await trySelect('legal_analyses', ['id','user_id','document_id','analysis_type'])
  await trySelect('consultations', ['id','client_id','lawyer_id','title','status'])
  await trySelect('consultation_messages', ['id','consultation_id','sender_id','message','is_read'])
  return checks
}

async function checkBuckets() {
  const { data: buckets, error } = await admin.storage.listBuckets()
  if (error) return { ok: false, error: error.message }
  const avatars = buckets.find(b => b.name === 'avatars')
  const documents = buckets.find(b => b.name === 'documents')
  return {
    ok: !!avatars && !!documents,
    avatars: avatars ? { exists: true, public: avatars.public } : { exists: false },
    documents: documents ? { exists: true, public: documents.public } : { exists: false },
  }
}

async function main() {
  console.log('Checking environment...')
  console.log({
    NEXT_PUBLIC_SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
  })

  console.log('\nCounting core tables...')
  const tables = ['users','documents','legal_analyses','legal_precedents','analysis_precedents','consultations','consultation_messages']
  const counts = await Promise.all(tables.map(tableCount))
  console.table(counts)

  console.log('\nVerifying expected columns...')
  const columnChecks = await testColumns()
  console.table(columnChecks)

  console.log('\nChecking storage buckets...')
  const storage = await checkBuckets()
  console.log(storage)

  console.log('\nDone.')
}

main().catch(err => {
  console.error('check-setup error:', err)
  process.exit(1)
})
