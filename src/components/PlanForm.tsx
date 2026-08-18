import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPlan, updatePlan, type Plan } from '../lib/api'
import { Alert } from './ui/alert'
import { Button } from './ui/button'
import { Input } from './ui/input'

export function PlanForm({
  plan,
  onClose,
}: {
  plan?: Plan | null
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(plan?.name ?? '')
  const [dailyLimit, setDailyLimit] = useState(String(plan?.dailyLimit ?? 100))
  const [employeeLimit, setEmployeeLimit] = useState(String(plan?.employeeLimit ?? 5))
  const [branchLimit, setBranchLimit] = useState(String(plan?.branchLimit ?? 2))
  const [historyDays, setHistoryDays] = useState(String(plan?.historyDays ?? 30))
  const [monthlyPrice, setMonthlyPrice] = useState(plan?.monthlyPriceEtb ?? '500')
  const [yearlyPrice, setYearlyPrice] = useState(plan?.yearlyPriceEtb ?? '5000')
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: async () => {
      if (!name.trim()) throw new Error('Plan name is required.')
      if (Number.isNaN(Number(dailyLimit))) throw new Error('Daily limit must be a number.')
      if (Number(employeeLimit) < 0) throw new Error('Employee limit cannot be negative.')
      if (Number(branchLimit) < 0) throw new Error('Branch limit cannot be negative.')
      if (Number(historyDays) < 1) throw new Error('History days must be at least 1.')
      if (!/^\d+(\.\d+)?$/.test(monthlyPrice.trim())) throw new Error('Monthly price must be a number.')
      if (!/^\d+(\.\d+)?$/.test(yearlyPrice.trim())) throw new Error('Yearly price must be a number.')
      const payload = {
        name: name.trim(),
        dailyLimit: Number(dailyLimit),
        employeeLimit: Number(employeeLimit),
        branchLimit: Number(branchLimit),
        historyDays: Number(historyDays),
        monthlyPriceEtb: monthlyPrice.trim(),
        yearlyPriceEtb: yearlyPrice.trim(),
      }
      if (plan) {
        await updatePlan(plan.id, payload)
      } else {
        await createPlan(payload)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] })
      onClose()
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(message || 'Failed to save plan')
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setError(null)
        mutation.mutate()
      }}
      className="admin-content-surface space-y-5 rounded-2xl p-5 sm:p-6"
    >
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-primary">Plan editor</p>
        <h3 className="mt-1 text-h3">{plan ? 'Edit plan' : 'Create plan'}</h3>
      </div>
      {error && <Alert variant="destructive">{error}</Alert>}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="admin-field-label mb-1.5 block">Name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label className="admin-field-label mb-1.5 block">Daily limit (-1 for unlimited)</label>
          <Input type="number" value={dailyLimit} onChange={(e) => setDailyLimit(e.target.value)} required />
        </div>
        <div>
          <label className="admin-field-label mb-1.5 block">Employee limit</label>
          <Input type="number" value={employeeLimit} onChange={(e) => setEmployeeLimit(e.target.value)} required />
        </div>
        <div>
          <label className="admin-field-label mb-1.5 block">Branch limit</label>
          <Input type="number" value={branchLimit} onChange={(e) => setBranchLimit(e.target.value)} required />
        </div>
        <div>
          <label className="admin-field-label mb-1.5 block">History days</label>
          <Input type="number" value={historyDays} onChange={(e) => setHistoryDays(e.target.value)} required />
        </div>
        <div>
          <label className="admin-field-label mb-1.5 block">Monthly price (ETB)</label>
          <Input value={monthlyPrice} onChange={(e) => setMonthlyPrice(e.target.value)} required />
        </div>
        <div className="md:col-span-2">
          <label className="admin-field-label mb-1.5 block">Yearly price (ETB)</label>
          <Input value={yearlyPrice} onChange={(e) => setYearlyPrice(e.target.value)} required />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          Save Plan
        </Button>
      </div>
    </form>
  )
}
