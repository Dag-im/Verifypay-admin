import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PlanForm } from '../../components/PlanForm'
import { PlansTable } from '../../components/PlansTable'
import { EmptyState } from '../../components/ui/empty-state'
import { Button } from '../../components/ui/button'
import { getPlans, type Plan } from '../../lib/api'
import { AdminContent, AdminPage } from './AdminPage'

export function PlansPage() {
  const [editingPlan, setEditingPlan] = useState<Plan | null | undefined>(undefined)
  const plans = useQuery({ queryKey: ['plans'], queryFn: getPlans })

  return (
    <AdminPage
      eyebrow="Plans"
      title="Subscription architecture"
      description="Design pricing tiers, operational limits, and availability without losing sight of production usage."
      actions={<Button size="sm" onClick={() => setEditingPlan(null)}>Create plan</Button>}
    >
      {editingPlan !== undefined && <PlanForm plan={editingPlan} onClose={() => setEditingPlan(undefined)} />}
      <AdminContent>
        {plans.isLoading ? <EmptyState title="Loading plans" description="Fetching subscription plan configuration." /> : plans.data?.length ? <PlansTable plans={plans.data} onEdit={(plan) => setEditingPlan(plan)} /> : <EmptyState title="No plans found" description="Create a plan to start assigning subscriptions." />}
      </AdminContent>
    </AdminPage>
  )
}
