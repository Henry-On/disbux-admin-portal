'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AdminLayout, Notice } from '@/components/AdminLayout'
import { ApiError, apiRequest } from '@/services/api'
import { useAdminStore } from '@/stores/adminStore'

type User = { id: string; email?: string; firstName?: string | null; lastName?: string | null; username?: string | null; status?: string }
const queryKey = ['regular-users'] as const
const messageOf = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong.'

export default function UsersPage() {
  const permissions = useAdminStore((state) => state.permissions)
  const queryClient = useQueryClient()
  const usersQuery = useQuery({ queryKey, queryFn: () => apiRequest<User[]>('/users') })
  const mutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'suspend' | 'activate' | 'ban' }) => apiRequest(`/users/${encodeURIComponent(id)}/${action}`, { method: 'PATCH' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  })
  const apiUnavailable = usersQuery.error instanceof ApiError && usersQuery.error.status === 501
  const users = usersQuery.data?.data ?? []

  return <AdminLayout requiredPermission="users.view">
    <div className="portal-content">
      <div className="welcome"><div><p className="eyebrow">ACCOUNT MANAGEMENT</p><h1>Regular users</h1><p className="muted">Review user accounts and manage their access.</p></div><button className="button outline" type="button" onClick={() => void usersQuery.refetch()}>Refresh</button></div>
      <section className="panel">
        <div className="section-heading"><div><p className="eyebrow">USER DIRECTORY</p><h2>Accounts</h2></div></div>
        {apiUnavailable ? <div className="empty-state">The backend user listing is not implemented yet.</div> : usersQuery.isLoading ? <div className="empty-state">Loading users…</div> : usersQuery.isError ? <Notice message={messageOf(usersQuery.error)} kind="error" /> : users.length === 0 ? <div className="empty-state">No user accounts found.</div> : <div className="admin-user-list" aria-live="polite">
          {users.map((user) => {
            const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || user.email || user.id
            const status = (user.status || 'ACTIVE').toUpperCase()
            return <article className="admin-user-row" key={user.id}>
              <div className="admin-user-info"><strong>{name}</strong><span>{user.email || user.username || user.id}</span><span className="muted small">ID: {user.id}</span></div>
              <div className="admin-user-actions"><span className={`badge ${status === 'ACTIVE' ? 'approved' : 'rejected'}`}>{status}</span>
                {status !== 'BANNED' && permissions.includes(status === 'ACTIVE' ? 'users.suspend' : 'users.activate') && <button className="button outline" type="button" disabled={mutation.isPending} onClick={() => void mutation.mutate({ id: user.id, action: status === 'ACTIVE' ? 'suspend' : 'activate' })}>{status === 'ACTIVE' ? 'Suspend' : 'Activate'}</button>}
                {status !== 'BANNED' && permissions.includes('users.suspend') && <button className="button danger" type="button" disabled={mutation.isPending} onClick={() => { if (window.confirm(`Ban ${user.email || name}?`)) mutation.mutate({ id: user.id, action: 'ban' }) }}>Ban</button>}
              </div>
            </article>
          })}
        </div>}
        <Notice message={mutation.isError ? messageOf(mutation.error) : ''} kind="error" />
        <p className="muted small">User IDs are shown to support admin account creation. Account changes are recorded by the admin API.</p>
      </section>
    </div>
  </AdminLayout>
}
