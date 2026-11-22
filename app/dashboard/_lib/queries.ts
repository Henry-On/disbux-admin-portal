'use client'

import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from './api'

export const dashboardQueryKeys = {
  overview: ['dashboard', 'overview'] as const,
  transactionsChart: (days: number) => ['dashboard', 'transactions-chart', days] as const,
  usersChart: (days: number) => ['dashboard', 'users-chart', days] as const,
  recentActivities: ['dashboard', 'recent-activities'] as const,
  transactionBreakdown: ['dashboard', 'transaction-breakdown'] as const,
  financialSummary: ['dashboard', 'financial-summary'] as const,
}

export function useDashboardOverview() {
  return useQuery({
    queryKey: dashboardQueryKeys.overview,
    queryFn: async () => (await dashboardApi.overview()).data,
  })
}

export function useDashboardTransactionsChart(days: number) {
  return useQuery({
    queryKey: dashboardQueryKeys.transactionsChart(days),
    queryFn: async () => (await dashboardApi.transactionsChart(days)).data ?? [],
  })
}

export function useDashboardUsersChart(days: number) {
  return useQuery({
    queryKey: dashboardQueryKeys.usersChart(days),
    queryFn: async () => (await dashboardApi.usersChart(days)).data ?? [],
  })
}

export function useDashboardRecentActivities() {
  return useQuery({
    queryKey: dashboardQueryKeys.recentActivities,
    queryFn: async () => (await dashboardApi.recentActivities()).data ?? [],
  })
}

export function useDashboardTransactionBreakdown() {
  return useQuery({
    queryKey: dashboardQueryKeys.transactionBreakdown,
    queryFn: async () => (await dashboardApi.transactionBreakdown()).data ?? [],
  })
}

export function useDashboardFinancialSummary() {
  return useQuery({
    queryKey: dashboardQueryKeys.financialSummary,
    queryFn: async () => (await dashboardApi.financialSummary()).data,
  })
}
