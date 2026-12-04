import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: process.env.CAPACITOR_BUILD === '1' ? './' : '/Paisagismo-caderno-de-campo/',
  plugins: [
    react(),
    VitePWA({
      injectRegister: null,
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'VerdeOS — Gestão de Paisagismo',
        short_name: 'VerdeOS',
        description: 'Gestão prática de áreas verdes, serviços e manutenção.',
        theme_color: '#173d32',
        background_color: '#f4f6f1',
        display: 'standalone',
        start_url: '/Paisagismo-caderno-de-campo/',
        icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
      }
    })
  ]
})