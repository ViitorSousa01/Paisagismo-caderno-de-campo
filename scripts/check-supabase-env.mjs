const url = process.env.VITE_SUPABASE_URL?.trim()
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

let validUrl = false
try {
  const parsed = new URL(url ?? '')
  validUrl = parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co')
} catch {
  validUrl = false
}

if (!validUrl || !key?.startsWith('sb_publishable_')) {
  console.error(
    'Build bloqueado: configure VITE_SUPABASE_URL (HTTPS do projeto) e VITE_SUPABASE_PUBLISHABLE_KEY (chave sb_publishable_) no ambiente de build ou em .env.local.',
  )
  process.exit(1)
}

console.log('Configuração pública do Supabase validada para o build.')
