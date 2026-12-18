import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const supabaseUrl = env.VITE_SUPABASE_URL?.trim()
  const supabaseKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (mode === 'production') {
    let validUrl = false
    try {
      const parsed = new URL(supabaseUrl ?? '')
      validUrl = parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co')
    } catch {
      validUrl = false
    }

    if (!validUrl || !supabaseKey?.startsWith('sb_publishable_')) {
      throw new Error(
        'Build bloqueado: configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (sb_publishable_) no ambiente de build ou em .env.local.',
      )
    }
  }

  return {
    base: process.env.CAPACITOR_BUILD === '1' ? './' : '/Paisagismo-caderno-de-campo/',
    plugins: [
      react(),
      VitePWA({
        injectRegister: null,
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg'],
        manifest: {
          name: 'Arboris Verde — Gestão de Paisagismo',
          short_name: 'Arboris Verde',
          description: 'Gestão profissional de áreas verdes, serviços e manutenção.',
          theme_color: '#173d32',
          background_color: '#f4f6f1',
          display: 'standalone',
          start_url: '/Paisagismo-caderno-de-campo/',
          icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
        }
      })
    ]
  }
})
