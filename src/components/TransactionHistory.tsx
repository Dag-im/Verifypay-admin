import { useQuery } from '@tanstack/react-query';
import {
  Check,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Filter,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  getAdminTransactionFilterOptions,
  getAdminTransactions,
  type AdminTransactionFilterOption,
  type AdminTransactionFilters,
  type VerificationStatus,
} from '../lib/api';
import { formatDate, formatMoney } from '../lib/utils';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { EmptyState } from './ui/empty-state';
import { Input } from './ui/input';
import { Pagination } from './ui/pagination';
import { Panel, PanelContent, PanelHeader, PanelTitle } from './ui/panel';
import { StatCard } from './ui/stat-card';
import { Select } from './ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';

const PAGE_SIZES = [25, 50, 100];
const STATUS_OPTIONS: { label: string; value: VerificationStatus | '' }[] = [
  { label: 'All statuses', value: '' },
  { label: 'Verified', value: 'VERIFIED' },
  { label: 'Review', value: 'REVIEW' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Pending', value: 'PENDING' },
];

function useDebounced(value: string, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function FilterCombobox({
  label,
  value,
  onChange,
  type,
  tenantId,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (option: AdminTransactionFilterOption | null) => void;
  type: 'tenant' | 'branch' | 'employee';
  tenantId?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedLabel, setSelectedLabel] = useState('');
  const debouncedSearch = useDebounced(search);
  const options = useQuery({
    queryKey: ['transaction-filter-options', type, debouncedSearch, tenantId],
    queryFn: () =>
      getAdminTransactionFilterOptions(type, {
        q: debouncedSearch,
        tenantId,
        limit: 20,
      }),
    enabled: !disabled && open,
    staleTime: 30_000,
  });
  const selectedOption = options.data?.find((option) => option.id === value);
  const displayValue = value
    ? (selectedOption?.label ?? selectedLabel ?? value)
    : '';

  return (
    <div className="relative min-w-47.5">
      <label className="mb-1 block text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        className="flex h-10 w-full items-center justify-between rounded-lg border border-input/80 bg-surface/75 px-3 text-left text-sm text-foreground shadow-sm outline-none transition-colors hover:border-ring/60 focus:ring-2 focus:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className={displayValue ? 'truncate' : 'text-muted-foreground'}>
          {displayValue || `Select ${label.toLowerCase()}`}
        </span>
        <ChevronDown size={15} className="shrink-0 text-muted-foreground" />
      </button>
      {open && !disabled && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-20 w-full min-w-57.5 rounded-xl border border-border/70 bg-surface/95 p-2 shadow-lg backdrop-blur-xl">
          <div className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${label.toLowerCase()}`}
              className="pl-8"
            />
          </div>
          <div className="mt-1 max-h-52 overflow-auto">
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-muted"
              onClick={() => {
                setSelectedLabel('');
                onChange(null);
                setOpen(false);
              }}
            >
              All {label.toLowerCase()}s
              {!value && <Check size={14} className="text-primary" />}
            </button>
            {options.isLoading && (
              <p className="px-2 py-3 text-sm text-muted-foreground">
                Searching...
              </p>
            )}
            {options.data?.map((option) => (
              <button
                type="button"
                key={option.id}
                className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-muted"
                onClick={() => {
                  setSelectedLabel(option.label);
                  onChange(option);
                  setOpen(false);
                }}
              >
                <span className="truncate">{option.label}</span>
                {value === option.id && (
                  <Check size={14} className="text-primary" />
                )}
              </button>
            ))}
            {!options.isLoading && !options.data?.length && (
              <p className="px-2 py-3 text-sm text-muted-foreground">
                No matches
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function statusBadge(status: VerificationStatus) {
  if (status === 'VERIFIED' || status === 'LOW_RISK')
    return <Badge variant="success">{status}</Badge>;
  if (status === 'REJECTED')
    return <Badge variant="destructive">{status}</Badge>;
  if (status === 'REVIEW') return <Badge variant="warning">{status}</Badge>;
  return <Badge variant="outline">{status}</Badge>;
}

function parseFilters(params: URLSearchParams): AdminTransactionFilters {
  const page = Number(params.get('page') ?? '1');
  const pageSize = Number(params.get('pageSize') ?? '25');
  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : 25,
    search: params.get('search') || undefined,
    tenantId: params.get('tenantId') || undefined,
    branchId: params.get('branchId') || undefined,
    scannedBy: params.get('scannedBy') || undefined,
    status: (params.get('status') as VerificationStatus | null) || undefined,
    bankName: params.get('bankName') || undefined,
    fraudOnly: params.get('fraudOnly') === 'true',
    startDate: params.get('startDate') || undefined,
    endDate: params.get('endDate') || undefined,
    sortBy:
      (params.get('sortBy') as AdminTransactionFilters['sortBy']) ||
      'createdAt',
    sortOrder:
      (params.get('sortOrder') as AdminTransactionFilters['sortOrder']) ||
      'DESC',
  };
}

export function TransactionHistory({
  onOpenTransaction,
}: {
  onOpenTransaction: (id: string) => void;
}) {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);
  const [tenantLabel, setTenantLabel] = useState('');
  const [branchLabel, setBranchLabel] = useState('');
  const [employeeLabel, setEmployeeLabel] = useState('');
  const transactions = useQuery({
    queryKey: ['admin-transactions', filters],
    queryFn: () => getAdminTransactions(filters),
    placeholderData: (previous) => previous,
  });

  function updateParams(
    updates: Record<string, string | undefined>,
    resetPage = true
  ) {
    const next = new URLSearchParams(params);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (resetPage) next.set('page', '1');
    setParams(next);
  }

  function clearFilters() {
    setTenantLabel('');
    setBranchLabel('');
    setEmployeeLabel('');
    setParams(
      new URLSearchParams({ page: '1', pageSize: String(filters.pageSize) })
    );
  }

  const data = transactions.data;
  const response = data ?? {
    items: [],
    pagination: {
      page: 1,
      pageSize: filters.pageSize,
      total: 0,
      pageCount: 1,
      hasNext: false,
      hasPrevious: false,
    },
    summary: {
      verified: 0,
      rejected: 0,
      review: 0,
      pending: 0,
      totalAmount: '0.00',
    },
  };
  const rows = data?.items ?? [];
  const summary = data?.summary;

  if (!data && !transactions.isLoading && !transactions.isError) {
    return (
      <EmptyState
        title="No transaction response"
        description="The server returned no transaction data."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Matching transactions"
          value={data?.pagination.total ?? 'Loading'}
          icon={<Filter size={18} />}
          caption="Current filters"
        />
        <StatCard
          label="Verified"
          value={summary?.verified ?? 'Loading'}
          icon={<Check size={18} />}
          tone="success"
        />
        <StatCard
          label="Needs review"
          value={summary?.review ?? 'Loading'}
          icon={<Filter size={18} />}
          tone="warning"
        />
        <StatCard
          label="Rejected"
          value={summary?.rejected ?? 'Loading'}
          icon={<X size={18} />}
          tone="destructive"
        />
        <StatCard
          label="Total amount"
          value={summary ? formatMoney(summary.totalAmount) : 'Loading'}
          icon={<span className="text-sm font-semibold">ETB</span>}
          tone="accent"
        />
      </div>

      <Panel>
        <PanelHeader>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <PanelTitle>All transaction history</PanelTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Search and investigate transactions across every tenant.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="xl:col-span-2">
              <label
                className="mb-1 block text-xs font-medium text-muted-foreground"
                htmlFor="transaction-search"
              >
                Search
              </label>
              <div className="relative">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="transaction-search"
                  className="pl-9"
                  value={filters.search ?? ''}
                  onChange={(event) =>
                    updateParams({ search: event.target.value || undefined })
                  }
                  placeholder="Reference, sender, receiver, ID, or tenant"
                />
              </div>
            </div>
            <FilterCombobox
              label="Tenant"
              type="tenant"
              value={filters.tenantId ?? ''}
              onChange={(option) => {
                setTenantLabel(option?.label ?? '');
                setBranchLabel('');
                setEmployeeLabel('');
                updateParams({
                  tenantId: option?.id,
                  branchId: undefined,
                  scannedBy: undefined,
                });
              }}
            />
            <FilterCombobox
              label="Branch"
              type="branch"
              tenantId={filters.tenantId}
              value={filters.branchId ?? ''}
              disabled={!filters.tenantId}
              onChange={(option) => {
                setBranchLabel(option?.label ?? '');
                updateParams({ branchId: option?.id });
              }}
            />
            <FilterCombobox
              label="Employee"
              type="employee"
              tenantId={filters.tenantId}
              value={filters.scannedBy ?? ''}
              disabled={!filters.tenantId}
              onChange={(option) => {
                setEmployeeLabel(option?.label ?? '');
                updateParams({ scannedBy: option?.id });
              }}
            />
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Status
              </label>
              <Select
                value={filters.status ?? ''}
                onChange={(event) =>
                  updateParams({ status: event.target.value || undefined })
                }
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Bank/provider
              </label>
              <Select
                value={filters.bankName ?? ''}
                onChange={(event) =>
                  updateParams({ bankName: event.target.value || undefined })
                }
              >
                <option value="">All banks</option>
                <option value="CBE">CBE</option>
                <option value="TELEBIRR">Telebirr</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Sort
              </label>
              <Select
                value={`${filters.sortBy ?? 'createdAt'}:${filters.sortOrder ?? 'DESC'}`}
                onChange={(event) => {
                  const sortOption = [
                    {
                      value: 'createdAt:DESC',
                      sortBy: 'createdAt',
                      sortOrder: 'DESC',
                    },
                    {
                      value: 'createdAt:ASC',
                      sortBy: 'createdAt',
                      sortOrder: 'ASC',
                    },
                    {
                      value: 'amount:DESC',
                      sortBy: 'amount',
                      sortOrder: 'DESC',
                    },
                    {
                      value: 'riskScore:DESC',
                      sortBy: 'riskScore',
                      sortOrder: 'DESC',
                    },
                    {
                      value: 'referenceNumber:ASC',
                      sortBy: 'referenceNumber',
                      sortOrder: 'ASC',
                    },
                  ].find((option) => option.value === event.target.value);
                  if (sortOption)
                    updateParams({
                      sortBy: sortOption.sortBy,
                      sortOrder: sortOption.sortOrder,
                    });
                }}
              >
                <option value="createdAt:DESC">Newest first</option>
                <option value="createdAt:ASC">Oldest first</option>
                <option value="amount:DESC">Highest amount</option>
                <option value="riskScore:DESC">Highest risk</option>
                <option value="referenceNumber:ASC">Reference A-Z</option>
              </Select>
            </div>
            <label className="flex items-end gap-2 pb-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={filters.fraudOnly ?? false}
                onChange={(event) =>
                  updateParams({
                    fraudOnly: event.target.checked ? 'true' : undefined,
                  })
                }
              />
              Fraud signals only
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  From
                </label>
                <Input
                  type="date"
                  value={filters.startDate?.slice(0, 10) ?? ''}
                  onChange={(event) =>
                    updateParams({ startDate: event.target.value || undefined })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  To
                </label>
                <Input
                  type="date"
                  value={filters.endDate?.slice(0, 10) ?? ''}
                  onChange={(event) =>
                    updateParams({ endDate: event.target.value || undefined })
                  }
                />
              </div>
            </div>
          </div>
          {(tenantLabel || branchLabel || employeeLabel) && (
            <p className="mt-2 text-xs text-muted-foreground">
              Selected:{' '}
              {[tenantLabel, branchLabel, employeeLabel]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
        </PanelHeader>
        <PanelContent className="p-0">
          {transactions.isLoading ? (
            <EmptyState
              title="Loading transaction history"
              description="Fetching the latest platform transactions."
            />
          ) : transactions.isError ? (
            <EmptyState
              title="Could not load transactions"
              description="Refresh the page or try again later."
              action={
                <Button onClick={() => transactions.refetch()}>
                  Try again
                </Button>
              }
            />
          ) : !rows.length ? (
            <EmptyState
              title="No transactions match"
              description="Adjust the search or filters to find transaction records."
            />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Tenant</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Bank</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.transactionId}>
                      <TableCell className="whitespace-nowrap">
                        {formatDate(row.createdAt)}
                      </TableCell>
                      <TableCell>
                        <button
                          type="button"
                          className="font-mono text-xs font-medium text-primary hover:underline"
                          onClick={() => onOpenTransaction(row.transactionId)}
                        >
                          {row.referenceNumber}
                        </button>
                      </TableCell>
                      <TableCell className="max-w-42.5 truncate">
                        {row.tenantName}
                      </TableCell>
                      <TableCell>{row.branchName ?? '—'}</TableCell>
                      <TableCell>{row.scannerName ?? '—'}</TableCell>
                      <TableCell>{row.bankName ?? '—'}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {row.amount ? formatMoney(row.amount) : '—'}
                      </TableCell>
                      <TableCell>
                        {statusBadge(row.verificationStatus)}
                      </TableCell>
                      <TableCell>{row.riskScore ?? '—'}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onOpenTransaction(row.transactionId)}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex flex-col gap-2 border-t border-divider px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span>{response.pagination.total} results</span>
                  <Select
                    className="w-24"
                    value={String(filters.pageSize)}
                    onChange={(event) =>
                      updateParams({ pageSize: event.target.value })
                    }
                  >
                    {PAGE_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size} / page
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    disabled={!response.pagination.hasPrevious}
                    onClick={() => updateParams({ page: '1' }, false)}
                    aria-label="First page"
                  >
                    <ChevronsLeft size={15} />
                  </Button>
                  <Pagination
                    page={response.pagination.page - 1}
                    pageCount={response.pagination.pageCount}
                    total={response.pagination.total}
                    onPageChange={(page) =>
                      updateParams({ page: String(page + 1) }, false)
                    }
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    disabled={!response.pagination.hasNext}
                    onClick={() =>
                      updateParams(
                        { page: String(response.pagination.pageCount) },
                        false
                      )
                    }
                    aria-label="Last page"
                  >
                    <ChevronsRight size={15} />
                  </Button>
                </div>
              </div>
            </>
          )}
        </PanelContent>
      </Panel>
    </div>
  );
}
