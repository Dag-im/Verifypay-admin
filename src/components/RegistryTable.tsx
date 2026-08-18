import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toggleRegistryFlag, type GlobalReference } from '../lib/api'
import { formatDate } from '../lib/utils'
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

export function RegistryTable({ registry }: { registry: GlobalReference[] }) {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [page, setPage] = useState(0)
  const flagMutation = useMutation({
    mutationFn: (id: string) => toggleRegistryFlag(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['registry'] }),
  })

  const filtered = registry.filter((ref) => {
    const matchesStatus =
      status === 'ALL' ||
      (status === 'FLAGGED' && ref.flaggedAsFraud) ||
      (status === 'CLEAN' && !ref.flaggedAsFraud)
    return matchesStatus && includesText(ref.referenceNumber, search)
  })
  const count = pageCount(filtered.length)
  const rows = paginate(filtered, Math.min(page, count - 1))

  return (
    <>
      <DataToolbar
        search={search}
        onSearchChange={(value) => { setSearch(value); setPage(0) }}
        searchPlaceholder="Search reference numbers"
        filter={status}
        onFilterChange={(value) => { setStatus(value); setPage(0) }}
        filterOptions={[
          { label: 'All references', value: 'ALL' },
          { label: 'Flagged fraud', value: 'FLAGGED' },
          { label: 'Clean', value: 'CLEAN' },
        ]}
      />
      {rows.length ? (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Reference Number</TableHead>
          <TableHead>Times Used</TableHead>
          <TableHead>Fraud Status</TableHead>
          <TableHead>Last Updated</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((ref) => (
          <TableRow key={ref.id} className={ref.flaggedAsFraud ? 'bg-destructive/5' : undefined}>
            <TableCell className="font-mono">{ref.referenceNumber}</TableCell>
            <TableCell>{ref.timesUsed}</TableCell>
            <TableCell>
              <Badge variant={ref.flaggedAsFraud ? 'destructive' : 'success'}>
                {ref.flaggedAsFraud ? 'FLAGGED FRAUD' : 'CLEAN'}
              </Badge>
            </TableCell>
            <TableCell>{formatDate(ref.updatedAt)}</TableCell>
            <TableCell className="text-right">
              <Button
                variant={ref.flaggedAsFraud ? 'outline' : 'destructive'}
                size="sm"
                disabled={flagMutation.isPending}
                onClick={() => {
                  const action = ref.flaggedAsFraud ? 'mark clean' : 'flag as fraud'
                  if (confirmAction(`Are you sure you want to ${action} reference ${ref.referenceNumber}?`)) {
                    flagMutation.mutate(ref.id)
                  }
                }}
              >
                {ref.flaggedAsFraud ? 'Unflag Clean' : 'Flag Fraud'}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
      ) : (
        <EmptyState title="No matching references" description="Adjust your search or fraud-status filter." />
      )}
      <Pagination page={Math.min(page, count - 1)} pageCount={count} total={filtered.length} onPageChange={setPage} />
    </>
  )
}
