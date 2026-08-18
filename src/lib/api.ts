import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/v1'

export type UserRole = 'PLATFORM_ADMIN' | 'OWNER' | 'MANAGER' | 'EMPLOYEE'
export type TenantStatus = 'ACTIVE' | 'SUSPENDED' | 'INACTIVE'

export type LoginResponse = {
  accessToken: string
  refreshToken: string
  user: {
    id: string
    role: UserRole
    tenantId?: string | null
    branchId?: string | null
  }
}

export type Tenant = {
  id: string
  name: string
  businessType?: string | null
  tinNumber?: string | null
  phone: string
  email?: string | null
  status: TenantStatus
  createdAt: string
  updatedAt: string
}

export type Plan = {
  id: string
  name: string
  dailyLimit: number
  employeeLimit: number
  branchLimit: number
  historyDays: number
  monthlyPriceEtb: string
  yearlyPriceEtb: string
  isActive: boolean
}

export type AdminStats = {
  tenants: number
  activeTenants: number
  fraudEvents: number
  platformAdmins: number
}

export type FraudEvent = {
  id: string
  transactionId: string
  tenantId: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  fraudType: string
  description?: string | null
  createdAt: string
}

export type VerificationStatus = 'PENDING' | 'REVIEW' | 'VERIFIED' | 'REJECTED' | 'EXPIRED' | 'LOW_RISK'

export type AdminTransaction = {
  transactionId: string
  referenceNumber: string
  tenantId: string
  tenantName: string
  branchId?: string | null
  branchName?: string | null
  scannerName?: string | null
  scannedBy?: string | null
  bankName?: string | null
  amount?: string | null
  transactionDate?: string | null
  verificationStatus: VerificationStatus
  riskScore?: number | null
  fraudFlagCount: number
  createdAt: string
}

export type AdminTransactionSummary = {
  verified: number
  rejected: number
  review: number
  pending: number
  totalAmount: string
}

export type AdminTransactionPagination = {
  page: number
  pageSize: number
  total: number
  pageCount: number
  hasNext: boolean
  hasPrevious: boolean
}

export type AdminTransactionListResponse = {
  items: AdminTransaction[]
  pagination: AdminTransactionPagination
  summary: AdminTransactionSummary
}

export type AdminTransactionFilters = {
  page: number
  pageSize: number
  search?: string
  tenantId?: string
  branchId?: string
  scannedBy?: string
  status?: VerificationStatus
  bankName?: string
  fraudOnly?: boolean
  startDate?: string
  endDate?: string
  sortBy?: 'createdAt' | 'transactionDate' | 'amount' | 'riskScore' | 'referenceNumber'
  sortOrder?: 'ASC' | 'DESC'
}

export type AdminTransactionFilterOption = {
  id: string
  label: string
  tenantId?: string | null
}

export type AdminTransactionDetail = {
  transaction: {
    id: string
    tenantId: string
    branchId?: string | null
    scannedBy?: string | null
    referenceNumber: string
    bankName?: string | null
    senderName?: string | null
    receiverName?: string | null
    amount?: string | null
    transactionDate?: string | null
    receiptImageUrl?: string | null
    verificationStatus: VerificationStatus
    riskScore?: number | null
    fraudFlags: string[]
    verificationSessionId?: string | null
    reviewedBy?: string | null
    reviewedAt?: string | null
    reviewNote?: string | null
    reviewAction?: string | null
    createdAt: string
    updatedAt: string
  }
  tenant: Tenant | null
  branch: { id: string; name: string; address?: string | null; status: string } | null
  scanner: AdminUserDetail | null
  reviewer: AdminUserDetail | null
  fields: { id: string; fieldName: string; extractedValue: string; confidenceScore: string }[]
  fraudEvents: FraudEvent[]
  verificationSession: Record<string, unknown> | null
  auditLogs: AuditLog[]
}

type AdminUserDetail = {
  id: string
  firstName: string
  lastName: string
  phone: string
  email?: string | null
  role: UserRole
}

type AuditLog = {
  id: string
  action: string
  entity?: string | null
  entityId?: string | null
  metadata: Record<string, unknown>
  createdAt: string
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as { _retry?: boolean; url?: string } | undefined
    if (
      error.response?.status !== 401 ||
      !config ||
      config._retry ||
      config.url?.includes('/auth/refresh') ||
      config.url?.includes('/auth/login')
    ) {
      throw error
    }
    config._retry = true
    await api.post('/auth/refresh')
    return api(config)
  },
)

export async function login(phone: string, password: string) {
  const { data } = await api.post<LoginResponse>('/auth/login', {
    phone,
    password,
  })
  return data
}

export async function refreshSession() {
  const { data } = await api.post<LoginResponse>('/auth/refresh')
  return data
}

export async function logout() {
  await api.post('/auth/logout')
}

export async function getCurrentUser() {
  const { data } = await api.get<LoginResponse['user'] & { firstName?: string; lastName?: string; phone?: string }>('/users/me')
  return data
}

export async function getStats() {
  const { data } = await api.get<AdminStats>('/admin/stats')
  return data
}

export async function getTenants() {
  const { data } = await api.get<Tenant[]>('/admin/tenants')
  return data
}

export async function setTenantStatus(
  tenantId: string,
  action: 'activate' | 'suspend',
) {
  const { data } = await api.patch<Tenant>(`/admin/tenants/${tenantId}/${action}`)
  return data
}

export async function getPlans() {
  const { data } = await api.get<Plan[]>('/plans')
  return data
}

export async function getFraudEvents() {
  const { data } = await api.get<FraudEvent[]>('/admin/fraud')
  return data
}

export async function getAdminTransactions(filters: AdminTransactionFilters) {
  const { data } = await api.get<AdminTransactionListResponse>('/admin/transactions', {
    params: filters,
  })
  return data
}

export async function getAdminTransactionFilterOptions(
  type: 'tenant' | 'branch' | 'employee',
  params: { q?: string; tenantId?: string; limit?: number } = {},
) {
  const { data } = await api.get<AdminTransactionFilterOption[]>('/admin/transactions/filter-options', {
    params: { type, ...params },
  })
  return data
}

export async function getAdminTransaction(id: string) {
  const { data } = await api.get<AdminTransactionDetail>(`/admin/transactions/${id}`)
  return data
}

// Plan CRUD
export async function createPlan(payload: {
  name: string
  dailyLimit: number
  employeeLimit: number
  branchLimit: number
  historyDays: number
  monthlyPriceEtb: string
  yearlyPriceEtb: string
}) {
  const { data } = await api.post<Plan>('/admin/plans', payload)
  return data
}

export async function updatePlan(
  planId: string,
  payload: {
    name?: string
    dailyLimit?: number
    employeeLimit?: number
    branchLimit?: number
    historyDays?: number
    monthlyPriceEtb?: string
    yearlyPriceEtb?: string
    isActive?: boolean
  },
) {
  const { data } = await api.patch<Plan>(`/admin/plans/${planId}`, payload)
  return data
}

// Global Registry
export type GlobalReference = {
  id: string
  referenceNumber: string
  timesUsed: number
  flaggedAsFraud: boolean
  createdAt: string
  updatedAt: string
}

export async function getRegistry() {
  const { data } = await api.get<GlobalReference[]>('/admin/registry')
  return data
}

export async function toggleRegistryFlag(id: string) {
  const { data } = await api.patch<GlobalReference>(`/admin/registry/${id}/flag`)
  return data
}

// Subscription management
export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'SUSPENDED' | 'CANCELLED'

export type TenantSubscription = {
  id: string
  tenantId: string
  planId: string
  status: SubscriptionStatus
  isActive: boolean
  startsAt: string
  expiresAt?: string | null
  activatedBy?: string | null
  createdAt: string
  updatedAt: string
  plan?: Plan | null
}

export async function getTenantSubscription(tenantId: string) {
  const { data } = await api.get<TenantSubscription | null>(
    `/admin/tenants/${tenantId}/subscription`,
  )
  return data
}

export async function getSubscriptionHistory(tenantId: string) {
  const { data } = await api.get<TenantSubscription[]>(
    `/admin/tenants/${tenantId}/subscriptions`,
  )
  return data
}

export async function createTenantSubscription(
  tenantId: string,
  payload: { planId: string; expiresAt?: string; reason?: string },
) {
  const { data } = await api.post<TenantSubscription>(
    `/admin/tenants/${tenantId}/subscription`,
    payload,
  )
  return data
}

export async function updateTenantSubscription(
  tenantId: string,
  payload: { planId?: string; expiresAt?: string; status?: SubscriptionStatus; reason?: string },
) {
  const { data } = await api.patch<TenantSubscription>(
    `/admin/tenants/${tenantId}/subscription`,
    payload,
  )
  return data
}

// Admin user management
export type AdminUserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'

export type AdminUser = {
  id: string
  firstName: string
  lastName: string
  phone: string
  email?: string | null
  status: AdminUserStatus
  lastLogin?: string | null
  createdAt: string
}

export async function getAdminUsers() {
  const { data } = await api.get<AdminUser[]>('/admin/users')
  return data
}

export async function createAdminUser(payload: {
  firstName: string
  lastName: string
  phone: string
  email?: string
  password: string
}) {
  const { data } = await api.post<AdminUser & { temporaryPassword: string }>(
    '/admin/users',
    payload,
  )
  return data
}

export async function updateAdminUser(
  id: string,
  payload: { firstName?: string; lastName?: string; phone?: string; email?: string },
) {
  const { data } = await api.patch<AdminUser>(`/admin/users/${id}`, payload)
  return data
}

export async function setAdminUserStatus(id: string, status: AdminUserStatus) {
  const { data } = await api.patch<AdminUser>(`/admin/users/${id}/status`, { status })
  return data
}
