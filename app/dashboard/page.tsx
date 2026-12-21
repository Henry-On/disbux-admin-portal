'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AdminLayout, Notice } from '@/components/AdminLayout'
import {
  useDashboardFinancialSummary,
  useDashboardOverview,
  useDashboardRecentActivities,
  useDashboardTransactionBreakdown,
  useDashboardTransactionsChart,
  useDashboardUsersChart,
} from './_lib/queries'
import { DashboardCharts } from './_components/DashboardCharts'
import { DashboardRecent } from './_components/DashboardRecent'
import { DashboardStats } from './_components/DashboardStats'

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Could not load dashboard data.'
}

export default function DashboardPage() {
  const [days, setDays] = useState(30)
  const overviewQuery = useDashboardOverview()
  const transactionsChartQuery = useDashboardTransactionsChart(days)
  const usersChartQuery = useDashboardUsersChart(days)
  const breakdownQuery = useDashboardTransactionBreakdown()
  const financialQuery = useDashboardFinancialSummary()
  const activitiesQuery = useDashboardRecentActivities()
  const queries = [
    overviewQuery,
    transactionsChartQuery,
    usersChartQuery,
    breakdownQuery,
    financialQuery,
    activitiesQuery,
  ]
  const firstError = queries.find((query) => query.isError)
  const isRefreshing = queries.some((query) => query.isFetching)

  async function refresh() {
    await Promise.all(queries.map((query) => query.refetch()))
  }

  return (
    <AdminLayout requiredPermission="dashboard.view">
      <div className="portal-content dashboard-content">
        <div className="welcome">
          <div>
            <p className="eyebrow">DISBUX OPERATIONS</p>
            <h1>Dashboard</h1>
            <p className="muted">A live overview of users, transactions and platform activity.</p>
          </div>
          <div className="dashboard-controls">
            <label className="sr-only" htmlFor="dashboard-days">Chart date range</label>
            <select
              id="dashboard-days"
              value={days}
              onChange={(event) => setDays(Number(event.target.value))}
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
            <button className="button outline" type="button" onClick={() => void refresh()} disabled={isRefreshing}>
              {isRefreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>

        <Notice message={firstError ? messageOf(firstError.error) : ''} kind="error" />

        <DashboardStats overview={overviewQuery.data} />

        {overviewQuery.data && (overviewQuery.data.kyc.pending > 0 || overviewQuery.data.claims.pending > 0) ? (
          <section className="attention-strip" aria-label="Needs attention">
            <strong>Needs your attention:</strong>
            {overviewQuery.data.kyc.pending > 0 ? (
              <Link href="/kyc">{overviewQuery.data.kyc.pending} KYC submission{overviewQuery.data.kyc.pending === 1 ? '' : 's'} waiting</Link>
            ) : null}
            {overviewQuery.data.claims.pending > 0 ? (
              <span>{overviewQuery.data.claims.pending} claim{overviewQuery.data.claims.pending === 1 ? '' : 's'} waiting for approval</span>
            ) : null}
          </section>
        ) : null}

        <DashboardCharts
          days={days}
          transactions={transactionsChartQuery.data ?? []}
          transactionsState={transactionsChartQuery}
          users={usersChartQuery.data ?? []}
          usersState={usersChartQuery}
          breakdown={breakdownQuery.data ?? []}
          breakdownState={breakdownQuery}
          financial={financialQuery.data}
          financialState={financialQuery}
        />

        <DashboardRecent
          overview={overviewQuery.data}
          overviewLoading={overviewQuery.isLoading}
          overviewError={overviewQuery.isError}
          activities={activitiesQuery.data ?? []}
          activitiesLoading={activitiesQuery.isLoading}
          activitiesError={activitiesQuery.isError}
        />

        <section className="dashboard-section panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">SHORTCUTS</p>
              <h2>Manage the app</h2>
            </div>
          </div>
          <div className="action-grid">
            <Link className="action-card" href="/kyc">
              <h3>Review KYC</h3>
              <p>Approve or reject identity submissions. Approvals verify the user and create their funding account.</p>
            </Link>
            <Link className="action-card" href="/announcements">
              <h3>Post announcement</h3>
              <p>Broadcast to every user through the app and its notification channels.</p>
            </Link>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
