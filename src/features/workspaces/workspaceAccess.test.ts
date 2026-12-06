import { describe, expect, it } from 'vitest'
import { canCoordinateOperations, canExecuteFieldWork, canManageWorkspace, getWorkspaceStorageKeys } from './workspaceAccess'

describe('workspace access rules', () => {
  it('separates local records by both user and workspace', () => {
    const a = getWorkspaceStorageKeys('user-a', 'workspace-a')
    const b = getWorkspaceStorageKeys('user-a', 'workspace-b')
    const c = getWorkspaceStorageKeys('user-b', 'workspace-a')
    expect(new Set([a.data, b.data, c.data]).size).toBe(3)
    expect(new Set([a.quotes, b.quotes, c.quotes]).size).toBe(3)
  })

  it('rejects missing identity or workspace', () => {
    expect(() => getWorkspaceStorageKeys('', 'workspace-a')).toThrow()
    expect(() => getWorkspaceStorageKeys('user-a', '')).toThrow()
  })

  it('keeps role capabilities explicit', () => {
    expect(canManageWorkspace('owner')).toBe(true)
    expect(canManageWorkspace('admin')).toBe(true)
    expect(canManageWorkspace('supervisor')).toBe(false)
    expect(canCoordinateOperations('supervisor')).toBe(true)
    expect(canExecuteFieldWork('worker')).toBe(true)
    expect(canExecuteFieldWork('viewer')).toBe(false)
  })
})
