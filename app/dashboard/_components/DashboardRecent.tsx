import { formatDateTime, formatMoney, transactionTypeLabel } from '../_lib/format'
import type { DashboardActivity, DashboardOverview } from '../_lib/types'

type DashboardRecentProps = {
  overview?: DashboardOverview
  overviewLoading: boolean
  overviewError: boolean
  activities: DashboardActivity[]
  activitiesLoading: boolean
  activitiesError: boolean
}

export function DashboardRecent({
  overview,
  overviewLoading,
  overviewError,
  activities,
  activitiesLoading,
  activitiesError,
}: DashboardRecentProps) {
  return (
    <>
      <section className="dashboard-section panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LATEST</p>
            <h2>Recent transactions and registrations</h2>
          </div>
        </div>
        <div className="dashboard-recent-grid">
          <RecentList title="Transactions" loading={overviewLoading} error={overviewError}>
            {overview?.recentTransactions.length ? overview.recentTransactions.map((transaction) => (
              <div className="dashboard-list-row" key={transaction.id}>
                <div className="dashboard-list-main">
                  <strong>{transaction.transactionReference}</strong>
                  <span>{transactionTypeLabel(transaction.type)} · {transaction.user?.username ?? 'System'}</span>
                  <small>{formatDateTime(transaction.createdAt)}</small>
                </div>
                <div className="dashboard-list-side">
                  <strong>{formatMoney(transaction.amount)}</strong>
                  <span className={`dashboard-status ${transaction.status.toLowerCase()}`}>
                    {transaction.status.replaceAll('_', ' ')}
                  </span>
                </div>
              </div>
            )) : <p className="chart-empty">No recent transactions.</p>}
          </RecentList>

          <RecentList title="New users" loading={overviewLoading} error={overviewError}>
            {overview?.recentRegistrations.length ? overview.recentRegistrations.map((user) => {
              const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username
              return (
                <div className="dashboard-list-row" key={user.id}>
                  <div className="dashboard-list-main">
                    <strong>{name}</strong>
                    <span>@{user.username}</span>
                  </div>
                  <small>{formatDateTime(user.createdAt)}</small>
                </div>
              )
            }) : <p className="chart-empty">No recent registrations.</p>}
          </RecentList>
        </div>
      </section>

      <section className="dashboard-section panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ADMIN LOG</p>
            <h2>Recent administrative activity</h2>
          </div>
        </div>
        {activitiesLoading ? <div className="empty-state">Loading activity…</div> :
          activitiesError ? <div className="chart-empty">Activity data unavailable.</div> :
            activities.length ? (
              <div className="dashboard-activity-list">
                {activities.map((activity) => (
                  <div className="dashboard-activity-row" key={activity.id}>
                    <div>
                      <strong>{activity.action}</strong>
                      <span>
                        {activity.administrator}
                        {activity.target ? ` · ${activity.target}` : ''}
                      </span>
                    </div>
                    <small>{formatDateTime(activity.createdAt)}</small>
                  </div>
                ))}
              </div>
            ) : (
              <div className="chart-empty">No administrative activity recorded yet.</div>
            )}
      </section>
    </>
  )
}

function RecentList({
  title,
  loading,
  error,
  children,
}: {
  title: string
  loading: boolean
  error: boolean
  children: React.ReactNode
}) {
  return (
    <div className="dashboard-recent-column">
      <h3>{title}</h3>
      {loading ? <div className="chart-empty">Loading…</div> :
        error ? <div className="chart-empty">Data unavailable.</div> : children}
    </div>
  )
}
