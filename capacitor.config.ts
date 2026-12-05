import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'br.com.verdeos.app',
  appName: 'VerdeOS',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    SplashScreen: {
      launchShowDuration: 1800,
      backgroundColor: '#10251b',
      showSpinner: false
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#10251b',
      overlaysWebView: false
    }
  },
  android: {
    allowMixedContent: false,
    captureInput: true
  }
}

export default config
