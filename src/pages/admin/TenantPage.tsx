import { useQuery } from '@tanstack/react-query'
import { TenantTable } from '../../components/TenantTable'
import { EmptyState } from '../../components/ui/empty-state'
import { getPlans, getTenants } from '../../lib/api'
import { AdminContent, AdminPage } from './AdminPage'

export function TenantPage() {
  const tenants = useQuery({ queryKey: ['tenants'], queryFn: getTenants })
  const plans = useQuery({ queryKey: ['plans'], queryFn: getPlans })

  return (
    <AdminPage
      eyebrow="Tenants"
      title="Tenant command center"
      description="Review business health, subscription state, and activation controls from a single operational view."
    >
      <AdminContent>
        {tenants.isLoading || plans.isLoading ? <EmptyState title="Loading tenants" description="Fetching tenants and subscription plans." /> : tenants.data?.length ? <TenantTable tenants={tenants.data} plans={plans.data ?? []} /> : <EmptyState title="No tenants found" description="Newly registered businesses will appear here." />}
      </AdminContent>
    </AdminPage>
  )
}
