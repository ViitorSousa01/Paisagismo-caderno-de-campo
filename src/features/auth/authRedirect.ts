export interface AuthRedirectOptions {
  origin: string
  baseUrl: string
  configuredUrl?: string
  isNative: boolean
}

const NATIVE_AUTH_FALLBACK = 'https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/'

export function resolveAuthRedirectUrl(options: AuthRedirectOptions): string {
  const configured = options.configuredUrl?.trim()
  if (configured) return new URL(configured).toString()
  if (options.isNative) return NATIVE_AUTH_FALLBACK
  return new URL(options.baseUrl, options.origin).toString()
}
