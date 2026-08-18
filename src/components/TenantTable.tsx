import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
    getTenantSubscription,
    setTenantStatus,
    type Plan,
    type SubscriptionStatus,
    type Tenant,
    type TenantSubscription,
} from '../lib/api'
import { cn, formatDate } from '../lib/utils'
import { SubscriptionForm } from './SubscriptionForm'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { DataToolbar } from './ui/data-toolbar'
import { EmptyState } from './ui/empty-state'
import { Pagination } from './ui/pagination'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from './ui/table'
import { confirmAction, includesText, pageCount, paginate } from '../lib/table'

// ── Badge helpers ─────────────────────────────────────────────────────────

function tenantStatusBadge(status: Tenant['status']) {
  if (status === 'ACTIVE') return <Badge variant="success">ACTIVE</Badge>
  if (status === 'SUSPENDED') return <Badge variant="destructive">SUSPENDED</Badge>
  return <Badge variant="warning">{status}</Badge>
}

function subStatusBadge(status?: SubscriptionStatus | null) {
  if (!status) return <Badge variant="outline">NONE</Badge>
  const variant =
    status === 'ACTIVE'
      ? 'success'
      : status === 'TRIAL'
        ? 'warning'
        : status === 'PAST_DUE'
          ? 'warning'
          : status === 'SUSPENDED' || status === 'CANCELLED'
            ? 'destructive'
            : 'outline'
  return <Badge variant={variant}>{status}</Badge>
}

// ── Subscription cell — fetches its own sub per tenant ────────────────────

function SubscriptionCell({
  tenant,
  plans,
  onReconfigure,
}: {
  tenant: Tenant
  plans: Plan[]
  onReconfigure: (tenant: Tenant) => void
}) {
  const { data: sub, isLoading } = useQueries({
    queries: [
      {
        queryKey: ['tenantSubscription', tenant.id],
        queryFn: () => getTenantSubscription(tenant.id),
        staleTime: 30_000,
      },
    ],
  })[0] as { data: TenantSubscription | null | undefined; isLoading: boolean }

  if (isLoading) {
    return <span className="text-xs text-muted-foreground">Loading</span>
  }

  const planName = sub?.plan?.name ?? plans.find((p) => p.id === sub?.planId)?.name

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-2">
        {subStatusBadge(sub?.status)}
        {planName && <span className="text-sm font-medium">{planName}</span>}
      </div>
      {sub?.expiresAt && (
        <span
          className={cn(
            'text-xs',
            new Date(sub.expiresAt) < new Date()
              ? 'text-destructive font-medium'
              : 'text-muted-foreground',
          )}
        >
          {new Date(sub.expiresAt) < new Date() ? 'Expired ' : 'Expires '}
          {formatDate(sub.expiresAt)}
        </span>
      )}
      {!sub && (
        <span className="text-xs text-muted-foreground">No subscription</span>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={() => onReconfigure(tenant)}
      >
        {sub ? 'Reconfigure' : 'Assign plan'}
      </Button>
    </div>
  )
}

// ── Main table ────────────────────────────────────────────────────────────

export function TenantTable({
  tenants,
  plans,
}: {
  tenants: Tenant[]
  plans: Plan[]
}) {
  const queryClient = useQueryClient()
  const [reconfiguring, setReconfiguring] = useState<Tenant | null>(null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [page, setPage] = useState(0)

  const statusMutation = useMutation({
    mutationFn: ({
      tenantId,
      action,
    }: {
      tenantId: string
      action: 'activate' | 'suspend'
    }) => setTenantStatus(tenantId, action),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tenants'] }),
  })

  const filtered = tenants.filter((tenant) => {
    const matchesStatus = status === 'ALL' || tenant.status === status
    const matchesSearch =
      includesText(tenant.name, search) ||
      includesText(tenant.phone, search) ||
      includesText(tenant.email, search) ||
      includesText(tenant.businessType, search) ||
      includesText(tenant.tinNumber, search)
    return matchesStatus && matchesSearch
  })
  const count = pageCount(filtered.length)
  const rows = paginate(filtered, Math.min(page, count - 1))

  return (
    <div className="space-y-0">
      {/* Inline reconfigure form — shown above the table when active */}
      {reconfiguring && (
        <div className="border-b border-divider/80 bg-surface-variant/45 p-4 sm:p-5">
          <SubscriptionForm
            tenant={reconfiguring}
            plans={plans}
            onClose={() => setReconfiguring(null)}
          />
        </div>
      )}

      <DataToolbar
        search={search}
        onSearchChange={(value) => { setSearch(value); setPage(0) }}
        searchPlaceholder="Search tenants"
        filter={status}
        onFilterChange={(value) => { setStatus(value); setPage(0) }}
        filterOptions={[
          { label: 'All statuses', value: 'ALL' },
          { label: 'Active', value: 'ACTIVE' },
          { label: 'Suspended', value: 'SUSPENDED' },
          { label: 'Inactive', value: 'INACTIVE' },
        ]}
      />

      {rows.length ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Business</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Subscription</TableHead>
              <TableHead>Registered</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((tenant) => (
              <TableRow
                key={tenant.id}
                className={
                  reconfiguring?.id === tenant.id ? 'bg-muted/40' : undefined
                }
              >
                <TableCell>
                  <div className="font-medium text-foreground">{tenant.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {tenant.businessType ?? 'Business type unset'}
                  </div>
                  {tenant.tinNumber && (
                    <div className="text-xs text-muted-foreground">
                      TIN: {tenant.tinNumber}
                    </div>
                  )}
                </TableCell>

                <TableCell>
                  <div>{tenant.phone}</div>
                  <div className="text-xs text-muted-foreground">
                    {tenant.email ?? 'No email'}
                  </div>
                </TableCell>

                <TableCell>{tenantStatusBadge(tenant.status)}</TableCell>

                <TableCell>
                  <SubscriptionCell
                    tenant={tenant}
                    plans={plans}
                    onReconfigure={setReconfiguring}
                  />
                </TableCell>

                <TableCell className="text-sm text-muted-foreground">
                  {formatDate(tenant.createdAt)}
                </TableCell>

                <TableCell className="text-right">
                  {tenant.status === 'ACTIVE' ? (
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={statusMutation.isPending}
                      onClick={() => {
                        if (confirmAction(`Suspend ${tenant.name}?`)) {
                          statusMutation.mutate({ tenantId: tenant.id, action: 'suspend' })
                        }
                      }}
                    >
                      Suspend
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      disabled={statusMutation.isPending}
                      onClick={() => {
                        if (confirmAction(`Activate ${tenant.name}?`)) {
                          statusMutation.mutate({ tenantId: tenant.id, action: 'activate' })
                        }
                      }}
                    >
                      Activate
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <EmptyState title="No matching tenants" description="Adjust your search or status filter." />
      )}
      <Pagination page={Math.min(page, count - 1)} pageCount={count} total={filtered.length} onPageChange={setPage} />
    </div>
  )
}
