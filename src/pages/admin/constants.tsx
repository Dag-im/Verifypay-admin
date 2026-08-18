import { Building2, ClipboardList, ReceiptText, ShieldAlert, ShieldCheck, Users, type LucideIcon } from 'lucide-react'

export type Section = 'tenants' | 'transactions' | 'plans' | 'fraud' | 'registry' | 'users'

export const NAV_ITEMS: { key: Section; label: string; icon: LucideIcon; to: string }[] = [
  { key: 'tenants', label: 'Tenants', icon: Building2, to: '/admin/tenants' },
  { key: 'transactions', label: 'Transactions', icon: ReceiptText, to: '/admin/transactions' },
  { key: 'plans', label: 'Plans', icon: ClipboardList, to: '/admin/plans' },
  { key: 'fraud', label: 'Fraud', icon: ShieldAlert, to: '/admin/fraud' },
  { key: 'registry', label: 'Registry', icon: ShieldCheck, to: '/admin/registry' },
  { key: 'users', label: 'Users', icon: Users, to: '/admin/users' },
]

export const SECTION_META: Record<Section, { title: string; description: string }> = {
  tenants: { title: 'Tenant management', description: 'Activate businesses, review subscription state, and assign plans.' },
  transactions: { title: 'Transaction history', description: 'Search and investigate transactions across every tenant.' },
  plans: { title: 'Subscription plans', description: 'Create and maintain pricing, limits, and availability.' },
  fraud: { title: 'Fraud review', description: 'Monitor provider, duplicate, and registry risk signals.' },
  registry: { title: 'Global registry', description: 'Track cross-tenant reference reuse and fraud flags.' },
  users: { title: 'Admin users', description: 'Manage platform administrator access.' },
}

export function getSectionFromPath(pathname: string): Section {
  if (pathname.startsWith('/admin/transactions')) return 'transactions'
  if (pathname.startsWith('/admin/plans')) return 'plans'
  if (pathname.startsWith('/admin/fraud')) return 'fraud'
  if (pathname.startsWith('/admin/registry')) return 'registry'
  if (pathname.startsWith('/admin/users')) return 'users'
  return 'tenants'
}
