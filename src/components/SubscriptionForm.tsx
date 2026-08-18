import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import {
    createTenantSubscription,
    getSubscriptionHistory,
    getTenantSubscription,
    updateTenantSubscription,
    type Plan,
    type SubscriptionStatus,
    type Tenant,
    type TenantSubscription,
} from '../lib/api'
import { cn, formatDate } from '../lib/utils'
import { Alert } from './ui/alert'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Select } from './ui/select'

const EDITABLE_STATUSES: SubscriptionStatus[] = ['ACTIVE', 'TRIAL']
const ALL_STATUSES: SubscriptionStatus[] = ['TRIAL', 'ACTIVE', 'SUSPENDED', 'CANCELLED']

function subBadge(status?: SubscriptionStatus | null) {
  if (!status) return <Badge variant="outline">NONE</Badge>
  const variant =
    status === 'ACTIVE' ? 'success'
    : status === 'TRIAL' ? 'warning'
    : status === 'PAST_DUE' ? 'warning'
    : status === 'SUSPENDED' || status === 'CANCELLED' ? 'destructive'
    : 'outline'
  return <Badge variant={variant}>{status}</Badge>
}

function toDateInput(iso?: string | null) {
  return iso ? iso.slice(0, 10) : ''
}

// ── History table ─────────────────────────────────────────────────────────

function HistoryTable({ history }: { history: TenantSubscription[] }) {
  if (!history.length) return null
  return (
    <div className="mt-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
        Subscription history
      </p>
      <div className="overflow-hidden rounded-xl border border-border/70 bg-surface/70">
        <table className="w-full text-sm">
          <thead className="bg-surface-variant/70">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Plan</th>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Started</th>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Expired</th>
            </tr>
          </thead>
          <tbody>
            {history.map((row) => (
              <tr
                key={row.id}
                className={cn(
                  'border-t border-border',
                  row.isActive ? 'bg-surface' : 'bg-muted/20 text-muted-foreground',
                )}
              >
                <td className="px-3 py-2 font-medium">
                  {row.plan?.name ?? row.planId.slice(0, 8) + '…'}
                  {row.isActive && (
                    <span className="ml-2 text-xs text-primary font-semibold">current</span>
                  )}
                </td>
                <td className="px-3 py-2">{subBadge(row.status)}</td>
                <td className="px-3 py-2">{formatDate(row.startsAt)}</td>
                <td className="px-3 py-2">{formatDate(row.expiresAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Main form ─────────────────────────────────────────────────────────────

export function SubscriptionForm({
  tenant,
  plans,
  onClose,
}: {
  tenant: Tenant
  plans: Plan[]
  onClose: () => void
}) {
  const queryClient = useQueryClient()

  const { data: current, isLoading } = useQuery({
    queryKey: ['tenantSubscription', tenant.id],
    queryFn: () => getTenantSubscription(tenant.id),
  })

  const { data: history = [] } = useQuery({
    queryKey: ['tenantSubscriptionHistory', tenant.id],
    queryFn: () => getSubscriptionHistory(tenant.id),
  })

  const [planId, setPlanId] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [status, setStatus] = useState<SubscriptionStatus>('ACTIVE')
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  // When current sub is not editable the admin can opt to create a new one
  const [forceCreate, setForceCreate] = useState(false)

  useEffect(() => {
    if (current && !forceCreate) {
      setPlanId(current.planId)
      setExpiresAt(toDateInput(current.expiresAt))
      setStatus(current.status)
    } else if (plans.length) {
      setPlanId(plans[0].id)
    }
  }, [current, plans, forceCreate])

  const isEditable = forceCreate || !current || EDITABLE_STATUSES.includes(current.status)
  // When forceCreate is true we always POST, otherwise use current to decide
  const isCreating = forceCreate || !current

  const mutation = useMutation({
    mutationFn: () => {
      const payload = { planId, expiresAt: expiresAt || undefined, reason: reason || undefined }
      if (isCreating) return createTenantSubscription(tenant.id, payload)
      return updateTenantSubscription(tenant.id, { ...payload, status })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] })
      queryClient.invalidateQueries({ queryKey: ['tenantSubscription', tenant.id] })
      queryClient.invalidateQueries({ queryKey: ['tenantSubscriptionHistory', tenant.id] })
      onClose()
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Failed to save subscription'
      setError(msg)
    },
  })

  const selectedPlan = plans.find((p) => p.id === planId)

  return (
    <div className="admin-content-surface space-y-5 rounded-2xl p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-primary">Subscription editor</p>
          <h3 className="mt-1 text-h3">
            {current ? 'Reconfigure subscription' : 'Create subscription'} —{' '}
            <span className="text-muted-foreground">{tenant.name}</span>
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {current
              ? isEditable
                ? 'Changes update the current active subscription and are logged to the audit trail.'
                : `This subscription is ${current.status} and cannot be modified. Create a new one instead.`
              : 'No subscription exists yet. This will create the first one.'}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
      </div>

      {/* Current state banner */}
      {!isLoading && (
        <div className="space-y-1 rounded-xl border border-border/70 bg-surface-variant/70 px-4 py-3 text-sm">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-muted-foreground w-20 shrink-0">Current</span>
            {subBadge(current?.status)}
            {current?.plan && <span className="font-medium">{current.plan.name}</span>}
            {!current && <span className="text-muted-foreground">No subscription</span>}
          </div>
          {current?.expiresAt && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground w-20 shrink-0">Expires</span>
              <span className={new Date(current.expiresAt) < new Date() ? 'text-destructive font-medium' : ''}>
                {formatDate(current.expiresAt)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <Alert variant="destructive">{error}</Alert>
      )}

      {/* Form — disabled when current sub is not editable */}
      {isEditable && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="admin-field-label mb-1.5 block">Plan</label>
              <Select value={planId} onChange={(e) => setPlanId(e.target.value)} className="w-full">
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>{plan.name}</option>
                ))}
              </Select>
              {selectedPlan && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {selectedPlan.dailyLimit === -1 ? 'Unlimited' : selectedPlan.dailyLimit} verif/day
                  · {selectedPlan.employeeLimit === -1 ? 'Unlimited' : selectedPlan.employeeLimit} employees
                  · {selectedPlan.branchLimit === -1 ? 'Unlimited' : selectedPlan.branchLimit} branches
                </p>
              )}
            </div>

            <div>
              <label className="admin-field-label mb-1.5 block">
                Expiry date <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <Input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            </div>

            {/* Status selector — only on reconfigure, not on create */}
            {current && (
              <div>
                <label className="admin-field-label mb-1.5 block">Status</label>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as SubscriptionStatus)}
                  className="w-full"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </div>
            )}

            <div className={current ? '' : 'md:col-span-2'}>
              <label className="admin-field-label mb-1.5 block">
                Reason <span className="text-muted-foreground font-normal">(audit log)</span>
              </label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Offline annual payment, plan upgrade request"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              disabled={!planId || mutation.isPending}
              onClick={() => { setError(null); mutation.mutate() }}
            >
              {mutation.isPending
                ? 'Saving'
                : current ? 'Update subscription' : 'Create subscription'}
            </Button>
          </div>
        </>
      )}

      {/* Non-editable state: offer to create a new one */}
      {!isEditable && current && (
        <div className="space-y-3 rounded-xl border border-warning/25 bg-warning/15 px-4 py-3 text-sm">
          <p className="text-warning-foreground">
            This subscription is <strong>{current.status}</strong> and cannot be modified.
            You can create a fresh subscription which will replace it.
          </p>
          <Button size="sm" onClick={() => setForceCreate(true)}>
            Create new subscription
          </Button>
        </div>
      )}

      {/* History */}
      <HistoryTable history={history} />
    </div>
  )
}
