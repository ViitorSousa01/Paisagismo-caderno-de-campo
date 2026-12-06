import type { WorkspaceRole } from './workspaceService'

export interface WorkspaceStorageKeys {
  data: string
  quotes: string
}

export function getWorkspaceStorageKeys(userId: string, workspaceId: string): WorkspaceStorageKeys {
  if (!userId.trim() || !workspaceId.trim()) {
    throw new Error('Identidade e espaço de trabalho são obrigatórios para isolar os dados locais.')
  }
  const namespace = `verdeos:v3:user:${encodeURIComponent(userId)}:workspace:${encodeURIComponent(workspaceId)}`
  return { data: `${namespace}:data`, quotes: `${namespace}:quotes` }
}

export function canManageWorkspace(role: WorkspaceRole): boolean {
  return role === 'owner' || role === 'admin'
}

export function canCoordinateOperations(role: WorkspaceRole): boolean {
  return role === 'owner' || role === 'admin' || role === 'supervisor'
}

export function canExecuteFieldWork(role: WorkspaceRole): boolean {
  return role !== 'viewer'
}
