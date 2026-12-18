'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { AdminLayout, Notice } from '@/components/AdminLayout'
import { apiRequest } from '@/services/api'
import { useAdminStore } from '@/stores/adminStore'

type Role = { id: string; name: string }
type Permission = { id: string; key: string; description?: string | null }
const roleKey = ['roles'] as const
const permissionKey = ['permission-catalogue'] as const
const rolePermissionKey = (roleId: string) => ['role-permissions', roleId] as const
const messageOf = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong.'

export default function PermissionsPage() {
  const adminPermissions = useAdminStore((state) => state.permissions)
  const queryClient = useQueryClient()
  const [selectedRoleId, setSelectedRoleId] = useState('')
  const [notice, setNotice] = useState({ text: '', kind: '' as '' | 'error' | 'success' })
  const rolesQuery = useQuery({ queryKey: roleKey, queryFn: async () => (await apiRequest<Role[]>('/roles')).data ?? [] })
  const roles = rolesQuery.data ?? []
  const roleId = selectedRoleId || roles[0]?.id || ''
  const selectedRole = roles.find((role) => role.id === roleId)
  const permissionsQuery = useQuery({ queryKey: permissionKey, queryFn: async () => (await apiRequest<Permission[]>('/roles/permissions')).data ?? [] })
  const assignedQuery = useQuery({
    queryKey: rolePermissionKey(roleId),
    queryFn: async () => (await apiRequest<Permission[]>(`/roles/${encodeURIComponent(roleId)}/permissions`)).data ?? [],
    enabled: Boolean(roleId),
  })
  const assignmentMutation = useMutation({
    mutationFn: ({ permissionId, enabled }: { permissionId: string; enabled: boolean }) => apiRequest(
      `/roles/${encodeURIComponent(roleId)}/permissions/${encodeURIComponent(permissionId)}`,
      { method: enabled ? 'POST' : 'DELETE' },
    ),
    onSuccess: async () => {
      setNotice({ text: 'Permission assignment updated.', kind: 'success' })
      await queryClient.invalidateQueries({ queryKey: rolePermissionKey(roleId) })
      await queryClient.invalidateQueries({ queryKey: roleKey })
    },
    onError: (error) => setNotice({ text: messageOf(error), kind: 'error' }),
  })
  const assignedIds = new Set((assignedQuery.data ?? []).map((permission) => permission.id))
  const groups = (permissionsQuery.data ?? []).reduce<Record<string, Permission[]>>((result, permission) => {
    const group = permission.key.split('.')[0] || 'other'
    result[group] = [...(result[group] ?? []), permission]
    return result
  }, {})
  const isSystemSuperAdmin = selectedRole?.name === 'Super Admin'

  return (
    <AdminLayout requiredPermission="roles.view">
      <div className="portal-content">
        <div className="welcome">
          <div>
            {/* <p className="eyebrow">ACCESS CONTROL</p> */}
            <h1>Permissions</h1>
            <p className="muted">
              Review the permission catalogue and assign capabilities to roles.
            </p>
          </div>
        </div>

        <section className="panel access-panel">
          <div className="section-heading access-heading">
            <div>
              {/* <p className="eyebrow">ROLE ACCESS</p> */}
              <h2>Role permissions</h2>
            </div>
            <div className="toolbar">
              <label className="sr-only" htmlFor="permission-role">Role</label>
              <select
                id="permission-role"
                value={roleId}
                onChange={(event) => {
                  setSelectedRoleId(event.target.value)
                  setNotice({ text: '', kind: '' })
                }}
                disabled={rolesQuery.isLoading || roles.length === 0}
              >
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Notice
            message={
              notice.text ||
              (rolesQuery.isError
                ? messageOf(rolesQuery.error)
                : assignedQuery.isError
                  ? messageOf(assignedQuery.error)
                  : '')
            }
            kind={
              notice.kind ||
              (rolesQuery.isError || assignedQuery.isError ? 'error' : '')
            }
          />

          {isSystemSuperAdmin && (
            <p className="login-hint">
              Super Admin permissions are managed by the permission catalogue and
              cannot be edited here.
            </p>
          )}

          {rolesQuery.isLoading || permissionsQuery.isLoading || assignedQuery.isLoading ? (
            <div className="empty-state">Loading permissions…</div>
          ) : roles.length === 0 ? (
            <div className="empty-state">No roles are available.</div>
          ) : permissionsQuery.isError ? (
            <div className="empty-state">Couldn’t load the permission catalogue.</div>
          ) : (
            <div className="permission-groups">
              {Object.entries(groups)
                .sort(([left], [right]) => left.localeCompare(right))
                .map(([group, items]) => (
                  <section className="permission-group" key={group}>
                    <h3>{group.replaceAll('_', ' ')}</h3>
                    <div className="permission-list">
                      {items.map((permission) => (
                        <label
                          className="permission-pill"
                          key={permission.id}
                          title={permission.key}
                        >
                          <input
                            type="checkbox"
                            checked={assignedIds.has(permission.id)}
                            disabled={
                              !roleId ||
                              isSystemSuperAdmin ||
                              !adminPermissions.includes('roles.assign_permissions') ||
                              assignmentMutation.isPending
                            }
                            onChange={(event) => {
                              setNotice({ text: '', kind: '' })
                              void assignmentMutation.mutateAsync({
                                permissionId: permission.id,
                                enabled: event.target.checked,
                              })
                            }}
                          />
                          <span>{permission.description || permission.key}</span>
                        </label>
                      ))}
                    </div>
                  </section>
                ))}
            </div>
          )}

          <Notice
            message={assignmentMutation.isError ? messageOf(assignmentMutation.error) : ''}
            kind="error"
          />
        </section>

        <section className="panel access-panel" style={{ marginTop: 18 }}>
          <div className="section-heading access-heading">
            <div>
              <p className="eyebrow">CATALOGUE</p>
              <h2>Available permissions</h2>
            </div>
            <span className="muted small">
              {permissionsQuery.data?.length ?? 0} total
            </span>
          </div>
          <div className="permission-groups">
            <p className="muted">
              Permission descriptions are shown above. Role assignments control which
              capabilities are granted.
            </p>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
