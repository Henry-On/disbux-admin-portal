import Link from 'next/link'
import { formatCount, formatMoney } from '../_lib/format'
import type { DashboardOverview } from '../_lib/types'

export function DashboardStats({ overview }: { overview?: DashboardOverview }) {
  const dash = '—'
  return (
    <section className="dashboard-section" aria-label="Platform totals">
      <div className="section-heading">
        <div>
          <p className="eyebrow">PLATFORM TOTALS</p>
          <h2>At a glance</h2>
        </div>
        <p className="muted small">Live totals from the database. Nothing here is sampled or estimated.</p>
      </div>
      <div className="kpi-grid" aria-live="polite">
        <KpiCard
          label="Registered users"
          value={overview ? formatCount(overview.users.total) : dash}
          sub={overview ? `${formatCount(overview.users.active)} with an active session` : 'Waiting for data'}
        />
        <KpiCard
          label="Wallet balances held"
          value={overview ? formatMoney(overview.wallets.totalBalance) : dash}
          sub="Sum of every user wallet balance"
        />
        <KpiCard
          label="Completed volume"
          value={overview ? formatMoney(overview.transactions.volume) : dash}
          sub={overview ? `From ${formatCount(overview.transactions.successful)} successful transactions` : 'Waiting for data'}
        />
        <KpiCard
          label="Transactions"
          value={overview ? formatCount(overview.transactions.total) : dash}
          sub={overview
            ? `${formatCount(overview.transactions.pending)} pending · ${formatCount(overview.transactions.failed)} failed`
            : 'Waiting for data'}
        />
        <KpiCard
          label="KYC waiting for review"
          value={overview ? formatCount(overview.kyc.pending) : dash}
          sub={overview
            ? `${formatCount(overview.kyc.approved)} approved · ${formatCount(overview.kyc.rejected)} rejected`
            : 'Waiting for data'}
          href="/kyc"
          action={overview && overview.kyc.pending > 0 ? 'Review now' : undefined}
        />
        <KpiCard
          label="Claims waiting"
          value={overview ? formatCount(overview.claims.pending) : dash}
          sub={overview
            ? `${formatCount(overview.contests.active)} active contests · ${formatCount(overview.disbursements.total)} withdrawals`
            : 'Waiting for data'}
        />
      </div>
    </section>
  )
}

function KpiCard({
  label,
  value,
  sub,
  href,
  action,
}: {
  label: string
  value: string
  sub: string
  href?: string
  action?: string
}) {
  const body = (
    <>
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{value}</strong>
      <span className="kpi-sub">{sub}</span>
      {action ? <span className="kpi-action">{action} →</span> : null}
    </>
  )
  if (href) {
    return (
      <Link className="kpi-card is-link" href={href} aria-label={`${label}: ${value}. ${sub}`}>
        {body}
      </Link>
    )
  }
  return <div className="kpi-card">{body}</div>
}
