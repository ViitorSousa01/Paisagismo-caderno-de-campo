// Entry point for the Arboris Verde React application.
import React from 'react'
import ReactDOM from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import AuthGate from './features/auth/AuthGate'
import { AuthProvider } from './features/auth/AuthProvider'
import './styles.css'

registerSW({ immediate: true })

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider><AuthGate /></AuthProvider>
  </React.StrictMode>
)
