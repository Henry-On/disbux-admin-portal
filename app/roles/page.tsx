'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AdminLayout, Modal, Notice } from '@/components/AdminLayout'
import { apiRequest } from '@/services/api'
import { useAdminStore } from '@/stores/adminStore'

type Role = {
  id: string
  name: string
  description?: string | null
  isSystem: boolean
  _count?: { admins: number; permissions: number }
}
type RoleFields = { name: string; description: string }
const roleKey = ['roles'] as const
const messageOf = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong.'

export default function RolesPage() {
  const permissions = useAdminStore((state) => state.permissions)
  const queryClient = useQueryClient()
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Role | null>(null)
  const [fields, setFields] = useState<RoleFields>({ name: '', description: '' })
  const [notice, setNotice] = useState({ text: '', kind: '' as '' | 'error' | 'success' })
  const rolesQuery = useQuery({
    queryKey: roleKey,
    queryFn: async () => (await apiRequest<Role[]>('/roles')).data ?? [],
  })
  const saveMutation = useMutation({
    mutationFn: () =>
      apiRequest<Role>(
        editing ? `/roles/${encodeURIComponent(editing.id)}` : '/roles',
        {
          method: editing ? 'PATCH' : 'POST',
          body: JSON.stringify({
            name: fields.name.trim(),
            description: fields.description.trim() || null,
          }),
        },
      ),
    onSuccess: async (result) => {
      setEditorOpen(false)
      setNotice({ text: result.message || 'Role saved.', kind: 'success' })
      await queryClient.invalidateQueries({ queryKey: roleKey })
    },
    onError: (error) => setNotice({ text: messageOf(error), kind: 'error' }),
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/roles/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSuccess: async (result) => {
      setNotice({ text: result.message || 'Role deleted.', kind: 'success' })
      await queryClient.invalidateQueries({ queryKey: roleKey })
    },
    onError: (error) => setNotice({ text: messageOf(error), kind: 'error' }),
  })
  const roles = rolesQuery.data ?? []

  function openCreate() {
    setEditing(null)
    setFields({ name: '', description: '' })
    setEditorOpen(true)
  }
  function openEdit(role: Role) {
    setEditing(role)
    setFields({ name: role.name, description: role.description || '' })
    setEditorOpen(true)
  }

  return (
    <AdminLayout requiredPermission="roles.view">
      <div className="portal-content">
        <div className="welcome">
          <div>
            <h1>Roles</h1>
            <p className="muted">
              Create roles and maintain their descriptions. Assign permissions from
              the Permissions screen.
            </p>
          </div>
        </div>

        <section className="panel access-panel">
          <div className="section-heading access-heading">
            <h2>Available roles</h2>
            <div style={{display:"flex", alignItems:"center", gap:"16px"}}>
              <button
                className="button outline"
                type="button"
                onClick={() => void rolesQuery.refetch()}
              >
                Refresh
              </button>
              {permissions.includes('roles.create') && (
                <button className="button primary" type="button" onClick={openCreate}>
                  Create role
                </button>
              )}
            </div>
          </div>

          <Notice
            message={notice.text || (rolesQuery.isError ? messageOf(rolesQuery.error) : '')}
            kind={notice.kind || (rolesQuery.isError ? 'error' : '')}
          />

          {rolesQuery.isLoading ? (
            <div className="empty-state role-list-state">Loading roles…</div>
          ) : rolesQuery.isError ? (
            <div className="empty-state role-list-state">Couldn’t load roles.</div>
          ) : roles.length === 0 ? (
            <div className="empty-state role-list-state">No roles found.</div>
          ) : (
            <div className="role-list">
              <div className="role-list-header" aria-hidden="true">
                <span>Title</span>
                <span>No. of admins</span>
                <span>No. of permissions</span>
                <span style={{marginLeft:"auto"}}>Actions</span>
              </div>
              {roles.map((role) => (
                <article className="role-row" key={role.id}>
                  <div className="role-title-cell">
                    <strong>
                      {role.name} {role.isSystem && <span className="badge">SYSTEM</span>}
                    </strong>
                    <span>{role.description || 'No description'}</span>
                  </div>
                  <div className="role-count-cell">
                    <span className="role-mobile-label">No. of admins</span>
                    <strong>{role._count?.admins ?? 0}</strong>
                  </div>
                  <div className="role-count-cell">
                    <span className="role-mobile-label">No. of permissions</span>
                    <strong>{role._count?.permissions ?? 0}</strong>
                  </div>
                  <div className="role-actions">
                    {permissions.includes('roles.update') && (
                      <button
                        className="button outline"
                        type="button"
                        onClick={() => openEdit(role)}
                      >
                        Edit
                      </button>
                    )}
                    {!role.isSystem && (
                      <button
                        className="button danger"
                        type="button"
                        disabled={!permissions.includes('roles.delete') || deleteMutation.isPending}
                        title={
                          permissions.includes('roles.delete')
                            ? 'Delete role'
                            : 'You do not have permission to delete roles'
                        }
                        onClick={() => {
                          if (window.confirm(`Delete the ${role.name} role? Admin assignments will be removed.`)) {
                            void deleteMutation.mutateAsync(role.id)
                          }
                        }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {editorOpen && (
          <Modal
            title={editing ? 'Edit role' : 'Create role'}
            eyebrow="ROLE SETTINGS"
            onClose={() => setEditorOpen(false)}
          >
            <form
              className="form-stack"
              onSubmit={(event) => {
                event.preventDefault()
                void saveMutation.mutateAsync()
              }}
            >
              <label htmlFor="role-name">Role name</label>
              <input
                id="role-name"
                maxLength={100}
                required
                value={fields.name}
                disabled={Boolean(editing?.isSystem)}
                onChange={(event) =>
                  setFields((current) => ({ ...current, name: event.target.value }))
                }
              />

              <label htmlFor="role-description">Description</label>
              <textarea
                id="role-description"
                rows={3}
                value={fields.description}
                onChange={(event) =>
                  setFields((current) => ({ ...current, description: event.target.value }))
                }
              />

              {editing?.isSystem && (
                <p className="muted small">System role names cannot be changed.</p>
              )}

              <div className="form-footer">
                <button
                  className="button outline"
                  type="button"
                  onClick={() => setEditorOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="button primary"
                  type="submit"
                  disabled={saveMutation.isPending || !fields.name.trim()}
                >
                  {saveMutation.isPending ? 'Saving…' : 'Save role'}
                </button>
              </div>
            </form>
            <Notice
              message={saveMutation.isError ? messageOf(saveMutation.error) : ''}
              kind="error"
            />
          </Modal>
        )}
      </div>
    </AdminLayout>
  )
}
