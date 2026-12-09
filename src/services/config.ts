const API_BASE_BY_BRANCH = {
  main: 'https://disbux-production.up.railway.app/api',
  staging: 'https://disbux-dev.up.railway.app/api',
} as const

const deploymentBranch = process.env.NEXT_PUBLIC_DEPLOY_BRANCH

export const DEFAULT_API_BASE =
  deploymentBranch === 'staging' ? API_BASE_BY_BRANCH.staging : API_BASE_BY_BRANCH.main
export const DEVICE_NAME = 'Disbux Admin Portal'

export function apiBaseUrl() {
  if (typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    return 'http://localhost:4000/api'
  }
  return DEFAULT_API_BASE
}
