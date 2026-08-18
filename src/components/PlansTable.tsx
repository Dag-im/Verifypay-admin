import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { updatePlan, type Plan } from '../lib/api'
import { formatMoney } from '../lib/utils'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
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

export function PlansTable({
  plans,
  onEdit,
}: {
  plans: Plan[]
  onEdit: (plan: Plan) => void
}) {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [page, setPage] = useState(0)
  const statusMutation = useMutation({
    mutationFn: ({ planId, isActive }: { planId: string; isActive: boolean }) =>
      updatePlan(planId, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['plans'] }),
  })

  const filtered = plans.filter((plan) => {
    const matchesStatus =
      status === 'ALL' ||
      (status === 'ACTIVE' && plan.isActive) ||
      (status === 'INACTIVE' && !plan.isActive)
    return matchesStatus && includesText(plan.name, search)
  })
  const count = pageCount(filtered.length)
  const rows = paginate(filtered, Math.min(page, count - 1))

  return (
    <>
      <DataToolbar
        search={search}
        onSearchChange={(value) => { setSearch(value); setPage(0) }}
        searchPlaceholder="Search plans"
        filter={status}
        onFilterChange={(value) => { setStatus(value); setPage(0) }}
        filterOptions={[
          { label: 'All statuses', value: 'ALL' },
          { label: 'Active', value: 'ACTIVE' },
          { label: 'Inactive', value: 'INACTIVE' },
        ]}
      />
      {rows.length ? (
      <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Plan</TableHead>
          <TableHead>Daily limit</TableHead>
          <TableHead>Employees</TableHead>
          <TableHead>Branches</TableHead>
          <TableHead>History</TableHead>
          <TableHead>Monthly</TableHead>
          <TableHead>Yearly</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((plan) => (
          <TableRow key={plan.id}>
            <TableCell className="font-medium">{plan.name}</TableCell>
            <TableCell>{plan.dailyLimit === -1 ? 'Unlimited' : plan.dailyLimit}</TableCell>
            <TableCell>{plan.employeeLimit}</TableCell>
            <TableCell>{plan.branchLimit}</TableCell>
            <TableCell>{plan.historyDays} days</TableCell>
            <TableCell>{formatMoney(plan.monthlyPriceEtb)}</TableCell>
            <TableCell>{formatMoney(plan.yearlyPriceEtb)}</TableCell>
            <TableCell>
              <Badge variant={plan.isActive ? 'success' : 'outline'}>
                {plan.isActive ? 'ACTIVE' : 'INACTIVE'}
              </Badge>
            </TableCell>
            <TableCell className="text-right space-x-2">
              <Button variant="outline" size="sm" onClick={() => onEdit(plan)}>
                Edit
              </Button>
              <Button
                variant={plan.isActive ? 'destructive' : 'outline'}
                size="sm"
                disabled={statusMutation.isPending}
                onClick={() => {
                  const action = plan.isActive ? 'Deactivate' : 'Activate'
                  if (confirmAction(`${action} ${plan.name}?`)) {
                    statusMutation.mutate({ planId: plan.id, isActive: !plan.isActive })
                  }
                }}
              >
                {plan.isActive ? 'Deactivate' : 'Activate'}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
      ) : (
        <EmptyState title="No matching plans" description="Adjust your search or status filter." />
      )}
      <Pagination page={Math.min(page, count - 1)} pageCount={count} total={filtered.length} onPageChange={setPage} />
    </>
  )
}
