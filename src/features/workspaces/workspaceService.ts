import type { SupabaseClient, User } from '@supabase/supabase-js'
import type { Database } from '../../lib/supabase/database.types'

export type WorkspaceRole = 'owner' | 'admin' | 'supervisor' | 'worker' | 'viewer'
export type WorkspaceType = 'individual' | 'company' | 'condominium' | 'club'

export interface WorkspaceSummary {
  id: string
  name: string
  workspaceType: WorkspaceType
  role: WorkspaceRole
}

function isWorkspaceRole(value: string): value is WorkspaceRole {
  return ['owner', 'admin', 'supervisor', 'worker', 'viewer'].includes(value)
}

function isWorkspaceType(value: string): value is WorkspaceType {
  return ['individual', 'company', 'condominium', 'club'].includes(value)
}

/**
 * Lists only workspaces the currently authenticated identity belongs to.
 * It deliberately does not choose the first result: the UI must ask the user
 * to select a workspace when more than one membership exists.
 */
export async function listMyWorkspaces(
  client: SupabaseClient<Database>,
): Promise<WorkspaceSummary[]> {
  const { data: userData, error: userError } = await client.auth.getUser()
  if (userError) throw userError
  const user: User | null = userData.user
  if (!user) throw new Error('É necessário entrar na conta para consultar os espaços.')

  const { data: memberships, error: membershipError } = await client
    .from('workspace_members')
    .select('workspace_id, role')
    .eq('user_id', user.id)

  if (membershipError) throw membershipError
  if (!memberships?.length) return []

  const roles = new Map<string, string>(
    memberships.map((membership) => [membership.workspace_id as string, membership.role as string]),
  )
  const workspaceIds = [...roles.keys()]

  const { data: workspaces, error: workspaceError } = await client
    .from('workspaces')
    .select('id, name, workspace_type')
    .in('id', workspaceIds)

  if (workspaceError) throw workspaceError

  return (workspaces ?? []).flatMap((workspace) => {
    const role = roles.get(workspace.id as string)
    const workspaceType = workspace.workspace_type as string
    if (!role || !isWorkspaceRole(role) || !isWorkspaceType(workspaceType)) return []

    return [{
      id: workspace.id as string,
      name: workspace.name as string,
      workspaceType,
      role,
    }]
  })
}

/** Re-checks membership with the authenticated server identity before use. */
export async function assertWorkspaceMembership(
  client: SupabaseClient,
  workspaceId: string,
): Promise<WorkspaceSummary> {
  const workspaces = await listMyWorkspaces(client)
  const selected = workspaces.find((workspace) => workspace.id === workspaceId)
  if (!selected) {
    throw new Error('Você não tem acesso a esse espaço de trabalho.')
  }
  return selected
}
