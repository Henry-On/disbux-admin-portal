'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AdminLayout, Modal, Notice } from '@/components/AdminLayout'
import { apiRequest } from '@/services/api'
import { useAdminStore } from '@/stores/adminStore'

type Role = { id: string; name: string; description?: string | null }
type Admin = {
  id: string
  userId: string
  status: string
  account: { email: string; firstName?: string | null; lastName?: string | null; username?: string | null }
  roles: { role: Role }[]
}
const keys = { admins: ['admins'] as const, roles: ['roles'] as const }
const listAdmins = () => apiRequest<Admin[]>('/admins')
const listRoles = () => apiRequest<Role[]>('/roles')
const messageOf = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong.'

export default function AdminsPage() {
  const permissions = useAdminStore((state) => state.permissions)
  const queryClient = useQueryClient()
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Admin | null>(null)
  const [email, setEmail] = useState('')
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [notice, setNotice] = useState({ text: '', kind: '' as '' | 'error' | 'success' })
  const adminsQuery = useQuery({ queryKey: keys.admins, queryFn: listAdmins })
  const rolesQuery = useQuery({ queryKey: keys.roles, queryFn: listRoles, enabled: creating || Boolean(editing) })
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.admins })
  const createMutation = useMutation({
    mutationFn: (data: { email: string; roleIds: string[] }) => apiRequest<Admin>('/admins', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: async (result) => { setCreating(false); setEmail(''); setSelectedRoles([]); setNotice({ text: result.message || 'Admin created.', kind: 'success' }); await refresh() },
    onError: (error) => setNotice({ text: messageOf(error), kind: 'error' }),
  })
  const rolesMutation = useMutation({
    mutationFn: ({ adminId, roleIds }: { adminId: string; roleIds: string[] }) => apiRequest<Admin>(`/admins/${encodeURIComponent(adminId)}/role`, { method: 'PATCH', body: JSON.stringify({ roleIds }) }),
    onSuccess: async (result) => { setEditing(null); setNotice({ text: result.message || 'Roles updated.', kind: 'success' }); await refresh() },
    onError: (error) => setNotice({ text: messageOf(error), kind: 'error' }),
  })
  const statusMutation = useMutation({
    mutationFn: ({ adminId, status }: { adminId: string; status: 'ACTIVE' | 'SUSPENDED' }) => apiRequest<Admin>(`/admins/${encodeURIComponent(adminId)}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: async () => { setNotice({ text: 'Admin status updated.', kind: 'success' }); await refresh() },
    onError: (error) => setNotice({ text: messageOf(error), kind: 'error' }),
  })
  const deactivateMutation = useMutation({
    mutationFn: (adminId: string) => apiRequest<Admin>(`/admins/${encodeURIComponent(adminId)}/disable`, { method: 'PATCH' }),
    onSuccess: async (result) => { setNotice({ text: result.message || 'Admin deactivated.', kind: 'success' }); await refresh() },
    onError: (error) => setNotice({ text: messageOf(error), kind: 'error' }),
  })
  function openRoles(admin: Admin) { setEditing(admin); setSelectedRoles(admin.roles.map(({ role }) => role.id)) }

  const admins = adminsQuery.data?.data ?? []
  const roles = rolesQuery.data?.data ?? []
  const busy = createMutation.isPending || rolesMutation.isPending || statusMutation.isPending || deactivateMutation.isPending
  return (
    <AdminLayout requiredPermission="admins.view">
      <div className="portal-content">
        <div className="welcome">
          <div>
            <h1>Admin users</h1>
            <p className="muted">Create admin accounts, assign roles, and manage access.</p>
          </div>
          {permissions.includes('admins.create') && (
            <button
              className="button primary"
              type="button"
              onClick={() => {
                setCreating(true)
                setNotice({ text: '', kind: '' })
              }}
            >
              Add admin
            </button>
          )}
        </div>
      <section className="panel access-panel">
        <div className="section-heading access-heading">
          <div>
            <h2>Admin accounts</h2>
          </div>
          <button className="button outline" type="button" onClick={() => void adminsQuery.refetch()}>
            Refresh
          </button>
        </div>
        <Notice message={notice.text || (adminsQuery.isError ? messageOf(adminsQuery.error) : '')} kind={notice.kind || (adminsQuery.isError ? 'error' : '')} />
        <div className="admin-user-list role-list" aria-live="polite">
          {adminsQuery.isLoading ? <div className="empty-state">Loading admin accounts…</div> : admins.length === 0 ? <div className="empty-state">No admin accounts found.</div> : <>
            <div className="admin-list-header" aria-hidden="true">
              <span>Name</span>
              <span>Role</span>
              <span>Actions</span>
            </div>
            {admins.map((admin) => {
              const name =
                [admin.account.firstName, admin.account.lastName].filter(Boolean).join(' ') ||
                admin.account.username ||
                admin.account.email

              return (
                <article className="admin-list-row" key={admin.id}>
                  <div className="role-title-cell admin-name-cell">
                    <strong>
                      {name}
                      <span className={`badge ${admin.status === 'ACTIVE' ? 'approved' : 'rejected'}`}>
                        {admin.status}
                      </span>
                    </strong>
                    <span>{admin.account.email}</span>
                  </div>
                  <div className="admin-role-list">
                    {admin.roles.length ? (
                      admin.roles.map(({ role }) => (
                        <span className="badge" key={role.id}>
                          {role.name}
                        </span>
                      ))
                    ) : (
                      <span className="muted small">No roles assigned</span>
                    )}
                  </div>
                  <div className="admin-user-actions role-actions">
                    {permissions.includes('admins.assign_roles') && (
                      <button className="button outline" type="button" onClick={() => openRoles(admin)}>
                        Edit roles
                      </button>
                    )}
                    {admin.status === 'ACTIVE' && permissions.includes('admins.update') && (
                      <button
                        className="button outline"
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void statusMutation.mutateAsync({ adminId: admin.id, status: 'SUSPENDED' })
                        }
                      >
                        Suspend
                      </button>
                    )}
                    {admin.status !== 'ACTIVE' && permissions.includes('admins.activate') && (
                      <button
                        className="button outline"
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void statusMutation.mutateAsync({ adminId: admin.id, status: 'ACTIVE' })
                        }
                      >
                        Reactivate
                      </button>
                    )}
                    {permissions.includes('admins.deactivate') && admin.status !== 'REVOKED' && (
                      <button
                        className="button danger"
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm(`Deactivate admin access for ${admin.account.email}?`)) {
                            void deactivateMutation.mutateAsync(admin.id)
                          }
                        }}
                      >
                        Deactivate
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </>}
        </div>
      </section>
      {creating && (
        <Modal title="Add admin user" eyebrow='' onClose={() => setCreating(false)}>
          <form
            className="form-stack"
            onSubmit={(event) => {
              event.preventDefault()
              void createMutation.mutateAsync({ email: email.trim(), roleIds: selectedRoles })
            }}
          >
            <label htmlFor="admin-user-email">Search user</label>
            <input
              id="admin-user-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              placeholder="user@example.com"
            />

            <label>Roles</label>
            {rolesQuery.isLoading ? (
              <span className="muted small">Loading roles…</span>
            ) : rolesQuery.isError ? (
              <span className="field-error">Couldn’t load roles: {messageOf(rolesQuery.error)}</span>
            ) : (
              roles.map((role) => (
                <label className="check-row" key={role.id}>
                  <input
                    type="checkbox"
                    checked={selectedRoles.includes(role.id)}
                    onChange={(event) =>
                      setSelectedRoles((current) =>
                        event.target.checked
                          ? [...current, role.id]
                          : current.filter((id) => id !== role.id),
                      )
                    }
                  />
                  <span className="check-text">
                    <strong>{role.name}</strong>
                    {role.description}
                  </span>
                </label>
              ))
            )}

            <div className="form-footer">
              <button className="button outline" type="button" onClick={() => setCreating(false)}>
                Cancel
              </button>
              <button
                className="button primary"
                type="submit"
                disabled={createMutation.isPending || rolesQuery.isError}
              >
                {createMutation.isPending ? 'Creating…' : 'Create admin'}
              </button>
            </div>
          </form>
          <Notice message={createMutation.isError ? messageOf(createMutation.error) : ''} kind="error" />
        </Modal>
      )}
        {editing && (
          <Modal
            title={`Roles for ${editing.account.email}`}
            eyebrow="ASSIGN ACCESS"
            onClose={() => setEditing(null)}
          >
            <form
              className="form-stack"
              onSubmit={(event) => {
                event.preventDefault()
                void rolesMutation.mutateAsync({ adminId: editing.id, roleIds: selectedRoles })
              }}
            >
              {rolesQuery.isLoading ? (
                <div className="empty-state">Loading roles…</div>
              ) : rolesQuery.isError ? (
                <Notice message={messageOf(rolesQuery.error)} kind="error" />
              ) : (
                roles.map((role) => (
                  <label className="check-row" key={role.id}>
                    <input
                      type="checkbox"
                      checked={selectedRoles.includes(role.id)}
                      onChange={(event) =>
                        setSelectedRoles((current) =>
                          event.target.checked
                            ? [...current, role.id]
                            : current.filter((id) => id !== role.id),
                        )
                      }
                    />
                    <span className="check-text">
                      <strong>{role.name}</strong>
                      {role.description}
                    </span>
                  </label>
                ))
              )}
              <div className="form-footer">
                <button className="button outline" type="button" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button
                  className="button primary"
                  type="submit"
                  disabled={rolesMutation.isPending || rolesQuery.isLoading || rolesQuery.isError}
                >
                  {rolesMutation.isPending ? 'Saving…' : 'Save roles'}
                </button>
              </div>
            </form>
            <Notice message={rolesMutation.isError ? messageOf(rolesMutation.error) : ''} kind="error" />
          </Modal>
        )}
      </div>
    </AdminLayout>
  )
}
