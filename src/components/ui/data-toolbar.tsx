import { Search } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Input } from './input'
import { Select } from './select'

export function DataToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filter,
  onFilterChange,
  filterOptions,
  action,
  className,
}: {
  search: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  filter?: string
  onFilterChange?: (value: string) => void
  filterOptions?: { label: string; value: string }[]
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-3 border-b border-divider/80 bg-surface-variant/30 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5', className)}>
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            className="h-11 rounded-lg border-border/80 bg-surface/85 pl-9"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
        </div>
        {filterOptions && onFilterChange && (
          <Select
            className="h-11 w-full rounded-lg border-border/80 bg-surface/85 sm:w-44"
            value={filter}
            onChange={(event) => onFilterChange(event.target.value)}
            aria-label="Filter table"
          >
            {filterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center justify-end">{action}</div>}
    </div>
  )
}
