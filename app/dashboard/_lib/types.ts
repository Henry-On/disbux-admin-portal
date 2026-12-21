export type DashboardOverview = {
  users: {
    total: number
    active: number
    suspended: number | null
  }
  transactions: {
    total: number
    successful: number
    pending: number
    failed: number
    volume: number
  }
  wallets: { totalBalance: number }
  disbursements: { total: number }
  contests: { active: number; fullyClaimed: number }
  claims: { pending: number }
  kyc: { pending: number; approved: number; rejected: number; total: number }
  recentTransactions: {
    id: string
    transactionReference: string
    type: string
    status: string
    amount: number
    createdAt: string
    user?: { username?: string } | null
  }[]
  recentRegistrations: {
    id: string
    username: string
    firstName?: string | null
    lastName?: string | null
    createdAt: string
  }[]
}

export type DashboardTransactionPoint = {
  date: string
  count: number
  completed: number
  pending: number
  failed: number
  cancelled: number
  volume: number
}

export type DashboardUserPoint = { date: string; count: number }
export type DashboardBreakdown = { type: string; count: number; volume: number }

export type DashboardFinancialSummary = {
  walletBalance: number
  completedVolume: number
  volumeByType: DashboardBreakdown[]
}

export type DashboardActivity = {
  id: string
  action: string
  target?: string | null
  status: string
  administrator: string
  createdAt: string
}
