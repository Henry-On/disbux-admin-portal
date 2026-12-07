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
        <SummaryCard title="Users">
          <Metric label="Registered" value={overview?.users.total ?? '—'} />
          <Metric label="Active" value={overview?.users.active ?? '—'} />
        </SummaryCard>
        <SummaryCard title="Transactions">
          <Metric label="Total" value={overview?.transactions.total ?? '—'} />
          <Metric label="Successful" value={overview?.transactions.successful ?? '—'} />
          <Metric label="Pending" value={overview?.transactions.pending ?? '—'} />
          <Metric label="Failed" value={overview?.transactions.failed ?? '—'} />
        </SummaryCard>
        <SummaryCard title="Financial">
          <Metric
            label="Completed transaction volume"
            value={overview ? formatMoney(overview.transactions.volume) : '—'}
          />
          <Metric
            label="Total wallet balances"
            value={overview ? formatMoney(overview.wallets.totalBalance) : '—'}
          />
        </SummaryCard>
        <SummaryCard title="Operations">
          <Metric label="Disbursements" value={overview?.disbursements.total ?? '—'} />
          <Metric label="Active contests" value={overview?.contests.active ?? '—'} />
          <Metric label="Fully claimed contests" value={overview?.contests.fullyClaimed ?? '—'} />
          <Metric label="Pending claims" value={overview?.claims.pending ?? '—'} />
        </SummaryCard>
      </div>
    </section>
  )
}

function SummaryCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="stat-card summary-card">
      <h3 className="summary-card-title">{title}</h3>
      <div className="summary-metrics">
        {children}
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="summary-metric">
      <span className="summary-metric-label">{label}</span>
      <strong className="summary-metric-value">{value}</strong>
    </div>
  )
}
