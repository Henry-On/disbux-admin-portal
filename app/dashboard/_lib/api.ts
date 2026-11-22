import { apiRequest } from '@/services/api'
import type {
  DashboardActivity,
  DashboardBreakdown,
  DashboardFinancialSummary,
  DashboardOverview,
  DashboardTransactionPoint,
  DashboardUserPoint,
} from './types'

export const dashboardApi = {
  overview: () => apiRequest<DashboardOverview>('/dashboard/overview'),
  transactionsChart: (days: number) =>
    apiRequest<DashboardTransactionPoint[]>(`/dashboard/transactions-chart?days=${days}`),
  usersChart: (days: number) =>
    apiRequest<DashboardUserPoint[]>(`/dashboard/users-chart?days=${days}`),
  recentActivities: () =>
    apiRequest<DashboardActivity[]>('/dashboard/recent-activities?limit=8'),
  transactionBreakdown: () =>
    apiRequest<DashboardBreakdown[]>('/dashboard/transaction-breakdown'),
  financialSummary: () =>
    apiRequest<DashboardFinancialSummary>('/dashboard/financial-summary'),
}
