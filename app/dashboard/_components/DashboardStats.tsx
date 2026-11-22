import { formatMoney } from '../_lib/format'
import type { DashboardOverview } from '../_lib/types'

export function DashboardStats({ overview }: { overview?: DashboardOverview }) {
  return (
    <section className="dashboard-section" aria-label="Platform totals">
      <div className="section-heading">
        <div>
          <p className="eyebrow">PLATFORM TOTALS</p>
          <h2>At a glance</h2>
        </div>
      </div>
      <div className="stat-grid" aria-live="polite">
        <Stat label="Registered users" value={overview?.users.total ?? '—'} />
        <Stat
          label="Active users"
          value={overview?.users.active ?? '—'}
          sub="with an unexpired session"
        />
        <Stat
          label="Suspended users"
          value={overview?.users.suspended ?? 'Not tracked'}
          sub="No global suspension status in the current user model"
        />
        <Stat label="Transactions" value={overview?.transactions.total ?? '—'} />
        <Stat label="Successful transactions" value={overview?.transactions.successful ?? '—'} />
        <Stat label="Pending transactions" value={overview?.transactions.pending ?? '—'} />
        <Stat label="Failed transactions" value={overview?.transactions.failed ?? '—'} />
        <Stat
          label="Completed transaction volume"
          value={overview ? formatMoney(overview.transactions.volume) : '—'}
        />
        <Stat
          label="Total wallet balances"
          value={overview ? formatMoney(overview.wallets.totalBalance) : '—'}
        />
        <Stat label="Disbursements" value={overview?.disbursements.total ?? '—'} />
        <Stat label="Active contests" value={overview?.contests.active ?? '—'} />
        <Stat label="Fully claimed contests" value={overview?.contests.fullyClaimed ?? '—'} />
        <Stat label="Pending claims" value={overview?.claims.pending ?? '—'} />
      </div>
    </section>
  )
}

function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  )
}
