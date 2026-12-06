import { describe, expect, it } from 'vitest'
import { resolveAuthRedirectUrl } from './authRedirect'

describe('resolveAuthRedirectUrl', () => {
  it('preserves the GitHub Pages base path on web', () => {
    expect(resolveAuthRedirectUrl({
      origin: 'https://viitorsousa01.github.io',
      baseUrl: '/Paisagismo-caderno-de-campo/',
      isNative: false,
    })).toBe('https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/')
  })

  it('uses the hosted web app for native email confirmation and recovery', () => {
    expect(resolveAuthRedirectUrl({
      origin: 'capacitor://localhost',
      baseUrl: './',
      isNative: true,
    })).toBe('https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/')
  })

  it('allows an explicit redirect override', () => {
    expect(resolveAuthRedirectUrl({
      origin: 'capacitor://localhost',
      baseUrl: './',
      configuredUrl: 'https://example.com/auth/callback',
      isNative: true,
    })).toBe('https://example.com/auth/callback')
  })
})
