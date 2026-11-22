import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatDate, formatMoney, formatShortMoney, transactionTypeLabel } from '../_lib/format'
import type {
  DashboardBreakdown,
  DashboardFinancialSummary,
  DashboardTransactionPoint,
  DashboardUserPoint,
} from '../_lib/types'

const chartColors = ['#6a007f', '#0d9488', '#e39a24', '#c14444', '#5473b8', '#8b5cf6', '#64748b']

type ChartState = { isLoading: boolean; isError: boolean }

type DashboardChartsProps = {
  days: number
  transactions: DashboardTransactionPoint[]
  transactionsState: ChartState
  users: DashboardUserPoint[]
  usersState: ChartState
  breakdown: DashboardBreakdown[]
  breakdownState: ChartState
  financial?: DashboardFinancialSummary
  financialState: ChartState
}

export function DashboardCharts({
  days,
  transactions,
  transactionsState,
  users,
  usersState,
  breakdown,
  breakdownState,
  financial,
  financialState,
}: DashboardChartsProps) {
  return (
    <div className="dashboard-chart-grid">
      <ChartPanel eyebrow={`${days}-DAY TREND`} title="Transactions over time" query={transactionsState}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={transactions} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tickFormatter={formatDate} minTickGap={24} />
            <YAxis allowDecimals={false} width={36} />
            <Tooltip labelFormatter={(label) => formatDate(String(label))} />
            <Legend />
            <Line type="monotone" dataKey="completed" name="Successful" stroke="#0d9488" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="pending" name="Pending" stroke="#e39a24" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="failed" name="Failed" stroke="#c14444" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="cancelled" name="Cancelled" stroke="#64748b" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel eyebrow={`${days}-DAY TREND`} title="New user registrations" query={usersState}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={users} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tickFormatter={formatDate} minTickGap={24} />
            <YAxis allowDecimals={false} width={36} />
            <Tooltip labelFormatter={(label) => formatDate(String(label))} />
            <Area type="monotone" dataKey="count" name="Registrations" stroke="#6a007f" fill="#eadcf0" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel eyebrow="ALL-TIME" title="Transactions by type" query={breakdownState}>
        {breakdown.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={breakdown}
                dataKey="count"
                nameKey="type"
                innerRadius={56}
                outerRadius={88}
                paddingAngle={2}
                label={({ name }) => transactionTypeLabel(String(name))}
              >
                {breakdown.map((item, index) => (
                  <Cell key={item.type} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend formatter={(value) => transactionTypeLabel(String(value))} />
            </PieChart>
          </ResponsiveContainer>
        ) : <div className="chart-empty">No transaction data yet.</div>}
      </ChartPanel>

      <ChartPanel eyebrow="ALL-TIME COMPLETED" title="Financial volume by type" query={financialState}>
        {financial?.volumeByType.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={financial.volumeByType} margin={{ top: 8, right: 12, bottom: 28, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="type" angle={-20} textAnchor="end" interval={0} height={54} />
              <YAxis tickFormatter={formatShortMoney} width={48} />
              <Tooltip formatter={(value) => formatMoney(Number(value ?? 0))} />
              <Bar dataKey="volume" name="Completed volume" fill="#6a007f" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : <div className="chart-empty">No completed transaction volume yet.</div>}
      </ChartPanel>
    </div>
  )
}

function ChartPanel({
  eyebrow,
  title,
  query,
  children,
}: {
  eyebrow: string
  title: string
  query: ChartState
  children: React.ReactNode
}) {
  return (
    <section className="panel dashboard-chart">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
        </div>
      </div>
      <div className="chart-frame">
        {query.isLoading ? <div className="chart-empty">Loading chart…</div> :
          query.isError ? <div className="chart-empty">Chart data unavailable.</div> : children}
      </div>
    </section>
  )
}
